import { timingSafeEqual } from 'node:crypto';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { Router } from 'express';
import {
  dayInZone,
  type EmailSession,
  type EmailTask,
  reminderEmail,
  statusEmail,
} from '../emails.js';
import { env } from '../env.js';
import { HttpError } from '../errors.js';
import { sendEmail } from '../mailer.js';
import { adminClient, currentUser, unwrap, userClient } from '../supabase.js';

const PAGE_SIZE = 200;

export const emails = Router();
export const cron = Router();

/** Sends the signed-in user their own status, to the address on their account. */
emails.post('/status', async (req, res) => {
  const user = await currentUser(req);
  if (!user.email) throw new HttpError(400, 'Your account has no email address.');
  const db = userClient(req);
  const [tasks, sessions] = await Promise.all([
    unwrap<EmailTask[]>(db.from('tasks').select('*')),
    unwrap<EmailSession[]>(db.from('pomodoro_sessions').select('*')),
  ]);
  await sendEmail(user.email, statusEmail(tasks, sessions, new Date(), env.siteUrl));
  res.status(204).end();
});

function requireCronSecret(header: string | undefined) {
  if (!env.cronSecret) throw new HttpError(503, 'Scheduled emails need CRON_SECRET.');
  const given = Buffer.from(header ?? '');
  const expected = Buffer.from(`Bearer ${env.cronSecret}`);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    throw new HttpError(401, 'Not allowed.');
  }
}

/** Sends one user what they opted in to in Settings. Returns how many emails went out. */
async function sendScheduled(db: SupabaseClient, user: User, now: Date): Promise<number> {
  const { email_reminders, email_status, timezone } = user.user_metadata;
  const today = dayInZone(now, typeof timezone === 'string' ? timezone : undefined);
  const isMonday = new Date(`${today}T00:00:00Z`).getUTCDay() === 1;
  const wantsStatus = email_status === true && isMonday;
  if (!user.email || (email_reminders !== true && !wantsStatus)) return 0;

  const tasks = await unwrap<EmailTask[]>(db.from('tasks').select('*').eq('user_id', user.id));
  let sent = 0;
  if (email_reminders === true) {
    const reminder = reminderEmail(tasks, today, env.siteUrl);
    if (reminder) {
      await sendEmail(user.email, reminder);
      sent++;
    }
  }
  if (wantsStatus) {
    const sessions = await unwrap<EmailSession[]>(
      db.from('pomodoro_sessions').select('*').eq('user_id', user.id),
    );
    await sendEmail(user.email, statusEmail(tasks, sessions, now, env.siteUrl));
    sent++;
  }
  return sent;
}

/** Called once a day by Vercel Cron: reminders every day, the status email on Mondays. */
cron.get('/emails', async (req, res) => {
  requireCronSecret(req.headers.authorization);
  const db = adminClient();
  const now = new Date();
  let sent = 0;
  let failed = 0;

  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: PAGE_SIZE });
    if (error) throw new HttpError(502, 'The list of users could not be read.');
    for (const user of data.users) {
      try {
        sent += await sendScheduled(db, user, now);
      } catch (cause) {
        // One bad address must not stop everyone else's email.
        failed++;
        console.error('Scheduled email failed for user', user.id, cause);
      }
    }
    if (data.users.length < PAGE_SIZE) break;
  }
  res.status(failed > 0 && sent === 0 ? 502 : 200).json({ sent, failed });
});
