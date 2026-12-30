import { Router } from 'express';
import { timerState } from '../schemas.js';
import { unwrap, userClient } from '../supabase.js';

export const timer = Router();

timer.get('/', async (req, res) => {
  res.json(await unwrap(userClient(req).from('timer_state').select('*').maybeSingle()));
});

timer.put('/', async (req, res) => {
  const state = timerState.parse(req.body);
  const db = userClient(req);
  // Row level security limits this to the caller's own row, and the filter is only there because
  // PostgREST refuses an update without one.
  const updated = await unwrap(
    db.from('timer_state').update(state).not('id', 'is', null).select('id'),
  );
  if (updated.length === 0) await unwrap(db.from('timer_state').insert([state]));
  res.status(204).end();
});
