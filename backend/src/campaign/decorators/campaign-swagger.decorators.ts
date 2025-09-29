import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiInternalServerErrorResponse,
} from '@nestjs/swagger';
import { UpdateCampaignDto } from '../dto/update-campaign.dto';
import {
  ApiResponseDto,
  ApiErrorResponseDto,
  PaginatedResponseDto,
} from '../../common/interfaces/api-response.interface';
import { CampaignResponseDto } from '../interfaces/campaign-response.interface';

export function ApiCreateCampaign() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create and launch a new push notification campaign',
      description:
        'Creates a new push notification campaign and schedules it for delivery. If scheduledAt is provided, the campaign will be executed at the specified time.',
    }),
    ApiBody({
      type: 'CreateCampaignDto',
      description: 'Campaign data including notification content and scheduling information',
    }),
    ApiResponse({
      status: 201,
      description: 'Campaign created and scheduled successfully',
      type: ApiResponseDto,
      schema: {
        example: {
          success: true,
          message: 'Campaign created successfully',
          campaign: {
            id: '507f1f77bcf86cd799439011',
            name: 'Summer Sale 2024',
            status: 'pending',
            scheduledAt: '2024-06-15T10:00:00.000Z',
            createdAt: '2024-06-15T09:30:00.000Z',
          },
        },
      },
    }),
    ApiBadRequestResponse({
      description: 'Invalid campaign data or validation errors',
      type: ApiErrorResponseDto,
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ApiErrorResponseDto,
    }),
  );
}

export function ApiGetAllCampaigns() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get all campaigns',
      description:
        'Retrieves a list of all campaigns with their current status and delivery statistics',
    }),
    ApiResponse({
      status: 200,
      description: 'Returns list of all campaigns',
      type: PaginatedResponseDto,
      schema: {
        example: {
          count: 25,
          campaigns: [
            {
              id: '507f1f77bcf86cd799439011',
              name: 'Summer Sale 2024',
              title: 'Summer Sale is Here!',
              body: 'Get up to 50% off on all items!',
              status: 'completed',
              totalSubscriptions: 150,
              successfulDeliveries: 145,
              failedDeliveries: 5,
              scheduledAt: '2024-06-15T10:00:00.000Z',
              startedAt: '2024-06-15T10:00:00.000Z',
              completedAt: '2024-06-15T10:05:00.000Z',
              createdAt: '2024-06-15T09:30:00.000Z',
              errors: ['Failed to send to subscription 123'],
            },
          ],
        },
      },
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ApiErrorResponseDto,
    }),
  );
}

export function ApiGetCampaignById() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get campaign by ID',
      description:
        'Retrieves detailed information about a specific campaign including delivery statistics and errors',
    }),
    ApiParam({
      name: 'id',
      description: 'Campaign ID',
      example: '507f1f77bcf86cd799439011',
      type: 'string',
    }),
    ApiResponse({
      status: 200,
      description: 'Returns campaign details',
      type: ApiResponseDto,
      schema: {
        example: {
          success: true,
          campaign: {
            id: '507f1f77bcf86cd799439011',
            name: 'Summer Sale 2024',
            title: 'Summer Sale is Here!',
            body: 'Get up to 50% off on all items!',
            status: 'completed',
            totalSubscriptions: 150,
            successfulDeliveries: 145,
            failedDeliveries: 5,
            scheduledAt: '2024-06-15T10:00:00.000Z',
            startedAt: '2024-06-15T10:00:00.000Z',
            completedAt: '2024-06-15T10:05:00.000Z',
            createdAt: '2024-06-15T09:30:00.000Z',
            errors: ['Failed to send to subscription 123'],
          },
        },
      },
    }),
    ApiNotFoundResponse({
      description: 'Campaign not found',
      type: ApiErrorResponseDto,
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ApiErrorResponseDto,
    }),
  );
}

