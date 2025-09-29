import { Injectable, OnModuleInit } from '@nestjs/common';
import { RabbitMQBroker } from '../rabbitmq/rabbitmq.broker';
import { CampaignMessageHandler } from './campaign.handler';

@Injectable()
export class CampaignProcessor implements OnModuleInit {
  constructor(
    private rabbitMQBroker: RabbitMQBroker,
    private campaignMessageHandler: CampaignMessageHandler,
  ) {}

  async onModuleInit() {
    this.rabbitMQBroker.registerHandler('process-campaign', this.campaignMessageHandler);
  }
}
