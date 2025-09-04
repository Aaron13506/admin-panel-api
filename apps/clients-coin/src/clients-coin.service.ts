import { Injectable } from '@nestjs/common';

@Injectable()
export class ClientsCoinService {
  getHello(): string {
    return 'Hello World!';
  }
}
