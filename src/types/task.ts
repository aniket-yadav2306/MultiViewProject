export type Priority = 'critical' | 'high' | 'medium' | 'low';
export type Status = 'todo' | 'in-progress' | 'in-review' | 'done';

export interface Task {
  id: string;
  title: string;
  assignee: string;
  priority: Priority;
  status: Status;
  startDate: string | null; // ISO date string or null
  dueDate: string; // ISO date string
}

export interface User {
  id: string;
  name: string;
  color: string;
}

export type ViewMode = 'kanban' | 'list' | 'timeline';

export type SortField = 'title' | 'priority' | 'dueDate';
export type SortDirection = 'asc' | 'desc';

export const STATUS_LABELS: Record<Status, string> = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'in-review': 'In Review',
  'done': 'Done',
};

export const PRIORITY_ORDER: Record<Priority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export const STATUSES: Status[] = ['todo', 'in-progress', 'in-review', 'done'];
export const PRIORITIES: Priority[] = ['critical', 'high', 'medium', 'low'];
