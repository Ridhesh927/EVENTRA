import { prisma } from '../../config/prisma.js';

export const authRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  },

  updatePassword(id: string, passwordHash: string) {
    return prisma.user.update({ where: { id }, data: { passwordHash } });
  },

  updateName(id: string, name: string) {
    return prisma.user.update({ where: { id }, data: { name } });
  },

  createUser(data: { name: string; email: string; passwordHash: string }) {
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        role: 'USER',
      },
    });
  },

  async findOrCreateGoogleUser(data: { name: string; email: string }) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return existing;
    }
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: null,
        role: 'USER',
      },
    });
  },
};
