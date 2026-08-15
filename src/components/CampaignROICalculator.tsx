import React, { useState } from 'react';
import {
  Calculator,
  TrendingUp,
  DollarSign,
  PieChart,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Target,
  BarChart3,
  Percent,
} from 'lucide-react';

export const CampaignROICalculator: React.FC = () => {
  const [budget, setBudget] = useState<number>(300); // Planned Ad Budget in USD
  const [costPerMessage, setCostPerMessage] = useState<number>(1.20); // Expected Cost per Message in USD
  const [conversionRate, setConversionRate] = useState<number>(15); // Sales closing conversion rate %
  const [avgOrderValue, setAvgOrderValue] = useState<number>(45); // Average Sale Price / Order Value in USD
  const [productCost, setProductCost] = useState<number>(18); // Product Fulfillment/COGS per order in USD

  // Calculations
  const estimatedMessages = Math.floor(budget / (costPerMessage || 1));
  const estimatedSales = Math.floor(estimatedMessages * (conversionRate / 100));
  const totalRevenue = estimatedSales * avgOrderValue;
  const totalCOGS = estimatedSales * productCost;
  const netProfit = totalRevenue - budget - totalCOGS;
  const roas = budget > 0 ? (totalRevenue / budget).toFixed(2) : '0.00';
  const roi = budget > 0 ? ((netProfit / budget) * 100).toFixed(1) : '0';

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-emerald-600" />
            حاسبة العائد على الاستثمار الإعلاني والتوقعات (Pre-Campaign ROI & ROAS Forecast)
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            تقدير نتائج الحملة، عدد المبيعات المتوقعة، الأرباح الصافية ونسبة العائد قبل تخصيص الميزانية الإعلانية
          </p>
        </div>

        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black px-3 py-1 rounded-full flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> الذكاء الاصطناعي للتنبؤ الأداء
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Parameters Form (Left / Right Column in RTL) */}
        <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
          <h4 className="font-extrabold text-slate-900 border-b border-slate-200 pb-2 flex items-center gap-2">
            <Target className="w-4 h-4 text-indigo-600" /> مدخلات أرقام الحملة والمنتج:
          </h4>

          {/* Planned Budget */}
          <div className="space-y-1">
            <label className="text-slate-700 font-bold block">الميزانية الإعلانية المخططة ($ USD):</label>
            <div className="relative">
              <span className="absolute right-3 top-2.5 text-slate-400 font-bold">$</span>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-xl pr-7 pl-3 py-2 font-bold text-slate-900 outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          {/* Expected Cost Per Message */}
          <div className="space-y-1">
            <label className="text-slate-700 font-bold block">متوسط تكلفة المحادثة/الرسالة ($ Cost/Msg):</label>
            <div className="relative">
              <span className="absolute right-3 top-2.5 text-slate-400 font-bold">$</span>
              <input
                type="number"
                step="0.1"
                value={costPerMessage}
                onChange={(e) => setCostPerMessage(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-xl pr-7 pl-3 py-2 font-bold text-slate-900 outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          {/* Closing Conversion Rate */}
          <div className="space-y-1">
            <label className="text-slate-700 font-bold block">نسبة إغلاق المبيعات من الرسائل (% Conversion):</label>
            <div className="relative">
              <span className="absolute right-3 top-2.5 text-slate-400 font-bold">%</span>
              <input
                type="number"
                value={conversionRate}
                onChange={(e) => setConversionRate(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-xl pr-7 pl-3 py-2 font-bold text-slate-900 outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          {/* Average Order Value */}
          <div className="space-y-1">
            <label className="text-slate-700 font-bold block">متوسط قيمة الطلب/البيع الواحدة ($ AOV):</label>
            <div className="relative">
              <span className="absolute right-3 top-2.5 text-slate-400 font-bold">$</span>
              <input
                type="number"
                value={avgOrderValue}
                onChange={(e) => setAvgOrderValue(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-xl pr-7 pl-3 py-2 font-bold text-slate-900 outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          {/* COGS */}
          <div className="space-y-1">
            <label className="text-slate-700 font-bold block">تكلفة شراء/تجهيز القطعة الواحدة ($ COGS):</label>
            <div className="relative">
              <span className="absolute right-3 top-2.5 text-slate-400 font-bold">$</span>
              <input
                type="number"
                value={productCost}
                onChange={(e) => setProductCost(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-xl pr-7 pl-3 py-2 font-bold text-slate-900 outline-none focus:border-indigo-600"
              />
            </div>
          </div>
        </div>

        {/* Results Cards Display */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {/* Messages */}
            <div className="bg-blue-50 border border-blue-200 p-3.5 rounded-2xl space-y-1">
              <span className="text-[11px] text-blue-800 font-bold block">الرسائل المتوقعة</span>
              <span className="text-lg font-black text-blue-950">{estimatedMessages} محادثة</span>
              <span className="text-[10px] text-blue-700 block font-medium">بناءً على تكلفة ${costPerMessage}/رسالة</span>
            </div>

            {/* Sales */}
            <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-2xl space-y-1">
              <span className="text-[11px] text-emerald-800 font-bold block">عدد المبيعات المتوقع</span>
              <span className="text-lg font-black text-emerald-950">{estimatedSales} طلب مؤكد</span>
              <span className="text-[10px] text-emerald-700 block font-medium">نسبة إغلاق {conversionRate}%</span>
            </div>

            {/* Revenue */}
            <div className="bg-purple-50 border border-purple-200 p-3.5 rounded-2xl space-y-1 col-span-2 sm:col-span-1">
              <span className="text-[11px] text-purple-800 font-bold block">إجمالي الإيرادات</span>
              <span className="text-lg font-black text-purple-950">${totalRevenue.toLocaleString()}</span>
              <span className="text-[10px] text-purple-700 block font-medium">مبيعات إجمالية قبل التكاليف</span>
            </div>
          </div>

          {/* Key Metric Highlights Banner */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 space-y-4">
            <div className="grid grid-cols-2 gap-4 border-b border-slate-800 pb-4">
              <div>
                <span className="text-slate-400 font-bold text-xs block">صافي الربح المتوقع (Net Profit)</span>
                <span className={`text-2xl font-black ${netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  ${netProfit.toLocaleString()}
                </span>
              </div>

              <div>
                <span className="text-slate-400 font-bold text-xs block">عائد الإعلانات (ROAS & ROI)</span>
                <span className="text-2xl font-black text-amber-400">
                  {roas}x <span className="text-xs font-normal text-slate-300">({roi}%)</span>
                </span>
              </div>
            </div>

            {/* AI Recommendation Insight */}
            <div className="flex items-start gap-3 bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-xs">
              <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-extrabold text-indigo-300 block">توصيات الذكاء الاصطناعي (AI Strategic Forecast):</span>
                <p className="text-slate-300 leading-relaxed font-medium">
                  {netProfit > 150
                    ? `توقع ممتاز! تحقق هذه الحملة عائد ROAS قدره ${roas}x وأرباحاً صافية قدرها $${netProfit}. ينصح بالبدء في تنفيذ الحملة وتوسيع نطاق الميزانية تدريجياً.`
                    : netProfit > 0
                    ? `الحملة تحقق ربحاً طفيفاً ($${netProfit}). يفضل تقليل تكلفة الرسالة من خلال تجربة نصوص إعلانية أفضل أو تحسين نسبة الإغلاق.`
                    : `تنبيه: الحملة قد تحقق خسارة قدرها ($${Math.abs(netProfit)}). ينصح بزادة قيمة الطلب (AOV) أو تخفيض تكلفة الاستحواذ.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
