import React, { useMemo, useRef } from 'react';
import { useTaskStore } from '@/store/taskStore';
import { Task, STATUS_LABELS } from '@/types/task';
import { getPriorityColor } from '@/utils/taskUtils';

export const TimelineView: React.FC = () => {
  const { getFilteredTasks } = useTaskStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const tasks = useMemo(() => getFilteredTasks(), [getFilteredTasks]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get the month range
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  const totalDays = monthEnd.getDate();

  const dayWidth = 40;
  const rowHeight = 36;
  const headerHeight = 48;
  const leftLabelWidth = 220;
  const totalWidth = leftLabelWidth + totalDays * dayWidth;

  const todayOffset = today.getDate() - 1;

  const getDayOffset = (dateStr: string): number => {
    const d = new Date(dateStr + 'T00:00:00');
    const diffMs = d.getTime() - monthStart.getTime();
    return Math.round(diffMs / (1000 * 60 * 60 * 24));
  };

  // Filter tasks relevant to this month
  const relevantTasks = useMemo(() => {
    return tasks.filter((t) => {
      const dueDay = getDayOffset(t.dueDate);
      const startDay = t.startDate ? getDayOffset(t.startDate) : dueDay;
      return startDay <= totalDays && dueDay >= 0;
    });
  }, [tasks, totalDays]);

  if (relevantTasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center mb-4">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="text-muted-foreground/50">
            <rect x="4" y="6" width="20" height="16" rx="2" stroke="currentColor" strokeWidth="2" />
            <path d="M4 11h20" stroke="currentColor" strokeWidth="2" />
            <path d="M9 4v4M19 4v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <p className="text-base font-semibold">No tasks in this period</p>
        <p className="text-sm mt-1">Adjust filters to see tasks on the timeline</p>
      </div>
    );
  }

  const monthName = today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="bg-card rounded-xl border border-border/60 overflow-hidden">
      <div className="px-4 py-3 border-b border-border">
        <h3 className="text-sm font-semibold text-foreground">{monthName}</h3>
      </div>

      <div ref={scrollRef} className="overflow-x-auto scrollbar-thin">
        <div style={{ width: totalWidth, minHeight: headerHeight + relevantTasks.length * rowHeight + 16 }}>
          {/* Day headers */}
          <div className="flex sticky top-0 bg-card z-10 border-b border-border" style={{ height: headerHeight }}>
            <div style={{ width: leftLabelWidth }} className="flex items-center px-4 text-xs font-semibold text-muted-foreground border-r border-border">
              Task
            </div>
            <div className="flex relative">
              {Array.from({ length: totalDays }, (_, i) => {
                const isToday = i === todayOffset;
                const isWeekend = new Date(monthStart.getFullYear(), monthStart.getMonth(), i + 1).getDay() % 6 === 0;
                return (
                  <div
                    key={i}
                    className={`flex items-center justify-center text-[10px] font-medium border-r border-border/30 ${
                      isToday ? 'bg-primary/10 text-primary font-bold' : isWeekend ? 'text-muted-foreground/50 bg-muted/30' : 'text-muted-foreground'
                    }`}
                    style={{ width: dayWidth, height: headerHeight }}
                  >
                    {i + 1}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Task rows */}
          {relevantTasks.map((task, idx) => {
            const dueDay = getDayOffset(task.dueDate);
            const startDay = task.startDate ? getDayOffset(task.startDate) : dueDay;

            const barStart = Math.max(0, startDay);
            const barEnd = Math.min(totalDays - 1, dueDay);
            const barWidth = Math.max(1, barEnd - barStart + 1) * dayWidth - 8;
            const barLeft = barStart * dayWidth + 4;

            const isMarker = !task.startDate;

            return (
              <div
                key={task.id}
                className="flex border-b border-border/20 hover:bg-muted/20 transition-colors"
                style={{ height: rowHeight }}
              >
                <div
                  style={{ width: leftLabelWidth }}
                  className="flex items-center px-4 border-r border-border/40 gap-2"
                >
                  <span className="text-xs font-medium text-foreground truncate">{task.title}</span>
                </div>
                <div className="relative flex-1" style={{ width: totalDays * dayWidth }}>
                  {/* Today line */}
                  {idx === 0 && (
                    <div
                      className="absolute top-0 w-0.5 bg-primary z-10"
                      style={{
                        left: todayOffset * dayWidth + dayWidth / 2,
                        height: relevantTasks.length * rowHeight,
                      }}
                    />
                  )}

                  {/* Task bar */}
                  <div
                    className={`absolute top-1/2 -translate-y-1/2 rounded ${
                      isMarker ? 'w-3 h-3 rounded-full' : 'h-5'
                    } ${getPriorityColor(task.priority)}`}
                    style={{
                      left: isMarker ? dueDay * dayWidth + dayWidth / 2 - 6 : barLeft,
                      width: isMarker ? 12 : barWidth,
                    }}
                    title={`${task.title}\n${STATUS_LABELS[task.status]} • ${task.priority}\n${task.startDate || task.dueDate} → ${task.dueDate}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
