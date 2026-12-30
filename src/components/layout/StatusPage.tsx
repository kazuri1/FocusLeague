import type { ErrorComponentProps } from '@tanstack/react-router';
import type { ReactNode } from 'react';

function StatusPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="app-container status-page">
      <img src="/logo.png" alt="FocusLeague" className="status-page-logo" />
      <h1>{title}</h1>
      {children}
    </main>
  );
}

export function NotFoundPage() {
  return (
    <StatusPage title="Page not found">
      <p>There is nothing at this address.</p>
      <a href="/" className="btn-primary">
        Go to the timer
      </a>
    </StatusPage>
  );
}

export function CrashPage({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <StatusPage title="Something went wrong">
      <p>Your saved projects and tasks are safe. Reloading usually fixes this.</p>
      <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
        Reload
      </button>
    </StatusPage>
  );
}
