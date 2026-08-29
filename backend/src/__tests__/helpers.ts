// ── Test Helpers ──────────────────────────────────────────────────────────────
// Shared utilities for integration and unit tests.
import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';
import supertest from 'supertest';
import { createApp } from '../app';

export const testPrisma = new PrismaClient({
  datasources: {
    db: { url: process.env.DATABASE_TEST_URL ?? process.env.DATABASE_URL },
  },
});

export const testApp = createApp();
export const request = supertest(testApp);

export async function createTestUser(
  email = 'test@finwise.test',
  name = 'Test User',
  password = 'Test@12345'
) {
  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id, memoryCost: 65536, timeCost: 3, parallelism: 1,
  });
  return testPrisma.user.create({ data: { email, name, passwordHash } });
}

export async function getAuthToken(email: string, password: string): Promise<string> {
  const res = await request
    .post('/api/v1/auth/login')
    .send({ email, password });
  if (!res.body?.data?.accessToken) {
    throw new Error(`Failed to get auth token for ${email}: ${JSON.stringify(res.body)}`);
  }
  return res.body.data.accessToken;
}

export async function cleanupUser(userId: string) {
  await testPrisma.user.delete({ where: { id: userId } }).catch(() => null);
}

export async function cleanupByEmail(email: string) {
  await testPrisma.user.deleteMany({ where: { email } });
}
