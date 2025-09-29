import { Module, Global } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ErrorService } from './error.service';
import { GlobalExceptionFilter } from './error.filter';

@Global()
@Module({
  providers: [
    ErrorService,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
  exports: [ErrorService],
})
export class ErrorModule {}
