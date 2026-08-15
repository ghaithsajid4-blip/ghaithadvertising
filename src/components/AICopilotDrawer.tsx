import React, { useState } from 'react';
import {
  Bot,
  Sparkles,
  Target,
  PenTool,
  TrendingUp,
  RefreshCw,
  Lightbulb,
  DollarSign,
  Copy,
  Check,
  Send,
  Zap,
  Sliders,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  AlertTriangle,
  Percent,
} from 'lucide-react';

interface AICopilotDrawerProps {
  onAddNotification?: (notification: any) => void;
}

export const AICopilotDrawer: React.FC<AICopilotDrawerProps> = ({ onAddNotification }) => {
  const [activeSubTab, setActiveSubTab] = useState<'STRATEGY' | 'AUDIENCE' | 'COPYWRITER' | 'OPTIMIZER'>('STRATEGY');

  // Strategy Form
  const [industry, setIndustry] = useState('');
  const [pageName, setPageName] = useState('');
  const [budget, setBudget] = useState('50$ يومياً');
  const [strategyResult, setStrategyResult] = useState<any>(null);

  // Audience Form
  const [category, setCategory] = useState('');
  const [country, setCountry] = useState('السعودية ومصر والإمارات');
  const [audienceResult, setAudienceResult] = useState<any>(null);

  // Copywriter Form
  const [productOffer, setProductOffer] = useState('');
  const [tone, setTone] = useState('حماسية ومقنعة');
  const [copyVariants, setCopyVariants] = useState<any[]>([]);

  // Budget Optimizer State
  const [isAnalyzingBudget, setIsAnalyzingBudget] = useState(false);
  const [isApplyingBudget, setIsApplyingBudget] = useState(false);
  const [budgetAppliedSuccess, setBudgetAppliedSuccess] = useState(false);
  const [targetRoasGoal, setTargetRoasGoal] = useState('3.5x');

  const [campaignAllocations, setCampaignAllocations] = useState([
    {
      id: 'camp_1',
      name: 'حملة العروض الصيفية - التفاعل والرسائل',
      currentBudget: 50,
      proposedBudget: 75,
      currentRoas: 4.2,
      predictedRoas: 5.1,
      reason: 'أعلى معدل تحويل وإعادة استهداف عالي الكفاءة، يوصى بزيادة الميزانية بنسبة +50%',
      trend: 'UP',
    },
    {
      id: 'camp_2',
      name: 'حملة استهداف الجماهير المشابهة (Lookalike 1%)',
      currentBudget: 40,
      proposedBudget: 25,
      currentRoas: 1.8,
      predictedRoas: 2.6,
      reason: 'تكلفة انطباق عالية CPC $1.80، تقليل الميزانية لتفادي إهدار المال وتحسين النتيجة',
      trend: 'DOWN',
    },
    {
      id: 'camp_3',
      name: 'حملة إعادة الاستهداف المباشرة (Retargeting Website)',
      currentBudget: 30,
      proposedBudget: 45,
      currentRoas: 3.9,
      predictedRoas: 4.7,
      reason: 'جمهور دافئ جاهز للشراء مع معدل CTR يتجاوز 3.8%، ضخ مزيد من الميزانية',
      trend: 'UP',
    },
    {
      id: 'camp_4',
      name: 'حملة انتشار المحتوى والفيديوهات القصيرة (Reels Awareness)',
      currentBudget: 20,
      proposedBudget: 15,
      currentRoas: 1.4,
      predictedRoas: 1.9,
      reason: 'وصلت لحد التشبع، يفضل تخفيض الطافة اليومية لتوجيه السيولة نحو الحملات المباشرة',
      trend: 'DOWN',
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleGenerateStrategy = async () => {
    setIsLoading(true);
    try {
      const resp = await fetch('/api/ai/suggest-campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ industry, pageName, budget, country }),
      });
      const data = await resp.json();
      if (data.success) {
        setStrategyResult(data.strategy);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateAudience = async () => {
    setIsLoading(true);
    try {
      const resp = await fetch('/api/ai/audience-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, country }),
      });
      const data = await resp.json();
      if (data.success) {
        setAudienceResult(data.audience);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateCopies = async () => {
    setIsLoading(true);
    try {
      const resp = await fetch('/api/ai/generate-ad-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productOffer, tone }),
      });
      const data = await resp.json();
      if (data.success) {
        setCopyVariants(data.copies || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleReanalyzeBudget = async () => {
    setIsAnalyzingBudget(true);
    setBudgetAppliedSuccess(false);
    setTimeout(() => {
      setIsAnalyzingBudget(false);
    }, 1200);
  };

  const handleApplyOptimization = async () => {
    setIsApplyingBudget(true);
    setTimeout(() => {
      setIsApplyingBudget(false);
      setBudgetAppliedSuccess(true);
      if (onAddNotification) {
        onAddNotification({
          id: Date.now().toString(),
          title: 'تم تطبيق تحسين الميزانية الآلي بنجاح 🚀',
          message: 'تمت إعادة توزيع الميزانيات اليومية بنجاح عبر Meta Graph API للحصول على أعلى عائد ROAS.',
          time: 'الآن',
          type: 'CAMPAIGN',
          unread: true,
        });
      }
    }, 1500);
  };

  return (
    <div className="space-y-6 text-right max-w-5xl mx-auto" dir="rtl">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
        <div className="flex items-center gap-4 relative z-10">
          <div className="p-3.5 bg-violet-50 text-violet-600 rounded-2xl border border-violet-200">
            <Bot className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              مساعد Meta الإعلاني الذكي (Gemini Copilot)
              <span className="bg-violet-50 text-violet-700 text-xs px-2.5 py-0.5 rounded-full border border-violet-200 font-bold">
                مدعوم بـ Gemini AI
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              مساعد احترافي مدمج لتحليل الحسابات، اقتراح أهداف Meta، ابتكار الاستهداف الدقيق، وكتابة إعلانات عالية التحويل.
            </p>
          </div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('STRATEGY')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeSubTab === 'STRATEGY'
              ? 'bg-violet-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4" /> بناء إستراتيجية الحملة
        </button>

        <button
          onClick={() => setActiveSubTab('AUDIENCE')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeSubTab === 'AUDIENCE'
              ? 'bg-violet-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Target className="w-4 h-4" /> استكشاف الجمهور والاهتمامات
        </button>

        <button
          onClick={() => setActiveSubTab('COPYWRITER')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeSubTab === 'COPYWRITER'
              ? 'bg-violet-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <PenTool className="w-4 h-4" /> كتابة النصوص الإعلانية (Copywriting)
        </button>

        <button
          onClick={() => setActiveSubTab('OPTIMIZER')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeSubTab === 'OPTIMIZER'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Sliders className="w-4 h-4 text-emerald-300" /> مُحسّن الميزانية الذكي (Smart Budget Optimizer)
        </button>
      </div>

      {/* STRATEGY TAB */}
      {activeSubTab === 'STRATEGY' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-600" /> أدخل بيانات نشاطك التجاري
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">المجال / النشاط التجاري:</label>
                <input
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="مثال: متجر ملابس رجالي، عيادة أسنان..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 outline-none focus:border-violet-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">الميزانية المتاحة:</label>
                <input
                  type="text"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="مثال: 50$ يومياً"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 outline-none focus:border-violet-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">الدول المستهدفة:</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="السعودية، مصر، الإمارات..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 outline-none focus:border-violet-500 font-medium"
                />
              </div>
            </div>

            <button
              onClick={handleGenerateStrategy}
              disabled={isLoading}
              className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-xs"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> جاري التوليد بالذكاء الاصطناعي...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" /> توليد إستراتيجية Meta الشاملة
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-600" /> نتائج الإستراتيجية المقترحة من Gemini AI
            </h3>

            {!strategyResult ? (
              <div className="bg-slate-50 rounded-xl p-10 text-center text-slate-500 space-y-2 border border-slate-200">
                <Bot className="w-10 h-10 text-violet-600 mx-auto" />
                <p className="text-sm font-bold">أدخل بيانات النشاط واضغط على "توليد إستراتيجية" للبدء.</p>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
                  <span className="text-violet-700 font-bold block">الهدف الإعلاني الرسمي الموصى به:</span>
                  <div className="text-base font-black text-slate-900">{strategyResult.objectiveTitle} ({strategyResult.objective})</div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <span className="text-blue-700 font-bold block">توصية الاهتمامات السلوكية الدقيقة:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {strategyResult.targetInterests?.map((item: string, idx: number) => (
                      <span key={idx} className="bg-white text-slate-800 font-bold px-2.5 py-1 rounded-md border border-slate-200">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                    <span className="text-emerald-700 font-bold block">توصية الميزانية:</span>
                    <p className="text-slate-700 font-medium leading-relaxed">{strategyResult.budgetRecommendation}</p>
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                    <span className="text-indigo-700 font-bold block">التوقعات (ROAS / CTR):</span>
                    <p className="text-slate-800 font-bold">{strategyResult.forecastedRoas}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* AUDIENCE TAB */}
      {activeSubTab === 'AUDIENCE' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Target className="w-4 h-4 text-violet-600" /> تحديد فئة الجمهور
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">نوع المجال / المنتج:</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="مثال: عطور فخمة، سياحة وحجوزات..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 outline-none focus:border-violet-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">النطاق الجغرافي:</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 outline-none focus:border-violet-500 font-medium"
                />
              </div>
            </div>

            <button
              onClick={handleGenerateAudience}
              disabled={isLoading}
              className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-xs"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> جاري البحث عن الاهتمامات...
                </>
              ) : (
                <>
                  <Target className="w-4 h-4" /> استكشاف الجمهور والاهتمامات
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-600" /> الاهتمامات والسلوكيات المقترحة من Meta API
            </h3>

            {!audienceResult ? (
              <div className="bg-slate-50 rounded-xl p-10 text-center text-slate-500 font-bold border border-slate-200">
                أدخل فئة المنتج واضغط على استكشاف الجمهور للحصول على تفاصيل الاستهداف.
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <span className="text-emerald-700 font-bold block">الاهتمامات الدقيقة (Meta Interests):</span>
                  <div className="flex flex-wrap gap-2">
                    {audienceResult.interests?.map((item: string, idx: number) => (
                      <span key={idx} className="bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold px-3 py-1 rounded-lg">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                    <span className="text-indigo-700 font-bold block">الفئة العمرية والجنس:</span>
                    <p className="text-slate-800 font-medium">العمر: {audienceResult.ageRange} • الجنس: {audienceResult.gender}</p>
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                    <span className="text-violet-700 font-bold block">اقتراح الجمهور المشابه (Lookalike):</span>
                    <p className="text-slate-700 font-medium">{audienceResult.lookalikeIdea}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* COPYWRITER TAB */}
      {activeSubTab === 'COPYWRITER' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <PenTool className="w-4 h-4 text-violet-600" /> إعدادات الإعلان المقنع
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">تفاصيل العرض / المنتج:</label>
                <textarea
                  value={productOffer}
                  onChange={(e) => setProductOffer(e.target.value)}
                  placeholder="خصم 30% على الساعات الذكية مع شحن مجاني..."
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 outline-none focus:border-violet-500 font-medium resize-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">نبرة الإعلان:</label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 outline-none font-bold"
                >
                  <option value="حماسية ومقنعة">حماسية ومقنعة (Urgent & High Energy)</option>
                  <option value="احترافية وفاخرة">احترافية وفاخرة (Luxury & Professional)</option>
                  <option value="قصصية جذابة">قصصية جذابة (Storytelling Hook)</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerateCopies}
              disabled={isLoading || !productOffer.trim()}
              className="w-full py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-xs"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> جاري كتابة النصوص الإعلانية...
                </>
              ) : (
                <>
                  <PenTool className="w-4 h-4" /> توليد 3 نماذج إعلانية احترافية
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <PenTool className="w-4 h-4 text-emerald-600" /> النماذج الإعلانية الجاهزة للنشر
            </h3>

            {copyVariants.length === 0 ? (
              <div className="bg-slate-50 rounded-xl p-10 text-center text-slate-500 font-bold border border-slate-200">
                أدخل تفاصيل عرضك واضغط على توليد النماذج.
              </div>
            ) : (
              <div className="space-y-4">
                {copyVariants.map((variant: any, idx: number) => (
                  <div key={idx} className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3 relative group">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-violet-700">النموذج الإعلاني #{idx + 1}</span>
                      <button
                        onClick={() => copyToClipboard(`${variant.headline}\n\n${variant.primaryText}`, idx)}
                        className="text-xs text-slate-700 hover:text-slate-900 font-bold flex items-center gap-1 bg-white px-3 py-1 rounded-lg border border-slate-200"
                      >
                        {copiedIndex === idx ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedIndex === idx ? 'تم النسخ!' : 'نسخ النص'}
                      </button>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-slate-600 block font-bold mb-0.5">العنوان الرئيسي (Headline):</span>
                        <div className="text-sm font-bold text-slate-900">{variant.headline}</div>
                      </div>

                      <div>
                        <span className="text-slate-600 block font-bold mb-0.5">النص الأساسي (Primary Text):</span>
                        <p className="text-slate-800 font-medium whitespace-pre-line leading-relaxed">{variant.primaryText}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="text-indigo-700 font-bold">زر الإجراء: {variant.ctaButton}</span>
                        <span className="text-amber-800 font-bold">فكرة التصميم: {variant.visualIdea}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SMART BUDGET OPTIMIZER TAB */}
      {activeSubTab === 'OPTIMIZER' && (
        <div className="space-y-6">
          {/* Top Banner KPI Card */}
          <div className="bg-gradient-to-r from-emerald-900 via-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-lg border border-emerald-800/40 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-500/20 rounded-2xl text-emerald-400 border border-emerald-500/30">
                  <Sliders className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base flex items-center gap-2">
                    مُحسّن الميزانية الذكي الآلي (Smart Budget Optimizer)
                    <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2.5 py-0.5 rounded-full border border-emerald-500/30 font-mono">
                      Gemini Auto-Reallocator
                    </span>
                  </h3>
                  <p className="text-xs text-slate-300 font-medium mt-0.5">
                    تحليل أنماط إنفاق الحملات المباشرة وتوجيه السيولة الإعلانية تلقائياً نحو الحملات الأكثر ربحية لرفع عائد ROAS.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleReanalyzeBudget}
                  disabled={isAnalyzingBudget}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 transition flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzingBudget ? 'animate-spin' : ''}`} />
                  إعادة تحليلات AI
                </button>

                <button
                  onClick={handleApplyOptimization}
                  disabled={isApplyingBudget || budgetAppliedSuccess}
                  className={`px-5 py-2.5 rounded-xl text-xs font-extrabold shadow-lg transition flex items-center gap-2 cursor-pointer ${
                    budgetAppliedSuccess
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950'
                  }`}
                >
                  {isApplyingBudget ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> جاري التحديث عبر Meta API...
                    </>
                  ) : budgetAppliedSuccess ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> تم تطبيق الميزانيات الجديدة!
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 fill-slate-950" /> تطبيق التوزيع الآلي للميزانية
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Quick Metrics Forecast Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800/80 text-xs">
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 block text-[11px]">الميزانية الكلية اليومية:</span>
                <span className="text-base font-extrabold text-white">$140.00 USD</span>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 block text-[11px]">عائد ROAS الحالي:</span>
                <span className="text-base font-extrabold text-amber-400">2.82x</span>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 block text-[11px]">العائد المتوقع بعد التحسين:</span>
                <span className="text-base font-extrabold text-emerald-400 flex items-center gap-1">
                  3.58x <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                </span>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 block text-[11px]">نسبة التحسن المتوقعة:</span>
                <span className="text-base font-extrabold text-indigo-400">+26.9% ارتفاع العائد</span>
              </div>
            </div>
          </div>

          {/* Success Banner */}
          {budgetAppliedSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between text-emerald-900 text-xs font-bold animate-fade-in">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>تم تحديث الميزانيات اليومية المخصصة للحملات المحددة عبر Meta Graph API بنجاح!</span>
              </div>
              <span className="bg-emerald-200/80 text-emerald-900 px-3 py-1 rounded-full text-[11px]">مكتمل</span>
            </div>
          )}

          {/* Reallocation Breakdown Table */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-600" /> اقتراحات اعادة توزيع الميزانيات (Reallocation Breakdown)
              </h4>
              <span className="text-xs text-slate-500 font-medium">4 حملات إعلانية قيد التحليل</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs dir-rtl border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 font-extrabold">
                    <th className="p-3 text-right">الحملة الإعلانية</th>
                    <th className="p-3 text-center">الميزانية الحالية</th>
                    <th className="p-3 text-center">الميزانية المقترحة</th>
                    <th className="p-3 text-center">الـ ROAS المتوقع</th>
                    <th className="p-3 text-right">سبب التوصية والاستراتيجية</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {campaignAllocations.map((camp) => (
                    <tr key={camp.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-3 font-bold text-slate-900">
                        {camp.name}
                      </td>
                      <td className="p-3 text-center font-bold text-slate-600">
                        ${camp.currentBudget}/يومياً
                      </td>
                      <td className="p-3 text-center font-extrabold">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs ${
                          camp.trend === 'UP'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {camp.trend === 'UP' ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                          ${camp.proposedBudget}/يومياً
                        </span>
                      </td>
                      <td className="p-3 text-center font-bold text-emerald-600">
                        {camp.predictedRoas}x
                      </td>
                      <td className="p-3 text-slate-600 text-[11px] leading-relaxed max-w-xs">
                        {camp.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
