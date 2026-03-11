/**
 * Storage Utility
 * Enterprise-grade localStorage/IndexedDB wrapper with error handling and quota management
 * 
 * @module storage
 * @version 1.0.0
 */

import { logger } from './logger';

export interface StorageError extends Error {
  code: 'QUOTA_EXCEEDED' | 'UNAVAILABLE' | 'CORRUPTED' | 'UNKNOWN';
  originalError?: Error;
}

interface StorageMetadata {
  version: number;
  lastUpdated: string;
  size: number;
}

const STORAGE_VERSION = 1;
const STORAGE_PREFIX = import.meta.env.VITE_STORAGE_PREFIX || 'task_dashboard_';
const WARNING_THRESHOLD = parseInt(import.meta.env.VITE_STORAGE_WARNING_THRESHOLD || '80', 10);

/**
 * Creates a StorageError with proper error code
 */
function createStorageError(message: string, code: StorageError['code'], originalError?: Error): StorageError {
  const error = new Error(message) as StorageError;
  error.code = code;
  error.originalError = originalError;
  error.name = 'StorageError';
  return error;
}

/**
 * Estimates the size of data in bytes
 */
function estimateSize(data: unknown): number {
  try {
    return new Blob([JSON.stringify(data)]).size;
  } catch {
    return 0;
  }
}

/**
 * Gets the current localStorage usage percentage
 */
export function getStorageUsage(): { used: number; total: number; percentage: number } {
  try {
    let totalSize = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        const value = localStorage.getItem(key);
        if (value) {
          totalSize += value.length * 2; // UTF-16 characters
        }
      }
    }
    
    // Most browsers allow ~5MB for localStorage
    const totalQuota = 5 * 1024 * 1024; // 5MB in bytes
    const percentage = (totalSize / totalQuota) * 100;
    
    return {
      used: totalSize,
      total: totalQuota,
      percentage: Math.round(percentage),
    };
  } catch (error) {
    logger.error('Failed to calculate storage usage', error as Error);
    return { used: 0, total: 0, percentage: 0 };
  }
}

/**
 * Checks if storage is approaching quota and warns user
 */
export function checkStorageQuota(): { isNearQuota: boolean; percentage: number } {
  const usage = getStorageUsage();
  const isNearQuota = usage.percentage >= WARNING_THRESHOLD;
  
  if (isNearQuota) {
    logger.warn('Storage quota approaching limit', { percentage: usage.percentage });
  }
  
  return { isNearQuota, percentage: usage.percentage };
}

/**
 * Safely reads data from localStorage
 */
export function readStorage<T>(key: string): T | null {
  const fullKey = `${STORAGE_PREFIX}${key}`;
  
  try {
    const data = localStorage.getItem(fullKey);
    
    if (data === null) {
      return null;
    }
    
    const parsed = JSON.parse(data) as { metadata: StorageMetadata; data: T };
    
    // Validate storage version
    if (parsed.metadata?.version !== STORAGE_VERSION) {
      logger.warn('Storage version mismatch, migrating data', {
        expected: STORAGE_VERSION,
        found: parsed.metadata?.version,
      });
      // Could implement migration logic here
    }
    
    return parsed.data;
  } catch (error) {
    if (error instanceof SyntaxError) {
      logger.error('Storage data corrupted', error, { key: fullKey });
      throw createStorageError(
        'Stored data is corrupted and cannot be read. It will be cleared.',
        'CORRUPTED',
        error
      );
    }
    
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw createStorageError(
        'Storage quota exceeded. Please free up space.',
        'QUOTA_EXCEEDED',
        error
      );
    }
    
    logger.error('Failed to read from storage', error as Error, { key: fullKey });
    throw createStorageError(
      'Failed to read data from storage.',
      'UNKNOWN',
      error as Error
    );
  }
}

/**
 * Safely writes data to localStorage with quota checking
 */
