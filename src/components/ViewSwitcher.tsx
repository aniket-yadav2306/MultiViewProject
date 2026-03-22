import React from 'react';
import { ViewMode } from '@/types/task';
import { useTaskStore } from '@/store/taskStore';

export const ViewSwitcher: React.FC = () => {
  const { view, setView } = useTaskStore();

  const views: { id: ViewMode; label: string; icon: React.ReactNode }[] = [
    {
      id: 'kanban',
      label: 'Board',
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="1" y="2" width="4" height="12" rx="1" stroke="currentColor" strokeWidth="1.5" />
          <rect x="6" y="2" width="4" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
          <rect x="11" y="2" width="4" height="10" rx="1" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      ),
    },
    {
      id: 'list',
      label: 'List',
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M2 4h12M2 8h12M2 12h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      id: 'timeline',
      label: 'Timeline',
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="3" y="3" width="6" height="2.5" rx="1" stroke="currentColor" strokeWidth="1.3" />
          <rect x="5" y="7" width="8" height="2.5" rx="1" stroke="currentColor" strokeWidth="1.3" />
          <rect x="2" y="11" width="5" height="2.5" rx="1" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      ),
    },
  ];

  return (
    <div className="flex items-center bg-muted rounded-lg p-0.5">
      {views.map((v) => (
        <button
          key={v.id}
          onClick={() => setView(v.id)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all active:scale-[0.97] ${
            view === v.id
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {v.icon}
          {v.label}
        </button>
      ))}
    </div>
  );
};
