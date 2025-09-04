import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { BannerService } from './banner.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ClientsGatewayService } from '../clients/clients.service';
import { CreateBannerDto, UpdateBanerDto } from './dto/banner-dtos.dto';

@ApiTags('Banners')
@Controller('v1/banners')
export class BannerController {
  constructor(
    private readonly bannerService: BannerService,
    private readonly clientService: ClientsGatewayService,
  ) {}

  @Post(':clientUid')
  createBannerForClient(
    @Body() body: CreateBannerDto,
    @Param('clientUid') clientUid: string,
  ) {
    return this.bannerService.createBannerForClient(clientUid, body);
  }

  @Get('by/client/:clientUid')
  findBannersByClient(@Param('clientUid') clientUid: string) {
    return this.bannerService.getBannersByClient(clientUid);
  }

  @Get(':bannerUid')
  findOneBanner(@Param('bannerUid') bannerUid: string) {
    return this.bannerService.getOneBanner(bannerUid);
  }

  @Get('by/client/')
  @ApiBearerAuth()
  async getBannersByClient(@Req() request: Request) {
    const token = (request.headers as any).authorization;

    if (!token) {
      throw new UnauthorizedException('No token provided');
    }
    const sessionInfo = await firstValueFrom(
      this.clientService.validateClientUserToken(token.replace('Bearer ', '')),
    );

    if (!sessionInfo) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    return this.bannerService.getBannersByClient(sessionInfo.user.client_uid);
  }

  @Patch(':bannerUid')
  updateBanner(
    @Param('bannerUid') bannerUid: string,
    @Body() body: UpdateBanerDto,
  ) {
    return this.bannerService.updateBanner(bannerUid, body);
  }

  @Delete(':bannerUid')
  deleteBanner(@Param('bannerUid') bannerUid: string) {
    return this.bannerService.deleteOneBanner(bannerUid);
  }
}
