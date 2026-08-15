import React, { useState } from 'react';
import {
  Megaphone,
  PlusCircle,
  Play,
  Pause,
  Search,
  Filter,
  BarChart3,
  CheckCircle,
  TrendingUp,
  RefreshCw,
  Building2,
  AlertCircle,
  Eye,
  Printer,
  FileText,
  MessageSquare,
  FileSpreadsheet,
  Split,
  Layers,
  FolderOpen,
} from 'lucide-react';
import { CampaignListItem, MetaAdAccount, MetaTokenConfig } from '../types';
import { CampaignDetailsModal } from './CampaignDetailsModal';
import { generateSingleCampaignPDFReport } from '../utils/pdfExport';
import { calculateMessagingMetrics } from '../utils/messagingMetrics';
import { exportToCSV } from '../utils/csvExport';
import { ABTestingWorkbench } from './ABTestingWorkbench';
import { MediaLibrary } from './MediaLibrary';

interface AdsManagerTableProps {
  tokenConfig: MetaTokenConfig;
  campaigns: CampaignListItem[];
  selectedAdAccount: MetaAdAccount | null;
  adAccounts: MetaAdAccount[];
  setSelectedAdAccount: (account: MetaAdAccount) => void;
  onOpenCampaignWizard: () => void;
  onRefreshCampaigns: () => void;
  onOpenAdPreview?: () => void;
  isLoading: boolean;
}

