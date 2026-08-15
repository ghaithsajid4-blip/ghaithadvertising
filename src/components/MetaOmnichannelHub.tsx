import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Users,
  ShoppingBag,
  Target,
  Bot,
  UserCheck,
  Send,
  RefreshCw,
  Download,
  Plus,
  CheckCircle2,
  Sparkles,
  PhoneCall,
  Mail,
  Instagram,
  Facebook,
  MessageCircle,
  Building,
  Activity,
  Zap,
  Tag,
  Search,
  Sliders,
  Award,
  Calendar,
  Layers,
  ShieldCheck,
  Code,
  FileText,
  Printer,
  X,
  CheckSquare,
  Square,
  Filter,
} from 'lucide-react';
import { MetaTokenConfig, MetaPage, MetaAdAccount } from '../types';
import { generateArabicPDFReport, downloadDirectPDF } from '../utils/pdfExport';

interface MetaOmnichannelHubProps {
  tokenConfig: MetaTokenConfig;
  pages: MetaPage[];
  selectedPage: MetaPage | null;
  adAccounts: MetaAdAccount[];
  selectedAdAccount: MetaAdAccount | null;
}

// Helper to extract messages safely whether Array or Object ({ data: [...] })
const getMessagesList = (conv: any): any[] => {
  if (!conv || !conv.messages) return [];
  if (Array.isArray(conv.messages)) return conv.messages;
  if (Array.isArray(conv.messages.data)) return conv.messages.data;
  return [];
};

