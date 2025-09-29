import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AppError, ErrorDetails, ApiErrorResponse } from './error.types';
import { ErrorService } from './error.service';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  constructor(private readonly errorService: ErrorService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const requestId = (request as any).requestId;

    let appError: AppError;

    if (exception instanceof AppError) {
      appError = exception;
    } else if (exception instanceof HttpException) {
      appError = this.handleHttpException(exception, requestId);
    } else if (this.isValidationError(exception)) {
      appError = this.errorService.fromValidationErrors(
        (exception as any).response?.message || [exception],
        requestId,
      );
    } else if (this.isDatabaseError(exception)) {
      appError = this.errorService.fromDatabaseValidationError(exception as any, requestId);
    } else if (exception instanceof Error) {
      appError = this.errorService.unknownError(exception, requestId);
    } else {
      appError = this.errorService.unknownError(new Error(String(exception)), requestId);
    }

    this.logError(appError, request);
    const errorResponse: ApiErrorResponse = {
      success: false,
      error: appError.toJSON(),
    };

    response.status(appError.statusCode).json(errorResponse);
  }

  private handleHttpException(exception: HttpException, requestId?: string): AppError {
    const status = exception.getStatus();
    const response = exception.getResponse();

    let message: string;
    let details: any;

    if (typeof response === 'string') {
      message = response;
    } else if (typeof response === 'object' && response !== null) {
      const errorResponse = response as any;
      message = errorResponse.message || errorResponse.error || 'HTTP Exception';
      details = errorResponse;
    } else {
      message = 'HTTP Exception';
    }

    let errorCode: string;
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        errorCode = 'BAD_REQUEST';
        break;
      case HttpStatus.UNAUTHORIZED:
        errorCode = 'UNAUTHORIZED';
        break;
      case HttpStatus.FORBIDDEN:
        errorCode = 'FORBIDDEN';
        break;
      case HttpStatus.NOT_FOUND:
        errorCode = 'NOT_FOUND';
        break;
      case HttpStatus.CONFLICT:
        errorCode = 'CONFLICT';
        break;
      case HttpStatus.UNPROCESSABLE_ENTITY:
        errorCode = 'VALIDATION_ERROR';
        break;
      case HttpStatus.TOO_MANY_REQUESTS:
        errorCode = 'TOO_MANY_REQUESTS';
        break;
      case HttpStatus.INTERNAL_SERVER_ERROR:
        errorCode = 'INTERNAL_SERVER_ERROR';
        break;
      case HttpStatus.SERVICE_UNAVAILABLE:
        errorCode = 'SERVICE_UNAVAILABLE';
        break;
      default:
        errorCode = 'UNKNOWN_ERROR';
    }

    return new AppError(errorCode as any, message, status, details, undefined, requestId);
  }

  private isValidationError(exception: any): boolean {
    return (
      exception?.response?.message &&
      Array.isArray(exception.response.message) &&
      exception.status === HttpStatus.BAD_REQUEST
    );
  }

  private isDatabaseError(exception: any): boolean {
    return (
      exception?.name === 'ValidationError' ||
      exception?.name === 'CastError' ||
      exception?.code === 11000 ||
      exception?.name === 'MongoError' ||
      exception?.name === 'MongooseError'
    );
  }

  private logError(appError: AppError, request: Request): void {
    const { method, url, ip, headers } = request;
    const userAgent = headers['user-agent'] || 'Unknown';
    const requestId = (request as any).requestId;

    const logContext = {
      requestId,
      method,
      url,
      ip,
      userAgent,
      errorCode: appError.code,
      statusCode: appError.statusCode,
      timestamp: appError.timestamp,
    };

    if (appError.statusCode >= 500) {
      this.logger.error(
        `${appError.code}: ${appError.message}`,
        appError.stack,
        JSON.stringify(logContext),
      );
    } else if (appError.statusCode >= 400) {
      this.logger.warn(`${appError.code}: ${appError.message}`, JSON.stringify(logContext));
    } else {
      this.logger.debug(`${appError.code}: ${appError.message}`, JSON.stringify(logContext));
    }
  }
}
