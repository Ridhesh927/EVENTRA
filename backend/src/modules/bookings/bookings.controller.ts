import type { NextFunction, Request, Response } from 'express';
import { bookingsService } from './bookings.service.js';

export const bookingsController = {
  async listMine(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const bookings = await bookingsService.listForUser(req.user!.id);
      res.status(200).json({ bookings });
    } catch (err) {
      next(err);
    }
  },

  async book(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const booking = await bookingsService.book(
        req.user!.id,
        String(req.params.id),
        req.body.quantity,
        Boolean(req.body.useWallet)
      );
      res.status(201).json({ booking });
    } catch (err) {
      next(err);
    }
  },

  async cancel(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const booking = await bookingsService.cancel(req.user!.id, String(req.params.id));
      res.status(200).json({ booking });
    } catch (err) {
      next(err);
    }
  },
};
