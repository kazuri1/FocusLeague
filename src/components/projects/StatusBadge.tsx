import { getTaskStatus } from '@/helpers/tasks';
import type { Task } from '@/types';

const BADGES = {
  todo: { label: 'To Do', className: 'badge-draft' },
  'in-progress': { label: 'In Progress', className: 'badge-running' },
  done: { label: 'Done', className: 'badge-completed' },
};

export function StatusBadge({ task }: { task: Task }) {
  const { label, className } = BADGES[getTaskStatus(task)];
  return <span className={`badge ${className}`}>{label}</span>;
}
