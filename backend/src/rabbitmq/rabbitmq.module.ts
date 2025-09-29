import { Module } from '@nestjs/common';
import { RabbitMQService } from './rabbitmq.service';
import { RabbitMQBroker } from './rabbitmq.broker';
import { LoggerModule } from '../common/logger/logger.module';

@Module({
  imports: [LoggerModule],
  providers: [RabbitMQService, RabbitMQBroker],
  exports: [RabbitMQService, RabbitMQBroker],
})
export class RabbitMQModule {}
