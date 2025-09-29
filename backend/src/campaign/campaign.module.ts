import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CampaignController } from './campaign.controller';
import { CampaignService } from './campaign.service';
import { CampaignProcessor } from './campaign.processor';
import { CampaignMessageHandler } from './campaign.handler';
import { Campaign, CampaignSchema } from './schemas/campaign.schema';
import { PushSubscriptionModule } from '../push-subscription/push-subscription.module';
import { RabbitMQModule } from '../rabbitmq/rabbitmq.module';
import { LoggerModule } from '../common/logger/logger.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Campaign.name, schema: CampaignSchema }]),
    LoggerModule,
    RabbitMQModule,
    PushSubscriptionModule,
  ],
  controllers: [CampaignController],
  providers: [CampaignService, CampaignProcessor, CampaignMessageHandler],
  exports: [CampaignService],
})
export class CampaignModule {}
