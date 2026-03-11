import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Helper to wait for async operations
export const waitForAsync = async (callback: () => void) => {
  await waitFor(callback, { timeout: 1000 });
};

// Helper to simulate drag and drop
export const simulateDragAndDrop = async (
  draggableId: string,
  droppableId: string,
  droppableIndex: number
) => {
  const draggable = screen.getByTestId(draggableId);
  const droppable = screen.getByTestId(droppableId);
  
  // Simulate drag start
  await userEvent.pointer({ target: draggable, keys: '[MouseLeft]' });
  
  // Simulate drag move
  await userEvent.pointer({ 
    target: droppable, 
    keys: '[MouseLeft]', 
    move: true,
  });
  
  // Simulate drop
  await userEvent.pointer({ 
    target: droppable, 
    keys: '[MouseLeft]', 
    move: true,
  });
  
  // Simulate drag end
  await userEvent.pointer({ target: document.body, keys: '[MouseLeft]' });
};

// Helper to create a mock event
export const createMockEvent = (type: string, data: any = {}) => {
  return {
    type,
    preventDefault: () => {},
    stopPropagation: () => {},
    ...data,
  };
};