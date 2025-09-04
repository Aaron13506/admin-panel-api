import { IsNumber, IsOptional } from 'class-validator';

export class FindAllTeamDto {
  @IsNumber()
  @IsOptional()
  take?: number;

  @IsNumber()
  @IsOptional()
  page?: number;
}
