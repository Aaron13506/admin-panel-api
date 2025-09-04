import { Test, TestingModule } from '@nestjs/testing';
import { ClientsCoinController } from './clients-coin.controller';
import { ClientsCoinService } from './clients-coin.service';

describe('ClientsCoinController', () => {
  let clientsCoinController: ClientsCoinController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [ClientsCoinController],
      providers: [ClientsCoinService],
    }).compile();

    clientsCoinController = app.get<ClientsCoinController>(
      ClientsCoinController,
    );
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(clientsCoinController.getHello()).toBe('Hello World!');
    });
  });
});
