/**
 * Service for manage the historical over the app
 */

import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { RegisterHistoricalDto } from './dto/historical.dto';

@Injectable()
export class HistoricalNatsService {
  constructor(
    @Inject('HISTORICAL_SERVICE') private readonly client: ClientProxy,
  ) {}

  async registrar(registerData: RegisterHistoricalDto): Promise<void> {
    console.log(`HistoricalNatsService -> registrar`);

    // Emit the event on channel historical.register
    this.client.emit('historical.register', registerData);
  }
}
