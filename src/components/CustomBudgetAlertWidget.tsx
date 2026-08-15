import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  DollarSign,
  Edit3,
  Percent,
  RefreshCw,
  Save,
  ShieldAlert,
  Sliders,
  X,
} from 'lucide-react';
import { MetaAdAccount, MetaNotification } from '../types';

interface CustomBudgetAlertConfig {
  accountId: string;
  maxBudgetLimit: number;
  alertThresholdPercent: number; // e.g. 80
  isEnabled: boolean;
  lastNotifiedSpend?: number;
}

interface CustomBudgetAlertWidgetProps {
  selectedAdAccount: MetaAdAccount | null;
  totalSpend: number;
  onAddNotification?: (notification: MetaNotification) => void;
}

export const CustomBudgetAlertWidget: React.FC<CustomBudgetAlertWidgetProps> = ({
  selectedAdAccount,
  totalSpend,
  onAddNotification,
}) => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [allConfigs, setAllConfigs] = useState<Record<string, CustomBudgetAlertConfig>>(() => {
    try {
      const saved = localStorage.getItem('META_CUSTOM_BUDGET_ALERTS');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const accountId = selectedAdAccount?.id || 'default_account';
  const defaultSpendCap = selectedAdAccount?.spend_cap ? parseFloat(selectedAdAccount.spend_cap) : 500;

  // Active configuration for current selected account
  const currentConfig: CustomBudgetAlertConfig = allConfigs[accountId] || {
    accountId,
    maxBudgetLimit: defaultSpendCap > 0 ? defaultSpendCap : 500,
    alertThresholdPercent: 80,
    isEnabled: true,
  };

  // Local form state for modal
  const [formLimit, setFormLimit] = useState<number>(currentConfig.maxBudgetLimit);
  const [formThreshold, setFormThreshold] = useState<number>(currentConfig.alertThresholdPercent);
  const [formEnabled, setFormEnabled] = useState<boolean>(currentConfig.isEnabled);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Sync form state when selected account changes
  useEffect(() => {
    const cfg = allConfigs[accountId] || {
      accountId,
      maxBudgetLimit: defaultSpendCap > 0 ? defaultSpendCap : 500,
      alertThresholdPercent: 80,
      isEnabled: true,
    };
    setFormLimit(cfg.maxBudgetLimit);
    setFormThreshold(cfg.alertThresholdPercent);
    setFormEnabled(cfg.isEnabled);
  }, [accountId, allConfigs, defaultSpendCap]);

  // Automated monitoring: check if spend exceeds threshold
  useEffect(() => {
    if (!currentConfig.isEnabled || !onAddNotification) return;

    const thresholdAmount = (currentConfig.maxBudgetLimit * currentConfig.alertThresholdPercent) / 100;
    const spentPercent = currentConfig.maxBudgetLimit > 0 ? (totalSpend / currentConfig.maxBudgetLimit) * 100 : 0;

    // Check if spend reached threshold and wasn't already notified at this spend mark
    if (totalSpend >= thresholdAmount && totalSpend > 0 && currentConfig.lastNotifiedSpend !== totalSpend) {
      const isExceeded = totalSpend >= currentConfig.maxBudgetLimit;
      const accountName = selectedAdAccount?.name || 'الحساب الإعلاني';

      const newNotif: MetaNotification = {
        id: `budget_alert_${accountId}_${Date.now()}`,
        type: 'BUDGET_ALERT',
        title: isExceeded
          ? `🚨 تجاوز ميزانية الحساب: [${accountName}]`
          : `⚠️ تنبيه اقتراب الميزانية: [${accountName}] (${spentPercent.toFixed(0)}%)`,
        message: isExceeded
          ? `تجاوز إنفاق الحساب "${accountName}" السقف المخصص! تم صرف $${totalSpend.toFixed(2)} من أصل حد $${currentConfig.maxBudgetLimit.toFixed(2)}.`
          : `وصل إنفاق الحساب "${accountName}" إلى $${totalSpend.toFixed(2)} (${spentPercent.toFixed(1)}% من الميزانية المحددة $${currentConfig.maxBudgetLimit.toFixed(2)}). يرجى مراجعة الحملات لتفادي التوقف المفاجئ.`,
        timestamp: 'الآن',
        read: false,
        priority: isExceeded ? 'high' : 'medium',
        accountName,
      };

      onAddNotification(newNotif);

      // Record last notified spend to prevent spamming
      const updated = {
        ...allConfigs,
        [accountId]: {
          ...currentConfig,
          lastNotifiedSpend: totalSpend,
        },
      };
      setAllConfigs(updated);
      localStorage.setItem('META_CUSTOM_BUDGET_ALERTS', JSON.stringify(updated));
    }
  }, [totalSpend, accountId, currentConfig.isEnabled, currentConfig.maxBudgetLimit, currentConfig.alertThresholdPercent]);

  const handleSaveConfig = () => {
    const updatedConfig: CustomBudgetAlertConfig = {
      accountId,
      maxBudgetLimit: Math.max(10, formLimit),
      alertThresholdPercent: formThreshold,
      isEnabled: formEnabled,
      lastNotifiedSpend: undefined, // Reset so threshold check runs with new settings
    };

    const nextState = {
      ...allConfigs,
      [accountId]: updatedConfig,
    };

    setAllConfigs(nextState);
    localStorage.setItem('META_CUSTOM_BUDGET_ALERTS', JSON.stringify(nextState));
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      setIsModalOpen(false);
    }, 900);
  };

  const handleTestNotification = () => {
    if (!onAddNotification) return;
    const spentPercent = currentConfig.maxBudgetLimit > 0 ? (totalSpend / currentConfig.maxBudgetLimit) * 100 : 0;
    const accountName = selectedAdAccount?.name || 'الحساب الإعلاني';

    onAddNotification({
      id: `test_alert_${Date.now()}`,
      type: 'BUDGET_ALERT',
      title: `🔔 اختبار تنبيه الميزانية: [${accountName}]`,
      message: `تم إرسال إشعار تجريبي مخصص بنجاح. الحد الأقصى: $${currentConfig.maxBudgetLimit} | نسبة التنبيه: ${currentConfig.alertThresholdPercent}% | الإنفاق الحالي: $${totalSpend.toFixed(2)} (${spentPercent.toFixed(1)}%).`,
      timestamp: 'الآن',
      read: false,
      priority: 'high',
      accountName,
    });
  };

  const maxLimit = currentConfig.maxBudgetLimit;
  const spentPercent = maxLimit > 0 ? (totalSpend / maxLimit) * 100 : 0;
  const thresholdAmount = (maxLimit * currentConfig.alertThresholdPercent) / 100;
  const isApproaching = totalSpend >= thresholdAmount && totalSpend < maxLimit;
  const isExceeded = totalSpend >= maxLimit && maxLimit > 0;

  return (
    <>
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3.5 text-right" dir="rtl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div
              className={`p-2 rounded-xl border ${
                isExceeded
                  ? 'bg-red-50 text-red-600 border-red-200'
                  : isApproaching
                  ? 'bg-amber-50 text-amber-600 border-amber-200'
                  : 'bg-emerald-50 text-emerald-600 border-emerald-200'
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                تنبيه ميزانية مخصص للحساب (Custom Budget Alert)
                {currentConfig.isEnabled ? (
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
                    مفعّل
                  </span>
                ) : (
                  <span className="text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full font-bold">
                    متوقف
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                الحساب: <span className="font-bold text-slate-800">{selectedAdAccount?.name || 'الكل'}</span> | إشعار
                فوري عند بلوغ {currentConfig.alertThresholdPercent}% من السقف
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" /> ضبط السقف والتنبيه
            </button>
            <button
              onClick={handleTestNotification}
              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition border border-blue-200 cursor-pointer"
              title="إرسال إشعار تجريبي داخل التطبيق"
            >
              <Bell className="w-3.5 h-3.5" /> اختبار الإشعار
            </button>
          </div>
        </div>

        {/* Progress and Financial Metrics */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <div className="flex items-center gap-2">
              <span className="text-slate-600">الإنفاق الفعلي:</span>
              <span className="text-slate-900 font-black">${totalSpend.toFixed(2)}</span>
              <span className="text-slate-400">/</span>
              <span className="text-slate-600">الحد المحدد:</span>
              <span className="text-blue-700 font-black">${maxLimit.toFixed(2)}</span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`font-black ${
                  isExceeded ? 'text-red-600' : isApproaching ? 'text-amber-600' : 'text-emerald-600'
                }`}
              >
                {spentPercent.toFixed(1)}% مستهلك
              </span>
              <span className="text-slate-400 font-normal">
                (نقطة التنبيه: ${thresholdAmount.toFixed(2)})
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden relative">
            {/* Threshold indicator pin */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-slate-400 z-10 opacity-70"
              style={{ right: `${Math.min(100, currentConfig.alertThresholdPercent)}%` }}
              title={`نقطة التنبيه: ${currentConfig.alertThresholdPercent}%`}
            />
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isExceeded
                  ? 'bg-red-500'
                  : isApproaching
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, spentPercent)}%` }}
            />
          </div>
        </div>

        {/* Status Callout */}
        {isExceeded ? (
          <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>
              تحذير: تم تجاوز سقف الميزانية المحدد للحساب الإعلاني (${maxLimit}). تم إرسال إشعار في التطبيق.
            </span>
          </div>
        ) : isApproaching ? (
          <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              تنبيه: اقترب الإنفاق من الحد الأقصى ({spentPercent.toFixed(1)}% تم استهلاكها، تجاوز نسبة التنبيه {currentConfig.alertThresholdPercent}%).
            </span>
          </div>
        ) : (
          <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 text-xs flex items-center justify-between font-medium">
            <span className="flex items-center gap-1.5 text-emerald-700 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> الميزانية ضمن النطاق الآمن (المتبقي: ${(Math.max(0, maxLimit - totalSpend)).toFixed(2)})
            </span>
            <span className="text-[11px] text-slate-500">
              سيتم إشعارك تلقائياً فور وصول الإنفاق إلى ${thresholdAmount.toFixed(2)}
            </span>
          </div>
        )}
      </div>

      {/* Modal Settings */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div
            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-5 text-right animate-in fade-in zoom-in-95 duration-150"
            dir="rtl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-base">إعداد تنبيه الميزانية المخصص</h3>
                  <p className="text-xs text-slate-500">حساب: {selectedAdAccount?.name || 'الحساب الحالي'}</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Enable Switch */}
              <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-2xl">
                <div>
                  <div className="font-bold text-slate-900 text-xs">تفعيل التنبيه التلقائي داخل التطبيق</div>
                  <div className="text-[11px] text-slate-500">إرسال إشعار فوري عند اقتراب الإنفاق</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formEnabled}
                    onChange={(e) => setFormEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {/* Max Budget Limit */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-emerald-600" /> الحد الأقصى للميزانية المخصصة ($ USD)
                </label>
                <input
                  type="number"
                  min="10"
                  step="10"
                  value={formLimit}
                  onChange={(e) => setFormLimit(parseFloat(e.target.value) || 0)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold text-sm focus:bg-white focus:border-blue-500 focus:outline-none transition"
                  placeholder="مثال: 500"
                />
                <p className="text-[11px] text-slate-500">السقف المالي الذي لا ترغب في تجاوزه لهذا الحساب.</p>
              </div>

              {/* Threshold Percentage */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Percent className="w-4 h-4 text-blue-600" /> نسبة بدء إرسال التنبيه (Threshold)
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[70, 80, 85, 90].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setFormThreshold(pct)}
                      className={`py-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                        formThreshold === pct
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500">
                  سيتم إرسال إشعار فوري عند صرف ${((formLimit * formThreshold) / 100).toFixed(2)} (أي {formThreshold}% من الميزانية).
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                إلغاء
              </button>
              <button
                onClick={handleSaveConfig}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm cursor-pointer"
              >
                {saveSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-white" /> تم الحفظ!
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" /> حفظ التنبيه المخصص
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
