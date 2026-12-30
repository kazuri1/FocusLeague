import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { useState } from 'react';
import { LoadError } from '@/components/ui/LoadError';
import { Skeleton } from '@/components/ui/Skeleton';
import { completionPatch, estimateFinish, sortForList } from '@/helpers/tasks';
import { setActiveTaskId, useActiveTaskId } from '@/hooks/useActiveTaskId';
import { useProjects } from '@/hooks/useProjects';
import { useTasks } from '@/hooks/useTasks';
import type { Task, TaskInput } from '@/types';
import { TaskForm } from './TaskForm';
import { TaskItem } from './TaskItem';

export function TaskList({ pomodoroMinutes }: { pomodoroMinutes: number }) {
  const { query, tasks, createTask, updateTask, deleteTask } = useTasks();
  const { projects } = useProjects();
  const activeTaskId = useActiveTaskId();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const activeTask = tasks.find((task) => task.id === activeTaskId);

  /** Moves the timer on to the next open task when the current one is finished or deleted. */
  const moveOnFrom = (id: string) => {
    if (id !== activeTaskId) return;
    setActiveTaskId(tasks.find((task) => task.id !== id && !task.is_completed)?.id ?? null);
  };

  const handleCreate = async (input: TaskInput) => {
    const created = await createTask(input);
    if (created && !activeTaskId) setActiveTaskId(created.id);
    return created !== undefined;
  };

  const handleToggle = async (task: Task) => {
    const isDone = !task.is_completed;
    if ((await updateTask(task.id, completionPatch(isDone))) && isDone) moveOnFrom(task.id);
  };

  const handleDelete = async (task: Task) => {
    if (await deleteTask(task.id)) moveOnFrom(task.id);
  };

  return (
    <section className="task-list">
      {activeTask && (
        <div className="active-task">
          <div className="active-task-number">#{activeTask.completed_pomodoros + 1}</div>
          <div className="active-task-title">{activeTask.title}</div>
        </div>
      )}

      <h2 className="task-list-heading">Tasks</h2>

      {query.isPending && (
        <div className="task-items" aria-busy="true">
          <Skeleton className="task-skeleton" />
          <Skeleton className="task-skeleton" />
          <Skeleton className="task-skeleton" />
        </div>
      )}
      {query.isError && !query.data && <LoadError queries={[query]} />}

      {query.data && (
        <>
          <ul className="task-items">
            {sortForList(tasks).map((task) =>
              task.id === editingId ? (
                <li key={task.id}>
                  <TaskForm
                    task={task}
                    onSave={(input) => updateTask(task.id, input)}
                    onClose={() => setEditingId(null)}
                  />
                </li>
              ) : (
                <TaskItem
                  key={task.id}
                  task={task}
                  project={projects.find((project) => project.id === task.project_id)}
                  isActive={task.id === activeTaskId}
                  onSelect={() => setActiveTaskId(task.id === activeTaskId ? null : task.id)}
                  onToggleComplete={() => handleToggle(task)}
                  onEdit={() => setEditingId(task.id)}
                  onDelete={() => handleDelete(task)}
                />
              ),
            )}
          </ul>

          {isAdding ? (
            <TaskForm onSave={handleCreate} onClose={() => setIsAdding(false)} />
          ) : (
            <button type="button" className="add-task-button" onClick={() => setIsAdding(true)}>
              <AddCircleOutlineIcon /> Add Task
            </button>
          )}
          {tasks.length > 0 && <Estimate tasks={tasks} pomodoroMinutes={pomodoroMinutes} />}
        </>
      )}
    </section>
  );
}

function Estimate({ tasks, pomodoroMinutes }: { tasks: Task[]; pomodoroMinutes: number }) {
  const { estimated, completed, hours, finishAt } = estimateFinish(tasks, pomodoroMinutes);
  return (
    <div className="task-estimate">
      <div>
        Pomos: <strong>{completed}</strong> / {estimated}
      </div>
      <div>
        Finish At:{' '}
        <strong>{finishAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong>{' '}
        <small>({hours.toFixed(1)}h)</small>
      </div>
    </div>
  );
}
