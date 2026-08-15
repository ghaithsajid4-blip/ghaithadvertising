import React, { useState } from 'react';
import {
  Bell,
  CheckCheck,
  Trash2,
  AlertTriangle,
  Megaphone,
  Calendar,
  Sparkles,
  DollarSign,
  Info,
  ExternalLink,
  Plus,
} from 'lucide-react';
import { MetaNotification } from '../types';

interface NotificationsDropdownProps {
  notifications: MetaNotification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onClearAll: () => void;
  onSimulateNotification?: () => void;
  onSelectTab?: (tabName: string) => void;
}

export const NotificationsDropdown: React.FC<NotificationsDropdownProps> = ({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onClearAll,
  onSimulateNotification,
  onSelectTab,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<string>('ALL');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'ALL') return true;
    if (filter === 'CAMPAIGN_STATUS') return n.type === 'CAMPAIGN_STATUS';
    if (filter === 'BUDGET_ALERT') return n.type === 'BUDGET_ALERT';
    if (filter === 'WEEKLY_REPORT') return n.type === 'WEEKLY_REPORT';
    return true;
  });

  const getNotificationIcon = (type: MetaNotification['type']) => {
    switch (type) {
      case 'CAMPAIGN_STATUS':
        return <Megaphone className="w-4 h-4 text-blue-600" />;
      case 'BUDGET_ALERT':
        return <DollarSign className="w-4 h-4 text-amber-600" />;
      case 'WEEKLY_REPORT':
        return <Calendar className="w-4 h-4 text-emerald-600" />;
      case 'PERFORMANCE_INSIGHT':
        return <Sparkles className="w-4 h-4 text-purple-600" />;
      default:
        return <Info className="w-4 h-4 text-slate-600" />;
    }
  };

  const getPriorityBadge = (priority: MetaNotification['priority']) => {
    switch (priority) {
      case 'high':
        return (
          <span className="bg-red-50 text-red-700 border border-red-200 text-[10px] px-2 py-0.5 rounded-full font-bold">
            هام جداً
          </span>
        );
      case 'medium':
        return (
          <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] px-2 py-0.5 rounded-full font-bold">
            تنبيه
          </span>
        );
      default:
        return (
          <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] px-2 py-0.5 rounded-full font-bold">
            إشعار
          </span>
        );
    }
  };

  return (
    <div className="relative inline-block text-right" dir="rtl">
      {/* Bell Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl transition cursor-pointer flex items-center justify-center"
        title="التنبيهات الفورية"
      >
        <Bell className="w-5 h-5 text-slate-700" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center ring-2 ring-white animate-pulse">
            {unreadCount > 9 ? '+9' : unreadCount}
          </span>
        )}
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <>
          {/* Overlay to close on click outside */}
          <div
            className="fixed inset-0 z-40 bg-transparent"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute left-0 sm:left-auto right-auto sm:right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden text-slate-900">
            {/* Header */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-blue-400" />
                <h3 className="font-bold text-sm">التنبيهات الفورية (Real-time Meta Alerts)</h3>
                {unreadCount > 0 && (
                  <span className="bg-blue-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                    {unreadCount} جديد
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 text-xs">
                {unreadCount > 0 && (
                  <button
                    onClick={onMarkAllAsRead}
                    className="p-1 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition flex items-center gap-1 text-[11px]"
                    title="تحديد الكل كمرئي"
                  >
                    <CheckCheck className="w-3.5 h-3.5 text-blue-400" />
                  </button>
                )}
                {notifications.length > 0 && (
                  <button
                    onClick={onClearAll}
                    className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-red-400 transition"
                    title="مسح الكل"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 p-2 bg-slate-50 border-b border-slate-200 text-xs overflow-x-auto scrollbar-none font-medium">
              <button
                onClick={() => setFilter('ALL')}
                className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                  filter === 'ALL'
                    ? 'bg-blue-600 text-white font-bold'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                الكل ({notifications.length})
              </button>
              <button
                onClick={() => setFilter('CAMPAIGN_STATUS')}
                className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                  filter === 'CAMPAIGN_STATUS'
                    ? 'bg-blue-600 text-white font-bold'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                الحملات
              </button>
              <button
                onClick={() => setFilter('BUDGET_ALERT')}
                className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                  filter === 'BUDGET_ALERT'
                    ? 'bg-blue-600 text-white font-bold'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                الميزانية
              </button>
              <button
                onClick={() => setFilter('WEEKLY_REPORT')}
                className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                  filter === 'WEEKLY_REPORT'
                    ? 'bg-blue-600 text-white font-bold'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                التقارير
              </button>
            </div>

            {/* Notifications List */}
            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
              {filteredNotifications.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <Info className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs text-slate-500 font-semibold">لا توجد تنبيهات في هذا القسم حالياً.</p>
                </div>
              ) : (
                filteredNotifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => {
                      if (!notif.read) onMarkAsRead(notif.id);
                      if (notif.type === 'WEEKLY_REPORT' && onSelectTab) {
                        onSelectTab('ANALYTICS');
                      }
                    }}
                    className={`p-3 transition cursor-pointer flex items-start gap-3 ${
                      notif.read ? 'bg-white hover:bg-slate-50' : 'bg-blue-50/60 hover:bg-blue-50'
                    }`}
                  >
                    <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-xs shrink-0 mt-0.5">
                      {getNotificationIcon(notif.type)}
                    </div>

                    <div className="flex-1 space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">{notif.title}</span>
                        {getPriorityBadge(notif.priority)}
                      </div>

                      <p className="text-slate-600 font-medium leading-snug">{notif.message}</p>

                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 font-mono">
                        <span>{notif.timestamp}</span>
                        {!notif.read && (
                          <span className="w-2 h-2 rounded-full bg-blue-600 inline-block" />
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Action */}
            <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
              {onSimulateNotification && (
                <button
                  onClick={onSimulateNotification}
                  className="text-blue-700 hover:text-blue-900 font-bold flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> محاكاة إشعار حي تجريبي
                </button>
              )}
              <span className="text-[10px] text-slate-500 font-medium">Meta Marketing API v20.0</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
