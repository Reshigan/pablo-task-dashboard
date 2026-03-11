import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TaskModal from '../../components/TaskModal';
import { describe, it, expect, vi } from 'vitest';
import { sampleTasks } from '../fixtures/tasks';

describe('TaskModal', () => {
  const onClose = vi.fn();
  const onSubmit = vi.fn();

  it('renders the modal with create task form', () => {
    render(
      <TaskModal
        isOpen={true}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    );
    
    expect(screen.getByText('Create New Task')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter task title')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter task description')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
    expect(screen.getByText('Create Task')).toBeInTheDocument();
  });

  it('renders the modal with edit task form when initialData is provided', () => {
    render(
      <TaskModal
        isOpen={true}
        onClose={onClose}
        onSubmit={onSubmit}
        initialData={sampleTasks[0]}
      />
    );
    
    expect(screen.getByText('Edit Task')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Design system implementation')).toBeInTheDocument();
    expect(screen.getByDisplayValue('medium')).toBeInTheDocument();
    expect(screen.getByText('Update Task')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    render(
      <TaskModal
        isOpen={true}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    );
    
    const closeButton = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeButton);
    
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('validates required fields', async () => {
    render(
      <TaskModal
        isOpen={true}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    );
    
    const submitButton = screen.getByText('Create Task');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Title is required')).toBeInTheDocument();
    });
  });

  it('calls onSubmit with correct data when form is submitted', async () => {
    render(
      <TaskModal
        isOpen={true}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    );
    
    fireEvent.input(screen.getByPlaceholderText('Enter task title'), {
      target: { value: 'Test Task' },
    });
    
    fireEvent.input(screen.getByPlaceholderText('Enter task description'), {
      target: { value: 'Test Description' },
    });
    
    fireEvent.change(screen.getByText('Medium'), {
      target: { value: 'high' },
    });
    
    const submitButton = screen.getByText('Create Task');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        title: 'Test Task',
        description: 'Test Description',
        priority: 'high',
        status: 'todo',
        dueDate: '',
      });
    });
  });
});