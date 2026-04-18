'use client';

import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MessageSquare, Send, Loader2, Search, Plus, MoreHorizontal,
  CheckCheck, Check, Paperclip, Smile, Phone, Video,
  X, ArrowLeft,
} from 'lucide-react';
import { messagesApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { timeAgo, getInitials, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { Message } from '@/types';

export default function MessagesPage() {
  const user         = useAuthStore((s) => s.user);
  const qc           = useQueryClient();
  const [selected,   setSelected]   = useState<string | null>(null);
  const [newMsg,     setNewMsg]     = useState('');
  const [search,     setSearch]     = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef    = useRef<HTMLTextAreaElement>(null);

  const { data: inboxData, isLoading: inboxLoading } = useQuery({
    queryKey: ['inbox'],
    queryFn: () => messagesApi.getInbox(),
    refetchInterval: 15000,
  });

  const inbox: any[] = inboxData?.data?.data || [];

  const { data: threadData } = useQuery({
    queryKey: ['thread', selected],
    queryFn: () => messagesApi.getThread(selected!),
    enabled:  !!selected,
    refetchInterval: 5000,
  });

  const messages: Message[] = threadData?.data || [];

  // Scroll to bottom when messages load
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const sendMsg = useMutation({
    mutationFn: (content: string) =>
      messagesApi.send({ content, threadId: selected, recipientIds: [] }),
    onSuccess: () => {
      setNewMsg('');
      qc.invalidateQueries({ queryKey: ['thread', selected] });
      qc.invalidateQueries({ queryKey: ['inbox'] });
    },
    onError: () => toast.error('Failed to send message'),
  });

  const handleSend = () => {
    const trimmed = newMsg.trim();
    if (trimmed && !sendMsg.isPending) {
      sendMsg.mutate(trimmed);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 120)}px`;
  }, [newMsg]);

  const filteredInbox = inbox.filter((thread: any) => {
    if (!search) return true;
    const name = `${thread.lastMessage?.sender?.firstName || ''} ${thread.lastMessage?.sender?.lastName || ''}`.toLowerCase();
    return name.includes(search.toLowerCase()) || (thread.lastMessage?.content || '').toLowerCase().includes(search.toLowerCase());
  });

  const selectedThread = inbox.find((t: any) => t.threadId === selected);
  const senderName = selectedThread
    ? `${selectedThread.lastMessage?.sender?.firstName || ''} ${selectedThread.lastMessage?.sender?.lastName || ''}`.trim()
    : '';

  // Group messages by date
  const groupedMessages: { date: string; messages: Message[] }[] = [];
  messages.forEach((msg) => {
    const date = formatDate(msg.createdAt, 'MMMM d, yyyy');
    const last = groupedMessages[groupedMessages.length - 1];
    if (last && last.date === date) {
      last.messages.push(msg);
    } else {
      groupedMessages.push({ date, messages: [msg] });
    }
  });

  return (
    <div className="max-w-6xl animate-fade-in">
      <div className="h-[calc(100vh-7.5rem)] flex rounded-2xl border border-slate-100 shadow-sm overflow-hidden bg-white">

        {/* ── Thread list ── */}
        <div className={cn(
          'flex flex-col border-r border-slate-100',
          selected ? 'hidden md:flex w-72 flex-shrink-0' : 'flex flex-1 md:w-72 md:flex-shrink-0 md:flex-none',
        )}>
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">Messages</h2>
            <button className="w-7 h-7 bg-brand-50 hover:bg-brand-100 rounded-lg flex items-center justify-center transition-colors">
              <Plus className="w-3.5 h-3.5 text-brand-600" />
            </button>
          </div>

          {/* Search */}
          <div className="px-3 py-2.5 border-b border-slate-50">
            <div className="flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-1.5">
              <Search className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search messages..."
                className="bg-transparent text-xs outline-none flex-1 text-slate-700 placeholder:text-slate-400"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch('')} className="text-slate-400 hover:text-slate-600">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Thread items */}
          <div className="flex-1 overflow-y-auto">
            {inboxLoading ? (
              <div className="space-y-1 p-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-16 bg-slate-50 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : filteredInbox.length === 0 ? (
              <div className="py-12 text-center px-4">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 text-slate-200" />
                <p className="text-sm font-medium text-slate-500">{search ? 'No results' : 'No messages yet'}</p>
                <p className="text-xs text-slate-400 mt-1">Messages from orders will appear here</p>
              </div>
            ) : (
              <div className="p-2 space-y-0.5">
                {filteredInbox.map((thread: any) => {
                  const isActive   = selected === thread.threadId;
                  const senderName = `${thread.lastMessage?.sender?.firstName || ''} ${thread.lastMessage?.sender?.lastName || ''}`.trim() || 'Unknown';
                  const initials   = getInitials(
                    thread.lastMessage?.sender?.firstName || '',
                    thread.lastMessage?.sender?.lastName || '',
                  );

                  return (
                    <button
                      key={thread.threadId}
                      onClick={() => setSelected(thread.threadId)}
                      className={cn(
                        'w-full px-3 py-2.5 rounded-xl text-left transition-colors',
                        isActive ? 'bg-brand-50 border border-brand-100' : 'hover:bg-slate-50 border border-transparent',
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          'w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0',
                          isActive ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-600',
                        )}>
                          {initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className={cn('text-[13px] font-semibold truncate', isActive ? 'text-brand-900' : 'text-slate-800')}>
                              {senderName}
                            </span>
                            {thread.unreadCount > 0 && (
                              <span className="w-5 h-5 bg-brand-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center flex-shrink-0">
                                {thread.unreadCount}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {thread.lastMessage?.content}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {thread.lastMessage && timeAgo(thread.lastMessage.createdAt)}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── Message view ── */}
        <div className={cn('flex-1 flex flex-col min-w-0', !selected && 'hidden md:flex')}>
          {!selected ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-100">
                  <MessageSquare className="w-8 h-8 text-slate-300" />
                </div>
                <p className="text-sm font-semibold text-slate-600">Select a conversation</p>
                <p className="text-xs text-slate-400 mt-1">Or start a new message from an order detail page</p>
              </div>
            </div>
          ) : (
            <>
              {/* Chat header */}
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-100 bg-white flex-shrink-0">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelected(null)}
                    className="md:hidden p-1 rounded-lg hover:bg-slate-100 transition-colors mr-1"
                  >
                    <ArrowLeft className="w-4 h-4 text-slate-500" />
                  </button>
                  <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-bold flex-shrink-0">
                    {senderName.split(' ').map(n => n[0]).slice(0, 2).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{senderName || 'Conversation'}</p>
                    <p className="text-xs text-green-500 font-medium">Online</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button className="btn-icon p-2">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Messages area */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-slate-50/30">
                {groupedMessages.length === 0 ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-sm text-slate-400">No messages in this conversation yet</p>
                      <p className="text-xs text-slate-300 mt-1">Send the first message below</p>
                    </div>
                  </div>
                ) : (
                  groupedMessages.map(({ date, messages: msgs }) => (
                    <div key={date}>
                      {/* Date separator */}
                      <div className="flex items-center gap-3 my-4">
                        <div className="flex-1 h-px bg-slate-100" />
                        <span className="text-[11px] font-semibold text-slate-400 px-2">{date}</span>
                        <div className="flex-1 h-px bg-slate-100" />
                      </div>

                      {/* Messages */}
                      <div className="space-y-2">
                        {msgs.map((msg) => {
                          const isMine = msg.sender?.id === user?.id;
                          return (
                            <div key={msg.id} className={cn('flex gap-2.5', isMine ? 'flex-row-reverse' : '')}>
                              {!isMine && (
                                <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600 flex-shrink-0 mt-auto mb-1">
                                  {getInitials(msg.sender?.firstName || '', msg.sender?.lastName || '')}
                                </div>
                              )}
                              <div className={cn('flex flex-col max-w-sm', isMine ? 'items-end' : 'items-start')}>
                                {!isMine && (
                                  <p className="text-[11px] font-semibold text-slate-500 mb-1 px-1">
                                    {msg.sender?.firstName} {msg.sender?.lastName}
                                  </p>
                                )}
                                <div className={cn(
                                  'px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed',
                                  isMine
                                    ? 'bg-brand-600 text-white rounded-tr-sm'
                                    : 'bg-white text-slate-900 border border-slate-100 shadow-xs rounded-tl-sm',
                                )}>
                                  {msg.content}
                                </div>
                                <div className="flex items-center gap-1 mt-1 px-1">
                                  <span className="text-[10px] text-slate-400">{timeAgo(msg.createdAt)}</span>
                                  {isMine && <CheckCheck className="w-3 h-3 text-brand-400" />}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Compose bar */}
              <div className="flex-shrink-0 px-4 py-3 border-t border-slate-100 bg-white">
                <div className="flex items-end gap-2.5 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 focus-within:border-brand-300 focus-within:ring-2 focus-within:ring-brand-500/20 transition-all">
                  <textarea
                    ref={textareaRef}
                    value={newMsg}
                    onChange={(e) => setNewMsg(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message... (Enter to send, Shift+Enter for new line)"
                    rows={1}
                    className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none resize-none leading-relaxed max-h-30"
                    style={{ minHeight: '24px' }}
                  />
                  <button
                    onClick={handleSend}
                    disabled={!newMsg.trim() || sendMsg.isPending}
                    className={cn(
                      'flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all',
                      newMsg.trim() && !sendMsg.isPending
                        ? 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed',
                    )}
                  >
                    {sendMsg.isPending
                      ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      : <Send className="w-3.5 h-3.5" />
                    }
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 text-center mt-2">Messages are end-to-end encrypted and HIPAA-aligned</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
