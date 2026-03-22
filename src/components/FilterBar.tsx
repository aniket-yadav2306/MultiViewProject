import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useTaskStore } from '@/store/taskStore';
import { Status, Priority, STATUSES, PRIORITIES, STATUS_LABELS } from '@/types/task';
import { USERS } from '@/data/seedData';

export const FilterBar: React.FC = () => {
  const {
    filterStatus, filterPriority, filterAssignee, filterDateFrom, filterDateTo,
    setFilterStatus, setFilterPriority, setFilterAssignee, setFilterDateFrom, setFilterDateTo,
    clearFilters, hasActiveFilters,
  } = useTaskStore();

  const isActive = hasActiveFilters();

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <MultiSelect
        label="Status"
        options={STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }))}
        selected={filterStatus}
        onChange={(v) => setFilterStatus(v as Status[])}
      />
      <MultiSelect
        label="Priority"
        options={PRIORITIES.map((p) => ({ value: p, label: p.charAt(0).toUpperCase() + p.slice(1) }))}
        selected={filterPriority}
        onChange={(v) => setFilterPriority(v as Priority[])}
      />
      <MultiSelect
        label="Assignee"
        options={USERS.map((u) => ({ value: u.name, label: u.name }))}
        selected={filterAssignee}
        onChange={(v) => setFilterAssignee(v)}
      />

      <div className="flex items-center gap-1.5">
        <label className="text-xs text-muted-foreground">From</label>
        <input
          type="date"
          value={filterDateFrom}
          onChange={(e) => setFilterDateFrom(e.target.value)}
          className="text-xs bg-card border border-border rounded-md px-2 py-1.5 text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
        />
      </div>
      <div className="flex items-center gap-1.5">
        <label className="text-xs text-muted-foreground">To</label>
        <input
          type="date"
          value={filterDateTo}
          onChange={(e) => setFilterDateTo(e.target.value)}
          className="text-xs bg-card border border-border rounded-md px-2 py-1.5 text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
        />
      </div>

      {isActive && (
        <button
          onClick={clearFilters}
          className="text-xs font-medium text-destructive hover:text-destructive/80 transition-colors px-2 py-1.5 rounded-md hover:bg-destructive/10 active:scale-[0.97]"
        >
          Clear all
        </button>
      )}
    </div>
  );
};

interface MultiSelectProps {
  label: string;
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (values: string[]) => void;
}

const MultiSelect: React.FC<MultiSelectProps> = ({ label, options, selected, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = useCallback(
    (val: string) => {
      if (selected.includes(val)) {
        onChange(selected.filter((v) => v !== val));
      } else {
        onChange([...selected, val]);
      }
    },
    [selected, onChange]
  );

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors active:scale-[0.97] ${
          selected.length > 0
            ? 'bg-primary/10 border-primary/30 text-primary'
            : 'bg-card border-border text-muted-foreground hover:text-foreground hover:border-foreground/20'
        }`}
      >
        {label}
        {selected.length > 0 && (
          <span className="bg-primary text-primary-foreground text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
            {selected.length}
          </span>
        )}
        <svg width="10" height="10" viewBox="0 0 10 10" className="ml-0.5">
          <path d="M2.5 3.5L5 6L7.5 3.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-50 py-1 min-w-[160px] max-h-[240px] overflow-y-auto animate-fade-in">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => toggle(opt.value)}
              className="flex items-center gap-2 w-full px-3 py-1.5 text-xs hover:bg-muted transition-colors text-left"
            >
              <div
                className={`w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                  selected.includes(opt.value) ? 'bg-primary border-primary' : 'border-border'
                }`}
              >
                {selected.includes(opt.value) && (
                  <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                    <path d="M1.5 4L3 5.5L6.5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              <span className={selected.includes(opt.value) ? 'font-medium text-foreground' : 'text-muted-foreground'}>
                {opt.label}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
