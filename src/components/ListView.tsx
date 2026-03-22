import React, { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { Task, SortField, SortDirection, Status, STATUS_LABELS, STATUSES } from '@/types/task';
import { useTaskStore } from '@/store/taskStore';
import { getInitials, formatDueDate, getPriorityColor, getUserColor } from '@/utils/taskUtils';

const ROW_HEIGHT = 52;
const BUFFER = 5;

interface ActiveUser {
  id: string;
  name: string;
  color: string;
  currentTaskId: string | null;
}

export const ListView: React.FC<{ activeUsers: ActiveUser[] }> = ({ activeUsers }) => {
  const { getSortedTasks, sortField, sortDirection, setSort, updateTaskStatus } = useTaskStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(600);

  const tasks = useMemo(() => getSortedTasks(), [getSortedTasks]);
  const totalHeight = tasks.length * ROW_HEIGHT;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerHeight(entry.contentRect.height);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const startIdx = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER);
  const visibleCount = Math.ceil(containerHeight / ROW_HEIGHT) + BUFFER * 2;
  const endIdx = Math.min(tasks.length, startIdx + visibleCount);
  const visibleTasks = tasks.slice(startIdx, endIdx);
  const offsetY = startIdx * ROW_HEIGHT;

  const sortIcon = (field: SortField) => {
    if (sortField !== field) return <span className="text-muted-foreground/40 ml-1">↕</span>;
    return (
      <span className="text-primary ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
    );
  };

  // Empty state
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center mb-4">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="text-muted-foreground/50">
            <path d="M8 7h12M8 14h8M8 21h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <p className="text-base font-semibold">No tasks match your filters</p>
        <p className="text-sm mt-1 mb-4">Try adjusting or clearing your filters</p>
        <button
          onClick={() => useTaskStore.getState().clearFilters()}
          className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity active:scale-[0.97]"
        >
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-card rounded-xl border border-border/60 overflow-hidden">
      {/* Header */}
      <div className="flex items-center bg-muted/50 border-b border-border px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider" style={{ height: ROW_HEIGHT }}>
        <button
          className={`flex items-center flex-1 min-w-[200px] hover:text-foreground transition-colors ${sortField === 'title' ? 'text-foreground' : ''}`}
          onClick={() => setSort('title')}
        >
          Task {sortIcon('title')}
        </button>
        <span className="w-[100px]">Assignee</span>
        <button
          className={`flex items-center w-[90px] hover:text-foreground transition-colors ${sortField === 'priority' ? 'text-foreground' : ''}`}
          onClick={() => setSort('priority')}
        >
          Priority {sortIcon('priority')}
        </button>
        <span className="w-[120px]">Status</span>
        <button
          className={`flex items-center w-[110px] hover:text-foreground transition-colors ${sortField === 'dueDate' ? 'text-foreground' : ''}`}
          onClick={() => setSort('dueDate')}
        >
          Due Date {sortIcon('dueDate')}
        </button>
      </div>

      {/* Virtual scroll container */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto scrollbar-thin"
        onScroll={handleScroll}
      >
        <div style={{ height: totalHeight, position: 'relative' }}>
          <div style={{ transform: `translateY(${offsetY}px)` }}>
            {visibleTasks.map((task) => (
              <ListRow key={task.id} task={task} updateStatus={updateTaskStatus} activeUsers={activeUsers} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const ListRow: React.FC<{
  task: Task;
  updateStatus: (id: string, s: Status) => void;
  activeUsers: ActiveUser[];
}> = React.memo(({ task, updateStatus, activeUsers }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dueInfo = formatDueDate(task.dueDate);
  const initials = getInitials(task.assignee);
  const userColor = getUserColor(task.assignee);
  const usersOnTask = activeUsers.filter((u) => u.currentTaskId === task.id);

  return (
    <div
      className="flex items-center px-4 border-b border-border/40 hover:bg-muted/30 transition-colors"
      style={{ height: ROW_HEIGHT }}
    >
      <div className="flex items-center flex-1 min-w-[200px] gap-2">
        <span className="text-sm font-medium text-foreground truncate">{task.title}</span>
        {usersOnTask.length > 0 && (
          <div className="flex -space-x-1">
            {usersOnTask.slice(0, 2).map((u) => (
              <div
                key={u.id}
                className="w-4 h-4 rounded-full border border-card flex items-center justify-center text-[7px] font-bold text-white animate-slide-avatar"
                style={{ backgroundColor: `hsl(${u.color})` }}
                title={`${u.name} is viewing`}
              >
                {getInitials(u.name)}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="w-[100px] flex items-center gap-1.5">
        <div
          className="w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold text-white flex-shrink-0"
          style={{ backgroundColor: `hsl(${userColor})` }}
        >
          {initials}
        </div>
        <span className="text-xs text-muted-foreground truncate">{task.assignee.split(' ')[0]}</span>
      </div>

      <div className="w-[90px]">
        <span
          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-white ${getPriorityColor(task.priority)}`}
        >
          {task.priority}
        </span>
      </div>

      <div className="w-[120px] relative">
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="text-xs font-medium px-2.5 py-1 rounded-md border border-border bg-card hover:bg-muted transition-colors flex items-center gap-1"
        >
          <div className={`w-1.5 h-1.5 rounded-full ${getStatusDot(task.status)}`} />
          {STATUS_LABELS[task.status]}
          <svg width="10" height="10" viewBox="0 0 10 10" className="text-muted-foreground ml-auto">
            <path d="M2.5 3.5L5 6L7.5 3.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        </button>
        {dropdownOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
            <div className="absolute top-full left-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-50 py-1 min-w-[140px] animate-fade-in">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    updateStatus(task.id, s);
                    setDropdownOpen(false);
                  }}
                  className={`flex items-center gap-2 w-full px-3 py-1.5 text-xs hover:bg-muted transition-colors ${
                    task.status === s ? 'font-semibold text-foreground' : 'text-muted-foreground'
                  }`}
                >
                  <div className={`w-1.5 h-1.5 rounded-full ${getStatusDot(s)}`} />
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <span
        className={`w-[110px] text-xs tabular-nums ${
          dueInfo.isOverdue ? 'text-destructive font-semibold' : dueInfo.label === 'Due Today' ? 'text-priority-medium font-semibold' : 'text-muted-foreground'
        }`}
      >
        {dueInfo.label}
      </span>
    </div>
  );
});

ListRow.displayName = 'ListRow';

function getStatusDot(status: Status): string {
  const map: Record<Status, string> = {
    todo: 'bg-status-todo',
    'in-progress': 'bg-status-in-progress',
    'in-review': 'bg-status-in-review',
    done: 'bg-status-done',
  };
  return map[status];
}
