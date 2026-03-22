import React, { useState, useRef, useCallback } from 'react';
import { Task, Status, STATUS_LABELS, STATUSES } from '@/types/task';
import { useTaskStore } from '@/store/taskStore';
import { TaskCard } from './TaskCard';

interface ActiveUser {
  id: string;
  name: string;
  color: string;
  currentTaskId: string | null;
}

export const KanbanBoard: React.FC<{ activeUsers: ActiveUser[] }> = ({ activeUsers }) => {
  const { getFilteredTasks, updateTaskStatus } = useTaskStore();
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<Status | null>(null);
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragCardRect, setDragCardRect] = useState<{ width: number; height: number } | null>(null);
  const [originalColumn, setOriginalColumn] = useState<Status | null>(null);
  const [snapBack, setSnapBack] = useState<{ x: number; y: number } | null>(null);
  const cardRefMap = useRef<Map<string, HTMLDivElement>>(new Map());

  const filteredTasks = getFilteredTasks();

  const getTasksForColumn = useCallback(
    (status: Status) => filteredTasks.filter((t) => t.status === status),
    [filteredTasks]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent, task: Task) => {
      e.preventDefault();
      const el = cardRefMap.current.get(task.id);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setDragOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      setDragPosition({ x: e.clientX, y: e.clientY });
      setDragCardRect({ width: rect.width, height: rect.height });
      setDraggedTask(task);
      setOriginalColumn(task.status);
      setIsDragging(true);
      setSnapBack(null);
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    },
    []
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return;
      setDragPosition({ x: e.clientX, y: e.clientY });

      // Detect which column we're over
      const elements = document.elementsFromPoint(e.clientX, e.clientY);
      let foundColumn: Status | null = null;
      for (const el of elements) {
        const col = (el as HTMLElement).dataset?.column as Status | undefined;
        if (col && STATUSES.includes(col)) {
          foundColumn = col;
          break;
        }
      }
      setDragOverColumn(foundColumn);
    },
    [isDragging]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging || !draggedTask) return;
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);

      if (dragOverColumn && dragOverColumn !== draggedTask.status) {
        updateTaskStatus(draggedTask.id, dragOverColumn);
      } else if (!dragOverColumn && originalColumn) {
        // Snap back - animate to original position
        const el = cardRefMap.current.get(draggedTask.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          setSnapBack({ x: rect.left + dragOffset.x, y: rect.top + dragOffset.y });
          setTimeout(() => {
            setSnapBack(null);
            setDraggedTask(null);
            setIsDragging(false);
          }, 300);
          setDragOverColumn(null);
          return;
        }
      }

      setDraggedTask(null);
      setIsDragging(false);
      setDragOverColumn(null);
      setOriginalColumn(null);
    },
    [isDragging, draggedTask, dragOverColumn, originalColumn, updateTaskStatus, dragOffset]
  );

  return (
    <div
      className="flex gap-4 h-full overflow-x-auto px-1 pb-4"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{ touchAction: 'none' }}
    >
      {STATUSES.map((status) => {
        const columnTasks = getTasksForColumn(status);
        const isDropTarget = dragOverColumn === status && draggedTask?.status !== status;

        return (
          <div
            key={status}
            data-column={status}
            className={`flex-1 min-w-[280px] max-w-[340px] flex flex-col rounded-xl transition-colors duration-200 ${
              isDropTarget ? 'bg-[hsl(var(--kanban-drop-zone))]' : 'bg-muted/50'
            }`}
          >
            {/* Column header */}
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${getStatusDotClass(status)}`} />
                <h3 className="text-sm font-semibold text-foreground">{STATUS_LABELS[status]}</h3>
              </div>
              <span className="text-xs font-medium text-muted-foreground bg-secondary rounded-full px-2 py-0.5 tabular-nums">
                {columnTasks.length}
              </span>
            </div>

            {/* Cards container */}
            <div
              data-column={status}
              className="flex-1 overflow-y-auto px-3 pb-3 space-y-2 scrollbar-thin"
            >
              {columnTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center mb-3">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 20 20"
                      fill="none"
                      className="text-muted-foreground/60"
                    >
                      <rect x="3" y="5" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M7 9h6M7 12h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </div>
                  <p className="text-sm font-medium">No tasks</p>
                  <p className="text-xs mt-1">Drop tasks here or adjust filters</p>
                </div>
              ) : (
                columnTasks.map((task) => {
                  const isBeingDragged = draggedTask?.id === task.id;
                  const usersOnTask = activeUsers.filter((u) => u.currentTaskId === task.id);

                  return (
                    <div key={task.id}>
                      {/* Placeholder when dragging */}
                      {isBeingDragged && (
                        <div
                          className="rounded-lg border-2 border-dashed border-border bg-[hsl(var(--kanban-placeholder))]"
                          style={{ height: dragCardRect?.height ?? 100 }}
                        />
                      )}

                      {/* Actual card */}
                      <div
                        ref={(el) => {
                          if (el) cardRefMap.current.set(task.id, el);
                        }}
                        className={isBeingDragged ? 'invisible h-0 overflow-hidden' : ''}
                      >
                        <TaskCard
                          task={task}
                          onPointerDown={(e) => handlePointerDown(e, task)}
                          activeUsers={usersOnTask}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}

      {/* Floating drag ghost */}
      {isDragging && draggedTask && (
        <div
          className="fixed pointer-events-none z-50 transition-all"
          style={{
            left: (snapBack?.x ?? dragPosition.x) - dragOffset.x,
            top: (snapBack?.y ?? dragPosition.y) - dragOffset.y,
            width: dragCardRect?.width,
            opacity: snapBack ? 0 : 0.85,
            transform: `rotate(2deg)`,
            transition: snapBack ? 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
            filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.18))',
          }}
        >
          <TaskCard task={draggedTask} activeUsers={[]} />
        </div>
      )}
    </div>
  );
};

function getStatusDotClass(status: Status): string {
  const map: Record<Status, string> = {
    todo: 'bg-status-todo',
    'in-progress': 'bg-status-in-progress',
    'in-review': 'bg-status-in-review',
    done: 'bg-status-done',
  };
  return map[status];
}
