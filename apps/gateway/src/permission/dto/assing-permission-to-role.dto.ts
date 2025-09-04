import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString } from 'class-validator';

export class AssingPermissionDto {
  @IsString()
  @ApiProperty({})
  idRole: string;

  @IsArray()
  @ApiProperty({
    description: 'Arrays Id',
    example: ['permissionId', 'permisionId'],
  })
  idPermission: string;

  @IsString()
  @IsOptional()
  @ApiProperty({})
  option: string;
}
