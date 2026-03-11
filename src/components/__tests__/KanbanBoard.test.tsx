/**
 * Test Suite: Kanban Board Component
 * Requirement Coverage: REQ-002
 * Author: Pablo AI Pipeline — QA Automation Architect
 * Date: 2025-01-09
 * Sprint: 1
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DndContext } from '@dnd-kit/core';
import KanbanBoard from '../KanbanBoard';
import { sampleTasks } from '../../test/fixtures/tasks';

describe('KanbanBoard', () => {
  const onDragEnd = vi.fn();
  const onTaskUpdate = vi.fn();
  
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render three columns with correct titles', () => {
      render(
        <DndContext onDragEnd={onDragEnd}>
          <KanbanBoard tasks={sampleTasks} onTaskUpdate={onTaskUpdate} />
        </DndContext>
      );
      
      expect(screen.getByText('To Do')).toBeInTheDocument();
      expect(screen.getByText('In Progress')).toBeInTheDocument();
      expect(screen.getByText('Done')).toBeInTheDocument();
    });

    it('should render tasks in their respective columns', () => {
      render(
        <DndContext onDragEnd={onDragEnd}>
          <KanbanBoard tasks={sampleTasks} onTaskUpdate={onTaskUpdate} />
        </DndContext>
      );
      
      expect(screen.getByText('Design system implementation')).toBeInTheDocument();
      expect(screen.getByText('Implement drag-and-drop')).toBeInTheDocument();
      expect(screen.getByText('Accessibility audit')).toBeInTheDocument();
    });

    it('should render task cards with all required information', () => {
      render(
        <DndContext onDragEnd={onDragEnd}>
          <KanbanBoard tasks={sampleTasks} onTaskUpdate={onTaskUpdate} />
        </DndContext>
      );
      
      const taskCard = screen.getByText('Design system implementation');
      expect(taskCard).toBeInTheDocument();
      
      expect(screen.getByText('high')).toBeInTheDocument();
      expect(screen.getByText('2025-02-15')).toBeInTheDocument();
    });
  });

  describe('Drag and Drop', () => {
    it('should allow dragging tasks between columns', async () => {
      render(
        <DndContext onDragEnd={onDragEnd}>
          <KanbanBoard tasks={sampleTasks} onTaskUpdate={onTaskUpdate} />
        </DndContext>
      );
      
      const task = screen.getByText('Design system implementation');
      const todoColumn = screen.getByText('To Do');
      
      await userEvent.pointer({ target: task, keys: '[MouseLeft]' });
      await userEvent.pointer({ target: todoColumn, keys: '[MouseLeft]', move: true });
      await userEvent.pointer({ target: document.body, keys: '[MouseLeft]' });
      
      expect(onDragEnd).toHaveBeenCalled();
    });

    it('should update task status when dropped in different column', async () => {
      render(
        <DndContext onDragEnd={onDragEnd}>
          <KanbanBoard tasks={sampleTasks} onTaskUpdate={onTaskUpdate} />
        </DndContext>
      );
      
      const task = screen.getByText('Design system implementation');
      const doneColumn = screen.getByText('Done');
      
      await userEvent.pointer({ target: task, keys: '[MouseLeft]' });
      await userEvent.pointer({ target: doneColumn, keys: '[MouseLeft]', move: true });
      await userEvent.pointer({ target: document.body, keys: '[MouseLeft]' });
      
      await waitFor(() => {
        expect(onDragEnd).toHaveBeenCalledWith(
          expect.objectContaining({
            active: expect.objectContaining({ id: 'task-001' }),
            over: expect.objectContaining({ id: 'done' }),
          })
        );
      });
    });
  });

  describe('Empty States', () => {
    it('should show empty state when no tasks', () => {
      render(
        <DndContext onDragEnd={onDragEnd}>
          <KanbanBoard tasks={[]} onTaskUpdate={onTaskUpdate} />
        </DndContext>
      );
      
      expect(screen.getByText('No tasks yet')).toBeInTheDocument();
    });

    it('should show empty state for individual columns', () => {
      render(
        <DndContext onDragEnd={onDragEnd}>
          <KanbanBoard tasks={sampleTasks.filter(t => t.status === 'done')} onTaskUpdate={onTaskUpdate} />
        </DndContext>
      );
      
      expect(screen.getByText('To Do')).toBeInTheDocument();
      expect(screen.getByText('In Progress')).toBeInTheDocument();
      expect(screen.getByText('Done')).toBeInTheDocument();
      
      expect(screen.getByText('No tasks')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes for drag handles', () => {
      render(
        <DndContext onDragEnd={onDragEnd}>
          <KanbanBoard tasks={sampleTasks} onTaskUpdate={onTaskUpdate} />
        </DndContext>
      );
      
      const dragHandles = screen.getAllByRole('button', { name: /drag/i });
      dragHandles.forEach(handle => {
        expect(handle).toHaveAttribute('aria-label', 'Drag to reorder');
        expect(handle).toHaveAttribute('draggable', 'true');
      });
    });

    it('should announce drag actions to screen readers', () => {
      render(
        <DndContext onDragEnd={onDragEnd}>
          <KanbanBoard tasks={sampleTasks} onTaskUpdate={onTaskUpdate} />
        </DndContext>
      );
      
      const liveRegion = screen.getByRole('status');
      expect(liveRegion).toBeInTheDocument();
      expect(liveRegion).toHaveAttribute('aria-live', 'polite');
    });
  });

  describe('Keyboard Navigation', () => {
    it('should allow keyboard navigation between columns', async () => {
      render(
        <DndContext onDragEnd={onDragEnd}>
          <KanbanBoard tasks={sampleTasks} onTaskUpdate={onTaskUpdate} />
        </DndContext>
      );
      
      const todoColumn = screen.getByText('To Do');
      await userEvent.tab();
      expect(todoColumn).toHaveFocus();
      
      await userEvent.keyboard('{ArrowRight}');
      const inProgressColumn = screen.getByText('In Progress');
      expect(inProgressColumn).toHaveFocus();
    });
  });
});