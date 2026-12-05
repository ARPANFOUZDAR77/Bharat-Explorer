import React, { useState, useMemo } from 'react';
import {
  RotateCcw,
  Filter,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Line, Doughnut, Pie } from 'react-chartjs-2';
import {
  RAW_RECORDS,
  ALL_YEARS,
  MONTH_ORDER,
  ALL_STATES,
  ALL_CATEGORIES,
  ALL_SEASONS,
  formatCompactNumber,
} from '../utils/dataUtils';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const CHART_PALETTE = [
  '#101D2B',
  '#244C3B',
  '#D99B48',
  '#3A6B56',
  '#8C4E2B',
  '#1D5B75',
  '#6B4C38',
  '#4A6D63',
  '#614154',
];

export const AnalyticsDashboardPage: React.FC = () => {
  // All 8 Required Interactive Filters
  const [yearFilter, setYearFilter] = useState<string>('All');
  const [monthFilter, setMonthFilter] = useState<string>('All');
  const [stateFilter, setStateFilter] = useState<string>('All');
  const [districtFilter, setDistrictFilter] = useState<string>('All');
  const [destinationFilter, setDestinationFilter] = useState<string>('All');
  const [touristTypeFilter, setTouristTypeFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [seasonFilter, setSeasonFilter] = useState<string>('All');

  // Dynamic cascading filter options
  const availableDistricts = useMemo(() => {
    const recs = stateFilter === 'All' ? RAW_RECORDS : RAW_RECORDS.filter((r) => r.state === stateFilter);
    return Array.from(new Set(recs.map((r) => r.district))).sort();
  }, [stateFilter]);

  const availableDestinations = useMemo(() => {
    let recs = RAW_RECORDS;
    if (stateFilter !== 'All') recs = recs.filter((r) => r.state === stateFilter);
    if (districtFilter !== 'All') recs = recs.filter((r) => r.district === districtFilter);
    return Array.from(new Set(recs.map((r) => r.destination))).sort();
  }, [stateFilter, districtFilter]);

  // Filtered Raw Records
  const filteredRecords = useMemo(() => {
    return RAW_RECORDS.filter((r) => {
      if (yearFilter !== 'All' && r.year !== Number(yearFilter)) return false;
      if (monthFilter !== 'All' && r.month !== monthFilter) return false;
      if (stateFilter !== 'All' && r.state !== stateFilter) return false;
      if (districtFilter !== 'All' && r.district !== districtFilter) return false;
      if (destinationFilter !== 'All' && r.destination !== destinationFilter) return false;
      if (touristTypeFilter !== 'All' && r.touristType !== touristTypeFilter) return false;
      if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;
      if (seasonFilter !== 'All' && r.tourismSeason !== seasonFilter) return false;
      return true;
    });
  }, [
    yearFilter,
    monthFilter,
    stateFilter,
    districtFilter,
    destinationFilter,
    touristTypeFilter,
    categoryFilter,
    seasonFilter,
  ]);

  // Summary KPIs for Filtered Dataset (strictly separating record count from unique destinations)
  const kpis = useMemo(() => {
    const uniqueDests = new Set<string>();
    const uniqueStates = new Set<string>();
    const uniqueDistricts = new Set<string>();
    const uniqueCategories = new Set<string>();
    const hiddenGemDests = new Set<string>();

    let totalTourists = 0;
    let domesticTourists = 0;
    let foreignTourists = 0;

    for (const r of filteredRecords) {
      uniqueDests.add(r.destination);
      uniqueStates.add(r.state);
      uniqueDistricts.add(r.district);
      uniqueCategories.add(r.category);
      if (r.hiddenGem) hiddenGemDests.add(r.destination);

      const tc = r.touristCount ?? 0;
      totalTourists += tc;
      if (r.touristType === 'Domestic') domesticTourists += tc;
      if (r.touristType === 'Foreign') foreignTourists += tc;
    }

    return {
      totalRecords: filteredRecords.length,
      uniqueDestinations: uniqueDests.size,
      uniqueStates: uniqueStates.size,
      uniqueDistricts: uniqueDistricts.size,
      totalCategories: uniqueCategories.size,
      hiddenGemsCount: hiddenGemDests.size,
      totalTourists,
      domesticTourists,
      foreignTourists,
    };
  }, [filteredRecords]);

  // Compute all 12 Chart Datasets dynamically from filteredRecords
  const chartDatasets = useMemo(() => {
    // 1. Tourist count by state (Top 12 states)
    const stateTourists = new Map<string, number>();
    // 2. Tourist count by destination (Top 10 unique destinations)
    const destTourists = new Map<string, number>();
    // 3. Domestic vs foreign tourist distribution
    let domCount = 0;
    let forCount = 0;
    // 4. Tourism trends by year
    const yearTourists = new Map<number, { dom: number; for: number }>();
    // 5. Tourism trends by month
    const monthTourists = new Map<string, number>();
    // 6. Destination category distribution (unique destinations per category)
    const catUniqueDests = new Map<string, Set<string>>();
    // 7. Hidden gems by state (unique hidden gems per state)
    const hiddenByState = new Map<string, Set<string>>();
    // 8. Average visitor ratings (weighted by tourist count per category)
    const ratingByCat = new Map<string, { wSum: number; wTotal: number }>();
    // 9. Average daily spending by category (weighted by tourist count)
    const spendByCat = new Map<string, { wSum: number; wTotal: number }>();
    // 10. Seasonal tourism distribution (total tourists by season)
    const seasonTourists = new Map<string, number>();
    // 11. Transport mode distribution (total tourists by transport mode)
    const transportTourists = new Map<string, number>();
    // 12. Accommodation availability distribution (total tourists by stay facility)
    const stayTourists = new Map<string, number>();

    for (const r of filteredRecords) {
      const tc = r.touristCount ?? 0;
      stateTourists.set(r.state, (stateTourists.get(r.state) || 0) + tc);
      destTourists.set(r.destination, (destTourists.get(r.destination) || 0) + tc);

      if (r.touristType === 'Domestic') domCount += tc;
      if (r.touristType === 'Foreign') forCount += tc;

      const yEntry = yearTourists.get(r.year) || { dom: 0, for: 0 };
      if (r.touristType === 'Domestic') yEntry.dom += tc;
      else yEntry.for += tc;
      yearTourists.set(r.year, yEntry);

      monthTourists.set(r.month, (monthTourists.get(r.month) || 0) + tc);

      if (!catUniqueDests.has(r.category)) catUniqueDests.set(r.category, new Set());
      catUniqueDests.get(r.category)!.add(r.destination);

      if (r.hiddenGem) {
        if (!hiddenByState.has(r.state)) hiddenByState.set(r.state, new Set());
        hiddenByState.get(r.state)!.add(r.destination);
      }

      if (r.visitorRating !== null) {
        const w = tc > 0 ? tc : 1;
        const cur = ratingByCat.get(r.category) || { wSum: 0, wTotal: 0 };
        cur.wSum += r.visitorRating * w;
        cur.wTotal += w;
        ratingByCat.set(r.category, cur);
      }

      if (r.avgDailySpend !== null) {
        const w = tc > 0 ? tc : 1;
        const cur = spendByCat.get(r.category) || { wSum: 0, wTotal: 0 };
        cur.wSum += r.avgDailySpend * w;
        cur.wTotal += w;
        spendByCat.set(r.category, cur);
      }

      if (r.tourismSeason) {
        seasonTourists.set(r.tourismSeason, (seasonTourists.get(r.tourismSeason) || 0) + tc);
      }
      if (r.transportMode) {
        transportTourists.set(r.transportMode, (transportTourists.get(r.transportMode) || 0) + tc);
      }
      if (r.stayFacility) {
        stayTourists.set(r.stayFacility, (stayTourists.get(r.stayFacility) || 0) + tc);
      }
    }

    const sortedStates = Array.from(stateTourists.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12);

    const sortedDests = Array.from(destTourists.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    const sortedYears = Array.from(yearTourists.keys()).sort((a, b) => a - b);

    const sortedCategories = Array.from(catUniqueDests.entries()).sort(
      (a, b) => b[1].size - a[1].size
    );

    const sortedHiddenStates = Array.from(hiddenByState.entries())
      .map(([st, set]) => [st, set.size] as [string, number])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    const catNames = ALL_CATEGORIES.filter((c) => ratingByCat.has(c) || spendByCat.has(c));

    return {
      // Chart 1
      byState: {
        labels: sortedStates.map((e) => e[0]),
        datasets: [
          {
            label: 'Recorded Tourist Visits',
            data: sortedStates.map((e) => e[1]),
            backgroundColor: '#244C3B',
            borderRadius: 5,
          },
        ],
      },
      // Chart 2
      byDest: {
        labels: sortedDests.map((e) => e[0]),
        datasets: [
          {
            label: 'Recorded Tourist Visits',
            data: sortedDests.map((e) => e[1]),
            backgroundColor: '#101D2B',
            borderRadius: 5,
          },
        ],
      },
      // Chart 3
      domVsFor: {
        labels: ['Domestic Tourists', 'Foreign Tourists'],
        datasets: [
          {
            data: [domCount, forCount],
            backgroundColor: ['#244C3B', '#D99B48'],
            borderWidth: 0,
          },
        ],
      },
      // Chart 4
      byYear: {
        labels: sortedYears.map(String),
        datasets: [
          {
            label: 'Domestic Visits',
            data: sortedYears.map((y) => yearTourists.get(y)?.dom || 0),
            borderColor: '#244C3B',
            backgroundColor: 'rgba(36, 76, 59, 0.15)',
            fill: true,
            tension: 0.3,
          },
          {
            label: 'Foreign Visits',
            data: sortedYears.map((y) => yearTourists.get(y)?.for || 0),
            borderColor: '#D99B48',
            backgroundColor: 'rgba(217, 155, 72, 0.2)',
            fill: true,
            tension: 0.3,
          },
        ],
      },
      // Chart 5
      byMonth: {
        labels: MONTH_ORDER.map((m) => m.slice(0, 3)),
        datasets: [
          {
            label: 'Monthly Recorded Visits',
            data: MONTH_ORDER.map((m) => monthTourists.get(m) || 0),
            borderColor: '#101D2B',
            backgroundColor: 'rgba(16, 29, 43, 0.12)',
            fill: true,
            tension: 0.35,
          },
        ],
      },
      // Chart 6
      byCategory: {
        labels: sortedCategories.map((e) => e[0]),
        datasets: [
          {
            label: 'Unique Destinations',
            data: sortedCategories.map((e) => e[1].size),
            backgroundColor: CHART_PALETTE,
            borderWidth: 1,
          },
        ],
      },
      // Chart 7
      hiddenByState: {
        labels: sortedHiddenStates.map((e) => e[0]),
        datasets: [
          {
            label: 'Unique Hidden Gems',
            data: sortedHiddenStates.map((e) => e[1]),
            backgroundColor: '#D99B48',
            borderRadius: 5,
          },
        ],
      },
      // Chart 8
      avgRatings: {
        labels: catNames,
        datasets: [
          {
            label: 'Weighted Avg Rating (out of 5)',
            data: catNames.map((c) => {
              const r = ratingByCat.get(c);
              return r && r.wTotal > 0 ? Number((r.wSum / r.wTotal).toFixed(2)) : 0;
            }),
            backgroundColor: '#244C3B',
            borderRadius: 5,
          },
        ],
      },
      // Chart 9
      avgSpending: {
        labels: catNames,
        datasets: [
          {
            label: 'Weighted Avg Daily Spend (₹)',
            data: catNames.map((c) => {
              const s = spendByCat.get(c);
              return s && s.wTotal > 0 ? Math.round(s.wSum / s.wTotal) : 0;
            }),
            backgroundColor: '#101D2B',
            borderRadius: 5,
          },
        ],
      },
      // Chart 10
      bySeason: {
        labels: Array.from(seasonTourists.keys()),
        datasets: [
          {
            data: Array.from(seasonTourists.values()),
            backgroundColor: ['#101D2B', '#244C3B', '#D99B48', '#3A6B56'],
            borderWidth: 0,
          },
        ],
      },
      // Chart 11
      byTransport: {
        labels: Array.from(transportTourists.keys()),
        datasets: [
          {
            label: 'Visits by Transport Mode',
            data: Array.from(transportTourists.values()),
            backgroundColor: ['#244C3B', '#D99B48', '#101D2B', '#1D5B75'],
            borderRadius: 5,
          },
        ],
      },
      // Chart 12
      byStay: {
        labels: Array.from(stayTourists.keys()),
        datasets: [
          {
            label: 'Visits by Accommodation Facility',
            data: Array.from(stayTourists.values()),
            backgroundColor: ['#101D2B', '#244C3B', '#D99B48', '#8C4E2B', '#3A6B56'],
            borderRadius: 5,
          },
        ],
      },
    };
  }, [filteredRecords]);

  const handleResetAll = () => {
    setYearFilter('All');
    setMonthFilter('All');
    setStateFilter('All');
    setDistrictFilter('All');
    setDestinationFilter('All');
    setTouristTypeFilter('All');
    setCategoryFilter('All');
    setSeasonFilter('All');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-[#101D2B]/10 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
            12 Interactive Chart.js Visualizations · Weighted Dataset Aggregation
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#101D2B] mt-1">
            Tourism Analytics Dashboard
          </h1>
          <p className="text-sm text-[#101D2B]/70 mt-1 max-w-2xl">
            Slice and analyze India’s tourism dataset across 8 interactive dimensions. All 12 charts and 7 KPI cards update instantaneously.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#101D2B]/15 text-xs font-semibold text-[#101D2B] hover:bg-[#E9E9E5] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All 8 Filters
          </button>
        </div>
      </div>

      {/* 8 Interactive Filters Panel */}
      <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#244C3B]">
          <Filter className="w-3.5 h-3.5" />
          <span>Interactive Analytics Filters (Updates All 12 Charts &amp; Summary Cards)</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 text-xs">
          {/* 1. Year */}
          <div>
            <label className="block font-semibold text-[#101D2B]/65 mb-1">1. Year</label>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2 py-2"
            >
              <option value="All">All Years</option>
              {ALL_YEARS.map((y) => (
                <option key={y} value={String(y)}>{y}</option>
              ))}
            </select>
          </div>

          {/* 2. Month */}
          <div>
            <label className="block font-semibold text-[#101D2B]/65 mb-1">2. Month</label>
            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2 py-2"
            >
              <option value="All">All Months</option>
              {MONTH_ORDER.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* 3. State */}
          <div>
            <label className="block font-semibold text-[#101D2B]/65 mb-1">3. State</label>
            <select
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value);
                setDistrictFilter('All');
                setDestinationFilter('All');
              }}
              className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2 py-2"
            >
              <option value="All">All States (21)</option>
              {ALL_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* 4. District */}
          <div>
            <label className="block font-semibold text-[#101D2B]/65 mb-1">4. District</label>
            <select
              value={districtFilter}
              onChange={(e) => {
                setDistrictFilter(e.target.value);
                setDestinationFilter('All');
              }}
              className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2 py-2"
            >
              <option value="All">All Districts ({availableDistricts.length})</option>
              {availableDistricts.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* 5. Destination */}
          <div>
            <label className="block font-semibold text-[#101D2B]/65 mb-1">5. Destination</label>
            <select
              value={destinationFilter}
              onChange={(e) => setDestinationFilter(e.target.value)}
              className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2 py-2"
            >
              <option value="All">All Destinations ({availableDestinations.length})</option>
              {availableDestinations.map((dest) => (
                <option key={dest} value={dest}>{dest}</option>
              ))}
            </select>
          </div>

          {/* 6. Tourist Type */}
          <div>
            <label className="block font-semibold text-[#101D2B]/65 mb-1">6. Tourist Type</label>
            <select
              value={touristTypeFilter}
              onChange={(e) => setTouristTypeFilter(e.target.value)}
              className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2 py-2"
            >
              <option value="All">All Types</option>
              <option value="Domestic">Domestic</option>
              <option value="Foreign">Foreign</option>
            </select>
          </div>

          {/* 7. Category */}
          <div>
            <label className="block font-semibold text-[#101D2B]/65 mb-1">7. Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2 py-2"
            >
              <option value="All">All Categories (9)</option>
              {ALL_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* 8. Tourism Season */}
          <div>
            <label className="block font-semibold text-[#101D2B]/65 mb-1">8. Season</label>
            <select
              value={seasonFilter}
              onChange={(e) => setSeasonFilter(e.target.value)}
              className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2 py-2"
            >
              <option value="All">All Seasons</option>
              {ALL_SEASONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 7 Required Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="bg-white border border-[#101D2B]/12 rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#101D2B]/55 block">
            1. Dataset Records
          </span>
          <span className="font-mono text-2xl font-bold text-[#101D2B] tabular-nums mt-1 block">
            {kpis.totalRecords.toLocaleString()}
          </span>
        </div>

        <div className="bg-white border border-[#101D2B]/12 rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#101D2B]/55 block">
            2. Unique Dests
          </span>
          <span className="font-mono text-2xl font-bold text-[#244C3B] tabular-nums mt-1 block">
            {kpis.uniqueDestinations}
          </span>
        </div>

        <div className="bg-white border border-[#101D2B]/12 rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#101D2B]/55 block">
            3. Unique States
          </span>
          <span className="font-mono text-2xl font-bold text-[#101D2B] tabular-nums mt-1 block">
            {kpis.uniqueStates}
          </span>
        </div>

        <div className="bg-white border border-[#101D2B]/12 rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#101D2B]/55 block">
            4. Unique Districts
          </span>
          <span className="font-mono text-2xl font-bold text-[#101D2B] tabular-nums mt-1 block">
            {kpis.uniqueDistricts}
          </span>
        </div>

        <div className="bg-white border border-[#101D2B]/12 rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#101D2B]/55 block">
            5. Categories
          </span>
          <span className="font-mono text-2xl font-bold text-[#101D2B] tabular-nums mt-1 block">
            {kpis.totalCategories}
          </span>
        </div>

        <div className="bg-white border border-[#101D2B]/12 rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#101D2B]/55 block">
            6. Hidden Gems
          </span>
          <span className="font-mono text-2xl font-bold text-[#D99B48] tabular-nums mt-1 block">
            {kpis.hiddenGemsCount}
          </span>
        </div>

        <div className="bg-[#101D2B] text-[#F8F7F3] rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D99B48] block">
            7. Recorded Visits
          </span>
          <span className="font-mono text-2xl font-bold text-[#F8F7F3] tabular-nums mt-1 block">
            {formatCompactNumber(kpis.totalTourists)}
          </span>
        </div>
      </div>

      {/* 12 Interactive Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Tourist count by state */}
        <div className="lg:col-span-6 bg-white border border-[#101D2B]/12 rounded-2xl p-5">
          <div className="mb-3">
            <span className="text-[11px] font-mono uppercase text-[#244C3B]">Chart 01</span>
            <h3 className="text-base font-bold text-[#101D2B]">
              Recorded Tourist Visits by State (Top States)
            </h3>
          </div>
          <div className="h-64">
            <Bar
              data={chartDatasets.byState}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>

        {/* Chart 2: Tourist count by destination */}
        <div className="lg:col-span-6 bg-white border border-[#101D2B]/12 rounded-2xl p-5">
          <div className="mb-3">
            <span className="text-[11px] font-mono uppercase text-[#244C3B]">Chart 02</span>
            <h3 className="text-base font-bold text-[#101D2B]">
              Recorded Tourist Visits by Unique Destination (Top 10)
            </h3>
          </div>
          <div className="h-64">
            <Bar
              data={chartDatasets.byDest}
              options={{
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>

        {/* Chart 3: Domestic vs Foreign distribution */}
        <div className="lg:col-span-4 bg-white border border-[#101D2B]/12 rounded-2xl p-5">
          <div className="mb-3">
            <span className="text-[11px] font-mono uppercase text-[#244C3B]">Chart 03</span>
            <h3 className="text-base font-bold text-[#101D2B]">
              Domestic vs Foreign Tourist Distribution
            </h3>
          </div>
          <div className="h-60">
            <Doughnut
              data={chartDatasets.domVsFor}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } },
              }}
            />
          </div>
        </div>

        {/* Chart 4: Tourism trends by year */}
        <div className="lg:col-span-8 bg-white border border-[#101D2B]/12 rounded-2xl p-5">
          <div className="mb-3">
            <span className="text-[11px] font-mono uppercase text-[#244C3B]">Chart 04</span>
            <h3 className="text-base font-bold text-[#101D2B]">
              Multi-Year Tourism Arrivals Trend (2015–2025)
            </h3>
          </div>
          <div className="h-60">
            <Line
              data={chartDatasets.byYear}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } },
              }}
            />
          </div>
        </div>

        {/* Chart 5: Tourism trends by month */}
        <div className="lg:col-span-7 bg-white border border-[#101D2B]/12 rounded-2xl p-5">
          <div className="mb-3">
            <span className="text-[11px] font-mono uppercase text-[#244C3B]">Chart 05</span>
            <h3 className="text-base font-bold text-[#101D2B]">
              Monthly Tourism Seasonality Curve (Jan–Dec)
            </h3>
          </div>
          <div className="h-60">
            <Line
              data={chartDatasets.byMonth}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>

        {/* Chart 6: Destination category distribution */}
        <div className="lg:col-span-5 bg-white border border-[#101D2B]/12 rounded-2xl p-5">
          <div className="mb-3">
            <span className="text-[11px] font-mono uppercase text-[#244C3B]">Chart 06</span>
            <h3 className="text-base font-bold text-[#101D2B]">
              Unique Destinations by Category
            </h3>
          </div>
          <div className="h-60">
            <Pie
              data={chartDatasets.byCategory}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'right' } },
              }}
            />
          </div>
        </div>

        {/* Chart 7: Hidden gems by state */}
        <div className="lg:col-span-6 bg-white border border-[#101D2B]/12 rounded-2xl p-5">
          <div className="mb-3">
            <span className="text-[11px] font-mono uppercase text-[#244C3B]">Chart 07</span>
            <h3 className="text-base font-bold text-[#101D2B]">
              Unique Hidden Gems Count by State
            </h3>
          </div>
          <div className="h-60">
            <Bar
              data={chartDatasets.hiddenByState}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>

        {/* Chart 8: Average visitor ratings */}
        <div className="lg:col-span-6 bg-white border border-[#101D2B]/12 rounded-2xl p-5">
          <div className="mb-3">
            <span className="text-[11px] font-mono uppercase text-[#244C3B]">Chart 08</span>
            <h3 className="text-base font-bold text-[#101D2B]">
              Weighted Average Visitor Rating by Category
            </h3>
          </div>
          <div className="h-60">
            <Bar
              data={chartDatasets.avgRatings}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { min: 3.5, max: 5.0 } },
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>

        {/* Chart 9: Average daily spending by category */}
        <div className="lg:col-span-6 bg-white border border-[#101D2B]/12 rounded-2xl p-5">
          <div className="mb-3">
            <span className="text-[11px] font-mono uppercase text-[#244C3B]">Chart 09</span>
            <h3 className="text-base font-bold text-[#101D2B]">
              Weighted Average Daily Spending by Category (INR)
            </h3>
          </div>
          <div className="h-60">
            <Bar
              data={chartDatasets.avgSpending}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>

        {/* Chart 10: Seasonal tourism distribution */}
        <div className="lg:col-span-6 bg-white border border-[#101D2B]/12 rounded-2xl p-5">
          <div className="mb-3">
            <span className="text-[11px] font-mono uppercase text-[#244C3B]">Chart 10</span>
            <h3 className="text-base font-bold text-[#101D2B]">
              Seasonal Tourism Visits Distribution
            </h3>
          </div>
          <div className="h-60">
            <Doughnut
              data={chartDatasets.bySeason}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'right' } },
              }}
            />
          </div>
        </div>

        {/* Chart 11: Transport mode distribution */}
        <div className="lg:col-span-6 bg-white border border-[#101D2B]/12 rounded-2xl p-5">
          <div className="mb-3">
            <span className="text-[11px] font-mono uppercase text-[#244C3B]">Chart 11</span>
            <h3 className="text-base font-bold text-[#101D2B]">
              Tourist Visits by Transport Mode
            </h3>
          </div>
          <div className="h-60">
            <Bar
              data={chartDatasets.byTransport}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>

        {/* Chart 12: Accommodation availability distribution */}
        <div className="lg:col-span-6 bg-white border border-[#101D2B]/12 rounded-2xl p-5">
          <div className="mb-3">
            <span className="text-[11px] font-mono uppercase text-[#244C3B]">Chart 12</span>
            <h3 className="text-base font-bold text-[#101D2B]">
              Tourist Visits by Stay Facility / Accommodation
            </h3>
          </div>
          <div className="h-60">
            <Bar
              data={chartDatasets.byStay}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