export function ApiUpdateCampaign() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update a campaign',
      description:
        'Updates an existing campaign with new data. Only provided fields will be updated.',
    }),
    ApiParam({
      name: 'id',
      description: 'Campaign ID',
      example: '507f1f77bcf86cd799439011',
      type: 'string',
    }),
    ApiBody({
      type: UpdateCampaignDto,
      description: 'Campaign data to update. Only include fields you want to change.',
      schema: {
        example: {
          name: 'Updated Summer Sale 2024',
          title: 'Updated Summer Sale is Here!',
          body: 'Get up to 60% off on all items!',
          icon: 'https://example.com/new-icon.png',
          badge: 'https://example.com/new-badge.png',
          image: 'https://example.com/new-image.png',
          data: {
            url: 'https://example.com/updated-sale',
            category: 'electronics',
            discount: 60,
          },
          scheduledAt: '2024-06-20T10:00:00.000Z',
        },
      },
    }),
    ApiResponse({
      status: 200,
      description: 'Campaign updated successfully',
      type: ApiResponseDto,
      schema: {
        example: {
          success: true,
          message: 'Campaign updated successfully',
          campaign: {
            id: '507f1f77bcf86cd799439011',
            name: 'Updated Summer Sale 2024',
            title: 'Updated Summer Sale is Here!',
            body: 'Get up to 60% off on all items!',
            status: 'pending',
            createdAt: '2024-06-15T09:30:00.000Z',
            scheduledAt: '2024-06-20T10:00:00.000Z',
          },
        },
      },
    }),
    ApiNotFoundResponse({
      description: 'Campaign not found',
      type: ApiErrorResponseDto,
    }),
    ApiBadRequestResponse({
      description: 'Invalid campaign data or validation errors',
      type: ApiErrorResponseDto,
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ApiErrorResponseDto,
    }),
  );
}

export function ApiPauseCampaign() {
  return applyDecorators(
    ApiOperation({
      summary: 'Pause a running campaign',
      description:
        'Pauses a currently running campaign. Only campaigns with status "running" can be paused.',
    }),
    ApiParam({
      name: 'id',
      description: 'Campaign ID',
      example: '507f1f77bcf86cd799439011',
      type: 'string',
    }),
    ApiResponse({
      status: 200,
      description: 'Campaign paused successfully',
      type: ApiResponseDto,
      schema: {
        example: {
          success: true,
          message: 'Campaign paused successfully',
        },
      },
    }),
    ApiBadRequestResponse({
      description: 'Campaign cannot be paused (wrong status)',
      type: ApiErrorResponseDto,
    }),
    ApiNotFoundResponse({
      description: 'Campaign not found',
      type: ApiErrorResponseDto,
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ApiErrorResponseDto,
    }),
  );
}

export function ApiResumeCampaign() {
  return applyDecorators(
    ApiOperation({
      summary: 'Resume a paused campaign',
      description: 'Resumes a paused campaign. Only campaigns with status "paused" can be resumed.',
    }),
    ApiParam({
      name: 'id',
      description: 'Campaign ID',
      example: '507f1f77bcf86cd799439011',
      type: 'string',
    }),
    ApiResponse({
      status: 200,
      description: 'Campaign resumed successfully',
      type: ApiResponseDto,
      schema: {
        example: {
          success: true,
          message: 'Campaign resumed successfully',
        },
      },
    }),
    ApiBadRequestResponse({
      description: 'Campaign cannot be resumed (wrong status)',
      type: ApiErrorResponseDto,
    }),
    ApiNotFoundResponse({
      description: 'Campaign not found',
      type: ApiErrorResponseDto,
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ApiErrorResponseDto,
    }),
  );
}

export function ApiCampaignIdParam() {
  return applyDecorators(
    ApiParam({
      name: 'id',
      description: 'Campaign ID',
      example: '507f1f77bcf86cd799439011',
      type: 'string',
    }),
  );
}

export function ApiDeleteCampaign() {
  return applyDecorators(
    ApiOperation({
      summary: 'Delete a campaign',
      description: 'Permanently deletes a campaign from the system.',
    }),
    ApiParam({
      name: 'id',
      description: 'Campaign ID',
      example: '507f1f77bcf86cd799439011',
      type: 'string',
    }),
    ApiResponse({
      status: 200,
      description: 'Campaign deleted successfully',
      type: ApiResponseDto,
      schema: {
        example: {
          success: true,
          message: 'Campaign deleted successfully',
        },
      },
    }),
    ApiNotFoundResponse({
      description: 'Campaign not found',
      type: ApiErrorResponseDto,
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ApiErrorResponseDto,
    }),
  );
}

export function ApiCommonResponses() {
  return applyDecorators(
    ApiBadRequestResponse({
      description: 'Invalid request data',
      type: ApiErrorResponseDto,
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ApiErrorResponseDto,
    }),
  );
}
