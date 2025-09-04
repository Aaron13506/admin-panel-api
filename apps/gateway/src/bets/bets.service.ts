/**
 * Service BetsService
 *
 * Implement the functionalities for validate and create bets into app
 *
 * @author rosellpp <rpupopolanco@gmail.com>
 * @copyright 2025 Ing. Rosell Pupo Polanco
 */

import { SqlService } from '@app/sql';
import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Request } from 'express';
import { firstValueFrom } from 'rxjs';
import { Bet, Prisma } from '@prisma/client';
import { ClientProxy } from '@nestjs/microservices';
import { BetsFilter } from './interfaces/bet.filters';
import helpers from 'apps/clients/src/utils/functions';
import getRequestInfo from 'apps/gateway/common/helpers/request.info';
import { ValidateOddPayload } from 'apps/events/src/interfaces/validateOdd';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
import { FinishBettingPayload } from 'apps/events/src/interfaces/bettingPayload';
import { RequestWithSession } from 'apps/gateway/common/interfaces/session.interface';

@Injectable()
export class BetsService {
  // Query for select bet info
  private selectBetQuery = {
    uid: true,
    ticket_id: true,
    type: true,
    status: true,
    details: true,
    user_info: true,
    created_at: true,
    userClient: {
      select: {
        uid: true,
        username: true,
        email: true,
        status: true,
        client: {
          select: {
            uid: true,
            name: true,
            status: true,
            token: true,
            timezone: true,
          },
        },
      },
    },
  };

  constructor(
    @Inject('BACKEND_SERVICE') private backendNats: ClientProxy,
    @Inject('CLIENTS_SERVICE') private clients: ClientProxy,
    private readonly prisma: SqlService,
    private readonly historicalNatsService: HistoricalNatsService,
  ) {}

  /**
   * Utility to measure async operation duration with high resolution.
   * Logs duration in ms and rethrows errors after measuring.
   *
   * @param label Descriptive label for the operation being measured.
   * @param fn Async function representing the operation to measure.
   * @return Result of the async function.
   */
  private async time<T>(label: string, fn: () => Promise<T>): Promise<T> {
    const start = process.hrtime.bigint();

    try {
      const result = await fn();

      const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
      console.log(`[TIMING] ${label} took ${durationMs.toFixed(2)} ms`);

      return result;
    } catch (err) {
      const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;

      console.log(
        `[TIMING] ${label} failed after ${durationMs.toFixed(2)} ms - error: ${
          (err as Error).message ?? err
        }`,
      );

      throw err;
    }
  }

  /**
   * Obtain a general required data for non session users
   *
   * @param client: object Info for the client who belongs the user in session
   */
  async getGeneralConfigForTicketUser(client: object) {
    const objClient = await this.prisma.client.findFirst({
      where: { uid: client['uid'] },
    });

    // Take the ticket users required info from client config or general
    const config = await helpers.getClientConfig(
      this.prisma,
      objClient,
      helpers.usedForActionsEnum.TicketUsers,
    );

    if (config === null) {
      return [];
    }

    return config.ticketUserInfo ?? config?.['ticket-users-info'];
  }

  /**
   * Return if user is a ticket session or not
   *
   * @param session The info of session user
   * @return boolean If is ticket user or not
   */
  isTicketUserFn(options: object) {
    return (
      (!options['client'] && !options['client_user_id']) ||
      options['clientUser']['type'] === 'ticket'
    );
  }

