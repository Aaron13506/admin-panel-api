/**
 * Decorator
 *
 * For extract the information of client user session from request
 *
 * @author rosellpp <rpupopolanco@gmail.com>
 * @copyright 2025 Ing. Rosell Pupo Polanco
 */

import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RequestWithSession } from '../interfaces/session.interface';

export const Session = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<RequestWithSession>();
    return request.clientUserSession;
  },
);
