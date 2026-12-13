import bcrypt from 'bcryptjs';
import type { NextFunction, Request, Response } from 'express';
import { sendPasswordResetEmail } from '../../lib/mailer.js';
import { authRepository } from './auth.repository.js';
import { authService } from './auth.service.js';

const phoneOtpStore = new Map<string, { otp: string; expiresAt: number; attempts: number }>();
const resetOtpStore = new Map<string, { otp: string; expiresAt: number; attempts: number }>();

export const authController = {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.register(req.body);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.login(req.body);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async google(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.loginWithGoogle(req.body.idToken);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async me(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.getMe(req.user!.id);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  adminCheck(req: Request, res: Response): void {
    res.status(200).json({ ok: true, user: req.user });
  },

  async setPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.setPassword(
        req.user!.id,
        req.body.newPassword,
        req.body.currentPassword
      );
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.updateName(req.user!.id, req.body.name);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async createWalletOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const order = await authService.createWalletOrder(req.user!.id, Number(req.body?.amountPaise));
      res.status(200).json({ order });
    } catch (err) {
      next(err);
    }
  },

  async topUpWallet(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.topUpWallet(req.user!.id, {
        amountPaise: Number(req.body?.amountPaise),
        orderId: String(req.body?.orderId ?? ''),
        paymentId: String(req.body?.paymentId ?? ''),
        signature: String(req.body?.signature ?? ''),
      });
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async sendPhoneOtp(req: Request, res: Response): Promise<void> {
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    if (!/^\+?\d{10,15}$/.test(phone)) {
      res.status(400).json({ error: { message: 'Valid phone number is required' } });
      return;
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    phoneOtpStore.set(phone, { otp, expiresAt: Date.now() + 5 * 60 * 1000, attempts: 0 });

    if (process.env.NODE_ENV !== 'production') {
      console.log(`\n[EVENTRA PHONE OTP] Phone: ${phone} | OTP: ${otp}\n`);
    }

    const apiKey = process.env.FAST2SMS_API_KEY;
    if (apiKey && apiKey !== 'your_fast2sms_api_key') {
      try {
        await fetch('https://www.fast2sms.com/dev/bulkV2', {
          method: 'POST',
          headers: {
            authorization: apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            route: 'otp',
            variables_values: otp,
            numbers: phone.replace(/^\+91/, ''),
          }),
        });
      } catch (err) {
        console.warn('[EVENTRA FAST2SMS] SMS send failed, use terminal OTP:', err);
      }
    }

    res.status(200).json({ message: 'OTP generated (check backend terminal)' });
  },

  verifyPhoneOtp(req: Request, res: Response): void {
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';
    const record = phoneOtpStore.get(phone);

    if (!record || record.expiresAt < Date.now()) {
      phoneOtpStore.delete(phone);
      res.status(400).json({ error: { message: 'Invalid or expired OTP' } });
      return;
    }

    if (record.attempts >= 5) {
      phoneOtpStore.delete(phone);
      res.status(429).json({ error: { message: 'Too many OTP attempts. Request a new OTP.' } });
      return;
    }

    if (record.otp !== otp) {
      record.attempts += 1;
      res.status(400).json({ error: { message: 'Invalid or expired OTP' } });
      return;
    }

    phoneOtpStore.delete(phone);
    res.status(200).json({ verified: true });
  },

  async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      if (!email) {
        res.status(400).json({ error: { message: 'Valid email is required' } });
        return;
      }

      const user = await authRepository.findByEmail(email);
      if (user) {
        const otp = String(Math.floor(100000 + Math.random() * 900000));
        resetOtpStore.set(email, { otp, expiresAt: Date.now() + 10 * 60 * 1000, attempts: 0 });
        await sendPasswordResetEmail(email, otp);
      }

      res.status(200).json({ message: 'If that email exists, a reset code was sent.' });
    } catch (err) {
      next(err);
    }
  },

  async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';
      const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

      const record = resetOtpStore.get(email);
      if (!record || record.expiresAt < Date.now()) {
        resetOtpStore.delete(email);
        res.status(400).json({ error: { message: 'Invalid or expired reset code' } });
        return;
      }
      if (record.attempts >= 5) {
        resetOtpStore.delete(email);
        res.status(429).json({ error: { message: 'Too many attempts. Request a new code.' } });
        return;
      }
      if (record.otp !== otp) {
        record.attempts += 1;
        res.status(400).json({ error: { message: 'Invalid or expired reset code' } });
        return;
      }

      const user = await authRepository.findByEmail(email);
      if (!user) {
        res.status(404).json({ error: { message: 'User not found' } });
        return;
      }

      const passwordHash = await bcrypt.hash(newPassword, 10);
      await authRepository.updatePassword(user.id, passwordHash);
      resetOtpStore.delete(email);
      res.status(200).json({ message: 'Password reset successfully' });
    } catch (err) {
      next(err);
    }
  },
};
