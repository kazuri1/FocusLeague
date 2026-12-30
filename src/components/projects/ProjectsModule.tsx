import { useState } from 'react';
import { LoadError } from '@/components/ui/LoadError';
import { Skeleton } from '@/components/ui/Skeleton';
import { getTaskStatus } from '@/helpers/tasks';
import { useAppSearch } from '@/hooks/useAppSearch';
import { useProjects } from '@/hooks/useProjects';
import { useTasks } from '@/hooks/useTasks';
import type { Task, TaskStatus } from '@/types';
import { KanbanBoard } from './KanbanBoard';
import { ProjectForm } from './ProjectForm';
import { ProjectModal } from './ProjectModal';
import { TasksTable } from './TasksTable';

const VIEWS = ['table', 'board'] as const;

export function ProjectsModule() {
  const { query: projectsQuery, projects, createProject } = useProjects();
  const { query: tasksQuery, ...taskActions } = useTasks();
  const { tasks } = taskActions;
  const [{ view = 'board', project: projectFilter, status: statusFilter }, updateSearch] =
    useAppSearch();
  const [isCreating, setIsCreating] = useState(false);
  const [opened, setOpened] = useState<{ projectId: string | null; taskId?: string } | null>(null);

  const queries = [projectsQuery, tasksQuery];
  const isFailed = queries.some((query) => query.isError && !query.data);
  const isLoading = !isFailed && queries.some((query) => query.isPending);

  // A link can name a project that was deleted since. Then show everything.
  const activeFilter = projects.some((project) => project.id === projectFilter)
    ? projectFilter
    : undefined;
  const visibleTasks = tasks.filter(
    (task) =>
      (!activeFilter || task.project_id === activeFilter) &&
      (view === 'board' || !statusFilter || getTaskStatus(task) === statusFilter),
  );
  const openTask = (task: Task) => setOpened({ projectId: task.project_id, taskId: task.id });
  const openedTask = tasks.find((task) => task.id === opened?.taskId);
  // An open task can be moved to another project, and the window follows it.
  const openedProjectId = openedTask ? openedTask.project_id : opened?.projectId;

  return (
    <div className="projects-module">
      <div className="projects-header">
        <div className="projects-title-container">
          <h1>Projects</h1>
          <p>Organize your projects and the tasks inside them.</p>
        </div>
        <div className="projects-toolbar">
          <select
            className="form-input"
            aria-label="Filter by project"
            value={activeFilter ?? ''}
            onChange={(event) => updateSearch({ project: event.target.value || undefined })}
          >
            <option value="">All Projects</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          {view === 'table' && (
            <select
              className="form-input"
              aria-label="Filter by status"
              value={statusFilter ?? ''}
              onChange={(event) =>
                updateSearch({
                  status: (event.target.value || undefined) as TaskStatus | undefined,
                })
              }
            >
              <option value="">All Status</option>
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          )}
          <div className="view-toggle">
            {VIEWS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={view === option}
                onClick={() => updateSearch({ view: option === 'board' ? undefined : option })}
              >
                {option}
              </button>
            ))}
          </div>
          {!isCreating && (
            <button type="button" className="btn-primary" onClick={() => setIsCreating(true)}>
              + New Project
            </button>
          )}
        </div>
      </div>

      {isCreating && <ProjectForm onCreate={createProject} onClose={() => setIsCreating(false)} />}

      {isFailed && <LoadError queries={queries} />}
      {isLoading && <ProjectsSkeleton />}

      {!isFailed && !isLoading && (
        <>
          {projects.length > 0 && (
            <div className="project-chips">
              {projects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  className="project-tag"
                  style={{ backgroundColor: project.color }}
                  onClick={() => setOpened({ projectId: project.id })}
                >
                  {project.name}
                </button>
              ))}
            </div>
          )}

          {/* The form above already says what to do next, so this only shows without it. */}
          {tasks.length === 0 && !isCreating && (
            <div className="projects-empty">
              <p>You don't have any tasks yet.</p>
              {projects.length === 0 ? (
                <button type="button" onClick={() => setIsCreating(true)}>
                  Start by creating a project →
                </button>
              ) : (
                <button type="button" onClick={() => setOpened({ projectId: projects[0].id })}>
                  Open {projects[0].name} to add the first one →
                </button>
              )}
            </div>
          )}
          {tasks.length > 0 && view === 'table' && (
            <TasksTable tasks={visibleTasks} projects={projects} onOpen={openTask} />
          )}
          {tasks.length > 0 && view === 'board' && (
            <KanbanBoard
              tasks={visibleTasks}
              projects={projects}
              onOpen={openTask}
              onMove={taskActions.updateTask}
            />
          )}
        </>
      )}

      {opened && (
        <ProjectModal
          project={projects.find((project) => project.id === openedProjectId)}
          task={openedTask}
          taskActions={taskActions}
          onOpenTask={openTask}
          onDeleted={() => setOpened(openedProjectId ? { projectId: openedProjectId } : null)}
          onClose={() => setOpened(null)}
        />
      )}
    </div>
  );
}

function ProjectsSkeleton() {
  return (
    <div className="kanban-board" aria-busy="true">
      {['todo', 'in-progress', 'done'].map((column) => (
        <div key={column} className="kanban-column">
          <Skeleton style={{ width: '50%', height: 24, marginBottom: 16 }} />
          <Skeleton style={{ height: 96 }} />
          <Skeleton style={{ height: 96 }} />
        </div>
      ))}
    </div>
  );
}
