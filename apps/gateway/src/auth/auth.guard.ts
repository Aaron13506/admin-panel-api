import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ClientProxy } from '@nestjs/microservices';
import { Observable } from 'rxjs';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject('AUTH_SERVICE') private authClient: ClientProxy,
    private readonly reflector: Reflector,
  ) {}

  canActivate(ctx: ExecutionContext): Observable<boolean> | boolean {
    const isPublic = this.reflector.get<boolean>('isPublic', ctx.getHandler());

    if (isPublic) {
      return true;
    }
    const headers = ctx.switchToHttp().getRequest().headers;
    const authorizationToken = headers.authorization;
    if (!authorizationToken) return false;
    const access_token = authorizationToken.replace('Bearer ', '');
    return this.authClient.send('auth.validate', { access_token });
  }
}