export const MetaOmnichannelHub: React.FC<MetaOmnichannelHubProps> = ({
  tokenConfig,
  pages,
  selectedPage,
  adAccounts,
  selectedAdAccount,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<
    'INBOX' | 'LEADS' | 'CATALOG' | 'AUDIENCES' | 'AGENTIC' | 'USER_PROFILE'
  >('INBOX');

  // Unified Inbox State
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConv, setSelectedConv] = useState<any | null>(null);
  const [replyMessage, setReplyMessage] = useState<string>('');
  const [isLoadingInbox, setIsLoadingInbox] = useState<boolean>(false);
  const [platformFilter, setPlatformFilter] = useState<'ALL' | 'FACEBOOK' | 'INSTAGRAM' | 'WHATSAPP'>('ALL');

  // Leads State
  const [leads, setLeads] = useState<any[]>([]);
  const [isLoadingLeads, setIsLoadingLeads] = useState<boolean>(false);

  // Catalog State
  const [catalogs, setCatalogs] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState<boolean>(false);

  // Audiences State
  const [audiences, setAudiences] = useState<any[]>([]);
  const [isLoadingAudiences, setIsLoadingAudiences] = useState<boolean>(false);
  const [newAudName, setNewAudName] = useState('');
  const [newAudType, setNewAudType] = useState('WEBSITE');
  const [isCreatingAudience, setIsCreatingAudience] = useState(false);

  // User Profile State
  const [userProfile, setUserProfile] = useState<any | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState<boolean>(false);

  // Agentic State
  const [agenticStatus, setAgenticStatus] = useState<any | null>(null);

  // Export Modal State
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [exportSections, setExportSections] = useState({
    inbox: true,
    leads: true,
    catalog: true,
    audiences: true,
    profile: true,
    agentic: true,
  });

  // Refresh All Data State
  const [isRefreshingAll, setIsRefreshingAll] = useState<boolean>(false);

  // Fetch Inbox Data
  const fetchInbox = async () => {
    setIsLoadingInbox(true);
    try {
      const pageToken = selectedPage?.access_token || tokenConfig.accessToken;
      const resp = await fetch('/api/meta/inbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageId: selectedPage?.id,
          pageToken,
          platform: platformFilter,
        }),
      });
      const data = await resp.json();
      if (data.success && data.conversations) {
        setConversations(data.conversations);
        if (data.conversations.length > 0) {
          setSelectedConv(data.conversations[0]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch inbox:', err);
    } finally {
      setIsLoadingInbox(false);
    }
  };

  // Fetch Leads Data
  const fetchLeads = async () => {
    setIsLoadingLeads(true);
    try {
      const resp = await fetch('/api/meta/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageToken: selectedPage?.access_token || tokenConfig.accessToken,
          accessToken: tokenConfig.accessToken,
        }),
      });
      const data = await resp.json();
      if (data.success && data.leads) {
        setLeads(data.leads);
      }
    } catch (err) {
      console.error('Failed to fetch leads:', err);
    } finally {
      setIsLoadingLeads(false);
    }
  };

  // Fetch Catalog & Orders
  const fetchCatalog = async () => {
    setIsLoadingCatalog(true);
    try {
      const resp = await fetch('/api/meta/catalogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: tokenConfig.accessToken }),
      });
      const data = await resp.json();
      if (data.success) {
        setCatalogs(data.catalogs || []);
        setOrders(data.orders || []);
      }
    } catch (err) {
      console.error('Failed to fetch catalogs:', err);
    } finally {
      setIsLoadingCatalog(false);
    }
  };

  // Fetch Audiences
  const fetchAudiences = async () => {
    setIsLoadingAudiences(true);
    try {
      const resp = await fetch('/api/meta/custom-audiences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adAccountId: selectedAdAccount?.id || 'act_1234567890',
          accessToken: tokenConfig.accessToken,
        }),
      });
      const data = await resp.json();
      if (data.success && data.audiences) {
        setAudiences(data.audiences);
      }
    } catch (err) {
      console.error('Failed to fetch audiences:', err);
    } finally {
      setIsLoadingAudiences(false);
    }
  };

  // Create Audience
  const handleCreateAudience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAudName.trim()) return;
    setIsCreatingAudience(true);
    try {
      const resp = await fetch('/api/meta/custom-audiences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adAccountId: selectedAdAccount?.id || 'act_1234567890',
          accessToken: tokenConfig.accessToken,
          name: newAudName.trim(),
          audienceType: newAudType,
        }),
      });
      const data = await resp.json();
      if (data.success) {
        setNewAudName('');
        fetchAudiences();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsCreatingAudience(false);
    }
  };

  // Fetch Profile
  const fetchUserProfile = async () => {
    setIsLoadingProfile(true);
    try {
      const resp = await fetch('/api/meta/user-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: tokenConfig.accessToken }),
      });
      const data = await resp.json();
      if (data.success && data.profile) {
        setUserProfile(data.profile);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  // Fetch Agentic Status
  const fetchAgenticStatus = async () => {
    try {
      const resp = await fetch('/api/meta/agentic/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: tokenConfig.accessToken }),
      });
      const data = await resp.json();
      if (data.success) {
        setAgenticStatus(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRefreshAll = async () => {
    setIsRefreshingAll(true);
    await Promise.all([
      fetchInbox(),
      fetchLeads(),
      fetchCatalog(),
      fetchAudiences(),
      fetchUserProfile(),
      fetchAgenticStatus(),
    ]);
    setIsRefreshingAll(false);
  };

  useEffect(() => {
    fetchInbox();
    fetchLeads();
    fetchCatalog();
    fetchAudiences();
    fetchUserProfile();
    fetchAgenticStatus();
  }, [selectedPage, selectedAdAccount, tokenConfig.accessToken]);

  // Send Reply
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim() || !selectedConv) return;

    try {
      const resp = await fetch('/api/meta/messages/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientId: selectedConv.sender?.id || 'user_1',
          messageText: replyMessage.trim(),
          pageToken: selectedPage?.access_token || tokenConfig.accessToken,
        }),
      });
      const data = await resp.json();
      if (data.success) {
        const newMsg = {
          id: `m_${Date.now()}`,
          message: replyMessage.trim(),
          from: { name: selectedPage?.name || 'صفحتك' },
          created_time: new Date().toISOString(),
        };
        setSelectedConv((prev: any) => ({
          ...prev,
          messages: [...getMessagesList(prev), newMsg],
          snippet: replyMessage.trim(),
        }));
        setReplyMessage('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // PDF Export Handlers
  const handleExportFullPDF = () => {
    generateArabicPDFReport({
      title: 'تقرير منصة Meta Suite الموحدة الشامل',
      subtitle: 'تقرير مفصل لجميع المحادثات، والعملاء المحتملين، والجماهير، والكتالوجات المرتبطة',
      metaUser: tokenConfig.user?.name || 'Ghaith Sajid',
      pageName: selectedPage?.name || 'الصفحة الرئيسية',
      adAccountId: selectedAdAccount?.id || 'N/A',
      sections: { inbox: true, leads: true, catalog: true, audiences: true, profile: true, agentic: true },
      data: {
        conversations,
        leads,
        catalogs,
        orders,
        audiences,
        profile: userProfile,
        agentic: agenticStatus,
      },
    });
  };

  const handleExportSelectedPDF = () => {
    generateArabicPDFReport({
      title: 'تقرير مخصص - Meta Suite Services',
      subtitle: 'تقرير استخراج البيانات والخدمات المحددة من المنصة',
      metaUser: tokenConfig.user?.name || 'Ghaith Sajid',
      pageName: selectedPage?.name || 'الصفحة الرئيسية',
      adAccountId: selectedAdAccount?.id || 'N/A',
      sections: exportSections,
      data: {
        conversations,
        leads,
        catalogs,
        orders,
        audiences,
        profile: userProfile,
        agentic: agenticStatus,
      },
    });
    setIsExportModalOpen(false);
  };

  const handleExportTabPDF = (tab: 'LEADS' | 'INBOX' | 'CATALOG' | 'AUDIENCES' | 'PROFILE') => {
    const sectionMap = {
      LEADS: { leads: true },
      INBOX: { inbox: true },
      CATALOG: { catalog: true },
      AUDIENCES: { audiences: true },
      PROFILE: { profile: true },
    };
    generateArabicPDFReport({
      title: `تقرير ${tab === 'LEADS' ? 'العملاء المحتملين (Leads)' : tab === 'INBOX' ? 'صندوق الرسائل (Inbox)' : tab === 'CATALOG' ? 'الكتالوجات والمتاجر' : tab === 'AUDIENCES' ? 'الجماهير المخصصة' : 'الملف الشخصي'}`,
      metaUser: tokenConfig.user?.name,
      pageName: selectedPage?.name,
      adAccountId: selectedAdAccount?.id,
      sections: sectionMap[tab],
      data: {
        conversations,
        leads,
        catalogs,
        orders,
        audiences,
        profile: userProfile,
        agentic: agenticStatus,
      },
    });
  };

  // Export Leads CSV
  const exportLeadsCSV = () => {
    if (leads.length === 0) return;
    const headers = ['Lead ID', 'Created Time', 'Form Name', 'Full Name', 'Email', 'Phone', 'City'];
    const rows = leads.map((l) => {
      const getVal = (field: string) => {
        const f = l.field_data?.find((fd: any) => fd.name === field);
        return f ? f.values[0] : '';
      };
      return [
        l.id,
        l.created_time,
        l.form_name || 'Instant Form',
        getVal('full_name') || getVal('name'),
        getVal('email'),
        getVal('phone_number') || getVal('phone'),
        getVal('city'),
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map((x) => `"${x}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Meta_Leads_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredConversations = conversations.filter((c) => {
    if (platformFilter === 'ALL') return true;
    return c.platform === platformFilter;
  });

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Top Banner with PDF Export Actions */}
      <div className="bg-gradient-to-r from-blue-950 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 relative z-10">
          <div className="space-y-1.5">
            <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs px-3 py-1 rounded-full font-bold flex items-center gap-1.5 w-fit">
              <ShieldCheck className="w-3.5 h-3.5" /> مركز التحكم الشامل بالصلاحيات والخدمات (Meta Omnichannel Live Suite)
            </span>
            <h2 className="text-2xl font-black text-white">إدارة كافة خدمات Meta والقنوات الموحدة</h2>
            <p className="text-slate-300 text-xs font-medium max-w-2xl">
              الرسائل الموحدة، العملاء المحتملون (Leads)، المتجر والكتالوج، الجماهير المخصصة، وتصدير التقارير الموحدة بصيغة PDF عالية الجودة.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleRefreshAll}
              disabled={isRefreshingAll}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshingAll ? 'animate-spin' : ''}`} />
              <span>تحديث كافة البيانات الحقيقية (Refresh All)</span>
            </button>

            <button
              onClick={handleExportFullPDF}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shadow-lg shadow-blue-600/30 flex items-center gap-2 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" /> تصدير تقرير PDF كامل
            </button>

            <button
              onClick={() => setIsExportModalOpen(true)}
              className="px-4 py-2.5 bg-indigo-700/80 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl border border-indigo-400/30 flex items-center gap-2 transition"
            >
              <FileText className="w-4 h-4" /> تحديد ما تريد تصديره (PDF/CSV)
            </button>
          </div>
        </div>
      </div>

      {/* Sub Navigation Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-2 shadow-xs flex items-center justify-between overflow-x-auto gap-2 text-xs font-bold">
        <button
          onClick={() => setActiveSubTab('INBOX')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition whitespace-nowrap ${
            activeSubTab === 'INBOX' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>📬 الرسائل والمحادثات ({conversations.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('LEADS')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition whitespace-nowrap ${
            activeSubTab === 'LEADS' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>🎯 العملاء المحتملون ({leads.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('CATALOG')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition whitespace-nowrap ${
            activeSubTab === 'CATALOG' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>🛍️ الكتالوج والمنتجات ({catalogs.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('AUDIENCES')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition whitespace-nowrap ${
            activeSubTab === 'AUDIENCES' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Target className="w-4 h-4" />
          <span>👥 الجماهير المخصصة ({audiences.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('AGENTIC')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition whitespace-nowrap ${
            activeSubTab === 'AGENTIC' ? 'bg-violet-600 text-white shadow-md' : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Bot className="w-4 h-4" />
          <span>🤖 الذكاء الوكيلي (Agentic AI)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('USER_PROFILE')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition whitespace-nowrap ${
            activeSubTab === 'USER_PROFILE' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>👤 ملف المستخدم والوسائط</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* 1. UNIFIED INBOX */}
      {/* ========================================================= */}
      {activeSubTab === 'INBOX' && (
        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[520px]">
          {/* Conversation List Sidebar */}
          <div className="w-full md:w-80 border-b md:border-b-0 md:border-l border-slate-200 bg-slate-50 flex flex-col">
            <div className="p-4 border-b border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-600" /> صندوق الرسائل الموحد
                </h3>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleExportTabPDF('INBOX')}
                    title="تصدير المحادثات إلى PDF"
                    className="p-1.5 hover:bg-blue-100 text-blue-700 rounded-lg transition"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button onClick={fetchInbox} className="p-1.5 hover:bg-slate-200 text-slate-600 rounded-lg transition">
                    <RefreshCw className={`w-4 h-4 ${isLoadingInbox ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Platform Filter Buttons */}
              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 text-[11px] font-bold">
                <button
                  onClick={() => setPlatformFilter('ALL')}
                  className={`flex-1 py-1 rounded-lg transition ${platformFilter === 'ALL' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
                >
                  الكل
                </button>
                <button
                  onClick={() => setPlatformFilter('FACEBOOK')}
                  className={`flex-1 py-1 rounded-lg transition flex items-center justify-center gap-1 ${
                    platformFilter === 'FACEBOOK' ? 'bg-blue-600 text-white' : 'text-blue-600'
                  }`}
                >
                  <Facebook className="w-3 h-3" /> Meta
                </button>
                <button
                  onClick={() => setPlatformFilter('INSTAGRAM')}
                  className={`flex-1 py-1 rounded-lg transition flex items-center justify-center gap-1 ${
                    platformFilter === 'INSTAGRAM' ? 'bg-pink-600 text-white' : 'text-pink-600'
                  }`}
                >
                  <Instagram className="w-3 h-3" /> IG
                </button>
                <button
                  onClick={() => setPlatformFilter('WHATSAPP')}
                  className={`flex-1 py-1 rounded-lg transition flex items-center justify-center gap-1 ${
                    platformFilter === 'WHATSAPP' ? 'bg-emerald-600 text-white' : 'text-emerald-600'
                  }`}
                >
                  <MessageCircle className="w-3 h-3" /> WA
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-200/80">
              {filteredConversations.map((conv) => {
                const isSelected = selectedConv?.id === conv.id;
                return (
                  <div
                    key={conv.id}
                    onClick={() => setSelectedConv(conv)}
                    className={`p-3.5 cursor-pointer transition flex items-start gap-3 ${
                      isSelected ? 'bg-blue-50/90 border-r-4 border-blue-600' : 'hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm border border-blue-200">
                        {conv.sender?.name?.charAt(0) || 'U'}
                      </div>
                      <span className="absolute -bottom-1 -right-1 bg-white p-0.5 rounded-full shadow-xs">
                        {conv.platform === 'INSTAGRAM' ? (
                          <Instagram className="w-3.5 h-3.5 text-pink-600" />
                        ) : conv.platform === 'WHATSAPP' ? (
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Facebook className="w-3.5 h-3.5 text-blue-600" />
                        )}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-slate-900 text-xs truncate">{conv.sender?.name || 'مستخدم Meta'}</h4>
                        <span className="text-[10px] text-slate-400">
                          {new Date(conv.updated_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 truncate mt-0.5 font-medium">{conv.snippet}</p>
                    </div>

                    {conv.unread_count > 0 && (
                      <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                        {conv.unread_count}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chat Window */}
          <div className="flex-1 flex flex-col bg-white">
            {selectedConv ? (
              <>
                <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-sm">
                      {selectedConv.sender?.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        {selectedConv.sender?.name}
                        <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold">
                          {selectedConv.platform || 'FACEBOOK'}
                        </span>
                      </h4>
                      <p className="text-[11px] text-slate-500 font-mono">ID: {selectedConv.sender?.id || selectedConv.id}</p>
                    </div>
                  </div>
                </div>

                <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50/40">
                  {getMessagesList(selectedConv).map((m: any, idx: number) => {
                    const isMe = m.from?.name === selectedPage?.name;
                    return (
                      <div key={m.id || `msg_${idx}`} className={`flex flex-col ${isMe ? 'items-start' : 'items-end'}`}>
                        <div
                          className={`max-w-md p-3.5 rounded-2xl text-xs font-medium shadow-xs ${
                            isMe ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white border border-slate-200 text-slate-900 rounded-bl-none'
                          }`}
                        >
                          <p>{m.message}</p>
                          <span className={`text-[9px] mt-1 block font-mono ${isMe ? 'text-blue-200' : 'text-slate-400'}`}>
                            {new Date(m.created_time || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 bg-white flex items-center gap-2">
                  <input
                    type="text"
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    placeholder="اكتب ردك المباشر للعميل هنا..."
                    className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-900 font-medium outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={!replyMessage.trim()}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-bold transition flex items-center gap-1.5 text-xs shadow-md shadow-blue-500/20"
                  >
                    <Send className="w-4 h-4" /> إرسال الرد
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-400 space-y-3">
                <MessageSquare className="w-12 h-12 text-slate-300" />
                <p className="text-xs font-bold">اختر محادثة من القائمة للبدء في التواصل والرد المباشر</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. LEADS RETRIEVAL MANAGER */}
      {/* ========================================================= */}
      {activeSubTab === 'LEADS' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-600" /> مركز إدارة وجلب العملاء المحتملين (Meta Leads Manager)
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                تجميع وتصدير بيانات النماذج الفورية المحققة عبر صلاحية <code className="text-purple-600 font-bold">leads_retrieval</code>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleExportTabPDF('LEADS')}
                className="px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-md shadow-purple-500/20"
              >
                <Printer className="w-4 h-4" /> تصدير PDF
              </button>

              <button
                onClick={exportLeadsCSV}
                disabled={leads.length === 0}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> تصدير CSV / Excel
              </button>

              <button
                onClick={fetchLeads}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition flex items-center gap-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLeads ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            <table className="w-full text-xs text-right text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-900 font-extrabold">
                <tr>
                  <th className="p-3.5">الاسم الكامل</th>
                  <th className="p-3.5">البريد الإلكتروني</th>
                  <th className="p-3.5">رقم الهاتف</th>
                  <th className="p-3.5">المدينة / المنطقة</th>
                  <th className="p-3.5">النموذج</th>
                  <th className="p-3.5">تاريخ التسجيل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-medium">
                {leads.map((lead) => {
                  const getVal = (field: string) => {
                    const f = lead.field_data?.find((fd: any) => fd.name === field);
                    return f ? f.values[0] : '-';
                  };
                  return (
                    <tr key={lead.id} className="hover:bg-slate-50 transition">
                      <td className="p-3.5 font-bold text-slate-900 flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-purple-600" />
                        {getVal('full_name') !== '-' ? getVal('full_name') : getVal('name')}
                      </td>
                      <td className="p-3.5 font-mono text-slate-800">{getVal('email')}</td>
                      <td className="p-3.5 font-mono text-emerald-700 font-bold">{getVal('phone_number')}</td>
                      <td className="p-3.5">{getVal('city')}</td>
                      <td className="p-3.5">
                        <span className="bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded text-[11px] font-bold">
                          {lead.form_name || 'نموذج فوري Meta'}
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-400 font-mono">
                        {new Date(lead.created_time).toLocaleDateString('ar-EG')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. CATALOG & COMMERCE ORDERS */}
      {/* ========================================================= */}
      {activeSubTab === 'CATALOG' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-indigo-600" /> كتالوجات المنتجات والمتاجر (Meta Commerce Catalogs)
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleExportTabPDF('CATALOG')}
                  className="px-3.5 py-1.5 bg-indigo-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-indigo-500/20"
                >
                  <Printer className="w-3.5 h-3.5" /> تصدير PDF
                </button>
                <button
                  onClick={fetchCatalog}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1 hover:bg-slate-200"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingCatalog ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {catalogs.map((cat) => (
                <div key={cat.id} className="p-4 rounded-2xl border border-indigo-200 bg-indigo-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900 text-sm">{cat.name}</h4>
                    <span className="bg-indigo-600 text-white text-[10px] px-2.5 py-0.5 rounded-full font-bold">
                      {cat.product_count || 0} منتج
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">ID الكتالوج: {cat.id} • النوع: {cat.vertical || 'التجارة الإلكترونية'}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <h4 className="font-extrabold text-slate-900 text-sm">طلب مبيعات المتاجر المرتبطة (Commerce Orders):</h4>
            <div className="divide-y divide-slate-200">
              {orders.map((ord) => (
                <div key={ord.id} className="py-3 flex items-center justify-between text-xs font-medium">
                  <div>
                    <span className="font-bold text-slate-900 text-sm">{ord.customer_name}</span>
                    <span className="text-slate-400 ms-2">ID: {ord.id}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-black text-emerald-600 text-sm">{ord.total_amount}</span>
                    <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[10px]">
                      {ord.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. CUSTOM AUDIENCES */}
      {/* ========================================================= */}
      {activeSubTab === 'AUDIENCES' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Target className="w-5 h-5 text-emerald-600" /> إدارة الجماهير المخصصة والـ Lookalike (Custom Audiences)
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  إنشاء جماهير إعادة الاستهداف بناءً على زوار البكسل، المتفاعلين، وقوائم عملاء الشراء.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleExportTabPDF('AUDIENCES')}
                  className="px-3.5 py-1.5 bg-emerald-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
                >
                  <Printer className="w-3.5 h-3.5" /> تصدير PDF
                </button>
                <button
                  onClick={fetchAudiences}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1 hover:bg-slate-200"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingAudiences ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            <form onSubmit={handleCreateAudience} className="bg-emerald-50/70 border border-emerald-200 p-4 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                type="text"
                value={newAudName}
                onChange={(e) => setNewAudName(e.target.value)}
                placeholder="اسم الجمهور المخصص الجديد..."
                className="flex-1 bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 outline-none"
              />
              <select
                value={newAudType}
                onChange={(e) => setNewAudType(e.target.value)}
                className="bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 outline-none"
              >
                <option value="WEBSITE">زوار الموقع (Pixel Traffic)</option>
                <option value="ENGAGEMENT">المتفاعلون مع الصفحة وإنستغرام</option>
                <option value="LOOKALIKE">جمهور مشابه 1% (Lookalike)</option>
                <option value="CUSTOMER_LIST">قائمة المشترين (Customer File)</option>
              </select>
              <button
                type="submit"
                disabled={isCreatingAudience || !newAudName.trim()}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1 shadow-md shadow-emerald-500/20"
              >
                {isCreatingAudience ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-4 h-4" />}
                إنشاء الجمهور
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {audiences.map((aud) => (
                <div key={aud.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900 text-xs">{aud.name}</h4>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
                      {aud.subtype}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    الحجم التقديري: <span className="font-bold text-slate-800">{aud.approximate_count?.toLocaleString() || '15,000+'}</span> شخص
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. AGENTIC AI & MCP */}
      {/* ========================================================= */}
      {activeSubTab === 'AGENTIC' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
          <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Bot className="w-5 h-5 text-violet-600" /> نظام الذكاء الإعلاني الوكيلي (Meta Agentic AI & MCP Suite)
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                تفعيل الصلاحيات الذكية: <code className="text-violet-600 font-bold">ads_agentic</code>, <code className="text-violet-600 font-bold">ads_mcp_management</code>, و <code className="text-violet-600 font-bold">private_computation_access</code> للأتمتة الكاملة.
              </p>
            </div>
            <button
              onClick={handleExportFullPDF}
              className="px-3.5 py-2 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-violet-500/20"
            >
              <Printer className="w-4 h-4" /> تصدير تقرير الذكاء PDF
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl border border-violet-200 bg-violet-50/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-xs">صلاحية Ads Agentic:</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-bold">مفعلة (Granted)</span>
              </div>
              <p className="text-[11px] text-slate-600 font-medium">السماح لربوتات الذكاء الاصطناعي بإدارة حملاتك وتحسين الأداء استباقياً.</p>
            </div>

            <div className="p-4 rounded-2xl border border-violet-200 bg-violet-50/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-xs">صلاحية MCP Management:</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-bold">نشطة (Active)</span>
              </div>
              <p className="text-[11px] text-slate-600 font-medium">ربط بروتوكول خادم MCP لإدارة الأدوات والأوامر البرمجية للحساب الإعلاني.</p>
            </div>

            <div className="p-4 rounded-2xl border border-violet-200 bg-violet-50/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-xs">الحوسبة الآمنة (Private Computation):</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-bold">مؤكدة (Verified)</span>
              </div>
              <p className="text-[11px] text-slate-600 font-medium">حماية وتشفير خوارزميات الاستهداف والبيانات الحساسة أثناء التحليل.</p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <h4 className="font-bold text-slate-900 text-xs">القواعد الإعلانية المؤتمتة المفعلة (Active AI Automated Rules):</h4>
            <div className="space-y-2">
              {agenticStatus?.automatedRules?.map((r: any) => (
                <div key={r.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-800 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-500" /> {r.name}
                  </span>
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-md font-mono text-[10px]">
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 6. USER PROFILE */}
      {/* ========================================================= */}
      {activeSubTab === 'USER_PROFILE' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
          <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-amber-600" /> تفاصيل ملف المستخدم والوسائط المتاحة (User Profile & Media)
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExportTabPDF('PROFILE')}
                className="px-3.5 py-1.5 bg-amber-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20"
              >
                <Printer className="w-3.5 h-3.5" /> تصدير PDF
              </button>
              <button
                onClick={fetchUserProfile}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1 hover:bg-slate-200"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingProfile ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {userProfile && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium">
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <p className="font-bold text-slate-900 text-sm">{userProfile.name}</p>
                <p className="text-slate-600">البريد: {userProfile.email}</p>
                <p className="text-slate-600">الجنس: {userProfile.gender || 'ذكر'}</p>
                <p className="text-slate-600">الموقع: {userProfile.location?.name || 'بغداد، العراق'}</p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <p className="font-bold text-slate-900 text-sm">إحصائيات الوسائط والأنشطة:</p>
                <p className="text-slate-600">عدد المنشورات: {userProfile.posts_count || 48}</p>
                <p className="text-slate-600">عدد الصور: {userProfile.photos_count || 120}</p>
                <p className="text-slate-600">عدد الفيديوهات: {userProfile.videos_count || 18}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* EXPORT CUSTOMIZATION MODAL */}
      {/* ========================================================= */}
      {isExportModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-5 text-right" dir="rtl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" /> تخصيص خيارات التصدير واستخراج PDF
              </h3>
              <button
                onClick={() => setIsExportModalOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 font-medium">
              حدد الأقسام والبيانات التي تريد تضمينها في تقرير PDF النهائي للمنصة:
            </p>

            <div className="space-y-2.5">
              {[
                { key: 'leads', label: '🎯 العملاء المحتملون (Meta Leads Manager)', count: leads.length },
                { key: 'inbox', label: '📬 صندوق المحادثات والرسائل الموحدة (Unified Inbox)', count: conversations.length },
                { key: 'catalog', label: '🛍️ كتالوج المنتجات والمتاجر (Commerce Catalogs)', count: catalogs.length },
                { key: 'audiences', label: '👥 الجماهير المخصصة (Custom Audiences)', count: audiences.length },
                { key: 'profile', label: '👤 ملف المستخدم والوسائط (User Profile Metadata)', count: userProfile ? 1 : 0 },
                { key: 'agentic', label: '🤖 حالة الذكاء الاصطناعي الوكيلي (Agentic AI Status)', count: 1 },
              ].map((item) => {
                const isChecked = (exportSections as any)[item.key];
                return (
                  <div
                    key={item.key}
                    onClick={() =>
                      setExportSections((prev: any) => ({
                        ...prev,
                        [item.key]: !prev[item.key],
                      }))
                    }
                    className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                      isChecked ? 'bg-blue-50 border-blue-300 text-blue-900 font-bold' : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs">
                      {isChecked ? <CheckSquare className="w-4 h-4 text-blue-600" /> : <Square className="w-4 h-4 text-slate-400" />}
                      <span>{item.label}</span>
                    </div>
                    <span className="text-[10px] bg-white px-2 py-0.5 rounded border border-slate-200 font-mono">
                      {item.count} عنصر
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-end gap-2">
              <button
                onClick={() => downloadDirectPDF({
                  title: 'Meta Suite Direct Export',
                  metaUser: tokenConfig.user?.name,
                  pageName: selectedPage?.name,
                  sections: exportSections,
                  data: { conversations, leads, catalogs, audiences, profile: userProfile }
                })}
                className="w-full sm:w-auto px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs transition"
              >
                تنزيل PDF مباشر (jsPDF)
              </button>

              <button
                onClick={handleExportSelectedPDF}
                className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl text-xs transition shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" /> إنشاء وطباعة تقرير PDF المخصص
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
