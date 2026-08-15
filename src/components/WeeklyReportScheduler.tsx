import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Mail,
  Send,
  CheckCircle2,
  Bell,
  Sparkles,
  RefreshCw,
  Sliders,
  FileText,
  AlertCircle,
  Loader2,
  CalendarDays,
  Timer,
  ChevronDown,
  Repeat,
} from 'lucide-react';
import { MetaAdAccount } from '../types';

interface WeeklyReportSchedulerProps {
  selectedAdAccount: MetaAdAccount | null;
  metrics: any;
  campaigns?: any[];
  onAddNotification?: (notification: any) => void;
}

export const WeeklyReportScheduler: React.FC<WeeklyReportSchedulerProps> = ({
  selectedAdAccount,
  metrics,
  campaigns,
  onAddNotification,
}) => {
  const [isEnabled, setIsEnabled] = useState<boolean>(true);
  const [isEmailNotificationEnabled, setIsEmailNotificationEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('meta_report_email_enabled');
    return saved !== null ? saved === 'true' : true;
  });

  // Frequency: 'daily' (يومي) or 'weekly' (أسبوعي)
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>(() => {
    return (localStorage.getItem('meta_report_frequency') as any) || 'weekly';
  });

  const [channel, setChannel] = useState<'email' | 'in_app' | 'both'>('both');
  const [recipientEmail, setRecipientEmail] = useState<string>(() => {
    return localStorage.getItem('meta_report_target_email') || 'ghaithsajid4@gmail.com';
  });

  // Date picker state for schedule start
  const [startDate, setStartDate] = useState<string>(() => {
    const today = new Date().toISOString().split('T')[0];
    return localStorage.getItem('meta_report_start_date') || today;
  });

  // Time picker state for precise delivery time
  const [deliveryTime, setDeliveryTime] = useState<string>(() => {
    return localStorage.getItem('meta_report_delivery_time') || '09:00';
  });

  const [dayOfWeek, setDayOfWeek] = useState<string>(() => {
    return localStorage.getItem('meta_report_day_of_week') || 'الأحد';
  });

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isSendingTest, setIsSendingTest] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
    previewUrl?: string | null;
    smtpMode?: string;
  } | null>(null);

  // Sync email & toggle preference changes to localStorage
  const handleEmailChange = (newEmail: string) => {
    setRecipientEmail(newEmail);
    localStorage.setItem('meta_report_target_email', newEmail);
  };

  const handleToggleEmailNotifications = (enabled: boolean) => {
    setIsEmailNotificationEnabled(enabled);
    localStorage.setItem('meta_report_email_enabled', String(enabled));
  };

  const handleFrequencyChange = (freq: 'daily' | 'weekly') => {
    setFrequency(freq);
    localStorage.setItem('meta_report_frequency', freq);
  };

  const handleStartDateChange = (date: string) => {
    setStartDate(date);
    localStorage.setItem('meta_report_start_date', date);
  };

  const handleTimeChange = (time: string) => {
    setDeliveryTime(time);
    localStorage.setItem('meta_report_delivery_time', time);
  };

  const handleDayOfWeekChange = (day: string) => {
    setDayOfWeek(day);
    localStorage.setItem('meta_report_day_of_week', day);
  };

  const handleSaveSchedule = async () => {
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/meta/schedule-weekly-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: recipientEmail,
          channel,
          frequency,
          startDate,
          dayOfWeek: frequency === 'weekly' ? dayOfWeek : 'يومياً',
          time: deliveryTime,
          adAccountId: selectedAdAccount?.id,
          adAccountName: selectedAdAccount?.name,
          enableSchedule: isEnabled,
          enableEmail: isEmailNotificationEnabled,
          isTestTrigger: false,
          currentMetrics: metrics,
          campaigns,
        }),
      });

      const data = await res.json();
      if (data.success) {
        const scheduleDesc =
          frequency === 'daily'
            ? `يومياً عند الساعة ${deliveryTime} بدءاً من تاريخ ${startDate}`
            : `كل يوم ${dayOfWeek} عند الساعة ${deliveryTime} بدءاً من تاريخ ${startDate}`;

        setStatusMessage({
          type: 'success',
          text: `تم حفظ إعدادات الجدولة والبريد (${recipientEmail}) بنجاح! موعد الإرسال: ${scheduleDesc}.`,
        });
      } else {
        setStatusMessage({ type: 'error', text: data.error || 'فشل حفظ إعدادات الجدولة' });
      }
    } catch (e) {
      setStatusMessage({ type: 'error', text: 'حدث خطأ أثناء الاتصال بالخادم' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendTestReportNow = async () => {
    if (!isEmailNotificationEnabled) {
      setStatusMessage({
        type: 'error',
        text: 'إرسال البريد الإلكتروني معطّل حالياً. يُرجى تفعيل مفتاح (إرسال الإشعارات عبر البريد) أولاً.',
      });
      return;
    }

    if (!recipientEmail || !recipientEmail.includes('@')) {
      setStatusMessage({
        type: 'error',
        text: 'يُرجى إدخال عنوان بريد إلكتروني صحيح ومكتمل قبل الإرسال.',
      });
      return;
    }

    setIsSendingTest(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/meta/schedule-weekly-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: recipientEmail,
          channel,
          frequency,
          startDate,
          dayOfWeek: frequency === 'weekly' ? dayOfWeek : 'يومياً',
          time: deliveryTime,
          adAccountId: selectedAdAccount?.id,
          adAccountName: selectedAdAccount?.name || 'حساب Meta الإعلاني الرئيسي',
          enableSchedule: isEnabled,
          enableEmail: isEmailNotificationEnabled,
          isTestTrigger: true,
          currentMetrics: metrics,
          campaigns,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMessage({
          type: 'success',
          text: data.message || `تم إرسال التقرير الحقيقي بنجاح إلى ${recipientEmail}!`,
          previewUrl: data.emailDelivery?.previewUrl || null,
          smtpMode: data.emailDelivery?.smtpMode,
        });

        // Trigger in-app notification
        if (onAddNotification) {
          onAddNotification({
            id: `wr_${Date.now()}`,
            type: 'WEEKLY_REPORT',
            title: `📊 تقرير الأداء المجدول: ${selectedAdAccount?.name || 'الحساب الإعلاني'}`,
            message: `إجمالي الإنفاق: $${metrics?.spend?.toFixed(2) || '0.00'} • المحادثات: ${metrics?.totalMessages || 0} • البريد: ${recipientEmail}`,
            timestamp: new Date().toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' }),
            read: false,
            priority: 'medium',
          });
        }
      } else {
        setStatusMessage({
          type: 'error',
          text: data.error || 'فشل إرسال التقرير عبر البريد. تحقق من متغيرات بيئة SMTP في ملف .env',
        });
      }
    } catch (e: any) {
      setStatusMessage({ type: 'error', text: 'حدث خطأ في الاتصال بالسيرفر أثناء إرسال البريد' });
    } finally {
      setIsSendingTest(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            جدولة وإرسال التقارير التلقائية عبر البريد (Automated Report Scheduler)
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            تحديد مواعيد وتوقيت دقيق لإرسال تقارير الأداء والإحصائيات يومياً أو أسبوعياً
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setIsEnabled(!isEnabled)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              isEnabled ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-200 text-slate-700'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isEnabled ? 'الجدولة التلقائية نشطة' : 'الجدولة التلقائية متوقفة'}</span>
          </button>
        </div>
      </div>

      {/* Email Notification Activation Toggle Switch Bar */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div
            className={`p-2.5 rounded-xl transition ${
              isEmailNotificationEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'
            }`}
          >
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <span className="font-extrabold text-slate-900 block text-xs">
              تفعيل إرسال التقارير والإشعارات عبر البريد الإلكتروني (Email Delivery)
            </span>
            <span className="text-slate-500 text-[11px] block mt-0.5">
              عند التفعيل، سيتم إرسال التقرير بتنسيق HTML متجاوب للبريد المحدد حسب التوقيت المجدول
            </span>
          </div>
        </div>

        {/* Toggle Switch UI */}
        <label className="relative inline-flex items-center cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={isEmailNotificationEnabled}
            onChange={(e) => handleToggleEmailNotifications(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-12 h-6.5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[3px] after:start-[3px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
          <span className="ms-2.5 font-black text-xs text-slate-900">
            {isEmailNotificationEnabled ? (
              <span className="text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200">
                مُفعّل (Active)
              </span>
            ) : (
              <span className="text-slate-600 bg-slate-200 px-2.5 py-1 rounded-lg">
                معطّل (Disabled)
              </span>
            )}
          </span>
        </label>
      </div>

      {/* Scheduler Form Grid with Date/Time Picker */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5 text-xs font-medium">
        {/* 1. Frequency Switcher (Daily vs Weekly) */}
        <div className="space-y-1.5 bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
          <label className="text-slate-800 font-extrabold block flex items-center gap-1.5">
            <Repeat className="w-3.5 h-3.5 text-indigo-600" /> تكرار الجدولة
          </label>
          <div className="grid grid-cols-2 gap-1 pt-0.5">
            <button
              type="button"
              onClick={() => handleFrequencyChange('daily')}
              className={`py-2 rounded-lg text-xs font-black transition border cursor-pointer ${
                frequency === 'daily'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              📅 يومياً
            </button>
            <button
              type="button"
              onClick={() => handleFrequencyChange('weekly')}
              className={`py-2 rounded-lg text-xs font-black transition border cursor-pointer ${
                frequency === 'weekly'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              🗓️ أسبوعياً
            </button>
          </div>
          <span className="text-[10px] text-slate-500 font-medium block mt-1">
            {frequency === 'daily' ? 'إرسال تقرير يومي ملخص' : 'إرسال تقرير أسبوعي شامل'}
          </span>
        </div>

        {/* 2. Date Picker (Start Date) */}
        <div className="space-y-1.5 bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
          <label className="text-slate-800 font-extrabold block flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5 text-emerald-600" /> تاريخ بدء الجدولة
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => handleStartDateChange(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold text-slate-900 outline-none focus:border-emerald-600 transition"
          />
          <span className="text-[10px] text-slate-500 font-medium block">
            يبدأ النظام بالإرسال من هذا اليوم
          </span>
        </div>

        {/* 3. Time Picker (Delivery Time) */}
        <div className="space-y-1.5 bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
          <label className="text-slate-800 font-extrabold block flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-600" /> وقت الإرسال:
            </span>
            <span className="font-mono font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
              {deliveryTime}
            </span>
          </label>
          <input
            type="time"
            value={deliveryTime}
            onChange={(e) => handleTimeChange(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold text-slate-900 outline-none focus:border-blue-600 font-mono transition"
          />
          <span className="text-[10px] text-slate-500 font-medium block">
            توقيت بغداد المحلي (GMT+3)
          </span>
        </div>

        {/* 4. Day of Week (Active in Weekly mode) or Channel */}
        {frequency === 'weekly' ? (
          <div className="space-y-1.5 bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
            <label className="text-slate-800 font-extrabold block flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-600" /> يوم الإرسال
            </label>
            <select
              value={dayOfWeek}
              onChange={(e) => handleDayOfWeekChange(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold text-slate-900 outline-none focus:border-purple-600 cursor-pointer"
            >
              <option value="الأحد">كل يوم أحد (Sunday)</option>
              <option value="الإثنين">كل يوم إثنين (Monday)</option>
              <option value="الثلاثاء">كل يوم ثلاثاء (Tuesday)</option>
              <option value="الأربعاء">كل يوم أربعاء (Wednesday)</option>
              <option value="الخميس">كل يوم خميس (Thursday)</option>
              <option value="الجمعة">كل يوم جمعة (Friday)</option>
              <option value="السبت">كل يوم سبت (Saturday)</option>
            </select>
            <span className="text-[10px] text-slate-500 font-medium block">
              يُرسل التقرير أسبوعياً في هذا اليوم
            </span>
          </div>
        ) : (
          <div className="space-y-1.5 bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
            <label className="text-slate-800 font-extrabold block flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5 text-amber-600" /> قناة التوصيل
            </label>
            <select
              value={channel}
              onChange={(e: any) => setChannel(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold text-slate-900 outline-none focus:border-amber-600 cursor-pointer"
            >
              <option value="both">البريد + المنصة</option>
              <option value="email">البريد فقط</option>
              <option value="in_app">المنصة فقط</option>
            </select>
            <span className="text-[10px] text-slate-500 font-medium block">
              طريقة استلام التقرير اليومي
            </span>
          </div>
        )}

        {/* 5. Recipient Email */}
        <div className="space-y-1.5 bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
          <label className="text-slate-800 font-extrabold block flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-blue-600" /> البريد المستلم
          </label>
          <input
            type="email"
            value={recipientEmail}
            onChange={(e) => handleEmailChange(e.target.value)}
            placeholder="ghaithsajid4@gmail.com"
            className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold text-slate-900 outline-none focus:border-blue-600 font-mono text-left transition text-xs"
          />
          <span className="text-[10px] text-slate-500 font-medium block">
            عنوان المستلم المعتمد
          </span>
        </div>
      </div>

      {/* Status Message (Success / Loading / Error) */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl text-xs font-bold space-y-2 border transition ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50/90 text-emerald-950 border-emerald-300'
              : 'bg-red-50/90 text-red-950 border-red-300'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
              )}
              {statusMessage.text}
            </span>
            <button
              onClick={() => setStatusMessage(null)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer p-1 rounded-lg transition"
            >
              ✕
            </button>
          </div>

          {statusMessage.previewUrl && (
            <div className="pt-2 border-t border-emerald-200/80 flex items-center justify-between gap-2">
              <span className="text-[11px] text-emerald-800">
                يمكنك معاينة التقرير الصادر مباشرة عبر سيرفر المعاينة التجريبي:
              </span>
              <a
                href={statusMessage.previewUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold transition inline-flex items-center gap-1 shadow-xs"
              >
                🔗 معاينة الرسالة (Ethereal Preview)
              </a>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons with Loading States */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
        <div className="text-slate-600 text-[11px] font-semibold flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          الحساب الإعلاني المستهدف: <strong className="text-slate-900 font-black">{selectedAdAccount?.name || 'الكل'}</strong>
          <span className="text-slate-400 mx-1">•</span>
          <span>
            {frequency === 'daily'
              ? `الجدولة: يومياً الساعة ${deliveryTime}`
              : `الجدولة: أسبوعياً (كل ${dayOfWeek}) الساعة ${deliveryTime}`}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Instant Send Test Email Button with Loader */}
          <button
            onClick={handleSendTestReportNow}
            disabled={isSendingTest}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 active:bg-black text-white font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSendingTest ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                <span>جاري إرسال التقرير عبر البريد...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5 text-emerald-400" />
                <span>إرسال تقرير تجريبي الآن عبر البريد</span>
              </>
            )}
          </button>

          {/* Save Schedule Settings Button */}
          <button
            onClick={handleSaveSchedule}
            disabled={isSaving}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري الحفظ...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>حفظ إعدادات التوقيت والجدولة</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
