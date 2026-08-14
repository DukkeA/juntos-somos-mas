import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const response = context.getResponse();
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
      status === HttpStatus.INTERNAL_SERVER_ERROR
        ? 'Ocurrió un error inesperado. Intenta de nuevo.'
        : String(
            objectResponse?.message ??
              (exception instanceof Error ? exception.message : 'No pudimos completar la solicitud'),
          );

    response.status(status).json({
      code: String(objectResponse?.code ?? `HTTP_${status}`),
      message: safeMessage,
      fieldErrors: objectResponse?.fieldErrors,
      requestId: request.requestId ?? 'unknown',
    });
  }
}
