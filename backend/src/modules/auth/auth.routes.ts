import { Router } from 'express';
import { requireAuth } from '../../middleware/authenticate.js';
import { requireAdmin } from '../../middleware/authorize.js';
import { otpRateLimiter } from '../../middleware/rate-limit.js';
import { validateBody } from '../../middleware/validate.js';
import { authController } from './auth.controller.js';
import { googleAuthSchema, loginSchema, registerSchema } from './auth.schema.js';

export const authRouter = Router();

authRouter.post('/register', validateBody(registerSchema), authController.register);
authRouter.post('/login', validateBody(loginSchema), authController.login);
authRouter.post('/google', validateBody(googleAuthSchema), authController.google);
authRouter.get('/me', requireAuth, authController.me);
authRouter.get('/admin-check', requireAuth, requireAdmin, authController.adminCheck);
authRouter.post('/set-password', requireAuth, authController.setPassword);
authRouter.put('/profile', requireAuth, authController.updateProfile);
authRouter.post('/wallet/order', requireAuth, authController.createWalletOrder);
authRouter.post('/wallet/topup', requireAuth, authController.topUpWallet);
authRouter.post('/send-phone-otp', otpRateLimiter, authController.sendPhoneOtp);
authRouter.post('/verify-phone-otp', otpRateLimiter, authController.verifyPhoneOtp);
authRouter.post('/forgot-password', authController.forgotPassword);
authRouter.post('/reset-password', authController.resetPassword);
