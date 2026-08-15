import React, { useState } from 'react';
import {
  Layers,
  BarChart2,
  TrendingDown,
  CheckCircle2,
  Award,
  DollarSign,
  MessageSquare,
  MousePointer,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';

interface CampaignComparisonChartProps {
  campaigns: any[];
}

export const CampaignComparisonChart: React.FC<CampaignComparisonChartProps> = ({ campaigns }) => {
  const availableCampaigns = campaigns || [];

  const [selectedIds, setSelectedIds] = useState<string[]>(
    () => availableCampaigns.slice(0, 3).map((c) => c.id)
  );

  React.useEffect(() => {
    if (availableCampaigns.length > 0 && selectedIds.length === 0) {
      setSelectedIds(availableCampaigns.slice(0, 3).map((c) => c.id));
    }
  }, [availableCampaigns]);

  const toggleCampaignSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length > 1) {
        setSelectedIds(selectedIds.filter((item) => item !== id));
      }
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  if (availableCampaigns.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3" dir="rtl">
        <Layers className="w-8 h-8 text-slate-400 mx-auto" />
        <h3 className="text-sm font-bold text-slate-800">مقارنة الحملات الإعلانية المباشرة</h3>
        <p className="text-xs text-slate-500">لا توجد حملات إعلانية متاحة للمقارنة في هذا الحساب حالياً.</p>
      </div>
    );
  }

  // Prepare chart comparison datasets
  const comparedData = availableCampaigns
    .filter((c) => selectedIds.includes(c.id))
    .map((c) => {
      const spend = c.spend || 0;
      const clicks = c.clicks || 0;
      const messages = c.messages || 0;
      const costPerMessage = messages > 0 ? parseFloat((spend / messages).toFixed(2)) : (c.costPerMessage || 0);
      const ctr = c.ctr || 0;

      return {
        id: c.id,
        name: c.name,
        spend,
        messages,
        costPerMessage,
        clicks,
        ctr,
      };
    });

  // Calculate winner (lowest cost per message among compared)
  const winningCampaign = comparedData.reduce((prev, current) => {
    if (!prev) return current;
    if (current.costPerMessage > 0 && current.costPerMessage < prev.costPerMessage) {
      return current;
    }
    return prev;
  }, comparedData[0]);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-indigo-600" />
            أداة مقارنة أداء الحملات الإعلانية جنباً إلى جنب (Side-by-Side Comparison)
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            مقارنة بصرية دقيقة للتكلفة الكلية، حجم المحادثات، وتكلفة الرسالة الواحدة من بيانات Meta API
          </p>
        </div>

        {winningCampaign && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-3.5 py-1.5 text-xs font-bold flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-600" />
            <span>الحملة الأعلى كفاءة: <strong className="text-emerald-950 font-black">{winningCampaign.name}</strong> (${winningCampaign.costPerMessage}/رسالة)</span>
          </div>
        )}
      </div>

      {/* Campaign Selectors */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-700 block">اختر الحملات للمقارنة:</label>
        <div className="flex flex-wrap items-center gap-2">
          {availableCampaigns.map((c) => {
            const isSelected = selectedIds.includes(c.id);
            return (
              <button
                key={c.id}
                onClick={() => toggleCampaignSelect(c.id)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span className={`w-3 h-3 rounded-full border ${isSelected ? 'bg-white border-white' : 'border-slate-400'}`} />
                <span className="truncate max-w-[180px]">{c.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recharts Grouped Comparison Visual */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
        {/* Chart A: Spend vs Messages */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
          <h4 className="text-xs font-bold text-slate-800 flex items-center justify-between">
            <span>مقارنة الإنفاق ($) وحجم الرسائل</span>
            <span className="text-[10px] text-slate-500 font-mono">Meta API</span>
          </h4>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparedData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickFormatter={(val) => (val.length > 12 ? `${val.substring(0, 12)}...` : val)} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#ffffff', fontWeight: 'bold' }} />
                <Legend />
                <Bar dataKey="spend" name="الإنفاق الكلي ($)" fill="#6366f1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="messages" name="عدد الرسائل" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart B: Cost Per Message & CTR */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
          <h4 className="text-xs font-bold text-slate-800 flex items-center justify-between">
            <span>مقارنة تكلفة الرسالة الواحدة ($) ونسبة CTR (%)</span>
            <span className="text-[10px] text-slate-500 font-mono">الفرز بالكفاءة</span>
          </h4>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparedData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickFormatter={(val) => (val.length > 12 ? `${val.substring(0, 12)}...` : val)} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#ffffff', fontWeight: 'bold' }} />
                <Legend />
                <Bar dataKey="costPerMessage" name="تكلفة الرسالة ($)" fill="#a855f7" radius={[6, 6, 0, 0]} />
                <Bar dataKey="ctr" name="معدل النقرات CTR %" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Comparison Detailed Breakdown Cards Table */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {comparedData.map((item) => {
          const isWinner = winningCampaign && winningCampaign.id === item.id;
          return (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border transition space-y-2 ${
                isWinner
                  ? 'bg-emerald-50/50 border-emerald-300 ring-2 ring-emerald-500/20'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-xs text-slate-900 truncate">{item.name}</span>
                {isWinner && (
                  <span className="bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded-md shrink-0">
                    الأقل تكلفة ⭐
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-bold pt-1">
                <div className="bg-slate-100/80 p-2 rounded-xl">
                  <span className="text-[10px] text-slate-500 block font-normal">الإنفاق الكلي</span>
                  <span className="text-slate-900">${item.spend.toFixed(2)}</span>
                </div>

                <div className="bg-slate-100/80 p-2 rounded-xl">
                  <span className="text-[10px] text-slate-500 block font-normal">حجم الرسائل</span>
                  <span className="text-blue-700">{item.messages} محادثة</span>
                </div>

                <div className="bg-slate-100/80 p-2 rounded-xl">
                  <span className="text-[10px] text-slate-500 block font-normal">تكلفة الرسالة</span>
                  <span className="text-purple-700">${item.costPerMessage.toFixed(2)}</span>
                </div>

                <div className="bg-slate-100/80 p-2 rounded-xl">
                  <span className="text-[10px] text-slate-500 block font-normal">معدل CTR</span>
                  <span className="text-emerald-700">{item.ctr.toFixed(2)}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
