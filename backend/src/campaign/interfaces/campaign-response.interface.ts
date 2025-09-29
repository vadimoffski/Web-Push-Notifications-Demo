import { ApiProperty } from '@nestjs/swagger';

export class CampaignResponseDto {
  @ApiProperty({ description: 'Campaign ID', example: '507f1f77bcf86cd799439011' })
  id: string;

  @ApiProperty({ description: 'Campaign name', example: 'Summer Sale 2024' })
  name: string;

  @ApiProperty({ description: 'Notification title', example: 'Summer Sale is Here!' })
  title: string;

  @ApiProperty({
    description: 'Notification body text',
    example: 'Get up to 50% off on all items!',
  })
  body: string;

  @ApiProperty({
    description: 'Campaign status',
    enum: ['pending', 'running', 'paused', 'completed', 'failed'],
    example: 'pending',
  })
  status: string;

  @ApiProperty({
    description: 'Notification icon URL',
    required: false,
    example: 'https://example.com/icon.png',
  })
  icon?: string;

  @ApiProperty({
    description: 'Notification badge URL',
    required: false,
    example: 'https://example.com/badge.png',
  })
  badge?: string;

  @ApiProperty({
    description: 'Notification image URL',
    required: false,
    example: 'https://example.com/image.png',
  })
  image?: string;

  @ApiProperty({
    description: 'Additional data payload',
    required: false,
    type: 'object',
    example: { url: 'https://example.com/sale', category: 'electronics' },
  })
  data?: any;

  @ApiProperty({
    description: 'Scheduled execution time',
    required: false,
    type: 'string',
    format: 'date-time',
    example: '2024-06-15T10:00:00.000Z',
  })
  scheduledAt?: string;

  @ApiProperty({
    description: 'Campaign start time',
    required: false,
    type: 'string',
    format: 'date-time',
    example: '2024-06-15T10:00:00.000Z',
  })
  startedAt?: string;

  @ApiProperty({
    description: 'Campaign completion time',
    required: false,
    type: 'string',
    format: 'date-time',
    example: '2024-06-15T10:05:00.000Z',
  })
  completedAt?: string;

  @ApiProperty({
    description: 'Total number of subscriptions',
    required: false,
    example: 150,
  })
  totalSubscriptions?: number;

  @ApiProperty({
    description: 'Number of successful deliveries',
    required: false,
    example: 145,
  })
  successfulDeliveries?: number;

  @ApiProperty({
    description: 'Number of failed deliveries',
    required: false,
    example: 5,
  })
  failedDeliveries?: number;

  @ApiProperty({
    description: 'Error messages from failed deliveries',
    required: false,
    type: [String],
    example: ['Failed to send to subscription 123', 'Invalid endpoint for subscription 456'],
  })
  errors?: string[];

  @ApiProperty({
    description: 'Campaign creation time',
    type: 'string',
    format: 'date-time',
    example: '2024-06-15T09:30:00.000Z',
  })
  createdAt: string;
}

export class CampaignListResponseDto {
  @ApiProperty({ description: 'Total number of campaigns', example: 25 })
  count: number;

  @ApiProperty({
    description: 'Array of campaigns',
    type: [CampaignResponseDto],
  })
  campaigns: CampaignResponseDto[];
}

export class CampaignStatsResponseDto {
  @ApiProperty({ description: 'Total campaigns', example: 100 })
  totalCampaigns: number;

  @ApiProperty({ description: 'Pending campaigns', example: 5 })
  pendingCampaigns: number;

  @ApiProperty({ description: 'Running campaigns', example: 2 })
  runningCampaigns: number;

  @ApiProperty({ description: 'Completed campaigns', example: 90 })
  completedCampaigns: number;

  @ApiProperty({ description: 'Failed campaigns', example: 3 })
  failedCampaigns: number;

  @ApiProperty({ description: 'Total notifications sent', example: 15000 })
  totalNotificationsSent: number;

  @ApiProperty({ description: 'Success rate percentage', example: 96.5 })
  successRate: number;
}
