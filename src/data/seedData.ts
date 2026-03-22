import { Task, Priority, Status, User } from '@/types/task';

export const USERS: User[] = [
  { id: 'u1', name: 'Arjun Mehta', color: '174 62% 43%' },
  { id: 'u2', name: 'Sara Chen', color: '340 65% 47%' },
  { id: 'u3', name: 'Leo Bakker', color: '25 80% 50%' },
  { id: 'u4', name: 'Priya Nair', color: '262 52% 47%' },
  { id: 'u5', name: 'Tom Rivera', color: '200 60% 40%' },
  { id: 'u6', name: 'Kim Yoon', color: '142 50% 38%' },
];

const TASK_PREFIXES = [
  'Implement', 'Fix', 'Refactor', 'Design', 'Test', 'Review', 'Update',
  'Optimize', 'Add', 'Remove', 'Debug', 'Document', 'Deploy', 'Configure',
  'Migrate', 'Integrate', 'Build', 'Create', 'Validate', 'Monitor',
];

const TASK_SUBJECTS = [
  'user authentication flow', 'dashboard layout', 'API rate limiting',
  'search functionality', 'notification system', 'payment gateway',
  'file upload handler', 'caching layer', 'error boundary', 'loading states',
  'form validation', 'data export feature', 'role-based access', 'email templates',
  'database indexing', 'CI/CD pipeline', 'unit test coverage', 'accessibility audit',
  'performance metrics', 'responsive navigation', 'dark mode toggle',
  'webhook integration', 'session management', 'logging middleware',
  'image compression', 'pagination component', 'tooltip system',
  'date picker widget', 'modal transitions', 'breadcrumb navigation',
  'sidebar collapse', 'table sorting', 'chart rendering', 'SSR hydration',
  'WebSocket reconnection', 'input debouncing', 'lazy loading routes',
  'keyboard shortcuts', 'drag reorder logic', 'infinite scroll',
  'batch API requests', 'retry mechanism', 'feature flag system',
  'A/B test framework', 'analytics tracking', 'i18n string extraction',
  'PDF report generation', 'CSV import parser', 'user onboarding flow',
  'settings persistence', 'changelog display',
];

const priorities: Priority[] = ['critical', 'high', 'medium', 'low'];
const statuses: Status[] = ['todo', 'in-progress', 'in-review', 'done'];

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateTasks(count: number = 500): Task[] {
  const rand = seededRandom(42);
  const tasks: Task[] = [];
  const today = new Date();

  for (let i = 0; i < count; i++) {
    const prefix = TASK_PREFIXES[Math.floor(rand() * TASK_PREFIXES.length)];
    const subject = TASK_SUBJECTS[Math.floor(rand() * TASK_SUBJECTS.length)];
    const assignee = USERS[Math.floor(rand() * USERS.length)].name;
    const priority = priorities[Math.floor(rand() * priorities.length)];
    const status = statuses[Math.floor(rand() * statuses.length)];

    // Due date: between 20 days ago and 30 days from now
    const dueDayOffset = Math.floor(rand() * 50) - 20;
    const dueDate = new Date(today);
    dueDate.setDate(dueDate.getDate() + dueDayOffset);

    // Start date: 1-14 days before due date, or null (~15% chance)
    let startDate: string | null = null;
    if (rand() > 0.15) {
      const startOffset = Math.floor(rand() * 14) + 1;
      const sd = new Date(dueDate);
      sd.setDate(sd.getDate() - startOffset);
      startDate = sd.toISOString().split('T')[0];
    }

    tasks.push({
      id: `task-${i + 1}`,
      title: `${prefix} ${subject}`,
      assignee,
      priority,
      status,
      startDate,
      dueDate: dueDate.toISOString().split('T')[0],
    });
  }

  return tasks;
}
