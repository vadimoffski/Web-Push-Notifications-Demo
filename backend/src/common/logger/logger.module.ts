import { Module } from '@nestjs/common';
import { LoggerService } from './logger.service';
import { AppLoggerService } from './app-logger.service';

@Module({
  providers: [LoggerService, AppLoggerService],
  exports: [LoggerService, AppLoggerService],
})
export class LoggerModule {}
