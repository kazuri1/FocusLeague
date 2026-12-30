import { Router } from 'express';
import { deleteTasks, idParam, newTask, taskPatch } from '../schemas.js';
import { unwrap, userClient } from '../supabase.js';

export const tasks = Router();

tasks.get('/', async (req, res) => {
  const query = userClient(req).from('tasks').select('*').order('created_at', { ascending: false });
  res.json(await unwrap(query));
});

tasks.post('/', async (req, res) => {
  const row = { ...newTask.parse(req.body), completed_pomodoros: 0, is_completed: false };
  res.status(201).json(await unwrap(userClient(req).from('tasks').insert([row]).select().single()));
});

tasks.patch('/:id', async (req, res) => {
  const { id } = idParam.parse(req.params);
  const patch = taskPatch.parse(req.body);
  res.json(
    await unwrap(userClient(req).from('tasks').update(patch).eq('id', id).select().single()),
  );
});

tasks.post('/delete', async (req, res) => {
  const { ids } = deleteTasks.parse(req.body);
  await unwrap(userClient(req).from('tasks').delete().in('id', ids));
  res.status(204).end();
});
