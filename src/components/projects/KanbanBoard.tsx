import { type DragEvent, useState } from 'react';
import { formatDate } from '@/helpers/dates';
import { getTaskStatus, patchForStatus } from '@/helpers/tasks';
import type { Project, Task, TaskPatch, TaskStatus } from '@/types';
import { cn } from '@/utils/cn';

const COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: 'todo', label: 'To Do' },
  { status: 'in-progress', label: 'In Progress' },
  { status: 'done', label: 'Done' },
];

interface KanbanBoardProps {
  tasks: Task[];
  projects: Project[];
  onOpen: (task: Task) => void;
  onMove: (id: string, patch: TaskPatch) => void;
}

export function KanbanBoard({ tasks, projects, onOpen, onMove }: KanbanBoardProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<TaskStatus | null>(null);

  const handleDrop = (event: DragEvent, status: TaskStatus) => {
    event.preventDefault();
    setOverColumn(null);
    setDraggingId(null);
    const task = tasks.find(({ id }) => id === event.dataTransfer.getData('taskId'));
    if (task && getTaskStatus(task) !== status) onMove(task.id, patchForStatus(task, status));
  };

  return (
    <div className="kanban-board">
      {COLUMNS.map(({ status, label }) => {
        const columnTasks = tasks.filter((task) => getTaskStatus(task) === status);
        return (
          <section
            key={status}
            aria-label={label}
            className={cn('kanban-column', overColumn === status && 'kanban-column-over')}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
              setOverColumn(status);
            }}
            onDragLeave={() => setOverColumn(null)}
            onDrop={(event) => handleDrop(event, status)}
          >
            <div className="kanban-column-header">
              <span>{label}</span>
              <span className="kanban-column-count">{columnTasks.length}</span>
            </div>
            <div className="kanban-tasks">
              {columnTasks.map((task) => {
                const project = projects.find((candidate) => candidate.id === task.project_id);
                return (
                  <button
                    type="button"
                    key={task.id}
                    className={cn(
                      'kanban-task-card',
                      status === 'done' && 'kanban-task-done',
                      draggingId === task.id && 'kanban-task-dragging',
                    )}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData('taskId', task.id);
                      event.dataTransfer.effectAllowed = 'move';
                      // After the browser has copied the card for the drag image
                      setTimeout(() => setDraggingId(task.id), 0);
                    }}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setOverColumn(null);
                    }}
                    onClick={() => onOpen(task)}
                  >
                    <span className="kanban-task-title">{task.title}</span>
                    {project && (
                      <span className="project-tag" style={{ backgroundColor: project.color }}>
                        {project.name}
                      </span>
                    )}
                    <span className="kanban-task-meta">
                      <span>
                        🍅 {task.completed_pomodoros}/{task.est_pomodoros}
                      </span>
                      {task.due_date && status !== 'done' && (
                        <span>📅 {formatDate(task.due_date)}</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