  /**
   * Makes a validation logic for an odd by event info
   * Now returns object with valid:boolean and optional reason:string
   */
  oddIsValid(oddId: string, event: any): { valid: boolean; reason?: string } {
    console.log(`Validating odd with ID: ${oddId} for event: `, event.id);

    // 1 - Check if startDate is in the past if event is prematch
    if (!event.isLive && new Date(event.startDate) < new Date()) {
      const reason = `Event start date is in the past: ${event.startDate}`;
      console.log(reason);

      this.historicalNatsService.registrar({
        operation_type: 'odd validation denied',
        details: JSON.stringify({
          oddId,
          eventId: event.id,
          reason: reason,
        }),
        observations: `Denied: Prematch event started before bet. Event: ${event.id}`,
        model_type: 'BetValidation',
        model_id: -1,
      });

      return { valid: false, reason };
    }

    // 2 - Check if event are active
    if ('active' in event && event.active === false) {
      const reason = `Event is not active: ${event.id}`;
      console.log(reason);

      this.historicalNatsService.registrar({
        operation_type: 'odd validation denied',
        details: JSON.stringify({
          oddId,
          eventId: event.id,
          reason: reason,
        }),
        observations: `Denied: Event is not active. Event: ${event.id}`,
        model_type: 'BetValidation',
        model_id: -1,
      });

      return { valid: false, reason };
    }

    // 3 - Check event status
    if (
      (event.isLive && event.status !== 'in_progress') ||
      (!event.isLive && event.status !== 'nsy')
    ) {
      const reason = `Event status invalid: isLive=${event.isLive}, status=${event.status}`;
      console.log(reason);

      this.historicalNatsService.registrar({
        operation_type: 'odd validation denied',
        details: JSON.stringify({
          oddId,
          eventId: event.id,
          reason: reason,
          isLive: event.isLive,
          status: event.status,
        }),
        observations: `Denied: Invalid event status for bet. Event: ${event.id}`,
        model_type: 'BetValidation',
        model_id: -1,
      });

      return { valid: false, reason };
    }

    // 4 - Check if odd is valid into the outcome
    const outcomeParent = event.outcomes.find((outcome) =>
      outcome.odds.some((odd) => {
        const keys = Object.keys(odd);
        for (const key of keys) {
          if (odd[key].id === oddId) {
            return true;
          }
        }
        return false;
      }),
    );

    const odd = outcomeParent.odds.find((odd) => {
      const keys = Object.keys(odd);
      for (const key of keys) {
        if (odd[key].id === oddId) {
          return true;
        }
      }
      return false;
    });

    if (!outcomeParent || !odd) {
      const reason = `Denied: Invalid odd and outcome parent. Event: ${event.id}`;
      console.log(reason);

      this.historicalNatsService.registrar({
        operation_type: 'odd validation denied',
        details: JSON.stringify({
          oddId,
          eventId: event.id,
          reason: reason,
        }),
        observations: reason,
        model_type: 'BetValidation',
        model_id: -1,
      });

      return { valid: false, reason };
    }

    // Others validations here (if fail return { valid:false, reason })

    return { valid: true };
  }

  /**
   * Validate the odds for a bet
   * This method is used to validate the odds before placing a bet.
   * It checks if the odds are valid and if they match the expected values.
   *
   * @returns {Promise<any>} A promise that resolves with the validation result.
   * @throws {Error} If the validation fails or if there is an error during the process.
   */
  async validateOdds(
    body: ValidateOddPayload,
    options: {
      maxOdds: number;
      clientUserId?: number;
      client: object;
    },
  ): Promise<any> {
    console.log(`Validating odds for: `, body.oddsIds, options);

    let clientObj = null; // Session can be in request or not

    // Look for the client by session data
    if (options.client) {
      console.log(`Is a agency user session`);

      clientObj = await this.prisma.client.findUnique({
        where: { id: options.client['id'] },
      });
    } else {
      console.log(`Is a ticket user or non session user`);
    }

    // Take the combinations from client config
    const clientConfig = await helpers.getClientConfig(
      this.prisma,
      clientObj ?? null,
      helpers.usedForActionsEnum.Combinations,
    );

    const combinations = clientConfig?.combinations;
    console.log(`Combinations => `, combinations);

    // Extract an unique list of odds Ids from body
    const oddsUids = new Set(body.oddsIds);
    if (oddsUids.size > options['maxOdds']) {
      throw new UnprocessableEntityException(
        `You can only validate up to ${options['maxOdds']} odds at a time. You provided: ${body.oddsIds.length}`,
      );
    }

    console.log(
      `Looking events with odds IDs from backend app => `,
      body.oddsIds,
    );

    // Create array of promises for each oddId
    // const eventPromises = body.oddsIds.map((oddId) =>
    //   firstValueFrom(this.backendNats.send('findEventIncludingOdd', oddId)),
    // );

    // Create array of promises for each oddId and measure each backend call
    const eventPromises = body.oddsIds.map((oddId) =>
      this.time(`backendNats.findEventIncludingOdd:${oddId}`, () =>
        firstValueFrom(this.backendNats.send('findEventIncludingOdd', oddId)),
      ),
    );

    // Wait for all promises to resolve
    const eventsResponses = await Promise.all(eventPromises);

    // We need to ensure that no more than one odd is added per event.
    // Unless otherwise specified by the client in combinations config
    const eventsMap = new Map();

    // Group odds by event and validate combinations
    eventsResponses.forEach((event, index) => {
      if (!event) return;
      // If event is not mapped yet
      if (!eventsMap.has(event.id)) {
        eventsMap.set(event.id, {
          eventId: event.id,
          sportId: event.sport?.id,
          odds: [
            {
              oddId: body.oddsIds[index],
              outcomeName: event.outcomes.find((outcome) =>
                outcome.odds.some((odd) =>
                  Object.values(odd).some(
                    (v) => v['id'] === body.oddsIds[index],
                  ),
                ),
              )?.name,
            },
          ],
        });
      } else {
        // If there is already mapped
        const eventData = eventsMap.get(event.id);
        const newOddOutcome = event.outcomes.find((outcome) =>
          outcome.odds.some((odd) =>
            Object.values(odd).some((v) => v['id'] === body.oddsIds[index]),
          ),
        )?.name;

        // Check if combinations are allowed for this sport and outcome types
        const sportCombinations = combinations?.[eventData.sportId];
        if (sportCombinations) {
          const outcome1 = eventData.odds[0].outcomeName?.toLowerCase();
          const outcome2 = newOddOutcome?.toLowerCase();
          const nsCombinations = sportCombinations.map((c) => c.toLowerCase());

          // Check if we can combine this two outcomes
          const canCombine =
            sportCombinations &&
            nsCombinations.includes(outcome1) &&
            nsCombinations.includes(outcome2);

          if (!canCombine) {
            throw new UnprocessableEntityException(
              `Cannot combine odds from outcomes "${eventData.odds[0].outcomeName}" and "${newOddOutcome}" in event ${event.id}`,
            );
          }
        } else {
          throw new UnprocessableEntityException(
            `Cannot combine more than one odd in same event ${event.id}`,
          );
        }
      }
    });

    if (eventsMap.size === 0) {
      throw new UnprocessableEntityException(
        `There are no events found, please check the odds IDs: ${body.oddsIds.join(
          ', ',
        )}`,
      );
    }

    // Process responses here
    const validationResult = eventsResponses.map((response, index) => {
      // Take the outcome who belongs the odd
      const outcome = response?.outcomes?.find((out) =>
        out.odds.some((odd) =>
          Object.values(odd).some((v) => v['id'] === body.oddsIds[index]),
        ),
      );

      // Take the odd
      // Buscar el odd dentro del outcome
      let odd = null;
      if (outcome) {
        odd = outcome.odds
          .map((oddObj) => Object.values(oddObj))
          .flat()
          .find((v) => v['id'] === body.oddsIds[index]);
      }

      return {
        oddId: body.oddsIds[index],
        odd: odd ?? null,
        event: response.id,
        outcomeId: outcome?.id ?? null,
        outcomeName: outcome?.name ?? null,
        // Call oddIsValid and capture reason
        ...(() => {
          const result = response
            ? this.oddIsValid(body.oddsIds[index], response)
            : { valid: false, reason: 'event not found' };
          return { isValid: result.valid, reason: result.reason ?? null };
        })(),
        // isValid: response
        //   ? this.oddIsValid(body.oddsIds[index], response)
        //   : false,
      };
    });

    const betType = body.oddsIds.length === 1 ? 'single' : 'combo';
    console.log(`betType => `, betType);

    return validationResult;
  }

