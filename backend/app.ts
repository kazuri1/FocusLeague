import express from 'express';
import { errorHandler, HttpError } from './errors.js';
import { cron, emails } from './routes/emails.js';
import { projects } from './routes/projects.js';
import { sessions } from './routes/sessions.js';
import { tasks } from './routes/tasks.js';
import { timer } from './routes/timer.js';

export const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.use('/api/projects', projects);
app.use('/api/tasks', tasks);
app.use('/api/sessions', sessions);
app.use('/api/timer', timer);
app.use('/api/emails', emails);
app.use('/api/cron', cron);

app.use(() => {
  throw new HttpError(404, 'There is nothing at this address.');
});
app.use(errorHandler);
