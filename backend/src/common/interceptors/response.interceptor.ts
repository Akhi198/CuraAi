import { CallHandler, ExecutionContext, NestInterceptor, UseInterceptors } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export function ResponseInterceptor<T>() {
  return UseInterceptors(new ResponseInterceptorImpl<T>());
}

export class ResponseInterceptorImpl<T> implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const statusCode = context.switchToHttp().getResponse().statusCode;

    return next.handle().pipe(
      map((data: any) => {
        // If it's an array of items or an object, wrap it in a standardized format
        if (data && Array.isArray(data)) {
          return {
            status: 'success',
            statusCode,
            data,
            count: data.length,
          };
        }
        if (data && typeof data === 'object' && !Array.isArray(data) && data.data) {
          // Already has data property (nested object) - pass through as-is
          return data;
        }
        return {
          status: 'success',
          statusCode,
          data,
        };
      }),
    );
  }
}