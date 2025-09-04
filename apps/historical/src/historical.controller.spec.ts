import { Test, TestingModule } from '@nestjs/testing';
import { HistoricalController } from './historical.controller';
import { HistoricalService } from './historical.service';

describe('HistoricalController', () => {
  let historicalController: HistoricalController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [HistoricalController],
      providers: [HistoricalService],
    }).compile();

    historicalController = app.get<HistoricalController>(HistoricalController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(historicalController.getHello()).toBe('Hello World!');
    });
  });
});
