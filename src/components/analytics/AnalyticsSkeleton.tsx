import { Skeleton } from '@/components/ui/Skeleton';

const CARDS = ['today', 'pomodoros', 'tasks', 'streak', 'week', 'project'];

/** Same grid and heights as the loaded tab, so nothing jumps when the data arrives. */
export function AnalyticsSkeleton() {
  return (
    <div className="analytics-module" aria-busy="true">
      <AnalyticsHeader />
      <div className="analytics-grid-4">
        {CARDS.map((card) => (
          <div key={card} className="analytics-card">
            <Skeleton style={{ width: '60%', height: 16, marginBottom: 16 }} />
            <Skeleton style={{ width: '45%', height: 34, marginBottom: 16 }} />
            <Skeleton style={{ width: '70%', height: 14 }} />
          </div>
        ))}
      </div>
      <div className="analytics-chart-container">
        <Skeleton style={{ width: 200, height: 24, marginBottom: 24 }} />
        <Skeleton style={{ height: 300 }} />
      </div>
      <div className="analytics-chart-row">
        {['distribution', 'completed'].map((chart) => (
          <div key={chart} className="analytics-chart-container">
            <Skeleton style={{ width: 220, height: 24, marginBottom: 24 }} />
            <Skeleton style={{ height: 250 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AnalyticsHeader() {
  return (
    <div className="analytics-header">
      <h1 className="analytics-title">Analytics</h1>
      <p className="analytics-subtitle">Track your focus and productivity over time.</p>
    </div>
  );
}
