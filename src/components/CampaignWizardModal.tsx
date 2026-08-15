import React, { useState } from 'react';
import {
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  Megaphone,
  Sparkles,
  Sliders,
  DollarSign,
  Target,
  FileText,
  Send,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Layers,
  Facebook,
  Instagram,
  MessageCircle,
  Phone,
  Globe,
  Upload,
  BarChart2,
  ShieldAlert,
  PlusCircle,
  Image as ImageIcon,
  Wand2,
  Cpu,
  Eye,
  Activity,
  Compass,
  ExternalLink,
} from 'lucide-react';
import {
  CampaignWizardState,
  MainObjectiveCategory,
  MetaPage,
  MetaAdAccount,
  MetaTokenConfig,
  CampaignListItem,
} from '../types';
import { AIAudienceBuilder } from './AIAudienceBuilder';

interface CampaignWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  tokenConfig: MetaTokenConfig;
  pages: MetaPage[];
  adAccounts: MetaAdAccount[];
  selectedAdAccount: MetaAdAccount | null;
  onCampaignCreated: (newCampaign?: CampaignListItem) => void;
  onAddCustomPage?: (pageId: string) => Promise<void>;
}

export const CampaignWizardModal: React.FC<CampaignWizardModalProps> = ({
  isOpen,
  onClose,
  tokenConfig,
  pages,
  adAccounts,
  selectedAdAccount,
  onCampaignCreated,
  onAddCustomPage,
}) => {
  // Wizard Stages:
  // 'PHASE1_OBJECTIVE' -> 'PHASE2_SETUP_METHOD' -> 'PHASE3_STEP1_CAMPAIGN' -> 'PHASE3_STEP2_ADSET' -> 'PHASE3_STEP3_AD' -> 'PUBLISH_PREVIEW'
  const [currentPhase, setCurrentPhase] = useState<
    'PHASE1_OBJECTIVE' | 'PHASE2_SETUP_METHOD' | 'PHASE3_STEP1_CAMPAIGN' | 'PHASE3_STEP2_ADSET' | 'PHASE3_STEP3_AD' | 'PUBLISH_PREVIEW'
  >('PHASE1_OBJECTIVE');

  // Initial State for Campaign Wizard
  const [formData, setFormData] = useState<CampaignWizardState>({
    buyingType: 'AUCTION',
    objective: 'OUTCOME_TRAFFIC',
    subObjective: 'Website',
    setupMethod: 'MANUAL',

    // Level 1: Campaign
    campaignName: 'حملة ترويجية جديدة - Meta',
    status: 'ACTIVE',
    isAdvantageBudget: true,
    budgetType: 'DAILY',
    budgetAmount: 50,
    bidStrategy: 'LOWEST_COST_WITHOUT_CAP',
    abTestEnabled: false,
    specialAdCategory: 'NONE',

    // Level 2: Ad Set
    adSetName: 'مجموعة إعلانية مستهدفة 1',
    conversionLocation: 'WEBSITE',
    selectedPageId: pages[0]?.id || '',
    selectedInstagramId: pages[0]?.instagram_business_account?.id || '',
    whatsappNumber: '+9647700000000',
    messagingDestination: 'MESSENGER',
    performanceGoal: 'MAXIMIZE_CLICKS',
    valueRulesEnabled: false,
    startDate: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    targeting: {
      countries: ['IQ', 'SA', 'EG', 'AE'],
      states: [],
      cities: ['بغداد', 'البصرة', 'أربيل', 'الرياض'],
      radiusKm: 40,
      ageMin: 18,
      ageMax: 55,
      gender: 'ALL',
      languages: ['Arabic', 'English'],
      interests: ['تجارة إلكترونية', 'تسوق أونلاين', 'تكنولوجيا الهواتف', 'عروض تجارية'],
      behaviors: ['متسوقون متفاعلون'],
      customAudiences: [],
      lookalikeAudiences: [],
    },
    placements: {
      isAdvantagePlus: true,
      facebookFeed: true,
      instagramFeed: true,
      stories: true,
      reels: true,
      messenger: true,
      audienceNetwork: true,
    },

    // Level 3: Ad
    adName: 'إعلان بصري جذاب 1',
    creative: {
      mediaType: 'SINGLE_IMAGE',
      mediaUrls: ['https://images.unsplash.com/photo-1556742049-0a67daf4005a?auto=format&fit=crop&w=1200&q=80'],
      primaryText: 'احصل على أقوى العروض والخصومات الحصرية اليوم مع خدمة التوصيل السريع وضمان الجودة!',
      headline: 'خصم خاص لفترة محدودة جداً 🔥',
      description: 'سارع بالطلب الآن قبل انتهاء الكمية المتاحة',
      callToAction: 'SHOP_NOW',
      websiteUrl: 'https://example.com/offer',
      testVariants: [],
      welcomeMessage: 'مرحباً بك! كيف يمكننا مساعدتك في الطلب اليوم؟',
      quickQuestions: ['ما هي تفاصيل السعر؟', 'هل يوجد توصيل للمحافظات؟'],
      pixelId: '1029384756102',
      conversionsApiEnabled: true,
      utmParameters: 'utm_source=meta_ads&utm_medium=cpc&utm_campaign=promo',
      postCreationMode: 'NEW_POST',
    },
  });

  const [isPublishing, setIsPublishing] = useState(false);
  const [publishResult, setPublishResult] = useState<any>(null);

  // AI Assistant States inside the Wizard
  const [aiIndustry, setAiIndustry] = useState('التجارة الإلكترونية والتسويق الرقمي');
  const [aiOfferInput, setAiOfferInput] = useState('عرض خصم 30% على المنتجات مع توصيل مجاني');
  const [isGeneratingAiStrategy, setIsGeneratingAiStrategy] = useState(false);
  const [isGeneratingAiAudience, setIsGeneratingAiAudience] = useState(false);
  const [isGeneratingAiCopy, setIsGeneratingAiCopy] = useState(false);
  const [isGeneratingAiImage, setIsGeneratingAiImage] = useState(false);

  const [aiAdCopies, setAiAdCopies] = useState<any[]>([]);
  const [aiSuggestedImages, setAiSuggestedImages] = useState<string[]>([]);
  const [aiVisualConcept, setAiVisualConcept] = useState<string>('');

  // Page Posts state
  const [pagePosts, setPagePosts] = useState<any[]>([]);
  const [isLoadingPagePosts, setIsLoadingPagePosts] = useState(false);

  // Custom Page ID addition inside Wizard Step 2
  const [wizardPageIdInput, setWizardPageIdInput] = useState('');
  const [isAddingWizardPage, setIsAddingWizardPage] = useState(false);

  const handleWizardAddPage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wizardPageIdInput.trim() || !onAddCustomPage) return;
    setIsAddingWizardPage(true);
    try {
      await onAddCustomPage(wizardPageIdInput.trim());
      setFormData((prev) => ({ ...prev, selectedPageId: wizardPageIdInput.trim() }));
      setWizardPageIdInput('');
    } catch (err: any) {
      alert(err.message || 'فشل جلب الصفحة');
    } finally {
      setIsAddingWizardPage(false);
    }
  };

  // Fetch posts for selected page
  const fetchPostsForSelectedPage = async (pageId: string) => {
    const pageObj = pages.find((p) => p.id === pageId) || pages[0];
    if (!pageObj || !pageObj.access_token) return;

    setIsLoadingPagePosts(true);
    try {
      const resp = await fetch('/api/meta/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageId: pageObj.id,
          pageAccessToken: pageObj.access_token,
        }),
      });
      const data = await resp.json();
      if (data.success && data.publishedPosts) {
        setPagePosts(data.publishedPosts);
      }
    } catch (err) {
      console.error('Failed to load page posts in wizard:', err);
    } finally {
      setIsLoadingPagePosts(false);
    }
  };

  React.useEffect(() => {
    if (formData.selectedPageId) {
      fetchPostsForSelectedPage(formData.selectedPageId);
    } else if (pages.length > 0) {
      setFormData((prev) => ({ ...prev, selectedPageId: pages[0].id }));
      fetchPostsForSelectedPage(pages[0].id);
    }
  }, [formData.selectedPageId, pages]);

  const activeSelectedPage = pages.find((p) => p.id === formData.selectedPageId) || pages[0];

  // Official Meta Objectives
  const metaObjectives = [
    {
      id: 'OUTCOME_AWARENESS' as MainObjectiveCategory,
      title: '1- الوعي (Awareness)',
      desc: 'عرض إعلاناتك للأشخاص الأكثر احتمالاً لتذكر إعلانك وبناء العلامة التجارية.',
      subs: ['الوعي بالعلامة التجاري', 'الوصول Reach', 'مشاهدات الفيديو'],
      color: 'border-blue-500/40 bg-blue-500/10 text-blue-600',
    },
    {
      id: 'OUTCOME_TRAFFIC' as MainObjectiveCategory,
      title: '2- الزيارات (Traffic)',
      desc: 'إرسال العملاء إلى موقعك الإلكتروني أو تطبيقك أو واتساب ومسنجر.',
      subs: ['زيارات الموقع', 'صفحة الهبوط', 'Messenger & WhatsApp'],
      color: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600',
    },
    {
      id: 'OUTCOME_ENGAGEMENT' as MainObjectiveCategory,
      title: '3- التفاعل (Engagement)',
      desc: 'زيادة الرسائل والتفاعلات والمشاركات مع منشورات الصفحة.',
      subs: ['تفاعل المنشورات', 'إرسال رسائل', 'المكالمات مباشرة'],
      color: 'border-amber-500/40 bg-amber-500/10 text-amber-600',
    },
    {
      id: 'OUTCOME_LEADS' as MainObjectiveCategory,
      title: '4- العملاء المحتملون (Leads)',
      desc: 'تجميع بيانات وأرقام العملاء عبر النماذج الفورية Instant Forms والواتساب.',
      subs: ['نماذج فورية', 'محادثات واتساب', 'تسجيل الموقع'],
      color: 'border-purple-500/40 bg-purple-500/10 text-purple-600',
    },
    {
      id: 'OUTCOME_APP_PROMOTION' as MainObjectiveCategory,
      title: '5- ترويج التطبيق (App Promotion)',
      desc: 'تشجيع مستخدمي الهواتف على تثبيت التطبيق وإجراء عمليات بداخله.',
      subs: ['تثبيت التطبيق', 'أحداث داخل التطبيق'],
      color: 'border-pink-500/40 bg-pink-500/10 text-pink-600',
    },
    {
      id: 'OUTCOME_SALES' as MainObjectiveCategory,
      title: '6- المبيعات (Sales)',
      desc: 'العثور على أشخاص من المحتمل أن يشتروا منتجاتك أو خدماتك مباشرة.',
      subs: ['تحويلات البكسل Pixel', 'مبيعات الكتالوج Catalog', 'مبيعات الواتساب'],
      color: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-600',
    },
  ];

  // AI Helper 1: Strategy & Objective AI Copilot
  const handleGenerateAiStrategy = async () => {
    setIsGeneratingAiStrategy(true);
    try {
      const resp = await fetch('/api/ai/suggest-campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          industry: aiIndustry,
          pageName: activeSelectedPage?.name || 'صفحتك التجارية',
          budget: `${formData.budgetAmount}$ يومياً`,
          country: formData.targeting.countries.join(', '),
        }),
      });

      const data = await resp.json();
      if (data.success && data.strategy) {
        const st = data.strategy;
        setFormData((prev) => ({
          ...prev,
          objective: (st.objective as any) || prev.objective,
          targeting: {
            ...prev.targeting,
            interests: st.targetInterests || prev.targeting.interests,
          },
          creative: {
            ...prev.creative,
            primaryText: st.adCopies?.[0]?.primaryText || prev.creative.primaryText,
            headline: st.adCopies?.[0]?.headline || prev.creative.headline,
            callToAction: (st.adCopies?.[0]?.callToAction as any) || prev.creative.callToAction,
          },
        }));
        if (st.adCopies) setAiAdCopies(st.adCopies);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingAiStrategy(false);
    }
  };

  // AI Helper 2: Audience & Pixel Finder
  const handleGenerateAiAudience = async () => {
    setIsGeneratingAiAudience(true);
    try {
      const resp = await fetch('/api/ai/audience-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: aiIndustry,
          objective: formData.objective,
          country: formData.targeting.countries.join(', '),
        }),
      });

      const data = await resp.json();
      if (data.success && data.audience) {
        const aud = data.audience;
        setFormData((prev) => ({
          ...prev,
          targeting: {
            ...prev.targeting,
            interests: aud.interests || prev.targeting.interests,
            behaviors: aud.behaviors || prev.targeting.behaviors,
            gender: aud.gender === 'رجال' ? 'MALE' : aud.gender === 'نساء' ? 'FEMALE' : 'ALL',
          },
        }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingAiAudience(false);
    }
  };

  // AI Helper 3: Ad Copywriter
  const handleGenerateAiCopy = async () => {
    setIsGeneratingAiCopy(true);
    try {
      const resp = await fetch('/api/ai/generate-ad-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productOffer: aiOfferInput,
          tone: 'احترافية ومحفزة للشراء والتواصل',
          objective: formData.objective,
        }),
      });

      const data = await resp.json();
      if (data.success && data.copies) {
        setAiAdCopies(data.copies);
        if (data.copies[0]) {
          setFormData((prev) => ({
            ...prev,
            creative: {
              ...prev.creative,
              primaryText: data.copies[0].primaryText,
              headline: data.copies[0].headline,
              description: data.copies[0].description || prev.creative.description,
            },
          }));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingAiCopy(false);
    }
  };

  // AI Helper 4: Ad Image Visual Designer
  const handleGenerateAiImage = async () => {
    setIsGeneratingAiImage(true);
    try {
      const resp = await fetch('/api/ai/generate-ad-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          headline: formData.creative.headline,
          prompt: aiOfferInput,
          category: aiIndustry,
        }),
      });

      const data = await resp.json();
      if (data.success) {
        setAiSuggestedImages(data.suggestedImages || []);
        setAiVisualConcept(data.visualConcept || '');
        if (data.suggestedImages?.[0]) {
          setFormData((prev) => ({
            ...prev,
            creative: {
              ...prev.creative,
              mediaUrls: [data.suggestedImages[0]],
            },
          }));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingAiImage(false);
    }
  };

  // Submit & Publish to Meta API
  const handlePublishToMeta = async () => {
    if (!selectedAdAccount || !tokenConfig.accessToken) {
      alert('مطلوب اختيار حساب إعلاني وتوفر توكن Meta المعّرف');
      return;
    }

    setIsPublishing(true);
    try {
      const resp = await fetch('/api/meta/campaigns/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adAccountId: selectedAdAccount.id,
          accessToken: tokenConfig.accessToken,
          campaignState: formData,
        }),
      });

      const data = await resp.json();
      if (data.success) {
        setPublishResult(data);
        onCampaignCreated(data.publishedCampaignData);
      } else {
        alert(data.error || 'فشل نشر الحملة على Meta Marketing API');
      }
    } catch (err: any) {
      alert(err.message || 'حدث خطأ غير متوقع أثناء نشر الحملة');
    } finally {
      setIsPublishing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto" dir="rtl">
      <div className="bg-white border border-slate-200 w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 border-b border-slate-800 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center font-bold text-white shadow-md">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold flex items-center gap-2 text-white">
                معالج إنشاء ونشر الحملات الإعلانية الرسمية (Meta Ads Manager)
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                هيكلية Meta كاملة (1- الحملات • 2- المجموعات الإعلانية • 3- الإعلانات) + مساعد الذكاء الاصطناعي
              </p>
            </div>
          </div>

          <button onClick={onClose} className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper Bar */}
        <div className="bg-slate-100 border-b border-slate-200 px-6 py-3 flex items-center justify-between text-xs text-slate-600 font-bold overflow-x-auto gap-2">
          <button
            onClick={() => setCurrentPhase('PHASE1_OBJECTIVE')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition ${
              currentPhase === 'PHASE1_OBJECTIVE' || currentPhase === 'PHASE2_SETUP_METHOD'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'hover:bg-slate-200'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white/20 text-current flex items-center justify-center text-[11px]">1</span>
            <span>الهدف والأتمتة</span>
          </button>

          <ChevronLeft className="w-4 h-4 text-slate-400 flex-shrink-0" />

          <button
            onClick={() => setCurrentPhase('PHASE3_STEP1_CAMPAIGN')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition ${
              currentPhase === 'PHASE3_STEP1_CAMPAIGN' ? 'bg-blue-600 text-white shadow-xs' : 'hover:bg-slate-200'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white/20 text-current flex items-center justify-center text-[11px]">2</span>
            <span>1️⃣ مستوى الحملة (Campaign)</span>
          </button>

          <ChevronLeft className="w-4 h-4 text-slate-400 flex-shrink-0" />

          <button
            onClick={() => setCurrentPhase('PHASE3_STEP2_ADSET')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition ${
              currentPhase === 'PHASE3_STEP2_ADSET' ? 'bg-indigo-600 text-white shadow-xs' : 'hover:bg-slate-200'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white/20 text-current flex items-center justify-center text-[11px]">3</span>
            <span>2️⃣ المجموعة الإعلانية (Ad Set)</span>
          </button>

          <ChevronLeft className="w-4 h-4 text-slate-400 flex-shrink-0" />

          <button
            onClick={() => setCurrentPhase('PHASE3_STEP3_AD')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition ${
              currentPhase === 'PHASE3_STEP3_AD' ? 'bg-emerald-600 text-white shadow-xs' : 'hover:bg-slate-200'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white/20 text-current flex items-center justify-center text-[11px]">4</span>
            <span>3️⃣ الإعلان والوسائط (Ad)</span>
          </button>

          <ChevronLeft className="w-4 h-4 text-slate-400 flex-shrink-0" />

          <button
            onClick={() => setCurrentPhase('PUBLISH_PREVIEW')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition ${
              currentPhase === 'PUBLISH_PREVIEW' ? 'bg-violet-600 text-white shadow-xs' : 'hover:bg-slate-200'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white/20 text-current flex items-center justify-center text-[11px]">5</span>
            <span>🚀 النشر المباشر</span>
          </button>
        </div>

        {/* Modal Scroll Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
          {/* ========================================================= */}
          {/* PHASE 1: OBJECTIVE SELECTION */}
          {/* ========================================================= */}
          {currentPhase === 'PHASE1_OBJECTIVE' && (
            <div className="space-y-6">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">نوع الشراء والإطلاق (Buying Type)</h4>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">مزاد (Auction) — الطريقة الرسمية المعتمدة تنافسياً على فيسبوك وإنستغرام</p>
                </div>
                <span className="bg-blue-600 text-white px-3.5 py-1 rounded-xl text-xs font-bold w-fit shadow-xs">
                  مزاد (Auction)
                </span>
              </div>

              {/* Objectives Grid */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-base">اختيار هدف الحملة الإعلانية الرسمية من أهداف ميتا الستة:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {metaObjectives.map((obj) => {
                    const isSelected = formData.objective === obj.id;
                    return (
                      <div
                        key={obj.id}
                        onClick={() => setFormData((prev) => ({ ...prev, objective: obj.id, subObjective: obj.subs[0] }))}
                        className={`p-5 rounded-2xl border cursor-pointer transition relative space-y-3 flex flex-col justify-between ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/90 ring-2 ring-blue-500/20 shadow-md'
                            : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <h5 className="font-bold text-slate-900 text-sm">{obj.title}</h5>
                            {isSelected && <CheckCircle2 className="w-5 h-5 text-blue-600" />}
                          </div>
                          <p className="text-xs text-slate-600 font-medium leading-relaxed">{obj.desc}</p>
                        </div>
                        <div className="flex flex-wrap gap-1 pt-2 border-t border-slate-200/60">
                          {obj.subs.map((s, idx) => (
                            <span key={idx} className="bg-white border border-slate-200 text-slate-700 font-bold text-[10px] px-2 py-0.5 rounded">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* PHASE 2: SETUP METHOD */}
          {/* ========================================================= */}
          {currentPhase === 'PHASE2_SETUP_METHOD' && (
            <div className="space-y-6 max-w-2xl mx-auto py-4">
              <h4 className="font-bold text-slate-900 text-lg text-center">طريقة إعداد الحملة الإعلانية</h4>
              <p className="text-xs text-slate-500 text-center font-medium">اختر بين الأتمتة المتقدمة بالذكاء الاصطناعي أو الإعداد اليدوي بخصائص ميتا كاملة.</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, setupMethod: 'SMART_AI' }));
                    handleGenerateAiStrategy();
                    setCurrentPhase('PHASE3_STEP1_CAMPAIGN');
                  }}
                  className={`p-6 rounded-2xl border cursor-pointer transition space-y-4 text-right ${
                    formData.setupMethod === 'SMART_AI'
                      ? 'border-violet-600 bg-violet-50 shadow-md'
                      : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <div className="p-3 bg-violet-100 text-violet-700 rounded-xl w-fit">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <h5 className="font-bold text-slate-900 text-base">الإعداد الموجه بالذكاء الاصطناعي (Smart AI Copilot)</h5>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                    يقوم نموذج Gemini آلياً باقتراح الميزانية المثالية، الاستهداف التفصيلي، والجمهور، مع صياغة أفكار الإعلانات بكبسة زر.
                  </p>
                </div>

                <div
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, setupMethod: 'MANUAL' }));
                    setCurrentPhase('PHASE3_STEP1_CAMPAIGN');
                  }}
                  className={`p-6 rounded-2xl border cursor-pointer transition space-y-4 text-right ${
                    formData.setupMethod === 'MANUAL'
                      ? 'border-blue-600 bg-blue-50 shadow-md'
                      : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <div className="p-3 bg-blue-100 text-blue-700 rounded-xl w-fit">
                    <Sliders className="w-6 h-6" />
                  </div>
                  <h5 className="font-bold text-slate-900 text-base">الإعداد اليدوي الكامل (Manual Setup)</h5>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                    التحكم الدقيق والشامل يدوياً بكافة خصائص الحملة والمجموعة الإعلانية وتصاميم الوسائط والبكسل.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* LEVEL 1: CAMPAIGN LEVEL (الحملات الإعلانية) */}
          {/* ========================================================= */}
          {currentPhase === 'PHASE3_STEP1_CAMPAIGN' && (
            <div className="space-y-6 text-xs">
              <div className="bg-blue-600 text-white p-4 rounded-2xl shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Megaphone className="w-5 h-5" />
                  <span className="font-extrabold text-sm">المستوى الأول: تفاصيل وإستراتيجية الحملة الإعلانية (Campaign Level)</span>
                </div>
                <span className="bg-white/20 text-white px-3 py-1 rounded-full text-[11px] font-bold">1 / 3 Meta Level</span>
              </div>

              {/* AI Campaign Strategy Copilot Card */}
              <div className="bg-gradient-to-r from-violet-50 to-indigo-50 border border-violet-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-violet-600" />
                    <h5 className="font-bold text-violet-950 text-sm">مساعد إستراتيجية الحملات بالذكاء الاصطناعي</h5>
                  </div>
                  <button
                    onClick={handleGenerateAiStrategy}
                    disabled={isGeneratingAiStrategy}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl flex items-center gap-1.5 transition text-xs disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingAiStrategy ? 'animate-spin' : ''}`} />
                    توليد وتحديث الإستراتيجية بالذكاء الاصطناعي
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">مجال العمل / النشاط:</label>
                    <input
                      type="text"
                      value={aiIndustry}
                      onChange={(e) => setAiIndustry(e.target.value)}
                      placeholder="مثال: مطعم، ملابس، الكترونيات، دورات..."
                      className="w-full bg-white border border-violet-200 rounded-xl p-2.5 text-slate-900 outline-none font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">العرض أو الخدمة المراد ترويجها:</label>
                    <input
                      type="text"
                      value={aiOfferInput}
                      onChange={(e) => setAiOfferInput(e.target.value)}
                      placeholder="وصف مختصر للعرض..."
                      className="w-full bg-white border border-violet-200 rounded-xl p-2.5 text-slate-900 outline-none font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* Campaign Basic Settings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-800 font-bold mb-1">اسم الحملة الإعلانية (Campaign Name):</label>
                  <input
                    type="text"
                    value={formData.campaignName}
                    onChange={(e) => setFormData((prev) => ({ ...prev, campaignName: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 outline-none focus:border-blue-500 font-bold text-sm"
                  />
                </div>

                <div>
                  <label className="block text-slate-800 font-bold mb-1">
                    حالة الحملة عند النشر على Meta:
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value as any }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 outline-none font-bold"
                  >
                    <option value="ACTIVE">🟢 نشطة ونشر مباشر حقيقي (ACTIVE - تبدأ الظهور بعد مراجعة ميتا مباشرة)</option>
                    <option value="PAUSED">⏸️ متوقفة مؤقتاً / مسودة (PAUSED - حفظ بدون تشغيل فوري)</option>
                  </select>
                  <p className="text-[10px] text-emerald-600 font-bold mt-1">
                    * عند اختيار (نشطة ACTIVE) يتم إرسال الحملة والمجموعة والإعلان بحالة تشغيلية كاملة لتدخل في مزاد ميتا فوراً.
                  </p>
                </div>
              </div>

              {/* Advantage+ Budget (CBO / ABO) */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-slate-900 text-sm">ميزانية حملة Advantage+ الإعلانية (CBO)</h5>
                    <p className="text-slate-500 text-xs mt-0.5 font-medium">
                      توزيع الميزانية آلياً بين المجموعات الإعلانية لتحقيق أقصى عدد من نتائج التحويل.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.isAdvantageBudget}
                    onChange={(e) => setFormData((prev) => ({ ...prev, isAdvantageBudget: e.target.checked }))}
                    className="w-5 h-5 text-blue-600 rounded cursor-pointer"
                  />
                </div>

                {formData.isAdvantageBudget && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                    <div>
                      <label className="block text-slate-700 font-bold mb-1">نوع الميزانية:</label>
                      <select
                        value={formData.budgetType}
                        onChange={(e) => setFormData((prev) => ({ ...prev, budgetType: e.target.value as any }))}
                        className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 outline-none font-bold"
                      >
                        <option value="DAILY">ميزانية يومية (Daily Budget)</option>
                        <option value="LIFETIME">ميزانية إجمالية للحملة (Lifetime Budget)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-1">مبلغ الميزانية بالدولار ($):</label>
                      <input
                        type="number"
                        value={formData.budgetAmount}
                        onChange={(e) => setFormData((prev) => ({ ...prev, budgetAmount: parseFloat(e.target.value) || 0 }))}
                        className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 font-extrabold outline-none text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-1">إستراتيجية عروض الأسعار (Bid Strategy):</label>
                      <select
                        value={formData.bidStrategy}
                        onChange={(e) => setFormData((prev) => ({ ...prev, bidStrategy: e.target.value as any }))}
                        className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 outline-none font-bold"
                      >
                        <option value="LOWEST_COST_WITHOUT_CAP">أعلى حجم مبيعات (Highest Volume)</option>
                        <option value="COST_CAP">سقف التكلفة (Cost Cap)</option>
                        <option value="BID_CAP">سقف العروض (Bid Cap)</option>
                        <option value="TARGET_COST">التكلفة المستهدفة (Target Cost)</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Special Ad Categories */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <label className="block text-slate-800 font-bold">الفئات الإعلانية الخاصة (Special Ad Categories):</label>
                <select
                  value={formData.specialAdCategory}
                  onChange={(e) => setFormData((prev) => ({ ...prev, specialAdCategory: e.target.value as any }))}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 outline-none font-bold"
                >
                  <option value="NONE">لا توجد (إعلانات منتجات وخدمات وتجارة عادية)</option>
                  <option value="FINANCIAL">الفئة المالية والإئتمان (Credit / Loans)</option>
                  <option value="EMPLOYMENT">التوظيف والفرص الوظيفية (Employment)</option>
                  <option value="HOUSING">الإسكان والعقارات (Housing)</option>
                  <option value="ISSUES_ELECTIONS_POLITICS">الانتخابات والقضايا الاجتماعية والسياسية</option>
                </select>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* LEVEL 2: AD SET LEVEL (المجموعات الإعلانية) */}
          {/* ========================================================= */}
          {currentPhase === 'PHASE3_STEP2_ADSET' && (
            <div className="space-y-6 text-xs">
              <div className="bg-indigo-600 text-white p-4 rounded-2xl shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  <span className="font-extrabold text-sm">المستوى الثاني: إعدادات المجموعة الإعلانية والبكسل والجمهور (Ad Set Level)</span>
                </div>
                <span className="bg-white/20 text-white px-3 py-1 rounded-full text-[11px] font-bold">2 / 3 Meta Level</span>
              </div>

              {/* 1. Page Identity */}
              <div className="bg-indigo-50/60 border border-indigo-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Facebook className="w-4 h-4 text-indigo-600" /> هُوية صفحة فيسبوك وحساب إنستغرام المرتبط:
                  </h5>
                  <span className="text-[11px] text-indigo-700 bg-white px-2.5 py-0.5 rounded-full font-bold border border-indigo-200">
                    مطلوب لنشر المجموعات والإعلانات
                  </span>
                </div>

                {pages.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {pages.map((pg) => {
                      const isSelected = formData.selectedPageId === pg.id;
                      return (
                        <div
                          key={pg.id}
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              selectedPageId: pg.id,
                              selectedInstagramId: pg.instagram_business_account?.id || '',
                            }));
                            fetchPostsForSelectedPage(pg.id);
                          }}
                          className={`p-3.5 rounded-xl border cursor-pointer transition flex items-center gap-3 ${
                            isSelected
                              ? 'bg-white border-indigo-600 ring-2 ring-indigo-500/20 shadow-xs'
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {pg.picture?.data?.url ? (
                            <img src={pg.picture.data.url} alt={pg.name} className="w-10 h-10 rounded-xl object-cover border border-slate-200" />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                              <Facebook className="w-5 h-5" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h6 className="font-bold text-slate-900 text-xs truncate">{pg.name}</h6>
                            <p className="text-[10px] text-slate-500 truncate">
                              ID: {pg.id}
                              {pg.instagram_business_account?.username && (
                                <span className="text-pink-600 font-bold ms-1">(@{pg.instagram_business_account.username})</span>
                              )}
                            </p>
                          </div>
                          {isSelected && <CheckCircle2 className="w-5 h-5 text-indigo-600 flex-shrink-0" />}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-white p-4 rounded-xl border border-slate-200 text-slate-600 text-xs text-center font-medium">
                    يمكنك استخدام الصفحة الافتراضية للبدء فوراً.
                  </div>
                )}

                {/* Direct Custom Page ID fetcher */}
                {onAddCustomPage && (
                  <form onSubmit={handleWizardAddPage} className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 border-t border-indigo-200">
                    <span className="text-[11px] text-slate-700 font-bold whitespace-nowrap">ربط صفحة يدوياً عبر المعرّف (Page ID):</span>
                    <input
                      type="text"
                      value={wizardPageIdInput}
                      onChange={(e) => setWizardPageIdInput(e.target.value)}
                      placeholder="مثال: 1029384756"
                      className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 font-mono outline-none flex-1"
                    />
                    <button
                      type="submit"
                      disabled={isAddingWizardPage || !wizardPageIdInput.trim()}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      {isAddingWizardPage ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
                      جلب وربط
                    </button>
                  </form>
                )}
              </div>

              {/* AI Audience Builder Tool */}
              <AIAudienceBuilder
                selectedPage={activeSelectedPage}
                onApplyAudience={(audience) => {
                  setFormData((prev) => ({
                    ...prev,
                    ageMin: audience.ageMin,
                    ageMax: audience.ageMax,
                    selectedLocations: audience.locations.length > 0 ? audience.locations : prev.selectedLocations,
                    detailedInterests: audience.interests.length > 0 ? audience.interests : prev.detailedInterests,
                    primaryText: audience.adHooks.length > 0 ? audience.adHooks[0] : prev.primaryText,
                  }));
                }}
              />

              {/* Conversion Location & Ad Set Name */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-800 font-bold mb-1">اسم المجموعة الإعلانية (Ad Set Name):</label>
                  <input
                    type="text"
                    value={formData.adSetName}
                    onChange={(e) => setFormData((prev) => ({ ...prev, adSetName: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-800 font-bold mb-1">موقع التحويل والهدف (Conversion Location):</label>
                  <select
                    value={formData.conversionLocation}
                    onChange={(e) => setFormData((prev) => ({ ...prev, conversionLocation: e.target.value as any }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 outline-none font-bold"
                  >
                    <option value="WEBSITE">الموقع الإلكتروني والصفحة (Website / Pixel)</option>
                    <option value="MESSENGER">تطبيق Messenger</option>
                    <option value="INSTAGRAM">Instagram Direct</option>
                    <option value="WHATSAPP">WhatsApp Business</option>
                    <option value="CALLS">المكالمات الهاتفية مباشرة (Calls)</option>
                  </select>
                </div>
              </div>

              {/* Pixel & Conversions API Setup Section */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-600" /> إعدادات البكسل وواجهة التحويلات (Meta Pixel & Conversions API)
                  </h5>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold">
                    تتبع التحويلات تلقائياً
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">معرّف البكسل (Meta Pixel ID):</label>
                    <input
                      type="text"
                      value={formData.creative.pixelId || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          creative: { ...prev.creative, pixelId: e.target.value },
                        }))
                      }
                      placeholder="مثال: 1029384756102"
                      className="w-full bg-white border border-slate-300 rounded-xl p-2.5 font-mono text-slate-900 text-xs outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">حدث التحويل الرئيسي (Optimization Event):</label>
                    <select
                      value={formData.performanceGoal}
                      onChange={(e) => setFormData((prev) => ({ ...prev, performanceGoal: e.target.value as any }))}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 font-bold outline-none"
                    >
                      <option value="MAXIMIZE_CONVERSIONS">الشراء والتحويلات (Purchases / Leads)</option>
                      <option value="MAXIMIZE_CLICKS">النقرات على الرابط (Link Clicks)</option>
                      <option value="MAXIMIZE_MESSAGES">إرسال الرسائل (Messages)</option>
                      <option value="MAXIMIZE_REACH">أقصى وصول للجمهور (Reach)</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-center pt-5">
                    <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.creative.conversionsApiEnabled ?? true}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            creative: { ...prev.creative, conversionsApiEnabled: e.target.checked },
                          }))
                        }
                        className="w-4 h-4 text-emerald-600 rounded"
                      />
                      تفعيل Conversions API لضمان التتبع حتى مع موانع التتبع
                    </label>
                  </div>
                </div>
              </div>

              {/* AI Audience Copilot & Targeting */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <h5 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Compass className="w-4 h-4 text-blue-600" /> الجمهور المستهدف والاهتمامات التفصيلية (Detailed Targeting)
                  </h5>
                  <button
                    onClick={handleGenerateAiAudience}
                    disabled={isGeneratingAiAudience}
                    className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-1.5 transition text-xs"
                  >
                    <Wand2 className={`w-3.5 h-3.5 ${isGeneratingAiAudience ? 'animate-spin' : ''}`} />
                    اقتراح اهتمامات بالذكاء الاصطناعي
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">الفئة العمرية:</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={formData.targeting.ageMin}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            targeting: { ...prev.targeting, ageMin: parseInt(e.target.value, 10) || 18 },
                          }))
                        }
                        className="w-full bg-white border border-slate-300 rounded-xl p-2 text-center font-bold text-slate-900"
                      />
                      <span className="font-bold text-slate-500">إلى</span>
                      <input
                        type="number"
                        value={formData.targeting.ageMax}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            targeting: { ...prev.targeting, ageMax: parseInt(e.target.value, 10) || 65 },
                          }))
                        }
                        className="w-full bg-white border border-slate-300 rounded-xl p-2 text-center font-bold text-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">الجنس المستهدف:</label>
                    <select
                      value={formData.targeting.gender}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          targeting: { ...prev.targeting, gender: e.target.value as any },
                        }))
                      }
                      className="w-full bg-white border border-slate-300 rounded-xl p-2 text-slate-900 outline-none font-bold"
                    >
                      <option value="ALL">الجميع (رجال ونساء)</option>
                      <option value="MALE">رجال فقط (Men)</option>
                      <option value="FEMALE">نساء فقط (Women)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">الدول والمدن (العراق / الخليج / مصر):</label>
                    <div className="bg-white border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-800 truncate">
                      {formData.targeting.cities.length > 0 ? formData.targeting.cities.join(' • ') : 'بغداد، الرياض، القاهرة'}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">الاهتمامات الحالية الرسمية (Interests):</label>
                  <div className="bg-white border border-slate-300 rounded-xl p-3 flex flex-wrap gap-1.5 min-h-12 items-center">
                    {formData.targeting.interests.map((int, i) => (
                      <span key={i} className="bg-blue-50 text-blue-700 font-bold text-[11px] px-2.5 py-1 rounded-lg border border-blue-200 flex items-center gap-1">
                        {int}
                        <button
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              targeting: {
                                ...prev.targeting,
                                interests: prev.targeting.interests.filter((_, idx) => idx !== i),
                              },
                            }))
                          }
                          className="hover:text-red-600 ms-1 font-extrabold"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Placements */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-2">
                <h5 className="font-bold text-slate-900 text-sm">أماكن الظهور والمواضع (Placements)</h5>
                <label className="flex items-center gap-2 text-slate-800 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.placements.isAdvantagePlus}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        placements: { ...prev.placements, isAdvantagePlus: e.target.checked },
                      }))
                    }
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  Advantage+ Placements (الظهور الذكي الذاتي عبر جميع مواضع الفيسبوك، إنستغرام، الريلز والستوري)
                </label>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* LEVEL 3: AD LEVEL (الإعلانات والوسائط والتصميم) */}
          {/* ========================================================= */}
          {currentPhase === 'PHASE3_STEP3_AD' && (
            <div className="space-y-6 text-xs">
              <div className="bg-emerald-600 text-white p-4 rounded-2xl shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  <span className="font-extrabold text-sm">المستوى الثالث: إعداد الإعلان والوسائط والنصوص البصرية (Ad Creative Level)</span>
                </div>
                <span className="bg-white/20 text-white px-3 py-1 rounded-full text-[11px] font-bold">3 / 3 Meta Level</span>
              </div>

              {/* Mode Selector: Existing Post vs New Post */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-900 text-xs">طريقة إعداد الإعلان (Ad Source):</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        creative: { ...prev.creative, postCreationMode: 'EXISTING_POST' },
                      }))
                    }
                    className={`p-4 rounded-2xl border cursor-pointer transition flex items-start gap-3 ${
                      formData.creative.postCreationMode === 'EXISTING_POST'
                        ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-500/20 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h6 className="font-bold text-slate-900 text-xs">ترويج منشور حالي من الصفحة (Existing Post)</h6>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                        ترويج منشور سبق نشره بالفعل على صفحتك للحفاظ على التفاعلات.
                      </p>
                    </div>
                  </div>

                  <div
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        creative: { ...prev.creative, postCreationMode: 'NEW_POST' },
                      }))
                    }
                    className={`p-4 rounded-2xl border cursor-pointer transition flex items-start gap-3 ${
                      formData.creative.postCreationMode !== 'EXISTING_POST'
                        ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-500/20 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl">
                      <PlusCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h6 className="font-bold text-slate-900 text-xs">إنشاء إعلان جديد مخصص (New Ad Creative)</h6>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                        رفع صورة/فيديو وتوليد نصوص وعناوين بالذكاء الاصطناعي خصيصاً لهذه الحملة.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mode A: Existing Post Selection */}
              {formData.creative.postCreationMode === 'EXISTING_POST' ? (
                <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-slate-900 text-xs flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-600" />
                      اختر المنشور المراد ترويجه من صفحة ({activeSelectedPage?.name}):
                    </h5>
                    <button
                      onClick={() => fetchPostsForSelectedPage(formData.selectedPageId)}
                      disabled={isLoadingPagePosts}
                      className="text-[11px] bg-white border border-slate-200 text-slate-700 px-3 py-1 rounded-lg font-bold flex items-center gap-1 hover:bg-slate-100 transition"
                    >
                      <RefreshCw className={`w-3 h-3 ${isLoadingPagePosts ? 'animate-spin' : ''}`} /> تحديث المنشورات
                    </button>
                  </div>

                  {isLoadingPagePosts ? (
                    <div className="bg-white p-8 rounded-xl text-center text-slate-500 font-medium border border-slate-200">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2" />
                      جاري تحميل منشورات الصفحة من Meta...
                    </div>
                  ) : pagePosts.length === 0 ? (
                    <div className="bg-white p-6 rounded-xl text-center text-slate-600 font-medium border border-slate-200 space-y-2">
                      <p>لا توجد منشورات متاحة على هذه الصفحة حالياً.</p>
                      <button
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            creative: { ...prev.creative, postCreationMode: 'NEW_POST' },
                          }))
                        }
                        className="px-4 py-1.5 bg-emerald-600 text-white font-bold rounded-lg text-xs"
                      >
                        التحويل إلى إنشاء إعلان جديد
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-72 overflow-y-auto p-1">
                      {pagePosts.map((post) => {
                        const isChosen = formData.creative.selectedPostId === post.id;
                        return (
                          <div
                            key={post.id}
                            onClick={() => {
                              setFormData((prev) => ({
                                ...prev,
                                creative: {
                                  ...prev.creative,
                                  selectedPostId: post.id,
                                  selectedPostMessage: post.message || post.story || '',
                                  selectedPostImage: post.full_picture || '',
                                  primaryText: post.message || post.story || prev.creative.primaryText,
                                  mediaUrls: post.full_picture ? [post.full_picture] : prev.creative.mediaUrls,
                                },
                              }));
                            }}
                            className={`p-3.5 bg-white rounded-xl border cursor-pointer transition flex flex-col justify-between space-y-2 ${
                              isChosen
                                ? 'border-emerald-600 ring-2 ring-emerald-500/20 bg-emerald-50/30'
                                : 'border-slate-200 hover:border-blue-300'
                            }`}
                          >
                            <div className="flex gap-3 items-start">
                              {post.full_picture ? (
                                <img src={post.full_picture} alt="Post" className="w-14 h-14 rounded-lg object-cover border border-slate-200" />
                              ) : (
                                <div className="w-14 h-14 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 font-bold text-[10px]">
                                  نص فقط
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-slate-800 font-medium text-xs line-clamp-2 leading-snug">
                                  {post.message || post.story || 'منشور بدون نص'}
                                </p>
                                <span className="text-[10px] text-slate-400 mt-1 block">
                                  تاريخ النشر: {new Date(post.created_time).toLocaleDateString('ar-EG')}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px] font-bold">
                              <span className="text-blue-600">ID: {post.id}</span>
                              {isChosen ? (
                                <span className="bg-emerald-600 text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" /> تم اختيار المنشور
                                </span>
                              ) : (
                                <span className="text-slate-500 hover:text-blue-600">اضغط لاختيار المنشور</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                /* Mode B: Create New Ad Creative with AI Copilots */
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Column: Input Forms & AI Buttons */}
                  <div className="lg:col-span-7 space-y-4">
                    {/* AI Ad Copywriter Generator */}
                    <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h5 className="font-bold text-emerald-950 text-xs flex items-center gap-1.5">
                          <Wand2 className="w-4 h-4 text-emerald-600" /> مولد النصوص والعناوين الإعلانية بالذكاء الاصطناعي:
                        </h5>
                        <button
                          onClick={handleGenerateAiCopy}
                          disabled={isGeneratingAiCopy}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition flex items-center gap-1 disabled:opacity-50"
                        >
                          <Sparkles className={`w-3.5 h-3.5 ${isGeneratingAiCopy ? 'animate-spin' : ''}`} /> توليد نصوص بالذكاء الاصطناعي
                        </button>
                      </div>

                      {aiAdCopies.length > 0 && (
                        <div className="space-y-2 pt-1">
                          <span className="text-[11px] font-bold text-slate-700">اختر أحد النماذج المولدَة للتطبيق الفوري:</span>
                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {aiAdCopies.map((copy, i) => (
                              <div key={i} className="bg-white p-3 rounded-xl border border-emerald-200 space-y-1.5">
                                <h6 className="font-bold text-slate-900 text-xs">{copy.headline}</h6>
                                <p className="text-slate-700 text-[11px] leading-relaxed line-clamp-2">{copy.primaryText}</p>
                                <button
                                  onClick={() =>
                                    setFormData((prev) => ({
                                      ...prev,
                                      creative: {
                                        ...prev.creative,
                                        headline: copy.headline,
                                        primaryText: copy.primaryText,
                                        description: copy.description || prev.creative.description,
                                      },
                                    }))
                                  }
                                  className="px-2.5 py-1 bg-emerald-600 text-white font-bold rounded text-[10px] hover:bg-emerald-700 transition"
                                >
                                  تطبيق هذا النص والعنوان
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Basic Ad Fields */}
                    <div>
                      <label className="block text-slate-800 font-bold mb-1">اسم الإعلان الداخلي (Ad Name):</label>
                      <input
                        type="text"
                        value={formData.adName}
                        onChange={(e) => setFormData((prev) => ({ ...prev, adName: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 outline-none font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-800 font-bold mb-1">النص الأساسي للإعلان (Primary Text):</label>
                      <textarea
                        value={formData.creative.primaryText}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            creative: { ...prev.creative, primaryText: e.target.value },
                          }))
                        }
                        rows={3}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 outline-none resize-none font-medium text-xs leading-relaxed"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-800 font-bold mb-1">العنوان الرئيسي (Headline):</label>
                        <input
                          type="text"
                          value={formData.creative.headline}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              creative: { ...prev.creative, headline: e.target.value },
                            }))
                          }
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 outline-none font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-800 font-bold mb-1">زر اتخاذ الإجراء (CTA):</label>
                        <select
                          value={formData.creative.callToAction}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              creative: { ...prev.creative, callToAction: e.target.value as any },
                            }))
                          }
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 outline-none font-bold"
                        >
                          <option value="SHOP_NOW">تسوق الآن (Shop Now)</option>
                          <option value="LEARN_MORE">المزيد من التفاصيل (Learn More)</option>
                          <option value="SEND_MESSAGE">إرسال رسالة (Send Message)</option>
                          <option value="APPLY_NOW">قدّم الآن (Apply Now)</option>
                          <option value="CONTACT_US">تواصل معنا (Contact Us)</option>
                        </select>
                      </div>
                    </div>

                    {/* AI Image & Banner Visual Creator */}
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <h5 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                          <ImageIcon className="w-4 h-4 text-blue-600" /> تصميم واقتراح صور الإعلان بالذكاء الاصطناعي:
                        </h5>
                        <button
                          onClick={handleGenerateAiImage}
                          disabled={isGeneratingAiImage}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition flex items-center gap-1 disabled:opacity-50"
                        >
                          <Cpu className={`w-3.5 h-3.5 ${isGeneratingAiImage ? 'animate-spin' : ''}`} /> توليد أفكار صور إعلانية
                        </button>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-bold mb-1">رابط صورة أو فيديو الإعلان (Image URL):</label>
                        <input
                          type="url"
                          value={formData.creative.mediaUrls[0] || ''}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              creative: { ...prev.creative, mediaUrls: [e.target.value] },
                            }))
                          }
                          placeholder="https://..."
                          className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 font-mono text-xs outline-none"
                        />
                      </div>

                      {aiSuggestedImages.length > 0 && (
                        <div className="space-y-2 pt-1">
                          <span className="text-[11px] font-bold text-slate-700">اختر صورة إعلانية مقترحة لاستخدامها فوراً:</span>
                          <div className="grid grid-cols-4 gap-2">
                            {aiSuggestedImages.map((imgUrl, i) => (
                              <img
                                key={i}
                                src={imgUrl}
                                alt="AI Suggestion"
                                onClick={() =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    creative: { ...prev.creative, mediaUrls: [imgUrl] },
                                  }))
                                }
                                className={`w-full h-20 object-cover rounded-xl cursor-pointer border-2 transition transform hover:scale-105 ${
                                  formData.creative.mediaUrls[0] === imgUrl ? 'border-emerald-600 ring-2 ring-emerald-500/20' : 'border-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Live Mobile Ad Preview */}
                  <div className="lg:col-span-5 space-y-3">
                    <h5 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                      <Facebook className="w-4 h-4 text-blue-600" /> معاينة شكل الإعلان المباشر على فيسبوك وإنستغرام:
                    </h5>

                    <div className="bg-slate-100 p-4 rounded-3xl border border-slate-200 shadow-inner space-y-3">
                      <div className="bg-white border border-slate-300 rounded-2xl p-4 shadow-sm space-y-3 text-xs">
                        <div className="flex items-center gap-2">
                          {activeSelectedPage?.picture?.data?.url ? (
                            <img src={activeSelectedPage.picture.data.url} alt={activeSelectedPage.name} className="w-9 h-9 rounded-full border border-slate-200 object-cover" />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                              M
                            </div>
                          )}
                          <div>
                            <h6 className="font-bold text-slate-900 leading-tight">{activeSelectedPage?.name || 'اسم صفحتك التجارية'}</h6>
                            <span className="text-[10px] text-slate-400 font-bold">إعلان ممول • Sponsored 🌐</span>
                          </div>
                        </div>

                        <p className="text-slate-900 text-xs whitespace-pre-line leading-relaxed font-medium">
                          {formData.creative.primaryText || 'نص الإعلان الرئيسي المكتوب لجذب المتابعين والعملاء...'}
                        </p>

                        {formData.creative.mediaUrls[0] ? (
                          <img src={formData.creative.mediaUrls[0]} alt="Ad preview" className="w-full h-48 object-cover rounded-xl border border-slate-200" />
                        ) : (
                          <div className="w-full h-40 bg-slate-200 rounded-xl flex items-center justify-center text-slate-500 font-bold">
                            صورة الإعلان البصرية
                          </div>
                        )}

                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2">
                          <div>
                            <h6 className="font-bold text-slate-900 text-xs truncate">{formData.creative.headline || 'عنوان العرض الرئيسي'}</h6>
                            <p className="text-[10px] text-slate-500 font-mono">example.com</p>
                          </div>
                          <span className="px-3.5 py-1.5 bg-blue-600 text-white font-extrabold rounded-lg text-[11px] flex-shrink-0 shadow-xs">
                            {formData.creative.callToAction === 'SHOP_NOW'
                              ? 'تسوق الآن'
                              : formData.creative.callToAction === 'SEND_MESSAGE'
                              ? 'إرسال رسالة'
                              : 'المزيد'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* FINAL STEP 4: PUBLISH PREVIEW & 3-LEVEL REVIEW */}
          {/* ========================================================= */}
          {currentPhase === 'PUBLISH_PREVIEW' && (
            <div className="space-y-6 text-xs">
              <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span className="font-extrabold text-sm">مراجعة الهيكلية الثلاثية والنشر المباشر (3-Level Meta Hierarchy Review)</span>
                </div>
                <span className="bg-emerald-600 text-white px-3 py-1 rounded-full text-[11px] font-bold">جاهز للنشر</span>
              </div>

              {publishResult ? (
                <div className="bg-emerald-50 border border-emerald-300 p-8 rounded-3xl text-center space-y-5 shadow-sm animate-in fade-in zoom-in-95 duration-200">
                  <div className="w-16 h-16 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <div className="space-y-1">
                    <h5 className="font-extrabold text-emerald-950 text-xl">تم نشر الحملة والمستويات الثلاثة بنجاح على Meta!</h5>
                    <p className="text-emerald-800 text-xs font-bold leading-relaxed">{publishResult.message}</p>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-600 text-white font-bold text-xs rounded-full mt-2">
                      <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                      الحالة التشغيلية: {publishResult.deliveryStatus === 'ACTIVE' ? 'نشطة ومباشرة (ACTIVE) - جاهزة للظهور' : 'متوقفة مؤقتاً (PAUSED)'}
                    </div>
                  </div>

                  {publishResult.logs && publishResult.logs.length > 0 && (
                    <div className="bg-white/80 p-4 rounded-2xl border border-emerald-200 text-start text-xs space-y-1.5 max-w-2xl mx-auto">
                      <span className="font-bold text-slate-700 block mb-1 text-[11px]">سجل النشر المباشر عبر Meta Marketing API:</span>
                      {publishResult.logs.map((log: string, idx: number) => (
                        <div key={idx} className="font-medium text-slate-800 flex items-center gap-2">
                          <span>{log}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-w-2xl mx-auto pt-2">
                    <div className="bg-white p-3 rounded-xl border border-emerald-200 text-center font-mono">
                      <span className="text-[10px] text-slate-500 block font-sans font-bold">1- Campaign ID</span>
                      <span className="text-emerald-700 font-bold text-xs">{publishResult.campaignId}</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-emerald-200 text-center font-mono">
                      <span className="text-[10px] text-slate-500 block font-sans font-bold">2- Ad Set ID</span>
                      <span className="text-indigo-700 font-bold text-xs">{publishResult.adSetId}</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-emerald-200 text-center font-mono">
                      <span className="text-[10px] text-slate-500 block font-sans font-bold">3- Ad ID</span>
                      <span className="text-blue-700 font-bold text-xs">{publishResult.adId}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                    {publishResult.adsManagerUrl && (
                      <a
                        href={publishResult.adsManagerUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl text-xs flex items-center gap-2 transition shadow-md cursor-pointer"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>فتح الحملة في Meta Ads Manager ↗</span>
                      </a>
                    )}

                    <button
                      onClick={onClose}
                      className="px-8 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold rounded-xl text-xs transition shadow-md cursor-pointer"
                    >
                      إغلاق والعودة للوحة الإعلانات
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Status Mode Confirmation Card */}
                  <div className="bg-blue-50/70 border border-blue-200 p-4 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                    <div>
                      <h6 className="font-bold text-slate-900 text-xs">وضع النشر التشغيلي المباشر:</h6>
                      <p className="text-slate-600 text-[11px]">
                        حدد ما إذا كنت تريد تفعيل الحملة فوراً ونشرها بشكل حقيقي ومباشر على حسابك في Meta أو حفظها كمسودة.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-300">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, status: 'ACTIVE' }))}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                          formData.status === 'ACTIVE'
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        🟢 نشر مباشر حقيقي (ACTIVE)
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, status: 'PAUSED' }))}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                          formData.status === 'PAUSED'
                            ? 'bg-amber-600 text-white shadow-xs'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        ⏸️ إيقاف مؤقت / مسودة (PAUSED)
                      </button>
                    </div>
                  </div>

                  {/* Visual Tree Breakdown */}
                  <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 space-y-4">
                    <h5 className="font-bold text-slate-900 text-sm border-b border-slate-200 pb-2">
                      مراجعة المستويات المكتملة قبل الإرسال إلى Meta Marketing API:
                    </h5>

                    <div className="space-y-3 font-medium">
                      {/* Level 1 Card */}
                      <div className="bg-white p-4 rounded-2xl border-l-4 border-l-blue-600 border border-slate-200 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold text-blue-600 uppercase tracking-wide">
                            📌 المستوى 1: الحملة الإعلانية (Campaign)
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            formData.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            الحالة: {formData.status === 'ACTIVE' ? 'نشطة (ACTIVE)' : 'متوقفة (PAUSED)'}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h6 className="font-extrabold text-slate-900 text-sm">{formData.campaignName}</h6>
                          <span className="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded font-bold">{formData.objective}</span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          الميزانية: <strong className="text-slate-900">${formData.budgetAmount} / {formData.budgetType === 'DAILY' ? 'يومياً' : 'إجمالي'}</strong> • طريقة الشراء: Mazaad (Auction)
                        </p>
                      </div>

                      {/* Level 2 Card */}
                      <div className="bg-white p-4 rounded-2xl border-l-4 border-l-indigo-600 border border-slate-200 space-y-1 ms-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-wide">
                            🎯 المستوى 2: المجموعة الإعلانية (Ad Set)
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            formData.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            الحالة: {formData.status === 'ACTIVE' ? 'نشطة (ACTIVE)' : 'متوقفة (PAUSED)'}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h6 className="font-bold text-slate-900 text-xs">{formData.adSetName}</h6>
                          <span className="bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded font-bold">{formData.conversionLocation}</span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          الاستهداف: <strong className="text-slate-900">{formData.targeting.interests.slice(0, 4).join(', ')}</strong> • الأعمار: {formData.targeting.ageMin}-{formData.targeting.ageMax}
                        </p>
                      </div>

                      {/* Level 3 Card */}
                      <div className="bg-white p-4 rounded-2xl border-l-4 border-l-emerald-600 border border-slate-200 space-y-1 ms-8">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-wide">
                            🎨 المستوى 3: الإعلان والوسائط (Ad Creative)
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            formData.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            الحالة: {formData.status === 'ACTIVE' ? 'نشطة (ACTIVE)' : 'متوقفة (PAUSED)'}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h6 className="font-bold text-slate-900 text-xs">{formData.adName}</h6>
                          <span className="bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded font-bold">{formData.creative.callToAction}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 line-clamp-1">{formData.creative.headline} — {formData.creative.primaryText}</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200 flex justify-center">
                      <button
                        onClick={handlePublishToMeta}
                        disabled={isPublishing}
                        className="px-10 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm rounded-2xl flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition transform active:scale-95 disabled:opacity-50 cursor-pointer"
                      >
                        {isPublishing ? (
                          <>
                            <RefreshCw className="w-5 h-5 animate-spin" /> جاري إرسال ونشر المستويات الثلاثة بحالة {formData.status} على Meta API...
                          </>
                        ) : (
                          <>
                            <Send className="w-5 h-5" /> {formData.status === 'ACTIVE' ? '🚀 نشر الحملة مباشرة الآن (Publish Live Active)' : '💾 حفظ ونشر كمسودة (Publish as Paused)'}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Navigation Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between text-xs">
          {currentPhase !== 'PHASE1_OBJECTIVE' && currentPhase !== 'PUBLISH_PREVIEW' ? (
            <button
              onClick={() => {
                if (currentPhase === 'PHASE2_SETUP_METHOD') setCurrentPhase('PHASE1_OBJECTIVE');
                else if (currentPhase === 'PHASE3_STEP1_CAMPAIGN') setCurrentPhase('PHASE2_SETUP_METHOD');
                else if (currentPhase === 'PHASE3_STEP2_ADSET') setCurrentPhase('PHASE3_STEP1_CAMPAIGN');
                else if (currentPhase === 'PHASE3_STEP3_AD') setCurrentPhase('PHASE3_STEP2_ADSET');
              }}
              className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl flex items-center gap-1 hover:bg-slate-100 transition shadow-xs"
            >
              <ChevronRight className="w-4 h-4" /> الخطوة السابقة
            </button>
          ) : (
            <div></div>
          )}

          {currentPhase !== 'PUBLISH_PREVIEW' && (
            <button
              onClick={() => {
                if (currentPhase === 'PHASE1_OBJECTIVE') setCurrentPhase('PHASE2_SETUP_METHOD');
                else if (currentPhase === 'PHASE2_SETUP_METHOD') setCurrentPhase('PHASE3_STEP1_CAMPAIGN');
                else if (currentPhase === 'PHASE3_STEP1_CAMPAIGN') setCurrentPhase('PHASE3_STEP2_ADSET');
                else if (currentPhase === 'PHASE3_STEP2_ADSET') setCurrentPhase('PHASE3_STEP3_AD');
                else if (currentPhase === 'PHASE3_STEP3_AD') setCurrentPhase('PUBLISH_PREVIEW');
              }}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-1 shadow-xs transition"
            >
              الانتقال للخطوة التالية <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
