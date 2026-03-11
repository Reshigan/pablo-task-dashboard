/**
 * Structured Logging Utility
 * Enterprise-grade logging with configurable levels and formatters
 * 
 * @module logger
 * @version 1.0.0
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'none';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  error?: Error;
}

interface LoggerConfig {
  level: LogLevel;
  enableConsole: boolean;
  prefix: string;
}

const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  none: 4,
};

class Logger {
  private config: LoggerConfig;

  constructor() {
    this.config = {
      level: this.parseLogLevel(import.meta.env.VITE_LOG_LEVEL),
      enableConsole: import.meta.env.VITE_ENABLE_CONSOLE_LOG !== 'false',
      prefix: '[TaskDashboard]',
    };
  }

  private parseLogLevel(level: string | undefined): LogLevel {
    const validLevels: LogLevel[] = ['debug', 'info', 'warn', 'error', 'none'];
    if (level && validLevels.includes(level as LogLevel)) {
      return level as LogLevel;
    }
    // Default based on environment
    const env = import.meta.env.VITE_APP_ENV || 'development';
    return env === 'production' ? 'error' : 'debug';
  }

  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVEL_PRIORITY[level] >= LOG_LEVEL_PRIORITY[this.config.level];
  }

  private formatEntry(level: LogLevel, message: string, context?: Record<string, unknown>, error?: Error): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      error,
    };
  }

  private output(entry: LogEntry): void {
    if (!this.config.enableConsole) return;
    if (!this.shouldLog(entry.level)) return;

    const prefix = `${this.config.prefix} [${entry.timestamp}]`;
    const contextStr = entry.context ? ` ${JSON.stringify(entry.context)}` : '';

    switch (entry.level) {
      case 'debug':
        console.debug(`${prefix} DEBUG: ${entry.message}${contextStr}`);
        break;
      case 'info':
        console.info(`${prefix} INFO: ${entry.message}${contextStr}`);
        break;
      case 'warn':
        console.warn(`${prefix} WARN: ${entry.message}${contextStr}`);
        break;
      case 'error':
        console.error(`${prefix} ERROR: ${entry.message}${contextStr}`, entry.error || '');
        break;
    }
  }

  debug(message: string, context?: Record<string, unknown>): void {
    const entry = this.formatEntry('debug', message, context);
    this.output(entry);
  }

  info(message: string, context?: Record<string, unknown>): void {
    const entry = this.formatEntry('info', message, context);
    this.output(entry);
  }

  warn(message: string, context?: Record<string, unknown>): void {
    const entry = this.formatEntry('warn', message, context);
    this.output(entry);
  }

  error(message: string, error?: Error, context?: Record<string, unknown>): void {
    const entry = this.formatEntry('error', message, context, error);
    this.output(entry);
  }

  // Group related logs
  group(label: string): void {
    if (this.config.enableConsole && this.shouldLog('debug')) {
      console.group(`${this.config.prefix} ${label}`);
    }
  }

  groupEnd(): void {
    if (this.config.enableConsole) {
      console.groupEnd();
    }
  }

  // Performance timing
  time(label: string): void {
    if (this.config.enableConsole && this.shouldLog('debug')) {
      console.time(`${this.config.prefix} ${label}`);
    }
  }

  timeEnd(label: string): void {
    if (this.config.enableConsole && this.shouldLog('debug')) {
      console.timeEnd(`${this.config.prefix} ${label}`);
    }
  }

  // Update configuration at runtime
  setLevel(level: LogLevel): void {
    this.config.level = level;
  }

  enableConsole(enabled: boolean): void {
    this.config.enableConsole = enabled;
  }
}

// Export singleton instance
export const logger = new Logger();

// Export types
export type { LogLevel, LogEntry, LoggerConfig };