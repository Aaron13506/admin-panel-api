import { IsJWT } from 'class-validator';

export class ValidateLoginDto {
  @IsJWT()
  public access_token: string;
}
