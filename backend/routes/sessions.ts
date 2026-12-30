import { Router } from 'express';
import { newSession } from '../schemas.js';
import { unwrap, userClient } from '../supabase.js';

export const sessions = Router();

sessions.get('/', async (req, res) => {
  res.json(await unwrap(userClient(req).from('pomodoro_sessions').select('*').order('created_at')));
});

sessions.post('/', async (req, res) => {
  const row = { ...newSession.parse(req.body), type: 'focus', completed: true };
  const query = userClient(req).from('pomodoro_sessions').insert([row]).select().single();
  res.status(201).json(await unwrap(query));
});
