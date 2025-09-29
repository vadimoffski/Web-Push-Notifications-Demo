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
import { CreatePushSubscriptionDto } from '../dto/create-push-subscription.dto';
import {
  ApiResponseDto,
  ApiErrorResponseDto,
} from '../../common/interfaces/api-response.interface';
import {
  VapidKeyResponseDto,
  SubscriptionListResponseDto,
} from '../interfaces/subscription-response.interface';

export function ApiGetVapidKey() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get VAPID public key',
      description:
        'Retrieves the VAPID public key required for client-side push notification subscription',
    }),
    ApiResponse({
      status: 200,
      description: 'Returns VAPID public key for client-side subscription',
      type: VapidKeyResponseDto,
      schema: {
        example: {
          publicKey:
            'BMnrcu-SYhJsqnveJm9k1qQsWPwIXIXa21hGiiGtkqHpA995U2oRLcUUSwY-1tx4xDYPPKHq1Ajp2yYqpab6ocY',
        },
      },
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ApiErrorResponseDto,
    }),
  );
}

export function ApiSubscribeToPushNotifications() {
  return applyDecorators(
    ApiOperation({
      summary: 'Subscribe to push notifications',
      description: 'Creates a new push notification subscription for the client',
    }),
    ApiBody({
      type: CreatePushSubscriptionDto,
      description: 'Push subscription data including endpoint and encryption keys',
    }),
    ApiResponse({
      status: 201,
      description: 'Subscription created successfully',
      type: ApiResponseDto,
      schema: {
        example: {
          success: true,
          message: 'Successfully subscribed to push notifications',
          subscriptionId: '507f1f77bcf86cd799439011',
        },
      },
    }),
    ApiBadRequestResponse({
      description: 'Invalid subscription data or validation errors',
      type: ApiErrorResponseDto,
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ApiErrorResponseDto,
    }),
  );
}

export function ApiUnsubscribeFromPushNotifications() {
  return applyDecorators(
    ApiOperation({
      summary: 'Unsubscribe from push notifications',
      description: 'Deactivates a push notification subscription using the endpoint URL',
    }),
    ApiBody({
      description: 'Subscription endpoint to unsubscribe',
      schema: {
        example: {
          endpoint: 'https://fcm.googleapis.com/fcm/send/...',
        },
      },
    }),
    ApiResponse({
      status: 200,
      description: 'Successfully unsubscribed',
      type: ApiResponseDto,
      schema: {
        example: {
          success: true,
          message: 'Successfully unsubscribed from push notifications',
        },
      },
    }),
    ApiNotFoundResponse({
      description: 'Subscription not found',
      type: ApiErrorResponseDto,
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ApiErrorResponseDto,
    }),
  );
}

export function ApiGetAllSubscriptions() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get all push subscriptions',
      description: 'Retrieves a list of all push notification subscriptions',
    }),
    ApiResponse({
      status: 200,
      description: 'Returns list of all subscriptions',
      type: SubscriptionListResponseDto,
      schema: {
        example: {
          count: 150,
          subscriptions: [
            {
              id: '507f1f77bcf86cd799439011',
              endpoint: 'https://fcm.googleapis.com/fcm/send/...',
              p256dh: 'BEl62iUYgUivxIkv69yViEuiBIa40HI...',
              auth: 'tBHItJI5svbpez7KI4CCXg==',
              active: true,
              userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
              ipAddress: '192.168.1.100',
              subscribedAt: '2024-06-15T10:00:00.000Z',
              lastActivityAt: '2024-06-15T10:05:00.000Z',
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

export function ApiDeleteSubscription() {
  return applyDecorators(
    ApiOperation({
      summary: 'Delete a push subscription',
      description: 'Permanently deletes a push notification subscription',
    }),
    ApiParam({
      name: 'id',
      description: 'Subscription ID',
      example: '507f1f77bcf86cd799439011',
      type: 'string',
    }),
    ApiResponse({
      status: 200,
      description: 'Subscription deleted successfully',
      type: ApiResponseDto,
      schema: {
        example: {
          success: true,
          message: 'Subscription deleted successfully',
        },
      },
    }),
    ApiNotFoundResponse({
      description: 'Subscription not found',
      type: ApiErrorResponseDto,
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ApiErrorResponseDto,
    }),
  );
}

export function ApiTestNotification() {
  return applyDecorators(
    ApiOperation({
      summary: 'Send test notification',
      description: 'Sends a test push notification to a specific subscription endpoint',
    }),
    ApiBody({
      description: 'Subscription endpoint to send test notification to',
      schema: {
        example: {
          endpoint: 'https://fcm.googleapis.com/fcm/send/...',
        },
      },
    }),
    ApiResponse({
      status: 200,
      description: 'Test notification sent',
      type: ApiResponseDto,
      schema: {
        example: {
          success: true,
          message: 'Test notification sent successfully',
        },
      },
    }),
    ApiNotFoundResponse({
      description: 'Subscription not found',
      type: ApiErrorResponseDto,
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ApiErrorResponseDto,
    }),
  );
}

export function ApiGetSubscriptionStats() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get subscription statistics',
      description: 'Retrieves statistics about push notification subscriptions',
    }),
    ApiResponse({
      status: 200,
      description: 'Returns subscription statistics',
      type: ApiResponseDto,
      schema: {
        example: {
          success: true,
          stats: {
            totalSubscriptions: 500,
            activeSubscriptions: 450,
            inactiveSubscriptions: 50,
            subscriptionsToday: 25,
            subscriptionsThisWeek: 150,
            subscriptionsThisMonth: 300,
          },
        },
      },
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ApiErrorResponseDto,
    }),
  );
}
