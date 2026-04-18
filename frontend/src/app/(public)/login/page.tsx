'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Activity, Eye, EyeOff, Loader2 } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      const response = await authApi.login(data);
      const { accessToken, refreshToken, user } = response.data;
      setAuth(user, accessToken, refreshToken);
      toast.success(`Welcome back, ${user.firstName}!`);
      router.replace('/dashboard');
    } catch (error: any) {
      const msg = error?.response?.data?.message || 'Login failed. Please try again.';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Left — Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-brand-600 p-12 flex-col justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <span className="text-white text-xl font-bold">HealthCoord</span>
        </div>
        <div>
          <h1 className="text-4xl font-bold text-white mb-4 leading-tight">
            Your care coordination<br />platform awaits
          </h1>
          <p className="text-brand-100 text-lg">
            Streamline DME orders, insurance verification, and patient communication — all in one secure platform.
          </p>
          <div className="mt-8 space-y-3">
            {[
              'Real-time order tracking',
              'Insurance verification workflow',
              'HIPAA-aligned security',
              'Role-based access control',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-brand-100">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-300" />
                {item}
              </div>
            ))}
          </div>
        </div>
        <div className="text-brand-200 text-sm">
          © {new Date().getFullYear()} HealthCoord. HIPAA-aligned platform.
        </div>
      </div>

      {/* Right — Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Activity className="w-6 h-6 text-brand-600" />
            <span className="font-bold text-slate-900">HealthCoord</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-2">Sign in to your account</h2>
          <p className="text-slate-600 mb-8">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="text-brand-600 hover:text-brand-700 font-medium">
              Create one
            </Link>
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="label" htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                className="input"
                placeholder="you@example.com"
                autoComplete="email"
                {...register('email')}
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="label" htmlFor="password">Password</label>
                <button type="button" className="text-xs text-brand-600 hover:text-brand-700 font-medium">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="input pr-10"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  {...register('password')}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
            </div>

            <button type="submit" className="btn-primary w-full justify-center py-2.5" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          {/* Dev Quick Login */}
          {process.env.NODE_ENV === 'development' && (
            <div className="mt-6 p-4 bg-slate-100 rounded-lg">
              <p className="text-xs text-slate-500 font-medium mb-2">Dev quick-login:</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Admin', email: 'admin@healthcoord.dev', pass: 'Admin123!' },
                  { label: 'Clinic', email: 'clinic@healthcoord.dev', pass: 'Clinic123!' },
                  { label: 'Vendor', email: 'vendor@healthcoord.dev', pass: 'Vendor123!' },
                  { label: 'Patient', email: 'patient@healthcoord.dev', pass: 'Patient123!' },
                ].map((acc) => (
                  <button
                    key={acc.label}
                    type="button"
                    onClick={() => {
                      setIsLoading(true);
                      authApi.login({ email: acc.email, password: acc.pass })
                        .then((r) => {
                          const { accessToken, refreshToken, user } = r.data;
                          setAuth(user, accessToken, refreshToken);
                          router.replace('/dashboard');
                        })
                        .catch(() => toast.error('Login failed'))
                        .finally(() => setIsLoading(false));
                    }}
                    className="text-xs bg-white border border-slate-200 rounded px-2 py-1.5 hover:bg-slate-50 text-slate-700"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
