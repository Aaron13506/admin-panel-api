import { Controller, ParseUUIDPipe } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CreateCoinDto } from './dto/create-coin-microservice.dto';
import { UpdateCoinDto } from './dto/update-coin-microservice.dto';
import { CoinService } from './coin.service';
import { paginationDto } from './dto/pagination.dto';

@Controller('COIN_SERVICE')
export class CoinController {
  constructor(private readonly coinMicroserviceService: CoinService) {}
  @MessagePattern('createCoinMicroservice')
  create(@Payload() createCoinDto: CreateCoinDto) {
    return this.coinMicroserviceService.create(createCoinDto);
  }

  @MessagePattern('findAllCoinMicroservice')
  findAll(@Payload() paginationDto: paginationDto) {
    return this.coinMicroserviceService.findAll(paginationDto);
  }

  @MessagePattern('findOneCoinMicroservice')
  findOne(@Payload('id', ParseUUIDPipe) id: string) {
    return this.coinMicroserviceService.findOne(id);
  }

  @MessagePattern('updateCoinMicroservice')
  update(@Payload() updateCoinMicroserviceDto: UpdateCoinDto) {
    return this.coinMicroserviceService.update(updateCoinMicroserviceDto);
  }

  @MessagePattern('removeCoinMicroservice')
  remove(@Payload() id: string) {
    return this.coinMicroserviceService.remove(id);
  }
}