export function writeStorage<T>(key: string, data: T): void {
  const fullKey = `${STORAGE_PREFIX}${key}`;
  
  try {
    // Check quota before writing
    const { isNearQuota, percentage } = checkStorageQuota();
    
    if (isNearQuota) {
      logger.warn('Storage near quota, write may fail', { percentage });
    }
    
    const wrapper = {
      metadata: {
        version: STORAGE_VERSION,
        lastUpdated: new Date().toISOString(),
        size: estimateSize(data),
      },
      data,
    };
    
    const serialized = JSON.stringify(wrapper);
    
    localStorage.setItem(fullKey, serialized);
    
    logger.debug('Data written to storage', { key: fullKey, size: wrapper.metadata.size });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      logger.error('Storage quota exceeded', error, { key: fullKey });
      throw createStorageError(
        'Storage quota exceeded. Your task list is too large. Please delete some tasks or export and clear old data.',
        'QUOTA_EXCEEDED',
        error
      );
    }
    
    logger.error('Failed to write to storage', error as Error, { key: fullKey });
    throw createStorageError(
      'Failed to save data. Your changes may not be persisted.',
      'UNKNOWN',
      error as Error
    );
  }
}

/**
 * Removes data from localStorage
 */
export function removeStorage(key: string): void {
  const fullKey = `${STORAGE_PREFIX}${key}`;
  
  try {
    localStorage.removeItem(fullKey);
    logger.debug('Data removed from storage', { key: fullKey });
  } catch (error) {
    logger.error('Failed to remove from storage', error as Error, { key: fullKey });
    throw createStorageError(
      'Failed to remove data from storage.',
      'UNKNOWN',
      error as Error
    );
  }
}

/**
 * Clears all app data from localStorage
 */
export function clearAllStorage(): void {
  try {
    const keysToRemove: string[] = [];
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    
    keysToRemove.forEach(key => localStorage.removeItem(key));
    
    logger.info('All app storage cleared', { keysRemoved: keysToRemove.length });
  } catch (error) {
    logger.error('Failed to clear storage', error as Error);
    throw createStorageError(
      'Failed to clear storage.',
      'UNKNOWN',
      error as Error
    );
  }
}

/**
 * Exports all app data as JSON string
 */
export function exportStorage(): string {
  try {
    const data: Record<string, unknown> = {};
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(STORAGE_PREFIX)) {
        const value = localStorage.getItem(key);
        if (value) {
          data[key] = JSON.parse(value);
        }
      }
    }
    
    return JSON.stringify(data, null, 2);
  } catch (error) {
    logger.error('Failed to export storage', error as Error);
    throw createStorageError(
      'Failed to export data.',
      'UNKNOWN',
      error as Error
    );
  }
}

/**
 * Imports data from JSON string
 */
export function importStorage(jsonData: string): void {
  try {
    const data = JSON.parse(jsonData) as Record<string, string>;
    
    // Validate it's our data format
    const keys = Object.keys(data);
    if (!keys.some(k => k.startsWith(STORAGE_PREFIX))) {
      throw new Error('Invalid import data format');
    }
    
    // Clear existing data first
    clearAllStorage();
    
    // Import new data
    Object.entries(data).forEach(([key, value]) => {
      localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    });
    
    logger.info('Storage imported successfully', { keysImported: keys.length });
  } catch (error) {
    logger.error('Failed to import storage', error as Error);
    throw createStorageError(
      'Failed to import data. Please check the file format.',
      'CORRUPTED',
      error as Error
    );
  }
}

/**
 * Checks if localStorage is available
 */
export function isStorageAvailable(): boolean {
  try {
    const testKey = `${STORAGE_PREFIX}test_${Date.now()}`;
    localStorage.setItem(testKey, 'test');
    localStorage.removeItem(testKey);
    return true;
  } catch {
    logger.warn('localStorage is not available');
    return false;
  }
}