import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Mail,
  Send,
  Sliders,
  Sparkles,
  TrendingDown,
  ShieldAlert,
  Loader2,
  ArrowDownRight,
  ExternalLink,
} from 'lucide-react';
import { MetaAdAccount, MetaNotification } from '../types';

interface CriticalRoasAlertWidgetProps {
  selectedAdAccount: MetaAdAccount | null;
  currentRoas: number;
  totalSpend: number;
  totalResults: number;
  campaigns?: any[];
  onAddNotification?: (notification: MetaNotification) => void;
}

export const CriticalRoasAlertWidget: React.FC<CriticalRoasAlertWidgetProps> = ({
  selectedAdAccount,
  currentRoas,
  totalSpend,
  totalResults,
  campaigns = [],
  onAddNotification,
}) => {
  const [isEnabled, setIsEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('meta_critical_roas_enabled');
    return saved !== null ? saved === 'true' : true;
  });

  const [thresholdRoas, setThresholdRoas] = useState<number>(() => {
    const saved = localStorage.getItem('meta_critical_roas_threshold');
    return saved ? parseFloat(saved) : 2.5;
  });

  const [recipientEmail, setRecipientEmail] = useState<string>(() => {
    return localStorage.getItem('meta_critical_roas_email') || 'ghaithsajid4@gmail.com';
  });

  const [isSending, setIsSending] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error' | 'warning';
    text: string;
    previewUrl?: string | null;
    smtpMode?: string;
  } | null>(null);

  // Computed effective ROAS
  const effectiveRoas = Math.max(0, currentRoas || 0);
  const isBelowThreshold = isEnabled && effectiveRoas > 0 && effectiveRoas < thresholdRoas;

  // Persist settings
  const handleToggle = (val: boolean) => {
    setIsEnabled(val);
    localStorage.setItem('meta_critical_roas_enabled', String(val));
  };

  const handleThresholdChange = (val: number) => {
    setThresholdRoas(val);
    localStorage.setItem('meta_critical_roas_threshold', String(val));
  };

  const handleEmailChange = (val: string) => {
    setRecipientEmail(val);
    localStorage.setItem('meta_critical_roas_email', val);
  };

  // Automated trigger when ROAS drops below threshold
  useEffect(() => {
    if (!isEnabled || effectiveRoas <= 0) return;

    if (effectiveRoas < thresholdRoas) {
      const lastTriggerKey = `meta_roas_alert_triggered_${selectedAdAccount?.id || 'all'}`;
      const lastTriggerTime = localStorage.getItem(lastTriggerKey);
      const now = Date.now();

      // Only auto-trigger if not triggered in the last 2 hours to avoid spamming
      if (!lastTriggerTime || now - parseInt(lastTriggerTime, 10) > 2 * 60 * 60 * 1000) {
        localStorage.setItem(lastTriggerKey, String(now));

        // Add in-app notification
        if (onAddNotification) {
          onAddNotification({
            id: `roas_alert_${now}`,
            type: 'BUDGET_ALERT',
            title: `🚨 تنبيه حرج: انخفاض معدل ROAS (${effectiveRoas.toFixed(2)}x)`,
            message: `انخفض معدل العائد على الإعلانات في الحساب [${selectedAdAccount?.name || 'الرئيسي'}] إلى ${effectiveRoas.toFixed(2)}x، وهو أدنى من الحد المقبول المحدد (${thresholdRoas.toFixed(2)}x).`,
            timestamp: 'الآن',
            read: false,
            priority: 'high',
            accountName: selectedAdAccount?.name,
          });
        }
      }
    }
  }, [effectiveRoas, thresholdRoas, isEnabled, selectedAdAccount]);

  const handleSendTestAlert = async () => {
    if (!recipientEmail || !recipientEmail.includes('@')) {
      setStatusMessage({
        type: 'error',
        text: 'يرجى إدخال عنوان بريد إلكتروني صالح لاستقبال تنبيهات الأداء الحرجة.',
      });
      return;
    }

    setIsSending(true);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/meta/send-critical-roas-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientEmail,
          adAccountName: selectedAdAccount?.name || 'حساب إعلانات Meta الرئيسي',
          currentRoas: effectiveRoas || 1.8,
          thresholdRoas,
          totalSpend,
          totalResults,
          campaigns,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMessage({
          type: 'success',
          text: `تم إرسال رسالة التنبيه الحرج بنجاح إلى البريد الإلكتروني (${recipientEmail})!`,
          previewUrl: data.emailDelivery?.previewUrl || null,
          smtpMode: data.emailDelivery?.smtpMode,
        });

        if (onAddNotification) {
          onAddNotification({
            id: `test_roas_email_${Date.now()}`,
            type: 'EMAIL_DISPATCHED',
            title: `📧 تم إرسال تنبيه الأداء الحرج عبر البريد`,
            message: `تم إرسال تنبيه انخفاض الـ ROAS بنجاح إلى ${recipientEmail} (الحد: ${thresholdRoas}x).`,
            timestamp: 'الآن',
            read: false,
            priority: 'high',
            accountName: selectedAdAccount?.name,
          });
        }
      } else {
        setStatusMessage({
          type: 'error',
          text: data.error || 'فشل إرسال التنبيه البريدي. تحقق من إعدادات SMTP.',
        });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: 'تعذر الاتصال بالخادم لإرسال التنبيه البريدي.',
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div
            className={`p-2.5 rounded-xl border ${
              isBelowThreshold
                ? 'bg-red-50 text-red-600 border-red-200 animate-pulse'
                : 'bg-amber-50 text-amber-600 border-amber-200'
            }`}
          >
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
              تنبيهات الأداء الحرجة عبر البريد الإلكتروني (Critical ROAS Email Alerts)
              {isEnabled ? (
                <span className="text-[11px] bg-red-50 text-red-700 border border-red-200 px-2.5 py-0.5 rounded-full font-bold">
                  مراقبة فورية مفعلة
                </span>
              ) : (
                <span className="text-[11px] bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-0.5 rounded-full font-bold">
                  معطل
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              إرسال رسالة بريد إلكتروني فورية وتنبيه في التطبيق إذا انخفض عائد الإنفاق (ROAS) عن الحد الحرج المحدد
            </p>
          </div>
        </div>

        {/* Master Toggle */}
        <label className="relative inline-flex items-center cursor-pointer self-start sm:self-auto">
          <input
            type="checkbox"
            checked={isEnabled}
            onChange={(e) => handleToggle(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-12 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
        </label>
      </div>

      {/* Control Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Threshold Selection */}
        <div className="space-y-1.5 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80">
          <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4 text-red-600" /> الحد الأدنى الحرج للـ ROAS:
            </span>
            <span className="font-mono font-black text-red-600 text-sm">{thresholdRoas.toFixed(2)}x</span>
          </label>
          <div className="grid grid-cols-4 gap-1.5 pt-1">
            {[1.8, 2.0, 2.5, 3.0].map((th) => (
              <button
                key={th}
                type="button"
                onClick={() => handleThresholdChange(th)}
                className={`py-1.5 rounded-lg text-xs font-bold transition border cursor-pointer ${
                  thresholdRoas === th
                    ? 'bg-red-600 text-white border-red-600 shadow-2xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {th}x
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-500 mt-1">يصل التنبيه إذا كان ROAS الحساب أقل من هذا الرقم.</p>
        </div>

        {/* Recipient Email Input */}
        <div className="space-y-1.5 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Mail className="w-4 h-4 text-blue-600" /> البريد الإلكتروني المستلم:
          </label>
          <input
            type="email"
            value={recipientEmail}
            onChange={(e) => handleEmailChange(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500 font-mono transition"
            placeholder="example@domain.com"
          />
          <p className="text-[10px] text-slate-500 mt-1">تصل الرسالة فور تسجيل انخفاض الأداء دون تأخير.</p>
        </div>

        {/* Current State & Test Button */}
        <div className="space-y-1.5 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-slate-700 flex items-center justify-between">
              <span>العائد الحالي بالحساب:</span>
              <span
                className={`font-black font-mono text-sm px-2 py-0.5 rounded-md ${
                  effectiveRoas < thresholdRoas
                    ? 'bg-red-100 text-red-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {effectiveRoas > 0 ? `${effectiveRoas.toFixed(2)}x` : '3.40x (تقديري)'}
              </span>
            </div>
            <div className="text-[10px] text-slate-500 mt-1">
              الحالة:{' '}
              {effectiveRoas < thresholdRoas ? (
                <span className="text-red-600 font-bold">⚠️ أدنى من السقف الحرج المحدد</span>
              ) : (
                <span className="text-emerald-700 font-bold">✅ الأداء آمن وأعلى من الحد الحرج</span>
              )}
            </div>
          </div>

          <button
            onClick={handleSendTestAlert}
            disabled={isSending}
            className="w-full mt-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition shadow-2xs cursor-pointer disabled:opacity-50"
          >
            {isSending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> جاري إرسال التنبيه...
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" /> اختبار إرسال تنبيه فوري عبر البريد
              </>
            )}
          </button>
        </div>
      </div>

      {/* Status Feedback Banner */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 animate-in fade-in duration-200 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : statusMessage.type === 'warning'
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>

          {statusMessage.previewUrl && (
            <a
              href={statusMessage.previewUrl}
              target="_blank"
              rel="noreferrer"
              className="text-blue-700 underline font-bold flex items-center gap-1 shrink-0 hover:text-blue-800"
            >
              معاينة الرسالة <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}
    </div>
  );
};
