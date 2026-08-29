// ── Auth Service — REAL API ───────────────────────────────────────────────────
// Replaces mock implementation. Calls /api/v1/auth/* on the backend.
// Justification: Required to connect login/register/logout/forgotPassword
//                forms to real authentication. No UI change.
import { apiClient } from './api';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ForgotPasswordRequest,
  User,
} from '@/types/auth';

// Map backend SafeUser to frontend User shape
function toUser(u: { id: string; name: string; email: string; role?: string; createdAt: string | Date }): User {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    createdAt: typeof u.createdAt === 'string' ? u.createdAt : u.createdAt.toISOString(),
  };
}

export const authService = {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const res = await apiClient.post<{ success: boolean; data: { accessToken: string; user: User } }>(
      '/api/v1/auth/login',
      credentials
    );
    return { token: res.data.data.accessToken, user: toUser(res.data.data.user) };
  },

  async register(data: RegisterRequest): Promise<LoginResponse> {
    const res = await apiClient.post<{ success: boolean; data: { accessToken: string; user: User } }>(
      '/api/v1/auth/register',
      data
    );
    return { token: res.data.data.accessToken, user: toUser(res.data.data.user) };
  },

  async forgotPassword(data: ForgotPasswordRequest): Promise<void> {
    await apiClient.post('/api/v1/auth/forgot-password', data);
  },

  async logout(): Promise<void> {
    // Fire and forget — clear local state regardless
    await apiClient.post('/api/v1/auth/logout').catch(() => undefined);
  },
};
