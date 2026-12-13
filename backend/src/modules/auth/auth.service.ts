import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { verifyFirebaseIdToken } from '../../config/firebase-admin.js';
import { prisma } from '../../config/prisma.js';
import { createRazorpayOrder, verifyRazorpaySignature } from '../../lib/razorpay.js';
import { ApiError } from '../../utils/api-error.js';
import { authRepository } from './auth.repository.js';
import type { LoginInput, RegisterInput } from './auth.schema.js';

function signToken(user: { id: string; email: string; role: 'USER' | 'ADMIN' }): string {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as Exclude<jwt.SignOptions['expiresIn'], undefined> }
  );
}

function toPublicUser(user: {
  id: string;
  name: string;
  email: string;
  passwordHash?: string | null;
  role: 'USER' | 'ADMIN';
  walletBalancePaise: number;
  createdAt: Date;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    walletBalancePaise: user.walletBalancePaise,
    hasPassword: Boolean(user.passwordHash),
    createdAt: user.createdAt,
  };
}

export const authService = {
  async register(input: RegisterInput) {
    const existing = await authRepository.findByEmail(input.email);
    if (existing) {
      throw new ApiError(409, 'Email is already registered');
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await authRepository.createUser({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    const token = signToken(user);
    return { user: toPublicUser(user), token };
  },

  async login(input: LoginInput) {
    const user = await authRepository.findByEmail(input.email);
    if (!user || !user.passwordHash) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const valid = await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const token = signToken(user);
    return { user: toPublicUser(user), token };
  },

  async loginWithGoogle(idToken: string) {
    let identity: { email: string; name: string };
    try {
      identity = await verifyFirebaseIdToken(idToken);
    } catch (err) {
      console.error('[Firebase Admin verifyIdToken error]:', err);
      throw new ApiError(401, 'Invalid Firebase ID token');
    }

    const user = await authRepository.findOrCreateGoogleUser(identity);
    const token = signToken(user);
    return { user: toPublicUser(user), token };
  },

  async setPassword(userId: string, newPassword: string, currentPassword?: string) {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    if (user.passwordHash) {
      if (!currentPassword) {
        throw new ApiError(400, 'Current password is required');
      }
      const valid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!valid) {
        throw new ApiError(401, 'Current password is incorrect');
      }
    }
    const passwordHash = await bcrypt.hash(newPassword, 10);
    const updated = await authRepository.updatePassword(userId, passwordHash);
    return { user: toPublicUser(updated) };
  },

  async updateName(userId: string, name: string) {
    const existing = await authRepository.findById(userId);
    if (!existing) {
      throw new ApiError(401, 'User not found');
    }
    const updated = await authRepository.updateName(userId, name);
    return { user: toPublicUser(updated) };
  },

  async getMe(userId: string) {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new ApiError(401, 'User not found');
    }
    return { user: toPublicUser(user) };
  },

  async createWalletOrder(userId: string, amountPaise: number) {
    if (!Number.isInteger(amountPaise) || amountPaise < 100) {
      throw new ApiError(400, 'Minimum wallet top-up is ₹1 (100 paise)');
    }
    return createRazorpayOrder(amountPaise, `wallet_${userId.slice(0, 8)}_${Date.now()}`);
  },

  async topUpWallet(
    userId: string,
    params: { amountPaise: number; orderId: string; paymentId: string; signature: string }
  ) {
    if (!Number.isInteger(params.amountPaise) || params.amountPaise < 100) {
      throw new ApiError(400, 'Minimum wallet top-up is ₹1 (100 paise)');
    }
    verifyRazorpaySignature({
      orderId: params.orderId,
      paymentId: params.paymentId,
      signature: params.signature,
    });
    const existing = await authRepository.findById(userId);
    if (!existing) {
      throw new ApiError(401, 'User not found');
    }
    const updated = await prisma.user.update({
      where: { id: userId },
      data: { walletBalancePaise: { increment: params.amountPaise } },
    });
    return { user: toPublicUser(updated) };
  },
};
