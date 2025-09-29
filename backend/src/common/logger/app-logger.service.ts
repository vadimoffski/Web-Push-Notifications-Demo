import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class AppLoggerService extends Logger {
  private formatMessage(message: string, context?: string, requestId?: string): string {
    const reqIdPrefix = requestId ? `[ReqID: ${requestId}]` : '[ReqID: system]';
    return context ? `${reqIdPrefix} [${context}] ${message}` : `${reqIdPrefix} ${message}`;
  }

  log(message: string, context?: string, requestId?: string) {
    super.log(this.formatMessage(message, context, requestId));
  }

  error(message: string, trace?: string, context?: string, requestId?: string) {
    super.error(this.formatMessage(message, context, requestId), trace);
  }

  warn(message: string, context?: string, requestId?: string) {
    super.warn(this.formatMessage(message, context, requestId));
  }

  debug(message: string, context?: string, requestId?: string) {
    super.debug(this.formatMessage(message, context, requestId));
  }

  verbose(message: string, context?: string, requestId?: string) {
    super.verbose(this.formatMessage(message, context, requestId));
  }
}
