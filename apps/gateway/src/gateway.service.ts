import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class GatewayService {
  constructor(
    @Inject('HISTORICAL_SERVICE') private readonly historical: ClientProxy,
  ) {}

  getHello() {
    return `Hello from Gateway App in App API`;
  }

  /**
   * Obtain a historical logs
   *
   * @param filter - The filter criteria for the historical actions
   * @param page - The page number to list
   * @param pageSize - The number of items to display per page
   * @returns A list of historical actions based on the provided filter, page, and pageSize
   */
  getHistoricalActions(filter: any, page: number = 1, pageSize: number = 10) {
    // This method should interact with the historical service tofetch historical actions.
    return this.historical.send('historical.getActions', {
      filter,
      page,
      pageSize,
    });
  }
}
