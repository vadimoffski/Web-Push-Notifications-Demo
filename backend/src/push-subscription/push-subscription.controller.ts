import { Controller, Post, Get, Body, Delete, Param, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { PushSubscriptionService } from './push-subscription.service';
import { CreatePushSubscriptionDto } from './dto/create-push-subscription.dto';
import { LoggerService } from '../common/logger/logger.service';
import {
  ApiGetVapidKey,
  ApiSubscribeToPushNotifications,
  ApiUnsubscribeFromPushNotifications,
  ApiGetAllSubscriptions,
  ApiDeleteSubscription,
  ApiGetSubscriptionStats,
  ApiTestNotification,
} from './decorators/subscription-swagger.decorators';

@ApiTags('subscriptions')
@Controller('api/subscriptions')
export class PushSubscriptionController {
  constructor(
    private readonly pushSubscriptionService: PushSubscriptionService,
    private readonly logger: LoggerService,
  ) {}

  @ApiGetVapidKey()
  @Get('vapid-key')
  getVapidKey(): { publicKey: string } {
    this.logger.log('VAPID key requested', 'PushSubscriptionController');

    const publicKey = this.pushSubscriptionService.getVapidPublicKey();

    this.logger.log('VAPID key provided', 'PushSubscriptionController');

    return { publicKey };
  }

  @ApiSubscribeToPushNotifications()
  @Post('subscribe')
  async subscribe(
    @Body() createPushSubscriptionDto: CreatePushSubscriptionDto,
    @Req() request: Request,
  ) {
    const ipAddress = request.ip || request.connection.remoteAddress;

    const subscription = await this.pushSubscriptionService.createSubscription(
      createPushSubscriptionDto,
      ipAddress,
    );

    return {
      success: true,
      message: 'Successfully subscribed to push notifications',
      subscriptionId: subscription._id,
    };
  }

  @ApiUnsubscribeFromPushNotifications()
  @Delete('unsubscribe')
  async unsubscribe(@Body() body: { endpoint: string }) {
    const success = await this.pushSubscriptionService.deactivateSubscription(body.endpoint);

    return {
      success,
      message: success ? 'Successfully unsubscribed' : 'Subscription not found',
    };
  }

  @ApiGetAllSubscriptions()
  @Get()
  async getActiveSubscriptions() {
    const subscriptions = await this.pushSubscriptionService.findAllActiveSubscriptions();

    return {
      count: subscriptions.length,
      subscriptions: subscriptions.map(sub => ({
        id: sub._id,
        endpoint: sub.endpoint,
        subscribedAt: sub.subscribedAt,
        userAgent: sub.userAgent,
        ipAddress: sub.ipAddress,
      })),
    };
  }

  @ApiTestNotification()
  @Post('test')
  async testNotification(@Body() body: { endpoint: string }) {
    const subscription = await this.pushSubscriptionService.findSubscriptionByEndpoint(
      body.endpoint,
    );

    if (!subscription) {
      return { success: false, message: 'Subscription not found' };
    }

    const testPayload = {
      title: 'Test Push Notification',
      body: 'This is a test notification from your web push service!',
      icon: '/icon-192x192.png',
      badge: '/badge-72x72.png',
      data: {
        url: '/',
        timestamp: new Date().toISOString(),
      },
    };

    const success = await this.pushSubscriptionService.sendPushNotification(
      subscription,
      testPayload,
    );

    return {
      success,
      message: success ? 'Test notification sent successfully' : 'Failed to send test notification',
    };
  }
}