  /**
   * Generate a ticket Id based on the bet Uid
   * @param uid The bet unique identifier
   * @returns The ticket id
   */
  generateTicketId(uid: string): string {
    return `W${uid.slice(0, 2)}${uid.slice(9, 11)}${uid.slice(25, 28)}`.toUpperCase();
  }

  /**
   * Update the bet with ticket Id
   * @param bet The bet object to update
   * @param ticketId The ticket Id to set
   */
  async updateBetTicketId(bet: Bet, ticketId: string): Promise<void> {
    if (!bet.ticket_id) {
      await this.prisma.bet.update({
        where: { uid: bet.uid },
        data: { ticket_id: ticketId },
      });
    }
  }

  /**
   * Generate a confirmation code for a temporary bet
   */
  private generateConfirmationCode(length = 7): string {
    // Take the last 4 digits of actual timestamp
    const timestampPart = Date.now().toString(36).slice(-4);

    // Add 4-6 random characters
    const randomPart = Math.random().toString(36).slice(2, 10);

    console.log(`timestampPart: ${timestampPart} - randomPart: ${randomPart}`);

    return (timestampPart + randomPart).slice(0, length).toUpperCase();
  }

  /**
   * Generate a security code for a bet
   */
  private generateSecurityCode(length = 10): string {
    const timestampPart = Date.now().toString(36).slice(-4);

    // Add 6 random characters
    const randomPart = Math.random()
      .toString(36)
      .replace(/[^a-z]/g, '')
      .slice(2, 8);

    return (randomPart + timestampPart).slice(0, length + 1).toUpperCase();
  }

