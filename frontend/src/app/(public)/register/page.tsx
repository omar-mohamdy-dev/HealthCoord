'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Activity, Loader2, Eye, EyeOff } from 'lucide-react';
import { authApi } from '@/lib/api';

const registerSchema = z.object({
  firstName: z.string().min(1, 'Required').max(50),
  lastName: z.string().min(1, 'Required').max(50),
  email: z.string().email('Invalid email'),
  password: z
    .string()
    .min(8, 'Min 8 characters')
    .regex(/(?=.*[A-Z])/, 'Must contain uppercase')
    .regex(/(?=.*[a-z])/, 'Must contain lowercase')
    .regex(/(?=.*\d)/, 'Must contain number')
    .regex(/(?=.*[@$!%*?&])/, 'Must contain special character'),
  role: z.enum(['CLINIC_USER', 'VENDOR_USER', 'PATIENT']),
  phone: z.string().optional(),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'CLINIC_USER' },
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    try {
      await authApi.register(data);
      toast.success('Account created! Your account is pending administrator approval.');
      router.push('/login');
    } catch (error: any) {
      const msg = error?.response?.data?.message || 'Registration failed.';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
      <div className="w-full max-w-lg">
        <div className="flex items-center gap-2 mb-8 justify-center">
          <Activity className="w-7 h-7 text-brand-600" />
          <span className="font-bold text-slate-900 text-xl">HealthCoord</span>
        </div>

        <div className="card p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-1">Create your account</h2>
          <p className="text-slate-600 text-sm mb-6">
            Already have an account?{' '}
            <Link href="/login" className="text-brand-600 hover:text-brand-700 font-medium">Sign in</Link>
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Role Selection */}
            <div>
              <label className="label">Account type</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'CLINIC_USER', label: 'Clinic / Provider' },
                  { value: 'VENDOR_USER', label: 'DME Vendor' },
                  { value: 'PATIENT', label: 'Patient' },
                ].map((opt) => (
                  <label key={opt.value} className="cursor-pointer">
                    <input type="radio" value={opt.value} {...register('role')} className="sr-only peer" />
                    <div className="border-2 rounded-lg p-3 text-center text-sm font-medium text-slate-600
                                    peer-checked:border-brand-500 peer-checked:bg-brand-50 peer-checked:text-brand-700
                                    border-slate-200 hover:border-slate-300 transition">
                      {opt.label}
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">First name</label>
                <input className="input" placeholder="Sarah" {...register('firstName')} />
                {errors.firstName && <p className="mt-1 text-xs text-red-600">{errors.firstName.message}</p>}
              </div>
              <div>
                <label className="label">Last name</label>
                <input className="input" placeholder="Johnson" {...register('lastName')} />
                {errors.lastName && <p className="mt-1 text-xs text-red-600">{errors.lastName.message}</p>}
              </div>
            </div>

            <div>
              <label className="label">Email address</label>
              <input type="email" className="input" placeholder="you@example.com" {...register('email')} />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <label className="label">Phone (optional)</label>
              <input type="tel" className="input" placeholder="(512) 555-0100" {...register('phone')} />
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input pr-10"
                  placeholder="Create a strong password"
                  {...register('password')}
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
              <p className="mt-1 text-xs text-slate-500">
                Min 8 characters with uppercase, lowercase, number, and special character
              </p>
            </div>

            <button type="submit" className="btn-primary w-full justify-center py-2.5 mt-2" disabled={isLoading}>
              {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating account...</> : 'Create account'}
            </button>
          </form>

          <p className="mt-4 text-xs text-center text-slate-500">
            By creating an account you agree to our Terms of Service and Privacy Policy.
            New accounts require administrator approval.
          </p>
        </div>
      </div>
    </div>
  );
}
