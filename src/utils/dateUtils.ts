import { format, formatDistanceToNow, isPast, isToday, isTomorrow } from 'date-fns';

export function formatDueDate(dateString: string): string {
  const date = new Date(dateString);
  
  if (isToday(date)) {
    return 'Today';
  }
  
  if (isTomorrow(date)) {
    return 'Tomorrow';
  }
  
  return format(date, 'MMM d, yyyy');
}

export function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  return formatDistanceToNow(date, { addSuffix: true });
}

export function isOverdue(dateString: string): boolean {
  const date = new Date(dateString);
  return isPast(date) && !isToday(date);
}

export function getDueDateStatus(dateString: string): 'overdue' | 'today' | 'upcoming' | 'none' {
  if (!dateString) return 'none';
  
  const date = new Date(dateString);
  
  if (isPast(date) && !isToday(date)) {
    return 'overdue';
  }
  
  if (isToday(date)) {
    return 'today';
  }
  
  return 'upcoming';
}

export function formatDateForInput(dateString: string): string {
  const date = new Date(dateString);
  return format(date, 'yyyy-MM-dd');
}