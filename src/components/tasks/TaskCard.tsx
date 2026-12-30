import type { Task } from '@/types';

export function TaskCard({ task, onClick }: { task: Task; onClick: () => void }) {
  return (
    <button type="button" className="task-card" onClick={onClick}>
      <span className="task-card-header">
        <span className="task-card-title">{task.title}</span>
        {task.is_completed && <span className="task-card-done-badge">Done</span>}
      </span>
      {task.note && <span className="task-card-note">{task.note}</span>}
      <span className="task-card-footer">
        <span className="task-card-progress-label">Progress:</span>
        <span className="task-card-progress-value">
          {task.completed_pomodoros} / {task.est_pomodoros} 🍅
        </span>
      </span>
    </button>
  );
}
