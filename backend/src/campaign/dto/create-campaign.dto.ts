import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsObject,
  IsDateString,
  IsUrl,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCampaignDto {
  @ApiProperty({
    description: 'Campaign name',
    example: 'Summer Sale 2024',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    description: 'Notification title',
    example: 'Summer Sale is Here!',
    maxLength: 200,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @ApiProperty({
    description: 'Notification body text',
    example: 'Get up to 50% off on all items!',
    maxLength: 500,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  body: string;

  @ApiProperty({
    description: 'Icon URL for the notification',
    required: false,
    example: 'https://example.com/icon.png',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @IsUrl()
  @MaxLength(500)
  icon?: string;

  @ApiProperty({
    description: 'Badge URL for the notification',
    required: false,
    example: 'https://example.com/badge.png',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @IsUrl()
  @MaxLength(500)
  badge?: string;

  @ApiProperty({
    description: 'Image URL for the notification',
    required: false,
    example: 'https://example.com/image.png',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @IsUrl()
  @MaxLength(500)
  image?: string;

  @ApiProperty({
    description: 'Additional data payload to be sent with the notification',
    required: false,
    example: { url: 'https://example.com/sale', category: 'electronics', discount: 50 },
    type: 'object',
  })
  @IsOptional()
  @IsObject()
  data?: Record<string, any>;

  @ApiProperty({
    description: 'Schedule campaign for later execution (ISO 8601 date string)',
    required: false,
    example: '2024-06-15T10:00:00.000Z',
    type: 'string',
    format: 'date-time',
  })
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;
}
