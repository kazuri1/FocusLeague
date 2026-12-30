import { Bell } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { formatDate } from '@/helpers/dates';
import { getDueTasks, isOverdue } from '@/helpers/tasks';
import { useClickOutside } from '@/hooks/useClickOutside';
import { useTasks } from '@/hooks/useTasks';

export function NotificationBell() {
  const { tasks } = useTasks();
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setIsOpen(false), []);
  useClickOutside(ref, isOpen, close);

  const dueTasks = getDueTasks(tasks);

  return (
    <div ref={ref} className="header-menu header-menu-bell">
      <button
        type="button"
        className="header-button"
        aria-label={`Notifications, ${dueTasks.length} due`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Bell size={20} />
        {dueTasks.length > 0 && <span className="bell-count">{dueTasks.length}</span>}
      </button>

      {isOpen && (
        <div className="header-dropdown bell-dropdown">
          <div className="bell-header">
            <span>Notifications</span>
            {dueTasks.length > 0 && <span className="bell-badge">{dueTasks.length} Critical</span>}
          </div>
          <div className="bell-list">
            {dueTasks.length === 0 && (
              <div className="bell-empty">You have no critical tasks due today. Awesome!</div>
            )}
            {dueTasks.map((task) => (
              <div key={task.id} className="bell-item">
                <div>{task.title}</div>
                <div className="bell-item-meta">
                  <strong className={isOverdue(task) ? 'bell-overdue' : 'bell-today'}>
                    {isOverdue(task) ? 'Overdue!' : 'Due Today'}
                  </strong>
                  <span>{formatDate(task.due_date)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
