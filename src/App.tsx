import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import KanbanBoard from './components/KanbanBoard';
import TaskModal from './components/TaskModal';
import ErrorBoundary from './components/ErrorBoundary';
import { Task, TaskStatus, Priority } from './types';
import { readStorage, writeStorage, checkStorageQuota, StorageError } from './utils/storage';
import { logger } from './utils/logger';

const STORAGE_KEY = 'tasks';

const AppContent: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load tasks from localStorage on mount
  useEffect(() => {
    try {
      const savedTasks = readStorage<Task[]>(STORAGE_KEY);
      if (savedTasks) {
        setTasks(savedTasks);
        logger.info('Tasks loaded from storage', { count: savedTasks.length });
      }
    } catch (err) {
      if (err instanceof Error && 'code' in err) {
        const storageError = err as StorageError;
        if (storageError.code === 'CORRUPTED') {
          setError('Your saved tasks were corrupted and have been cleared. You can start fresh.');
          writeStorage(STORAGE_KEY, []);
        } else if (storageError.code === 'QUOTA_EXCEEDED') {
          setError('Storage is full. Please delete some tasks to continue.');
        }
      }
      logger.error('Failed to load tasks from storage', err as Error);
    }
  }, []);

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    if (tasks.length === 0 && !readStorage<Task[]>(STORAGE_KEY)) {
      // Don't save empty array on first load
      return;
    }

    try {
      writeStorage(STORAGE_KEY, tasks);
      
      // Check quota and warn if approaching limit
      const { isNearQuota, percentage } = checkStorageQuota();
      if (isNearQuota) {
        setError(`Storage is ${percentage}% full. Consider deleting old tasks.`);
      }
    } catch (err) {
      if (err instanceof Error && 'code' in err) {
        const storageError = err as StorageError;
        if (storageError.code === 'QUOTA_EXCEEDED') {
          setError('Storage quota exceeded. Please delete some tasks to save changes.');
        }
      }
      logger.error('Failed to save tasks to storage', err as Error);
    }
  }, [tasks]);

  // Memoized handlers to prevent unnecessary re-renders
  const handleAddTask = useCallback(() => {
    setEditingTask(null);
    setIsModalOpen(true);
    setError(null);
  }, []);

  const handleEditTask = useCallback((task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
    setError(null);
  }, []);

  const handleSaveTask = useCallback((taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    setTasks(prevTasks => {
      const now = new Date().toISOString();
      
      if (editingTask) {
        // Update existing task
        return prevTasks.map(task =>
          task.id === editingTask.id
            ? { ...task, ...taskData, updatedAt: now }
            : task
        );
      } else {
        // Create new task
        const newTask: Task = {
          ...taskData,
          id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          createdAt: now,
          updatedAt: now,
        };
        return [...prevTasks, newTask];
      }
    });
    
    setIsModalOpen(false);
    setEditingTask(null);
    logger.info('Task saved', { taskId: editingTask?.id || 'new' });
  }, [editingTask]);

  const handleDeleteTask = useCallback((taskId: string) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
    logger.info('Task deleted', { taskId });
  }, []);

  const handleMoveTask = useCallback((taskId: string, newStatus: TaskStatus) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === taskId
          ? { ...task, status: newStatus, updatedAt: new Date().toISOString() }
          : task
      )
    );
    logger.info('Task moved', { taskId, newStatus });
  }, []);

  const handleReorderTasks = useCallback((status: TaskStatus, taskIds: string[]) => {
    setTasks(prevTasks => {
      const otherTasks = prevTasks.filter(t => t.status !== status);
      const reorderedTasks = taskIds.map((id, index) => {
        const task = prevTasks.find(t => t.id === id);
        return task ? { ...task, order: index } : null;
      }).filter((t): t is Task => t !== null);
      
      return [...otherTasks, ...reorderedTasks];
    });
    logger.info('Tasks reordered', { status, count: taskIds.length });
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingTask(null);
  }, []);

  const handleToggleSidebar = useCallback(() => {
    setSidebarOpen(prev => !prev);
  }, []);

  const handleClearError = useCallback(() => {
    setError(null);
  }, []);

  return (
    <div className="flex h-screen bg-slate-900 text-white">
      {/* Sidebar */}
      <Sidebar
        tasks={tasks}
        isOpen={sidebarOpen}
        onToggle={handleToggleSidebar}
        onAddTask={handleAddTask}
        activeView="dashboard"
        onViewChange={() => {}}
      />

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col">
        {/* Error Banner */}
        {error && (
          <div className="bg-red-500/20 border-b border-red-500/50 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-red-400 text-sm">{error}</span>
            </div>
            <button
              onClick={handleClearError}
              className="text-red-400 hover:text-red-300 transition-colors"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {/* Header */}
        <header className="bg-slate-800 border-b border-slate-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Task Dashboard</h1>
              <p className="text-slate-400 text-sm mt-1">
                Manage your tasks with drag and drop
              </p>
            </div>
            <button
              onClick={handleAddTask}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-800"
              aria-label="Add new task"
            >
              <span>Add Task</span>
            </button>
          </div>
        </header>

        {/* Kanban Board */}
        <div className="flex-1 overflow-auto p-6">
          <KanbanBoard
            tasks={tasks}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
            onMoveTask={handleMoveTask}
            onReorderTasks={handleReorderTasks}
          />
        </div>
      </main>

      {/* Task Modal */}
      {isModalOpen && (
        <TaskModal
          task={editingTask}
          onSave={handleSaveTask}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
};

export default App;