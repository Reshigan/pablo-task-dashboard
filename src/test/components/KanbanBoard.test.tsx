import { render, screen } from '@testing-library/react';
import KanbanBoard from '../../components/KanbanBoard';
import { describe, it, expect, vi } from 'vitest';
import { sampleTasks } from '../fixtures/tasks';

describe('KanbanBoard', () => {
  const onEditTask = vi.fn();
  const onDeleteTask = vi.fn();
  const onDragEnd = vi.fn();

  it('renders the Kanban board with columns', () => {
    render(
      <KanbanBoard
        tasks={sampleTasks}
        onEditTask={onEditTask}
        onDeleteTask={onDeleteTask}
        onDragEnd={onDragEnd}
      />
    );
    
    expect(screen.getByText('To Do')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('Done')).toBeInTheDocument();
  });

  it('renders tasks in the correct columns', () => {
    render(
      <KanbanBoard
        tasks={sampleTasks}
        onEditTask={onEditTask}
        onDeleteTask={onDeleteTask}
        onDragEnd={onDragEnd}
      />
    );
    
    expect(screen.getByText('Design system implementation')).toBeInTheDocument();
    expect(screen.getByText('Implement authentication')).toBeInTheDocument();
    expect(screen.getByText('Performance optimization')).toBeInTheDocument();
  });
});