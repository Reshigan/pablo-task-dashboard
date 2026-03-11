import { Task, Priority, TaskStatus } from '../../types';

export const sampleTasks: Task[] = [
  {
    id: 'task-001',
    title: 'Design system implementation',
    description: 'Create a cohesive design system with consistent color palette, typography, and component library for the application.',
    priority: 'high',
    status: 'todo',
    dueDate: '2025-02-15T00:00:00.000Z',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: 'task-002',
    title: 'Implement authentication',
    description: 'Set up user authentication with JWT tokens and secure API endpoints for user management.',
    priority: 'medium',
    status: 'in-progress',
    dueDate: '2025-02-20T00:00:00.000Z',
    createdAt: '2025-01-05T00:00:00.000Z',
    updatedAt: '2025-01-08T00:00:00.000Z',
  },
  {
    id: 'task-003',
    title: 'Performance optimization',
    description: 'Optimize application performance by implementing code splitting, lazy loading, and efficient data fetching.',
    priority: 'low',
    status: 'done',
    dueDate: '2025-01-30T00:00:00.000Z',
    createdAt: '2025-01-10T00:00:00.000Z',
    updatedAt: '2025-01-15T00:00:00.000Z',
  },
];

export const createTestTasks = (count: number = 10): Task[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `task-${i + 1}`,
    title: `Test Task ${i + 1}`,
    description: `This is a test task description for task number ${i + 1}. It contains sample content for testing purposes.`,
    priority: (['low', 'medium', 'high'] as const)[i % 3],
    status: (['todo', 'in-progress', 'done'] as const)[i % 3],
    dueDate: new Date(Date.now() + i * 86400000).toISOString(),
    createdAt: new Date(Date.now() - i * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  }));
};