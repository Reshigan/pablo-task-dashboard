import React, { useMemo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, Edit, Trash2, GripVertical } from 'lucide-react';
import { Task, Priority } from '../types';
import { formatDueDate, isOverdue, getDueDateStatus } from '../utils/dateUtils';
import clsx from 'clsx';

interface TaskCardProps {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  isDragging?: boolean;
}

const PRIORITY_COLORS: Record<Priority, { bg: string; text: string }> = {
  low: { bg: 'bg-green-500/20', text: 'text-green-400' },
  medium: { bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
  high: { bg: 'bg-red-500/20', text: 'text-red-400' },
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  isDragging = false,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // Memoize date calculations
  const dueDateDisplay = useMemo(() => formatDueDate(task.dueDate), [task.dueDate]);
  const overdue = useMemo(() => isOverdue(task.dueDate), [task.dueDate]);
  const dueDateStatus = useMemo(() => getDueDateStatus(task.dueDate), [task.dueDate]);

  const priorityColors = PRIORITY_COLORS[task.priority];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={clsx(
        'group bg-slate-800 rounded-lg border border-slate-700 p-4 transition-all',
        'hover:border-slate-600 hover:shadow-lg',
        (isDragging || isSortableDragging) && 'opacity-50 shadow-xl',
        'focus-within:ring-2 focus-within:ring-indigo-500'
      )}
      role="listitem"
      aria-label={`Task: ${task.title}`}
    >
      {/* Drag handle and actions */}
      <div className="flex items-start justify-between mb-2">
        <button
          {...attributes}
          {...listeners}
          className="p-1 rounded cursor-grab active:cursor-grabbing text-slate-500 hover:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          aria-label="Drag to reorder task"
        >
          <GripVertical size={16} aria-hidden="true" />
        </button>

        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label={`Edit task: ${task.title}`}
          >
            <Edit size={14} aria-hidden="true" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-1 rounded text-slate-400 hover:text-red-400 hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
            aria-label={`Delete task: ${task.title}`}
          >
            <Trash2 size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Task title */}
      <h3 className="font-medium text-white mb-2 line-clamp-2">{task.title}</h3>

      {/* Task description */}
      {task.description && (
        <p className="text-sm text-slate-400 mb-3 line-clamp-2">{task.description}</p>
      )}

      {/* Priority and due date */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={clsx(
            'text-xs font-medium px-2 py-1 rounded-full',
            priorityColors.bg,
            priorityColors.text
          )}
          aria-label={`Priority: ${task.priority}`}
        >
          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
        </span>

        {task.dueDate && (
          <div
            className={clsx(
              'flex items-center gap-1 text-xs',
              overdue ? 'text-red-400' : 'text-slate-400'
            )}
            aria-label={`Due date: ${dueDateDisplay}${overdue ? ', overdue' : ''}`}
          >
            <Calendar size={12} aria-hidden="true" />
            <span>{dueDateDisplay}</span>
          </div>
        )}
      </div>

      {/* Overdue indicator */}
      {overdue && (
        <div className="mt-2 text-xs text-red-400" role="alert">
          Overdue
        </div>
      )}
    </div>
  );
};

export default TaskCard;