import { IsJWT } from 'class-validator';

export class RefreshDto {
  @IsJWT()
  public refresh_token: string;
}

