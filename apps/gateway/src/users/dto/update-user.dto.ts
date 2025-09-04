import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
import { IsEmail, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @IsOptional()
  @IsEmail()
  @ApiProperty({
    description: 'User email',
    example: 'linKuei@gmail.com',
  })
  email: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'User name',
    example: 'kuaiLiang',
  })
  name: string;
}
