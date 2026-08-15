// ── Auth Service ─────────────────────────────────────────────────────────────
// Swap mock implementation for real API calls when backend is ready.
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ForgotPasswordRequest,
  User,
} from '@/types/auth';

const MOCK_USER: User = {
  id: '1',
  name: 'Jatin Sharma',
  email: 'jatin@example.com',
  createdAt: '2024-01-01T00:00:00Z',
};

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const authService = {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    await delay(800);
    if (
      credentials.email === 'jatin@example.com' &&
      credentials.password === 'password123'
    ) {
      return { token: 'mock-jwt-token-finwise', user: MOCK_USER };
    }
    throw new Error('Invalid email or password. Please try again.');
  },

  async register(data: RegisterRequest): Promise<LoginResponse> {
    await delay(800);
    const user: User = {
      id: '2',
      name: data.name,
      email: data.email,
      createdAt: new Date().toISOString(),
    };
    return { token: 'mock-jwt-token-finwise-new', user };
  },

  async forgotPassword(_data: ForgotPasswordRequest): Promise<void> {
    await delay(600);
    // Mock: always succeeds
  },

  async logout(): Promise<void> {
    await delay(200);
  },
};
