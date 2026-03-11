import { describe, it, expect } from 'vitest';
import { createTask, createTaskList } from '../factories/taskFactory';
import { Task, Priority, TaskStatus } from '../../types';

describe('Task Factory', () => {
  it('should create a task with default values', () => {
    const task = createTask();
    
    expect(task).toMatchObject({
      id: expect.any(String),
      title: expect.any(String),
      description: expect.any(String),
      priority: expect.any(String),
      status: expect.any(String),
      dueDate: expect.any(String),
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
    
    expect(task.priority).toBeOneOf(['low', 'medium',