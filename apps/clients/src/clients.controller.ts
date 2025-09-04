import { Client } from '@prisma/client';
import { Body, Controller } from '@nestjs/common';
import { ClientsService } from './clients.service';
import { MessagePattern } from '@nestjs/microservices';
import { CreateClientDto } from './entities/client.dto';
import { UpdateClientDto } from './entities/client.update.dto';
import { ClientFilter } from './interfaces/filter';
import { PaginatedResult } from '../../gateway/common/interfaces/paginate';
import { CreateClientProfileDto } from './entities/clientProfile.dto';
import { AuthenticateUserDto } from './interfaces/auth';
import { OperateUserWalletDto } from './entities/user.wallet.op.dto';

@Controller(`clients`)
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  /**
   * Obtain all clients
   */
  @MessagePattern('clients.list')
  findAll(data: {
    page?: number;
    pageSize?: number;
    filter?: ClientFilter;
  }): Promise<PaginatedResult<Client>> {
    return this.clientsService.findAll(data.page, data.pageSize, data.filter);
  }

  /**
   * Register a client
   *
   * @param client: CreateClientDto The new client data
   */
  @MessagePattern('clients.create')
  create(@Body() client: CreateClientDto): Promise<Client> {
    return this.clientsService.create(client);
  }

  /**
   * Return a client
   *
   * @param clientUid: string The client uid
   */
  @MessagePattern('clients.show')
  show(clientUid: string): Promise<Client> {
    return this.clientsService.show(clientUid);
  }

  /**
   * Update a client related info
   *
   * @param clientUid: string The client uid
   * @param updateData: UpdateClientDto The updated data for client
   */
  @MessagePattern('clients.update')
  async update(data: { clientUid: string; updateData: UpdateClientDto }) {
    return this.clientsService.update(data.clientUid, data.updateData);
  }

  /**
   * Destroy a client from the database
   *
   * @param clientUid: string The client uid
   */
  @MessagePattern('clients.destroy')
  async destroy(clientUid: string) {
    return this.clientsService.destroy(clientUid);
  }

  /**
   * Obtain a profile for a client
   *
   * @param clientUid: string The client uid
   */
  @MessagePattern('clients.getProfile')
  async profile(clientUid: string) {
    return this.clientsService.getClientProfile(clientUid);
  }

  /**
   * Obtain a users list for a client
   *
   * @param clientUid: string The client uid
   */
  @MessagePattern('clients.getUsers')
  async users(clientUid: string) {
    return this.clientsService.getClientUsersList(clientUid);
  }

  /**
   * Update a client profile
   *
   * @param updateData: CreateClientProfileDto The client profile Dto data
   */
  @MessagePattern('clients.updateProfile')
  async updateProfile(updateData: CreateClientProfileDto) {
    return this.clientsService.updateClientProfile(updateData);
  }

  /**
   * Authenticate a client user
   *
   * @param authData: AuthenticateUserDto The authentication data
   */
  @MessagePattern('clients.authenticate.clientuser')
  async authenticateClientUser(authData: AuthenticateUserDto) {
    return this.clientsService.authenticateClientUser(authData);
  }

  /**
   * Validate a client user session token
   *
   * @param token: string The session token
   */
  @MessagePattern('clients.validate.user.session.token')
  async validateClientUserToken(request: { token: string }) {
    const { token } = request;
    return this.clientsService.validateClientUserToken(token);
  }

  /**
   * Invalidate a client user session token
   *
   * @param token: string The session token
   */
  @MessagePattern('clients.invalidate.user.session.token')
  async invalidateClientUserToken(request: { token: string }) {
    const { token } = request;
    return this.clientsService.invalidateClientUserToken(token);
  }

  /**
   * Read a wallet balance of an client user
   *
   * @param data: AuthenticateUserDto The client_uuid and user token
   */
  @MessagePattern('clients.user.wallet.balance')
  async readUserClientWalletBalance(data: AuthenticateUserDto) {
    return this.clientsService.readUserClientWalletBalance(data);
  }

  /**
   * Increase a wallet balance of an client user
   *
   * @param data: OperateUserWalletDto The client_uuid and user token and amount to increase user wallet balance
   */
  @MessagePattern('clients.user.wallet.credit')
  async creditUserClientWalletBalance(data: OperateUserWalletDto) {
    return this.clientsService.creditUserClientWalletBalance(data);
  }

  /**
   * Decrease a wallet balance of an client user
   *
   * @param data: OperateUserWalletDto The client_uuid and user token and amount to decrease user wallet balance
   */
  @MessagePattern('clients.user.wallet.debit')
  async debitUserClientWalletBalance(data: OperateUserWalletDto) {
    return this.clientsService.debitUserClientWalletBalance(data);
  }

  /**
   * Clean the client users table data on database
   */
  @MessagePattern('clients.users.clean')
  async cleanClientUsersTable() {
    return this.clientsService.cleanClientUsersTable();
  }
}
