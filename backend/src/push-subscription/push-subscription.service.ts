import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import * as webpush from 'web-push';
import { PushSubscription, PushSubscriptionDocument } from './schemas/push-subscription.schema';
import { CreatePushSubscriptionDto } from './dto/create-push-subscription.dto';

@Injectable()
export class PushSubscriptionService {
  constructor(
    @InjectModel(PushSubscription.name)
    private pushSubscriptionModel: Model<PushSubscriptionDocument>,
    private configService: ConfigService,
  ) {
    const vapidEmail = this.configService.get<string>('VAPID_EMAIL');
    const vapidPublicKey = this.configService.get<string>('VAPID_PUBLIC_KEY');
    const vapidPrivateKey = this.configService.get<string>('VAPID_PRIVATE_KEY');

    if (!vapidEmail || !vapidPublicKey || !vapidPrivateKey) {
      throw new Error(
        'VAPID configuration is incomplete. Please ensure VAPID_EMAIL, VAPID_PUBLIC_KEY, and VAPID_PRIVATE_KEY are set in your environment variables.',
      );
    }

    webpush.setVapidDetails(vapidEmail, vapidPublicKey, vapidPrivateKey);
  }

  async createSubscription(
    createPushSubscriptionDto: CreatePushSubscriptionDto,
    ipAddress?: string,
  ): Promise<PushSubscriptionDocument> {
    if (!createPushSubscriptionDto.keys) {
      throw new Error('Subscription keys are required');
    }

    if (!createPushSubscriptionDto.keys.p256dh || !createPushSubscriptionDto.keys.auth) {
      throw new Error('Both p256dh and auth keys are required');
    }

    const existingSubscription = await this.pushSubscriptionModel.findOne({
      endpoint: createPushSubscriptionDto.endpoint,
    });

    if (existingSubscription) {
      existingSubscription.p256dh = createPushSubscriptionDto.keys.p256dh;
      existingSubscription.auth = createPushSubscriptionDto.keys.auth;
      existingSubscription.active = true;
      existingSubscription.userAgent = createPushSubscriptionDto.userAgent;
      existingSubscription.ipAddress = ipAddress;
      existingSubscription.subscribedAt = new Date();

      return await existingSubscription.save();
    }

    const newSubscription = new this.pushSubscriptionModel({
      endpoint: createPushSubscriptionDto.endpoint,
      p256dh: createPushSubscriptionDto.keys.p256dh,
      auth: createPushSubscriptionDto.keys.auth,
      userAgent: createPushSubscriptionDto.userAgent,
      ipAddress,
    });

    return await newSubscription.save();
  }

  async findAllActiveSubscriptions(): Promise<PushSubscriptionDocument[]> {
    return await this.pushSubscriptionModel.find({ active: true });
  }

  async findSubscriptionByEndpoint(endpoint: string): Promise<PushSubscriptionDocument | null> {
    return await this.pushSubscriptionModel.findOne({ endpoint });
  }

  async deactivateSubscription(endpoint: string): Promise<boolean> {
    const result = await this.pushSubscriptionModel.updateOne({ endpoint }, { active: false });
    return result.matchedCount > 0;
  }

  async sendPushNotification(
    subscription: PushSubscriptionDocument,
    payload: any,
  ): Promise<boolean> {
    try {
      if (!subscription || !subscription.endpoint || !subscription.p256dh || !subscription.auth) {
        console.error('Invalid subscription data:', subscription);
        return false;
      }

      const pushSubscription = {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.p256dh,
          auth: subscription.auth,
        },
      };

      await webpush.sendNotification(pushSubscription, JSON.stringify(payload));
      return true;
    } catch (error) {
      console.error('Failed to send push notification:', error);

      if (error.statusCode === 410 || error.statusCode === 404) {
        await this.deactivateSubscription(subscription.endpoint);
      }

      return false;
    }
  }

  getVapidPublicKey(): string {
    const publicKey = this.configService.get<string>('VAPID_PUBLIC_KEY');
    if (!publicKey) {
      throw new Error(
        'VAPID_PUBLIC_KEY is not configured. Please check your environment variables.',
      );
    }
    return publicKey;
  }
}
