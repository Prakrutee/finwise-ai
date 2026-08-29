// ── Auth Integration Tests ────────────────────────────────────────────────────
import { request, cleanupByEmail } from './helpers';

const TEST_EMAIL = 'auth-test@finwise.test';
const TEST_PASSWORD = 'Test@12345';
const TEST_NAME = 'Auth Test User';

afterAll(async () => {
  await cleanupByEmail(TEST_EMAIL);
});

describe('POST /api/v1/auth/register', () => {
  it('should register a new user', async () => {
    const res = await request
      .post('/api/v1/auth/register')
      .send({ name: TEST_NAME, email: TEST_EMAIL, password: TEST_PASSWORD });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.user.email).toBe(TEST_EMAIL);
    // Never return passwordHash
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('should reject duplicate email', async () => {
    const res = await request
      .post('/api/v1/auth/register')
      .send({ name: TEST_NAME, email: TEST_EMAIL, password: TEST_PASSWORD });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('should reject weak password (no uppercase)', async () => {
    const res = await request
      .post('/api/v1/auth/register')
      .send({ name: TEST_NAME, email: 'new@finwise.test', password: 'password1' });
    expect(res.status).toBe(400);
  });

  it('should reject password shorter than 8 chars', async () => {
    const res = await request
      .post('/api/v1/auth/register')
      .send({ name: TEST_NAME, email: 'new2@finwise.test', password: 'Ab1' });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/v1/auth/login', () => {
  it('should login with correct credentials', async () => {
    const res = await request
      .post('/api/v1/auth/login')
      .send({ email: TEST_EMAIL, password: TEST_PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
    // HttpOnly cookie should be set
    expect(res.headers['set-cookie']).toBeDefined();
  });

  it('should reject wrong password', async () => {
    const res = await request
      .post('/api/v1/auth/login')
      .send({ email: TEST_EMAIL, password: 'WrongPass123' });
    expect(res.status).toBe(401);
    // Same error whether email exists or not (no enumeration)
    expect(res.body.error.message).toBe('Invalid email or password.');
  });

  it('should reject non-existent email with same message (enumeration prevention)', async () => {
    const res = await request
      .post('/api/v1/auth/login')
      .send({ email: 'notexist@finwise.test', password: 'WrongPass123' });
    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe('Invalid email or password.');
  });
});

describe('GET /api/v1/auth/me', () => {
  it('should return current user with valid token', async () => {
    const loginRes = await request
      .post('/api/v1/auth/login')
      .send({ email: TEST_EMAIL, password: TEST_PASSWORD });
    const token = loginRes.body.data.accessToken;

    const res = await request
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(TEST_EMAIL);
  });

  it('should reject request without token', async () => {
    const res = await request.get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });

  it('should reject request with tampered token', async () => {
    const res = await request
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbiJ9.fake');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/v1/auth/forgot-password', () => {
  it('should always return 200 regardless of email existence', async () => {
    const res1 = await request
      .post('/api/v1/auth/forgot-password')
      .send({ email: TEST_EMAIL });
    expect(res1.status).toBe(200);

    const res2 = await request
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'definitely_not_exists@finwise.test' });
    expect(res2.status).toBe(200);
    // Same response structure — no enumeration
    expect(res1.body.success).toBe(res2.body.success);
  });
});
