import type { NextFunction, Request, Response } from 'express';
import { eventsService } from './events.service.js';

export const eventsController = {
  async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const events = await eventsService.list();
      res.status(200).json({ events });
    } catch (err) {
      next(err);
    }
  },

  async search(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { q, category, venue, fromDate, toDate, minPrice, maxPrice } = req.query;
      const events = await eventsService.search({
        q: typeof q === 'string' ? q : undefined,
        category: typeof category === 'string' ? category : undefined,
        venue: typeof venue === 'string' ? venue : undefined,
        fromDate: typeof fromDate === 'string' ? new Date(fromDate) : undefined,
        toDate: typeof toDate === 'string' ? new Date(toDate) : undefined,
        minPrice: typeof minPrice === 'string' ? Number(minPrice) : undefined,
        maxPrice: typeof maxPrice === 'string' ? Number(maxPrice) : undefined,
      });
      res.status(200).json({ events });
    } catch (err) {
      next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await eventsService.create(req.body);
      res.status(201).json({ event });
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await eventsService.update(String(req.params.id), req.body);
      res.status(200).json({ event });
    } catch (err) {
      next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await eventsService.remove(String(req.params.id));
      res.status(200).json({ message: 'Event deleted' });
    } catch (err) {
      next(err);
    }
  },

  async addSeats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await eventsService.addSeats(String(req.params.id), req.body.seats);
      res.status(200).json({ event });
    } catch (err) {
      next(err);
    }
  },
};
