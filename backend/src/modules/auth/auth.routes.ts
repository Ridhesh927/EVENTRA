import { Router } from 'express';
import { requireAuth } from '../../middleware/authenticate.js';
import { requireAdmin } from '../../middleware/authorize.js';
import { validateBody } from '../../middleware/validate.js';
import { authController } from './auth.controller.js';
import { loginSchema, registerSchema } from './auth.schema.js';

export const authRouter = Router();

authRouter.post('/register', validateBody(registerSchema), authController.register);
authRouter.post('/login', validateBody(loginSchema), authController.login);
authRouter.get('/me', requireAuth, authController.me);
authRouter.get('/admin-check', requireAuth, requireAdmin, authController.adminCheck);
authRouter.post('/send-phone-otp', authController.sendPhoneOtp);
authRouter.post('/verify-phone-otp', authController.verifyPhoneOtp);