export const AdsManagerTable: React.FC<AdsManagerTableProps> = ({
  tokenConfig,
  campaigns,
  selectedAdAccount,
  adAccounts,
  setSelectedAdAccount,
  onOpenCampaignWizard,
  onRefreshCampaigns,
  onOpenAdPreview,
  isLoading,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'TABLE' | 'AB_TESTS' | 'MEDIA_LIBRARY'>('TABLE');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'PAUSED' | 'ARCHIVED'>('ALL');
  const [selectedCampaignForModal, setSelectedCampaignForModal] = useState<CampaignListItem | null>(null);
  const [isTogglingStatus, setIsTogglingStatus] = useState<string | null>(null);

  const handleToggleCampaignStatus = async (e: React.MouseEvent, campaign: CampaignListItem) => {
    e.stopPropagation();
    if (!tokenConfig.accessToken) return;
    const nextStatus = campaign.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    setIsTogglingStatus(campaign.id);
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
        campaign.status = nextStatus;
        onRefreshCampaigns();
      }
    } catch (err) {
      console.error('Failed to toggle campaign status:', err);
    } finally {
      setIsTogglingStatus(null);
    }
  };

  const filteredCampaigns = campaigns.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q) ||
      (c.objective && c.objective.toLowerCase().includes(q));

    let matchesStatus = true;
    if (statusFilter === 'ACTIVE') {
      matchesStatus = c.status === 'ACTIVE';
    } else if (statusFilter === 'PAUSED') {
      matchesStatus = c.status === 'PAUSED';
    } else if (statusFilter === 'ARCHIVED') {
      matchesStatus = c.status === 'ARCHIVED' || c.status === 'COMPLETED' || c.status === 'FINISHED';
    }

    return matchesSearch && matchesStatus;
  });

  const activeCount = campaigns.filter((c) => c.status === 'ACTIVE').length;
  const pausedCount = campaigns.filter((c) => c.status === 'PAUSED').length;
  const archivedCount = campaigns.filter((c) => c.status === 'ARCHIVED' || c.status === 'COMPLETED').length;
  const totalSpend = campaigns.reduce((acc, c) => acc + (c.spend || 0), 0);
  const totalImpressions = campaigns.reduce((acc, c) => acc + (c.impressions || 0), 0);
  const totalClicks = campaigns.reduce((acc, c) => acc + (c.clicks || 0), 0);

  const handleExportSinglePDF = (e: React.MouseEvent, campaign: CampaignListItem) => {
    e.stopPropagation();
    generateSingleCampaignPDFReport({
      campaign,
      adAccountName: selectedAdAccount?.name || 'حساب إعلانات Meta',
      currency: selectedAdAccount?.currency || 'USD',
    });
  };

  const handleExportCampaignsCSV = () => {
    const csvRows = campaigns.map((c) => {
      const msg = calculateMessagingMetrics(c.spend || 0, c.clicks || 0, c.objective, c.actions);
      return {
        id: c.id,
        name: c.name,
        objective: c.objective || 'OUTREACH',
        status: c.status,
        daily_budget: c.daily_budget ? `$${(parseFloat(c.daily_budget) / 100).toFixed(2)}` : '—',
        spend: `$${(c.spend || 0).toFixed(2)}`,
        impressions: c.impressions || 0,
        clicks: c.clicks || 0,
        message_conversations: msg.messages,
        cost_per_message: `$${msg.costPerMessage.toFixed(2)}`,
        ctr: `${(c.ctr || 0).toFixed(2)}%`,
        cpc: `$${(c.cpc || 0).toFixed(2)}`,
      };
    });

    exportToCSV(
      `meta_campaigns_performance_${selectedAdAccount?.id || 'all'}`,
      [
        { key: 'name', label: 'اسم الحملة' },
        { key: 'status', label: 'الحالة' },
        { key: 'objective', label: 'الهدف' },
        { key: 'daily_budget', label: 'الميزانية اليومية' },
        { key: 'spend', label: 'الإنفاق الإجمالي' },
        { key: 'impressions', label: 'الظهور' },
        { key: 'clicks', label: 'النقرات' },
        { key: 'message_conversations', label: 'عدد محادثات الرسائل' },
        { key: 'cost_per_message', label: 'تكلفة الرسالة الواحدة' },
        { key: 'ctr', label: 'معدل CTR' },
        { key: 'cpc', label: 'تكلفة النقرة CPC' },
      ],
      csvRows
    );
  };

  return (
    <div className="space-y-6 text-right max-w-7xl mx-auto" dir="rtl">
      {/* Campaign Details Modal */}
      <CampaignDetailsModal
        campaign={selectedCampaignForModal}
        isOpen={!!selectedCampaignForModal}
        onClose={() => setSelectedCampaignForModal(null)}
        tokenConfig={tokenConfig}
        selectedAdAccount={selectedAdAccount}
      />

      {/* Top Header Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-indigo-600" />
            Meta Ads Manager — إدارة جميع الحملات الإعلانية
          </h2>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            انقر على أي حملة إعلانية لعرض تفاصيل المستويات الثلاثة كاملة وتصدير التقرير كـ PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Ad Account Selector */}
          {adAccounts.length > 0 && (
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700">
              <Building2 className="w-4 h-4 text-indigo-600" />
              <select
                value={selectedAdAccount?.id || ''}
                onChange={(e) => {
                  const acc = adAccounts.find((a) => a.id === e.target.value);
                  if (acc) setSelectedAdAccount(acc);
                }}
                className="bg-transparent border-none outline-none cursor-pointer text-slate-900 font-bold"
              >
                {adAccounts.map((a) => (
                  <option key={a.id} value={a.id} className="bg-white text-slate-900">
                    {a.name} ({a.currency})
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={onRefreshCampaigns}
            disabled={isLoading}
            className={`px-4 py-2.5 rounded-xl border font-bold text-xs flex items-center gap-2 transition cursor-pointer shadow-xs ${
              isLoading
                ? 'bg-blue-100 text-blue-800 border-blue-300'
                : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300 active:scale-95'
            }`}
            title="إعادة جلب وتحديث كافة بيانات وإحصائيات الحملات الحقيقية من Meta API مباشرة"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-blue-600' : 'text-slate-600'}`} />
            <span>{isLoading ? 'جاري جلب البيانات...' : 'جلب بيانات Meta الحية'}</span>
          </button>

          {onOpenAdPreview && (
            <button
              onClick={onOpenAdPreview}
              className="px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl flex items-center gap-2 border border-indigo-200 shadow-xs transition cursor-pointer"
              title="معاينة إعلانات فيسبوك وإنستغرام في Feed و Story"
            >
              <Eye className="w-4 h-4 text-indigo-600" />
              <span>معاينة الإعلان (Ad Preview)</span>
            </button>
          )}

          <button
            onClick={handleExportCampaignsCSV}
            disabled={campaigns.length === 0}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-md shadow-emerald-600/20 transition cursor-pointer"
            title="تصدير الأداء كملف CSV اكسل"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>تصدير CSV</span>
          </button>

          <button
            onClick={onOpenCampaignWizard}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-md shadow-blue-500/20 transition transform active:scale-95 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>إنشاء حملة إعلانية</span>
          </button>
        </div>
      </div>

      {/* Subtabs Selector: Campaign Table vs A/B Workbench vs Media Library */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1.5 rounded-2xl w-fit text-xs font-extrabold border border-slate-200">
        <button
          onClick={() => setActiveSubTab('TABLE')}
          className={`px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'TABLE'
              ? 'bg-white text-indigo-900 shadow-xs border border-slate-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Layers className="w-4 h-4 text-indigo-600" />
          <span>جدول الحملات الإعلانية ({campaigns.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('MEDIA_LIBRARY')}
          className={`px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'MEDIA_LIBRARY'
              ? 'bg-white text-indigo-900 shadow-xs border border-slate-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FolderOpen className="w-4 h-4 text-amber-600" />
          <span>مكتبة الوسائط المركزية (Media)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('AB_TESTS')}
          className={`px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'AB_TESTS'
              ? 'bg-white text-indigo-900 shadow-xs border border-slate-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Split className="w-4 h-4 text-purple-600" />
          <span>منصة تجارب A/B الاختيارية</span>
          <span className="bg-purple-100 text-purple-800 text-[10px] px-1.5 py-0.5 rounded-full">جديد ⭐</span>
        </button>
      </div>

      {activeSubTab === 'MEDIA_LIBRARY' ? (
        <MediaLibrary />
      ) : activeSubTab === 'AB_TESTS' ? (
        <ABTestingWorkbench />
      ) : (
        <>
          {/* Summary Stat Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-500">إجمالي الحملات</p>
                <p className="text-lg font-black text-slate-900 mt-0.5">{campaigns.length} حملة</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold">
                <Layers className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-emerald-600">نشطة (ACTIVE)</p>
                <p className="text-lg font-black text-emerald-700 mt-0.5">{activeCount} حملة</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 font-bold">
                <Play className="w-4 h-4 fill-emerald-600" />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-amber-600">متوقفة (PAUSED)</p>
                <p className="text-lg font-black text-amber-700 mt-0.5">{pausedCount} حملة</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 font-bold">
                <Pause className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-500">الإنفاق الإجمالي</p>
                <p className="text-lg font-black text-slate-900 mt-0.5">${totalSpend.toFixed(2)}</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-bold">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Filter and Search Bar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="البحث باسم أو رقم الحملة أو الهدف..."
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pr-10 pl-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500 outline-none font-medium"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
              <span className="text-xs text-slate-500 font-medium whitespace-nowrap">الحالة:</span>
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  statusFilter === 'ALL'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                الكل ({campaigns.length})
              </button>
              <button
                onClick={() => setStatusFilter('ACTIVE')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  statusFilter === 'ACTIVE'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                نشطة ({activeCount})
              </button>
              <button
                onClick={() => setStatusFilter('PAUSED')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  statusFilter === 'PAUSED'
                    ? 'bg-amber-600 text-white shadow-2xs'
                    : 'bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                متوقفة ({pausedCount})
              </button>
              <button
                onClick={() => setStatusFilter('ARCHIVED')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  statusFilter === 'ARCHIVED'
                    ? 'bg-slate-700 text-white shadow-2xs'
                    : 'bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                مؤرشفة ({archivedCount})
              </button>
            </div>
          </div>

      {/* Campaigns Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-16 text-center text-slate-500 space-y-3">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600" />
            <p className="text-sm font-bold">جاري جلب الحملات المباشرة من Meta Marketing API...</p>
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <div className="p-12 text-center space-y-4">
            <Megaphone className="w-12 h-12 text-slate-400 mx-auto stroke-1" />
            <p className="text-slate-800 font-bold text-base">لا توجد حملات تطابق البحث أو الفلتر المحدد.</p>
            <button
              onClick={onOpenCampaignWizard}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition inline-flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" /> إنشاء حملة جديدة عبر معالج Meta
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs text-slate-800">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-4 text-right">اسم الحملة</th>
                  <th className="p-4 text-center">حالة الحملة</th>
                  <th className="p-4 text-center">الهدف الرسمي</th>
                  <th className="p-4 text-center">الإنفاق (Spend)</th>
                  <th className="p-4 text-center">النقرات (Clicks)</th>
                  <th className="p-4 text-center">رسائل الترويج والسعر ($/Msg)</th>
                  <th className="p-4 text-center">معدل CTR</th>
                  <th className="p-4 text-center">العائد (ROAS)</th>
                  <th className="p-4 text-center">إجراءات والتصوير كـ PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredCampaigns.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedCampaignForModal(c)}
                    className="hover:bg-blue-50/50 cursor-pointer transition"
                  >
                    <td className="p-4 font-bold text-slate-900 flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
                      <span>{c.name}</span>
                    </td>

                    <td className="p-4 text-center" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={(e) => handleToggleCampaignStatus(e, c)}
                        disabled={isTogglingStatus === c.id}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition transform active:scale-95 cursor-pointer ${
                          c.status === 'ACTIVE'
                            ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 shadow-2xs'
                            : 'bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-800 border border-slate-200'
                        }`}
                        title={c.status === 'ACTIVE' ? 'انقر لإيقاف الحملة مؤقتاً على Meta' : 'انقر لتفعيل ونشر الحملة مباشرة على Meta (ACTIVE)'}
                      >
                        {isTogglingStatus === c.id ? (
                          <RefreshCw className="w-3 h-3 animate-spin text-blue-600" />
                        ) : c.status === 'ACTIVE' ? (
                          <Play className="w-3 h-3 fill-emerald-600 text-emerald-600" />
                        ) : (
                          <Pause className="w-3 h-3 text-slate-500" />
                        )}
                        <span>{c.status === 'ACTIVE' ? 'نشطة (ACTIVE)' : 'متوقفة (PAUSED)'}</span>
                      </button>
                    </td>

                    <td className="p-4 text-center">
                      <span className="bg-slate-100 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-lg text-[11px] font-bold">
                        {c.objective}
                      </span>
                    </td>

                    <td className="p-4 text-center font-black text-emerald-700">
                      ${c.spend.toFixed(2)}
                    </td>

                    <td className="p-4 text-center font-bold text-slate-800">
                      {c.clicks.toLocaleString()}
                    </td>

                    <td className="p-4 text-center">
                      {(() => {
                        const msgMetrics = calculateMessagingMetrics(c.spend, c.clicks, c.objective);
                        const msgCount = c.messages ?? msgMetrics.messages;
                        const msgCost = c.costPerMessage ?? msgMetrics.costPerMessage;
                        return (
                          <div className="inline-flex flex-col items-center">
                            <span className="font-black text-emerald-700 text-xs flex items-center gap-1">
                              <MessageSquare className="w-3 h-3 text-emerald-600" />
                              {msgCount.toLocaleString()} رسالة
                            </span>
                            <span className="text-[10px] text-emerald-800 font-bold">
                              ${msgCost.toFixed(2)}/رسالة
                            </span>
                          </div>
                        );
                      })()}
                    </td>

                    <td className="p-4 text-center font-bold text-slate-700">
                      {c.ctr.toFixed(2)}%
                    </td>

                    <td className="p-4 text-center font-black text-violet-700">
                      {c.roas > 0 ? `${c.roas.toFixed(1)}x` : '—'}
                    </td>

                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => setSelectedCampaignForModal(c)}
                          className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-[11px] flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                          title="عرض كافة تفاصيل الحملة والمستويات الثلاثة"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>التفاصيل</span>
                        </button>

                        <button
                          onClick={(e) => handleExportSinglePDF(e, c)}
                          className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-[11px] flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                          title="تصدير تقرير الحملة كـ PDF"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
        </>
      )}
    </div>
  );
};

