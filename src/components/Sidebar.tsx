import React, { useMemo } from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Calendar, 
  Settings, 
  Plus, 
  X,
  Menu
} from 'lucide-react';
import { Task, TaskStatus } from '../types';
import clsx from 'clsx';

interface SidebarProps {
  tasks: Task[];
  isOpen: boolean;
  onToggle: () => void;
  onAddTask: () => void;
  activeView: string;
  onViewChange: (view: string) => void;
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  tasks,
  isOpen,
  onToggle,
  onAddTask,
  activeView,
  onViewChange,
}) => {
  // Memoize task counts to prevent recalculation on every render
  const taskCounts = useMemo(() => {
    const counts: Record<TaskStatus, number> = {
      'todo': 0,
      'in-progress': 0,
      'done': 0,
    };
    
    tasks.forEach(task => {
      counts[task.status]++;
    });
    
    return counts;
  }, [tasks]);

  const totalTasks = tasks.length;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      {/* Mobile menu button */}
      <button
        onClick={onToggle}
        className="fixed top-4 left-4 z-50 lg:hidden p-2 rounded-lg bg-slate-800 text-white hover:bg-slate-700 transition-colors"
        aria-label={isOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={isOpen}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed top-0 left-0 h-full bg-slate-800 z-50 transition-sidebar',
          'w-64 flex flex-col',
          'lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <CheckSquare className="text-indigo-500" size={28} />
            TaskFlow
          </h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4" aria-label="Primary">
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => onViewChange(item.id)}
                  className={clsx(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors',
                    activeView === item.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                  )}
                  aria-current={activeView === item.id ? 'page' : undefined}
                >
                  <item.icon size={20} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Task summary */}
        <div className="p-4 border-t border-slate-700">
          <div className="bg-slate-700/50 rounded-lg p-4">
            <h2 className="text-sm font-medium text-slate-400 mb-2">Task Summary</h2>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-300">To Do</span>
                <span className="text-white font-medium">{taskCounts['todo']}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-300">In Progress</span>
                <span className="text-white font-medium">{taskCounts['in-progress']}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-300">Done</span>
                <span className="text-white font-medium">{taskCounts['done']}</span>
              </div>
              <div className="pt-2 border-t border-slate-600 flex justify-between text-sm">
                <span className="text-slate-300">Total</span>
                <span className="text-indigo-400 font-medium">{totalTasks}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Add task button */}
        <div className="p-4 border-t border-slate-700">
          <button
            onClick={onAddTask}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-800"
            aria-label="Create new task"
          >
            <Plus size={20} aria-hidden="true" />
            <span>Add Task</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;