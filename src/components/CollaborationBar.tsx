import React from 'react';
import { getInitials } from '@/utils/taskUtils';

interface ActiveUser {
  id: string;
  name: string;
  color: string;
  currentTaskId: string | null;
}

interface CollaborationBarProps {
  activeUsers: ActiveUser[];
}

export const CollaborationBar: React.FC<CollaborationBarProps> = ({ activeUsers }) => {
  const viewingUsers = activeUsers.filter((u) => u.currentTaskId !== null);
  const count = viewingUsers.length;

  if (count === 0) return null;

  return (
    <div className="flex items-center gap-2">
      <div className="flex -space-x-2">
        {viewingUsers.slice(0, 4).map((u) => (
          <div
            key={u.id}
            className="w-7 h-7 rounded-full border-2 border-background flex items-center justify-center text-[10px] font-bold text-white animate-slide-avatar"
            style={{ backgroundColor: `hsl(${u.color})` }}
            title={u.name}
          >
            {getInitials(u.name)}
          </div>
        ))}
        {count > 4 && (
          <div className="w-7 h-7 rounded-full border-2 border-background bg-secondary flex items-center justify-center text-[10px] font-bold text-muted-foreground">
            +{count - 4}
          </div>
        )}
      </div>
      <span className="text-xs text-muted-foreground">
        {count} {count === 1 ? 'person is' : 'people are'} viewing this board
      </span>
    </div>
  );
};
