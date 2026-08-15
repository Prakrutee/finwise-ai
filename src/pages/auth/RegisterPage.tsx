// ── Register Page ─────────────────────────────────────────────────────────────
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

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data: RegisterFormValues) => {
    setLoading(true);
    setError('');
    try {
      const response = await authService.register({
        name: data.name,
        email: data.email,
        password: data.password,
      });
      setAuth(response.user, response.token);
      toast.success('Account created! Welcome to FinWise AI.');
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.message ?? 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold text-[#063737] dark:text-[#E8C9CF] mb-1">Create account</h2>
      <p className="text-sm text-[#9E9E9E] mb-6">
        Start your financial journey with FinWise AI
      </p>

      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 mb-4 flex items-start gap-2 text-sm fade-in">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="name" className="label">Full name</label>
          <input id="name" type="text" {...register('name')} className="input" placeholder="Jatin Sharma" autoComplete="name" disabled={loading} />
          {errors.name && <p className="text-xs text-red-600 mt-1" role="alert">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" {...register('email')} className="input" placeholder="you@example.com" autoComplete="email" disabled={loading} />
          {errors.email && <p className="text-xs text-red-600 mt-1" role="alert">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="password" className="label">Password</label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              {...register('password')}
              className="input pr-10"
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9E9E9E] hover:text-[#5C5C5C] transition-colors"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" aria-hidden /> : <Eye className="w-4 h-4" aria-hidden />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-red-600 mt-1" role="alert">{errors.password.message}</p>}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="label">Confirm password</label>
          <input
            id="confirmPassword"
            type="password"
            {...register('confirmPassword')}
            className="input"
            placeholder="Repeat your password"
            autoComplete="new-password"
            disabled={loading}
          />
          {errors.confirmPassword && <p className="text-xs text-red-600 mt-1" role="alert">{errors.confirmPassword.message}</p>}
        </div>

        <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2" disabled={loading}>
          {loading ? (
            <><Loader2 className="w-4 h-4 animate-spin" aria-hidden />Creating account...</>
          ) : (
            'Create account'
          )}
        </button>
      </form>

      <p className="text-center text-sm text-[#9E9E9E] mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-[#A25524] font-medium hover:underline">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
