import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { useCallback, useRef, useState } from 'react';
import { useClickOutside } from '@/hooks/useClickOutside';
import type { Project, Task } from '@/types';
import { cn } from '@/utils/cn';

interface TaskItemProps {
  task: Task;
  project?: Project;
  isActive: boolean;
  onSelect: () => void;
  onToggleComplete: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function TaskItem({ task, project, isActive, ...actions }: TaskItemProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);
  useClickOutside(menuRef, isMenuOpen, closeMenu);

  return (
    <li
      className={cn(
        'task-item',
        isActive && 'task-item-active',
        task.is_completed && 'task-item-done',
      )}
    >
      <div className="task-item-row">
        <button
          type="button"
          className="task-check"
          aria-label={task.is_completed ? `Reopen ${task.title}` : `Complete ${task.title}`}
          onClick={actions.onToggleComplete}
        >
          <CheckCircleIcon />
        </button>
        <button
          type="button"
          className="task-item-title"
          title={task.title}
          aria-pressed={isActive}
          disabled={task.is_completed}
          onClick={actions.onSelect}
        >
          <span>{task.title}</span>
          {project && (
            <span className="project-tag" style={{ backgroundColor: project.color }}>
              {project.name}
            </span>
          )}
        </button>
        <span className="task-item-count">
          {task.completed_pomodoros} / {task.est_pomodoros}
        </span>
        <div ref={menuRef} className="task-menu">
          <button
            type="button"
            className="task-menu-button"
            aria-label={`More for ${task.title}`}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <MoreVertIcon fontSize="small" />
          </button>
          {isMenuOpen && (
            <div className="task-menu-list">
              <button type="button" onClick={actions.onEdit}>
                Edit
              </button>
              <button type="button" className="danger" onClick={actions.onDelete}>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
      {task.note && <div className="task-item-note">{task.note}</div>}
    </li>
  );
}
