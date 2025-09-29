import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import * as amqp from 'amqplib';
import { AppLoggerService } from '../common/logger/app-logger.service';

export interface ProcessCampaignMessage {
  type: 'process-campaign';
  campaignId: string;
  requestId?: string;
}

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly logger: AppLoggerService) {}
  private connection: amqp.Connection | null = null;
  private channel: amqp.Channel | null = null;

  private readonly exchangeName = process.env.RABBITMQ_EXCHANGE_NAME || 'push-notifications';
  private readonly queueName = process.env.RABBITMQ_QUEUE_NAME || 'push-notifications';
  private readonly routingKey = process.env.RABBITMQ_ROUTING_KEY || 'process-campaign';

  async onModuleInit() {
    const url = process.env.RABBITMQ_URL || 'amqp://localhost';
    this.logger.log(`Connecting to RabbitMQ at ${url}`, 'RabbitMQService');

    this.connection = await amqp.connect(url);
    this.channel = await this.connection.createChannel();

    await this.channel.assertExchange(this.exchangeName, 'direct', { durable: true });
    await this.channel.assertQueue(this.queueName, { durable: true });
    await this.channel.bindQueue(this.queueName, this.exchangeName, this.routingKey);

    this.logger.log('RabbitMQ connection established', 'RabbitMQService');
  }

  async onModuleDestroy() {
    try {
      if (this.channel) {
        await this.channel.close();
      }
      if (this.connection) {
        await this.connection.close();
      }
    } catch (error) {
      this.logger.error('Error closing RabbitMQ connection', error as any);
    } finally {
      this.channel = null;
      this.connection = null;
    }
  }

  async publishProcessCampaign(
    campaignId: string,
    delayMs?: number,
    requestId?: string,
  ): Promise<void> {
    this.logger.log(`Publishing campaign message: ${campaignId}`, 'RabbitMQService', requestId);

    const publish = async () => {
      if (!this.channel) throw new Error('RabbitMQ channel not initialized');
      const message: ProcessCampaignMessage = { type: 'process-campaign', campaignId, requestId };
      const content = Buffer.from(JSON.stringify(message));

      this.channel.publish(this.exchangeName, this.routingKey, content, {
        contentType: 'application/json',
        persistent: true,
      });

      this.logger.log(`Campaign message published: ${campaignId}`, 'RabbitMQService', requestId);
    };

    if (delayMs && delayMs > 0) {
      this.logger.log(
        `Scheduling delayed message: ${campaignId} (delay: ${delayMs}ms)`,
        'RabbitMQService',
        requestId,
      );
      setTimeout(() => {
        publish().catch(err =>
          this.logger.error(
            'Failed to publish delayed message',
            err.stack,
            'RabbitMQService',
            requestId,
          ),
        );
      }, delayMs);

      return;
    }

    await publish();
  }

  async consumeProcessCampaign(handler: (msg: ProcessCampaignMessage) => Promise<void>) {
    if (!this.channel) throw new Error('RabbitMQ channel not initialized');

    await this.channel.consume(
      this.queueName,
      async msg => {
        if (!msg) return;
        try {
          const content = msg.content.toString();
          const data = JSON.parse(content) as ProcessCampaignMessage;
          await handler(data);
          this.channel!.ack(msg);
        } catch (error) {
          this.logger.error('Error processing message', error as any);
          this.channel!.nack(msg, false, false);
        }
      },
      { noAck: false },
    );
  }
}
