import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiInternalServerErrorResponse } from '@nestjs/swagger';
import { ApiErrorResponseDto } from '../../common/interfaces/api-response.interface';

export function ApiHealthCheck() {
  return applyDecorators(
    ApiOperation({
      summary: 'Health check',
      description: 'Returns the health status of the application',
    }),
    ApiResponse({
      status: 200,
      description: 'Application is healthy',
      schema: {
        example: {
          status: 'ok',
          timestamp: '2024-06-15T10:00:00.000Z',
          service: 'web-push-backend',
        },
      },
    }),
    ApiInternalServerErrorResponse({
      description: 'Application is unhealthy',
      type: ApiErrorResponseDto,
    }),
  );
}
