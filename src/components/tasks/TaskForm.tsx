import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import { type FormEvent, useCallback, useId, useRef, useState } from 'react';
import { DateField } from '@/components/ui/DateField';
import { randomProjectColor } from '@/helpers/colors';
import { useClickOutside } from '@/hooks/useClickOutside';
import { useProjects } from '@/hooks/useProjects';
import type { Task, TaskInput } from '@/types';
import { confirmAction } from '@/utils/confirm';

const MAX_ESTIMATE = 999;

interface TaskFormProps {
  /** The task to edit. Leave out for a new one. */
  task?: Task;
  /** Project a new task starts in */
  projectId?: string;
  /** Resolves to false when saving failed, which keeps the form open with what was typed. */
  onSave: (input: TaskInput) => Promise<boolean>;
  onClose: () => void;
}

export function TaskForm({ task, projectId: initialProjectId, onSave, onClose }: TaskFormProps) {
  const { projects, createProject, deleteProject } = useProjects();
  const [title, setTitle] = useState(task?.title ?? '');
  const [note, setNote] = useState(task?.note ?? '');
  const [isNoteOpen, setIsNoteOpen] = useState(!!task?.note);
  const [estimate, setEstimate] = useState(String(task?.est_pomodoros ?? 1));
  const [projectId, setProjectId] = useState(task?.project_id ?? initialProjectId ?? null);
  const [scheduledDate, setScheduledDate] = useState(task?.scheduled_date ?? '');
  const [dueDate, setDueDate] = useState(task?.due_date ?? '');
  const [isProjectMenuOpen, setIsProjectMenuOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const estimateId = useId();

  const projectMenuRef = useRef<HTMLDivElement>(null);
  const closeProjectMenu = useCallback(() => setIsProjectMenuOpen(false), []);
  useClickOutside(projectMenuRef, isProjectMenuOpen, closeProjectMenu);

  const selectedProject = projects.find((project) => project.id === projectId);
  const estimateValue = Math.min(MAX_ESTIMATE, Math.max(1, Number.parseInt(estimate, 10) || 1));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || isSaving) return;
    setIsSaving(true);
    const isSaved = await onSave({
      title: title.trim(),
      note: note.trim() || null,
      est_pomodoros: estimateValue,
      project_id: selectedProject?.id ?? null,
      scheduled_date: scheduledDate || null,
      due_date: dueDate || null,
    });
    if (isSaved) onClose();
    else setIsSaving(false);
  };

  const handleCreateProject = async () => {
    const name = newProjectName.trim();
    if (!name || isSaving) return;
    setIsSaving(true);
    const created = await createProject({ name, color: randomProjectColor() });
    setIsSaving(false);
    if (!created) return;
    setProjectId(created.id);
    setNewProjectName('');
    closeProjectMenu();
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="task-form-body">
        <input
          type="text"
          className="task-title-input"
          placeholder="What are you working on?"
          aria-label="Task title"
          maxLength={500}
          // biome-ignore lint/a11y/noAutofocus: the form opens because the user asked to type a task
          autoFocus
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        {isNoteOpen && (
          <textarea
            className="task-note-input"
            placeholder="Some notes..."
            aria-label="Notes"
            maxLength={5000}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        )}

        <label className="task-form-label" htmlFor={estimateId}>
          Est Pomodoros
        </label>
        <div className="estimate-row">
          <input
            id={estimateId}
            type="number"
            min={1}
            max={MAX_ESTIMATE}
            className="estimate-input"
            value={estimate}
            onChange={(event) => setEstimate(event.target.value)}
            onBlur={() => setEstimate(String(estimateValue))}
          />
          <button
            type="button"
            className="step-button"
            aria-label="One more pomodoro"
            onClick={() => setEstimate(String(Math.min(MAX_ESTIMATE, estimateValue + 1)))}
          >
            <ArrowDropUpIcon />
          </button>
          <button
            type="button"
            className="step-button"
            aria-label="One pomodoro less"
            onClick={() => setEstimate(String(Math.max(1, estimateValue - 1)))}
          >
            <ArrowDropDownIcon />
          </button>
        </div>

        <div className="date-row">
          <DateField label="Scheduled Date" value={scheduledDate} onChange={setScheduledDate} />
          <DateField label="Due Date" value={dueDate} onChange={setDueDate} />
        </div>

        {isProjectMenuOpen && (
          <div ref={projectMenuRef} className="project-menu">
            <div className="project-menu-new">
              <input
                type="text"
                placeholder="New project name..."
                aria-label="New project name"
                maxLength={200}
                value={newProjectName}
                onChange={(event) => setNewProjectName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter') return;
                  event.preventDefault(); // Enter would submit the task
                  handleCreateProject();
                }}
              />
              <button type="button" disabled={isSaving} onClick={handleCreateProject}>
                Add
              </button>
            </div>
            {projects.length > 0 && (
              <div className="project-menu-list">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="project-pill"
                    style={{ backgroundColor: project.color }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setProjectId(project.id);
                        closeProjectMenu();
                      }}
                    >
                      {project.name}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete project ${project.name}`}
                      onClick={() =>
                        confirmAction(
                          `Delete project "${project.name}"? Its tasks stay.`,
                          'Delete',
                          () => deleteProject(project.id),
                        )
                      }
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="task-form-extras">
          {!isNoteOpen && (
            <button type="button" className="link-button" onClick={() => setIsNoteOpen(true)}>
              + Add Note
            </button>
          )}
          {selectedProject && (
            <div className="project-pill" style={{ backgroundColor: selectedProject.color }}>
              {selectedProject.name}
              <button
                type="button"
                aria-label="Remove from project"
                onClick={() => setProjectId(null)}
              >
                &times;
              </button>
            </div>
          )}
          {!selectedProject && !isProjectMenuOpen && (
            <button
              type="button"
              className="link-button"
              onClick={() => setIsProjectMenuOpen(true)}
            >
              + Add Project
            </button>
          )}
        </div>
      </div>

      <div className="task-form-actions">
        <button type="button" className="task-form-cancel" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="task-form-save" disabled={!title.trim() || isSaving}>
          {isSaving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
}
