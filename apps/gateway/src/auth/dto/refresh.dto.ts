import { ApiProperty } from '@nestjs/swagger';
import { IsJWT } from 'class-validator';

export class RefreshDto {
  @IsJWT()
  @ApiProperty()
  public refresh_token: string;
}
