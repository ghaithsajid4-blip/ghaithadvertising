import React from 'react';
import { Award, ArrowUpRight, TrendingUp, DollarSign, Target, PlusCircle, CheckCircle2, Megaphone } from 'lucide-react';
import { CampaignListItem } from '../types';

interface TopRoasCampaignsTableProps {
  campaigns: CampaignListItem[];
  onNavigateTab: (tab: string) => void;
  onOpenCampaignWizard: () => void;
}

export const TopRoasCampaignsTable: React.FC<TopRoasCampaignsTableProps> = ({
  campaigns,
  onNavigateTab,
  onOpenCampaignWizard,
}) => {
  // Automatically calculate and rank top 3 performing campaigns by ROAS (Return On Ad Spend)
  const top3RoasCampaigns = React.useMemo(() => {
    if (!campaigns || campaigns.length === 0) return [];

    return [...campaigns]
      .map((c) => {
        const roasVal = c.roas || 0;
        const resultsCount = c.messages || 0;
        const costPerResult = resultsCount > 0 ? c.spend / resultsCount : 0;

        return {
          ...c,
          computedRoas: roasVal,
          resultsCount,
          costPerResult,
        };
      })
      .sort((a, b) => b.computedRoas - a.computedRoas || b.spend - a.spend)
      .slice(0, 3);
  }, [campaigns]);

  const medals = [
    {
      rank: 1,
      badge: '🥇 الأول',
      labelColor: 'bg-amber-500/15 text-amber-600 border-amber-300 dark:border-amber-500/30',
      bgGlow: 'hover:border-amber-400 bg-amber-50/20',
      roasBadge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      rank: 2,
      badge: '🥈 الثاني',
      labelColor: 'bg-slate-400/15 text-slate-700 border-slate-300 dark:border-slate-500/30',
      bgGlow: 'hover:border-slate-300 bg-slate-50/20',
      roasBadge: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    {
      rank: 3,
      badge: '🥉 الثالث',
      labelColor: 'bg-amber-700/15 text-amber-800 border-amber-400 dark:border-amber-600/30',
      bgGlow: 'hover:border-amber-600 bg-amber-50/10',
      roasBadge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            أفضل 3 حملات أداءً حسب عائد الإنفاق (Top 3 ROAS)
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            ترتيب تلقائي وفوري لأعلى الحملات تحقيقاً للعائد المالي ومعدل التحويل
          </p>
        </div>

        <button
          onClick={() => onNavigateTab('ADS_MANAGER')}
          className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 self-start sm:self-auto"
        >
          كل الحملات في Ads Manager <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {top3RoasCampaigns.length === 0 ? (
        <div className="bg-slate-50 rounded-xl p-6 text-center space-y-2 border border-slate-100">
          <Megaphone className="w-8 h-8 text-slate-400 mx-auto stroke-1" />
          <p className="text-slate-700 text-xs font-bold">لا توجد حملات مسجلة حالياً لترتيب العائد.</p>
          <button
            onClick={onOpenCampaignWizard}
            className="mt-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition inline-flex items-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5" /> إطلاق حملة جديدة
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold">
                <th className="p-2.5 rounded-r-xl">المركز</th>
                <th className="p-2.5">اسم الحملة</th>
                <th className="p-2.5 text-center">عائد الإنفاق (ROAS)</th>
                <th className="p-2.5 text-center">الإنفاق ($)</th>
                <th className="p-2.5 text-center">النتائج / المحادثات</th>
                <th className="p-2.5 text-center">تكلفة النتيجة</th>
                <th className="p-2.5 text-center">معدل CTR</th>
                <th className="p-2.5 rounded-l-xl text-center">الإجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {top3RoasCampaigns.map((camp, idx) => {
                const medal = medals[idx] || medals[2];
                return (
                  <tr key={camp.id} className={`transition ${medal.bgGlow}`}>
                    <td className="p-2.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md font-black text-[11px] border ${medal.labelColor}`}
                      >
                        {medal.badge}
                      </span>
                    </td>
                    <td className="p-2.5">
                      <div className="font-bold text-slate-900 truncate max-w-[190px]">{camp.name}</div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${camp.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-slate-400'}`}
                        />
                        {camp.status === 'ACTIVE' ? 'نشطة' : 'متوقفة'}
                      </div>
                    </td>
                    <td className="p-2.5 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-black text-xs border ${medal.roasBadge}`}
                      >
                        <TrendingUp className="w-3 h-3 text-emerald-600" />
                        {camp.computedRoas.toFixed(2)}x
                      </span>
                    </td>
                    <td className="p-2.5 text-center font-bold text-slate-900 whitespace-nowrap">
                      ${(camp.spend || 0).toFixed(2)}
                    </td>
                    <td className="p-2.5 text-center text-emerald-700 font-bold whitespace-nowrap">
                      {camp.resultsCount} نتيجة
                    </td>
                    <td className="p-2.5 text-center text-slate-700 font-bold whitespace-nowrap">
                      ${camp.costPerResult.toFixed(2)}
                    </td>
                    <td className="p-2.5 text-center text-indigo-700 font-bold whitespace-nowrap">
                      {(camp.ctr || 0).toFixed(2)}%
                    </td>
                    <td className="p-2.5 text-center whitespace-nowrap">
                      <button
                        onClick={() => onNavigateTab('ADS_MANAGER')}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 font-bold rounded-lg text-[11px] transition cursor-pointer"
                      >
                        إدارة
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
