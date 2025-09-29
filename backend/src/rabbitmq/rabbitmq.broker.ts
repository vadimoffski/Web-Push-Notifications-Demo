import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import * as amqp from 'amqplib';
import { AppLoggerService } from '../common/logger/app-logger.service';

export interface MessageHandler<T = any> {
  handle(message: T, requestId?: string): Promise<void>;
}

export interface BrokerMessage {
  type: string;
  requestId?: string;
  [key: string]: any;
}

@Injectable()
export class RabbitMQBroker implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly logger: AppLoggerService) {}

  private connection: amqp.Connection | null = null;
  private channel: amqp.Channel | null = null;
  private handlers: Map<string, MessageHandler> = new Map();
  private isConnected = false;

  private readonly url = process.env.RABBITMQ_URL || 'amqp://localhost';
  private readonly exchangeName = process.env.RABBITMQ_EXCHANGE_NAME || 'push-notifications';
  private readonly queueName = process.env.RABBITMQ_QUEUE_NAME || 'push-notifications';
  private readonly routingKey = process.env.RABBITMQ_ROUTING_KEY || 'process-campaign';

  async onModuleInit() {
    await this.connect();
  }

  async onModuleDestroy() {
    await this.disconnect();
  }

  private async connect(): Promise<void> {
    try {
      const url = this.url;
      this.logger.log(`Connecting to RabbitMQ at ${url}`, 'RabbitMQBroker');

      this.connection = await amqp.connect(url);
      this.channel = await this.connection.createChannel();

      await this.channel.assertExchange(this.exchangeName, 'direct', { durable: true });
      await this.channel.assertQueue(this.queueName, { durable: true });
      await this.channel.bindQueue(this.queueName, this.exchangeName, this.routingKey);

      this.isConnected = true;
      this.logger.log('RabbitMQ broker connection established', 'RabbitMQBroker');

      await this.startConsuming();
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ', error as any);
      throw error;
    }
  }

  private async disconnect(): Promise<void> {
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
      this.isConnected = false;
    }
  }

  private async startConsuming(): Promise<void> {
    if (!this.channel) {
      throw new Error('RabbitMQ channel not initialized');
    }

    await this.channel.consume(
      this.queueName,
      async msg => {
        if (!msg) return;

        try {
          const content = msg.content.toString();
          const data: BrokerMessage = JSON.parse(content);

          this.logger.log(`Received message: ${data.type}`, 'RabbitMQBroker', data.requestId);

          const handler = this.handlers.get(data.type);

          if (handler) {
            await handler.handle(data, data.requestId);
            this.channel!.ack(msg);
            this.logger.log(
              `Message processed successfully: ${data.type}`,
              'RabbitMQBroker',
              data.requestId,
            );
          } else {
            this.logger.warn(
              `No handler found for message type: ${data.type}`,
              'RabbitMQBroker',
              data.requestId,
            );
            this.channel!.nack(msg, false, false);
          }
        } catch (error) {
          this.logger.error('Error processing message', error as any);
          this.channel!.nack(msg, false, false);
        }
      },
      { noAck: false },
    );

    this.logger.log('Started consuming messages from queue', 'RabbitMQBroker');
  }

  registerHandler<T extends BrokerMessage>(messageType: string, handler: MessageHandler<T>): void {
    this.handlers.set(messageType, handler as MessageHandler);
    this.logger.log(`Registered handler for message type: ${messageType}`, 'RabbitMQBroker');
  }

  unregisterHandler(messageType: string): void {
    this.handlers.delete(messageType);
    this.logger.log(`Unregistered handler for message type: ${messageType}`, 'RabbitMQBroker');
  }

  async publishMessage(message: BrokerMessage, delayMs?: number): Promise<void> {
    if (!this.isConnected) {
      throw new Error('RabbitMQ broker not connected');
    }

    if (!this.channel) throw new Error('RabbitMQ channel not initialized');

    const content = Buffer.from(JSON.stringify(message));

    const publish = async () => {
      if (!this.channel) throw new Error('RabbitMQ channel not initialized');

      this.channel.publish(this.exchangeName, this.routingKey, content, {
        contentType: 'application/json',
        persistent: true,
      });

      this.logger.log(`Message published: ${message.type}`, 'RabbitMQBroker', message.requestId);
    };

    if (delayMs && delayMs > 0) {
      this.logger.log(
        `Scheduling delayed message: ${message.type} (delay: ${delayMs}ms)`,
        'RabbitMQBroker',
        message.requestId,
      );

      setTimeout(() => {
        publish().catch(err =>
          this.logger.error(
            'Failed to publish delayed message',
            err.stack,
            'RabbitMQBroker',
            message.requestId,
          ),
        );
      }, delayMs);

      return;
    }

    this.logger.log(`Publishing message: ${message.type}`, 'RabbitMQBroker', message.requestId);
    await publish();
  }

  isBrokerConnected(): boolean {
    return this.isConnected;
  }

  getRegisteredMessageTypes(): string[] {
    return Array.from(this.handlers.keys());
  }
}
