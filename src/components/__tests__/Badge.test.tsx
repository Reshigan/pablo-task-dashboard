/**
 * Test Suite: Badge Component
 * Requirement Coverage: REQ-003
 * Author: Pablo AI Pipeline — QA Automation Architect
 * Date: 2025-01-09
 * Sprint: 1
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Badge from '../Badge';

describe('Badge', () => {
  describe('Rendering', () => {
    it('should render badge with text content', () => {
      render(<Badge text="High" />);
      expect(screen.getByText('High')).toBeInTheDocument();
    });

    it('should apply correct color for priority badges', () => {
      const { rerender } = render(<Badge text="High" type="priority" value="high" />);
      expect(screen.getByText('High')).toHaveClass('bg-red-500');
      
      rerender(<Badge text="Medium" type="priority" value="medium" />);
      expect(screen.getByText('Medium')).toHaveClass('bg-yellow-500');
      
      rerender(<Badge text="Low" type="priority" value="low" />);
      expect(screen.getByText('Low')).toHaveClass('bg-green-500');
    });

    it('should apply correct color for status badges', () => {
      const { rerender } = render(<Badge text="To Do" type="status" value="todo" />);
      expect(screen.getByText('To Do')).toHaveClass('bg-slate-500');
      
      rerender(<Badge text="In Progress" type="status" value="in-progress" />);
      expect(screen.getByText('In Progress')).toHaveClass('bg-blue-500');
      
      rerender(<Badge text="Done" type="status" value="done" />);
      expect(screen.getByText('Done')).toHaveClass('bg-green-500');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<Badge text="High" />);
      expect(screen.getByRole('status')).toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveAttribute('aria-label', 'High');
    });
  });
});