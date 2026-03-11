import { useState, useEffect, useCallback, useMemo } from 'react';
import { Task, TaskStatus } from '../types';
import { loadTasks, saveTasks, StorageResult } from '../utils/localStorage';

interface UseTasksResult {
  tasks: Task[];
  tasksByStatus: Record<TaskStatus, Task[]>;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => StorageResult;
  updateTask: (id: string, updates: Partial<Task>) => StorageResult;
  deleteTask: (id: string) => StorageResult;
  moveTask: (taskId: string, newStatus: TaskStatus, newOrder?: number) => StorageResult;
  reorderTasks: (status: TaskStatus, taskIds: string[]) => StorageResult;
  loading: boolean;
  error: string | null;
  storageWarning: string | null;
}

export function useTasks(): UseTasksResult {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  // Load tasks on mount
  useEffect(() => {
    const { tasks: loadedTasks, error: loadError } = loadTasks();
    if (loadError) {
      setError(loadError);
    }
    setTasks(loadedTasks);
    setLoading(false);
  }, []);

  // Memoized tasks grouped by status
  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      'todo': [],
      'in-progress': [],
      'done': [],
    };
    
    tasks.forEach(task => {
      grouped[task.status].push(task);
    });
    
    return grouped;
  }, [tasks]);

  // Save tasks and handle errors
  const saveTasksWithErrorHandling = useCallback((newTasks: Task[]): StorageResult => {
    const result = saveTasks(newTasks);
    
    if (!result.success && result.error) {
      setError(result.error);
    } else {
      setError(null);
    }
    
    if (result.quotaWarning) {
      setStorageWarning('Storage is nearly full. Consider deleting old tasks.');
    } else {
      setStorageWarning(null);
    }
    
    if (result.success) {
      setTasks(newTasks);
    }
    
    return result;
  }, []);

  const addTask = useCallback((taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): StorageResult => {
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    return saveTasksWithErrorHandling([...tasks, newTask]);
  }, [tasks, saveTasksWithErrorHandling]);

  const updateTask = useCallback((id: string, updates: Partial<Task>): StorageResult => {
    const newTasks = tasks.map(task => 
      task.id === id 
        ? { ...task, ...updates, updatedAt: new Date().toISOString() }
        : task
    );
    
    return saveTasksWithErrorHandling(newTasks);
  }, [tasks, saveTasksWithErrorHandling]);

  const deleteTask = useCallback((id: string): StorageResult => {
    const newTasks = tasks.filter(task => task.id !== id);
    return saveTasksWithErrorHandling(newTasks);
  }, [tasks, saveTasksWithErrorHandling]);

  const moveTask = useCallback((taskId: string, newStatus: TaskStatus): StorageResult => {
    const newTasks = tasks.map(task =>
      task.id === taskId
        ? { ...task, status: newStatus, updatedAt: new Date().toISOString() }
        : task
    );
    
    return saveTasksWithErrorHandling(newTasks);
  }, [tasks, saveTasksWithErrorHandling]);

  const reorderTasks = useCallback((status: TaskStatus, taskIds: string[]): StorageResult => {
    // Create a map of task positions in the new order
    const taskOrderMap = new Map(taskIds.map((id, index) => [id, index]));
    
    const newTasks = tasks.map(task => {
      if (task.status === status && taskOrderMap.has(task.id)) {
        return { ...task, order: taskOrderMap.get(task.id) };
      }
      return task;
    });
    
    return saveTasksWithErrorHandling(newTasks);
  }, [tasks, saveTasksWithErrorHandling]);

  return {
    tasks,
    tasksByStatus,
    addTask,
    updateTask,
    deleteTask,
    moveTask,
    reorderTasks,
    loading,
    error,
    storageWarning,
  };
}