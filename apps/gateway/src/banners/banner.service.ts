import { firstValueFrom } from 'rxjs';
import { SqlService } from '@app/sql';
import { ClientProxy } from '@nestjs/microservices';
import {
  HttpStatus,
  Inject,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import { CreateBannerDto, UpdateBanerDto } from './dto/banner-dtos.dto';
import { isUrlAccessible } from '../clients/functions/url.validate';

@Injectable()
export class BannerService {
  constructor(
    @Inject('BACKEND_SERVICE') private backendNats: ClientProxy,
    readonly prisma: SqlService,
  ) {}

  /**
   * Register a new banner for a client
   *
   * @param clientUid The client uid
   * @param body The body of request
   * @returns
   */
  async createBannerForClient(clientUid: string, body: CreateBannerDto) {
    let eventForBanner;

    // Find the client with his profile
    const client = await this.prisma.client.findFirst({
      where: { uid: clientUid },
      include: { profile: true },
    });

    if (!client.profile) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Profile for this client not found.',
        data: null,
      };
    }

    // Look for client banners
    const findClientBanners = await this.prisma.bannerByClient.findMany({
      where: { clientProfileId: client.profile.id },
    });

    // If the client has max number of banners, return an error
    if (findClientBanners.length >= 10) {
      throw new UnprocessableEntityException(
        'This client already has maximum number of banners allowed (10).',
      );
    }

    // Validate if file (coverImage) exists in database
    const fileExist = await this.prisma.file.findFirst({
      where: { uid: body.coverImage },
    });

    if (!fileExist) {
      throw new UnprocessableEntityException(
        'The cover image does not exist in the database.',
      );
    }

    let size;
    let bannerPosition;
    let url;
    let bannerRotary;

    if (body.event) {
      const event = [];
      event.push(body.event);

      const eventResponse = await firstValueFrom(
        this.backendNats.send('findEventsForBanners', event),
      );

      if (eventResponse.length === 0) {
        return {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Event Not Found.',
          data: null,
        };
      }
      eventForBanner = body.event;
    } else {
      eventForBanner = null;
    }

    // Validate if url is provided
    if (body.url) {
      const accessible = await isUrlAccessible(`${body.url}`, 'Get');
      if (!accessible) {
        throw new UnprocessableEntityException(
          'The redirect url is not accessible',
        );
      }
      url = body.url;
    } else {
      url = null;
    }

    if (findClientBanners.length === 0) {
      if (body.main) {
        bannerPosition = null;
        bannerRotary = null
        size = '300*250';
      } else {
        bannerPosition = body.position;
        size = '150*125';
        bannerRotary = body.rotary
      }

      const banner = await this.prisma.bannerByClient.create({
        data: {
          name: body.name,
          coverImage: body.coverImage,
          size: size,
          event: eventForBanner,
          main: body.main,
          position: bannerPosition,
          url: url,
          rotary: bannerRotary,
          clientProfile: {
            connect: { id: client.profile.id },
          },
          file: {
            connect: { id: fileExist.id },
          },
        },
      });

      return {
        statusCode: HttpStatus.OK,
        message: 'New banner added to client profile',
        data: banner,
      };
    }

    if (
      body.main &&
      findClientBanners.filter((items) => items.main === true).length > 0
    ) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'This customer already has a main banner.',
        data: null,
      };
    }

    const existingBanner = findClientBanners
      .map((items) => items.name)
      .findIndex((group) => group.toLowerCase() === body.name.toLowerCase());

    if (existingBanner != -1) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'This banner already exist.',
        data: null,
      };
    }

    const findPosition = findClientBanners
      .map((items) => items.position)
      .findIndex((position) => position === body.position);

    if (findPosition != -1) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'This position has already been assigned to a banner.',
        data: null,
      };
    }

    if (body.main) {
      size = '300*250';
      bannerRotary = null
      bannerPosition = null
    } else {
      size = '150*125';
    }
    bannerRotary = body.rotary;
    bannerPosition = body.position;
    const banner = await this.prisma.bannerByClient.create({
      data: {
        name: body.name,
        size: size,
        event: eventForBanner,
        main: body.main,
        position: bannerPosition,
        url: url,
        rotary: bannerRotary,
        clientProfile: {
          connect: { id: client.profile.id },
        },
        file: {
          connect: { id: fileExist.id },
        },
      },
    });

    return {
      statusCode: HttpStatus.OK,
      message: 'New banner added to client profile',
      data: banner,
    };
  }

  async getBannersByClient(clientUid: string) {
    let inheritedClient;

    const client = await this.prisma.client.findFirst({
      where: { uid: clientUid },
      include: {
        profile: {
          include: {
            banner: true,
          },
        },
      },
    });

    if (client.profile === null || client.profile === undefined) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'This customer has no profile.',
        data: null,
      };
    }

    const profileIdsToSearch = [client.profile.id];
    let currentClient = client;

    if (
      currentClient.profile.inherits_from_id &&
      currentClient.profile.banner.length > 0
    ) {
      inheritedClient = await this.prisma.client.findFirst({
        where: { id: currentClient.profile.inherits_from_id },
        include: {
          profile: true,
        },
      });

      if (inheritedClient?.profile) {
        profileIdsToSearch.push(inheritedClient.profile.id);
      }
    }

    while (currentClient.profile.inherits_from_id) {
      if (currentClient?.profile.banner.length > 0) {
        break;
      }

      inheritedClient = await this.prisma.client.findFirst({
        where: { id: currentClient.profile.inherits_from_id },
        include: {
          profile: {
            include: {
              banner: true,
            },
          },
        },
      });

      if (inheritedClient?.profile) {
        profileIdsToSearch.push(inheritedClient.profile.id);
        currentClient = inheritedClient;
      } else {
        break;
      }
    }

    const banners = await this.prisma.bannerByClient.findMany({
      where: { clientProfileId: { in: profileIdsToSearch } },
      include: {
        file: {
          select: {
            uid: true,
            filename: true,
            size: true,
            url: true,
            mimeType: true,
          },
        },
      },
    });

    //call backend for events information
    const eventsIds = banners.map((items) => items.event);

    try {
      const eventResponse = await firstValueFrom(
        this.backendNats.send('findEventsForBanners', eventsIds),
      );

      const combinedData = (banners, eventResponse) => {
        return banners.map((banner) => {
          const matchedEvent = eventResponse.find(
            (event) => event.id === banner.event,
          );
          return {
            ...banner,
            event: matchedEvent || banner.event,
          };
        });
      };
      const resp = combinedData(banners, eventResponse);

      const sortResponse = resp.sort((a, b) => {
        if (a.main && !b.main) return -1;
        if (!a.main && b.main) return 1;

        if (a.position !== null && b.position !== null) {
          return a.position - b.position;
        }

        if (a.position !== null && b.position === null) return -1;
        if (a.position === null && b.position !== null) return 1;

        return 0;
      });

      const bannerByClient = sortResponse.reduce(
        (acc, banner) => {
          const key = banner.clientProfileId;
          if (!acc[key]) {
            acc[key] = [];
          }
          acc[key].push(banner);
          return acc;
        },
        {} as Record<string, typeof sortResponse>,
      );

      const clientPrincipal = bannerByClient[client.profile.id] || [];
      const herdado = bannerByClient[inheritedClient?.profile.id] || [];

      return {
        statusCode: HttpStatus.OK,
        message: `Banners`,
        data: {
          clientHeredado: herdado,
          clientPrincipal: clientPrincipal,
        },
      };
    } catch (error) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Event Not Found.',
        data: error,
      };
    }
  }

  async getOneBanner(bannerUid: string) {
    const findBanner = await this.prisma.bannerByClient.findFirst({
      where: { id: bannerUid },
      include: { clientProfile: true },
    });

    if (!findBanner) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Not Found.',
        data: null,
      };
    }

    if (findBanner.event != null) {
      const event = [];

      event.push(findBanner.event);

      //call backend for event information
      try {
        const eventResponse = await firstValueFrom(
          this.backendNats.send('findEventsForBanners', event),
        );

        const resp = {
          ...findBanner,
          event: eventResponse.find((event) => event.id === findBanner.event),
        };

        return {
          statusCode: HttpStatus.OK,
          message: `Banner`,
          data: resp,
        };
      } catch (error) {
        return {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Event Not Found.',
          data: error,
        };
      }
    }
  }

  async updateBanner(bannerUid: string, body: UpdateBanerDto) {
    let url;

    const search = await this.prisma.bannerByClient.findFirst({
      where: { id: bannerUid },
    });

    if (!search) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Not Found.',
        data: null,
      };
    }

    // Validate if file (coverImage) exists in database
    let fileExist = null;
    if (body.coverImage) {
      fileExist = await this.prisma.file.findFirst({
        where: { uid: body.coverImage },
      });
      if (!fileExist) {
        throw new UnprocessableEntityException(
          'The cover image does not exist in the database.',
        );
      }
    }

    // Validate if url is provided
    if (body.url) {
      const accessible = await isUrlAccessible(`${body.url}`, 'Get');
      if (!accessible) {
        throw new UnprocessableEntityException(
          'The redirect url is not accessible',
        );
      }
      url = body.url;
    } else {
      url = null;
    }

    if (body.main) {
      const findClientBanners = await this.prisma.bannerByClient.findMany({
        where: { clientProfileId: search.clientProfileId },
      });

      if (findClientBanners.filter((items) => items.main === true).length > 0) {
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'This customer already has a main banner.',
          data: null,
        };
      }

      const banner = await this.prisma.bannerByClient.update({
        where: { id: bannerUid },
        data: {
          name: body.name,
          coverImage: body.coverImage,
          event: body.event,
          position: null,
          main: body.main,
          url: url,
          rotary: null,
          file: {
            connect: { id: fileExist.id },
          },
        },
      });

      return {
        statusCode: HttpStatus.OK,
        message: 'Banner successfully updated to main.',
        data: banner,
      };
    }

    const banner = await this.prisma.bannerByClient.update({
      where: { id: bannerUid },
      data: {
        name: body.name,
        coverImage: body.coverImage,
        event: body.event,
        position: body.position,
        url: url,
        rotary: body.rotary,
        ...(fileExist && {
          file: {
            connect: { id: fileExist.id },
          },
        }),
      },
    });

    return {
      statusCode: HttpStatus.OK,
      message: 'Banner successfully updated.',
      data: banner,
    };
  }

  /**
   * Remove a banner by bannerUid
   * When deleting a banner, we need modify the positions of the other banners
   * to ensure there are no gaps in the sequence.
   */
  async deleteOneBanner(bannerUid: string) {
    const findBannersClient = await this.prisma.bannerByClient.findFirst({
      where: { id: bannerUid },
    });

    if (!findBannersClient) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Not Found.',
        data: null,
      };
    }

    const bannerPosition = findBannersClient.position;
    if (bannerPosition !== null) {
      // Find all banners of the same client with a position greater than the deleted banner's position
      const bannersToUpdate = await this.prisma.bannerByClient.findMany({
        where: {
          clientProfileId: findBannersClient.clientProfileId,
          position: {
            gt: bannerPosition,
          },
        },
      });

      // Decrement the position of each of these banners by 1
      for (const banner of bannersToUpdate) {
        await this.prisma.bannerByClient.update({
          where: { id: banner.id },
          data: { position: banner.position - 1 },
        });
      }
    }

    await this.prisma.bannerByClient.delete({
      where: { id: findBannersClient.id },
    });

    return {
      statusCode: HttpStatus.OK,
      message: `Banner successfully removed`,
      data: findBannersClient,
    };
  }
}
