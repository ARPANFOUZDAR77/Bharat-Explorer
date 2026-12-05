import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Plus,
  Trash2,
  Save,
  Users,
  Wallet,
  Info,
  ArrowUpRight,
  FolderPlus,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  UNIQUE_DESTINATIONS,
  DESTINATION_BY_ID,
  formatINR,
} from '../utils/dataUtils';
import { SavedTripPlan, TripDestinationItem } from '../types/tourism';

export const TripPlannerPage: React.FC = () => {
  const {
    savedTrips,
    activeTripId,
    setActiveTripId,
    saveTripPlan,
    deleteTripPlan,
    navigateTo,
  } = useApp();

  const currentSavedTrip = useMemo(() => {
    return savedTrips.find((t) => t.id === activeTripId) || savedTrips[0] || null;
  }, [savedTrips, activeTripId]);

  const [draftTrip, setDraftTrip] = useState<SavedTripPlan>(() => {
    if (currentSavedTrip) return currentSavedTrip;
    return {
      id: `trip-${Date.now()}`,
      name: 'New Indian Discovery Circuit',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      startDate: '2025-11-10',
      endDate: '2025-11-16',
      travellers: 2,
      touristTypePreference: 'Domestic',
      destinations: [],
      customTransportCost: 6000,
      customAccommodationPerNight: 2800,
      customFoodPerDayPerPerson: 850,
      customAdditionalExpenses: 2500,
      useCustomOverrides: false,
      notes: '',
    };
  });

  // Sync draft when switching activeTripId
  React.useEffect(() => {
    if (currentSavedTrip && currentSavedTrip.id !== draftTrip.id) {
      setDraftTrip(currentSavedTrip);
    }
  }, [currentSavedTrip, draftTrip.id]);

  const [selectedDestToAdd, setSelectedDestToAdd] = useState<string>(
    UNIQUE_DESTINATIONS[0]?.id || ''
  );

  const handleCreateNewTrip = () => {
    const fresh: SavedTripPlan = {
      id: `trip-${Date.now()}`,
      name: `Bharat Expedition #${savedTrips.length + 1}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 6 * 86400000).toISOString().slice(0, 10),
      travellers: 2,
      touristTypePreference: 'Domestic',
      destinations: [],
      customTransportCost: 5000,
      customAccommodationPerNight: 2500,
      customFoodPerDayPerPerson: 800,
      customAdditionalExpenses: 2000,
      useCustomOverrides: false,
      notes: '',
    };
    setDraftTrip(fresh);
    saveTripPlan(fresh);
  };

  const handleAddDestination = () => {
    const dest = DESTINATION_BY_ID.get(selectedDestToAdd);
    if (!dest) return;
    if (draftTrip.destinations.some((d) => d.destinationId === dest.id)) return;

    const dailySpend =
      draftTrip.touristTypePreference === 'Foreign'
        ? dest.foreignAvgDailySpend ?? dest.avgDailySpend ?? 3500
        : dest.domesticAvgDailySpend ?? dest.avgDailySpend ?? 2200;

    const entryFee =
      draftTrip.touristTypePreference === 'Foreign'
        ? dest.foreignEntryFee ?? dest.entryFee ?? 0
        : dest.domesticEntryFee ?? dest.entryFee ?? 0;

    const newItem: TripDestinationItem = {
      destinationId: dest.id,
      destinationName: dest.name,
      state: dest.state,
      category: dest.category,
      days: Math.max(1, Math.round(dest.avgStayDays || 2)),
      datasetAvgDailySpend: Math.round(dailySpend),
      datasetEntryFee: Math.round(entryFee),
      notes: `Season: ${dest.bestSeason || 'All Year'} · Stay: ${dest.primaryStayFacility || 'Hotel'}`,
    };

    const updated = {
      ...draftTrip,
      destinations: [...draftTrip.destinations, newItem],
    };
    setDraftTrip(updated);
    saveTripPlan(updated);
  };

  const handleUpdateDestDays = (destId: string, days: number) => {
    const updated = {
      ...draftTrip,
      destinations: draftTrip.destinations.map((d) =>
        d.destinationId === destId ? { ...d, days: Math.max(1, days) } : d
      ),
    };
    setDraftTrip(updated);
  };

  const handleRemoveDest = (destId: string) => {
    const updated = {
      ...draftTrip,
      destinations: draftTrip.destinations.filter((d) => d.destinationId !== destId),
    };
    setDraftTrip(updated);
    saveTripPlan(updated);
  };

  // Financial Calculations: Dataset Baseline vs User Custom Estimates
  const calculations = useMemo(() => {
    const totalDays = Math.max(
      1,
      draftTrip.destinations.reduce((s, d) => s + d.days, 0)
    );
    const pax = Math.max(1, draftTrip.travellers);

    // 1. Dataset Baseline Cost (using each destination's actual Avg_Daily_Spend * days * travellers + Entry_Fee * travellers)
    const datasetDailyExpensesTotal = draftTrip.destinations.reduce(
      (s, d) => s + d.datasetAvgDailySpend * d.days * pax,
      0
    );
    const datasetEntryFeesTotal = draftTrip.destinations.reduce(
      (s, d) => s + d.datasetEntryFee * pax,
      0
    );
    const datasetTotalCost = datasetDailyExpensesTotal + datasetEntryFeesTotal;

    // 2. User-Entered Custom Breakdown Cost
    const customAccommodationTotal = draftTrip.customAccommodationPerNight * totalDays;
    const customFoodTotal = draftTrip.customFoodPerDayPerPerson * totalDays * pax;
    const customTotalCost =
      datasetEntryFeesTotal +
      draftTrip.customTransportCost +
      customAccommodationTotal +
      customFoodTotal +
      draftTrip.customAdditionalExpenses;

    const activeTotal = draftTrip.useCustomOverrides ? customTotalCost : datasetTotalCost;
    const costPerPerson = activeTotal / pax;
    const costPerDay = activeTotal / totalDays;

    return {
      totalDays,
      pax,
      datasetDailyExpensesTotal,
      datasetEntryFeesTotal,
      datasetTotalCost,
      customAccommodationTotal,
      customFoodTotal,
      customTotalCost,
      activeTotal,
      costPerPerson,
      costPerDay,
    };
  }, [draftTrip]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#101D2B]/10 pb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
            Multi-Destination Itinerary &amp; Cost Engine
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#101D2B] mt-1">
            Interactive Trip Planner
          </h1>
          <p className="text-sm text-[#101D2B]/70 mt-1 max-w-2xl">
            Build multi-stop itineraries across India. Clearly compare empirical dataset averages (<code className="font-mono">Avg_Daily_Spend</code> &amp; <code className="font-mono">Entry_Fee</code>) against your own custom transport, hotel, and dining estimates.
          </p>
        </div>

        {/* Saved Trips Switcher */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto max-w-full">
          <select
            value={draftTrip.id}
            onChange={(e) => setActiveTripId(e.target.value)}
            className="w-full sm:w-auto max-w-full min-w-0 bg-white border border-[#101D2B]/15 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#101D2B]"
          >
            {savedTrips.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.destinations.length} stops)
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleCreateNewTrip}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#244C3B] text-[#F8F7F3] text-xs font-semibold hover:bg-[#101D2B] transition-colors"
          >
            <FolderPlus className="w-4 h-4 text-[#D99B48]" />
            New Trip Plan
          </button>

          {savedTrips.length > 1 && (
            <button
              type="button"
              onClick={() => deleteTripPlan(draftTrip.id)}
              title="Delete current trip plan"
              className="p-2.5 rounded-xl bg-white border border-[#101D2B]/15 text-red-700 hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 Cols: Trip Parameters & Itinerary Builder */}
        <div className="lg:col-span-7 space-y-6">
          {/* Trip Metadata Card */}
          <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl font-bold text-[#101D2B]">
                1. Trip Configuration
              </h2>
              <button
                type="button"
                onClick={() => saveTripPlan(draftTrip)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#101D2B] text-[#F8F7F3] text-xs font-semibold hover:bg-[#D99B48] hover:text-[#101D2B] transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                Save Changes
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#101D2B]/70 mb-1">Trip Plan Name</label>
                <input
                  type="text"
                  value={draftTrip.name}
                  onChange={(e) => setDraftTrip({ ...draftTrip, name: e.target.value })}
                  className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#101D2B]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#101D2B]/70 mb-1">Start Date</label>
                <input
                  type="date"
                  value={draftTrip.startDate}
                  onChange={(e) => setDraftTrip({ ...draftTrip, startDate: e.target.value })}
                  className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#101D2B]/70 mb-1">End Date</label>
                <input
                  type="date"
                  value={draftTrip.endDate}
                  onChange={(e) => setDraftTrip({ ...draftTrip, endDate: e.target.value })}
                  className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#101D2B]/70 mb-1">
                  Number of Travellers
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={draftTrip.travellers}
                  onChange={(e) =>
                    setDraftTrip({ ...draftTrip, travellers: Math.max(1, Number(e.target.value)) })
                  }
                  className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#101D2B]/70 mb-1">
                  Dataset Rate Profile
                </label>
                <select
                  value={draftTrip.touristTypePreference}
                  onChange={(e) =>
                    setDraftTrip({
                      ...draftTrip,
                      touristTypePreference: e.target.value as 'Domestic' | 'Foreign',
                    })
                  }
                  className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2 font-semibold"
                >
                  <option value="Domestic">Domestic Tourist Rates</option>
                  <option value="Foreign">Foreign Tourist Rates</option>
                </select>
              </div>
            </div>
          </div>

          {/* Destination Stops Card */}
          <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="font-serif-display text-2xl font-bold text-[#101D2B]">
                2. Destination Circuit ({draftTrip.destinations.length} Stops · {calculations.totalDays} Days)
              </h2>
              <p className="text-xs text-[#101D2B]/65">
                Add any of the {UNIQUE_DESTINATIONS.length} verified destinations from the dataset and adjust stay duration per stop.
              </p>
            </div>

            {/* Add Destination Selector */}
            <div className="flex flex-col sm:flex-row gap-2.5 w-full max-w-full">
              <select
                value={selectedDestToAdd}
                onChange={(e) => setSelectedDestToAdd(e.target.value)}
                className="w-full max-w-full min-w-0 flex-1 bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2.5 text-xs font-medium"
              >
                {UNIQUE_DESTINATIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.state} · {d.category}) — Avg {formatINR(d.avgDailySpend)}/day
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddDestination}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#244C3B] text-[#F8F7F3] text-xs font-semibold hover:bg-[#101D2B] transition-colors shrink-0"
              >
                <Plus className="w-4 h-4 text-[#D99B48]" />
                Add Stop to Circuit
              </button>
            </div>

            {/* Itinerary Stops List */}
            {draftTrip.destinations.length > 0 ? (
              <div className="space-y-3">
                {draftTrip.destinations.map((item, idx) => (
                  <div
                    key={item.destinationId}
                    className="p-4 rounded-xl bg-[#F8F7F3] border border-[#101D2B]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-md bg-[#101D2B] text-[#D99B48] font-mono text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            navigateTo('destination-detail', { destinationId: item.destinationId })
                          }
                          className="font-serif-display text-xl font-bold text-[#101D2B] hover:text-[#244C3B] inline-flex items-center gap-1"
                        >
                          {item.destinationName}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs text-[#101D2B]/60">
                          ({item.state} · {item.category})
                        </span>
                      </div>
                      <p className="text-xs text-[#101D2B]/70 font-mono">
                        Dataset Avg Daily Spend: <strong>{formatINR(item.datasetAvgDailySpend)}</strong>/person · Dataset Entry Fee: <strong>{formatINR(item.datasetEntryFee)}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center">
                      <div className="text-xs">
                        <label className="text-[#101D2B]/60 mr-1.5">Days:</label>
                        <input
                          type="number"
                          min={1}
                          max={30}
                          value={item.days}
                          onChange={(e) =>
                            handleUpdateDestDays(item.destinationId, Number(e.target.value))
                          }
                          className="w-16 bg-white border border-[#101D2B]/15 rounded-lg px-2 py-1.5 font-mono text-center font-bold"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveDest(item.destinationId)}
                        className="p-2 rounded-lg text-red-700 hover:bg-red-100 transition-colors"
                        title="Remove destination"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center bg-[#F8F7F3] rounded-xl border border-dashed border-[#101D2B]/20 text-xs text-[#101D2B]/65">
                No destinations in this trip yet. Select a destination from the dropdown above to begin building your itinerary.
              </div>
            )}
          </div>

          {/* User Custom Expense Overrides */}
          <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif-display text-2xl font-bold text-[#101D2B]">
                  3. Custom Expense Overrides (User Estimates)
                </h2>
                <p className="text-xs text-[#101D2B]/65">
                  Optional: Enter your own transport, hotel, food, and miscellaneous estimates to compare with dataset averages.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer bg-[#F8F7F3] px-3 py-2 rounded-xl border border-[#101D2B]/15">
                <input
                  type="checkbox"
                  checked={draftTrip.useCustomOverrides}
                  onChange={(e) =>
                    setDraftTrip({ ...draftTrip, useCustomOverrides: e.target.checked })
                  }
                  className="accent-[#244C3B]"
                />
                <span>Use Custom Estimates as Primary</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-[#101D2B]/70 mb-1">
                  Total Intercity Transport Cost (₹ for group)
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={draftTrip.customTransportCost}
                  onChange={(e) =>
                    setDraftTrip({
                      ...draftTrip,
                      customTransportCost: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#101D2B]/70 mb-1">
                  Accommodation Cost per Night (₹ for group)
                </label>
                <input
                  type="number"
                  min={0}
                  step={250}
                  value={draftTrip.customAccommodationPerNight}
                  onChange={(e) =>
                    setDraftTrip({
                      ...draftTrip,
                      customAccommodationPerNight: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#101D2B]/70 mb-1">
                  Food &amp; Dining per Person / Day (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={draftTrip.customFoodPerDayPerPerson}
                  onChange={(e) =>
                    setDraftTrip({
                      ...draftTrip,
                      customFoodPerDayPerPerson: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#101D2B]/70 mb-1">
                  Additional / Buffer Expenses (₹ for group)
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={draftTrip.customAdditionalExpenses}
                  onChange={(e) =>
                    setDraftTrip({
                      ...draftTrip,
                      customAdditionalExpenses: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2 font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Transparent Financial Summary Card */}
        <div className="lg:col-span-5 space-y-6 sticky top-24">
          <div className="bg-[#101D2B] text-[#F8F7F3] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-[#F8F7F3]/15 pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#D99B48] block">
                  Automatic Trip Cost Ledger
                </span>
                <h3 className="font-serif-display text-2xl font-bold text-[#F8F7F3]">
                  {draftTrip.name}
                </h3>
              </div>
              <Wallet className="w-6 h-6 text-[#D99B48]" />
            </div>

            {/* Key Summary KPIs */}
            <div className="grid grid-cols-3 gap-3 text-center bg-[#F8F7F3]/5 p-4 rounded-2xl border border-[#F8F7F3]/10">
              <div>
                <span className="text-[11px] text-[#F8F7F3]/60 block">Total Duration</span>
                <span className="font-mono text-lg font-bold text-[#D99B48]">
                  {calculations.totalDays} Days
                </span>
              </div>
              <div>
                <span className="text-[11px] text-[#F8F7F3]/60 block">Travellers</span>
                <span className="font-mono text-lg font-bold text-[#F8F7F3]">
                  {calculations.pax} Pax
                </span>
              </div>
              <div>
                <span className="text-[11px] text-[#F8F7F3]/60 block">Stops</span>
                <span className="font-mono text-lg font-bold text-[#F8F7F3]">
                  {draftTrip.destinations.length}
                </span>
              </div>
            </div>

            {/* Comparison Section: Dataset Average vs User Estimate */}
            <div className="space-y-4 text-xs">
              {/* Block A: Dataset Empirical Calculation */}
              <div
                className={`p-4 rounded-2xl border transition-all ${
                  !draftTrip.useCustomOverrides
                    ? 'bg-[#244C3B] border-[#D99B48]'
                    : 'bg-[#F8F7F3]/5 border-[#F8F7F3]/15'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold uppercase tracking-wider text-[#D99B48] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    A. Dataset Empirical Benchmark
                  </span>
                  {!draftTrip.useCustomOverrides && (
                    <span className="px-2 py-0.5 rounded bg-[#D99B48] text-[#101D2B] font-bold text-[10px]">
                      ACTIVE
                    </span>
                  )}
                </div>
                <div className="space-y-1.5 text-[#F8F7F3]/85 font-mono">
                  <div className="flex justify-between">
                    <span>Dataset Daily Spend ({calculations.totalDays}d × {calculations.pax}p):</span>
                    <span>{formatINR(calculations.datasetDailyExpensesTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Dataset Entry Fees ({calculations.pax}p):</span>
                    <span>{formatINR(calculations.datasetEntryFeesTotal)}</span>
                  </div>
                  <div className="pt-2 border-t border-[#F8F7F3]/15 flex justify-between text-sm font-bold text-[#F8F7F3]">
                    <span>Dataset Estimated Total:</span>
                    <span className="text-[#D99B48]">{formatINR(calculations.datasetTotalCost)}</span>
                  </div>
                </div>
              </div>

              {/* Block B: User Custom Estimate Breakdown */}
              <div
                className={`p-4 rounded-2xl border transition-all ${
                  draftTrip.useCustomOverrides
                    ? 'bg-[#244C3B] border-[#D99B48]'
                    : 'bg-[#F8F7F3]/5 border-[#F8F7F3]/15'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold uppercase tracking-wider text-[#D99B48]">
                    B. User-Entered Custom Breakdown
                  </span>
                  {draftTrip.useCustomOverrides && (
                    <span className="px-2 py-0.5 rounded bg-[#D99B48] text-[#101D2B] font-bold text-[10px]">
                      ACTIVE
                    </span>
                  )}
                </div>
                <div className="space-y-1.5 text-[#F8F7F3]/85 font-mono">
                  <div className="flex justify-between">
                    <span>User Transport Estimate:</span>
                    <span>{formatINR(draftTrip.customTransportCost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>User Accommodation ({calculations.totalDays} nights):</span>
                    <span>{formatINR(calculations.customAccommodationTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>User Food ({calculations.totalDays}d × {calculations.pax}p):</span>
                    <span>{formatINR(calculations.customFoodTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Dataset Entry Fees ({calculations.pax}p):</span>
                    <span>{formatINR(calculations.datasetEntryFeesTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>User Additional Buffer:</span>
                    <span>{formatINR(draftTrip.customAdditionalExpenses)}</span>
                  </div>
                  <div className="pt-2 border-t border-[#F8F7F3]/15 flex justify-between text-sm font-bold text-[#F8F7F3]">
                    <span>Custom Estimated Total:</span>
                    <span className="text-[#D99B48]">{formatINR(calculations.customTotalCost)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Per-Person & Per-Day Breakdown */}
            <div className="pt-4 border-t border-[#F8F7F3]/15 grid grid-cols-2 gap-4">
              <div className="bg-[#F8F7F3]/10 p-3.5 rounded-xl">
                <span className="text-xs text-[#F8F7F3]/65 block">Cost Per Person</span>
                <span className="font-mono text-xl font-bold text-[#D99B48] tabular-nums">
                  {formatINR(calculations.costPerPerson)}
                </span>
              </div>
              <div className="bg-[#F8F7F3]/10 p-3.5 rounded-xl">
                <span className="text-xs text-[#F8F7F3]/65 block">Cost Per Day (Group)</span>
                <span className="font-mono text-xl font-bold text-[#F8F7F3] tabular-nums">
                  {formatINR(calculations.costPerDay)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => saveTripPlan(draftTrip)}
              className="w-full py-3.5 rounded-xl bg-[#D99B48] text-[#101D2B] text-xs font-bold uppercase tracking-wider hover:bg-[#F8F7F3] transition-colors flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              Save Trip Plan to LocalStorage
            </button>

            <div className="flex items-start gap-2 text-[11px] text-[#F8F7F3]/60 leading-relaxed">
              <Info className="w-4 h-4 text-[#D99B48] shrink-0 mt-0.5" />
              <span>
                All saved itineraries persist locally in your browser’s <code className="font-mono">localStorage</code> for offline access without requiring any user login.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
