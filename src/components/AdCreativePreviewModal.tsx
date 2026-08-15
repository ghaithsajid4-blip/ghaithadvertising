import React, { useState, useEffect } from 'react';
import {
  X,
  Facebook,
  Instagram,
  Smartphone,
  Layout,
  Layers,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  MoreHorizontal,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  Copy,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface AdCreativePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaigns?: any[];
  pageName?: string;
  isDarkMode?: boolean;
}

export const AdCreativePreviewModal: React.FC<AdCreativePreviewModalProps> = ({
  isOpen,
  onClose,
  campaigns = [],
  pageName = 'الصفحة الرسمية - Meta Suite',
  isDarkMode = false,
}) => {
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('');
  const [platform, setPlatform] = useState<'FACEBOOK' | 'INSTAGRAM'>('FACEBOOK');
  const [format, setFormat] = useState<'FEED' | 'STORY' | 'REELS'>('FEED');

  // Ad Copy / Creative Editable Fields
  const [primaryText, setPrimaryText] = useState<string>(
    '🚀 استمتع بأفضل العروض الحصرية لهذا الموسم! خصومات تصل إلى 40% على جميع المنتجات مع خدمة الشحن السريع والدفع عند الاستلام.'
  );
  const [headline, setHeadline] = useState<string>('عرض خاص لفترة محدودة | اطلب الآن عبر الواتساب');
  const [descriptionText, setDescriptionText] = useState<string>('تواصل معنا مباشرة عبر الدردشة للحصول على الخصم الفوري.');
  const [ctaType, setCtaType] = useState<string>('SEND_MESSAGE');
  const [mediaUrl, setMediaUrl] = useState<string>(
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80'
  );
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);

  // Auto-fill from active campaign when selected
  useEffect(() => {
    if (selectedCampaignId && campaigns.length > 0) {
      const camp = campaigns.find((c) => c.id === selectedCampaignId);
      if (camp) {
        setHeadline(camp.name || 'حملة إعلانية مخصصة');
        setPrimaryText(
          camp.objective === 'MESSAGES'
            ? 'تواصل معنا مباشرة عبر الرسائل للحصول على الاستشارة والتفاصيل الكاملة فوراً!'
            : `اكتشف نتائج وأداء ${camp.name} مع خصومات ومميزات خاصة لك.`
        );
        if (camp.creative?.image_url) {
          setMediaUrl(camp.creative.image_url);
        }
      }
    }
  }, [selectedCampaignId, campaigns]);

  if (!isOpen) return null;

  const getCtaLabel = (type: string) => {
    switch (type) {
      case 'SEND_MESSAGE':
        return 'إرسال رسالة 💬';
      case 'WHATSAPP':
        return 'واتساب 📲';
      case 'SHOP_NOW':
        return 'تسوق الآن 🛍️';
      case 'LEARN_MORE':
        return 'معرفة المزيد ℹ️';
      case 'SIGN_UP':
        return 'التسجيل الآن 📝';
      default:
        return 'إرسال رسالة';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-10 text-right dir-rtl" dir="rtl">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div
        className={`relative mx-auto max-w-4xl rounded-3xl shadow-2xl border overflow-hidden transition-all ${
          isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Modal Header */}
        <div className={`p-5 border-b flex items-center justify-between ${
          isDarkMode ? 'border-slate-800 bg-slate-950/60' : 'border-slate-100 bg-slate-50'
        }`}>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-600 text-white shadow-md">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base">معاينة الإعلانات الحية (Ad Creative Preview)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                استعراض شكل إعلانات فيسبوك وإنستغرام في خلاصات Feed والقصص Story قبل الإطلاق
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200/60 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 p-6 gap-6 max-h-[80vh] overflow-y-auto">
          {/* Controls Column (Left in RTL -> 5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* 1. Campaign Auto-fill Select */}
            {campaigns.length > 0 && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  استيراد تفاصيل من حملة نشطة:
                </label>
                <select
                  value={selectedCampaignId}
                  onChange={(e) => setSelectedCampaignId(e.target.value)}
                  className={`w-full p-2.5 rounded-xl text-xs font-bold border outline-none cursor-pointer ${
                    isDarkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
                  }`}
                >
                  <option value="">-- اختَر حملة إعلانية مسجلة --</option>
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.status === 'ACTIVE' ? 'نشط' : 'متوقف'})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* 2. Platform Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">المنصة (Platform):</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPlatform('FACEBOOK')}
                  className={`flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    platform === 'FACEBOOK'
                      ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                      : isDarkMode
                      ? 'bg-slate-950 border-slate-800 text-slate-300'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <Facebook className="w-4 h-4" /> Facebook
                </button>

                <button
                  onClick={() => setPlatform('INSTAGRAM')}
                  className={`flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    platform === 'INSTAGRAM'
                      ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-amber-500 border-pink-500 text-white shadow-md'
                      : isDarkMode
                      ? 'bg-slate-950 border-slate-800 text-slate-300'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <Instagram className="w-4 h-4" /> Instagram
                </button>
              </div>
            </div>

            {/* 3. Placement Format Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">موضع الإعلان (Format):</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setFormat('FEED')}
                  className={`p-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    format === 'FEED'
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                      : isDarkMode
                      ? 'bg-slate-950 border-slate-800 text-slate-300'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  الخلاصة (Feed)
                </button>
                <button
                  onClick={() => setFormat('STORY')}
                  className={`p-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    format === 'STORY'
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                      : isDarkMode
                      ? 'bg-slate-950 border-slate-800 text-slate-300'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  القصص (Story)
                </button>
                <button
                  onClick={() => setFormat('REELS')}
                  className={`p-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    format === 'REELS'
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                      : isDarkMode
                      ? 'bg-slate-950 border-slate-800 text-slate-300'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  ريلز (Reels)
                </button>
              </div>
            </div>

            {/* 4. Creative Customization Inputs */}
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block mb-1">
                  النص الأساسي للإعلان (Primary Text):
                </label>
                <textarea
                  rows={3}
                  value={primaryText}
                  onChange={(e) => setPrimaryText(e.target.value)}
                  className={`w-full p-2.5 rounded-xl text-xs border outline-none ${
                    isDarkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
                  }`}
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block mb-1">
                  العنوان الرئيسي (Headline):
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className={`w-full p-2.5 rounded-xl text-xs font-bold border outline-none ${
                    isDarkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block mb-1">
                    زر دعوة لاتخاذ إجراء (CTA):
                  </label>
                  <select
                    value={ctaType}
                    onChange={(e) => setCtaType(e.target.value)}
                    className={`w-full p-2 rounded-xl text-xs font-bold border outline-none cursor-pointer ${
                      isDarkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  >
                    <option value="SEND_MESSAGE">إرسال رسالة</option>
                    <option value="WHATSAPP">واتساب</option>
                    <option value="SHOP_NOW">تسوق الآن</option>
                    <option value="LEARN_MORE">معرفة المزيد</option>
                    <option value="SIGN_UP">التسجيل الآن</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block mb-1">
                    رابط صورة التصميم:
                  </label>
                  <input
                    type="text"
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                    className={`w-full p-2 rounded-xl text-xs border outline-none ${
                      isDarkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Live Device Screen Mockup (Right in RTL -> 7 cols) */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center p-4 bg-slate-100 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
            {format === 'FEED' ? (
              /* FEED PREVIEW MOCKUP */
              <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden font-sans text-right dir-rtl">
                {/* Header */}
                <div className="p-3 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs ring-2 ring-indigo-500/20">
                      {pageName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight flex items-center gap-1">
                        {pageName} <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 inline fill-blue-500/20" />
                      </h4>
                      <p className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                        مُموّل (Sponsored) • {platform === 'FACEBOOK' ? <Facebook className="w-2.5 h-2.5 text-blue-600" /> : <Instagram className="w-2.5 h-2.5 text-pink-500" />}
                      </p>
                    </div>
                  </div>

                  <MoreHorizontal className="w-4 h-4 text-slate-400" />
                </div>

                {/* Primary Text */}
                <div className="p-3 text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                  {primaryText}
                </div>

                {/* Media Image */}
                <div className="relative aspect-square bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <img src={mediaUrl} alt="Ad Media" className="w-full h-full object-cover" />
                  {/* Optional Video Mute Indicator */}
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="absolute bottom-3 left-3 bg-slate-900/70 backdrop-blur-xs text-white p-1.5 rounded-full hover:bg-slate-900"
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {/* CTA Banner Bar */}
                <div className="p-3 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="max-w-[65%]">
                    <p className="text-[10px] text-slate-400 font-semibold uppercase">
                      {platform === 'FACEBOOK' ? 'FACEBOOK.COM' : 'INSTAGRAM.COM'}
                    </p>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {headline}
                    </h5>
                  </div>

                  <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg shadow-xs transition shrink-0">
                    {getCtaLabel(ctaType)}
                  </button>
                </div>

                {/* Actions Footer */}
                <div className="p-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
                  <div className="flex items-center gap-4">
                    <button onClick={() => setIsLiked(!isLiked)} className="flex items-center gap-1 hover:text-red-500">
                      <Heart className={`w-4 h-4 ${isLiked ? 'text-red-500 fill-red-500' : ''}`} />
                      <span className="text-[11px] font-bold">1.2k</span>
                    </button>
                    <div className="flex items-center gap-1">
                      <MessageCircle className="w-4 h-4" />
                      <span className="text-[11px] font-bold">184</span>
                    </div>
                    <Share2 className="w-4 h-4" />
                  </div>
                  <Bookmark className="w-4 h-4" />
                </div>
              </div>
            ) : (
              /* STORY / REELS MOCKUP */
              <div className="relative w-full max-w-[280px] h-[480px] bg-slate-900 rounded-3xl shadow-2xl border-4 border-slate-800 overflow-hidden text-white flex flex-col justify-between p-4">
                {/* Background Image */}
                <img src={mediaUrl} alt="Story Media" className="absolute inset-0 w-full h-full object-cover opacity-90" />
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-transparent to-slate-950/90" />

                {/* Story Top Header */}
                <div className="relative z-10 space-y-2">
                  <div className="flex gap-1">
                    <div className="h-1 bg-white rounded-full flex-1" />
                    <div className="h-1 bg-white/40 rounded-full flex-1" />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                        {pageName.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xs font-bold">{pageName}</p>
                        <p className="text-[9px] text-slate-300">مُموّل • Sponsored</p>
                      </div>
                    </div>
                    <MoreHorizontal className="w-4 h-4 text-white" />
                  </div>
                </div>

                {/* Story Bottom CTA */}
                <div className="relative z-10 text-center space-y-3 pb-2">
                  <p className="text-xs font-bold drop-shadow-md px-2 line-clamp-2">{primaryText}</p>
                  <button className="w-full bg-white text-slate-900 font-extrabold text-xs py-2.5 rounded-xl shadow-lg hover:bg-slate-100 transition flex items-center justify-center gap-2">
                    {getCtaLabel(ctaType)} <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className={`p-4 border-t flex items-center justify-between ${
          isDarkMode ? 'border-slate-800 bg-slate-950' : 'border-slate-100 bg-slate-50'
        }`}>
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <span>معاينة حية دقيقة متوافقة مع معايير Meta Graph API 2026</span>
          </div>

          <button
            onClick={onClose}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2 rounded-xl transition"
          >
            إغلاق المعاينة
          </button>
        </div>
      </div>
    </div>
  );
};
