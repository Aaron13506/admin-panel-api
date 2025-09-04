import { Controller, Get } from '@nestjs/common';
import { ClientsCoinService } from './clients-coin.service';

@Controller()
export class ClientsCoinController {
  constructor(private readonly clientsCoinService: ClientsCoinService) {}

  @Get()
  getHello(): string {
    return this.clientsCoinService.getHello();
  }
}
