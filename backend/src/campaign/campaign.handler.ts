import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Campaign, CampaignDocument, CampaignStatus } from './schemas/campaign.schema';
import { PushSubscriptionService } from '../push-subscription/push-subscription.service';
import { AppLoggerService } from '../common/logger/app-logger.service';
import { ErrorService } from '../common/errors/error.service';
import { MessageHandler, BrokerMessage } from '../rabbitmq/rabbitmq.broker';

export interface ProcessCampaignMessage extends BrokerMessage {
  type: 'process-campaign';
  campaignId: string;
  requestId?: string;
}

@Injectable()
export class CampaignMessageHandler implements MessageHandler<ProcessCampaignMessage> {
  constructor(
    @InjectModel(Campaign.name)
    private campaignModel: Model<CampaignDocument>,
    private pushSubscriptionService: PushSubscriptionService,
    private logger: AppLoggerService,
    private errorService: ErrorService,
  ) {}

  async handle(message: ProcessCampaignMessage, requestId?: string): Promise<void> {
    const { campaignId } = message;
    this.logger.log(`Processing campaign: ${campaignId}`, 'CampaignMessageHandler', requestId);

    try {
      const campaign = await this.campaignModel.findById(campaignId);
      if (!campaign) {
        throw this.errorService.campaignNotFound(campaignId, requestId);
      }

      await this.campaignModel.findByIdAndUpdate(campaignId, {
        status: CampaignStatus.RUNNING,
        startedAt: new Date(),
      });

      const subscriptions = await this.pushSubscriptionService.findAllActiveSubscriptions();

      if (subscriptions.length === 0) {
        await this.campaignModel.findByIdAndUpdate(campaignId, {
          status: CampaignStatus.COMPLETED,
          completedAt: new Date(),
          totalSubscriptions: 0,
        });
        return;
      }

      await this.campaignModel.findByIdAndUpdate(campaignId, {
        totalSubscriptions: subscriptions.length,
      });

      const payload = {
        title: campaign.title,
        body: campaign.body,
        icon: campaign.icon,
        badge: campaign.badge,
        image: campaign.image,
        data: {
          ...campaign.data,
          campaignId: campaign._id.toString(),
          timestamp: new Date().toISOString(),
        },
      };

      let successCount = 0;
      let failCount = 0;
      const errors: string[] = [];

      for (const subscription of subscriptions) {
        try {
          const success = await this.pushSubscriptionService.sendPushNotification(
            subscription,
            payload,
          );

          if (success) {
            successCount++;
          } else {
            failCount++;
            errors.push(`Failed to send to subscription ${subscription._id}`);
          }
        } catch (error) {
          failCount++;
          errors.push(`Error sending to subscription ${subscription._id}: ${error.message}`);
          this.logger.error(`Error sending notification to ${subscription._id}:`, error);
        }
      }

      await this.campaignModel.findByIdAndUpdate(campaignId, {
        status: CampaignStatus.COMPLETED,
        completedAt: new Date(),
        successfulDeliveries: successCount,
        failedDeliveries: failCount,
        errors: errors.length > 0 ? errors : undefined,
      });

      this.logger.log(
        `Campaign ${campaignId} completed: ${successCount} successful, ${failCount} failed`,
        'CampaignMessageHandler',
        requestId,
      );
    } catch (error) {
      this.logger.error(
        `Campaign ${campaignId} failed: ${error.message}`,
        error.stack,
        'CampaignMessageHandler',
        requestId,
      );

      await this.campaignModel.findByIdAndUpdate(campaignId, {
        status: CampaignStatus.FAILED,
        completedAt: new Date(),
        errors: [error.message],
      });

      throw error;
    }
  }
}
