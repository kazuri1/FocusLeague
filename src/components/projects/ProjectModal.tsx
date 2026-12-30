import { X } from 'lucide-react';
import { type ComponentProps, useState } from 'react';
import { TaskCard } from '@/components/tasks/TaskCard';
import { TaskForm } from '@/components/tasks/TaskForm';
import { Modal } from '@/components/ui/Modal';
import { formatDate } from '@/helpers/dates';
import type { useTasks } from '@/hooks/useTasks';
import type { Project, Task } from '@/types';
import { confirmAction } from '@/utils/confirm';
import { StatusBadge } from './StatusBadge';

interface ProjectModalProps {
  /** Undefined for a task that has no project */
  project?: Project;
  /** The task to show on top */
  task?: Task;
  taskActions: Omit<ReturnType<typeof useTasks>, 'query'>;
  onOpenTask: (task: Task) => void;
  onDeleted: () => void;
  onClose: () => void;
}

export function ProjectModal(props: ProjectModalProps) {
  const { project, task, taskActions, onOpenTask, onDeleted, onClose } = props;
  const [isAdding, setIsAdding] = useState(false);
  const projectTasks = project
    ? taskActions.tasks.filter((candidate) => candidate.project_id === project.id)
    : [];
  const title = project?.name ?? 'No Project';

  return (
    <Modal label={title} className="project-modal-content" onClose={onClose}>
      <button type="button" className="project-modal-close" aria-label="Close" onClick={onClose}>
        <X size={20} />
      </button>
      <div className="projects-detail-header">
        <h1 className="projects-detail-title">{title}</h1>
        {project?.description && <p className="projects-detail-desc">{project.description}</p>}
      </div>

      {task && (
        <TaskDetails
          key={task.id}
          task={task}
          onSave={(input) => taskActions.updateTask(task.id, input)}
          onDelete={() =>
            confirmAction(`Delete "${task.title}"?`, 'Delete', async () => {
              if (await taskActions.deleteTask(task.id)) onDeleted();
            })
          }
        />
      )}

      {project && (
        <>
          <div className="tasks-header">
            <h2>Project Tasks</h2>
            {!isAdding && (
              <button type="button" className="btn-primary" onClick={() => setIsAdding(true)}>
                + New Task
              </button>
            )}
          </div>
          {isAdding && (
            <TaskForm
              projectId={project.id}
              onSave={async (input) => (await taskActions.createTask(input)) !== undefined}
              onClose={() => setIsAdding(false)}
            />
          )}
          {projectTasks.length === 0 && !isAdding && (
            <div className="tasks-empty">No tasks in this project yet. Add one to get started.</div>
          )}
          <div className="tasks-grid">
            {projectTasks.map((candidate) => (
              <TaskCard key={candidate.id} task={candidate} onClick={() => onOpenTask(candidate)} />
            ))}
          </div>
        </>
      )}
    </Modal>
  );
}

interface TaskDetailsProps {
  task: Task;
  onSave: ComponentProps<typeof TaskForm>['onSave'];
  onDelete: () => void;
}

function TaskDetails({ task, onSave, onDelete }: TaskDetailsProps) {
  const [isEditing, setIsEditing] = useState(false);
  if (isEditing) {
    return <TaskForm task={task} onSave={onSave} onClose={() => setIsEditing(false)} />;
  }
  return (
    <section className="task-details">
      <div className="task-details-header">
        <h2>{task.title}</h2>
        <button type="button" onClick={() => setIsEditing(true)}>
          Edit
        </button>
        <button type="button" className="danger" onClick={onDelete}>
          Delete
        </button>
      </div>
      <dl>
        <dt>Status:</dt>
        <dd>
          <StatusBadge task={task} />
        </dd>
        <dt>Progress:</dt>
        <dd>
          🍅 {task.completed_pomodoros} / {task.est_pomodoros} Pomodoros
        </dd>
        <dt>Scheduled:</dt>
        <dd>{formatDate(task.scheduled_date, 'None')}</dd>
        <dt>Due:</dt>
        <dd>{formatDate(task.due_date, 'None')}</dd>
        {task.note && (
          <>
            <dt>Notes:</dt>
            <dd className="task-details-note">{task.note}</dd>
          </>
        )}
      </dl>
    </section>
  );
}
