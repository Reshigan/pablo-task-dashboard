# Architecture Decision Records

## ADR-001: Tech Stack Selection

**Status**: Accepted  
**Date**: 2025-01-09

### Context
We need to build a modern task management dashboard with specific requirements:
- React-based frontend with Tailwind CSS
- Client-side only implementation (no backend)
- localStorage persistence
- Dark theme and responsive design
- Production-ready deployment infrastructure

### Decision
We selected the following technology stack:

**Frontend**:
- React 18.2.0 for component-based UI development
- TypeScript 5.3.3 for type safety and developer experience
- Tailwind CSS 3.4.1 for utility-first styling and dark theme support
- Lucide React for consistent iconography

**Drag-and-Drop**:
- @dnd-kit/core for robust drag-and-drop functionality
- @dnd-kit/sortable for column reordering
- @dnd-kit/utilities for drag helpers

**Build and Testing**:
- Vite 5.0.8 for fast development and optimized builds
- Vitest for unit testing with React Testing Library
- ESLint and Prettier for code quality

**Hosting**:
- Vercel for zero-config deployment of static sites

### Consequences
- **Positive**: Fast development cycle, excellent developer experience, production-ready deployment
- **Negative**: Limited to client-side capabilities, no real-time collaboration features
- **Ongoing**: Need to monitor localStorage quota limits and implement data export features

---

## ADR-002: Database Choice

**Status**: Accepted  
**Date**: 2025-01-09

### Context
We need persistent storage for task data without a backend server. The application must work offline and handle data storage reliably.

### Decision
We implemented localStorage as the primary storage mechanism with the following characteristics:

**Storage Strategy**:
- localStorage for task persistence (5MB limit)
- JSON serialization for data structure
- Automatic save on every task operation
- Error handling for storage quota exceeded

**Data Structure**: