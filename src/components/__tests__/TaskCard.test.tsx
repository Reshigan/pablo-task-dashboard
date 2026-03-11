/**
 * Test Suite: Task Card Component
 * Requirement Coverage: REQ-003
 * Author: Pablo AI Pipeline — QA Automation Architect
 * Date: 2025-01-09
 * Sprint: 1
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskCard from '../TaskCard';
import { createTask } from '../../test/factories/taskFactory';

describe('TaskCard', () => {
  const onEdit = vi.fn();
  const onDelete = vi.fn();
  const task = createTask({ title: 'Test Task', priority: 'high' });

  describe('Rendering', () => {
    it('should render task title and description', () => {
      render(<TaskCard task={task} onEdit={onEdit} onDelete={onDelete} />);
      
      expect(screen.getByText('Test Task')).toBeInTheDocument();
      expect(screen.getByText(task.description)).toBeInTheDocument();
    });

    it('should render priority badge with correct color', () => {
      render(<TaskCard task={task} onEdit={onEdit} onDelete={onDelete} />);
      
      const priorityBadge = screen.getByText('high');
      expect(priorityBadge).toBeInTheDocument();
      expect(priorityBadge).toHaveClass('bg-red-500');
    });

    it('should render due date in correct format', () => {
      const dueDate = new Date('2025-02-15');
      const formattedDate = dueDate.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
      
      render(<TaskCard task={{ ...task, dueDate: dueDate.toISOString() }} onEdit={onEdit} onDelete={onDelete} />);
      
      expect(screen.getByText(formattedDate)).toBeInTheDocument();
    });

    it('should show edit and delete buttons', () => {
      render(<TaskCard task={task} onEdit={onEdit} onDelete={onDelete} />);
      
      expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument();
    });
  });

  describe('Interactions', () => {
    it('should call onEdit when edit button clicked', async () => {
      render(<TaskCard task={task} onEdit={onEdit} onDelete={onDelete} />);
      
      const editButton = screen.getByRole('button', { name: /edit/i });
      await userEvent.click(editButton);
      
      expect(onEdit).toHaveBeenCalledWith(task);
    });

    it('should call onDelete when delete button clicked', async () => {
      render(<TaskCard task={task} onEdit={onEdit} onDelete={onDelete} />);
      
      const deleteButton = screen.getByRole('button', { name: /delete/i });
      await userEvent.click(deleteButton);
      
      expect(onDelete).toHaveBeenCalledWith(task.id);
    });

    it('should show edit and delete buttons only on hover', () => {
      render(<TaskCard task={task} onEdit={onEdit} onDelete={onDelete} />);
      
      const editButton = screen.getByRole('button', { name: /edit/i });
      const deleteButton = screen.getByRole('button', { name: /delete/i });
      
      expect(editButton).toHaveClass('opacity-0');
      expect(deleteButton).toHaveClass('opacity-0');
      
      userEvent.hover(screen.getByRole('article'));
      
      expect(editButton).not.toHaveClass('opacity-0');
      expect(deleteButton).not.toHaveClass('opacity-0');
    });
  });

  describe('Priority Colors', () => {
    it('should show green for low priority', () => {
      const lowPriorityTask = createTask({ priority: 'low' });
      render(<TaskCard task={lowPriorityTask} onEdit={onEdit} onDelete={onDelete} />);
      
      expect(screen.getByText('low')).toHaveClass('bg-green-500');
    });

    it('should show yellow for medium priority', () => {
      const mediumPriorityTask = createTask({ priority: 'medium' });
      render(<TaskCard task={mediumPriorityTask} onEdit={onEdit} onDelete={onDelete} />);
      
      expect(screen.getByText('medium')).toHaveClass('bg-yellow-500');
    });

    it('should show red for high priority', () => {
      const highPriorityTask = createTask({ priority: 'high' });
      render(<TaskCard task={highPriorityTask} onEdit={onEdit} onDelete={onDelete} />);
      
      expect(screen.getByText('high')).toHaveClass('bg-red-500');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<TaskCard task={task} onEdit={onEdit} onDelete={onDelete} />);
      
      const card = screen.getByRole('article');
      expect(card).toHaveAttribute('aria-label', `Task: ${task.title}`);
      expect(card).toHaveAttribute('aria-describedby');
    });

    it('should be keyboard accessible', async () => {
      render(<TaskCard task={task} onEdit={onEdit} onDelete={onDelete} />);
      
      await userEvent.tab();
      expect(screen.getByRole('button', { name: /edit/i })).toHaveFocus();
      
      await userEvent.tab();
      expect(screen.getByRole('button', { name: /delete/i })).toHaveFocus();
    });
  });
});