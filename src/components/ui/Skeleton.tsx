import type { CSSProperties } from 'react';
import { cn } from '@/utils/cn';

/** A pulsing placeholder in the size of what is loading. */
export function Skeleton({ className, style }: { className?: string; style?: CSSProperties }) {
  return <div className={cn('skeleton', className)} style={style} aria-hidden="true" />;
}
