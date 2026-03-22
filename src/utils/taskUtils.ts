import { Priority, Status } from '@/types/task';

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function formatDueDate(dueDate: string): { label: string; isOverdue: boolean; daysOverdue: number } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate + 'T00:00:00');
  const diffMs = due.getTime() - today.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return { label: 'Due Today', isOverdue: false, daysOverdue: 0 };
  }

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    if (overdueDays > 7) {
      return { label: `${overdueDays}d overdue`, isOverdue: true, daysOverdue: overdueDays };
    }
    return {
      label: due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      isOverdue: true,
      daysOverdue: overdueDays,
    };
  }

  return {
    label: due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    isOverdue: false,
    daysOverdue: 0,
  };
}

export function getPriorityColor(priority: Priority): string {
  const map: Record<Priority, string> = {
    critical: 'bg-priority-critical',
    high: 'bg-priority-high',
    medium: 'bg-priority-medium',
    low: 'bg-priority-low',
  };
  return map[priority];
}

export function getStatusColor(status: Status): string {
  const map: Record<Status, string> = {
    todo: 'bg-status-todo',
    'in-progress': 'bg-status-in-progress',
    'in-review': 'bg-status-in-review',
    done: 'bg-status-done',
  };
  return map[status];
}

export function getUserColor(name: string): string {
  const colors = [
    '174 62% 43%',
    '340 65% 47%',
    '25 80% 50%',
    '262 52% 47%',
    '200 60% 40%',
    '142 50% 38%',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}
