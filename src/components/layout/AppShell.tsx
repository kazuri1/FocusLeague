import { lazy, Suspense, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { AnalyticsSkeleton } from '@/components/analytics/AnalyticsSkeleton';
import { ProjectsModule } from '@/components/projects/ProjectsModule';
import { TaskList } from '@/components/tasks/TaskList';
import { Controls } from '@/components/timer/Controls';
import { ModeSelector } from '@/components/timer/ModeSelector';
import { SettingsModal } from '@/components/timer/SettingsModal';
import { TimerDisplay } from '@/components/timer/TimerDisplay';
import { formatTime } from '@/helpers/timer';
import { setActiveTaskId, useActiveTaskId } from '@/hooks/useActiveTaskId';
import { useAppSearch } from '@/hooks/useAppSearch';
import { useRecordSession } from '@/hooks/useSessions';
import { useSettings } from '@/hooks/useSettings';
import { useTasks } from '@/hooks/useTasks';
import { useTimer } from '@/hooks/useTimer';
import type { TimerMode, TimerSettings } from '@/types';
import { playBell } from '@/utils/sound';
import { AccountMenu } from './AccountMenu';
import { Background } from './Background';
import { NotificationBell } from './NotificationBell';
import { TabBar } from './TabBar';

// The charts are most of the bundle, so they load with the tab that needs them.
const AnalyticsModule = lazy(() => import('@/components/analytics/AnalyticsModule'));

export function AppShell() {
  const [{ tab = 'focus' }] = useAppSearch();
  const [settings, saveSettings] = useSettings();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const activeTaskId = useActiveTaskId();
  const { query: tasksQuery, tasks, countPomodoro } = useTasks();
  const recordSession = useRecordSession();

  const handleFinish = async (finished: TimerMode, next: TimerMode) => {
    playBell();
    toast.success(
      finished === 'pomodoro'
        ? `Pomodoro done. Time for a ${next}.`
        : 'Break is over. Ready for the next pomodoro?',
    );
    if (finished === 'pomodoro' && activeTaskId && (await countPomodoro(activeTaskId))) {
      await recordSession({ task_id: activeTaskId, duration: settings.pomodoro * 60 });
    }
  };
  const timer = useTimer(settings, activeTaskId, handleFinish);

  // Forget the chosen task once it is done, deleted, or belongs to another account.
  const isActiveTaskOpen = tasks.some((task) => task.id === activeTaskId && !task.is_completed);
  useEffect(() => {
    if (tasksQuery.isSuccess && !isActiveTaskOpen) setActiveTaskId(null);
  }, [tasksQuery.isSuccess, isActiveTaskOpen]);

  const time = formatTime(timer.timeLeft);
  useEffect(() => {
    document.title = `${time} - FocusLeague`;
  }, [time]);

  const handleStart = () => {
    if (!activeTaskId && timer.mode === 'pomodoro' && !timer.isPlaying) {
      toast.error('Please select a task before starting a pomodoro session', { id: 'no-task' });
      return;
    }
    timer.toggle();
  };

  const handleSettings = (next: TimerSettings) => {
    saveSettings(next);
    if (!timer.isPlaying) timer.reset(next);
  };

  return (
    <div className="app-container">
      <Background />
      <img src="/logo.png" alt="FocusLeague" className="app-logo" />
      <AccountMenu />
      <NotificationBell />
      <TabBar />

      <main className="app-main">
        {tab === 'focus' && (
          <>
            <ModeSelector activeMode={timer.mode} onModeChange={timer.selectMode} />
            <TimerDisplay time={time} activeMode={timer.mode} />
            <Controls
              onStart={handleStart}
              onReset={() => timer.reset()}
              onSettings={() => setIsSettingsOpen(true)}
              isDisabled={!timer.isLoaded}
              isPlaying={timer.isPlaying}
              hasStarted={timer.hasStarted}
            />
            <TaskList pomodoroMinutes={settings.pomodoro} />
          </>
        )}
        {tab === 'projects' && (
          <div className="module-container">
            <ProjectsModule />
          </div>
        )}
        {tab === 'analytics' && (
          <div className="module-container">
            <Suspense fallback={<AnalyticsSkeleton />}>
              <AnalyticsModule />
            </Suspense>
          </div>
        )}
      </main>

      {isSettingsOpen && (
        <SettingsModal
          onClose={() => setIsSettingsOpen(false)}
          settings={settings}
          onSettingsChange={handleSettings}
        />
      )}
    </div>
  );
}
