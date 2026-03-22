import React from 'react';
import { Task } from '@/types/task';
import { getInitials, formatDueDate, getPriorityColor, getUserColor } from '@/utils/taskUtils';

interface ActiveUser {
  id: string;
  name: string;
  color: string;
  currentTaskId: string | null;
}

interface TaskCardProps {
  task: Task;
  onPointerDown?: (e: React.PointerEvent) => void;
  activeUsers: ActiveUser[];
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onPointerDown, activeUsers }) => {
  const dueInfo = formatDueDate(task.dueDate);
  const initials = getInitials(task.assignee);
  const userColor = getUserColor(task.assignee);

  return (
    <div
      className="bg-card rounded-lg p-3.5 shadow-sm border border-border/60 cursor-grab active:cursor-grabbing select-none hover:shadow-md transition-shadow duration-150"
      onPointerDown={onPointerDown}
      style={{ touchAction: 'none' }}
    >
      {/* Top row: priority + users */}
      <div className="flex items-center justify-between mb-2">
        <span
          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-white ${getPriorityColor(
            task.priority
          )}`}
        >
          {task.priority}
        </span>

        {activeUsers.length > 0 && (
          <div className="flex -space-x-1.5">
            {activeUsers.slice(0, 2).map((u) => (
              <div
                key={u.id}
                className="w-5 h-5 rounded-full border-2 border-card flex items-center justify-center text-[8px] font-bold text-white animate-slide-avatar"
                style={{ backgroundColor: `hsl(${u.color})` }}
                title={`${u.name} is viewing`}
              >
                {getInitials(u.name)}
              </div>
            ))}
            {activeUsers.length > 2 && (
              <div className="w-5 h-5 rounded-full border-2 border-card bg-secondary flex items-center justify-center text-[8px] font-bold text-muted-foreground animate-slide-avatar">
                +{activeUsers.length - 2}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Title */}
      <p className="text-sm font-medium text-card-foreground leading-snug mb-3 line-clamp-2" style={{ overflowWrap: 'break-word' }}>
        {task.title}
      </p>

      {/* Bottom row: assignee + due date */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
            style={{ backgroundColor: `hsl(${userColor})` }}
          >
            {initials}
          </div>
          <span className="text-xs text-muted-foreground truncate max-w-[100px]">{task.assignee}</span>
        </div>

        <span
          className={`text-xs font-medium tabular-nums ${
            dueInfo.isOverdue ? 'text-destructive font-semibold' : dueInfo.label === 'Due Today' ? 'text-priority-medium font-semibold' : 'text-muted-foreground'
          }`}
        >
          {dueInfo.label}
        </span>
      </div>
    </div>
  );
};
