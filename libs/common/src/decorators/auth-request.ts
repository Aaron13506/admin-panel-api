import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsAuthGuard } from '../auth/permissions.guard';
import { CanAccessPermissions } from './can-access-permissions.decorator';
import { UserPermissionsType } from '../types/UserPermissions.type';

export interface AuthRequestI {
  permissions?: UserPermissionsType[];
}

export function AuthRequest({ permissions }: AuthRequestI) {
  return applyDecorators(
    ApiBearerAuth(),
    UseGuards(JwtAuthGuard, PermissionsAuthGuard),
    CanAccessPermissions(permissions || []),
  );
}
