import { Test, TestingModule } from '@nestjs/testing';
import { CoinController } from './coin.controller';
import { CoinService } from './coin.service';

describe('CoinController', () => {
  let CoinController: CoinController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [CoinController],
      providers: [CoinService],
    }).compile();

    CoinController = app.get<CoinController>(CoinController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(CoinController.getHello()).toBe('Hello World!');
    });
  });
});
