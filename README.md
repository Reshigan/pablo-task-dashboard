# Task Management Dashboard

A modern, responsive task management application built with React and Tailwind CSS. Features a Kanban board with drag-and-drop functionality, dark theme, and localStorage persistence for single-user task management.

## Features

- **Sidebar Navigation**: Persistent navigation with mobile-responsive sidebar
- **Kanban Board**: Drag-and-drop columns for To Do, In Progress, and Done
- **Task Cards**: Display title, description, priority, and due date
- **Task Modal**: Create and edit tasks with validation
- **Dark Theme**: Consistent dark theme with Tailwind CSS
- **Responsive Design**: Mobile-friendly layout with touch support
- **LocalStorage Persistence**: Automatic data saving to browser storage
- **Accessibility**: Keyboard navigation and screen reader support

## Tech Stack

- **Frontend**: React 18.2.0, TypeScript 5.3.3
- **Styling**: Tailwind CSS 3.4.1, Lucide React icons
- **Drag-and-Drop**: @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities
- **Utilities**: date-fns 3.0.0, clsx 2.0.0
- **Build Tool**: Vite 5.0.8
- **Testing**: Vitest, React Testing Library
- **Hosting**: Vercel (zero-config deployment)

## Prerequisites

- Node.js 20.x or higher
- npm 9.x or higher

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/task-management-dashboard.git
   cd task-management-dashboard
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables (optional):
   ```bash
   cp .env.example .env.local
   # Edit .env.local if needed
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:3000`

## Environment Variables

| Variable | Description | Example | Required? |
|----------|-------------|---------|-----------|
| VITE_API_URL | API endpoint (not used in client-side only implementation) | https://api.example.com | No |
| VITE_APP_NAME | Application name | Task Dashboard | No |
| VITE_ENABLE_DEBUG | Enable debug mode | true | No |

## Project Structure
