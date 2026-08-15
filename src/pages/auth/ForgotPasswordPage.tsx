// ── Forgot Password Page ──────────────────────────────────────────────────────
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import AuthLayout from '@/layouts/AuthLayout';
import { authService } from '@/services/authService';

const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email'),
});

type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordForm>({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = async (data: ForgotPasswordForm) => {
    setLoading(true);
    setError('');
    setSuccess(false);
    try {
      await authService.forgotPassword(data);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message ?? 'Request failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold text-[#063737] dark:text-[#E8C9CF] mb-1">Forgot password?</h2>
      <p className="text-sm text-[#9E9E9E] dark:text-[#6B8080] mb-6">
        Enter your email and we'll send you a reset link
      </p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 mb-4 flex items-start gap-2 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 rounded-lg p-3 mb-4 flex items-start gap-2 text-sm">
          <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>
            Password reset link sent to your email. Please check your inbox.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
            disabled={loading || success}
          />
          {errors.email && (
            <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
          )}
        </div>

        <button
          type="submit"
          className="btn-primary w-full"
          disabled={loading || success}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2 inline" />
              Sending...
            </>
          ) : success ? (
            'Link sent'
          ) : (
            'Send reset link'
          )}
        </button>
      </form>

      <div className="text-center mt-6">
        <Link to="/login" className="text-sm text-[#A25524] hover:underline">
          Back to login
        </Link>
      </div>
    </AuthLayout>
  );
}
