/**
 * Middleware to authenticate requests using a Bearer token.
 * It checks the token against the database and ensures it is valid and not expired.
 * If the token is valid, it allows the request to proceed; otherwise, it throws an UnauthorizedException.
 *
 * @author rosellpp <rpupopolanco@gmail.com>
 */

import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { SqlService } from '@app/sql';

// Excepts: GET /v1/bets
const excepts = [
  '/v1/bets',
  '/v1/bets/{uid}',
  '/v1/bets/validate/odd',
  '/v1/bets/betting',
];

/**
 * Function for check if a path is excepted in the middleware checks
 */
function isExcepted(path: string) {
  return excepts.some((route) => {
    const regex = new RegExp(
      '^' + route.replace(/\{[^/]+\}/g, '[0-9a-fA-F-]{36}') + '$',
    );
    return regex.test(path);
  });
}

const includePipeline = {
  clientUser: {
    select: {
      username: true,
      email: true,
      status: true,
      type: true,
      token: true,
    },
  },
  client: {
    select: {
      id: true,
      uid: true,
      name: true,
      status: true,
      timezone: true,
      token: true,
      profile: {
        select: {
          sportsUids: true,
          max_odds: true,
          combinations: true,
        },
      },
    },
  },
};

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly prisma: SqlService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const excepted = isExcepted(req.path);
    const authHeader = req.headers.authorization;

    // If route is excepted
    if (excepted) {
      // If there is token, try add client info to session
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        const session = await this.prisma.clientUserSession.findFirst({
          where: {
            token,
            expires_at: {
              gt: new Date(),
            },
          },
          include: includePipeline,
        });
        if (session) {
          req['clientUserSession'] = session;
        }
      }
      return next();
    }

    // If route is not excepted, the token must be valid
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('No token provided');
    }

    const token = authHeader.split(' ')[1];

    const session = await this.prisma.clientUserSession.findFirst({
      where: {
        token,
        expires_at: {
          gt: new Date(),
        },
      },
      include: includePipeline,
    });

    if (!session) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    req['clientUserSession'] = session;
    next();
  }
}
