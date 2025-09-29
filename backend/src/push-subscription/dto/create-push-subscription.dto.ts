import {
  IsString,
  IsNotEmpty,
  IsOptional,
  ValidateNested,
  IsUrl,
  MaxLength,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class PushSubscriptionKeysDto {
  @ApiProperty({
    description: 'P256DH key for encryption',
    example: 'BEl62iUYgUivxIkv69yViEuiBIa40HIg4wKv0s7QzJg9uL2z0...',
    maxLength: 200,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  @Matches(/^[A-Za-z0-9+/=_-]+$/, { message: 'p256dh must be a valid base64-encoded key' })
  p256dh: string;

  @ApiProperty({
    description: 'Authentication key',
    example: 'tBHItJI5svbpez7KI4CCXg==',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Matches(/^[A-Za-z0-9+/=_-]+$/, { message: 'auth must be a valid base64-encoded key' })
  auth: string;
}

export class CreatePushSubscriptionDto {
  @ApiProperty({
    description: 'Push service endpoint URL',
    example: 'https://fcm.googleapis.com/fcm/send/...',
    maxLength: 500,
  })
  @IsString()
  @IsNotEmpty()
  @IsUrl()
  @MaxLength(500)
  endpoint: string;

  @ApiProperty({
    description: 'Subscription keys for encryption and authentication',
    type: PushSubscriptionKeysDto,
  })
  @ValidateNested()
  @Type(() => PushSubscriptionKeysDto)
  keys: PushSubscriptionKeysDto;

  @ApiProperty({
    description: 'User agent string from the client',
    required: false,
    example: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  userAgent?: string;
}
