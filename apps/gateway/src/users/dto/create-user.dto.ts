import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  @ApiProperty({
    description: 'User email',
    example: 'linKuei@gmail.com',
  })
  email: string;

  @IsString()
  @ApiProperty({
    description: 'User name',
    example: 'kuaiLiang',
  })
  name: string;

  @IsString()
  @ApiProperty({
    description: 'Password',
    example: 'k*****',
  })
  password: string;

  @IsString()
  @ApiProperty({
    description: 'Country',
    example: 'USA',
  })
  country: string;
}
