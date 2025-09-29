import { Injectable, Logger, Scope, Inject } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class LoggerService extends Logger {
  private requestId: string;

  constructor(@Inject(REQUEST) private readonly request: Request) {
    super();
    this.requestId = request.requestId || 'no-req-id';
  }

  private formatMessage(message: string, context?: string): string {
    const prefix = `[ReqID: ${this.requestId}]`;
    return context ? `${prefix} [${context}] ${message}` : `${prefix} ${message}`;
  }

  log(message: string, context?: string) {
    super.log(this.formatMessage(message, context));
  }

  error(message: string, trace?: string, context?: string) {
    super.error(this.formatMessage(message, context), trace);
  }

  warn(message: string, context?: string) {
    super.warn(this.formatMessage(message, context));
  }

  debug(message: string, context?: string) {
    super.debug(this.formatMessage(message, context));
  }

  verbose(message: string, context?: string) {
    super.verbose(this.formatMessage(message, context));
  }
}
