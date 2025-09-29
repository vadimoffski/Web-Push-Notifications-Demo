import { ApiProperty } from '@nestjs/swagger';

export class SubscriptionResponseDto {
  @ApiProperty({ description: 'Subscription ID', example: '507f1f77bcf86cd799439011' })
  id: string;

  @ApiProperty({
    description: 'Push subscription endpoint',
    example: 'https://fcm.googleapis.com/fcm/send/...',
  })
  endpoint: string;

  @ApiProperty({
    description: 'P256DH key for encryption',
    example: 'BEl62iUYgUivxIkv69yViEuiBIa40HI...',
  })
  p256dh: string;

  @ApiProperty({ description: 'Authentication key', example: 'tBHItJI5svbpez7KI4CCXg==' })
  auth: string;

  @ApiProperty({ description: 'Subscription status', example: true })
  active: boolean;

  @ApiProperty({
    description: 'User agent string',
    required: false,
    example: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  })
  userAgent?: string;

  @ApiProperty({ description: 'IP address', required: false, example: '192.168.1.100' })
  ipAddress?: string;

  @ApiProperty({
    description: 'Subscription timestamp',
    type: 'string',
    format: 'date-time',
    example: '2024-06-15T10:00:00.000Z',
  })
  subscribedAt: string;

  @ApiProperty({
    description: 'Last activity timestamp',
    required: false,
    type: 'string',
    format: 'date-time',
    example: '2024-06-15T10:05:00.000Z',
  })
  lastActivityAt?: string;
}

export class SubscriptionListResponseDto {
  @ApiProperty({ description: 'Total number of subscriptions', example: 150 })
  count: number;

  @ApiProperty({
    description: 'Array of subscriptions',
    type: [SubscriptionResponseDto],
  })
  subscriptions: SubscriptionResponseDto[];
}

export class VapidKeyResponseDto {
  @ApiProperty({
    description: 'VAPID public key for push notifications',
    example:
      'BMnrcu-SYhJsqnveJm9k1qQsWPwIXIXa21hGiiGtkqHpA995U2oRLcUUSwY-1tx4xDYPPKHq1Ajp2yYqpab6ocY',
  })
  publicKey: string;
}

export class SubscriptionStatsResponseDto {
  @ApiProperty({ description: 'Total subscriptions', example: 500 })
  totalSubscriptions: number;

  @ApiProperty({ description: 'Active subscriptions', example: 450 })
  activeSubscriptions: number;

  @ApiProperty({ description: 'Inactive subscriptions', example: 50 })
  inactiveSubscriptions: number;

  @ApiProperty({ description: 'Subscriptions added today', example: 25 })
  subscriptionsToday: number;

  @ApiProperty({ description: 'Subscriptions added this week', example: 150 })
  subscriptionsThisWeek: number;

  @ApiProperty({ description: 'Subscriptions added this month', example: 300 })
  subscriptionsThisMonth: number;
}
