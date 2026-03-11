/**
 * Test Suite: Task Modal Integration Tests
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

describe('TaskModal Integration', () => {
  const onSave = vi.fn();
  const onClose = vi.fn();
  
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('Create Task Flow', () => {
    it('should successfully create a new task', async () => {
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} />);
      
      const titleInput = screen.getByRole('textbox', { name: /title/i });
      const descriptionInput = screen.getByRole('textbox', { name: /description/i });
      const prioritySelect = screen.getByRole('combobox', { name: /priority/i });
      const dueDateInput = screen.getByRole('textbox', { name: /due date/i });
      
      await userEvent.type(titleInput, 'New Feature Implementation');
      await userEvent.type(descriptionInput, 'Implement new user dashboard feature');
      await userEvent.selectOptions(prioritySelect, 'high');
      await userEvent.type(dueDateInput, '2025-03-15');
      
      const saveButton = screen.getByRole('button', { name: /save/i });
      await userEvent.click(saveButton);
      
      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'New Feature Implementation',
            description: 'Implement new user dashboard feature',
            priority: 'high',
            status: 'todo',
          })
        );
      });
    });

    it('should handle validation errors gracefully', async () => {
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} />);
      
      const saveButton = screen.getByRole('button', { name: /save/i });
      await userEvent.click(saveButton);
      
      expect(screen.getByText('Title is required')).toBeInTheDocument();
      
      const titleInput = screen.getByRole('textbox', { name: /title/i });
      await userEvent.type(titleInput, 'Valid Title');
      
      await userEvent.click(saveButton);
      expect(onSave).toHaveBeenCalled();
    });
  });

  describe('Edit Task Flow', () => {
    it('should successfully update an existing task', async () => {
      const originalTask = createTask({ 
        title: 'Original Title',
        priority: 'low',
      });
      
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} task={originalTask} />);
      
      const titleInput = screen.getByRole('textbox', { name: /title/i });
      const prioritySelect = screen.getByRole('combobox', { name: /priority/i });
      
      await userEvent.clear(titleInput);
      await userEvent.type(titleInput, 'Updated Title');
      await userEvent.selectOptions(prioritySelect, 'high');
      
      const saveButton = screen.getByRole('button', { name: /save/i });
      await userEvent.click(saveButton);
      
      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith(
          expect.objectContaining({
            id: originalTask.id,
            title: 'Updated Title',
            priority: 'high',
          })
        );
      });
    });

    it('should preserve unchanged fields during edit', async () => {
      const originalTask = createTask({ 
        title: 'Original Title',
        description: 'Original Description',
        priority: 'medium',
      });
      
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} task={originalTask} />);
      
      const titleInput = screen.getByRole('textbox', { name: /title/i });
      await userEvent.clear(titleInput);
      await userEvent.type(titleInput, 'Updated Title');
      
      const saveButton = screen.getByRole('button', { name: /save/i });
      await userEvent.click(saveButton);
      
      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith(
          expect.objectContaining({
            id: originalTask.id,
            title: 'Updated Title',
            description: 'Original Description',
            priority: 'medium',
          })
        );
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle localStorage quota exceeded gracefully', async () => {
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

    it('should handle invalid date inputs', async () => {
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} />);
      
      const dueDateInput = screen.getByRole('textbox', { name: /due date/i });
      await userEvent.type(dueDateInput, 'invalid-date');
      
      const saveButton = screen.getByRole('button', { name: /save/i });
      await userEvent.click(saveButton);
      
      expect(screen.getByText('Invalid date format')).toBeInTheDocument();
    });
  });

  describe('Accessibility Integration', () => {
    it('should maintain focus management during validation errors', async () => {
      render(<TaskModal isOpen={true} onClose={onClose} onSave={onSave} />);
      
      const saveButton = screen.getByRole('button', { name: /save/i });
      await userEvent.click(saveButton);
      
      expect(screen.getByText('Title is required')).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /title/i })).toHaveFocus();
      
      const titleInput = screen.getByRole('textbox', { name: /title/i });
      await userEvent.type(titleInput, 'Valid Title');
      
      await userEvent.click(saveButton);
      expect(onSave).toHaveBeenCalled();
    });
  });
});