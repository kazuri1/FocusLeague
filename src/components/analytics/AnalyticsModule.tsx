import type { ReactNode } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LoadError } from '@/components/ui/LoadError';
import { computeAnalytics, formatMinutes } from '@/helpers/analytics';
import { useProjects } from '@/hooks/useProjects';
import { useSessions } from '@/hooks/useSessions';
import { useTasks } from '@/hooks/useTasks';
import { AnalyticsHeader, AnalyticsSkeleton } from './AnalyticsSkeleton';

const AXIS = {
  stroke: 'rgba(255,255,255,0.4)',
  tick: { fill: 'rgba(255,255,255,0.6)' },
  axisLine: false,
  tickLine: false,
};
const CHART_MARGIN = { top: 10, right: 10, left: -20, bottom: 0 };
const TOOLTIP = {
  contentStyle: {
    background: 'rgba(0,0,0,0.85)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 8,
  },
  labelStyle: { color: '#fff', fontWeight: 600 },
  itemStyle: { color: '#fff' },
};

const trendClass = (minutes: number) => {
  if (minutes === 0) return 'trend-neutral';
  return minutes > 0 ? 'trend-up' : 'trend-down';
};

export default function AnalyticsModule() {
  const { query: projectsQuery, projects } = useProjects();
  const { query: tasksQuery, tasks } = useTasks();
  const { query: sessionsQuery, sessions } = useSessions();
  const queries = [projectsQuery, tasksQuery, sessionsQuery];

  if (queries.some((query) => query.isError && !query.data)) {
    return (
      <div className="analytics-module">
        <AnalyticsHeader />
        <LoadError queries={queries} />
      </div>
    );
  }
  if (queries.some((query) => query.isPending)) return <AnalyticsSkeleton />;

  const stats = computeAnalytics(sessions, tasks, projects);
  const { minutesVsYesterday, topProject } = stats;

  return (
    <div className="analytics-module">
      <AnalyticsHeader />

      <div className="analytics-grid-4">
        <Card
          title="Focus Time Today"
          value={formatMinutes(stats.minutesToday)}
          note={`${minutesVsYesterday > 0 ? '+' : ''}${minutesVsYesterday} min vs yesterday`}
          noteClass={trendClass(minutesVsYesterday)}
        />
        <Card title="Pomodoros Today" value={stats.pomodorosToday} unit="🍅" note="Goal: 10" />
        <Card
          title="Tasks Completed"
          value={`${stats.completedTasks} / ${stats.totalTasks}`}
          note={`Completion Rate: ${stats.completionRate}%`}
        />
        <Card title="Focus Streak" value={stats.streak} unit="🔥" note="Days" />
        <Card title="Weekly Focus" value={formatMinutes(stats.minutesThisWeek)} note="This Week" />
        <Card
          title="Top Project"
          value={<span className="analytics-card-name">{topProject?.name ?? 'None'}</span>}
          note={`${topProject?.value ?? 0}h logged`}
        />
      </div>

      <Chart title="Weekly Focus Time" height={300}>
        <BarChart data={stats.focusByDay} margin={CHART_MARGIN}>
          <XAxis dataKey="name" {...AXIS} />
          <YAxis {...AXIS} />
          <Tooltip {...TOOLTIP} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
          <Bar dataKey="hours" unit=" hrs" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
        </BarChart>
      </Chart>

      <div className="analytics-chart-row">
        {stats.focusByProject.length > 0 ? (
          <Chart
            title="Focus Distribution"
            height={250}
            legend={stats.focusByProject.map((entry) => (
              <div key={entry.name} className="analytics-legend-item">
                <span className="analytics-legend-dot" style={{ backgroundColor: entry.color }} />
                <span className="analytics-legend-name">{entry.name}</span>
                <strong>{entry.value}h</strong>
              </div>
            ))}
          >
            <PieChart>
              <Pie
                data={stats.focusByProject}
                dataKey="value"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={2}
                stroke="none"
              >
                {stats.focusByProject.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip {...TOOLTIP} formatter={(value) => `${value} hrs`} />
            </PieChart>
          </Chart>
        ) : (
          <div className="analytics-chart-container">
            <ChartTitle title="Focus Distribution" />
            <div className="analytics-chart-empty">No project focus data</div>
          </div>
        )}

        <Chart title="Tasks Completed" height={250}>
          <LineChart data={stats.completedByDay} margin={CHART_MARGIN}>
            <XAxis dataKey="name" {...AXIS} />
            <YAxis {...AXIS} allowDecimals={false} />
            <Tooltip {...TOOLTIP} />
            <Line
              type="monotone"
              dataKey="completed"
              unit=" tasks"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ r: 4, fill: '#10b981', strokeWidth: 0 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </Chart>
      </div>
    </div>
  );
}

interface CardProps {
  title: string;
  value: ReactNode;
  unit?: string;
  note: string;
  noteClass?: string;
}

function Card({ title, value, unit, note, noteClass = 'trend-neutral' }: CardProps) {
  return (
    <div className="analytics-card">
      <h3 className="analytics-card-title">{title}</h3>
      <p className="analytics-card-value">
        {value} {unit && <span className="analytics-card-unit">{unit}</span>}
      </p>
      <p className={`analytics-card-trend ${noteClass}`}>{note}</p>
    </div>
  );
}

const ChartTitle = ({ title }: { title: string }) => (
  <h3 className="analytics-chart-title">
    {title} {title !== 'Weekly Focus Time' && <small>(This Week)</small>}
  </h3>
);

interface ChartProps {
  title: string;
  height: number;
  legend?: ReactNode;
  children: ReactNode;
}

function Chart({ title, height, legend, children }: ChartProps) {
  return (
    <div className="analytics-chart-container">
      <ChartTitle title={title} />
      <div className="analytics-chart" style={{ height }}>
        <ResponsiveContainer width={legend ? '60%' : '100%'} height="100%">
          {children}
        </ResponsiveContainer>
        {legend && <div className="analytics-legend">{legend}</div>}
      </div>
    </div>
  );
}
