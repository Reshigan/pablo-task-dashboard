import { describe, it, expect } from 'vitest';
import { Task, Priority, TaskStatus } from '../../types';

describe('Types', () => {
  it('should have correct task structure', () => {
    const task: Task = {
      id: 'task-001',
      title: 'Test Task',
      description: 'Test Description',
      priority: 'high',
      status: 'todo',
      dueDate: '2025-01-15T00:00:00.000Z',
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z',
    };
    
    expect(task.id).toBe('task-001');
    expect(task.title).toBe('Test Task');
    expect(task.priority).toBe('high');
    expect(task.status).toBe('todo');
  });

  it('should have valid priority values', () => {
    const priorities: Priority[] = ['low', 'medium', 'high'];
    
    expect(priorities).toEqual(['low', 'medium', 'high']);
  });

  it('should have valid status values', () => {
    const statuses: TaskStatus[] = ['todo', 'in-progress', 'done'];
    
    expect(statuses).toEqual(['todo', 'in-progress', 'done']);
  });
});