  /**
   * Check for validation errors in the array of validation results
   * If any validation failed, throw an UnprocessableEntityException
   *
   * @param flatValidations Array of validation results
   */
  private checkForValidationErrors(flatValidations: any[]): void {
    // Collect failed validations with reasons
    const failed = flatValidations.filter((v) => !v.isValid);
    if (failed.length > 0) {
      const errors = failed.map((f) => ({
        oddId: f.oddId,
        eventId: f.event,
        outcomeName: f.outcomeName,
        reason: f.reason ?? 'invalid',
      }));
      throw new UnprocessableEntityException({
        message: `Invalid odds found: ${errors.map((e) => e.oddId).join(', ')}`,
        errors,
      });
    }
  }

  /**
   * Finish a bet sending all information about odds and amount
   * for a agency user
   *
   * @param body: FinishBettingPayload The body of request with betting information
   * @param options: object Additional options for the request
   * @returns {Promise<any>} A promise that resolves with the result of the bet finishing process.
   * @throws {Error} If there is an error during the process.
   */
  async finishBet(
    body: FinishBettingPayload,
    options: {
      maxOdds: number;
      clientUserId: number;
      client: object;
      clientUser: object;
    },
    req: Request,
  ): Promise<any> {
    try {
      console.log(`Finishing bet with payload: `, body);
      console.log(options);

      // Check params in body
      if (!body.odds || !body.currencyUid) {
        throw new UnprocessableEntityException(
          'You must provide odds, qty and currencyUid in the body',
        );
      }

      let ticketId = null;

      // We must validate that the user's credit is sufficient for bet

      // For that need to consume the endoint for consult the user client credit
      // passing the x-client-id and user token
      const clientUid = options.client['uid'];
      const userToken = options.clientUser['token'];
      console.log(
        `Consulting user credit for client: ${clientUid} and user token: ${userToken}`,
      );

      let userCreditInfo;
      try {
        userCreditInfo = await this.time(`clients.user.wallet.balance`, () =>
          firstValueFrom(
            this.clients.send('clients.user.wallet.balance', {
              token: userToken,
              client_uid: clientUid,
            }),
          ),
        );
      } catch (err) {
        console.error(`Error consulting user's credit:`, err?.message || err);

        throw new UnprocessableEntityException(
          `The user's credit could not be checked. Please try again later.`,
        );
      }
      console.log(`User credit info: `, userCreditInfo);

      let userCredit = userCreditInfo?.balance ?? 0;
      const userCurrency = userCreditInfo?.currency ?? null; // Prefix of curency

      const currency = await this.prisma.currency.findFirst({
        where: { prefix: userCurrency },
      });
      console.log(
        `User credit with currency: ${userCredit} ${currency?.prefix}`,
      );

      // If bet is a sinble bet
      if (
        !Array.isArray(body.odds) &&
        typeof body.odds === 'object' &&
        Object.keys(body.odds).length > 0
      ) {
        const oddsId = Object.keys(body.odds);
        const oddsQty = Object.values(body.odds);

        console.log(`Single bet detected with odds: `, oddsId, oddsQty);

        if (oddsId.length !== oddsQty.length) {
          throw new UnprocessableEntityException(
            'You must provide the same amount of odds and quantities',
          );
        }

        // Validate that the user has enough credit to place the bet
        const totalBetAmount = oddsQty.reduce((acc, qty) => acc + qty, 0);
        if (totalBetAmount > userCredit) {
          throw new UnprocessableEntityException(
            `Insufficient credit. You have ${userCredit} ${userCurrency}, but you need ${totalBetAmount} ${userCurrency} to place this bet.`,
          );
        }

        // Create validation promises for each odd
        const validationPromises = oddsId.map((oddId) =>
          this.time(`validateOdds:${oddId}`, () =>
            this.validateOdds(
              {
                oddsIds: [oddId],
                amount: body.odds[oddId],
                currencyUid: body.currencyUid,
              },
              options,
            ),
          ),
        );

        // Wait for all validations
        const validationResponses = await Promise.all(validationPromises);

        const flatValidations = validationResponses.flat();

        // Collect failed validations with reasons
        this.checkForValidationErrors(flatValidations);

        console.log('All odds validated successfully: ', validationResponses);

        // Register the bet with the validated odds
        const bet = await this.prisma.bet.create({
          data: {
            type: 'single',
            security_code: this.generateSecurityCode(),
            details: JSON.stringify({
              validation: flatValidations,
              body: body,
            }),
            userClient: { connect: { id: options.clientUserId } },
          },
        });
        ticketId = this.generateTicketId(bet.uid);
        this.updateBetTicketId(bet, ticketId);

        // Debit the played credit to user
        const debit = await this.time(`debitCreditToUser`, () =>
          this.debitCreditToUser(
            clientUid,
            userToken,
            totalBetAmount,
            ticketId,
          ),
        );
        userCredit = debit?.balance ?? userCredit;

        // Save log to historical
        this.saveBetLog(bet, false, req);
      } else {
        // Is a combo bet
        if (Array.isArray(body.odds) && body.odds.length === 0) {
          throw new UnprocessableEntityException(
            'You must provide an array of odds for a combo bet',
          );
        }

        console.log(`Combo bet detected with odds: `, body.odds, body.qty);
        const oddsIds = Array.isArray(body.odds)
          ? body.odds
          : Object.keys(body.odds);

        const validationResponse = await this.time(`validateOdds:combo`, () =>
          this.validateOdds(
            {
              oddsIds: oddsIds,
              amount: body.qty,
            },
            options,
          ),
        );

        // Validate that the user has enough credit to place the bet
        if (body.qty > userCredit) {
          throw new UnprocessableEntityException(
            `Insufficient credit. You have ${userCredit} ${userCurrency}, but you need ${body.qty} ${userCurrency} to place this bet.`,
          );
        }

        const flatValidations = validationResponse.flat();

        // Collect failed validations with reasons
        this.checkForValidationErrors(flatValidations);

        console.log('All odds validated successfully: ', validationResponse);

        // Register the bet with the validated odds
        const bet = await this.prisma.bet.create({
          data: {
            type: 'combo',
            security_code: this.generateSecurityCode(),
            details: JSON.stringify({
              validation: validationResponse,
              body: body,
            }),
            userClient: { connect: { id: options.clientUserId } },
          },
        });
        ticketId = this.generateTicketId(bet.uid);
        this.updateBetTicketId(bet, ticketId);

        // Debit the played credit to user
        const debit = await this.time(`debitCreditToUser`, () =>
          this.debitCreditToUser(clientUid, userToken, body.qty, ticketId),
        );
        userCredit = debit?.balance ?? userCredit;

        // Save log to historical
        this.saveBetLog(bet, false, req);
      }

      return {
        statusCode: 200,
        message: 'ok',
        ticketId: ticketId,
        credit: userCredit,
        data: body,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Make a debit to user credit
   */
  async debitCreditToUser(
    clientUid,
    userToken,
    amount,
    reference = null,
  ): Promise<any> {
    console.log(
      `Debiting credit to user with token: ${userToken} and amount: ${amount} for client: ${clientUid}`,
    );

    const debit = await firstValueFrom(
      this.clients.send('clients.user.wallet.debit', {
        client_uid: clientUid,
        token: userToken,
        amount: amount,
      }),
    );

    // Save log to historical
    this.historicalNatsService.registrar({
      operation_type: `debit client's user`,
      details: JSON.stringify({
        clientUid,
        userToken,
        amount,
        reference,
      }),
      observations: 'Debit to user credit for betting',
      model_type: '',
      model_id: -1,
    });

    return debit;
  }

  /**
   * Save a bet log to historical service
   */
  saveBetLog(bet, temporary = false, req: Request): void {
    const reqInfo = getRequestInfo(req);

    // Save log to historical
    this.historicalNatsService.registrar({
      operation_type: temporary ? `betting` : `temporary bet`,
      details: JSON.stringify(reqInfo),
      observations: `make a bet with ${temporary ? 'confirmation code' : 'ticket id'} = ${temporary ? bet.confirmation_code : bet.ticket_id}`,
      model_type: temporary ? 'TemporaryBet' : 'Bet',
      model_id: bet.id,
    });
  }

  /**
   * Create a temporary bet for ticket users
   *
   * Manage the logic to betting for a ticket user
   *
   * @param body: FinishBettingPayload The body of request with betting information
   * @param options: object Additional options for the request
   */
  async createTemporaryBet(
    body: FinishBettingPayload,
    options: {
      maxOdds: number;
      clientUserId: number;
      client: object;
    },
    req: Request,
  ): Promise<any> {
    console.log(`Creating temporary bet with payload: `, body);
    console.log(options);

    // Check params in body
    if (!body.odds || !body.currencyUid) {
      throw new UnprocessableEntityException(
        'You must provide odds, qty and currencyUid in the body',
      );
    }

    // If users is a ticket user we must validate the required information from general config
    const ticketsUsersConfig = await this.time(
      `getGeneralConfigForTicketUser`,
      () => this.getGeneralConfigForTicketUser(options.client),
    );

    // Validate that ticketsUsersConfig not be null or empty
    if (!ticketsUsersConfig || ticketsUsersConfig.length === 0) {
      throw new UnprocessableEntityException(
        'The operation cannot be registered because the ticket users configuration is missing or empty.',
      );
    }

    const requiredFields = ticketsUsersConfig
      .filter((obj) => obj['required'] === true)
      .map((obj) => obj['info']);

    // If there are not required field in general config and any data are provided, except
    if (
      (requiredFields.length === 0 && !body.ticketUsersInfo) ||
      (requiredFields.length === 0 &&
        body.ticketUsersInfo &&
        Object.keys(body.ticketUsersInfo).length === 0)
    ) {
      throw new UnprocessableEntityException(
        `You must provide some information about yourself`,
      );
    }

    // Validate that all required are provided
    const info = body.ticketUsersInfo || {};
    const missingFields = requiredFields.filter(
      (field) => !info[field] || info[field].toString().trim() === '',
    );

    if (missingFields.length > 0) {
      throw new UnprocessableEntityException(
        `Missing required fields for ticket user: ${missingFields.join(', ')}`,
      );
    }

    // The rest of the logic
    let confirmationCode = null;

    // If bet is a sinble bet
    if (
      !Array.isArray(body.odds) &&
      typeof body.odds === 'object' &&
      Object.keys(body.odds).length > 0
    ) {
      const oddsId = Object.keys(body.odds);
      const oddsQty = Object.values(body.odds);

      console.log(`Single bet detected with odds: `, oddsId, oddsQty);

      if (oddsId.length !== oddsQty.length) {
        throw new UnprocessableEntityException(
          'You must provide the same amount of odds and quantities',
        );
      }

      // Create validation promises for each odd
      const validationPromises = oddsId.map((oddId) =>
        this.validateOdds(
          {
            oddsIds: [oddId],
            amount: body.odds[oddId],
            currencyUid: body.currencyUid,
          },
          options,
        ),
      );

      // Wait for all validations
      const validationResponses = await Promise.all(validationPromises);

      const flatValidations = validationResponses.flat();

      // Collect failed validations with reasons
      this.checkForValidationErrors(flatValidations);

      // // Check validation results
      // const invalidOdds = validationResponses
      //   .flat()
      //   .filter((validation) => !validation.isValid)
      //   .map((validation) => validation.oddId);

      // if (invalidOdds.length > 0) {
      //   throw new UnprocessableEntityException(
      //     `Invalid odds found: ${invalidOdds.join(', ')}`,
      //   );
      // }

      console.log('All odds validated successfully: ', validationResponses);

      // Register the bet with the validated odds
      const bet = await this.prisma.temporaryBet.create({
        data: {
          confirmation_code: `T` + this.generateConfirmationCode(),
          type: 'single',
          details: JSON.stringify({
            validation: flatValidations,
            body: body,
          }),
          user_info: JSON.stringify(body.ticketUsersInfo),
          userClient: { connect: { id: options.clientUserId } },
        },
      });
      confirmationCode = bet.confirmation_code;

      this.saveBetLog(bet, true, req);
    } else {
      // Is a combo bet
      if (Array.isArray(body.odds) && body.odds.length === 0) {
        throw new UnprocessableEntityException(
          'You must provide an array of odds for a combo bet',
        );
      }

      console.log(`Combo bet detected with odds: `, body.odds, body.qty);
      const oddsIds = Array.isArray(body.odds)
        ? body.odds
        : Object.keys(body.odds);

      const validationResponse = await this.validateOdds(
        {
          oddsIds: oddsIds,
          amount: body.qty,
        },
        options,
      );

      const flatValidations = validationResponse.flat();

      // Collect failed validations with reasons
      this.checkForValidationErrors(flatValidations);

      console.log('All odds validated successfully: ', validationResponse);

      // Register the bet with the validated odds
      const bet = await this.prisma.temporaryBet.create({
        data: {
          confirmation_code: `T` + this.generateConfirmationCode(),
          type: 'single',
          details: JSON.stringify({
            validation: validationResponse,
            body: body,
          }),
          user_info: JSON.stringify(body.ticketUsersInfo),
          userClient: { connect: { id: options.clientUserId } },
        },
      });
      confirmationCode = bet.confirmation_code;

      this.saveBetLog(bet, true, req);
    }

    // Modify body ticketUsersInfo for adapt to v1/general/tickets/users/required response
    const userProvided = body.ticketUsersInfo || {};

    // Transform ticketsUsersConfig: replace `required` prop with `value` coming from the user input
    const transformedTicketUsersConfig = (ticketsUsersConfig || []).map(
      (cfg) => ({
        info: cfg.info,
        description: cfg.description,
        value: userProvided[cfg.info] ?? null,
      }),
    );
    // Set transformed config into body for response/storage
    body.ticketUsersInfo = transformedTicketUsersConfig;

    return {
      statusCode: 200,
      message: 'ok',
      confirmation: confirmationCode,
      data: body,
    };
  }

  /**
   * Return a list of bets filtered by params and paginated
   */
  async getBetsList(filters: BetsFilter): Promise<any> {
    try {
      const { page, take, ...params } = filters;
      const where: Prisma.BetWhereInput = {};

      // If type is provided
      if (params?.type) {
        where.type = {
          contains: params.type,
          mode: 'insensitive',
        };
      }

      // If ticket is provided
      if (params?.ticket) {
        where.ticket_id = {
          contains: params.ticket,
          mode: 'insensitive',
        };
      }

      // If status is provided
      if (params?.status !== undefined) {
        where.status = params.status;
      }

      // If client is provided
      if (params?.client) {
        where.userClient = {
          client: {
            name: {
              contains: params.client,
              mode: 'insensitive',
            },
          },
        };
      }

      // If user is provided
      if (params?.user) {
        where.userClient = {
          username: {
            contains: params.user,
            mode: 'insensitive',
          },
        };
      }

      const [total, bets] = await Promise.all([
        this.prisma.bet.count({ where }),
        this.prisma.bet.findMany({
          where,
          select: this.selectBetQuery,
          skip: (page - 1) * take,
          take: take,
          orderBy: { created_at: 'desc' },
        }),
      ]);

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: 'list bets',
        details: JSON.stringify(params),
        observations: 'List of bets',
        model_type: 'Bet',
        model_id: -1,
      });

      return {
        list: bets,
        meta: {
          total,
          page,
          pageSize: take,
          totalPages: Math.ceil(total / take),
        },
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtain a bet information
   *
   * @param betUid: string The bet uid
   */
  async getBet(betUid: string): Promise<any> {
    // Take the bet by uid
    const bet = await this.prisma.bet.findFirst({
      where: {
        uid: betUid,
      },
      select: {
        ...this.selectBetQuery,
        id: true,
      },
    });

    if (!bet) {
      throw new NotFoundException(`Bet with ID ${betUid} not found.`);
    }

    // Register the operation
    this.historicalNatsService.registrar({
      operation_type: 'get bet',
      details: 'bet uid ' + betUid,
      observations: `Get a bet : ${JSON.stringify(bet)}`,
      model_type: 'Bet',
      model_id: bet.id,
    });

    const { id, ...rest } = bet;
    console.log(id);

    return rest;
  }

  /**
   * Return a bets for the user in session
   */
  async getMyBets(
    userId: number,
    params: {
      page: number;
      take: number;
    },
  ): Promise<any> {
    try {
      console.log(`Obtaining all my bets : `, userId);

      const where: Prisma.BetWhereInput = {};

      where.userClient = {
        id: userId,
      };

      const [total, bets] = await Promise.all([
        this.prisma.bet.count({ where }),
        this.prisma.bet.findMany({
          where,
          select: this.selectBetQuery,
          skip: (params.page - 1) * params.take,
          take: params.take,
          orderBy: { created_at: 'desc' },
        }),
      ]);

      // Here i want modify each bet object
      const enrichedBets = await Promise.all(
        bets.map(async (bet) => {
          const { userClient, ...restbet } = bet;
          console.log(userClient);

          let details = {};
          try {
            details =
              typeof bet.details === 'string'
                ? JSON.parse(bet.details)
                : bet.details;
          } catch {
            details = {};
          }

          // details.validation is an array of objects (one per validated odd)
          const body = details['body'] ?? {};
          const isComboBet = Array.isArray(body.odds);

          // 1. Extract all uniques events ids
          const eventIds = Array.isArray(details['validation'])
            ? [...new Set(details['validation'].map((odd) => odd.event))]
            : [];

          // 2. Get events information from backend in one call
          let eventsMap = new Map();
          if (eventIds.length > 0) {
            const eventsResponse = await firstValueFrom(
              this.backendNats.send('findEventsByIds', eventIds),
            );
            eventsMap = new Map(eventsResponse.map((ev) => [ev.id, ev]));
          }

          let totalWinAmount = 0;
          const oddsDetails = Array.isArray(details['validation'])
            ? details['validation'].map((odd) => {
                // Take the bet amount by bet type
                let amount = 0;
                if (isComboBet) {
                  amount = body.qty ?? 0;
                } else {
                  amount = body.odds?.[odd.oddId || odd.odd] ?? 0;
                }

                // Take the priceDecimal of the odd
                const priceDecimal = parseFloat(odd.odd?.priceDecimal ?? '0');

                // Calculate the win amount
                // winAmount = (priceDecimal * amount) - amount
                const winAmount =
                  amount > 0 && priceDecimal > 0
                    ? Number((priceDecimal * amount - amount).toFixed(2))
                    : 0;

                totalWinAmount += winAmount;

                // get the event information
                const event = eventsMap.get(odd.event);

                return {
                  odd: odd.odd,
                  outcomeId: odd.outcomeId,
                  outcomeName: odd.outcomeName,
                  event,
                  amount,
                  priceDecimal,
                  winAmount,
                };
              })
            : [];

          return {
            played: body,
            totalWinAmount: Number(totalWinAmount.toFixed(2)),
            oddsDetails: oddsDetails,
            ...restbet,
          };
        }),
      );

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: 'list bets of user',
        details: 'bets',
        observations: `List of bets for user ${userId}`,
        model_type: 'Bet',
        model_id: -1,
      });

      return {
        list: enrichedBets,
        meta: {
          total,
          page: params.page,
          pageSize: params.take,
          totalPages: Math.ceil(total / params.take),
        },
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Confirm a temporary bet with a confirmation code
   */
  async confirmBet(
    confirmationCode: string,
    req: Request,
    session: RequestWithSession['clientUserSession'],
  ): Promise<any> {
    console.log(`Confirming bet with code: ${confirmationCode}`);

    // First we have to validate that user are a ticket user type
    const isTicketUser = this.isTicketUserFn(session);
    if (!isTicketUser) {
      throw new UnauthorizedException(
        'This action is only available for ticket users',
      );
    }

    // 1. Search the temporary bet with that code in less than 24 hours
    const temporatyBet = await this.prisma.temporaryBet.findFirst({
      where: {
        confirmed_at: null,
        confirmation_code: confirmationCode,
        created_at: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24 hours ago
        },
      },
    });

    if (!temporatyBet) {
      throw new NotFoundException(
        'There is not exists a bet pending to confirm with that confirmation code and registered in less than 24 hours',
      );
    }

    // Search for events information
    let details = {};
    try {
      details =
        typeof temporatyBet.details === 'string'
          ? JSON.parse(temporatyBet.details)
          : temporatyBet.details;
    } catch {
      details = {};
    }

    const body = details['body'] ?? '';

    // 1. Extract all unique events id
    const eventIds = Array.isArray(details['validation'])
      ? [...new Set(details['validation'].map((odd) => odd.event))]
      : [];

    // 2. Get all events from one call
    let eventsMap = new Map();
    if (eventIds.length > 0) {
      const eventsResponse = await firstValueFrom(
        this.backendNats.send('findEventsByIds', eventIds),
      );
      eventsMap = new Map(eventsResponse.map((ev) => [ev.id, ev]));
    }

    const oddsDetails = Array.isArray(details['validation'])
      ? details['validation'].map((odd) => {
          const event = eventsMap.get(odd.event);
          // const notStarted = event
          //   ? new Date(event.startDate) > new Date() && event.status === 'nsy'
          //   : false;
          const notStarted = event
            ? event.isLive
              ? event.status === 'in_progress'
              : new Date(event.startDate) > new Date() && event.status === 'nsy'
            : false;

          return {
            odd: odd.odd,
            eventId: odd.event,
            event,
            outcomeId: odd.outcomeId,
            outcomeName: odd.outcomeName,
            eventNotStarted: notStarted,
          };
        })
      : [];

    // Here we must validate that any events has started yet if prematch or not finished if live
    const started = oddsDetails.some((event) => !event.eventNotStarted);

    if (started) {
      throw new UnprocessableEntityException(
        `The bet cannot be confirmed because there are events already in progress.`,
      );
    }

    // Generate a security code for the bet, and show only this time on response
    const securityCode = this.generateSecurityCode();

    // Here i convert this temporary bet into a valid bet
    const ticketId = confirmationCode.replace(`T`, `W`);
    const convertedBet = await this.prisma.bet.create({
      data: {
        ticket_id: ticketId,
        security_code: securityCode,
        type: temporatyBet.type,
        details: temporatyBet.details,
        user_info: temporatyBet.user_info,
        userClient: { connect: { id: temporatyBet.userClient_id } },
        temporaryBet: { connect: { id: temporatyBet.id } },
      },
    });

    // If create it update the temporary bet info
    if (convertedBet) {
      await this.prisma.temporaryBet.update({
        where: { id: temporatyBet.id },
        data: {
          confirmed_at: new Date(),
        },
      });
    }

    const reqInfo = getRequestInfo(req);

    // Register the operation
    this.historicalNatsService.registrar({
      operation_type: 'confirming temporary bet',
      details: JSON.stringify(reqInfo),
      observations: `Confirming a temporary bet with confirmation code ${confirmationCode}`,
      model_type: 'TemporaryBet',
      model_id: temporatyBet.id,
    });

    return {
      statusCode: 200,
      message: 'ok',
      ticketId: convertedBet.ticket_id,
      securityCode: securityCode, // Only here is showed
      data: body,
    };
  }
}
