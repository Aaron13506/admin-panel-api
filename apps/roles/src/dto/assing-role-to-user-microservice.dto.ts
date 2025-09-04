import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class assingRoleToUserDto {
  @IsString()
  @ApiProperty({})
  idRole: string;

  @IsNumber()
  @ApiProperty({})
  idUser: number;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    description: 'remove role',
    example: false,
  })
  removeRole?: boolean;
}
