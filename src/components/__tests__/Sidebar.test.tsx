/**
 * Test Suite: Sidebar Navigation Component
 * Requirement Coverage: REQ-001
 * Author: Pablo AI Pipeline — QA Automation Architect
 * Date: 2025-01-09
 * Sprint: 1
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Sidebar from '../Sidebar';

describe('Sidebar', () => {
  describe('Rendering', () => {
    it('should render sidebar with navigation items', () => {
      render(<Sidebar />);
      
      expect(screen.getByRole('navigation')).toBeInTheDocument();
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
      expect(screen.getByText('My Tasks')).toBeInTheDocument();
      expect(screen.getByText('Calendar')).toBeInTheDocument();
      expect(screen.getByText('Settings')).toBeInTheDocument();
    });

    it('should highlight active navigation item', () => {
      render(<Sidebar activeItem="my-tasks" />);
      
      const activeItem = screen.getByText('My Tasks');
      expect(activeItem).toHaveClass('bg-indigo-600');
      expect(activeItem).toHaveClass('text-white');
    });

    it('should show user profile section', () => {
      render(<Sidebar />);
      
      expect(screen.getByText('User Profile')).toBeInTheDocument();
      expect(screen.getByAltText('User avatar')).toBeInTheDocument();
    });
  });

  describe('Mobile Responsiveness', () => {
    it('should show hamburger menu on mobile', () => {
      window.resizeTo(600, 800);
      render(<Sidebar />);
      
      expect(screen.getByRole('button', { name: /menu/i })).toBeInTheDocument();
    });

    it('should toggle sidebar on mobile when hamburger clicked', async () => {
      window.resizeTo(600, 800);
      render(<Sidebar />);
      
      const hamburger = screen.getByRole('button', { name: /menu/i });
      await userEvent.click(hamburger);
      
      expect(screen.getByRole('navigation')).toBeInTheDocument();
    });

    it('should close sidebar when clicking outside on mobile', async () => {
      window.resizeTo(600, 800);
      render(<Sidebar />);
      
      const hamburger = screen.getByRole('button', { name: /menu/i });
      await userEvent.click(hamburger);
      
      const sidebar = screen.getByRole('navigation');
      await userEvent.click(document.body);
      
      await waitFor(() => {
        expect(sidebar).not.toBeVisible();
      });
    });
  });

  describe('Interactions', () => {
    it('should call onNavigate when navigation item clicked', async () => {
      const onNavigate = vi.fn();
      render(<Sidebar onNavigate={onNavigate} />);
      
      const tasksLink = screen.getByText('My Tasks');
      await userEvent.click(tasksLink);
      
      expect(onNavigate).toHaveBeenCalledWith('my-tasks');
    });

    it('should open add task modal when add task button clicked', async () => {
      const onAddTask = vi.fn();
      render(<Sidebar onAddTask={onAddTask} />);
      
      const addTaskButton = screen.getByRole('button', { name: /add task/i });
      await userEvent.click(addTaskButton);
      
      expect(onAddTask).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<Sidebar />);
      
      const nav = screen.getByRole('navigation');
      expect(nav).toHaveAttribute('aria-label', 'Main navigation');
      
      const links = screen.getAllByRole('link');
      links.forEach(link => {
        expect(link).toHaveAttribute('aria-current');
      });
    });

    it('should be keyboard navigable', async () => {
      render(<Sidebar />);
      
      const hamburger = screen.getByRole('button', { name: /menu/i });
      await userEvent.tab();
      expect(hamburger).toHaveFocus();
      
      await userEvent.click(hamburger);
      const links = screen.getAllByRole('link');
      await userEvent.tab();
      expect(links[0]).toHaveFocus();
    });
  });
});