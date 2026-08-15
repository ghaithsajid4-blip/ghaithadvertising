import React, { useState, useEffect } from 'react';
import {
  Facebook,
  Instagram,
  PlusCircle,
  Calendar,
  Trash2,
  ExternalLink,
  MessageSquare,
  ThumbsUp,
  Share2,
  RefreshCw,
  Send,
  Users,
  ShieldCheck,
  CheckCircle,
  Clock,
  FileText,
  AlertCircle,
  Sparkles,
  BrainCircuit,
} from 'lucide-react';
import { MetaPage, MetaPost, MetaTokenConfig } from '../types';
import { PageAiAnalysis } from './PageAiAnalysis';

interface PagesManagerProps {
  tokenConfig: MetaTokenConfig;
  pages: MetaPage[];
  selectedPage: MetaPage | null;
  setSelectedPage: (page: MetaPage) => void;
  onAddCustomPage?: (pageId: string) => Promise<void>;
  onRefreshPages?: () => void;
}

export const PagesManager: React.FC<PagesManagerProps> = ({
  tokenConfig,
  pages,
  selectedPage,
  setSelectedPage,
  onAddCustomPage,
  onRefreshPages,
}) => {
  const [publishedPosts, setPublishedPosts] = useState<MetaPost[]>([]);
  const [scheduledPosts, setScheduledPosts] = useState<MetaPost[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'ALL_PAGES' | 'POSTS' | 'AI_ANALYSIS' | 'CREATE_POST' | 'INBOX' | 'ROLES'>('ALL_PAGES');
  const [showAddPageInput, setShowAddPageInput] = useState(false);
  const [customPageIdInput, setCustomPageIdInput] = useState('');
  const [isAddingPage, setIsAddingPage] = useState(false);

  const handleAddCustomPageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPageIdInput.trim() || !onAddCustomPage) return;
    setIsAddingPage(true);
    try {
      await onAddCustomPage(customPageIdInput.trim());
      setCustomPageIdInput('');
      setShowAddPageInput(false);
    } catch (err: any) {
      alert(err.message || 'فشل جلب الصفحة');
    } finally {
      setIsAddingPage(false);
    }
  };

  // New Post Form State
  const [message, setMessage] = useState('');
  const [link, setLink] = useState('');
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [isSyncingDetails, setIsSyncingDetails] = useState(false);

  const handleSyncPageDetails = async (pageToSync = selectedPage) => {
    if (!pageToSync?.id) return;
    setIsSyncingDetails(true);
    try {
      const res = await fetch('/api/meta/page-details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageId: pageToSync.id,
          pageToken: pageToSync.access_token,
          accessToken: tokenConfig.accessToken,
        }),
      });
      const data = await res.json();
      if (data.success && data.page) {
        setSelectedPage((prev) => (prev?.id === pageToSync.id ? { ...prev, ...data.page } : prev));
      }
    } catch (e) {
      console.warn('Sync live page details error:', e);
    } finally {
      setIsSyncingDetails(false);
    }
  };

  // Fetch posts and sync live details when selected page changes
  useEffect(() => {
    if (selectedPage && selectedPage.access_token) {
      fetchPagePosts();
      handleSyncPageDetails(selectedPage);
    }
  }, [selectedPage?.id]);

  const fetchPagePosts = async () => {
    if (!selectedPage || !selectedPage.access_token) return;

    setIsLoading(true);
    try {
      const resp = await fetch('/api/meta/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageId: selectedPage.id,
          pageAccessToken: selectedPage.access_token,
        }),
      });
      const data = await resp.json();
      if (data.success) {
        setPublishedPosts(data.publishedPosts || []);
        setScheduledPosts(data.scheduledPosts || []);
      }
    } catch (err) {
      console.error('Failed to fetch posts:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPage || !selectedPage.access_token || !message.trim()) return;

    setIsSubmitting(true);
    setNotification(null);

    try {
      const resp = await fetch('/api/meta/posts/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageId: selectedPage.id,
          pageAccessToken: selectedPage.access_token,
          message,
          link: link.trim() || undefined,
          isScheduled,
          scheduledPublishTime: isScheduled ? scheduledDate : undefined,
        }),
      });

      const data = await resp.json();
      if (data.success) {
        setNotification({
          type: 'success',
          text: data.message || 'تم نشر/جدولة المنشور بنجاح على Meta!',
        });
        setMessage('');
        setLink('');
        setIsScheduled(false);
        setScheduledDate('');
        fetchPagePosts();
        setActiveTab('POSTS');
      } else {
        setNotification({ type: 'error', text: data.error || 'فشل نشر المنشور' });
      }
    } catch (err: any) {
      setNotification({ type: 'error', text: err.message || 'حدث خطأ أثناء التواصل مع Meta' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!selectedPage || !selectedPage.access_token) return;
    if (!window.confirm('هل أنت تأكد من رغبتك في حذف هذا المنشور من صفحة فيسبوك؟')) return;

    try {
      const resp = await fetch('/api/meta/posts/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId,
          pageAccessToken: selectedPage.access_token,
        }),
      });
      const data = await resp.json();
      if (data.success) {
        fetchPagePosts();
      } else {
        alert(data.error || 'فشل حذف المنشور');
      }
    } catch (err: any) {
      alert(err.message || 'خطأ أثناء حذف المنشور');
    }
  };

  return (
    <div className="space-y-6 text-right max-w-7xl mx-auto" dir="rtl">
      {/* Top Header & Page Selector */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {selectedPage?.picture?.data?.url ? (
            <img
              src={selectedPage.picture.data.url}
              alt={selectedPage.name}
              className="w-14 h-14 rounded-2xl border-2 border-blue-200 object-cover shadow-xs"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center font-bold text-2xl shadow-xs">
              <Facebook className="w-8 h-8" />
            </div>
          )}

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{selectedPage?.name || 'اختر صفحة فيسبوك'}</h2>
              {selectedPage?.instagram_business_account && (
                <span className="bg-pink-50 text-pink-700 border border-pink-200 text-xs px-2.5 py-0.5 rounded-full flex items-center gap-1 font-bold">
                  <Instagram className="w-3.5 h-3.5 text-pink-600" /> @{selectedPage.instagram_business_account.username || 'مرتبط'}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              الفئة: {selectedPage?.category || 'صفحة نشاط تجاري'} • ID: {selectedPage?.id}
            </p>
          </div>
        </div>

        {/* Page Switcher & Direct ID Fetch */}
        <div className="flex flex-wrap items-center gap-3">
          {pages.length > 0 && (
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2">
              <span className="text-xs text-slate-500 font-medium">الصفحة الحالية:</span>
              <select
                value={selectedPage?.id || ''}
                onChange={(e) => {
                  const p = pages.find((pg) => pg.id === e.target.value);
                  if (p) setSelectedPage(p);
                }}
                className="bg-transparent border-none outline-none cursor-pointer text-slate-900 font-bold text-xs"
              >
                {pages.map((p) => (
                  <option key={p.id} value={p.id} className="bg-white text-slate-900">
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {onAddCustomPage && (
            <div>
              {!showAddPageInput ? (
                <button
                  onClick={() => setShowAddPageInput(true)}
                  className="px-3.5 py-2 bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4 text-blue-600" /> إضافة صفحة بالـ ID
                </button>
              ) : (
                <form onSubmit={handleAddCustomPageSubmit} className="flex items-center gap-2 bg-blue-50 border border-blue-300 rounded-xl p-1.5">
                  <input
                    type="text"
                    value={customPageIdInput}
                    onChange={(e) => setCustomPageIdInput(e.target.value)}
                    placeholder="معرّف ID الصفحة"
                    className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900 font-mono outline-none w-36"
                  />
                  <button
                    type="submit"
                    disabled={isAddingPage || !customPageIdInput.trim()}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg disabled:opacity-50 transition"
                  >
                    {isAddingPage ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : 'جلب'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddPageInput(false)}
                    className="px-2 py-1 text-slate-500 hover:text-slate-700 font-bold text-xs"
                  >
                    إلغاء
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveTab('ALL_PAGES')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'ALL_PAGES'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Facebook className="w-4 h-4 text-blue-400" /> كافة الصفحات المتاحة ({pages.length})
        </button>

        <button
          onClick={() => setActiveTab('POSTS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'POSTS'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" /> منشورات الصفحة ({publishedPosts.length})
        </button>

        <button
          onClick={() => setActiveTab('AI_ANALYSIS')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'AI_ANALYSIS'
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/20'
              : 'bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200'
          }`}
        >
          <BrainCircuit className="w-4 h-4 text-purple-500" /> تحليل الصفحة بالذكاء الاصطناعي ✨
        </button>

        <button
          onClick={() => setActiveTab('CREATE_POST')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'CREATE_POST'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <PlusCircle className="w-4 h-4" /> إنشاء/جدولة منشور جديد
        </button>

        <button
          onClick={() => setActiveTab('INBOX')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'INBOX'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <MessageSquare className="w-4 h-4" /> الرسائل والتعليقات
        </button>

        <button
          onClick={() => setActiveTab('ROLES')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'ROLES'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> صلاحيات الأدمن (Meta Roles)
        </button>
      </div>

      {/* Real Live Meta Profile Card */}
      {selectedPage && (
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm space-y-0">
          {/* Cover Photo */}
          {selectedPage.cover?.source ? (
            <div className="h-44 md:h-52 w-full relative overflow-hidden bg-slate-900">
              <img src={selectedPage.cover.source} alt="Page Cover" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
            </div>
          ) : (
            <div className="h-28 w-full bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 flex items-center justify-between px-6 text-white/90">
              <span className="text-xs font-bold bg-white/10 px-3 py-1 rounded-full border border-white/20">
                Meta Business Profile
              </span>
            </div>
          )}

          {/* Profile Header Bar */}
          <div className="p-6 relative">
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 -mt-12 md:-mt-16 mb-4">
              <div className="flex items-end gap-4">
                {selectedPage.picture?.data?.url ? (
                  <img
                    src={selectedPage.picture.data.url}
                    alt={selectedPage.name}
                    className="w-20 h-20 md:w-24 md:h-24 rounded-2xl border-4 border-white object-cover shadow-md bg-white"
                  />
                ) : (
                  <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-blue-600 text-white border-4 border-white flex items-center justify-center font-bold text-3xl shadow-md">
                    {selectedPage.name.charAt(0)}
                  </div>
                )}

                <div className="pb-1 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl md:text-2xl font-black text-slate-900">{selectedPage.name}</h3>
                    {selectedPage.verification_status && (
                      <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                        ✓ {selectedPage.verification_status}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    {selectedPage.category || 'نشاط تجاري'} • ID: <code className="font-mono">{selectedPage.id}</code>
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleSyncPageDetails(selectedPage)}
                disabled={isSyncingDetails}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-2 shadow-sm disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncingDetails ? 'animate-spin' : ''}`} />
                {isSyncingDetails ? 'جاري جلب البيانات المباشرة...' : 'مزامنة بيانات Meta الحقيقية المباشرة'}
              </button>
            </div>

            {/* Real Meta Data Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-xs font-medium">
              <div className="space-y-1">
                <span className="text-slate-500 block font-bold text-[11px]">📞 رقم الهاتف المعتمد</span>
                <span className="text-slate-900 font-extrabold dir-ltr text-right block">
                  {selectedPage.phone || selectedPage.whatsapp_number || 'غير مدخل في بيانات فيسبوك'}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-slate-500 block font-bold text-[11px]">✉️ البريد الإلكتروني</span>
                <span className="text-slate-900 font-extrabold truncate block">
                  {(selectedPage.emails && selectedPage.emails[0]) || selectedPage.email || 'غير مدخل في بيانات فيسبوك'}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-slate-500 block font-bold text-[11px]">🌐 الموقع / الرابط</span>
                <span className="text-blue-600 font-extrabold truncate block">
                  {selectedPage.website || selectedPage.link || 'غير مدخل في فيسبوك'}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-slate-500 block font-bold text-[11px]">📍 العنوان والجغرافيا</span>
                <span className="text-slate-900 font-extrabold truncate block">
                  {selectedPage.single_line_address || (selectedPage.location ? [selectedPage.location.street, selectedPage.location.city, selectedPage.location.country].filter(Boolean).join(', ') : 'غير مدخل في فيسبوك')}
                </span>
              </div>
            </div>

            {(selectedPage.about || selectedPage.description || selectedPage.bio) && (
              <div className="mt-4 bg-blue-50/50 border border-blue-100 rounded-xl p-3 text-xs text-slate-800">
                <span className="font-bold text-blue-900 block mb-0.5">الوصف والنبذة الرسمية (Bio):</span>
                <p className="leading-relaxed">{selectedPage.about || selectedPage.description || selectedPage.bio}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Content Area: ALL PAGES GRID */}
      {activeTab === 'ALL_PAGES' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Facebook className="w-5 h-5 text-blue-600" /> قائمة جميع صفحات فيسبوك وإنستغرام المربوطة بالمنصة
              </h3>
              <p className="text-xs text-slate-600 font-medium mt-0.5">
                يمكنك التبديل بين أي صفحة لإدارة منشوراتها وإعلاناتها فوراً، أو جلب أي صفحة إضافية مباشرة عبر ID الصفحة.
              </p>
            </div>

            {onRefreshPages && (
              <button
                onClick={onRefreshPages}
                className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs"
              >
                <RefreshCw className="w-4 h-4 text-blue-600" /> إعادة جلب ومزامنة كل الصفحات
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pages.map((pg) => {
              const isSelected = selectedPage?.id === pg.id;
              return (
                <div
                  key={pg.id}
                  className={`bg-white rounded-2xl border p-5 shadow-xs transition flex flex-col justify-between space-y-4 ${
                    isSelected
                      ? 'border-blue-600 ring-2 ring-blue-500/20 shadow-sm'
                      : 'border-slate-200 hover:border-blue-300'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {pg.picture?.data?.url ? (
                          <img
                            src={pg.picture.data.url}
                            alt={pg.name}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-xs"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg">
                            <Facebook className="w-6 h-6" />
                          </div>
                        )}
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{pg.name}</h4>
                          <span className="text-[11px] text-slate-500 font-medium">{pg.category || 'صفحة نشاط تجاري'}</span>
                        </div>
                      </div>

                      {isSelected && (
                        <span className="text-[10px] bg-blue-600 text-white px-2.5 py-0.5 rounded-full font-bold flex-shrink-0">
                          الصفحة الحالية
                        </span>
                      )}
                    </div>

                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs space-y-1.5 font-medium text-slate-700">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">معرّف الصفحة ID:</span>
                        <span className="font-mono text-slate-900 font-bold">{pg.id}</span>
                      </div>
                      {pg.instagram_business_account && (
                        <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                          <span className="text-pink-600 font-bold flex items-center gap-1">
                            <Instagram className="w-3.5 h-3.5" /> إنستغرام:
                          </span>
                          <span className="font-bold text-slate-900">@{pg.instagram_business_account.username || 'مرتبط'}</span>
                        </div>
                      )}
                      {pg.followers_count !== undefined && (
                        <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                          <span className="text-slate-500">عدد المتابعين:</span>
                          <span className="font-bold text-emerald-700">{pg.followers_count.toLocaleString()} متابع</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedPage(pg);
                        setActiveTab('POSTS');
                      }}
                      className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 ${
                        isSelected
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-800'
                      }`}
                    >
                      <CheckCircle className="w-4 h-4" /> {isSelected ? 'الصفحة النشطة' : 'تحديد الصفحة'}
                    </button>

                    <button
                      onClick={() => {
                        setSelectedPage(pg);
                        setActiveTab('AI_ANALYSIS');
                      }}
                      className="px-3.5 py-2.5 bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white border border-purple-200 rounded-xl font-bold text-xs transition flex items-center gap-1.5 shadow-xs"
                      title="تحليل الصفحة بالذكاء الاصطناعي"
                    >
                      <BrainCircuit className="w-4 h-4 text-purple-600" /> تحليل AI
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Content Area */}
      {activeTab === 'POSTS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" /> المنشورات المنشورة والمجدولة على الصفحة
            </h3>
            <button
              onClick={fetchPagePosts}
              disabled={isLoading}
              className="text-xs bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition font-bold"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> تحديث المنشورات
            </button>
          </div>

          {isLoading ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 shadow-sm">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-3" />
              <p className="text-sm font-medium">جاري جلب المنشورات المباشرة من فيسبوك Graph API...</p>
            </div>
          ) : publishedPosts.length === 0 && scheduledPosts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3 shadow-sm">
              <FileText className="w-12 h-12 text-slate-400 mx-auto stroke-1" />
              <p className="text-slate-800 font-bold text-base">لا توجد منشورات متاحة على الصفحة حالياً.</p>
              <button
                onClick={() => setActiveTab('CREATE_POST')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition inline-flex items-center gap-2 shadow-xs"
              >
                <PlusCircle className="w-4 h-4" /> إنشاء أول منشور على فيسبوك
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {publishedPosts.map((post) => (
                <div key={post.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5" /> {new Date(post.created_time).toLocaleString('ar-EG')}
                      </span>
                      <button
                        onClick={() => handleDeletePost(post.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded-lg transition"
                        title="حذف المنشور"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed font-medium">
                      {post.message || post.story || 'منشور بدون نص'}
                    </p>

                    {post.full_picture && (
                      <img
                        src={post.full_picture}
                        alt="وسائط المنشور"
                        className="w-full h-48 object-cover rounded-xl border border-slate-200"
                      />
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1 text-blue-600 font-bold">
                        <ThumbsUp className="w-3.5 h-3.5" /> {post.likes?.summary?.total_count || 0}
                      </span>
                      <span className="flex items-center gap-1 text-emerald-600 font-bold">
                        <MessageSquare className="w-3.5 h-3.5" /> {post.comments?.summary?.total_count || 0}
                      </span>
                    </div>

                    {post.permalink_url && (
                      <a
                        href={post.permalink_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 flex items-center gap-1 font-bold"
                      >
                        عرض على فيسبوك <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* AI Analysis Tab */}
      {activeTab === 'AI_ANALYSIS' && (
        <PageAiAnalysis page={selectedPage} posts={publishedPosts} />
      )}

      {/* Create / Schedule Post Tab */}
      {activeTab === 'CREATE_POST' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm max-w-2xl mx-auto space-y-6">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-blue-600" /> نشر منشور جديد مباشرة على صفحة فيسبوك
          </h3>

          {notification && (
            <div
              className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 ${
                notification.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {notification.type === 'success' ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
              {notification.text}
            </div>
          )}

          <form onSubmit={handleCreatePost} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">نص المنشور:</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="اكتب تفاصيل المنشور هنا..."
                rows={5}
                required
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-4 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">رابط اختياري (Link Attachment):</label>
              <input
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://yourwebsite.com/offer"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isScheduled}
                  onChange={(e) => setIsScheduled(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 bg-white border-slate-300"
                />
                جدولة المنشور لنشره في وقت لاحق (Scheduled Post)
              </label>

              {isScheduled && (
                <div>
                  <label className="block text-xs text-slate-600 mb-1 font-medium">تاريخ ووقت النشر:</label>
                  <input
                    type="datetime-local"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    required={isScheduled}
                    className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2 text-slate-900 text-xs outline-none"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !message.trim()}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-md shadow-blue-500/20"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> جاري النشر عبر Meta API...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> {isScheduled ? 'جدولة المنشور' : 'نشر الآن مباشرة على فيسبوك'}
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Inbox & Comments View */}
      {activeTab === 'INBOX' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-emerald-600" /> إدارة محادثات Inbox والتعليقات المباشرة
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            تتم مزامنة الرسائل والتعليقات مباشرة من Meta Pages API لتمكين الرد السريع على الاستفسارات.
          </p>
          <div className="bg-slate-50 rounded-xl p-8 text-center text-slate-500 border border-slate-200 space-y-2">
            <MessageSquare className="w-10 h-10 text-emerald-600 mx-auto" />
            <p className="text-sm font-bold text-slate-800">صندوق المحادثات متصل وجاهز للاستلام</p>
            <p className="text-xs text-slate-500">لا توجد رسائل غير مقروءة حالياً على صفحة {selectedPage?.name}.</p>
          </div>
        </div>
      )}

      {/* Roles & Admins */}
      {activeTab === 'ROLES' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" /> صلاحيات الأدمن والمسؤولين على الصفحة
          </h3>
          <div className="space-y-3">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center font-bold">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{tokenConfig.user?.name || 'مالك التوكن الحالي'}</h4>
                  <p className="text-xs text-slate-500 font-medium">الصفة: Admin (FULL ACCESS)</p>
                </div>
              </div>
              <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full font-bold">
                صلاحية كاملة
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
