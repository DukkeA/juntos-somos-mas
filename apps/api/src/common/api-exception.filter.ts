import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<{ requestId?: string }>();
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : null;
    const objectResponse =
      typeof exceptionResponse === 'object' && exceptionResponse !== null
        ? (exceptionResponse as Record<string, unknown>)
        : null;

    const safeMessage =
      status === 500
        ? 'Ocurrió un error inesperado. Intenta de nuevo.'
        : typeof objectResponse?.message === 'string'
          ? objectResponse.message
          : exception instanceof Error
            ? exception.message
            : 'No pudimos completar la solicitud';
    const code =
      typeof objectResponse?.code === 'string'
        ? objectResponse.code
        : `HTTP_${status}`;

    response.status(status).json({
      code,
      message: safeMessage,
      fieldErrors: objectResponse?.fieldErrors,
      requestId: request.requestId ?? 'unknown',
    });
  }
}
