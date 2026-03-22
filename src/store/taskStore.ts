import { create } from 'zustand';
import { Task, Status, Priority, SortField, SortDirection, ViewMode, PRIORITY_ORDER } from '@/types/task';
import { generateTasks, USERS } from '@/data/seedData';

interface ActiveUser {
  id: string;
  name: string;
  color: string;
  currentTaskId: string | null;
}

interface TaskStore {
  tasks: Task[];
  view: ViewMode;
  sortField: SortField;
  sortDirection: SortDirection;

  // Filters
  filterStatus: Status[];
  filterPriority: Priority[];
  filterAssignee: string[];
  filterDateFrom: string;
  filterDateTo: string;

  // Collaboration
  activeUsers: ActiveUser[];

  // Actions
  setView: (view: ViewMode) => void;
  setSort: (field: SortField) => void;
  updateTaskStatus: (taskId: string, status: Status) => void;
  setFilterStatus: (statuses: Status[]) => void;
  setFilterPriority: (priorities: Priority[]) => void;
  setFilterAssignee: (assignees: string[]) => void;
  setFilterDateFrom: (date: string) => void;
  setFilterDateTo: (date: string) => void;
  clearFilters: () => void;
  hasActiveFilters: () => boolean;
  applyFiltersFromURL: (params: URLSearchParams) => void;

  // Derived
  getFilteredTasks: () => Task[];
  getSortedTasks: () => Task[];
  getTasksByStatus: (status: Status) => Task[];
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: generateTasks(500),
  view: 'kanban',
  sortField: 'title',
  sortDirection: 'asc',

  filterStatus: [],
  filterPriority: [],
  filterAssignee: [],
  filterDateFrom: '',
  filterDateTo: '',

  activeUsers: USERS.slice(0, 3).map((u) => ({
    id: u.id,
    name: u.name,
    color: u.color,
    currentTaskId: null,
  })),

  setView: (view) => set({ view }),

  setSort: (field) => {
    const state = get();
    if (state.sortField === field) {
      set({ sortDirection: state.sortDirection === 'asc' ? 'desc' : 'asc' });
    } else {
      set({ sortField: field, sortDirection: 'asc' });
    }
  },

  updateTaskStatus: (taskId, status) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
    })),

  setFilterStatus: (statuses) => set({ filterStatus: statuses }),
  setFilterPriority: (priorities) => set({ filterPriority: priorities }),
  setFilterAssignee: (assignees) => set({ filterAssignee: assignees }),
  setFilterDateFrom: (date) => set({ filterDateFrom: date }),
  setFilterDateTo: (date) => set({ filterDateTo: date }),

  clearFilters: () =>
    set({
      filterStatus: [],
      filterPriority: [],
      filterAssignee: [],
      filterDateFrom: '',
      filterDateTo: '',
    }),

  hasActiveFilters: () => {
    const s = get();
    return (
      s.filterStatus.length > 0 ||
      s.filterPriority.length > 0 ||
      s.filterAssignee.length > 0 ||
      s.filterDateFrom !== '' ||
      s.filterDateTo !== ''
    );
  },

  applyFiltersFromURL: (params) => {
    const status = params.get('status');
    const priority = params.get('priority');
    const assignee = params.get('assignee');
    const from = params.get('from');
    const to = params.get('to');
    const view = params.get('view') as ViewMode | null;

    set({
      filterStatus: status ? (status.split(',') as Status[]) : [],
      filterPriority: priority ? (priority.split(',') as Priority[]) : [],
      filterAssignee: assignee ? assignee.split(',') : [],
      filterDateFrom: from || '',
      filterDateTo: to || '',
      view: view && ['kanban', 'list', 'timeline'].includes(view) ? view : get().view,
    });
  },

  getFilteredTasks: () => {
    const s = get();
    return s.tasks.filter((t) => {
      if (s.filterStatus.length > 0 && !s.filterStatus.includes(t.status)) return false;
      if (s.filterPriority.length > 0 && !s.filterPriority.includes(t.priority)) return false;
      if (s.filterAssignee.length > 0 && !s.filterAssignee.includes(t.assignee)) return false;
      if (s.filterDateFrom && t.dueDate < s.filterDateFrom) return false;
      if (s.filterDateTo && t.dueDate > s.filterDateTo) return false;
      return true;
    });
  },

  getSortedTasks: () => {
    const s = get();
    const filtered = s.getFilteredTasks();
    const dir = s.sortDirection === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      switch (s.sortField) {
        case 'title':
          return a.title.localeCompare(b.title) * dir;
        case 'priority':
          return (PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]) * dir;
        case 'dueDate':
          return (a.dueDate.localeCompare(b.dueDate)) * dir;
        default:
          return 0;
      }
    });
  },

  getTasksByStatus: (status) => {
    return get().getFilteredTasks().filter((t) => t.status === status);
  },
}));
