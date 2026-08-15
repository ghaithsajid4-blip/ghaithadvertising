import React, { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp,
  DollarSign,
  Target,
  Calendar,
  CheckCircle2,
  Sparkles,
  MousePointer,
  Users,
  Eye,
  Activity,
  Layers,
} from 'lucide-react';

interface ThirtyDaySpendVsResultsChartProps {
  insightsData?: any[];
  metrics: {
    spend: number;
    totalMessages: number;
    costPerMessage: number;
    conversions: number;
    impressions?: number;
    reach?: number;
    clicks?: number;
    ctr?: number;
  };
  accountName?: string;
}

export const ThirtyDaySpendVsResultsChart: React.FC<ThirtyDaySpendVsResultsChartProps> = ({
  insightsData = [],
  metrics,
  accountName = 'الحساب الإعلاني',
}) => {
  // Chart View Mode: 'SPEND_VS_RESULTS' or 'REACH_VS_ENGAGEMENT'
  const [viewMode, setViewMode] = useState<'SPEND_VS_RESULTS' | 'REACH_VS_ENGAGEMENT'>('SPEND_VS_RESULTS');

  // Toggle individual lines
  const [showPrimaryLine, setShowPrimaryLine] = useState<boolean>(true);
  const [showSecondaryLine, setShowSecondaryLine] = useState<boolean>(true);

  // Generate or derive 30-day comparative data strictly from real insights
  const chartData = React.useMemo(() => {
    if (insightsData && insightsData.length > 0) {
      return insightsData.map((d, index) => {
        const spend = parseFloat(d.spend || '0');
        const clicks = parseInt(d.clicks || '0', 10);
        const impressions = parseInt(d.impressions || '0', 10);
        const reach = parseInt(d.reach || '0', 10) || impressions;
        const conversions = parseInt(d.conversions || '0', 10);
        const actions = Array.isArray(d.actions) ? d.actions : [];
        const msgAct = actions.find((a: any) => (a.action_type || '').includes('messaging') || (a.action_type || '').includes('contact'));
        const results = msgAct ? parseInt(msgAct.value, 10) : conversions;
        const costPerResult = results > 0 && spend > 0 ? parseFloat((spend / results).toFixed(2)) : 0;
        const engagementRate = reach > 0 ? parseFloat(((clicks / reach) * 100).toFixed(2)) : 0;
        const rawDate = d.date_start || `يوم ${index + 1}`;
        const dateLabel = rawDate.length >= 10 ? rawDate.substring(5) : rawDate;

        return {
          date: dateLabel,
          spend: Number(spend.toFixed(2)),
          results: results,
          costPerResult: costPerResult,
          reach: reach,
          engagement: clicks,
          impressions: impressions,
          engagementRate: engagementRate,
        };
      });
    }

    return [];
  }, [insightsData]);

  // Aggregates for Spend vs Results
  const total30dSpend = chartData.reduce((acc, curr) => acc + curr.spend, 0);
  const total30dResults = chartData.reduce((acc, curr) => acc + curr.results, 0);
  const avgCostPerResult = total30dResults > 0 ? total30dSpend / total30dResults : 0;
  const bestDaySpend = [...chartData]
    .filter((d) => d.results > 2 && d.spend > 0)
    .sort((a, b) => a.costPerResult - b.costPerResult)[0] || chartData[0];

  // Aggregates for Reach vs Engagement
  const total30dReach = chartData.reduce((acc, curr) => acc + curr.reach, 0);
  const total30dEngagement = chartData.reduce((acc, curr) => acc + curr.engagement, 0);
  const avgEngagementRate = total30dReach > 0 ? ((total30dEngagement / total30dReach) * 100).toFixed(2) : '0';
  const bestDayEngagement = [...chartData]
    .sort((a, b) => b.engagement - a.engagement)[0] || chartData[0];

  const isSpendVsResults = viewMode === 'SPEND_VS_RESULTS';

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5 text-right" dir="rtl">
      {/* Header with Mode Switcher Dropdown */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-xl border ${isSpendVsResults ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-blue-50 text-blue-600 border-blue-200'}`}>
              {isSpendVsResults ? <TrendingUp className="w-5 h-5" /> : <Activity className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                {isSpendVsResults ? 'مقارنة الإنفاق والنتائج خلال آخر 30 يوماً' : 'مقارنة الوصول والتفاعل خلال آخر 30 يوماً'}
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {isSpendVsResults
                  ? 'رسم بياني خطي تفاعلي يوضح العلاقة بين الميزانية المنفقة ($) وعدد النتائج المكتسبة'
                  : 'رسم بياني خطي تفاعلي يوضح حجم وصول الإعلانات (Reach) مقارنة بالنقر والتفاعل اليومي'}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Controls: Dropdown Mode Selector + Line Toggles */}
        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          {/* Dropdown Selector */}
          <div className="flex items-center gap-2 bg-slate-100 border border-slate-300 rounded-xl px-3 py-1.5 shadow-2xs">
            <Layers className="w-4 h-4 text-slate-700" />
            <select
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value as any)}
              className="bg-transparent text-xs font-black text-slate-900 border-none outline-none cursor-pointer pr-1"
            >
              <option value="SPEND_VS_RESULTS">📊 الإنفاق مقابل النتائج (Spend vs Results)</option>
              <option value="REACH_VS_ENGAGEMENT">👥 الوصول مقابل التفاعل (Reach vs Engagement)</option>
            </select>
          </div>

          {/* Line Visibility Toggles based on Active Mode */}
          {isSpendVsResults ? (
            <>
              <button
                onClick={() => setShowPrimaryLine((prev) => !prev)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border cursor-pointer ${
                  showPrimaryLine
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-2xs'
                    : 'bg-slate-50 text-slate-400 border-slate-200'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                الإنفاق ($ USD)
              </button>
              <button
                onClick={() => setShowSecondaryLine((prev) => !prev)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border cursor-pointer ${
                  showSecondaryLine
                    ? 'bg-indigo-50 text-indigo-800 border-indigo-300 shadow-2xs'
                    : 'bg-slate-50 text-slate-400 border-slate-200'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                النتائج / الرسائل
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setShowPrimaryLine((prev) => !prev)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border cursor-pointer ${
                  showPrimaryLine
                    ? 'bg-blue-50 text-blue-800 border-blue-300 shadow-2xs'
                    : 'bg-slate-50 text-slate-400 border-slate-200'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                الوصول (Reach)
              </button>
              <button
                onClick={() => setShowSecondaryLine((prev) => !prev)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border cursor-pointer ${
                  showSecondaryLine
                    ? 'bg-purple-50 text-purple-800 border-purple-300 shadow-2xs'
                    : 'bg-slate-50 text-slate-400 border-slate-200'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
                التفاعل والنقرات
              </button>
            </>
          )}
        </div>
      </div>

      {/* Dynamic Summary KPI Cards */}
      {isSpendVsResults ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-3 space-y-1">
            <span className="text-[11px] font-bold text-emerald-800 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" /> إجمالي إنفاق 30 يوم
            </span>
            <div className="text-lg font-black text-emerald-950">${total30dSpend.toFixed(2)}</div>
          </div>

          <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3 space-y-1">
            <span className="text-[11px] font-bold text-indigo-800 flex items-center gap-1">
              <Target className="w-3.5 h-3.5 text-indigo-600" /> إجمالي النتائج (30 يوم)
            </span>
            <div className="text-lg font-black text-indigo-950">{total30dResults.toLocaleString()} نتيجة</div>
          </div>

          <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-3 space-y-1">
            <span className="text-[11px] font-bold text-blue-800 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" /> متوسط سعر النتيجة
            </span>
            <div className="text-lg font-black text-blue-950">${avgCostPerResult.toFixed(2)}</div>
          </div>

          <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-3 space-y-1">
            <span className="text-[11px] font-bold text-purple-800 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" /> أفضل يوم تكلفة
            </span>
            <div className="text-sm font-black text-purple-950 truncate">
              {bestDaySpend ? `${bestDaySpend.date} ($${bestDaySpend.costPerResult}/ن)` : '-'}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-3 space-y-1">
            <span className="text-[11px] font-bold text-blue-800 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-blue-600" /> إجمالي الوصول (Reach)
            </span>
            <div className="text-lg font-black text-blue-950">{total30dReach.toLocaleString()} شخص</div>
          </div>

          <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-3 space-y-1">
            <span className="text-[11px] font-bold text-purple-800 flex items-center gap-1">
              <MousePointer className="w-3.5 h-3.5 text-purple-600" /> إجمالي التفاعل والنقرات
            </span>
            <div className="text-lg font-black text-purple-950">{total30dEngagement.toLocaleString()} تفاعل</div>
          </div>

          <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-3 space-y-1">
            <span className="text-[11px] font-bold text-emerald-800 flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-emerald-600" /> معدل التفاعل (Rate)
            </span>
            <div className="text-lg font-black text-emerald-950">{avgEngagementRate}%</div>
          </div>

          <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-3 space-y-1">
            <span className="text-[11px] font-bold text-amber-800 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" /> أعلى يوم تفاعلاً
            </span>
            <div className="text-sm font-black text-amber-950 truncate">
              {bestDayEngagement ? `${bestDayEngagement.date} (${bestDayEngagement.engagement} نقرة)` : '-'}
            </div>
          </div>
        </div>
      )}

      {/* Recharts Line Chart for both Modes */}
      <div className="h-80 w-full pt-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }}
              stroke="#cbd5e1"
            />

            {isSpendVsResults ? (
              <>
                {/* Left Y Axis for Spend ($ USD) */}
                <YAxis
                  yAxisId="spendAxis"
                  orientation="right"
                  stroke="#059669"
                  tick={{ fontSize: 11, fill: '#059669', fontWeight: 'bold' }}
                  tickFormatter={(val) => `$${val}`}
                  domain={['auto', 'auto']}
                />
                {/* Right Y Axis for Results Count */}
                <YAxis
                  yAxisId="resultsAxis"
                  orientation="left"
                  stroke="#4f46e5"
                  tick={{ fontSize: 11, fill: '#4f46e5', fontWeight: 'bold' }}
                  domain={['auto', 'auto']}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white p-3.5 rounded-2xl shadow-xl text-xs font-sans space-y-2 border border-slate-700 min-w-48 dir-rtl text-right">
                          <p className="font-black text-slate-200 border-b border-slate-700 pb-1.5 flex justify-between items-center">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-blue-400" />
                              {label}
                            </span>
                            <span className="text-emerald-400 font-mono font-bold">${data.spend}</span>
                          </p>
                          <div className="flex justify-between items-center text-slate-300">
                            <span className="flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                              الإنفاق اليومي:
                            </span>
                            <span className="font-bold text-emerald-400">${data.spend}</span>
                          </div>
                          <div className="flex justify-between items-center text-slate-300">
                            <span className="flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-indigo-400 inline-block" />
                              النتائج والرسائل:
                            </span>
                            <span className="font-bold text-indigo-300">{data.results} نتيجة</span>
                          </div>
                          <div className="flex justify-between items-center text-slate-300 pt-1 border-t border-slate-800">
                            <span>سعر النتيجة (Cost/Result):</span>
                            <span className="font-bold text-amber-400 font-mono">${data.costPerResult}</span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px', fontWeight: 'bold' }} />

                {showPrimaryLine && (
                  <Line
                    yAxisId="spendAxis"
                    type="monotone"
                    dataKey="spend"
                    name="الإنفاق اليومي ($ USD)"
                    stroke="#059669"
                    strokeWidth={3}
                    dot={{ r: 3, fill: '#059669', strokeWidth: 1 }}
                    activeDot={{ r: 6, stroke: '#ffffff', strokeWidth: 2 }}
                  />
                )}

                {showSecondaryLine && (
                  <Line
                    yAxisId="resultsAxis"
                    type="monotone"
                    dataKey="results"
                    name="النتائج والرسائل (Results)"
                    stroke="#4f46e5"
                    strokeWidth={3}
                    dot={{ r: 3, fill: '#4f46e5', strokeWidth: 1 }}
                    activeDot={{ r: 6, stroke: '#ffffff', strokeWidth: 2 }}
                  />
                )}
              </>
            ) : (
              <>
                {/* Left Y Axis for Reach */}
                <YAxis
                  yAxisId="reachAxis"
                  orientation="right"
                  stroke="#2563eb"
                  tick={{ fontSize: 11, fill: '#2563eb', fontWeight: 'bold' }}
                  tickFormatter={(val) => `${val >= 1000 ? (val / 1000).toFixed(1) + 'k' : val}`}
                  domain={['auto', 'auto']}
                />
                {/* Right Y Axis for Engagement / Clicks */}
                <YAxis
                  yAxisId="engAxis"
                  orientation="left"
                  stroke="#9333ea"
                  tick={{ fontSize: 11, fill: '#9333ea', fontWeight: 'bold' }}
                  domain={['auto', 'auto']}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white p-3.5 rounded-2xl shadow-xl text-xs font-sans space-y-2 border border-slate-700 min-w-48 dir-rtl text-right">
                          <p className="font-black text-slate-200 border-b border-slate-700 pb-1.5 flex justify-between items-center">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-blue-400" />
                              {label}
                            </span>
                            <span className="text-blue-400 font-mono font-bold">{data.reach?.toLocaleString()} وصول</span>
                          </p>
                          <div className="flex justify-between items-center text-slate-300">
                            <span className="flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-blue-400 inline-block" />
                              الوصول اليومي (Reach):
                            </span>
                            <span className="font-bold text-blue-400">{data.reach?.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center text-slate-300">
                            <span className="flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-purple-400 inline-block" />
                              التفاعل والنقرات:
                            </span>
                            <span className="font-bold text-purple-300">{data.engagement?.toLocaleString()} نقرة</span>
                          </div>
                          <div className="flex justify-between items-center text-slate-300 pt-1 border-t border-slate-800">
                            <span>معدل التفاعل:</span>
                            <span className="font-bold text-emerald-400 font-mono">{data.engagementRate}%</span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px', fontWeight: 'bold' }} />

                {showPrimaryLine && (
                  <Line
                    yAxisId="reachAxis"
                    type="monotone"
                    dataKey="reach"
                    name="الوصول اليومي (Reach)"
                    stroke="#2563eb"
                    strokeWidth={3}
                    dot={{ r: 3, fill: '#2563eb', strokeWidth: 1 }}
                    activeDot={{ r: 6, stroke: '#ffffff', strokeWidth: 2 }}
                  />
                )}

                {showSecondaryLine && (
                  <Line
                    yAxisId="engAxis"
                    type="monotone"
                    dataKey="engagement"
                    name="التفاعل والنقرات (Engagement)"
                    stroke="#9333ea"
                    strokeWidth={3}
                    dot={{ r: 3, fill: '#9333ea', strokeWidth: 1 }}
                    activeDot={{ r: 6, stroke: '#ffffff', strokeWidth: 2 }}
                  />
                )}
              </>
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
