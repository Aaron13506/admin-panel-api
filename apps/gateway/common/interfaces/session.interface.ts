import { Request } from 'express';
import { ClientUserSession } from '@prisma/client';

// Format of combinations object
type combinationType = {
  [key: string]: [string, string];
};

export interface RequestWithSession extends Request {
  clientUserSession: ClientUserSession & {
    client: {
      profile: {
        sportsUids: string[];
        max_odds?: number;
        combinations?: combinationType;
      };
    };
    clientUser: object;
  };
}
