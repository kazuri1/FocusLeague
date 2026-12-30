import { formatDate, toDateString } from '@/helpers/dates';
import { progressPercent, sortForList } from '@/helpers/tasks';
import type { Project, Task } from '@/types';
import { cn } from '@/utils/cn';
import { StatusBadge } from './StatusBadge';

interface TasksTableProps {
  tasks: Task[];
  projects: Project[];
  onOpen: (task: Task) => void;
}

export function TasksTable({ tasks, projects, onOpen }: TasksTableProps) {
  if (tasks.length === 0) {
    return <div className="projects-empty">No tasks match these filters.</div>;
  }
  return (
    <div className="table-container">
      <table className="projects-table">
        <thead>
          <tr>
            <th>Project</th>
            <th>Task Title</th>
            <th>Scheduled</th>
            <th>Due</th>
            <th>Status</th>
            <th>Pomodoros</th>
            <th>Completion</th>
          </tr>
        </thead>
        <tbody>
          {sortForList(tasks).map((task) => {
            const project = projects.find((candidate) => candidate.id === task.project_id);
            const percent = progressPercent(task);
            return (
              // The title is a real button. A click anywhere else in the row is a shortcut to it.
              <tr key={task.id} onClick={() => onOpen(task)}>
                <td>
                  {project ? (
                    <span className="project-tag" style={{ backgroundColor: project.color }}>
                      {project.name}
                    </span>
                  ) : (
                    <span className="table-muted">No Project</span>
                  )}
                </td>
                <td>
                  <button
                    type="button"
                    className={cn('project-name', task.is_completed && 'project-name-done')}
                  >
                    {task.title}
                  </button>
                  <div className="project-date">
                    {formatDate(toDateString(new Date(task.created_at)))}
                  </div>
                </td>
                <td className="table-muted">{formatDate(task.scheduled_date)}</td>
                <td className="table-muted">{formatDate(task.due_date)}</td>
                <td>
                  <StatusBadge task={task} />
                </td>
                <td className="tasks-count">
                  {task.completed_pomodoros} / {task.est_pomodoros}
                </td>
                <td>
                  <div className="completion-cell">
                    <div className="progress-container">
                      <div
                        className={cn('progress-bar', task.is_completed ? 'green' : 'blue')}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="completion-pct">{percent}%</span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
