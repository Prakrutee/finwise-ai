// ── Security Tests ────────────────────────────────────────────────────────────
// Adversarial tests: IDOR, privilege escalation, injection, tampered tokens.
import { request, createTestUser, cleanupByEmail, getAuthToken } from './helpers';

const USER_A_EMAIL = 'security-user-a@finwise.test';
const USER_B_EMAIL = 'security-user-b@finwise.test';
const PASSWORD = 'Security@12345';

let tokenA: string;
let tokenB: string;
let txAId: string;

beforeAll(async () => {
  await cleanupByEmail(USER_A_EMAIL);
  await cleanupByEmail(USER_B_EMAIL);

  await createTestUser(USER_A_EMAIL, 'User A', PASSWORD);
  await createTestUser(USER_B_EMAIL, 'User B', PASSWORD);

  tokenA = await getAuthToken(USER_A_EMAIL, PASSWORD);
  tokenB = await getAuthToken(USER_B_EMAIL, PASSWORD);

  // Create a transaction for User A
  const res = await request
    .post('/api/v1/transactions')
    .set('Authorization', `Bearer ${tokenA}`)
    .send({
      date: '2024-09-01', description: 'User A Transaction',
      category: 'food', amount: 100, type: 'expense', paymentMethod: 'upi',
    });
  txAId = res.body?.data?.id;
});

afterAll(async () => {
  await cleanupByEmail(USER_A_EMAIL);
  await cleanupByEmail(USER_B_EMAIL);
});

describe('IDOR / Multi-user isolation', () => {
  it('User A can access their own transactions', async () => {
    const res = await request
      .get('/api/v1/transactions')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(200);
    const ids = res.body.data.items.map((t: { id: string }) => t.id);
    expect(ids).toContain(txAId);
  });

  it('User B cannot see User A transactions', async () => {
    const res = await request
      .get('/api/v1/transactions')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(res.status).toBe(200);
    const ids = res.body.data.items.map((t: { id: string }) => t.id);
    expect(ids).not.toContain(txAId);
  });

  it('User B cannot delete User A transaction (IDOR check)', async () => {
    const res = await request
      .delete(`/api/v1/transactions/${txAId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(res.status).toBe(404); // Not found — not forbidden (don't reveal existence)
  });

  it('User B cannot access User A affordability history', async () => {
    // Create a check for User A
    const checkRes = await request
      .post('/api/v1/affordability/check')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ itemName: 'Test Item', itemPrice: 1000, category: 'shopping', isRecurring: false });
    const checkId = checkRes.body?.data?.id;

    if (checkId) {
      const res = await request
        .get(`/api/v1/affordability/history/${checkId}`)
        .set('Authorization', `Bearer ${tokenB}`);
      expect(res.status).toBe(404);
    }
  });
});

describe('Authentication bypass attempts', () => {
  it('should reject requests with no token', async () => {
    const endpoints = [
      '/api/v1/transactions',
      '/api/v1/budgets',
      '/api/v1/loans',
      '/api/v1/goals',
      '/api/v1/analytics/summary',
      '/api/v1/dashboard/summary',
      '/api/v1/financial-health',
    ];
    for (const ep of endpoints) {
      const res = await request.get(ep);
      expect(res.status).toBe(401);
    }
  });

  it('should reject requests with a fake token', async () => {
    const res = await request
      .get('/api/v1/transactions')
      .set('Authorization', 'Bearer fake.jwt.token');
    expect(res.status).toBe(401);
  });

  it('should reject a token with wrong signature', async () => {
    // Valid structure but wrong secret
    const tamperedToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbnl1c2VyaWQiLCJyb2xlIjoiQURNSU4iLCJ0eXBlIjoiYWNjZXNzIiwiaWF0IjoxNjAwMDAwMDAwfQ.wrongsignature';
    const res = await request
      .get('/api/v1/transactions')
      .set('Authorization', `Bearer ${tamperedToken}`);
    expect(res.status).toBe(401);
  });
});

describe('Input validation / injection protection', () => {
  it('should reject SQL injection in transaction description', async () => {
    const res = await request
      .post('/api/v1/transactions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        date: '2024-01-01',
        description: "'; DROP TABLE users; --",
        category: 'food',
        amount: 100,
        type: 'expense',
        paymentMethod: 'upi',
      });
    // Should either succeed (prisma parameterized) or fail validation — but NOT crash
    expect([200, 201, 400]).toContain(res.status);
    // Response should never expose SQL errors
    expect(JSON.stringify(res.body)).not.toMatch(/SQL|syntax error|relation/i);
  });

  it('should reject negative amounts', async () => {
    const res = await request
      .post('/api/v1/transactions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        date: '2024-01-01',
        description: 'Test',
        category: 'food',
        amount: -100,
        type: 'expense',
        paymentMethod: 'upi',
      });
    expect(res.status).toBe(400);
  });

  it('should reject excessively large payloads', async () => {
    const bigPayload = { message: 'x'.repeat(200_000) };
    const res = await request
      .post('/api/v1/ai/chat')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(bigPayload);
    // Should be rejected — either 413 (payload too large) or 400
    expect([400, 413]).toContain(res.status);
  });
});

describe('Error response safety', () => {
  it('should not expose stack traces in error responses', async () => {
    const res = await request
      .get('/api/v1/transactions/not-a-valid-uuid')
      .set('Authorization', `Bearer ${tokenA}`);
    const body = JSON.stringify(res.body);
    expect(body).not.toMatch(/Error\s*at\s/); // No stack trace
    expect(body).not.toMatch(/node_modules/);
    expect(body).not.toMatch(/prisma/i);
  });
});
