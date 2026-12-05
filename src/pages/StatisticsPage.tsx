import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import { useApp } from '../context/AppContext';
import {
  RAW_RECORDS,
  UNIQUE_DESTINATIONS,
  STATE_SUMMARIES,
  ALL_YEARS,
  MONTH_ORDER,
  ALL_CATEGORIES,
  ALL_SEASONS,
  formatINR,
  formatNumber,
} from '../utils/dataUtils';

type ReportTab =
  | 'state-report'
  | 'year-report'
  | 'month-report'
  | 'destination-rankings'
  | 'category-rankings'
  | 'tourist-type-comparison'
  | 'seasonal-analysis';

export const StatisticsPage: React.FC = () => {
  const { navigateTo } = useApp();
  const [activeTab, setActiveTab] = useState<ReportTab>('state-report');
  const [stateFilter, setStateFilter] = useState<string>('All');

  const filteredRecords = useMemo(() => {
    if (stateFilter === 'All') return RAW_RECORDS;
    return RAW_RECORDS.filter((r) => r.state === stateFilter);
  }, [stateFilter]);

  // 2. Year-wise Report Data
  const yearReport = useMemo(() => {
    return ALL_YEARS.map((year) => {
      const recs = filteredRecords.filter((r) => r.year === year);
      const dom = recs
        .filter((r) => r.touristType === 'Domestic')
        .reduce((s, r) => s + (r.touristCount ?? 0), 0);
      const forCount = recs
        .filter((r) => r.touristType === 'Foreign')
        .reduce((s, r) => s + (r.touristCount ?? 0), 0);
      const total = dom + forCount;
      const wSpend =
        recs.reduce((s, r) => s + (r.avgDailySpend ?? 0) * (r.touristCount ?? 1), 0) /
        (total || recs.length || 1);
      const wRating =
        recs.reduce((s, r) => s + (r.visitorRating ?? 0) * (r.touristCount ?? 1), 0) /
        (total || recs.length || 1);
      return {
        year,
        recordCount: recs.length,
        uniqueDestinations: new Set(recs.map((r) => r.destination)).size,
        domesticTourists: dom,
        foreignTourists: forCount,
        totalTourists: total,
        avgDailySpend: Math.round(wSpend),
        avgRating: Number(wRating.toFixed(2)),
      };
    });
  }, [filteredRecords]);

  // 3. Month-wise Report Data
  const monthReport = useMemo(() => {
    return MONTH_ORDER.map((month) => {
      const recs = filteredRecords.filter((r) => r.month === month);
      const dom = recs
        .filter((r) => r.touristType === 'Domestic')
        .reduce((s, r) => s + (r.touristCount ?? 0), 0);
      const forCount = recs
        .filter((r) => r.touristType === 'Foreign')
        .reduce((s, r) => s + (r.touristCount ?? 0), 0);
      const total = dom + forCount;
      const wSpend =
        recs.reduce((s, r) => s + (r.avgDailySpend ?? 0) * (r.touristCount ?? 1), 0) /
        (total || recs.length || 1);
      return {
        month,
        recordCount: recs.length,
        domesticTourists: dom,
        foreignTourists: forCount,
        totalTourists: total,
        avgDailySpend: Math.round(wSpend),
      };
    });
  }, [filteredRecords]);

  // 5. Category Rankings
  const categoryReport = useMemo(() => {
    return ALL_CATEGORIES.map((category) => {
      const dests = UNIQUE_DESTINATIONS.filter(
        (d) => d.category === category && (stateFilter === 'All' || d.state === stateFilter)
      );
      const recs = filteredRecords.filter((r) => r.category === category);
      const total = recs.reduce((s, r) => s + (r.touristCount ?? 0), 0);
      const dom = recs
        .filter((r) => r.touristType === 'Domestic')
        .reduce((s, r) => s + (r.touristCount ?? 0), 0);
      const forCount = recs
        .filter((r) => r.touristType === 'Foreign')
        .reduce((s, r) => s + (r.touristCount ?? 0), 0);
      const wSpend =
        recs.reduce((s, r) => s + (r.avgDailySpend ?? 0) * (r.touristCount ?? 1), 0) /
        (total || recs.length || 1);
      const wRating =
        recs.reduce((s, r) => s + (r.visitorRating ?? 0) * (r.touristCount ?? 1), 0) /
        (total || recs.length || 1);
      return {
        category,
        uniqueDestinations: dests.length,
        hiddenGems: dests.filter((d) => d.hiddenGem).length,
        recordCount: recs.length,
        totalTourists: total,
        domesticTourists: dom,
        foreignTourists: forCount,
        avgDailySpend: Math.round(wSpend),
        avgRating: Number(wRating.toFixed(2)),
      };
    }).sort((a, b) => b.totalTourists - a.totalTourists);
  }, [filteredRecords, stateFilter]);

  // 6. Tourist Type Comparisons
  const touristTypeReport = useMemo(() => {
    return ['Domestic', 'Foreign'].map((tType) => {
      const recs = filteredRecords.filter((r) => r.touristType === tType);
      const total = recs.reduce((s, r) => s + (r.touristCount ?? 0), 0);
      const wSpend =
        recs.reduce((s, r) => s + (r.avgDailySpend ?? 0) * (r.touristCount ?? 1), 0) /
        (total || recs.length || 1);
      const wStay =
        recs.reduce((s, r) => s + (r.avgStayDays ?? 0) * (r.touristCount ?? 1), 0) /
        (total || recs.length || 1);
      const wEntry =
        recs.reduce((s, r) => s + (r.entryFee ?? 0) * (r.touristCount ?? 1), 0) /
        (total || recs.length || 1);
      const wRating =
        recs.reduce((s, r) => s + (r.visitorRating ?? 0) * (r.touristCount ?? 1), 0) /
        (total || recs.length || 1);
      return {
        touristType: tType,
        recordCount: recs.length,
        totalTourists: total,
        avgDailySpend: Math.round(wSpend),
        avgStayDays: Number(wStay.toFixed(2)),
        avgEntryFee: Math.round(wEntry),
        avgRating: Number(wRating.toFixed(2)),
      };
    });
  }, [filteredRecords]);

  // 7. Seasonal Tourism Analysis
  const seasonalReport = useMemo(() => {
    return ALL_SEASONS.map((season) => {
      const recs = filteredRecords.filter((r) => r.tourismSeason === season);
      const total = recs.reduce((s, r) => s + (r.touristCount ?? 0), 0);
      const dom = recs
        .filter((r) => r.touristType === 'Domestic')
        .reduce((s, r) => s + (r.touristCount ?? 0), 0);
      const forCount = recs
        .filter((r) => r.touristType === 'Foreign')
        .reduce((s, r) => s + (r.touristCount ?? 0), 0);
      const wSpend =
        recs.reduce((s, r) => s + (r.avgDailySpend ?? 0) * (r.touristCount ?? 1), 0) /
        (total || recs.length || 1);
      return {
        season,
        recordCount: recs.length,
        uniqueDestinations: new Set(recs.map((r) => r.destination)).size,
        totalTourists: total,
        domesticTourists: dom,
        foreignTourists: forCount,
        avgDailySpend: Math.round(wSpend),
      };
    }).sort((a, b) => b.totalTourists - a.totalTourists);
  }, [filteredRecords]);

  const summaryChartData = {
    labels: STATE_SUMMARIES.slice(0, 10).map((s) => s.state),
    datasets: [
      {
        label: 'Domestic Visits',
        data: STATE_SUMMARIES.slice(0, 10).map((s) => s.domesticTourists),
        backgroundColor: '#244C3B',
        borderRadius: 4,
      },
      {
        label: 'Foreign Visits',
        data: STATE_SUMMARIES.slice(0, 10).map((s) => s.foreignTourists),
        backgroundColor: '#D99B48',
        borderRadius: 4,
      },
    ],
  };

  const tabs: { id: ReportTab; label: string }[] = [
    { id: 'state-report', label: '1. State-wise Report' },
    { id: 'year-report', label: '2. Year-wise Report' },
    { id: 'month-report', label: '3. Month-wise Report' },
    { id: 'destination-rankings', label: '4. Destination Rankings' },
    { id: 'category-rankings', label: '5. Category Rankings' },
    { id: 'tourist-type-comparison', label: '6. Domestic vs Foreign' },
    { id: 'seasonal-analysis', label: '7. Seasonal Analysis' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & State Filter */}
      <div className="border-b border-[#101D2B]/10 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
            Comprehensive Statistical Ledger
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#101D2B] mt-1">
            Tourism Statistics &amp; Reports
          </h1>
          <p className="text-sm text-[#101D2B]/70 mt-1 max-w-2xl">
            Detailed tabular reports across states, years, months, categories, tourist types, and seasons.
          </p>
        </div>

        {/* State Filter */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="bg-white border border-[#101D2B]/15 rounded-xl px-3.5 py-2.5 text-xs font-semibold"
          >
            <option value="All">All 21 States ({RAW_RECORDS.length.toLocaleString()} rows)</option>
            {STATE_SUMMARIES.map((s) => (
              <option key={s.state} value={s.state}>
                {s.state} ({s.recordCount} rows)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Visual Summary Chart */}
      <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[#101D2B]">
              Top 10 States — Domestic vs Foreign Tourist Arrivals
            </h2>
            <p className="text-xs text-[#101D2B]/65">
              Cumulative recorded domestic and international visitor arrivals across India’s top tourism states
            </p>
          </div>
          <FileSpreadsheet className="w-5 h-5 text-[#244C3B]" />
        </div>
        <div className="h-64">
          <Bar
            data={summaryChartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { position: 'bottom' } },
            }}
          />
        </div>
      </div>

      {/* Report Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#101D2B]/10 pb-3 no-print">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-[#101D2B] text-[#D99B48]'
                : 'bg-white border border-[#101D2B]/12 text-[#101D2B] hover:bg-[#E9E9E5]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Active Report Table */}
      <div className="bg-white border border-[#101D2B]/12 rounded-2xl overflow-hidden shadow-sm">
        {activeTab === 'state-report' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#101D2B] text-[#F8F7F3]">
                <tr>
                  <th className="py-3.5 px-4">Rank</th>
                  <th className="py-3.5 px-4">State / Union Territory</th>
                  <th className="py-3.5 px-4 text-right">Unique Destinations</th>
                  <th className="py-3.5 px-4 text-right">Districts</th>
                  <th className="py-3.5 px-4 text-right">Hidden Gems</th>
                  <th className="py-3.5 px-4 text-right">CSV Records</th>
                  <th className="py-3.5 px-4 text-right">Domestic Visits</th>
                  <th className="py-3.5 px-4 text-right">Foreign Visits</th>
                  <th className="py-3.5 px-4 text-right">Total Visits</th>
                  <th className="py-3.5 px-4 text-right">Avg Daily Spend</th>
                  <th className="py-3.5 px-4 text-right">Avg Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101D2B]/10">
                {STATE_SUMMARIES.map((st, idx) => (
                  <tr key={st.state} className="hover:bg-[#F8F7F3]">
                    <td className="py-3 px-4 font-mono text-[#101D2B]/60">#{idx + 1}</td>
                    <td className="py-3 px-4 font-bold text-[#101D2B]">{st.state}</td>
                    <td className="py-3 px-4 font-mono text-right">{st.uniqueDestinations}</td>
                    <td className="py-3 px-4 font-mono text-right">{st.uniqueDistricts}</td>
                    <td className="py-3 px-4 font-mono text-right text-[#244C3B] font-semibold">
                      {st.hiddenGemsCount}
                    </td>
                    <td className="py-3 px-4 font-mono text-right">{st.recordCount}</td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">
                      {formatNumber(st.domesticTourists)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">
                      {formatNumber(st.foreignTourists)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right font-bold tabular-nums">
                      {formatNumber(st.totalTourists)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">
                      {formatINR(st.avgDailySpend)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right font-semibold text-[#244C3B]">
                      ★ {st.avgRating?.toFixed(2) || 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'year-report' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#101D2B] text-[#F8F7F3]">
                <tr>
                  <th className="py-3.5 px-4">Year</th>
                  <th className="py-3.5 px-4 text-right">CSV Records</th>
                  <th className="py-3.5 px-4 text-right">Active Destinations</th>
                  <th className="py-3.5 px-4 text-right">Domestic Visits</th>
                  <th className="py-3.5 px-4 text-right">Foreign Visits</th>
                  <th className="py-3.5 px-4 text-right">Total Recorded Visits</th>
                  <th className="py-3.5 px-4 text-right">Weighted Avg Daily Spend</th>
                  <th className="py-3.5 px-4 text-right">Weighted Avg Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101D2B]/10">
                {yearReport.map((y) => (
                  <tr key={y.year} className="hover:bg-[#F8F7F3]">
                    <td className="py-3 px-4 font-mono font-bold text-[#101D2B]">{y.year}</td>
                    <td className="py-3 px-4 font-mono text-right">{y.recordCount}</td>
                    <td className="py-3 px-4 font-mono text-right">{y.uniqueDestinations}</td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">
                      {formatNumber(y.domesticTourists)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">
                      {formatNumber(y.foreignTourists)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right font-bold tabular-nums">
                      {formatNumber(y.totalTourists)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">
                      {formatINR(y.avgDailySpend)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right font-semibold text-[#244C3B]">
                      ★ {y.avgRating}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'month-report' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#101D2B] text-[#F8F7F3]">
                <tr>
                  <th className="py-3.5 px-4">Month</th>
                  <th className="py-3.5 px-4 text-right">CSV Records</th>
                  <th className="py-3.5 px-4 text-right">Domestic Visits</th>
                  <th className="py-3.5 px-4 text-right">Foreign Visits</th>
                  <th className="py-3.5 px-4 text-right">Total Recorded Visits</th>
                  <th className="py-3.5 px-4 text-right">Weighted Avg Daily Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101D2B]/10">
                {monthReport.map((m) => (
                  <tr key={m.month} className="hover:bg-[#F8F7F3]">
                    <td className="py-3 px-4 font-bold text-[#101D2B]">{m.month}</td>
                    <td className="py-3 px-4 font-mono text-right">{m.recordCount}</td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">
                      {formatNumber(m.domesticTourists)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">
                      {formatNumber(m.foreignTourists)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right font-bold tabular-nums">
                      {formatNumber(m.totalTourists)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">
                      {formatINR(m.avgDailySpend)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'destination-rankings' && (
          <div className="overflow-x-auto max-h-[600px]">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#101D2B] text-[#F8F7F3] sticky top-0">
                <tr>
                  <th className="py-3.5 px-4">Rank</th>
                  <th className="py-3.5 px-4">Destination</th>
                  <th className="py-3.5 px-4">State &amp; District</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Hidden Gem</th>
                  <th className="py-3.5 px-4 text-right">Total Visits</th>
                  <th className="py-3.5 px-4 text-right">Avg Daily Spend</th>
                  <th className="py-3.5 px-4 text-right">Avg Stay</th>
                  <th className="py-3.5 px-4 text-right">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101D2B]/10">
                {UNIQUE_DESTINATIONS.filter(
                  (d) => stateFilter === 'All' || d.state === stateFilter
                ).map((d, idx) => (
                  <tr key={d.id} className="hover:bg-[#F8F7F3]">
                    <td className="py-2.5 px-4 font-mono text-[#101D2B]/60">#{idx + 1}</td>
                    <td className="py-2.5 px-4 font-bold">
                      <button
                        type="button"
                        onClick={() =>
                          navigateTo('destination-detail', { destinationId: d.id })
                        }
                        className="text-[#101D2B] hover:text-[#244C3B] inline-flex items-center gap-1"
                      >
                        {d.name}
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </td>
                    <td className="py-2.5 px-4">
                      {d.district}, {d.state}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-[#244C3B]">{d.category}</td>
                    <td className="py-2.5 px-4">
                      {d.hiddenGem ? (
                        <span className="inline-flex items-center gap-1 text-[#244C3B] font-semibold">
                          <Sparkles className="w-3 h-3 text-[#D99B48]" />
                          Yes
                        </span>
                      ) : (
                        'No'
                      )}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-right font-bold tabular-nums">
                      {formatNumber(d.totalTourists)}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-right tabular-nums">
                      {formatINR(d.avgDailySpend)}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-right tabular-nums">
                      {d.avgStayDays}d
                    </td>
                    <td className="py-2.5 px-4 font-mono text-right font-semibold text-[#244C3B]">
                      ★ {d.avgRating?.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'category-rankings' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#101D2B] text-[#F8F7F3]">
                <tr>
                  <th className="py-3.5 px-4">Rank</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4 text-right">Unique Destinations</th>
                  <th className="py-3.5 px-4 text-right">Hidden Gems</th>
                  <th className="py-3.5 px-4 text-right">CSV Records</th>
                  <th className="py-3.5 px-4 text-right">Domestic Visits</th>
                  <th className="py-3.5 px-4 text-right">Foreign Visits</th>
                  <th className="py-3.5 px-4 text-right">Total Visits</th>
                  <th className="py-3.5 px-4 text-right">Avg Daily Spend</th>
                  <th className="py-3.5 px-4 text-right">Avg Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101D2B]/10">
                {categoryReport.map((c, idx) => (
                  <tr key={c.category} className="hover:bg-[#F8F7F3]">
                    <td className="py-3 px-4 font-mono text-[#101D2B]/60">#{idx + 1}</td>
                    <td className="py-3 px-4 font-bold text-[#101D2B]">{c.category}</td>
                    <td className="py-3 px-4 font-mono text-right">{c.uniqueDestinations}</td>
                    <td className="py-3 px-4 font-mono text-right text-[#244C3B] font-semibold">
                      {c.hiddenGems}
                    </td>
                    <td className="py-3 px-4 font-mono text-right">{c.recordCount}</td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">
                      {formatNumber(c.domesticTourists)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">
                      {formatNumber(c.foreignTourists)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right font-bold tabular-nums">
                      {formatNumber(c.totalTourists)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">
                      {formatINR(c.avgDailySpend)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right font-semibold text-[#244C3B]">
                      ★ {c.avgRating}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'tourist-type-comparison' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#101D2B] text-[#F8F7F3]">
                <tr>
                  <th className="py-3.5 px-4">Tourist Type</th>
                  <th className="py-3.5 px-4 text-right">CSV Records</th>
                  <th className="py-3.5 px-4 text-right">Total Recorded Visits</th>
                  <th className="py-3.5 px-4 text-right">Weighted Avg Daily Spend</th>
                  <th className="py-3.5 px-4 text-right">Weighted Avg Stay Duration</th>
                  <th className="py-3.5 px-4 text-right">Weighted Avg Entry Fee</th>
                  <th className="py-3.5 px-4 text-right">Weighted Avg Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101D2B]/10">
                {touristTypeReport.map((t) => (
                  <tr key={t.touristType} className="hover:bg-[#F8F7F3]">
                    <td className="py-4 px-4 font-bold text-sm text-[#101D2B]">
                      {t.touristType} Tourists
                    </td>
                    <td className="py-4 px-4 font-mono text-right">{t.recordCount}</td>
                    <td className="py-4 px-4 font-mono text-right font-bold tabular-nums">
                      {formatNumber(t.totalTourists)}
                    </td>
                    <td className="py-4 px-4 font-mono text-right tabular-nums">
                      {formatINR(t.avgDailySpend)}
                    </td>
                    <td className="py-4 px-4 font-mono text-right tabular-nums">
                      {t.avgStayDays} Days
                    </td>
                    <td className="py-4 px-4 font-mono text-right tabular-nums">
                      {formatINR(t.avgEntryFee)}
                    </td>
                    <td className="py-4 px-4 font-mono text-right font-semibold text-[#244C3B]">
                      ★ {t.avgRating}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'seasonal-analysis' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#101D2B] text-[#F8F7F3]">
                <tr>
                  <th className="py-3.5 px-4">Tourism Season</th>
                  <th className="py-3.5 px-4 text-right">CSV Records</th>
                  <th className="py-3.5 px-4 text-right">Active Destinations</th>
                  <th className="py-3.5 px-4 text-right">Domestic Visits</th>
                  <th className="py-3.5 px-4 text-right">Foreign Visits</th>
                  <th className="py-3.5 px-4 text-right">Total Recorded Visits</th>
                  <th className="py-3.5 px-4 text-right">Weighted Avg Daily Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101D2B]/10">
                {seasonalReport.map((s) => (
                  <tr key={s.season} className="hover:bg-[#F8F7F3]">
                    <td className="py-3.5 px-4 font-bold text-[#101D2B]">{s.season}</td>
                    <td className="py-3.5 px-4 font-mono text-right">{s.recordCount}</td>
                    <td className="py-3.5 px-4 font-mono text-right">{s.uniqueDestinations}</td>
                    <td className="py-3.5 px-4 font-mono text-right tabular-nums">
                      {formatNumber(s.domesticTourists)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-right tabular-nums">
                      {formatNumber(s.foreignTourists)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-right font-bold tabular-nums">
                      {formatNumber(s.totalTourists)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-right tabular-nums">
                      {formatINR(s.avgDailySpend)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
