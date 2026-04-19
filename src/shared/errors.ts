export type AppErrorCode =
  | 'VALIDATION_ERROR'
  | 'DOMAIN_ERROR'
  | 'LLM_ERROR'
  | 'LLM_TIMEOUT'
  | 'LLM_INVALID_RESPONSE'
  | 'INTERNAL_ERROR';

export interface AppErrorOptions {
  readonly cause?: unknown;
  readonly context?: Record<string, unknown>;
}

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly httpStatus: number;
  readonly context?: Record<string, unknown>;

  constructor(
    code: AppErrorCode,
    message: string,
    httpStatus: number,
    options: AppErrorOptions = {},
  ) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.httpStatus = httpStatus;
    this.context = options.context;
    if (options.cause !== undefined) {
      (this as Error & { cause?: unknown }).cause = options.cause;
    }
    Error.captureStackTrace?.(this, new.target);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, options: AppErrorOptions = {}) {
    super('VALIDATION_ERROR', message, 400, options);
  }
}

export class DomainError extends AppError {
  constructor(message: string, options: AppErrorOptions = {}) {
    super('DOMAIN_ERROR', message, 422, options);
  }
}

export type LLMErrorCode = Extract<
  AppErrorCode,
  'LLM_ERROR' | 'LLM_TIMEOUT' | 'LLM_INVALID_RESPONSE'
>;

export class LLMError extends AppError {
  constructor(
    message: string,
    options: AppErrorOptions & { code?: LLMErrorCode } = {},
  ) {
    super(options.code ?? 'LLM_ERROR', message, 502, options);
  }
}
