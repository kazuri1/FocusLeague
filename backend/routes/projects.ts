import { Router } from 'express';
import { fromPostgrest } from '../errors.js';
import { idParam, newProject } from '../schemas.js';
import { unwrap, userClient } from '../supabase.js';

export const projects = Router();

projects.get('/', async (req, res) => {
  res.json(await unwrap(userClient(req).from('projects').select('*').order('created_at')));
});

projects.post('/', async (req, res) => {
  const { description, ...project } = newProject.parse(req.body);
  const table = userClient(req).from('projects');
  const insert = (row: object) => table.insert([row]).select().single();

  let { data, error } = await insert(description ? { ...project, description } : project);
  // Databases created before descriptions were stored have no such column. See supabase/schema.sql.
  if (error?.code === 'PGRST204' && description) {
    console.warn('projects.description is missing, so the description was not saved');
    ({ data, error } = await insert(project));
  }
  if (error) throw fromPostgrest(error);
  res.status(201).json(data);
});

projects.delete('/:id', async (req, res) => {
  const { id } = idParam.parse(req.params);
  await unwrap(userClient(req).from('projects').delete().eq('id', id));
  res.status(204).end();
});
