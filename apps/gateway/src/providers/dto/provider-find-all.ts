import { IsNumber, IsOptional } from 'class-validator';

export class FindAllProviderDto {
  @IsNumber()
  @IsOptional()
  take?: number;

  @IsNumber()
  @IsOptional()
  page?: number;
}
