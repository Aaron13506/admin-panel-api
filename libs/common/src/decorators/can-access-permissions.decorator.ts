import { SetMetadata } from '@nestjs/common';
import { UserPermissionsType } from '../types';

export const PERMISSIONS_KEY = 'permissions';

export const CanAccessPermissions = (roles: UserPermissionsType[]) =>
  SetMetadata(PERMISSIONS_KEY, roles);
