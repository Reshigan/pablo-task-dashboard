/**
 * Test Suite: Sidebar Component
 * Requirement Coverage: REQ-001 (Sidebar Navigation)
 * Author: Pablo AI Pipeline
 * Date: 2025-01-09
 * Sprint: Task Management Dashboard
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Sidebar from '../../components/Sidebar';
import { Task } from '../../types';
import { createTaskList } from '../factories/taskFactory';

describe('Sidebar Component', () => {
  const mockTasks = createTaskList(10);
  const defaultProps = {
    tasks: mockTasks,
    isOpen: true,
    onToggle: vi.fn(),
    onAddTask: vi.fn(),
    activeView: 'dashboard',
    onViewChange: vi.fn(),
  };

  it('should render navigation items', () => {
    render(<Sidebar {...defaultProps} />);

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('My Tasks')).toBeInTheDocument();
    expect(screen.getByText('Calendar')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('should display task counts correctly', () => {
    const tasks: Task[] = [
      ...createTaskList(3).map((t) => ({ ...t, status: 'todo' as const })),
      ...createTaskList(2).map((t) => ({ ...t, status: 'in-progress' as const })),
      ...createTaskList(5).map((t) => ({ ...t, status: 'done' as const })),
    ];

    render(<Sidebar {...defaultProps} tasks