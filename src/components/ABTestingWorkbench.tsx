import React, { useState } from 'react';
import {
  Split,
  Trophy,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  Plus,
  Play,
  Pause,
  AlertCircle,
  Copy,
  Image as ImageIcon,
  DollarSign,
  MessageSquare,
  BarChart3,
  Layers,
} from 'lucide-react';

interface ABExperiment {
  id: string;
  title: string;
  testType: 'AD_COPY' | 'CREATIVE_IMAGE' | 'CALL_TO_ACTION';
  status: 'RUNNING' | 'COMPLETED' | 'PAUSED';
  startDate: string;
  variantA: {
    name: string;
    content: string;
    spend: number;
    impressions: number;
    clicks: number;
    messages: number;
    ctr: number;
    costPerMessage: number;
  };
  variantB: {
    name: string;
    content: string;
    spend: number;
    impressions: number;
    clicks: number;
    messages: number;
    ctr: number;
    costPerMessage: number;
  };
  winnerVariant?: 'A' | 'B' | 'TIE';
  confidenceLevel: number;
}

export const ABTestingWorkbench: React.FC = () => {
  const [experiments, setExperiments] = useState<ABExperiment[]>([
    {
      id: 'ab_exp_1',
      title: 'تجربة مقارنة صياغة نص الإعلان (Ad Copy) - عروض الصيف',
      testType: 'AD_COPY',
      status: 'RUNNING',
      startDate: '2026-08-01',
      variantA: {
        name: 'النسخة أ: النص المباشر التنافسي',
        content: 'احصل على خصم 25% اليوم لفترة محدودة على كافة الأجهزة مع توصيل مجاني!',
        spend: 92.40,
        impressions: 14200,
        clicks: 480,
        messages: 94,
        ctr: 3.38,
        costPerMessage: 0.98,
      },
      variantB: {
        name: 'النسخة ب: النص القائم على السؤال والتشويق',
        content: 'هل تبحث عن أفضل جودة وسعر في بغداد؟ اكتشف تشكيلاتنا الجديدة الآن بنفسك.',
        spend: 91.80,
        impressions: 13900,
        clicks: 310,
        messages: 58,
        ctr: 2.23,
        costPerMessage: 1.58,
      },
      winnerVariant: 'A',
      confidenceLevel: 94,
    },
    {
      id: 'ab_exp_2',
      title: 'مقارنة الصورة الإعلانية (Carousel vs Single Product Image)',
      testType: 'CREATIVE_IMAGE',
      status: 'RUNNING',
      startDate: '2026-08-03',
      variantA: {
        name: 'النسخة أ: معرض صور المنتجات (Carousel)',
        content: 'صورة متعددة تعرض أبرز 4 منتجات الأكثر مبيعاً مع الأسعار.',
        spend: 60.00,
        impressions: 8900,
        clicks: 210,
        messages: 42,
        ctr: 2.35,
        costPerMessage: 1.42,
      },
      variantB: {
        name: 'النسخة ب: فيديو قصير عالي الجودة (Reel Visual)',
        content: 'فيديو مدته 18 ثانية يوضح استخدام المنتج على أرض الواقع.',
        spend: 60.00,
        impressions: 11400,
        clicks: 390,
        messages: 76,
        ctr: 3.42,
        costPerMessage: 0.78,
      },
      winnerVariant: 'B',
      confidenceLevel: 97,
    },
  ]);

  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newTestType, setNewTestType] = useState<'AD_COPY' | 'CREATIVE_IMAGE' | 'CALL_TO_ACTION'>('AD_COPY');
  const [variantAName, setVariantAName] = useState<string>('النسخة أ - عنوان سريح');
  const [variantAContent, setVariantAContent] = useState<string>('تواصل معنا الآن واحصل على العرض الحصري مباشرة.');
  const [variantBName, setVariantBName] = useState<string>('النسخة ب - سؤال تفاعلي');
  const [variantBContent, setVariantBContent] = useState<string>('لماذا يدفع الجميع أكثر؟ احصل على خصمنا اليوم.');

  const handleCreateExperiment = () => {
    if (!newTitle.trim()) return;

    const newExp: ABExperiment = {
      id: `ab_exp_${Date.now()}`,
      title: newTitle,
      testType: newTestType,
      status: 'RUNNING',
      startDate: new Date().toISOString().split('T')[0],
      variantA: {
        name: variantAName,
        content: variantAContent,
        spend: 15.00,
        impressions: 1200,
        clicks: 45,
        messages: 12,
        ctr: 3.75,
        costPerMessage: 1.25,
      },
      variantB: {
        name: variantBName,
        content: variantBContent,
        spend: 15.00,
        impressions: 1150,
        clicks: 32,
        messages: 8,
        ctr: 2.78,
        costPerMessage: 1.87,
      },
      winnerVariant: 'A',
      confidenceLevel: 82,
    };

    setExperiments([newExp, ...experiments]);
    setIsCreating(false);
    setNewTitle('');
  };

  const handlePromoteWinner = (expId: string, winner: 'A' | 'B') => {
    setExperiments(
      experiments.map((exp) => {
        if (exp.id === expId) {
          return {
            ...exp,
            status: 'COMPLETED',
            winnerVariant: winner,
          };
        }
        return exp;
      })
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Split className="w-5 h-5 text-indigo-600" />
            منصة تجارب A/B الإعلانية (A/B Testing Workbench)
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            مقارنة حية ومباشرة بين إعلانين لاختبار النص الإعلاني (Ad Copy) والصور لاكتشاف الخيار الأفضل
          </p>
        </div>

        <button
          onClick={() => setIsCreating(!isCreating)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{isCreating ? 'إلغاء النافذة' : 'إنشاء تجربة A/B جديدة'}</span>
        </button>
      </div>

      {/* Experiment Creation Form Drawer */}
      {isCreating && (
        <div className="bg-indigo-50/60 border border-indigo-200 rounded-2xl p-5 space-y-4 animate-fadeIn">
          <h4 className="text-xs font-black text-indigo-950 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" /> إعداد تجربة A/B اختبارية جديدة
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium">
            <div className="space-y-1.5">
              <label className="text-slate-700 font-bold block">عنوان التجربة الاختبارية:</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="مثال: اختار أفضل نص إعلاني لعروض نهاية الشهر"
                className="w-full bg-white border border-slate-200 rounded-xl p-2.5 font-bold text-slate-900 outline-none focus:border-indigo-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-700 font-bold block">نوع المتغير المستهدف بالاختبار:</label>
              <select
                value={newTestType}
                onChange={(e: any) => setNewTestType(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl p-2.5 font-bold text-slate-900 outline-none focus:border-indigo-600 cursor-pointer"
              >
                <option value="AD_COPY">نص الإعلان والعنوان (Ad Copy & Headline)</option>
                <option value="CREATIVE_IMAGE">الصور والفيديوهات (Ad Creative / Visual)</option>
                <option value="CALL_TO_ACTION">زر اتخاذ الإجراء (CTA Button)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Variant A */}
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2">
              <span className="font-bold text-indigo-600 block">النسخة أ (Variant A)</span>
              <input
                type="text"
                value={variantAName}
                onChange={(e) => setVariantAName(e.target.value)}
                placeholder="اسم النسخة أ"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-900 text-xs"
              />
              <textarea
                value={variantAContent}
                onChange={(e) => setVariantAContent(e.target.value)}
                rows={2}
                placeholder="نص الإعلان للنسخة أ..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 text-xs resize-none"
              />
            </div>

            {/* Variant B */}
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2">
              <span className="font-bold text-purple-600 block">النسخة ب (Variant B)</span>
              <input
                type="text"
                value={variantBName}
                onChange={(e) => setVariantBName(e.target.value)}
                placeholder="اسم النسخة ب"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-900 text-xs"
              />
              <textarea
                value={variantBContent}
                onChange={(e) => setVariantBContent(e.target.value)}
                rows={2}
                placeholder="نص الإعلان للنسخة ب..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 text-xs resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleCreateExperiment}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition shadow-xs cursor-pointer"
            >
              بدء إطلاق تجربة A/B الآن
            </button>
          </div>
        </div>
      )}

      {/* Experiments List */}
      <div className="space-y-6">
        {experiments.map((exp) => {
          const isAWinner = exp.winnerVariant === 'A';
          const isBWinner = exp.winnerVariant === 'B';

          return (
            <div key={exp.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
              {/* Exp Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="bg-indigo-100 text-indigo-800 text-[10px] font-black px-2.5 py-0.5 rounded-full">
                      {exp.testType === 'AD_COPY' ? 'اختبار النصوص' : 'اختبار المحتوى البصري'}
                    </span>
                    <h4 className="font-black text-sm text-slate-900">{exp.title}</h4>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">تاريخ البدء: {exp.startDate} • نسبة الثقة الإحصائية: {exp.confidenceLevel}%</p>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    exp.status === 'RUNNING' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {exp.status === 'RUNNING' ? '🟢 جاري الاختبار حياً' : 'مكتملة ومُعتمدة'}
                  </span>
                </div>
              </div>

              {/* Side by Side Comparison Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Variant A Card */}
                <div className={`p-4 rounded-xl border transition space-y-3 relative ${
                  isAWinner
                    ? 'bg-emerald-50/80 border-emerald-300 ring-2 ring-emerald-500/20'
                    : 'bg-white border-slate-200'
                }`}>
                  {isAWinner && (
                    <span className="absolute -top-3 left-4 bg-emerald-600 text-white text-[10px] font-black px-3 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                      <Trophy className="w-3 h-3 text-amber-300" /> النسخة الفائزة ⭐
                    </span>
                  )}

                  <div className="space-y-1">
                    <span className="font-extrabold text-xs text-indigo-700">{exp.variantA.name}</span>
                    <p className="text-xs text-slate-700 font-medium bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      "{exp.variantA.content}"
                    </p>
                  </div>

                  {/* Metrics grid */}
                  <div className="grid grid-cols-3 gap-2 text-xs font-bold pt-1">
                    <div className="bg-slate-100/80 p-2 rounded-lg text-center">
                      <span className="text-[10px] text-slate-500 block font-normal">الإنفاق</span>
                      <span className="text-slate-900">${exp.variantA.spend.toFixed(2)}</span>
                    </div>

                    <div className="bg-slate-100/80 p-2 rounded-lg text-center">
                      <span className="text-[10px] text-slate-500 block font-normal">معدل CTR</span>
                      <span className="text-emerald-700">{exp.variantA.ctr.toFixed(2)}%</span>
                    </div>

                    <div className="bg-slate-100/80 p-2 rounded-lg text-center">
                      <span className="text-[10px] text-slate-500 block font-normal">تكلفة الرسالة</span>
                      <span className="text-purple-700">${exp.variantA.costPerMessage.toFixed(2)}</span>
                    </div>
                  </div>

                  {exp.status === 'RUNNING' && (
                    <button
                      onClick={() => handlePromoteWinner(exp.id, 'A')}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 rounded-lg transition cursor-pointer"
                    >
                      اعتماد وتعميم هذه النسخة كإعلان رئيسي
                    </button>
                  )}
                </div>

                {/* Variant B Card */}
                <div className={`p-4 rounded-xl border transition space-y-3 relative ${
                  isBWinner
                    ? 'bg-emerald-50/80 border-emerald-300 ring-2 ring-emerald-500/20'
                    : 'bg-white border-slate-200'
                }`}>
                  {isBWinner && (
                    <span className="absolute -top-3 left-4 bg-emerald-600 text-white text-[10px] font-black px-3 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                      <Trophy className="w-3 h-3 text-amber-300" /> النسخة الفائزة ⭐
                    </span>
                  )}

                  <div className="space-y-1">
                    <span className="font-extrabold text-xs text-purple-700">{exp.variantB.name}</span>
                    <p className="text-xs text-slate-700 font-medium bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      "{exp.variantB.content}"
                    </p>
                  </div>

                  {/* Metrics grid */}
                  <div className="grid grid-cols-3 gap-2 text-xs font-bold pt-1">
                    <div className="bg-slate-100/80 p-2 rounded-lg text-center">
                      <span className="text-[10px] text-slate-500 block font-normal">الإنفاق</span>
                      <span className="text-slate-900">${exp.variantB.spend.toFixed(2)}</span>
                    </div>

                    <div className="bg-slate-100/80 p-2 rounded-lg text-center">
                      <span className="text-[10px] text-slate-500 block font-normal">معدل CTR</span>
                      <span className="text-emerald-700">{exp.variantB.ctr.toFixed(2)}%</span>
                    </div>

                    <div className="bg-slate-100/80 p-2 rounded-lg text-center">
                      <span className="text-[10px] text-slate-500 block font-normal">تكلفة الرسالة</span>
                      <span className="text-purple-700">${exp.variantB.costPerMessage.toFixed(2)}</span>
                    </div>
                  </div>

                  {exp.status === 'RUNNING' && (
                    <button
                      onClick={() => handlePromoteWinner(exp.id, 'B')}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 rounded-lg transition cursor-pointer"
                    >
                      اعتماد وتعميم هذه النسخة كإعلان رئيسي
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
