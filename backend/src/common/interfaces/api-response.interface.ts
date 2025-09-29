import { ApiProperty } from '@nestjs/swagger';

export class ApiResponseDto<T = any> {
  @ApiProperty({ description: 'Indicates if the request was successful' })
  success: boolean;

  @ApiProperty({ description: 'Response message' })
  message?: string;

  @ApiProperty({ description: 'Response data', required: false })
  data?: T;

  @ApiProperty({ description: 'Total count for paginated responses', required: false })
  count?: number;
}

export class ApiErrorResponseDto {
  @ApiProperty({ description: 'Indicates if the request was successful', example: false })
  success: false;

  @ApiProperty({
    description: 'Error details',
    type: 'object',
    properties: {
      code: { type: 'string', description: 'Error code' },
      message: { type: 'string', description: 'Error message' },
      details: { type: 'object', description: 'Additional error details' },
      timestamp: { type: 'string', format: 'date-time', description: 'Error timestamp' },
      requestId: { type: 'string', description: 'Request ID for tracking' },
    },
  })
  error: {
    code: string;
    message: string;
    details?: any;
    timestamp: string;
    requestId?: string;
  };
}

export class PaginatedResponseDto<T = any> extends ApiResponseDto<T[]> {
  @ApiProperty({ description: 'Total number of items', example: 100 })
  count: number;

  @ApiProperty({ description: 'Array of items' })
  data: T[];
}
