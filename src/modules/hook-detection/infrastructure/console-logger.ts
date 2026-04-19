import type { Logger, LogLevel } from '../application/ports';

const LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

export interface ConsoleLoggerOptions {
  readonly level?: LogLevel;
  readonly namespace?: string;
}

/**
 * Simple JSON-line structured logger. Factory returns a plain object
 * satisfying the Logger port.
 */
export const createConsoleLogger = (options: ConsoleLoggerOptions = {}): Logger => {
  const threshold = LEVEL_ORDER[options.level ?? 'info'];

  const write = (level: LogLevel, message: string, meta?: Record<string, unknown>): void => {
    if (LEVEL_ORDER[level] < threshold) return;
    const payload = {
      level,
      time: new Date().toISOString(),
      ...(options.namespace ? { namespace: options.namespace } : {}),
      message,
      ...(meta && Object.keys(meta).length > 0 ? { meta } : {}),
    };
    const stream = level === 'error' || level === 'warn' ? console.error : console.log;
    stream(JSON.stringify(payload));
  };

  return {
    debug: (m, meta) => write('debug', m, meta),
    info: (m, meta) => write('info', m, meta),
    warn: (m, meta) => write('warn', m, meta),
    error: (m, meta) => write('error', m, meta),
  };
};
