import { Test, TestingModule } from '@nestjs/testing';
import { LeagueController } from './league.controller';
import { LeagueService } from './league.service';

describe('LeagueController', () => {
  let leagueController: LeagueController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [LeagueController],
      providers: [LeagueService],
    }).compile();

    leagueController = app.get<LeagueController>(LeagueController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(leagueController.getHello()).toBe('Hello World!');
    });
  });
});
