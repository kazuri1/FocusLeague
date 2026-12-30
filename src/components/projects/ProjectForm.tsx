import { type FormEvent, useState } from 'react';
import { PROJECT_COLORS, randomProjectColor } from '@/helpers/colors';
import type { NewProject, Project } from '@/types';

interface ProjectFormProps {
  onCreate: (project: NewProject) => Promise<Project | undefined>;
  onClose: () => void;
}

export function ProjectForm({ onCreate, onClose }: ProjectFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || isSaving) return;
    setIsSaving(true);
    const created = await onCreate({
      name: name.trim(),
      description: description.trim() || null,
      color: color ?? randomProjectColor(),
    });
    if (created) onClose();
    else setIsSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="projects-create-form">
      <div className="form-grid">
        <label className="form-label">
          Project Name
          <input
            className="form-input"
            placeholder="E.g., Redesign Website"
            maxLength={200}
            // biome-ignore lint/a11y/noAutofocus: the form opens because the user asked to type a name
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className="form-label">
          Description (Optional)
          <input
            className="form-input"
            placeholder="Brief description..."
            maxLength={2000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
      </div>

      <fieldset className="color-field">
        <legend className="form-label">Project Color</legend>
        {PROJECT_COLORS.map((option) => (
          <button
            key={option}
            type="button"
            className="color-swatch"
            aria-label={`Color ${option}`}
            aria-pressed={color === option}
            style={{ backgroundColor: option }}
            onClick={() => setColor(option)}
          />
        ))}
      </fieldset>

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={!name.trim() || isSaving}>
          {isSaving ? 'Creating...' : 'Create Project'}
        </button>
      </div>
    </form>
  );
}
