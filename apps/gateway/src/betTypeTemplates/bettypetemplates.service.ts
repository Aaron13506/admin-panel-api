/**
 * Service for manage bet types templates.
 *
 * @module BetTypeTemplatesService
 * @author rosellpp <rpupopolanco@gmail.com>
 */

import { SqlService } from '@app/sql';
import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { BetTypeTemplate, Prisma } from '@prisma/client';
import { PaginatedResult } from 'apps/gateway/common/interfaces/paginate';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
import {
  CreateBetTypeTemplateDto,
  DestroyBetTypeTemplateDto,
  UpdateBetTypeTemplateDto,
} from './dtos/bettypestemplates.dtos';

@Injectable()
export class BetTypeTemplatesService {
  constructor(
    private readonly prisma: SqlService,
    private readonly historicalNatsService: HistoricalNatsService,
  ) {}

  /**
   * Obtain a list of all bet types available in the system
   *
   * @param query The query parameters
   */
  async findAll(query: {
    page: number;
    pageSize: number;
  }): Promise<PaginatedResult<BetTypeTemplate>> {
    console.log('Query parameters:', query);

    const where: Prisma.BetTypeTemplateWhereInput = {};

    const [total, templates] = await Promise.all([
      this.prisma.betTypeTemplate.count({ where }),
      this.prisma.betTypeTemplate.findMany({
        where,
        select: {
          uid: true,
          name: true,
          text1: true,
          textx: true,
          text2: true,
          type1: true,
          typex: true,
          type2: true,
          time: true,
          active: true,
          created_at: true,
        },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        orderBy: { created_at: 'desc' },
      }),
    ]);

    // Register the operation
    this.historicalNatsService.registrar({
      operation_type: 'list bettypestemplates',
      details: 'bettypestemplates',
      observations: `List of bet types templates with pagination: page ${query.page}, pageSize ${query.pageSize}`,
      model_type: 'BetTypeTemplate',
      model_id: -1,
    });

    return {
      statusCode: 200,
      message: 'Ok',
      list: templates as BetTypeTemplate[],
      meta: {
        total,
        page: query.page,
        pageSize: query.pageSize,
        totalPages: Math.ceil(total / query.pageSize),
      },
    };
  }

  /**
   * Register a new bettypetemplate into application
   *
   * @param query The query parameters
   */
  async create(
    bettypetemplate: CreateBetTypeTemplateDto,
  ): Promise<BetTypeTemplate> {
    const { translations, ...dataForCreate } = bettypetemplate;

    // Register the new bet type template
    const createdBTT = await this.prisma.betTypeTemplate.create({
      data: dataForCreate,
    });

    if (!createdBTT) {
      throw new UnprocessableEntityException(`Bet Type Template not created`);
    }

    // Handle translations if provided
    if (translations && Object.keys(translations).length > 0) {
      // Create new translations
      const translationsToCreate = Object.entries(translations).flatMap(
        ([lang, texts]) =>
          Object.entries(texts).map(([prop, text]) => ({
            modelType: 'BetTypeTemplate',
            modelId: createdBTT.id,
            modelProp: prop,
            language: lang,
            keyword: `${createdBTT.id}_${prop}`,
            text,
          })),
      );

      await this.prisma.translations.createMany({
        data: translationsToCreate as Prisma.TranslationsCreateManyInput[],
      });
    }

    // Register the operation
    this.historicalNatsService.registrar({
      operation_type: 'create bettypestemplates',
      details: 'bettypestemplates',
      observations: `Register new bet types templates with data : ${JSON.stringify(bettypetemplate)}`,
      model_type: 'BetTypeTemplate',
      model_id: createdBTT.id,
    });

    const { id, ...rest } = createdBTT;
    console.log(id);

    return rest as BetTypeTemplate;
  }

