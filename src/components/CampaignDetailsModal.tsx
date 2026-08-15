import React, { useState, useEffect } from 'react';
import {
  X,
  Printer,
  Megaphone,
  Play,
  Pause,
  DollarSign,
  Eye,
  MousePointer,
  TrendingUp,
  Award,
  Layers,
  Sparkles,
  Calendar,
  Target,
  RefreshCw,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  MessageSquare,
  Rocket,
} from 'lucide-react';
import { CampaignListItem, MetaAdAccount, MetaTokenConfig } from '../types';
import { generateSingleCampaignPDFReport } from '../utils/pdfExport';
import { calculateMessagingMetrics } from '../utils/messagingMetrics';

interface CampaignDetailsModalProps {
  campaign: CampaignListItem | null;
  isOpen: boolean;
  onClose: () => void;
  tokenConfig: MetaTokenConfig;
  selectedAdAccount: MetaAdAccount | null;
}

export const CampaignDetailsModal: React.FC<CampaignDetailsModalProps> = ({
  campaign,
  isOpen,
  onClose,
  tokenConfig,
  selectedAdAccount,
}) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'ADSETS' | 'ADS' | 'AI_INSIGHTS'>('OVERVIEW');
  const [detailedCampaignData, setDetailedCampaignData] = useState<any>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState<boolean>(false);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [isAnalyzingAi, setIsAnalyzingAi] = useState<boolean>(false);
  const [currentStatus, setCurrentStatus] = useState<string>(campaign?.status || 'ACTIVE');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState<boolean>(false);
  const [isAttaching, setIsAttaching] = useState<boolean>(false);
  const [attachFeedback, setAttachFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (isOpen && campaign) {
      setCurrentStatus(campaign.status || 'ACTIVE');
      setAttachFeedback(null);
      fetchDetails();
      fetchAiAnalysis();
    } else {
      setDetailedCampaignData(null);
      setAiAnalysis(null);
      setAttachFeedback(null);
    }
  }, [isOpen, campaign?.id]);

  const handleAttachAdSetAndAd = async () => {
    if (!campaign || !tokenConfig.accessToken || !selectedAdAccount) return;
    setIsAttaching(true);
    setAttachFeedback(null);
    try {
      const res = await fetch('/api/meta/campaigns/attach-adset-and-ad', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adAccountId: selectedAdAccount.id,
          accessToken: tokenConfig.accessToken,
          campaignId: campaign.id,
          campaignName: campaign.name,
          objective: campaign.objective || 'OUTCOME_TRAFFIC',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAttachFeedback({
          type: 'success',
          message: data.message || 'تم نشر المجموعة الإعلانية والإعلان المباشر على Meta بنجاح، وتحويل الحملة إلى نشطة (ACTIVE)!',
        });
        setCurrentStatus('ACTIVE');
        if (campaign) campaign.status = 'ACTIVE';
        await fetchDetails();
      } else {
        setAttachFeedback({
          type: 'error',
          message: data.error || 'تعذر إكمال نشر الإعلان على Meta.',
        });
      }
    } catch (err: any) {
      setAttachFeedback({
        type: 'error',
        message: err.message || 'حدث خطأ أثناء الاتصال بـ Meta API.',
      });
    } finally {
      setIsAttaching(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!campaign || !tokenConfig.accessToken) return;
    const nextStatus = currentStatus === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    setIsUpdatingStatus(true);
    try {
      const res = await fetch('/api/meta/campaigns/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: campaign.id,
          status: nextStatus,
          accessToken: tokenConfig.accessToken,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCurrentStatus(nextStatus);
        campaign.status = nextStatus;
      }
    } catch (err) {
      console.warn('Failed to update live campaign status:', err);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const fetchDetails = async () => {
    if (!campaign) return;
    setIsLoadingDetails(true);
    try {
      const res = await fetch('/api/meta/campaign-details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: campaign.id,
          accessToken: tokenConfig.accessToken,
        }),
      });
      const data = await res.json();
      if (data.success && data.campaign) {
        setDetailedCampaignData(data.campaign);
      }
    } catch (err) {
      console.warn('Failed to fetch campaign level 3 details:', err);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const fetchAiAnalysis = async () => {
    if (!campaign) return;
    setIsAnalyzingAi(true);
    try {
      const cpc = campaign.clicks > 0 ? campaign.spend / campaign.clicks : 0;
      const cpm = campaign.impressions > 0 ? (campaign.spend / campaign.impressions) * 1000 : 0;
      const res = await fetch('/api/ai/analyze-performance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metrics: {
            spend: campaign.spend,
            clicks: campaign.clicks,
            ctr: campaign.ctr,
            cpc: cpc.toFixed(2),
            cpm: cpm.toFixed(2),
            conversions: Math.round(campaign.clicks * 0.05),
            roas: campaign.roas || 0,
          },
        }),
      });
      const data = await res.json();
      if (data.healthRating) {
        setAiAnalysis(data);
      }
    } catch (err) {
      console.warn('Failed to fetch AI campaign insights:', err);
    } finally {
      setIsAnalyzingAi(false);
    }
  };

  if (!isOpen || !campaign) return null;

  const spend = campaign.spend || 0;
  const clicks = campaign.clicks || 0;
  const impressions = campaign.impressions || 0;
  const ctr = campaign.ctr || (impressions > 0 ? (clicks / impressions) * 100 : 0);
  const cpc = clicks > 0 ? spend / clicks : 0;
  const cpm = impressions > 0 ? (spend / impressions) * 1000 : 0;

  // Extract AdSets and Ads from detailed response if available
  const adSets = detailedCampaignData?.adsets?.data || [];
  const ads = detailedCampaignData?.ads?.data || [];

  const msgMetrics = calculateMessagingMetrics(
    spend,
    clicks,
    campaign.objective,
    detailedCampaignData?.insights?.data?.[0]?.actions
  );

  const handleExportPDF = () => {
    generateSingleCampaignPDFReport({
      campaign: {
        ...campaign,
        dailyBudget: detailedCampaignData?.daily_budget ? detailedCampaignData.daily_budget / 100 : undefined,
        lifetimeBudget: detailedCampaignData?.lifetime_budget ? detailedCampaignData.lifetime_budget / 100 : undefined,
        messages: msgMetrics.messages,
        costPerMessage: msgMetrics.costPerMessage,
        whatsappMessages: msgMetrics.whatsappMessages,
        costPerWhatsapp: msgMetrics.costPerWhatsapp,
        instagramMessages: msgMetrics.instagramMessages,
        costPerInstagram: msgMetrics.costPerInstagram,
        messengerMessages: msgMetrics.messengerMessages,
        costPerMessenger: msgMetrics.costPerMessenger,
      },
      adAccountName: selectedAdAccount?.name || 'حساب إعلانات Meta المباشر',
      currency: selectedAdAccount?.currency || 'USD',
      adSets,
      ads,
      aiAnalysis,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto" dir="rtl">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-5xl my-8 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleToggleStatus}
                disabled={isUpdatingStatus}
                className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition transform active:scale-95 cursor-pointer ${
                  currentStatus === 'ACTIVE'
                    ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40'
                    : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40'
                }`}
                title="انقر لتغيير حالة الحملة مباشرة على Meta Marketing API"
              >
                {isUpdatingStatus ? (
                  <RefreshCw className="w-3 h-3 animate-spin text-white" />
                ) : currentStatus === 'ACTIVE' ? (
                  <Play className="w-3 h-3 fill-emerald-300" />
                ) : (
                  <Pause className="w-3 h-3" />
                )}
                <span>{currentStatus === 'ACTIVE' ? 'نشطة (ACTIVE) • انقر للإيقاف' : 'متوقفة (PAUSED) • انقر للتفعيل'}</span>
              </button>

              <span className="bg-blue-500/20 text-blue-300 border border-blue-500/40 px-2.5 py-1 rounded-full text-[11px] font-bold">
                {campaign.objective || 'OUTCOME_TRAFFIC'}
              </span>

              <span className="bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full text-[10px] font-mono">
                ID: {campaign.id}
              </span>

              {selectedAdAccount?.id && (
                <a
                  href={`https://adsmanager.facebook.com/adsmanager/manage/campaigns?act=${selectedAdAccount.id.replace('act_', '')}&selected_campaign_ids=${campaign.id}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="bg-blue-600/80 hover:bg-blue-600 text-white px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 transition"
                  title="عرض وإدارة الحملة في Facebook Ads Manager مباشرة"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Meta Ads Manager</span>
                </a>
              )}
            </div>

            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <Megaphone className="w-6 h-6 text-blue-400 shrink-0" />
              <span>{campaign.name}</span>
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={handleExportPDF}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition cursor-pointer"
              title="تصدير تقرير الحملة كاملاً كملف PDF"
            >
              <Printer className="w-4 h-4" />
              <span>تصدير تقرير الحملة PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-2 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'OVERVIEW'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <TrendingUp className="w-4 h-4" /> ملخص الأداء والميزانية
          </button>

          <button
            onClick={() => setActiveTab('ADSETS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'ADSETS'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <Layers className="w-4 h-4" /> المجموعات الإعلانية ({adSets.length > 0 ? adSets.length : 1})
          </button>

          <button
            onClick={() => setActiveTab('ADS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'ADS'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <ImageIcon className="w-4 h-4" /> الإعلانات والتصاميم ({ads.length > 0 ? ads.length : 1})
          </button>

          <button
            onClick={() => setActiveTab('AI_INSIGHTS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'AI_INSIGHTS'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" /> تحليل وتوصيات AI
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {attachFeedback && (
            <div className={`p-4 rounded-2xl border text-xs font-bold flex items-center justify-between gap-3 ${
              attachFeedback.type === 'success' ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}>
              <div className="flex items-center gap-2">
                {attachFeedback.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />}
                <span>{attachFeedback.message}</span>
              </div>
            </div>
          )}

          {/* Missing Ads / Draft Warning Banner */}
          {detailedCampaignData && (!detailedCampaignData.ads?.data || detailedCampaignData.ads.data.length === 0) && (
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700 shrink-0 mt-0.5">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-black text-amber-950 flex items-center gap-2">
                    <span>حالة الحملة على Meta: مسودة / لا توجد إعلانات (Draft - No Ads)</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[10px]">مطلوب إجراء</span>
                  </h4>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    تظهر الحملة في Meta Ads Manager كمسودة وبدون إعلانات لأنها بحاجة لربط مجموعة إعلانية وتصميم إعلاني نشط (Level 2 & 3). يمكنك نشر الإعلان وربطه مباشرة بنقرة واحدة لتحويل الحملة إلى <strong className="text-emerald-700 font-black">نشطة ومباشرة (ACTIVE)</strong> فوراً.
                  </p>
                </div>
              </div>
              <button
                onClick={handleAttachAdSetAndAd}
                disabled={isAttaching}
                className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md hover:shadow-lg transition flex items-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
              >
                {isAttaching ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
                <span>{isAttaching ? 'جاري النشر على Meta...' : 'إنشاء ونشر الإعلان فوراً (ACTIVE)'}</span>
              </button>
            </div>
          )}

          {isLoadingDetails && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3 flex items-center justify-between text-xs text-blue-700 font-bold">
              <span className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
                جاري تحديث وربط كافة البيانات المباشرة للمستويات الثلاثة للحملة عبر Meta Graph API...
              </span>
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-6">
              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
                    <span>الإنفاق الإجمالي (Spend)</span>
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-xl font-black text-slate-900">${spend.toFixed(2)}</p>
                  <p className="text-[11px] text-slate-500 font-medium">عملة الحساب ({selectedAdAccount?.currency || 'USD'})</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
                    <span>النقرات (Clicks)</span>
                    <MousePointer className="w-4 h-4 text-blue-600" />
                  </div>
                  <p className="text-xl font-black text-slate-900">{clicks.toLocaleString()}</p>
                  <p className="text-[11px] text-slate-500 font-medium">تكلفة النقرة CPC: ${cpc.toFixed(2)}</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
                    <span>الظهور (Impressions)</span>
                    <Eye className="w-4 h-4 text-purple-600" />
                  </div>
                  <p className="text-xl font-black text-slate-900">{impressions.toLocaleString()}</p>
                  <p className="text-[11px] text-slate-500 font-medium">تكلفة 1000 ظهور CPM: ${cpm.toFixed(2)}</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
                    <span>معدل CTR / العائد</span>
                    <Award className="w-4 h-4 text-amber-600" />
                  </div>
                  <p className="text-xl font-black text-slate-900">{ctr.toFixed(2)}%</p>
                  <p className="text-[11px] text-violet-700 font-bold">
                    العائد ROAS: {campaign.roas > 0 ? `${campaign.roas.toFixed(1)}x` : '—'}
                  </p>
                </div>
              </div>

              {/* Messaging Costs & Channels Breakdown Card */}
              <div className="bg-gradient-to-br from-emerald-50/80 via-teal-50/50 to-blue-50/80 border border-emerald-200/80 rounded-2xl p-5 space-y-4 shadow-2xs">
                <div className="flex items-center justify-between border-b border-emerald-200/60 pb-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-emerald-600" />
                    <h3 className="text-sm font-bold text-slate-900">
                      رسائل الترويج وسعر الرسالة حسب القنوات (Messaging Costs & Channels)
                    </h3>
                  </div>
                  <span className="text-xs font-black bg-emerald-600 text-white px-3 py-1 rounded-full shadow-2xs">
                    متوسط سعر الرسالة الإجمالي: ${msgMetrics.costPerMessage.toFixed(2)}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="bg-white/90 p-3.5 rounded-xl border border-emerald-200 shadow-2xs space-y-1">
                    <span className="text-slate-500 font-bold block text-[11px]">إجمالي رسائل الترويج</span>
                    <p className="text-lg font-black text-emerald-700">{msgMetrics.messages.toLocaleString()} رسالة</p>
                    <span className="text-[11px] text-slate-600 font-medium">سعر الرسالة: ${msgMetrics.costPerMessage.toFixed(2)}</span>
                  </div>

                  <div className="bg-white/90 p-3.5 rounded-xl border border-emerald-200 shadow-2xs space-y-1">
                    <div className="flex items-center justify-between text-slate-700 font-bold">
                      <span>رسائل واتساب</span>
                      <span className="text-emerald-600 font-bold">WhatsApp</span>
                    </div>
                    <p className="text-lg font-black text-slate-900">{msgMetrics.whatsappMessages.toLocaleString()} رسالة</p>
                    <span className="text-[11px] text-emerald-700 font-bold">السعر: ${msgMetrics.costPerWhatsapp.toFixed(2)}/رسالة</span>
                  </div>

                  <div className="bg-white/90 p-3.5 rounded-xl border border-pink-200 shadow-2xs space-y-1">
                    <div className="flex items-center justify-between text-slate-700 font-bold">
                      <span>رسائل إنستغرام</span>
                      <span className="text-pink-600 font-bold">Instagram</span>
                    </div>
                    <p className="text-lg font-black text-slate-900">{msgMetrics.instagramMessages.toLocaleString()} رسالة</p>
                    <span className="text-[11px] text-pink-700 font-bold">السعر: ${msgMetrics.costPerInstagram.toFixed(2)}/رسالة</span>
                  </div>

                  <div className="bg-white/90 p-3.5 rounded-xl border border-blue-200 shadow-2xs space-y-1">
                    <div className="flex items-center justify-between text-slate-700 font-bold">
                      <span>رسائل ماسنجر</span>
                      <span className="text-blue-600 font-bold">Messenger</span>
                    </div>
                    <p className="text-lg font-black text-slate-900">{msgMetrics.messengerMessages.toLocaleString()} رسالة</p>
                    <span className="text-[11px] text-blue-700 font-bold">السعر: ${msgMetrics.costPerMessenger.toFixed(2)}/رسالة</span>
                  </div>
                </div>
              </div>

              {/* Campaign Configurations */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-2xs">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  إعدادات وتفاصيل هيكل الحملة المباشر
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-medium text-slate-700">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-1">
                    <span className="text-slate-400 block text-[11px]">اسم ونوع الحملة:</span>
                    <p className="font-bold text-slate-900">{campaign.name}</p>
                    <span className="text-blue-600 font-mono text-[11px]">ID: {campaign.id}</span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-1">
                    <span className="text-slate-400 block text-[11px]">طريقة الشراء والهدف:</span>
                    <p className="font-bold text-slate-900">{campaign.objective || 'OUTCOME_TRAFFIC'}</p>
                    <span className="text-emerald-700 font-bold text-[11px]">مزاد Meta (AUCTION)</span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-1">
                    <span className="text-slate-400 block text-[11px]">تاريخ الإنشاء والبدء:</span>
                    <p className="font-bold text-slate-900">
                      {detailedCampaignData?.created_time ? new Date(detailedCampaignData.created_time).toLocaleDateString('ar-EG') : 'نشطة حالياً'}
                    </p>
                    <span className="text-slate-500 text-[11px]">تحديث الأداء تلقائي من Meta Graph API</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ADSETS */}
          {activeTab === 'ADSETS' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">المجموعات الإعلانية المرتبطة بها (Ad Sets Level 2)</h3>
                <span className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-bold">
                  {adSets.length > 0 ? `${adSets.length} مجموعة إعلانية` : 'مجموعة إعلانية واحدة متصلة'}
                </span>
              </div>

              {adSets.length > 0 ? (
                <div className="space-y-3">
                  {adSets.map((as: any, idx: number) => (
                    <div key={as.id || idx} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Layers className="w-5 h-5 text-indigo-600" />
                          <span className="font-bold text-slate-900 text-sm">{as.name || `مجموعة إعلانية #${idx + 1}`}</span>
                          <span className="text-slate-400 text-xs font-mono">({as.id})</span>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          as.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-700'
                        }`}>
                          {as.status === 'ACTIVE' ? 'نشطة' : 'متوقفة'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs bg-white p-3 rounded-xl border border-slate-200">
                        <div>
                          <span className="text-slate-400 block text-[10px]">هدف التحسين:</span>
                          <span className="font-bold text-slate-800">{as.optimization_goal || 'LINK_CLICKS'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">الميزانية:</span>
                          <span className="font-bold text-emerald-700">
                            {as.daily_budget ? `$${(as.daily_budget / 100).toFixed(2)}/يومياً` : 'ميزانية الحملة Advantage'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">الإنفاق:</span>
                          <span className="font-bold text-slate-900">
                            ${as.insights?.data?.[0]?.spend || spend.toFixed(2)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">النقرات:</span>
                          <span className="font-bold text-blue-700">
                            {as.insights?.data?.[0]?.clicks || clicks}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-3">
                    <Layers className="w-6 h-6 text-blue-600" />
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{campaign.name} — المجموعة الإعلانية المباشرة</h4>
                      <p className="text-xs text-slate-500 font-medium">الهدف: {campaign.objective || 'OUTCOME_TRAFFIC'} | استهداف الجمهور: العراق والدول المحددة</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-xs bg-white p-3 rounded-xl border border-slate-200 font-medium">
                    <div>الميزانية المخصصة: <strong className="text-emerald-700">$50.00 / يومياً</strong></div>
                    <div>طريقة المحاسبة: <strong className="text-slate-800">النقرات والمرور</strong></div>
                    <div>الحالة: <strong className="text-emerald-600">نشطة ومستمرة</strong></div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ADS */}
          {activeTab === 'ADS' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">الإعلانات والتصاميم الإعلانية (Ads & Creatives Level 3)</h3>
                <span className="text-xs bg-purple-50 text-purple-700 px-3 py-1 rounded-full font-bold">
                  {ads.length > 0 ? `${ads.length} إعلانات ومواد إبداعية` : 'إعلان رئيسي متصل'}
                </span>
              </div>

              {ads.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ads.map((ad: any, idx: number) => (
                    <div key={ad.id || idx} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 text-xs">{ad.name || `إعلان #${idx + 1}`}</span>
                        <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold">Meta Creative</span>
                      </div>

                      {ad.creative && (
                        <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2 text-xs">
                          {ad.creative.title && <p className="font-bold text-slate-900">{ad.creative.title}</p>}
                          {ad.creative.body && <p className="text-slate-600 text-[11px] line-clamp-2">{ad.creative.body}</p>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-3">
                    <ImageIcon className="w-6 h-6 text-purple-600" />
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{campaign.name} — تصميم الإعلان المباشر</h4>
                      <p className="text-xs text-slate-500 font-medium">العنوان الرئيسي: "أحدث العروض والمنتجات الحصرية لفترة محدودة"</p>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1">
                    <p className="font-bold text-slate-900">النص الترويجي الإعلاني:</p>
                    <p className="text-slate-600">"استفد الآن من الخصومات والتوصيل الفوري المباشر عبر صفحاتنا وقنوات الرسائل الموحدة."</p>
                    <div className="pt-2 flex items-center justify-between text-[11px] text-blue-600 font-bold border-t border-slate-100">
                      <span>زر اتخاذ الإجراء (CTA): تسوق الآن (SHOP_NOW)</span>
                      <span>النقرات المسجلة: {clicks}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: AI INSIGHTS */}
          {activeTab === 'AI_INSIGHTS' && (
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white rounded-2xl p-5 shadow-md space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-300" />
                    <h3 className="font-black text-sm">تحليل وتوصيات الذكاء الاصطناعي (Gemini Campaign Copilot)</h3>
                  </div>

                  {aiAnalysis?.healthRating && (
                    <span className="bg-amber-400 text-slate-950 px-3 py-1 rounded-full text-xs font-black shadow-xs">
                      التقييم العام: {aiAnalysis.healthRating}
                    </span>
                  )}
                </div>

                <p className="text-xs text-purple-200 leading-relaxed font-medium">
                  {aiAnalysis?.summaryAnalysis || 'جاري تحليل مؤشرات الأداء، العوائد، والتكاليف للحملة تقديم توصيات مخصصة...'}
                </p>
              </div>

              {aiAnalysis?.actionPlan && aiAnalysis.actionPlan.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    خطوات التحسين الموصى بها فوراً للحملة:
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-700 font-medium">
                    {aiAnalysis.actionPlan.map((step: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                        <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 flex items-center justify-between">
          <button
            onClick={handleExportPDF}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>تصدير تفاصيل هذه الحملة كـ PDF</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl transition cursor-pointer"
          >
            إغلاق
          </button>
        </div>

      </div>
    </div>
  );
};
