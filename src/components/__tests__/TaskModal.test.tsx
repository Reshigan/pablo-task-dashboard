/**
 * Test Suite: Task Modal Component
 * Requirement Coverage: REQ-004
 * Author: Pablo AI Pipeline — QA Automation Architect
 * Date: 2025-01-09
 * Sprint: 1
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskModal from '../TaskModal';
import { createTask } from '../../test/factories/taskFactory';

describe('TaskModal', () => {
  const onClose = vi.fn();
  const onSave = vi.fn();
  const task = createTask();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render modal with form fields', () => {
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} />);
      
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /title/i })).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /description/i })).toBeInTheDocument();
      expect(screen.getByRole('combobox', { name: /priority/i })).toBeInTheDocument();
      expect(screen.getByRole('combobox', { name: /status/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    });

    it('should render edit mode when task provided', () => {
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} task={task} />);
      
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: /edit task/i })).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /title/i })).toHaveValue(task.title);
      expect(screen.getByRole('textbox', { name: /description/i })).toHaveValue(task.description);
    });

    it('should render create mode when no task provided', () => {
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} />);
      
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: /create task/i })).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /title/i })).toHaveValue('');
    });
  });

  describe('Form Validation', () => {
    it('should show error when title is empty', async () => {
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} />);
      
      const saveButton = screen.getByRole('button', { name: /save/i });
      await userEvent.click(saveButton);
      
      expect(screen.getByText('Title is required')).toBeInTheDocument();
    });

    it('should allow saving when title is provided', async () => {
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} />);
      
      const titleInput = screen.getByRole('textbox', { name: /title/i });
      await userEvent.type(titleInput, 'New Task');
      
      const saveButton = screen.getByRole('button', { name: /save/i });
      await userEvent.click(saveButton);
      
      expect(onSave).toHaveBeenCalled();
    });

    it('should validate due date is in the future', async () => {
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} />);
      
      const dueDateInput = screen.getByRole('textbox', { name: /due date/i });
      await userEvent.type(dueDateInput, '2020-01-01');
      
      const saveButton = screen.getByRole('button', { name: /save/i });
      await userEvent.click(saveButton);
      
      expect(screen.getByText('Due date must be in the future')).toBeInTheDocument();
    });
  });

  describe('Interactions', () => {
    it('should call onClose when close button clicked', async () => {
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} />);
      
      const closeButton = screen.getByRole('button', { name: /close/i });
      await userEvent.click(closeButton);
      
      expect(onClose).toHaveBeenCalled();
    });

    it('should call onSave with form data', async () => {
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} />);
      
      const titleInput = screen.getByRole('textbox', { name: /title/i });
      const descriptionInput = screen.getByRole('textbox', { name: /description/i });
      const prioritySelect = screen.getByRole('combobox', { name: /priority/i });
      const statusSelect = screen.getByRole('combobox', { name: /status/i });
      
      await userEvent.type(titleInput, 'Test Task');
      await userEvent.type(descriptionInput, 'Test Description');
      await userEvent.selectOptions(prioritySelect, 'high');
      await userEvent.selectOptions(statusSelect, 'in-progress');
      
      const saveButton = screen.getByRole('button', { name: /save/i });
      await userEvent.click(saveButton);
      
      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'Test Task',
            description: 'Test Description',
            priority: 'high',
            status: 'in-progress',
          })
        );
      });
    });

    it('should call onSave with updated data in edit mode', async () => {
      const updatedTask = { ...task, title: 'Updated Task' };
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} task={task} />);
      
      const titleInput = screen.getByRole('textbox', { name: /title/i });
      await userEvent.clear(titleInput);
      await userEvent.type(titleInput, 'Updated Task');
      
      const saveButton = screen.getByRole('button', { name: /save/i });
      await userEvent.click(saveButton);
      
      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith(
          expect.objectContaining({
            id: task.id,
            title: 'Updated Task',
          })
        );
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} />);
      
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-modal', 'true');
      expect(dialog).toHaveAttribute('aria-labelledby');
    });

    it('should focus first input when opened', async () => {
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} />);
      
      await waitFor(() => {
        expect(screen.getByRole('textbox', { name: /title/i })).toHaveFocus();
      });
    });

    it('should trap focus within modal', async () => {
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} />);
      
      const titleInput = screen.getByRole('textbox', { name: /title/i });
      await userEvent.tab();
      expect(titleInput).toHaveFocus();
      
      await userEvent.tab();
      expect(screen.getByRole('textbox', { name: /description/i })).toHaveFocus();
    });
  });

  describe('Error Handling', () => {
    it('should show error when localStorage quota exceeded', async () => {
      // Mock localStorage quota exceeded
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = vi.fn(() => {
        throw new Error('Quota exceeded');
      });

      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} />);
      
      const titleInput = screen.getByRole('textbox', { name: /title/i });
      await userEvent.type(titleInput, 'Test Task');
      
      const saveButton = screen.getByRole('button', { name: /save/i });
      await userEvent.click(saveButton);
      
      expect(screen.getByText('Failed to save task: Quota exceeded')).toBeInTheDocument();
      
      // Restore localStorage
      localStorage.setItem = originalSetItem;
    });
  });
});