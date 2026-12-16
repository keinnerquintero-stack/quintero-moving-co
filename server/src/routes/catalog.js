import { Router } from 'express';
import { requireRole } from '../middleware/auth.js';
import { body, query } from '../middleware/validate.js';
import { objectId } from '../validators/common.js';
import { areaUpdateSchema, serviceSchema, serviceUpdateSchema, dateRangeQuery, dateUpdateSchema, day } from '../validators/catalog.js';
import * as catalog from '../services/catalog.js';
import { Service } from '../models/service.js';

const admin = requireRole('admin');

export function catalogRouter() {
  const r = Router();

  // Service areas (US states)
  r.get('/service-areas', async (req, res) => {
    const filter = req.query.active === 'true' ? { active: true } : {};
    res.json({ areas: await catalog.listAreas(filter) });
  });
  r.patch('/service-areas/:code', admin, body(areaUpdateSchema), async (req, res) => {
    res.json({ area: await catalog.updateArea(req.params.code, req.body) });
  });

  // Services
  r.get('/services', async (req, res) => {
    const all = req.user?.role === 'admin' && req.query.all === 'true';
    res.json({ services: await catalog.listServices(all ? {} : { active: true }) });
  });
  r.post('/services', admin, body(serviceSchema), async (req, res) => {
    res.status(201).json({ service: await Service.create(req.body) });
  });
  r.patch('/services/:id', admin, body(serviceUpdateSchema), async (req, res) => {
    res.json({ service: await catalog.updateService(objectId.parse(req.params.id), req.body) });
  });

  // Moving dates
  r.get('/moving-dates', query(dateRangeQuery), async (req, res) => {
    res.json({ days: await catalog.availability(req.validQuery.from, req.validQuery.to) });
  });
  r.patch('/moving-dates/:date', admin, body(dateUpdateSchema), async (req, res) => {
    res.json({ day: await catalog.updateDate(day.parse(req.params.date), req.body) });
  });

  return r;
}
