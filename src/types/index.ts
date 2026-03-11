/**
 * Type definitions for Task Management Dashboard
 * @version 1.0.0
 */

export type TaskStatus = 'todo' | 'in-progress' | 'done';

export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  order?: number;
}

export interface KanbanColumn {
  id: TaskStatus;
  title: string;
  tasks: Task[];
}

export interface AppState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
}

export interface UserPreferences {
  theme: 'dark';
  sidebarOpen: boolean;
  animationsEnabled: boolean;
}

export interface StorageMetadata {
  version: number;
  lastUpdated: string;
  size: number;
}

export interface StorageWrapper<T> {
  metadata: StorageMetadata;
  data: T;
}