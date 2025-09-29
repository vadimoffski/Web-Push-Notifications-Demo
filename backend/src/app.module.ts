import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { PushSubscriptionModule } from './push-subscription/push-subscription.module';
import { CampaignModule } from './campaign/campaign.module';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module';
import { LoggerModule } from './common/logger/logger.module';
import { ErrorModule } from './common/errors/error.module';
import { HealthModule } from './health/health.module';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.NODE_ENV === 'development' ? '../env/backend/.env' : undefined,
    }),
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/web-push-db'),
    LoggerModule,
    ErrorModule,
    HealthModule,
    RabbitMQModule,
    PushSubscriptionModule,
    CampaignModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
