import { Router } from 'express';
import { requireAuth } from '../../middleware/authenticate.js';
import { requireAdmin } from '../../middleware/authorize.js';
import { validateBody } from '../../middleware/validate.js';
import { eventsController } from './events.controller.js';
import { addSeatsSchema, createEventSchema, updateEventSchema } from './events.schema.js';

export const eventsRouter = Router();

eventsRouter.get('/search', eventsController.search);
eventsRouter.get('/', eventsController.list);

eventsRouter.post('/', requireAuth, requireAdmin, validateBody(createEventSchema), eventsController.create);
eventsRouter.put('/:id', requireAuth, requireAdmin, validateBody(updateEventSchema), eventsController.update);
eventsRouter.delete('/:id', requireAuth, requireAdmin, eventsController.remove);
eventsRouter.post(
  '/:id/add-seats',
  requireAuth,
  requireAdmin,
  validateBody(addSeatsSchema),
  eventsController.addSeats
);
