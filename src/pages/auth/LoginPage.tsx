// ── Login Page ────────────────────────────────────────────────────────────────
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthLayout from '@/layouts/AuthLayout';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    setAuthError('');
    try {
      const response = await authService.login(data);
      setAuth(response.user, response.token);
      toast.success(`Welcome back, ${response.user.name.split(' ')[0]}!`);
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setAuthError(err.message ?? 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold text-[#063737] dark:text-[#E8C9CF] mb-1">Welcome back</h2>
      <p className="text-sm text-[#9E9E9E] mb-6">
        Sign in to your FinWise account
      </p>

      {authError && (
        <div
          role="alert"
          className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/30 text-red-700 dark:text-red-300 rounded-xl p-3 mb-4 flex items-start gap-2 text-sm fade-in"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden />
          <span>{authError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Email */}
        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <input
            id="email"
            type="email"
            {...register('email')}
            className="input"
            placeholder="you@example.com"
            autoComplete="email"
            disabled={loading}
          />
          {errors.email && (
            <p className="text-xs text-red-600 mt-1" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              {...register('password')}
              className="input pr-10"
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9E9E9E] hover:text-[#5C5C5C] transition-colors"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden />
              ) : (
                <Eye className="w-4 h-4" aria-hidden />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-red-600 mt-1" role="alert">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Forgot password */}
        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm text-[#A25524] hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        {/* Submit */}
          <button
            type="submit"
            className="btn-primary w-full flex items-center justify-center gap-2 mt-1"
            disabled={loading}
          >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
              Signing in...
            </>
          ) : (
            'Sign in'
          )}
        </button>
      </form>

      <p className="text-center text-sm text-[#9E9E9E] mt-6">
        Don't have an account?{' '}
        <Link to="/register" className="text-[#A25524] font-semibold hover:underline">
          Create account
        </Link>
      </p>

      {/* Demo hint */}
      <div className="mt-4 p-3 bg-[#E8C9CF]/20 dark:bg-[#E8C9CF]/5 rounded-xl border border-[#E8C9CF]/40 dark:border-[#E8C9CF]/10">
        <p className="text-xs text-[#9E9E9E] text-center">
          <span className="font-semibold text-[#A25524]">Demo:</span>{' '}
          jatin@example.com / password123
        </p>
      </div>
    </AuthLayout>
  );
}
