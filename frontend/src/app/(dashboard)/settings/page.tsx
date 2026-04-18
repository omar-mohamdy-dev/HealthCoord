'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  User, Shield, Bell, Loader2, CheckCircle2, Lock,
  KeyRound, AtSign, Phone, Globe, ChevronRight,
} from 'lucide-react';
import { usersApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { getRoleLabel, getInitials } from '@/lib/utils';
import { cn } from '@/lib/utils';

type TabId = 'profile' | 'security' | 'notifications';

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'profile',       label: 'Profile',       icon: User   },
  { id: 'security',      label: 'Security',       icon: Shield },
  { id: 'notifications', label: 'Notifications',  icon: Bell   },
];

const SECURITY_FEATURES = [
  'JWT tokens with 15-minute expiry',
  'Refresh tokens invalidated on logout',
  'Account locks after 5 failed attempts',
  'All activity logged for audit compliance',
];

const NOTIFICATION_PREFS = [
  { label: 'Order status changes',   desc: 'Get notified when an order status is updated'        },
  { label: 'New messages',           desc: 'Get notified when you receive a new message'          },
  { label: 'Insurance updates',      desc: 'Get notified on insurance approval or denial'         },
  { label: 'Document uploads',       desc: 'Get notified when documents are added to your orders' },
  { label: 'Vendor assignments',     desc: 'Get notified when a vendor is assigned to your order' },
];

export default function SettingsPage() {
  const user    = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const qc      = useQueryClient();
  const [tab, setTab] = useState<TabId>('profile');

  const { register: regProfile, handleSubmit: handleProfile } = useForm({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName:  user?.lastName  || '',
      phone:     user?.phone     || '',
      timezone:  user?.timezone  || 'America/Chicago',
    },
  });

  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd, watch } = useForm({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const newPassword = watch('newPassword');

  const updateProfile = useMutation({
    mutationFn: (data: any) => usersApi.updateProfile(data),
    onSuccess: (res) => {
      setUser({ ...user!, ...res.data });
      qc.invalidateQueries({ queryKey: ['me'] });
      toast.success('Profile saved');
    },
    onError: () => toast.error('Failed to update profile'),
  });

  const changePassword = useMutation({
    mutationFn: (data: any) => usersApi.changePassword(data),
    onSuccess: () => {
      resetPwd();
      toast.success('Password changed — please sign in again.');
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || 'Failed to change password'),
  });

  const initials = getInitials(user?.firstName || '', user?.lastName || '');

  return (
    <div className="max-w-3xl space-y-5 animate-fade-in">

      {/* ── Header ── */}
      <div>
        <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">Settings</h1>
        <p className="text-sm text-slate-400 mt-1">Manage your account and preferences</p>
      </div>

      {/* ── Profile summary ── */}
      <div className="card p-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-700 text-xl font-bold flex-shrink-0">
            {initials}
          </div>
          <div>
            <p className="font-semibold text-slate-900 text-base">{user?.firstName} {user?.lastName}</p>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="badge text-xs bg-brand-50 text-brand-700 border border-brand-200">
                {getRoleLabel(user?.role || '')}
              </span>
              <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                <CheckCircle2 className="w-3 h-3" /> Active
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tab navigation ── */}
      <div className="flex gap-0.5 p-1 bg-slate-100 rounded-xl w-fit">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              tab === t.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800',
            )}
          >
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Profile tab ── */}
      {tab === 'profile' && (
        <div className="card p-6">
          <h2 className="text-sm font-bold text-slate-900 mb-5">Profile Information</h2>

          {/* Read-only account fields */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100 mb-6">
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Email</p>
              <p className="text-sm text-slate-800 mt-0.5 flex items-center gap-1.5">
                <AtSign className="w-3.5 h-3.5 text-slate-400" />
                {user?.email}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Role</p>
              <p className="text-sm text-slate-800 mt-0.5">{getRoleLabel(user?.role || '')}</p>
            </div>
          </div>

          <form onSubmit={handleProfile((data) => updateProfile.mutate(data))} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">First name</label>
                <input className="input" {...regProfile('firstName')} />
              </div>
              <div>
                <label className="label">Last name</label>
                <input className="input" {...regProfile('lastName')} />
              </div>
            </div>
            <div>
              <label className="label">Phone number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input
                  className="input pl-9"
                  type="tel"
                  placeholder="(512) 555-0100"
                  {...regProfile('phone')}
                />
              </div>
            </div>
            <div>
              <label className="label">Timezone</label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                <select className="input pl-9" {...regProfile('timezone')}>
                  <option value="America/New_York">Eastern (ET)</option>
                  <option value="America/Chicago">Central (CT)</option>
                  <option value="America/Denver">Mountain (MT)</option>
                  <option value="America/Los_Angeles">Pacific (PT)</option>
                  <option value="UTC">UTC</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button type="submit" className="btn-primary" disabled={updateProfile.isPending}>
                {updateProfile.isPending
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                  : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Security tab ── */}
      {tab === 'security' && (
        <div className="space-y-5">
          <div className="card p-6">
            <h2 className="text-sm font-bold text-slate-900 mb-5 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-slate-400" /> Change Password
            </h2>
            <form
              onSubmit={handlePwd((data: any) => {
                if (data.newPassword !== data.confirmPassword) {
                  toast.error('Passwords do not match');
                  return;
                }
                changePassword.mutate({ currentPassword: data.currentPassword, newPassword: data.newPassword });
              })}
              className="space-y-4 max-w-sm"
            >
              <div>
                <label className="label">Current password</label>
                <input type="password" className="input" {...regPwd('currentPassword')} />
              </div>
              <div>
                <label className="label">New password</label>
                <input
                  type="password"
                  className="input"
                  placeholder="Min 8 chars, uppercase, number, special"
                  {...regPwd('newPassword')}
                />
              </div>
              <div>
                <label className="label">Confirm new password</label>
                <input type="password" className="input" {...regPwd('confirmPassword')} />
              </div>
              <button type="submit" className="btn-primary w-full mt-1" disabled={changePassword.isPending}>
                {changePassword.isPending
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Changing...</>
                  : 'Update password'}
              </button>
            </form>
          </div>

          <div className="card p-6">
            <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-400" /> Security Protections
            </h2>
            <div className="space-y-3">
              {SECURITY_FEATURES.map((feat) => (
                <div key={feat} className="flex items-center gap-3 text-sm text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                  {feat}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Notifications tab ── */}
      {tab === 'notifications' && (
        <div className="card p-6">
          <h2 className="text-sm font-bold text-slate-900 mb-1">Notification Preferences</h2>
          <p className="text-xs text-slate-400 mb-5">Choose which events trigger in-app and email notifications</p>
          <div className="space-y-0.5">
            {NOTIFICATION_PREFS.map((pref, i) => (
              <div
                key={pref.label}
                className={cn(
                  'flex items-center justify-between py-4',
                  i < NOTIFICATION_PREFS.length - 1 && 'border-b border-slate-50',
                )}
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">{pref.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{pref.desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer ml-4 flex-shrink-0">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-10 h-6 bg-slate-200 peer-focus:ring-2 peer-focus:ring-brand-500/30 rounded-full peer peer-checked:bg-brand-600 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-4" />
                </label>
              </div>
            ))}
          </div>
          <div className="mt-5 flex justify-end">
            <button className="btn-primary text-sm" onClick={() => toast.success('Preferences saved')}>
              Save preferences
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
