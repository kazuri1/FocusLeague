import type { TaskStatus } from '@/types';

export const TABS = ['focus', 'projects', 'analytics'] as const;
export type Tab = (typeof TABS)[number];

export interface AppSearch {
  tab?: Tab;
  /** Projects tab: layout, project filter and status filter */
  view?: 'table' | 'board';
  project?: string;
  status?: TaskStatus;
}

const oneOf = <T extends string>(value: unknown, allowed: readonly T[]) =>
  allowed.includes(value as T) ? (value as T) : undefined;

/** Keeps what is valid in the address and drops the rest, so a mistyped link still opens. */
export function parseSearch(search: Record<string, unknown>): AppSearch {
  const { project } = search;
  return {
    tab: oneOf(search.tab, TABS),
    view: oneOf(search.view, ['table', 'board'] as const),
    project: typeof project === 'string' || typeof project === 'number' ? `${project}` : undefined,
    status: oneOf(search.status, ['todo', 'in-progress', 'done'] as const),
  };
}
