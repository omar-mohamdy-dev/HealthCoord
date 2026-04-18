'use client';

import { useState, useEffect, useRef } from 'react';
import { Bell, Search, X, Settings, LogOut, User, ChevronDown, CheckCheck } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi, authApi } from '@/lib/api';
import { timeAgo, getRoleLabel } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { Notification } from '@/types';

export function Topbar() {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu]         = useState(false);
  const notifRef  = useRef<HTMLDivElement>(null);
  const userRef   = useRef<HTMLDivElement>(null);
  const qc        = useQueryClient();
  const router    = useRouter();
  const user      = useAuthStore((s) => s.user);
  const logout    = useAuthStore((s) => s.logout);

  const { data: notifData } = useQuery({
    queryKey: ['notifications'],
    queryFn:  () => notificationsApi.list({ limit: 10 }),
    refetchInterval: 30000,
  });

  const markAllRead = useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const notifications: Notification[] = notifData?.data?.data || [];
  const unreadCount = notifData?.data?.meta?.unreadCount || 0;

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!notifRef.current?.contains(e.target as Node))  setShowNotifications(false);
      if (!userRef.current?.contains(e.target as Node))   setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    try { await authApi.logout(); } catch {}
    logout();
    router.push('/login');
    toast.success('Signed out successfully');
  };

  const getNotifColor = (type: string) => {
    if (type.includes('ERROR') || type.includes('DENIED'))  return 'bg-red-100 text-red-600';
    if (type.includes('APPROVED') || type.includes('DELIVERED')) return 'bg-green-100 text-green-600';
    if (type.includes('PENDING') || type.includes('WAITING'))    return 'bg-yellow-100 text-yellow-600';
    return 'bg-blue-100 text-blue-600';
  };

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0 sticky top-0 z-30">
      {/* Left — breadcrumb placeholder (pages can inject via context if needed) */}
      <div className="flex items-center gap-2">
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-400 text-sm cursor-pointer hover:bg-slate-100 hover:border-slate-300 transition-colors">
          <Search className="w-3.5 h-3.5" />
          <span className="text-xs">Quick search...</span>
          <kbd className="ml-2 text-xs bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-1.5">

        {/* ── Notification bell ── */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => { setShowNotifications(!showNotifications); setShowUserMenu(false); }}
            className={cn(
              'relative p-2 rounded-lg transition-colors',
              showNotifications ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
            )}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-12 w-80 bg-white border border-slate-200 rounded-2xl shadow-float z-50 overflow-hidden animate-scale-in">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Notifications</h3>
                  {unreadCount > 0 && (
                    <p className="text-xs text-slate-500">{unreadCount} unread</p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <button
                      onClick={() => markAllRead.mutate()}
                      className="flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700 font-medium px-2 py-1 rounded hover:bg-brand-50 transition-colors"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark all read
                    </button>
                  )}
                  <button onClick={() => setShowNotifications(false)} className="btn-icon p-1">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-12 text-center">
                    <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm text-slate-500 font-medium">All caught up!</p>
                    <p className="text-xs text-slate-400 mt-0.5">No new notifications</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={cn(
                        'px-4 py-3.5 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer',
                        !n.isRead && 'bg-brand-50/40'
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div className={cn('w-2 h-2 rounded-full mt-1.5 flex-shrink-0', !n.isRead ? 'bg-brand-500' : 'bg-transparent')} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900 leading-snug">{n.title}</p>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{n.body}</p>
                          <p className="text-xs text-slate-400 mt-1.5">{timeAgo(n.createdAt)}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {notifications.length > 0 && (
                <div className="px-4 py-3 border-t border-slate-100 bg-slate-50">
                  <button className="text-xs text-brand-600 hover:text-brand-700 font-medium w-full text-center">
                    View all notifications
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── User avatar + dropdown ── */}
        <div className="relative" ref={userRef}>
          <button
            onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifications(false); }}
            className={cn(
              'flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg transition-colors',
              showUserMenu ? 'bg-slate-100' : 'hover:bg-slate-100'
            )}
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-slate-900 leading-none">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-slate-500 leading-none mt-0.5">{getRoleLabel(user?.role || '')}</p>
            </div>
            <ChevronDown className={cn('w-3.5 h-3.5 text-slate-400 hidden md:block transition-transform', showUserMenu && 'rotate-180')} />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-12 w-56 bg-white border border-slate-200 rounded-2xl shadow-float z-50 overflow-hidden animate-scale-in">
              <div className="px-4 py-3.5 border-b border-slate-100">
                <p className="text-sm font-semibold text-slate-900">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-slate-500 mt-0.5 truncate">{user?.email}</p>
              </div>
              <div className="p-1.5">
                <Link
                  href="/settings"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <Settings className="w-4 h-4 text-slate-500" />
                  Settings
                </Link>
                <Link
                  href="/support"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <User className="w-4 h-4 text-slate-500" />
                  Support
                </Link>
              </div>
              <div className="p-1.5 border-t border-slate-100">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
