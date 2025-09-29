import { Injectable } from '@nestjs/common';
import { AppError, ErrorCode, ErrorDetails } from './error.types';

@Injectable()
export class ErrorService {
  campaignNotFound(campaignId: string, requestId?: string): AppError {
    return new AppError(
      ErrorCode.CAMPAIGN_NOT_FOUND,
      `Campaign with id '${campaignId}' not found`,
      404,
      { campaignId },
      requestId,
    );
  }

  campaignInvalidStatus(
    campaignId: string,
    currentStatus: string,
    action: string,
    requestId?: string,
  ): AppError {
    return new AppError(
      ErrorCode.CAMPAIGN_INVALID_STATUS,
      `Cannot ${action} campaign '${campaignId}' with status '${currentStatus}'`,
      409,
      { campaignId, currentStatus, action },
      requestId,
    );
  }

  unknownError(originalError: Error, requestId?: string): AppError {
    return new AppError(
      ErrorCode.UNKNOWN_ERROR,
      'An unexpected error occurred',
      500,
      { originalMessage: originalError.message, originalName: originalError.name },
      requestId,
    );
  }

  fromValidationErrors(validationErrors: any[], requestId?: string): AppError {
    const errors = validationErrors.map(error => ({
      field: error.property,
      message: Object.values(error.constraints || {}).join(', '),
      value: error.value,
    }));

    return new AppError(
      ErrorCode.VALIDATION_ERROR,
      'Validation failed',
      400,
      { errors },
      requestId,
    );
  }

  fromDatabaseValidationError(error: any, requestId?: string): AppError {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];
      return new AppError(
        ErrorCode.CONFLICT,
        `${field} already exists`,
        409,
        { field, duplicateValue: error.keyValue },
        requestId,
      );
    }

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((err: any) => ({
        field: err.path,
        message: err.message,
        value: err.value,
      }));

      return new AppError(
        ErrorCode.VALIDATION_ERROR,
        'Database validation failed',
        400,
        { errors },
        requestId,
      );
    }

    return this.unknownError(error, requestId);
  }
}
