import React, { useState, useCallback, useMemo } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  UniqueIdentifier,
  Announcements,
  DragMoveEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Task, TaskStatus, Column as ColumnType } from '../types';
import KanbanColumn from './KanbanColumn';
import TaskCard from './TaskCard';

interface KanbanBoardProps {
  tasks: Task[];
  onTaskEdit: (task: Task) => void;
  onTaskDelete: (taskId: string) => void;
  onTaskMove: (taskId: string, newStatus: TaskStatus) => void;
  onTaskReorder: (status: TaskStatus, taskIds: string[]) => void;
}

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  tasks,
  onTaskEdit,
  onTaskDelete,
  onTaskMove,
  onTaskReorder,
}) => {
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const [overId, setOverId] = useState<UniqueIdentifier | null>(null);

  // Memoize tasks grouped by status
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

  // Configure sensors for drag-and-drop with accessibility
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id);
    setOverId(null);
  }, []);

  const handleDragOver = useCallback((event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    setOverId(over.id);
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    
    setActiveId(null);
    setOverId(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Find the active task
    const activeTask = tasks.find(t => t.id === activeId);
    if (!activeTask) return;

    // Check if we're dropping over a column or another task
    const overIsColumn = COLUMNS.some(col => col.id === overId);
    
    if (overIsColumn) {
      // Moving to a different column
      const newStatus = overId as TaskStatus;
      if (activeTask.status !== newStatus) {
        onTaskMove(activeId, newStatus);
      }
    } else {
      // Moving within or between columns
      const overTask = tasks.find(t => t.id === overId);
      if (!overTask) return;

      if (activeTask.status !== overTask.status) {
        // Moving to a different column
        onTaskMove(activeId, overTask.status);
        
        // Reorder within the new column
        const newColumnTasks = tasks
          .filter(t => t.status === overTask.status)
          .map(t => t.id);
        
        const oldIndex = newColumnTasks.indexOf(overId);
        const newColumnTasksWithoutActive = newColumnTasks.filter(id => id !== activeId);
        newColumnTasksWithoutActive.splice(oldIndex, 0, activeId);
        
        onTaskReorder(overTask.status, newColumnTasksWithoutActive);
      } else {
        // Reordering within the same column
        const columnTasks = tasks
          .filter(t => t.status === activeTask.status)
          .map(t => t.id);
        
        const oldIndex = columnTasks.indexOf(activeId);
        const newIndex = columnTasks.indexOf(overId);
        
        if (oldIndex !== newIndex) {
          const reordered = arrayMove(columnTasks, oldIndex, newIndex);
          onTaskReorder(activeTask.status, reordered);
        }
      }
    }
  }, [tasks, onTaskMove, onTaskReorder]);

  // Accessibility announcements for screen readers
  const announcements: Announcements = {
    onDragStart: ({ active }) => {
      const task = tasks.find(t => t.id === active.id);
      return `Picked up task: ${task?.title || 'Unknown task'}. Use arrow keys to move between columns, press Enter to drop, or Escape to cancel.`;
    },
    onDragMove: ({ active, over }) => {
      if (!over) return;
      const overIsColumn = COLUMNS.some(col => col.id === over.id);
      if (overIsColumn) {
        const column = COLUMNS.find(col => col.id === over.id);
        return `Moving to ${column?.title} column`;
      }
      const overTask = tasks.find(t => t.id === over.id);
      return `Over task: ${overTask?.title || 'Unknown task'}`;
    },
    onDragEnd: ({ active, over }) => {
      const task = tasks.find(t => t.id === active.id);
      if (!over) {
        return `Dropped task: ${task?.title || 'Unknown task'} - Cancelled`;
      }
      const overIsColumn = COLUMNS.some(col => col.id === over.id);
      if (overIsColumn) {
        const column = COLUMNS.find(col => col.id === over.id);
        return `Dropped task: ${task?.title || 'Unknown task'} in ${column?.title} column`;
      }
      return `Dropped task: ${task?.title || 'Unknown task'}`;
    },
    onDragCancel: ({ active }) => {
      const task = tasks.find(t => t.id === active.id);
      return `Cancelled dragging task: ${task?.title || 'Unknown task'}`;
    },
  };

  // Find the active task for drag overlay
  const activeTask = useMemo(() => {
    if (!activeId) return null;
    return tasks.find(t => t.id === activeId) || null;
  }, [activeId, tasks]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      announcements={announcements}
      accessibility={{
        container: document.body,
      }}
    >
      <div 
        className="flex gap-6 p-6 overflow-x-auto h-full"
        role="region"
        aria-label="Kanban board"
      >
        {COLUMNS.map((column) => (
          <KanbanColumn
            key={column.id}
            id={column.id}
            title={column.title}
            tasks={tasksByStatus[column.id]}
            onTaskEdit={onTaskEdit}
            onTaskDelete={onTaskDelete}
            isOver={overId === column.id}
          />
        ))}
      </div>

      {/* Drag overlay for visual feedback */}
      <DragOverlay>
        {activeTask ? (
          <div className="opacity-90 rotate-3 shadow-2xl">
            <TaskCard
              task={activeTask}
              onEdit={() => {}}
              onDelete={() => {}}
              isDragging
            />
          </div>
        ) : null}
      </DragOverlay>

      {/* Live region for screen reader announcements */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
        id="drag-announcements"
      />
    </DndContext>
  );
};

export default KanbanBoard;