import { Task } from '../types';

const STORAGE_KEY = 'task-dashboard-tasks';
const STORAGE_QUOTA_WARNING_THRESHOLD = 0.8;

export interface StorageResult {
  success: boolean;
  error?: string;
  quotaWarning?: boolean;
}

export function loadTasks(): { tasks: Task[]; error?: string } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return { tasks: [] };
    }
    const tasks = JSON.parse(stored) as Task[];
    return { tasks };
  } catch (error) {
    console.error('Failed to load tasks from localStorage:', error);
    return { 
      tasks: [], 
      error: 'Failed to load tasks. Your data may be corrupted.' 
    };
  }
}

export function saveTasks(tasks: Task[]): StorageResult {
  try {
    // Check storage quota before saving
    const dataString = JSON.stringify(tasks);
    const dataSize = new Blob([dataString]).size;
    
    // Estimate quota (typically 5MB)
    const estimatedQuota = 5 * 1024 * 1024;
    const usageRatio = dataSize / estimatedQuota;
    
    if (usageRatio > STORAGE_QUOTA_WARNING_THRESHOLD) {
      console.warn(`Storage usage at ${Math.round(usageRatio * 100)}% of estimated capacity`);
    }
    
    localStorage.setItem(STORAGE_KEY, dataString);
    
    return { 
      success: true,
      quotaWarning: usageRatio > STORAGE_QUOTA_WARNING_THRESHOLD
    };
  } catch (error) {
    console.error('Failed to save tasks to localStorage:', error);
    
    // Check if it's a quota exceeded error
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      return {
        success: false,
        error: 'Storage quota exceeded. Please delete some tasks to free up space.'
      };
    }
    
    return {
      success: false,
      error: 'Failed to save tasks. Please try again.'
    };
  }
}

export function clearAllTasks(): StorageResult {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return { success: true };
  } catch (error) {
    console.error('Failed to clear tasks:', error);
    return {
      success: false,
      error: 'Failed to clear tasks. Please try again.'
    };
  }
}

export function getStorageUsage(): { used: number; total: number; percentage: number } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY) || '';
    const used = new Blob([stored]).size;
    const total = 5 * 1024 * 1024; // 5MB typical limit
    return {
      used,
      total,
      percentage: Math.round((used / total) * 100)
    };
  } catch {
    return { used: 0, total: 5 * 1024 * 1024, percentage: 0 };
  }
}