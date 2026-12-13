import type { NextFunction, Request, Response } from 'express';

const DEFAULT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const DEFAULT_MAX_ATTEMPTS = 3;

const attemptsStore = new Map<string, number[]>();
const otpAttemptsStore = new Map<string, number[]>();

export function resetBookingRateLimiter(): void {
  attemptsStore.clear();
}

export function otpRateLimiter(req: Request, res: Response, next: NextFunction): void {
  if (process.env.NODE_ENV === 'test' && process.env.ENABLE_RATE_LIMIT_IN_TEST !== 'true') {
    next();
    return;
  }

  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
  const key = `${req.ip ?? 'unknown'}:${phone}`;
  const windowMs = 10 * 60 * 1000;
  const maxAttempts = 3;
  const now = Date.now();

  const recent = (otpAttemptsStore.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (recent.length >= maxAttempts) {
    res.status(429).json({
      error: {
        message: 'Too many OTP requests. Please try again in 10 minutes.',
      },
    });
    return;
  }

  recent.push(now);
  otpAttemptsStore.set(key, recent);
  next();
}

export function bookingRateLimiter(req: Request, res: Response, next: NextFunction): void {
  if (process.env.NODE_ENV === 'test' && process.env.ENABLE_RATE_LIMIT_IN_TEST !== 'true') {
    next();
    return;
  }

  const userId = req.user?.id;
  const targetId = String(req.params.id ?? '');
  if (!userId || !targetId) {
    next();
    return;
  }

  const windowMs = Number(process.env.BOOKING_RATE_LIMIT_WINDOW_MS ?? DEFAULT_WINDOW_MS);
  const maxAttempts = Number(process.env.BOOKING_RATE_LIMIT_MAX ?? DEFAULT_MAX_ATTEMPTS);
  const key = `${userId}:${targetId}`;
  const now = Date.now();

  const recent = (attemptsStore.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (recent.length >= maxAttempts) {
    res.status(429).json({
      error: {
        message: 'Too many booking/cancellation attempts for this event. Please try again in 10 minutes.',
      },
    });
    return;
  }

  recent.push(now);
  attemptsStore.set(key, recent);
  next();
}
