import React from 'react';
import { Bell, CheckCheck, Flame, Trash2, X } from 'lucide-react';
import { NotificationItem, NotificationPrefs } from '../types';
import { REMINDER_SLOTS } from '../data/questions';

interface NotificationDrawerProps {
  open: boolean;
  notifications: NotificationItem[];
  prefs: NotificationPrefs;
  onClose: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onSendTestNotification: () => void;
  onOpenSettings: () => void;
}

function formatRelative(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return 'Just now';
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  open,
  notifications,
  prefs,
  onClose,
  onMarkAllRead,
  onClearAll,
  onSendTestNotification,
  onOpenSettings,
}) => {
  if (!open) return null;

  const slot = REMINDER_SLOTS[prefs.reminderSlot];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="h-full w-full max-w-md bg-[#0D1326] border-l border-[#3B82F6]/25 flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Notification Center"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-[#60A5FA]" />
            <h2 className="text-base font-bold text-white">Notification Center</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Daily Reminder Summary */}
        <div className="px-5 py-4 border-b border-white/10 bg-[#111827]/60">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-400">Daily Study Reminder</p>
              <p className="mt-0.5 text-sm font-semibold text-white">
                {prefs.enabled ? `${slot.label} · ${slot.timeLabel}` : 'Paused'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSettings();
              }}
              className="min-h-[38px] px-3.5 rounded-lg bg-[#1E3A8A]/40 border border-[#3B82F6]/35 text-xs font-medium text-[#93C5FD] hover:text-white hover:bg-[#1E3A8A]/70 transition-colors cursor-pointer whitespace-nowrap"
            >
              Configure
            </button>
          </div>
          <button
            type="button"
            onClick={onSendTestNotification}
            className="mt-3 w-full min-h-[42px] rounded-xl bg-[#3B82F6]/15 border border-[#3B82F6]/35 text-xs font-semibold text-[#93C5FD] hover:bg-[#3B82F6]/25 transition-colors cursor-pointer"
          >
            Send Test Notification Now
          </button>
        </div>

        {/* Controls */}
        {notifications.length > 0 && (
          <div className="flex items-center justify-between px-5 py-2.5 border-b border-white/5">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white min-h-[36px] cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark all read
            </button>
            <button
              type="button"
              onClick={onClearAll}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-red-400 min-h-[36px] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear all
            </button>
          </div>
        )}

        {/* Notification List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Bell className="w-10 h-10 text-slate-600 mb-3" />
              <p className="text-sm font-medium text-slate-300">All caught up</p>
              <p className="mt-1 text-xs text-slate-500 max-w-xs">
                Use the Test Notification button above or enable daily reminders in Profile.
              </p>
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border transition-colors ${
                  item.read
                    ? 'bg-[#111827]/50 border-white/5'
                    : 'bg-[#1E3A8A]/20 border-[#3B82F6]/35'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 h-8 w-8 rounded-xl bg-[#1E3A8A]/45 flex items-center justify-center shrink-0">
                    {item.type === 'streak' || item.type === 'reminder' ? (
                      <Flame className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Bell className="w-4 h-4 text-[#60A5FA]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-white truncate">
                        {item.title}
                      </h3>
                      <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                        {formatRelative(item.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
