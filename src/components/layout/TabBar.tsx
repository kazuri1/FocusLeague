import { Link } from '@tanstack/react-router';
import type { Tab } from '@/helpers/search';
import { useAppSearch } from '@/hooks/useAppSearch';
import { cn } from '@/utils/cn';

const TAB_LABELS: Record<Tab, string> = {
  focus: 'Focus',
  projects: 'Projects',
  analytics: 'Analytics',
};

export function TabBar() {
  const [{ tab: activeTab = 'focus' }] = useAppSearch();
  return (
    <nav className="tab-bar" aria-label="Main">
      {(Object.keys(TAB_LABELS) as Tab[]).map((tab) => (
        <Link
          key={tab}
          to="/"
          search={(previous) => ({ ...previous, tab: tab === 'focus' ? undefined : tab })}
          className={cn('tab', tab === activeTab && 'tab-active')}
          aria-current={tab === activeTab ? 'page' : undefined}
        >
          {TAB_LABELS[tab]}
        </Link>
      ))}
    </nav>
  );
}
