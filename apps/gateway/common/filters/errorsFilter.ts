/**
 * Global filter for manage errors in the application.
 */

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { GlobalErrorHandler } from './globalHandler';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
import { Prisma } from '@prisma/client';

@Catch()
@Injectable()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);
  constructor(private readonly historicalNatsService: HistoricalNatsService) {}

  private extractFunctionName(error: Error): string {
    try {
      const stackLines = error.stack?.split('\n') || [];
      // Buscar la primera línea que no sea del sistema
      const functionLine = stackLines.find(
        (line) =>
          line.includes('/apps/') && !line.includes('filters/errorsFilter'),
      );
      if (functionLine) {
        // Extraer el nombre de la función y el archivo
        const match = functionLine.match(/at\s+(.*)\s+\((.*)\)/);
        if (match) {
          return `${match[1]} in ${match[2].split('/').pop()}`;
        }
      }
      return 'unknown function';
    } catch {
      return 'unknown function';
    }
  }

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp ? host.switchToHttp() : null;
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const status =
      exception instanceof HttpException ? exception.getStatus() : 500;

    const message =
      exception instanceof Error ? exception.message : 'Internal server error';
    const stack = exception instanceof Error ? exception.stack : '';

    this.logger.error(
      `HTTP Status: ${status} Error Message: ${message}`,
      stack,
    );

    let responseData: any;
    let statusCode: number;
    let functionName = this.extractFunctionName(exception as Error);

    // Handle Prisma Errors first
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      console.log(`Prisma Error detected in ${functionName}:`, exception);

      statusCode = HttpStatus.BAD_REQUEST;
      responseData = {
        statusCode: HttpStatus.BAD_REQUEST,
        message: this.getPrismaErrorMessage(
          exception as Prisma.PrismaClientKnownRequestError,
        ),
        error: 'Database Error',
        code: (exception as Prisma.PrismaClientKnownRequestError).code,
        source: functionName,
      };
    }
    // Check if it's a RpcException by checking its structure
    else if (exception['response'] && exception['response']['statusCode']) {
      console.log('RpcException detected by structure');

      statusCode =
        exception['response']['statusCode'] || HttpStatus.INTERNAL_SERVER_ERROR;
      responseData = exception['response'];
      functionName = exception['response']['fname'];
    }
    // Handle HTTP Exceptions
    else if (exception instanceof HttpException) {
      console.log('HTTP Exception');

      statusCode = exception.getStatus();
      responseData = exception.getResponse();
    }
    // Handle other errors
    else {
      console.log('Unknown error type:', exception);
      statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
      responseData = {
        message: (exception as any)?.message || 'Internal server error',
        error: exception,
      };
    }

    // Call global error handler
    GlobalErrorHandler.handle(
      {
        statusCode,
        error: responseData,
        fname: functionName,
      },
      this.historicalNatsService,
    );

    // Si es HTTP, respondemos con status y json
    if (ctx) {
      const response = ctx.getResponse();
      return response.status(statusCode).json(responseData);
    }

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
    });

    throw exception;
  }

  private getPrismaErrorMessage(
    error: Prisma.PrismaClientKnownRequestError,
  ): string {
    switch (error.code) {
      case 'P2002':
        return 'Unique constraint violation';
      case 'P2014':
        return 'Invalid ID provided';
      case 'P2003':
        return 'Foreign key constraint failed';
      case 'P2025':
        return 'Record not found';
      default:
        return `Database error: ${error.message}`;
    }
  }
}