  /**
   * Update a bettypetemplate into application
   *
   * @param bettypetemplate: UpdateBetTypeTemplateDto The data for update btt
   */
  async update(bettypetemplate: UpdateBetTypeTemplateDto): Promise<any> {
    const { uid, ...data } = bettypetemplate;

    if (Object.values(data).length <= 0) {
      throw new UnprocessableEntityException(`Body must not be empty`);
    }

    const { translations, ...dataForUpdate } = data;

    // Look for the btt by uid
    const bttForUpdate = await this.prisma.betTypeTemplate.findFirst({
      where: { uid },
    });

    if (!bttForUpdate) {
      throw new NotFoundException(
        `Bet Type Template with ID ${uid} not found.`,
      );
    }

    // Handle translations if provided
    if (translations && Object.keys(translations).length > 0) {
      // Delete existing translations for this model
      await this.prisma.translations.deleteMany({
        where: {
          modelType: 'BetTypeTemplate',
          modelId: bttForUpdate.id,
        },
      });

      // Create new translations
      const translationsToCreate = Object.entries(translations).flatMap(
        ([lang, texts]) =>
          Object.entries(texts).map(([prop, text]) => ({
            modelType: 'BetTypeTemplate',
            modelId: bttForUpdate.id,
            modelProp: prop,
            language: lang,
            keyword: `${bttForUpdate.id}_${prop}`,
            text,
          })),
      );

      await this.prisma.translations.createMany({
        data: translationsToCreate as Prisma.TranslationsCreateManyInput[],
      });
    }

    const updated = await this.prisma.betTypeTemplate.update({
      where: { id: bttForUpdate.id },
      data: dataForUpdate,
    });

    // Get translations for response
    const storedTranslations = await this.prisma.translations.findMany({
      where: {
        modelType: 'BetTypeTemplate',
        modelId: updated.id,
      },
    });

    // Format translations for response
    const formattedTranslations = storedTranslations.reduce(
      (acc, curr) => {
        if (!acc[curr.language]) acc[curr.language] = {};
        acc[curr.language][curr.modelProp] = curr.text;
        return acc;
      },
      {} as Record<string, Record<string, string>>,
    );

    const { id, ...rest } = updated;
    console.log(id);

    return {
      ...rest,
      translations: formattedTranslations,
    };
  }

  /**
   * Obtain a bet type template information
   *
   * @param bettypetemplateUid: string The bet type template uid
   */
  async find(bettypetemplateUid: string): Promise<any> {
    // Take the bettypetemplate by uid
    const btt = await this.prisma.betTypeTemplate.findFirst({
      where: { uid: bettypetemplateUid },
    });

    if (!btt) {
      throw new NotFoundException(
        `Bet Type Template with ID ${bettypetemplateUid} not found.`,
      );
    }

    // Get translations for response
    const storedTranslations = await this.prisma.translations.findMany({
      where: {
        modelType: 'BetTypeTemplate',
        modelId: btt.id,
      },
    });

    // Format translations for response
    const formattedTranslations = storedTranslations.reduce(
      (acc, curr) => {
        if (!acc[curr.language]) acc[curr.language] = {};
        acc[curr.language][curr.modelProp] = curr.text;
        return acc;
      },
      {} as Record<string, Record<string, string>>,
    );

    const { id, ...rest } = btt;
    console.log(id);

    return {
      ...rest,
      translations: formattedTranslations,
    };
  }

  /**
   * Delete a bet type template from db
   *
   * @param bettypetemplate: DestroyBetTypeTemplateDto
   */
  async destroy(
    bettypetemplate: DestroyBetTypeTemplateDto,
  ): Promise<BetTypeTemplate> {
    // Take the btt by uid
    const bttToDelete = await this.prisma.betTypeTemplate.findFirst({
      where: { uid: bettypetemplate.uid },
    });

    if (!bttToDelete) {
      throw new NotFoundException(
        `Bet Type Template with ID ${bettypetemplate.uid} not found.`,
      );
    }

    // First delete translations
    await this.prisma.translations.deleteMany({
      where: {
        modelType: 'BetTypeTemplate',
        modelId: bttToDelete.id,
      },
    });

    // Update betTypes to remove template reference
    await this.prisma.betType.updateMany({
      where: { betTypeTemplateId: bttToDelete.id },
      data: { betTypeTemplateId: null },
    });

    // Now safe to delete the template
    const deleted = await this.prisma.betTypeTemplate.delete({
      where: { id: bttToDelete.id },
    });

    // Register the operation
    this.historicalNatsService.registrar({
      operation_type: 'destroy bettypestemplate',
      details: 'bettypestemplate',
      observations: `Deleting bettypestemplate with data: ${JSON.stringify(deleted)}`,
      model_type: 'BetTypeTemplate',
      model_id: deleted.id,
    });

    const { id, ...rest } = deleted;
    console.log(id);

    return rest as BetTypeTemplate;
  }
}
