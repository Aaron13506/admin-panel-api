import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class CreateBetTypeDto {
  @ApiProperty({
    description: 'The name of the bet type',
    example: 'Over/Under',
    required: true,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'The status of the bet type, if active or not',
    example: true,
    required: false,
    type: Boolean,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  active?: boolean;

  @ApiProperty({
    description: 'The bet type template uid related with bet type',
    example: '2826d063-c221-4ea4-a743-56ae50609139',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  betTypeTemplateUid?: string;
}

export class UpdateBetTypeDto {
  @ApiProperty({
    description: 'The uuid of the bet type',
    example: '6092826d-c221-4ea4-a743-56ae50063139',
    required: true,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  uid?: string;

  @ApiProperty({
    description: 'The name of the bet type',
    example: 'Over/Under',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: 'The status of the bet type, if active or not',
    example: true,
    required: false,
    type: Boolean,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  active?: boolean;

  @ApiProperty({
    description: 'The bet type template uid related with bet type',
    example: '2826d063-c221-4ea4-a743-56ae50609139',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  betTypeTemplateUid?: string;
}

export class DestroyBetTypeDto {
  @ApiProperty({
    description: 'The uuid of the bet type',
    example: '6092826d-c221-4ea4-a743-56ae50063139',
    required: true,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  uid: string;
}
