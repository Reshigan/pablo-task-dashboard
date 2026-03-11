import { faker } from '@faker-js/faker';
import { Task, Priority, TaskStatus } from '../../types';

export const createTask = (overrides: Partial<Task> = {}): Task => {
  const priorities: Priority[] = ['low', 'medium', 'high'];
  const statuses: TaskStatus[] = ['todo', 'in-progress', 'done'];

  return {
    id: faker.string.uuid(),
    title: faker.lorem.sentence(4),
    description: faker.lorem.paragraph(2),
    priority: faker.helpers.arrayElement(priorities),
    status: faker.helpers.arrayElement(statuses),
    dueDate: faker.date.future().toISOString(),
    createdAt: faker.date.past().toISOString(),
    updatedAt: faker.date.recent().toISOString(),
    ...overrides,
  };
};

export const createTaskList = (count: number = 5): Task[] => {
  return Array.from({ length: count }, () => createTask());
};

export const createTasksByStatus = (): Record<TaskStatus, Task[]> => {
  return {
    'todo': [
      createTask({ id: 'todo-1', status: 'todo', priority: 'high' }),
      createTask({ id: 'todo-2', status: 'todo', priority: 'medium' }),
    ],
    'in-progress': [
      createTask({ id: 'progress-1', status: 'in-progress', priority: 'high' }),
    ],
    'done': [
      createTask({ id: 'done-1', status: 'done', priority: 'low' }),
    ],
  };
};