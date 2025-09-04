import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { PERMISSIONS_KEY } from '../decorators';
import { UserPermissionsType } from '../types';
import { User } from '@prisma/client';

@Injectable()
export class PermissionsAuthGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  public canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const requiredPermissions = this.reflector.get<UserPermissionsType[]>(
      PERMISSIONS_KEY,
      context.getHandler(),
    );

    if (!requiredPermissions?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user as User & {
      role?: {
        permissions?: { name: string }[];
      };
    };

    const hasPermission = requiredPermissions.some(
      (perm) =>
        user.role?.permissions?.some((userPerm) => userPerm.name === perm) ===
        true,
    );
    return Boolean(user && hasPermission);
  }
}
