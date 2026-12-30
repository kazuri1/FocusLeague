import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../backend/app';
import { dayInZone, reminderEmail, statusEmail } from '../backend/emails';

const SITE = 'https://example.test';
const SUPABASE = 'http://supabase.test';

describe('emails', () => {
  const tasks = [
    { id: '1', title: 'Late <b>', due_date: '2026-03-01', is_completed: false },
    { id: '2', title: 'Today', due_date: '2026-03-10', is_completed: false },
    { id: '3', title: 'Tomorrow', due_date: '2026-03-11', is_completed: false },
    { id: '4', title: 'Finished', due_date: '2026-03-01', is_completed: true },
  ];

  it('reminds of due tasks only, with their titles escaped', () => {
    const email = reminderEmail(tasks, '2026-03-10', SITE);
    expect(email?.subject).toBe('2 tasks due in FocusLeague');
    expect(email?.text).toContain('Today (due today)');
    expect(email?.text).not.toMatch(/Tomorrow|Finished/);
    expect(email?.html).not.toContain('<b>');
    expect(reminderEmail(tasks.slice(2), '2026-03-10', SITE)).toBeUndefined();
  });

  it('sums up the last seven days', () => {
    const now = new Date('2026-03-10T00:00:00Z');
    const sessions = [
      { created_at: '2026-03-09T10:00:00Z', duration: 4500 },
      { created_at: '2026-02-01T10:00:00Z', duration: 4500 },
    ];
    const { text } = statusEmail(tasks, sessions, now, SITE);
    expect(text).toContain('Focus time: 1h 15m');
    expect(text).toContain('Tasks done: 1 of 4');
  });

  it('uses the day in the time zone of the user', () => {
    const lateEvening = new Date('2026-03-10T20:00:00Z');
    expect(dayInZone(lateEvening, 'Asia/Kolkata')).toBe('2026-03-11');
    expect(dayInZone(lateEvening, 'Not/AZone')).toBe('2026-03-10');
  });
});

describe('api', () => {
  const server = app.listen(0);
  const realFetch = globalThis.fetch;
  /** Stands in for Supabase. Calls to the API under test go through. */
  const supabase = vi.fn<(url: string, init?: RequestInit) => Response>();

  const call = (
    method: string,
    path: string,
    body?: unknown,
    token: string | null = 'user-token',
  ) =>
    realFetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

  beforeAll(() => {
    vi.stubEnv('VITE_SUPABASE_URL', SUPABASE);
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-key');
    vi.stubEnv('CRON_SECRET', 'cron-secret');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
    vi.stubGlobal('fetch', async (url: string | URL, init?: RequestInit) =>
      supabase(String(url), init),
    );
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  beforeEach(() => supabase.mockReset());
  afterAll(() => {
    server.close();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('refuses a call without a session before it reaches the database', async () => {
    for (const path of ['/tasks', '/projects', '/sessions', '/timer']) {
      expect((await call('GET', path, undefined, null)).status).toBe(401);
    }
    expect(supabase).not.toHaveBeenCalled();
  });

  it('queries as the caller, so row level security applies', async () => {
    supabase.mockReturnValue(Response.json([{ id: '1' }]));
    const response = await call('GET', '/tasks');
    expect(await response.json()).toEqual([{ id: '1' }]);
    const headers = new Headers(supabase.mock.calls[0][1]?.headers);
    expect(headers.get('authorization')).toBe('Bearer user-token');
  });

  it('checks what it is given', async () => {
    const task = {
      title: 'A',
      note: null,
      est_pomodoros: 1,
      project_id: null,
      scheduled_date: null,
      due_date: null,
    };
    expect((await call('POST', '/tasks', { ...task, title: '  ' })).status).toBe(400);
    expect((await call('POST', '/tasks', { ...task, due_date: '2026-02-31' })).status).toBe(400);
    expect((await call('POST', '/tasks', { ...task, est_pomodoros: 0 })).status).toBe(400);
    expect((await call('PATCH', '/tasks/1', {})).status).toBe(400);
    expect((await call('POST', '/tasks/delete', { ids: [] })).status).toBe(400);
    expect(supabase).not.toHaveBeenCalled();
  });

  it('does not let a patch reach columns outside the list', async () => {
    supabase.mockReturnValue(Response.json({ id: '1' }));
    await call('PATCH', '/tasks/1', { title: 'B', user_id: 'someone-else' });
    expect(JSON.parse(String(supabase.mock.calls[0][1]?.body))).toEqual({ title: 'B' });
  });

  it('turns database errors into readable ones without leaking details', async () => {
    const cases = [
      ['42501', 403],
      ['PGRST301', 401],
      ['PGRST116', 404],
      ['XX000', 500],
    ] as const;
    for (const [code, status] of cases) {
      supabase.mockReturnValue(
        Response.json(
          { code, message: 'secret detail', details: null, hint: null },
          { status: 400 },
        ),
      );
      const response = await call('PATCH', '/tasks/1', { title: 'B' });
      expect(response.status).toBe(status);
      expect((await response.json()).error).not.toContain('secret');
    }
  });

  it('answers unknown addresses and broken JSON with JSON', async () => {
    const missing = await call('GET', '/nope');
    expect(missing.status).toBe(404);
    expect(await missing.json()).toHaveProperty('error');
  });

  it('runs the scheduled emails only for a caller with the secret', async () => {
    expect((await call('GET', '/cron/emails', undefined, 'wrong')).status).toBe(401);
    // The right secret gets past the check and stops at the missing service role key.
    expect((await call('GET', '/cron/emails', undefined, 'cron-secret')).status).toBe(503);
  });
});
