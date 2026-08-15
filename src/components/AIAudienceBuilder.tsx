import React, { useState } from 'react';
import {
  Sparkles,
  Users,
  Target,
  MapPin,
  Check,
  RefreshCw,
  Lightbulb,
  ArrowLeft,
  Briefcase,
  Sliders,
  DollarSign,
} from 'lucide-react';
import { MetaPage } from '../types';

interface AIAudienceBuilderProps {
  selectedPage: MetaPage | null;
  onApplyAudience: (audienceData: {
    ageMin: number;
    ageMax: number;
    genders: string;
    locations: string[];
    interests: string[];
    adHooks: string[];
  }) => void;
}

export const AIAudienceBuilder: React.FC<AIAudienceBuilderProps> = ({
  selectedPage,
  onApplyAudience,
}) => {
  const [productOrService, setProductOrService] = useState<string>('');
  const [targetLocation, setTargetLocation] = useState<string>('بغداد وباقي المحافظات');
  const [campaignObjective, setCampaignObjective] = useState<string>('MESSAGES');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [audienceResult, setAudienceResult] = useState<any>(null);

  const handleGenerateAudience = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/meta/ai-audience-builder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageName: selectedPage?.name || 'صفحة التسويق الرئيسية',
          category: selectedPage?.category || 'تجارة وتكييف وتدريب',
          objective: campaignObjective,
          targetProduct: productOrService || 'منتجات وخدمات تجارية تسويقية',
          location: targetLocation,
        }),
      });

      const data = await res.json();
      if (data.success && data.audience) {
        setAudienceResult(data.audience);
      }
    } catch (e) {
      console.warn('AI Audience Builder Error:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyToForm = () => {
    if (!audienceResult) return;

    onApplyAudience({
      ageMin: audienceResult.recommendedAgeRange?.min || 20,
      ageMax: audienceResult.recommendedAgeRange?.max || 45,
      genders: audienceResult.recommendedGenders || 'الرجال والنساء',
      locations: audienceResult.locations || [targetLocation],
      interests: audienceResult.interests?.map((i: any) => i.name) || [],
      adHooks: audienceResult.adHookSuggestions || [],
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white space-y-5 text-right" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-600/30 text-purple-300 border border-purple-500/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-black text-sm text-white">مُنشئ الجماهير الذكي بـ Gemini AI (Audience Builder)</h4>
            <p className="text-[11px] text-slate-400 font-medium">
              اقتراح ديموغرافيات، واهتمامات، وعناوين إعلانية مخصصة بناءً على طبيعة الصفحة والمنتج
            </p>
          </div>
        </div>
      </div>

      {/* Input controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="space-y-1">
          <label className="text-slate-300 font-bold block">المنتج أو الخدمة المراد إعلانها:</label>
          <input
            type="text"
            value={productOrService}
            onChange={(e) => setProductOrService(e.target.value)}
            placeholder="مثال: ملابس رجالية، دورة تدريبية، عطور..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-medium outline-none focus:border-purple-500"
          />
        </div>

        <div className="space-y-1">
          <label className="text-slate-300 font-bold block">المناطق والمحافظات المستهدفة:</label>
          <input
            type="text"
            value={targetLocation}
            onChange={(e) => setTargetLocation(e.target.value)}
            placeholder="مثال: بغداد، أربيل، البصرة..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-medium outline-none focus:border-purple-500"
          />
        </div>

        <div className="space-y-1">
          <label className="text-slate-300 font-bold block">هدف الحملة الرئيسي:</label>
          <select
            value={campaignObjective}
            onChange={(e) => setCampaignObjective(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-bold outline-none focus:border-purple-500 cursor-pointer"
          >
            <option value="MESSAGES">إرسال رسائل ومحادثات Direct Messages</option>
            <option value="OUTBOUND_CLICKS">نقرات وزيارات الرابط</option>
            <option value="LEAD_GENERATION">توليد بيانات عملاء محتملين Leads</option>
          </select>
        </div>
      </div>

      <button
        onClick={handleGenerateAudience}
        disabled={isLoading}
        className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs py-3 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-purple-600/20 disabled:opacity-50"
      >
        <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        <span>{isLoading ? 'جاري استخراج استراتيجية الاستهداف بـ Gemini...' : 'توليد توصيات الاستهداف واقتراح الجمهور بـ Gemini AI'}</span>
      </button>

      {/* Result Display */}
      {audienceResult && (
        <div className="bg-slate-950/80 border border-purple-500/30 rounded-xl p-4 space-y-4 text-xs animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-black text-purple-300 text-sm">{audienceResult.targetAudienceName}</span>
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold px-2.5 py-0.5 rounded-full text-[10px]">
              الوصول المتوقع: {audienceResult.estimatedReach}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Age & Gender & Locations */}
            <div className="space-y-2 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-400 font-bold block flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-blue-400" /> الفئة الديموغرافية الموصى بها:
              </span>
              <p className="text-white font-bold">
                العمر: {audienceResult.recommendedAgeRange?.min} - {audienceResult.recommendedAgeRange?.max} سنة • {audienceResult.recommendedGenders}
              </p>
              <div className="flex flex-wrap gap-1 pt-1">
                {audienceResult.locations?.map((loc: string, idx: number) => (
                  <span key={idx} className="bg-blue-950 text-blue-200 border border-blue-800 px-2 py-0.5 rounded-md text-[10px]">
                    📍 {loc}
                  </span>
                ))}
              </div>
            </div>

            {/* Interest Chips */}
            <div className="space-y-2 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-400 font-bold block flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-emerald-400" /> الاهتمامات المقترحة (Interests):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {audienceResult.interests?.map((item: any, idx: number) => (
                  <span key={idx} className="bg-purple-950 text-purple-200 border border-purple-800 px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1">
                    <span>{item.name}</span>
                    <span className="text-[9px] text-purple-400 font-mono">({item.matchPercentage}%)</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Ad Hook Suggestions */}
          {audienceResult.adHookSuggestions && audienceResult.adHookSuggestions.length > 0 && (
            <div className="space-y-1.5 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-400 font-bold block flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" /> خطافات ونصوص الجذب الإعلاني (Ad Hooks):
              </span>
              <ul className="space-y-1 text-slate-200 font-medium list-disc list-inside text-[11px]">
                {audienceResult.adHookSuggestions.map((hook: string, idx: number) => (
                  <li key={idx}>"{hook}"</li>
                ))}
              </ul>
            </div>
          )}

          <button
            onClick={handleApplyToForm}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Check className="w-4 h-4" />
            <span>تطبيق مواصفات هذا الجمهور مباشرة على خيارات الحملة</span>
          </button>
        </div>
      )}
    </div>
  );
};
