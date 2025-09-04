/**
 * Interfaces for use in the user client authentication process
 */

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

/**
 * Interface for the response from the authentication endpoint
 */
export interface IAuthResponse {
  success: boolean;
  user?: {
    name: string;
    email: string;
    wallet: {
      balance: number;
      currency: string;
    };
  };
  error?: string;
}

/**
 * Interface for the response from the validation session endpoint
 */
export interface ISessionToken {
  token: string;
  expires_at: Date;
  expires_in?: string;
  user: object;
}

export class AuthenticateUserDto {
  @ApiProperty({
    description: `A token string used to authenticate the user`,
    example: `51d65e8f91e34753b526`,
  })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({
    description: `A valid uuid string`,
    example: `51d65e8f-91e3-4753-b526-e0c19bffb83b`,
  })
  @IsString()
  @IsUUID()
  @IsNotEmpty()
  client_uid: string;
}
