import React, { useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTaskStore } from '@/store/taskStore';
import { ViewSwitcher } from '@/components/ViewSwitcher';
import { FilterBar } from '@/components/FilterBar';
import { CollaborationBar } from '@/components/CollaborationBar';
import { KanbanBoard } from '@/components/KanbanBoard';
import { ListView } from '@/components/ListView';
import { TimelineView } from '@/components/TimelineView';

const Index: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    view, filterStatus, filterPriority, filterAssignee, filterDateFrom, filterDateTo,
    applyFiltersFromURL, activeUsers, tasks,
  } = useTaskStore();

  const initializedRef = useRef(false);
  const storeRef = useRef(useTaskStore.getState());

  // Sync URL → store on mount
  useEffect(() => {
    if (!initializedRef.current) {
      applyFiltersFromURL(searchParams);
      initializedRef.current = true;
    }
  }, []);

  // Sync store → URL
  useEffect(() => {
    if (!initializedRef.current) return;
    const params = new URLSearchParams();
    if (view !== 'kanban') params.set('view', view);
    if (filterStatus.length) params.set('status', filterStatus.join(','));
    if (filterPriority.length) params.set('priority', filterPriority.join(','));
    if (filterAssignee.length) params.set('assignee', filterAssignee.join(','));
    if (filterDateFrom) params.set('from', filterDateFrom);
    if (filterDateTo) params.set('to', filterDateTo);
    setSearchParams(params, { replace: true });
  }, [view, filterStatus, filterPriority, filterAssignee, filterDateFrom, filterDateTo, setSearchParams]);

  // Simulate collaboration - move users around random tasks
  useEffect(() => {
    const interval = setInterval(() => {
      useTaskStore.setState((state) => {
        const taskIds = state.tasks.map((t) => t.id);
        const newUsers = state.activeUsers.map((u) => {
          if (Math.random() < 0.3) {
            const randomTask = taskIds[Math.floor(Math.random() * Math.min(50, taskIds.length))];
            return { ...u, currentTaskId: randomTask };
          }
          return u;
        });
        return { activeUsers: newUsers };
      });
    }, 3000);

    // Initialize users on random tasks
    useTaskStore.setState((state) => {
      const taskIds = state.tasks.map((t) => t.id);
      return {
        activeUsers: state.activeUsers.map((u) => ({
          ...u,
          currentTaskId: taskIds[Math.floor(Math.random() * Math.min(30, taskIds.length))],
        })),
      };
    });

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold text-foreground tracking-tight">Project Tracker</h1>
          <ViewSwitcher />
        </div>
        <CollaborationBar activeUsers={activeUsers} />
      </header>

      {/* Filter bar */}
      <div className="px-6 py-3 border-b border-border/60 bg-card/50">
        <FilterBar />
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-hidden p-4">
        {view === 'kanban' && <KanbanBoard activeUsers={activeUsers} />}
        {view === 'list' && <ListView activeUsers={activeUsers} />}
        {view === 'timeline' && <TimelineView />}
      </main>
    </div>
  );
};

export default Index;
