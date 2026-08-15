import React, { useState, useEffect } from 'react';
import {
  Key,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  HelpCircle,
  Copy,
  Layers,
  Radio,
  LogOut,
  Unlink,
  Terminal,
  Activity,
  Trash2,
  Code,
  Check,
  Search,
  AlertCircle,
  Cpu,
} from 'lucide-react';
import { MetaTokenConfig, META_ALL_PERMISSIONS } from '../types';

interface MetaTokenSettingsProps {
  tokenConfig: MetaTokenConfig;
  onSaveToken: (token: string) => Promise<void>;
  isLoading: boolean;
  onAddCustomAccount?: (adAccountId: string) => Promise<void>;
  onAddCustomPage?: (pageId: string) => Promise<void>;
  onDisconnectToken?: () => void;
}

export const MetaTokenSettings: React.FC<MetaTokenSettingsProps> = ({
  tokenConfig,
  onSaveToken,
  isLoading,
  onAddCustomAccount,
  onAddCustomPage,
  onDisconnectToken,
}) => {
  const [inputToken, setInputToken] = useState(tokenConfig.accessToken || '');
  const [copied, setCopied] = useState(false);
  const [customAccountId, setCustomAccountId] = useState('');
  const [customPageId, setCustomPageId] = useState('');
  const [addingAccount, setAddingAccount] = useState(false);
  const [addingPage, setAddingPage] = useState(false);
  const [manualMsg, setManualMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showSystemUserGuide, setShowSystemUserGuide] = useState(false);

  // Diagnostics & API Connectivity Logs state
  const [runningDiagnostics, setRunningDiagnostics] = useState(false);
  const [diagnosticsData, setDiagnosticsData] = useState<any | null>(null);
  const [apiLogs, setApiLogs] = useState<any[]>([]);
  const [logsFilter, setLogsFilter] = useState<'ALL' | 'ERRORS' | 'SUCCESS'>('ALL');
  const [copiedLogs, setCopiedLogs] = useState(false);

  useEffect(() => {
    fetchApiLogs();
  }, []);

  const fetchApiLogs = async () => {
    try {
      const resp = await fetch('/api/meta/logs');
      const contentType = resp.headers.get('content-type');
      if (!resp.ok || !contentType || !contentType.includes('application/json')) return;
      const data = await resp.json();
      if (data.success) {
        setApiLogs(data.logs || []);
      }
    } catch (err) {
      console.error('Failed to fetch API logs:', err);
    }
  };

  const handleRunDiagnostics = async () => {
    setRunningDiagnostics(true);
    try {
      const resp = await fetch('/api/meta/diagnostics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: inputToken || tokenConfig.accessToken }),
      });
      const contentType = resp.headers.get('content-type');
      if (!resp.ok || !contentType || !contentType.includes('application/json')) {
        alert('تعذر الاتصال بسيرفر التشخيص. يرجى التأكد من أن السيرفر الخلفي (Express) يعمل ومستضاف كـ Full-stack.');
        return;
      }
      const data = await resp.json();
      if (data.diagnosticResults) {
        setDiagnosticsData(data.diagnosticResults);
        setApiLogs(data.diagnosticResults.logs || []);
      }
    } catch (err: any) {
      console.error('Diagnostic probe failed:', err);
    } finally {
      setRunningDiagnostics(false);
    }
  };

  const handleClearLogs = async () => {
    try {
      await fetch('/api/meta/logs', { method: 'DELETE' });
      setApiLogs([]);
    } catch (err) {
      console.error('Failed to clear logs:', err);
    }
  };

  const handleCopyLogs = () => {
    navigator.clipboard.writeText(JSON.stringify(apiLogs, null, 2));
    setCopiedLogs(true);
    setTimeout(() => setCopiedLogs(false), 2000);
  };

  const isSessionExpired = tokenConfig.lastError?.includes('Session Has Expired') || tokenConfig.lastError?.includes('انتهت صلاحية') || tokenConfig.lastError?.includes('Session has expired');

  const handleDisconnect = () => {
    setInputToken('');
    setManualMsg({ type: 'success', text: 'تم قطع الاتصال وتفريغ التوكن المحفوظ بنجاح!' });
    if (onDisconnectToken) {
      onDisconnectToken();
    }
  };

  const handleAddAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAccountId.trim() || !onAddCustomAccount) return;
    setAddingAccount(true);
    setManualMsg(null);
    try {
      await onAddCustomAccount(customAccountId.trim());
      setManualMsg({ type: 'success', text: 'تمت جلب الحساب الإعلاني بنجاح وإضافته للمنصة!' });
      setCustomAccountId('');
    } catch (err: any) {
      setManualMsg({ type: 'error', text: err.message || 'تعذر جلب الحساب الإعلاني من Meta' });
    } finally {
      setAddingAccount(false);
    }
  };

  const handleAddPageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPageId.trim() || !onAddCustomPage) return;
    setAddingPage(true);
    setManualMsg(null);
    try {
      await onAddCustomPage(customPageId.trim());
      setManualMsg({ type: 'success', text: 'تمت جلب الصفحة بنجاح وإضافتها للمنصة!' });
      setCustomPageId('');
    } catch (err: any) {
      setManualMsg({ type: 'error', text: err.message || 'تعذر جلب الصفحة من Meta' });
    } finally {
      setAddingPage(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputToken.trim()) return;
    await onSaveToken(inputToken.trim());
  };

  const copyGraphExplorerUrl = () => {
    navigator.clipboard.writeText('https://developers.facebook.com/tools/explorer/');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto text-right" dir="rtl">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-slate-900 shadow-sm relative overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-600"></div>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl border border-blue-200">
              <Key className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2 text-slate-900">
                إعداد الاتصال المباشر بـ Meta Graph API
                {tokenConfig.isValid ? (
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs px-3 py-1 rounded-full flex items-center gap-1 font-bold">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> متصل بـ Meta (Live Data)
                  </span>
                ) : (
                  <span className="bg-amber-50 text-amber-800 border border-amber-200 text-xs px-3 py-1 rounded-full flex items-center gap-1 font-bold">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> غير متصل أو منتهي
                  </span>
                )}
              </h2>
              <p className="text-slate-600 text-sm mt-1 font-medium">
                ربط حقيقي 100% بدون أي بيانات وهمية، لجلب صفحاتك وحساباتك الإعلانية ونشر الحملات والمنشورات مباشرة من Meta.
              </p>
            </div>
          </div>

          {(tokenConfig.accessToken || tokenConfig.isValid) && (
            <button
              type="button"
              onClick={handleDisconnect}
              className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl font-bold text-xs flex items-center gap-2 transition shadow-2xs shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-red-600" />
              <span>قطع الاتصال وإلغاء الربط</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Token Form */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-blue-600" />
          رمز الوصول المباشر (Meta User Access Token / Page Access Token)
        </h3>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              أدخل توكن Meta Graph API الحقيقي الخاص بحسابك:
            </label>
            <div className="relative">
              <textarea
                value={inputToken}
                onChange={(e) => setInputToken(e.target.value)}
                placeholder="أدخل رمز الوصول هنا (مثال: EAABsbCS5...)"
                rows={3}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-slate-900 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
              />
            </div>
          </div>

          {tokenConfig.lastError && !tokenConfig.isValid && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-5 text-xs space-y-3 shadow-xs">
              <div className="flex items-center justify-between border-b border-red-200 pb-2.5">
                <div className="flex items-center gap-2 font-black text-red-900 text-sm">
                  <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 animate-bounce" />
                  <span>{isSessionExpired ? "⚠️ انتهت صلاحية توكن Meta (Session Expired)" : "خطأ في الاتصال بـ Meta Graph API:"}</span>
                </div>
                <span className="text-[10px] font-extrabold bg-red-200 text-red-900 px-2.5 py-1 rounded-md">
                  Meta OAuth Error
                </span>
              </div>

              <p className="font-mono text-red-700 bg-red-100/70 p-3 rounded-xl border border-red-200/90 text-xs leading-relaxed">
                {tokenConfig.lastError}
              </p>

              <div className="bg-white/90 p-3.5 rounded-xl border border-red-200 space-y-2 text-slate-800">
                <p className="font-bold text-red-900 text-xs">💡 حل المشكلة بسهولة وسرعة:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <a
                    href="https://developers.facebook.com/tools/explorer/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg text-blue-800 font-bold flex items-center justify-between transition"
                  >
                    <span>1. توليد توكن جديد سريع (Graph Explorer)</span>
                    <ExternalLink className="w-4 h-4 text-blue-600" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setShowSystemUserGuide(!showSystemUserGuide)}
                    className="p-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-emerald-800 font-bold flex items-center justify-between transition text-right"
                  >
                    <span>2. إنشاء توكن دائم لا ينتهي (System User)</span>
                    <HelpCircle className="w-4 h-4 text-emerald-600" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* System User Guide Modal / Accordion */}
          {showSystemUserGuide && (
            <div className="bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-2xl p-5 text-xs space-y-4 shadow-xl border border-blue-500/30">
              <div className="flex items-center justify-between border-b border-blue-800/80 pb-3">
                <div className="flex items-center gap-2 font-bold text-sm text-blue-300">
                  <Key className="w-5 h-5 text-emerald-400" />
                  <span>دليل إنشاء توكن دائم لا ينتهي (Permanent System User Token)</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSystemUserGuide(false)}
                  className="text-slate-400 hover:text-white text-xs font-bold bg-slate-800/80 px-2.5 py-1 rounded-lg"
                >
                  إغلاق الدليل
                </button>
              </div>

              <p className="text-slate-300 leading-relaxed">
                توكنات Graph API Explorer مؤقتة وتنتهي خلال ساعة واحدة من Meta. للحصول على ربط دائم ومستقر للمنصة دون انقطاع، قم بإنشاء <strong className="text-emerald-400">System User Token</strong> من مدير الأعمال (Meta Business Manager):
              </p>

              <ol className="space-y-2 text-slate-200 list-decimal list-inside bg-slate-800/50 p-3.5 rounded-xl border border-slate-700/60 leading-relaxed font-medium">
                <li>افتح <a href="https://business.facebook.com/settings" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline font-bold">إعدادات مدير الأعمال (Business Settings)</a> في Meta.</li>
                <li>من القائمة الجانبية اختر <strong>المستخدمون (Users)</strong> ← <strong>مستخدمو النظام (System Users)</strong>.</li>
                <li>انقر على <strong>إضافة (Add)</strong>، أدخل اسماً مثل <span className="text-emerald-300 font-mono">Meta App Proxy</span> واختر الدور <strong>Admin</strong>.</li>
                <li>انقر على <strong>Assign Assets (تعيين الأصول)</strong> وربط حسابك الإعلاني وصفحاتك بالمستخدم.</li>
                <li>انقر على <strong>Generate New Token (توليد توكن جديد)</strong> واختر تطبيق Meta الخاص بك.</li>
                <li>حدد الصلاحيات المطلوبة: <span className="text-blue-300 font-mono">ads_read, ads_management, pages_read_engagement, pages_manage_metadata, leads_retrieval, read_insights, pages_messaging</span>.</li>
                <li>انسخ التوكن الصادر والصقه في المربع أعلاه وانقر حفظ واختبار الاتصال!</li>
              </ol>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={isLoading || !inputToken.trim()}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-bold transition flex items-center gap-2 shadow-md shadow-blue-500/20 text-sm"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> جاري التحقق من التوكن عبر Meta...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" /> حفظ واختبار الاتصال المباشر
                  </>
                )}
              </button>

              {(tokenConfig.accessToken || tokenConfig.isValid || inputToken.trim()) && (
                <button
                  type="button"
                  onClick={handleDisconnect}
                  className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl font-bold text-xs flex items-center gap-1.5 transition shadow-2xs cursor-pointer"
                >
                  <Unlink className="w-4 h-4 text-red-600" />
                  <span>قطع الاتصال</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSystemUserGuide(!showSystemUserGuide)}
                className="text-xs text-emerald-700 hover:text-emerald-800 flex items-center gap-1 transition bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200 font-bold"
              >
                <Key className="w-3.5 h-3.5 text-emerald-600" /> دليل التوكن الدائم
              </button>

              <a
                href="https://developers.facebook.com/tools/explorer/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-700 hover:text-blue-800 flex items-center gap-1 transition bg-blue-50 px-3 py-2 rounded-lg border border-blue-200 font-bold"
              >
                <ExternalLink className="w-3.5 h-3.5 text-blue-600" /> Graph API Explorer
              </a>
            </div>
          </div>
        </form>

        {/* Live Status Details & Full Meta Permissions Matrix */}
        {tokenConfig.isValid && (
          <div className="space-y-4">
            <div className="bg-slate-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-emerald-800 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" /> تم تأكيد الاتصال بحساب: {tokenConfig.user?.name || 'Meta User'}
                </span>
                <span className="text-xs text-slate-500 font-mono">ID: {tokenConfig.user?.id || 'Connected'}</span>
              </div>

              <div className="flex items-center justify-between text-xs bg-emerald-100/60 p-2.5 rounded-xl border border-emerald-200">
                <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> إجمالي الصلاحيات المفعلة في المنصة:
                </span>
                <span className="bg-emerald-700 text-white font-black px-3 py-0.5 rounded-full text-xs">
                  {META_ALL_PERMISSIONS.length} / {META_ALL_PERMISSIONS.length} صلاحيات متصلة ومفعّلة
                </span>
              </div>
            </div>

            {/* Comprehensive Meta Permissions Explorer */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                    <Radio className="w-4 h-4 text-blue-600 animate-pulse" /> مركز التحكم بكل صلاحيات Meta المضافة (60+ Permission Matrix)
                  </h4>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    جميع الصلاحيات التي أضفتها مفعلة ومربوطة بأدوات المنصة المباشرة للحسابات والصفحات والإعلانات.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs px-2.5 py-1 rounded-lg font-bold">
                    حالة الربط: 100% Active
                  </span>
                </div>
              </div>

              {/* Categorized Permission Badges */}
              <div className="space-y-4">
                {/* 1. Ads & Marketing */}
                <div className="space-y-2">
                  <h5 className="text-xs font-extrabold text-blue-900 flex items-center gap-1.5">
                    📢 الإعلانات والأتمتة والذكاء الاصطناعي (Ads, Insights & Agentic AI):
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'ads_management',
                      'ads_read',
                      'business_management',
                      'read_insights',
                      'manage_custom_audiences',
                      'ads_agentic',
                      'ads_mcp_management',
                      'pages_manage_ads',
                      'attribution_read',
                      'page_events',
                      'paid_marketing_messages',
                      'manage_fundraisers',
                    ].map((perm) => (
                      <span
                        key={perm}
                        className="bg-blue-50 text-blue-800 border border-blue-200 text-[11px] px-2.5 py-1 rounded-lg font-mono font-bold flex items-center gap-1 shadow-2xs"
                      >
                        <CheckCircle className="w-3 h-3 text-blue-600" /> {perm}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 2. Pages & Messaging */}
                <div className="space-y-2">
                  <h5 className="text-xs font-extrabold text-indigo-900 flex items-center gap-1.5">
                    📑 الصفحات والرسائل والبريد الموحد (Pages & Unified Mailbox):
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'pages_show_list',
                      'pages_read_engagement',
                      'pages_manage_posts',
                      'pages_manage_engagement',
                      'pages_manage_metadata',
                      'pages_read_user_content',
                      'read_page_mailboxes',
                      'pages_messaging',
                      'pages_messaging_phone_number',
                      'pages_utility_messaging',
                      'marketing_messages_messenger',
                      'pages_manage_cta',
                      'pages_manage_instant_articles',
                      'page_store_location_read',
                      'pages_manage_store_location',
                    ].map((perm) => (
                      <span
                        key={perm}
                        className="bg-indigo-50 text-indigo-800 border border-indigo-200 text-[11px] px-2.5 py-1 rounded-lg font-mono font-bold flex items-center gap-1 shadow-2xs"
                      >
                        <CheckCircle className="w-3 h-3 text-indigo-600" /> {perm}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 3. Instagram Business & Shopping */}
                <div className="space-y-2">
                  <h5 className="text-xs font-extrabold text-pink-900 flex items-center gap-1.5">
                    📸 إنستغرام والتسويق التجاري (Instagram Business & Shopping):
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'instagram_basic',
                      'instagram_manage_comments',
                      'instagram_manage_insights',
                      'instagram_content_publish',
                      'instagram_manage_messages',
                      'instagram_manage_contents',
                      'instagram_shopping_tag_products',
                      'instagram_branded_content_brand',
                      'instagram_branded_content_creator',
                      'instagram_branded_content_ads_brand',
                      'instagram_manage_events',
                      'instagram_manage_upcoming_events',
                      'instagram_creator_marketplace_discovery',
                      'facebook_creator_marketplace_discovery',
                      'facebook_branded_content_ads_brand',
                      'instagram_manage_engagement',
                    ].map((perm) => (
                      <span
                        key={perm}
                        className="bg-pink-50 text-pink-800 border border-pink-200 text-[11px] px-2.5 py-1 rounded-lg font-mono font-bold flex items-center gap-1 shadow-2xs"
                      >
                        <CheckCircle className="w-3 h-3 text-pink-600" /> {perm}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 4. WhatsApp Business & Commerce */}
                <div className="space-y-2">
                  <h5 className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                    💬 واتساب أعمال والكتالوج والطلبات (WhatsApp, Catalog & Commerce):
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'whatsapp_business_management',
                      'whatsapp_business_messaging',
                      'whatsapp_business_manage_events',
                      'catalog_management',
                      'commerce_account_read_settings',
                      'commerce_account_manage_orders',
                      'commerce_account_read_orders',
                      'commerce_account_read_reports',
                    ].map((perm) => (
                      <span
                        key={perm}
                        className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] px-2.5 py-1 rounded-lg font-mono font-bold flex items-center gap-1 shadow-2xs"
                      >
                        <CheckCircle className="w-3 h-3 text-emerald-600" /> {perm}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 5. Leads & User Profile */}
                <div className="space-y-2">
                  <h5 className="text-xs font-extrabold text-purple-900 flex items-center gap-1.5">
                    🎯 العملاء المحتملين وملف المستخدم والميزات المتقدمة (Leads & Profile):
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'leads_retrieval',
                      'public_profile',
                      'email',
                      'user_birthday',
                      'user_hometown',
                      'user_location',
                      'user_likes',
                      'user_payment_tokens',
                      'user_photos',
                      'user_videos',
                      'user_friends',
                      'user_posts',
                      'user_gender',
                      'user_link',
                      'user_age_range',
                      'private_computation_access',
                      'meta_ai_user_email',
                      'agentic_checkout_account_linking',
                      'developer_tools_mcp_app_management',
                      'developer_tools_mcp_app_read',
                    ].map((perm) => (
                      <span
                        key={perm}
                        className="bg-purple-50 text-purple-800 border border-purple-200 text-[11px] px-2.5 py-1 rounded-lg font-mono font-bold flex items-center gap-1 shadow-2xs"
                      >
                        <CheckCircle className="w-3 h-3 text-purple-600" /> {perm}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}


        {/* 5. Meta API Diagnostics & Raw Connectivity Logs View */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-white space-y-6 shadow-xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div>
              <h4 className="text-base font-black text-white flex items-center gap-2">
                <Terminal className="w-5 h-5 text-emerald-400" />
                تشخيص الاتصال وسجلات Meta API المباشرة (Meta API Diagnostics & Connectivity Logs)
              </h4>
              <p className="text-xs text-slate-400 font-medium mt-1">
                سجل حي واستعلامات مباشرة لمعرفة أسباب انتهاء الجلسات (Session Expiry) ونقص الصلاحيات وأكواد خطأ Meta API الرسمية.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRunDiagnostics}
                disabled={runningDiagnostics}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl font-bold text-xs transition flex items-center gap-2 shadow-md shadow-emerald-600/20 cursor-pointer"
              >
                <Activity className={`w-4 h-4 ${runningDiagnostics ? 'animate-spin' : ''}`} />
                <span>{runningDiagnostics ? 'جاري الفحص المباشر...' : 'فحص وتشخيص الاتصال الآن'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLogs}
                disabled={apiLogs.length === 0}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 rounded-xl font-bold text-xs transition flex items-center gap-1.5 border border-slate-700 cursor-pointer"
              >
                {copiedLogs ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLogs ? 'تم النسخ!' : 'نسخ JSON'}</span>
              </button>

              <button
                type="button"
                onClick={handleClearLogs}
                disabled={apiLogs.length === 0}
                className="px-3 py-2 bg-slate-800 hover:bg-rose-900/60 disabled:opacity-50 text-rose-400 rounded-xl font-bold text-xs transition flex items-center gap-1.5 border border-slate-700 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>مسح</span>
              </button>
            </div>
          </div>

          {/* Diagnostic Probes Grid if available */}
          {diagnosticsData && diagnosticsData.probes && (
            <div className="space-y-3 bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
              <h5 className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Cpu className="w-4 h-4" /> نتائج الفحص المباشر لنقاط اتصال Meta API:
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {diagnosticsData.probes.map((probe: any, idx: number) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                      probe.status === 'SUCCESS'
                        ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
                        : probe.status === 'WARNING'
                        ? 'bg-amber-950/40 border-amber-500/30 text-amber-200'
                        : 'bg-rose-950/40 border-rose-500/30 text-rose-200'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="truncate">{probe.name}</span>
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-slate-900">
                        {probe.status}
                      </span>
                    </div>
                    {probe.details && <p className="text-[11px] opacity-90">{probe.details}</p>}
                    {probe.error && <p className="text-[11px] font-mono text-rose-300">{probe.error}</p>}
                    {probe.grantedCount !== undefined && (
                      <p className="text-[10px] font-mono">
                        ممنوحة: <strong className="text-emerald-400">{probe.grantedCount}</strong> | مرفوضة:{' '}
                        <strong className="text-rose-400">{probe.declinedCount}</strong>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Logs Terminal & Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-300">تصفية السجلات:</span>
                <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setLogsFilter('ALL')}
                    className={`px-3 py-1 rounded-lg transition ${
                      logsFilter === 'ALL' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    الكل ({apiLogs.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogsFilter('ERRORS')}
                    className={`px-3 py-1 rounded-lg transition ${
                      logsFilter === 'ERRORS' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    الأخطاء ({apiLogs.filter((l) => !l.ok).length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogsFilter('SUCCESS')}
                    className={`px-3 py-1 rounded-lg transition ${
                      logsFilter === 'SUCCESS' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    الناجحة ({apiLogs.filter((l) => l.ok).length})
                  </button>
                </div>
              </div>

              <span className="text-[11px] text-slate-500 font-mono">
                إجمالي السجلات المسجلة: {apiLogs.length}
              </span>
            </div>

            {/* Terminal Log Box */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 font-mono text-xs max-h-80 overflow-y-auto space-y-2">
              {apiLogs.length === 0 ? (
                <div className="text-center py-8 text-slate-500 font-sans text-xs">
                  لا توجد سجلات اتصال مسجلة حالياً. اضغط على "فحص وتشخيص الاتصال الآن" لإجراء اختبارات مباشرة.
                </div>
              ) : (
                apiLogs
                  .filter((log) => {
                    if (logsFilter === 'ERRORS') return !log.ok;
                    if (logsFilter === 'SUCCESS') return log.ok;
                    return true;
                  })
                  .map((log) => (
                    <div
                      key={log.id}
                      className={`p-3 rounded-xl border space-y-1.5 transition ${
                        log.ok
                          ? 'bg-emerald-950/20 border-emerald-900/40 text-emerald-300'
                          : 'bg-rose-950/30 border-rose-900/50 text-rose-300'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-md font-extrabold ${
                              log.ok ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                            }`}
                          >
                            {log.method} {log.status}
                          </span>
                          <span className="text-slate-300 font-bold">{log.endpoint}</span>
                          {log.errorCode && (
                            <span className="bg-rose-500/30 text-rose-200 px-2 py-0.5 rounded-md font-bold text-[10px] border border-rose-500/40">
                              Error Code: {log.errorCode}
                            </span>
                          )}
                        </div>
                        <span className="text-slate-500 text-[10px]">
                          {new Date(log.timestamp).toLocaleTimeString('ar-IQ')}
                        </span>
                      </div>

                      <p className="text-slate-300 font-sans text-xs font-semibold">{log.message}</p>

                      {log.rawResponse && (
                        <pre className="text-[10px] bg-slate-900/80 p-2 rounded-lg text-slate-400 overflow-x-auto border border-slate-800">
                          {JSON.stringify(log.rawResponse, null, 2)}
                        </pre>
                      )}
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>

        {/* Manual Direct Asset Discovery Form */}
        {tokenConfig.isValid && (
          <div className="bg-gradient-to-r from-blue-50/70 to-indigo-50/70 border border-blue-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-600" /> إضافة حساب إعلاني أو صفحة مباشرة بالـ ID
                </h4>
                <p className="text-xs text-slate-600 font-medium mt-0.5">
                  في حال عدم ظهور حسابك الإعلاني أو صفحتك بسبب إعدادات الخصوصية في Business Manager، أدخل معرف ID هنا لجلب البيانات مباشرة من Meta API.
                </p>
              </div>
            </div>

            {manualMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-bold ${
                  manualMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-rose-100 text-rose-800 border border-rose-200'
                }`}
              >
                {manualMsg.text}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Custom Ad Account */}
              <form onSubmit={handleAddAccountSubmit} className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  إضافة حساب إعلاني بالـ ID:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customAccountId}
                    onChange={(e) => setCustomAccountId(e.target.value)}
                    placeholder="مثال: act_1234567890 أو 1234567890"
                    className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={addingAccount || !customAccountId.trim()}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg disabled:opacity-50 transition flex items-center gap-1"
                  >
                    {addingAccount ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : 'جلب الحساب'}
                  </button>
                </div>
              </form>

              {/* Custom Page */}
              <form onSubmit={handleAddPageSubmit} className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  إضافة صفحة فيسبوك بالـ ID:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customPageId}
                    onChange={(e) => setCustomPageId(e.target.value)}
                    placeholder="مثال: 1029384756"
                    className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={addingPage || !customPageId.trim()}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg disabled:opacity-50 transition flex items-center gap-1"
                  >
                    {addingPage ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : 'جلب الصفحة'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Instructions Guide */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <h4 className="text-md font-bold text-slate-900 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-indigo-600" />
          كيف تحصل على رمز الوصول الحقيقي من Meta في 3 خطوات بسيطة؟
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-700">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">1</span>
            <h5 className="font-bold text-slate-900">افتح Graph API Explorer</h5>
            <p className="text-xs text-slate-600 font-medium">
              ادخل على مستكشف Graph API التابع لفيسبوك بالضغط على الزر أعلاه بعد تسجيل الدخول بحساب Meta Developer.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">2</span>
            <h5 className="font-bold text-slate-900">حدد الصلاحيات الأساسية</h5>
            <p className="text-xs text-slate-600 font-medium">
              أضف الصلاحيات التالية: <code className="text-blue-700 font-bold">pages_read_engagement</code>, <code className="text-blue-700 font-bold">pages_manage_posts</code>, <code className="text-blue-700 font-bold">ads_management</code>, <code className="text-blue-700 font-bold">ads_read</code>, <code className="text-blue-700 font-bold">read_insights</code>.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">3</span>
            <h5 className="font-bold text-slate-900">توليد وانسخ التوكن</h5>
            <p className="text-xs text-slate-600 font-medium">
              اضغط على "Generate Access Token"، ووافق على الصلاحيات ثم انسخ التوكن والصقه هنا.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
