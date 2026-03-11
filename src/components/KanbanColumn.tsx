import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task, TaskStatus } from '../types';
import TaskCard from './TaskCard';
import clsx from 'clsx';

interface KanbanColumnProps {
  id: TaskStatus;
  title: string;
  tasks: Task[];
  onTaskEdit: (task: Task) => void;
  onTaskDelete: (taskId: string) => void;
  isOver?: boolean;
}

const COLUMN_COLORS: Record<TaskStatus, { bg: string; border: string; header: string }> = {
  'todo': {
    bg: 'bg-slate-800/50',
    border: 'border-slate-700',
    header: 'bg-slate-700',
  },
  'in-progress': {
    bg: 'bg-indigo-900/20',
    border: 'border-indigo-800',
    header: 'bg-indigo-800/50',
  },
  'done': {
    bg: 'bg-green-900/20',
    border: 'border-green-800',
    header: 'bg-green-800/50',
  },
};

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  id,
  title,
  tasks,
  onTaskEdit,
  onTaskDelete,
  isOver = false,
}) => {
  const { setNodeRef, isOver: droppableOver } = useDroppable({
    id,
  });

  const colors = COLUMN_COLORS[id];

  return (
    <div
      ref={setNodeRef}
      className={clsx(
        'flex flex-col min-w-[300px] max-w-[300px] rounded-lg border-2 transition-colors',
        colors.bg,
        colors.border,
        (isOver || droppableOver) && 'ring-2 ring-indigo-500 ring-opacity-50'
      )}
      role="region"
      aria-label={`${title} column, ${tasks.length} tasks`}
    >
      {/* Column header */}
      <div className={clsx('px-4 py-3 rounded-t-lg', colors.header)}>
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-white">{title}</h2>
          <span className="bg-slate-900/50 text-slate-300 text-sm px-2 py-1 rounded-full">
            {tasks.length}
          </span>
        </div>
      </div>

      {/* Task list */}
      <div 
        className="flex-1 p-3 overflow-y-auto space-y-3"
        role="list"
        aria-label={`Tasks in ${title}`}
      >
        <SortableContext
          items={tasks.map(t => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <p>No tasks</p>
              <p className="text-sm mt-1">Drag tasks here or create a new one</p>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={() => onTaskEdit(task)}
                onDelete={() => onTaskDelete(task.id)}
              />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  );
};

export default KanbanColumn;