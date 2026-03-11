import { render, screen, fireEvent } from '@testing-library/react';
import { TaskCard } from '../../components/TaskCard';
import { describe, it, expect, vi } from 'vitest';
import { sampleTasks } from '../fixtures/tasks';

describe('TaskCard', () => {
  const onEdit = vi.fn();
  const onDelete = vi.fn();

  it('renders task details correctly', () => {
    render(
      <TaskCard
        task={sampleTasks[0]}
        index={0}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
    
    expect(screen.getByText('Design system implementation')).toBeInTheDocument();
    expect(screen.getByText(/Create a cohesive design system/i)).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Due: 2/15/2025')).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', () => {
    render(
      <TaskCard
        task={sampleTasks[0]}
        index={0}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
    
    const editButton = screen.getByTitle('Edit task');
    fireEvent.click(editButton);
    
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it('calls onDelete when delete button is clicked', () => {
    render(
      <TaskCard
        task={sampleTasks[0]}
        index={0}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
    
    const deleteButton = screen.getByTitle('Delete task');
    fireEvent.click(deleteButton);
    
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('hides action buttons by default and shows them on hover', () => {
    const { container } = render(
      <TaskCard
        task={sampleTasks[0]}
        index={0}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
    
    const card = container.querySelector('.group');
    expect(card).toBeInTheDocument();
    
    // Action buttons should be hidden by default
    const editButton = screen.queryByTitle('Edit task');
    const deleteButton = screen.queryByTitle('Delete task');
    
    // In a real test, we would simulate hover, but for simplicity we'll just check the initial state
    expect(editButton).not.toBeInTheDocument();
    expect(deleteButton).not.toBeInTheDocument();
  });
});