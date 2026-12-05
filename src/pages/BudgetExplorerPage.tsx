import React, { useState, useMemo } from 'react';
import {
  Wallet,
  Calculator,
  CheckCircle2,
  Sparkles,
  Star,
  ArrowUpRight,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  UNIQUE_DESTINATIONS,
  ALL_CATEGORIES,
  ALL_SEASONS,
  ALL_STATES,
  formatINR,
} from '../utils/dataUtils';
import {
  getDestinationPhotoUrl,
  getDestinationArtworkDataUri,
} from '../utils/destinationVisuals';

export const BudgetExplorerPage: React.FC = () => {
  const { navigateTo, addDestinationToTrip } = useApp();

  const [totalBudget, setTotalBudget] = useState<number>(25000);
  const [travellers, setTravellers] = useState<number>(2);
  const [days, setDays] = useState<number>(4);
  const [preferredCategory, setPreferredCategory] = useState<string>('All');
  const [preferredSeason, setPreferredSeason] = useState<string>('All');
  const [preferredState, setPreferredState] = useState<string>('All');
  const [touristType, setTouristType] = useState<'Domestic' | 'Foreign'>('Domestic');

  // Matching destinations calculation
  const matchingResults = useMemo(() => {
    const pax = Math.max(1, travellers);
    const dCount = Math.max(1, days);

    return UNIQUE_DESTINATIONS.map((dest) => {
      const dailyRate =
        touristType === 'Foreign'
          ? dest.foreignAvgDailySpend ?? dest.avgDailySpend ?? 0
          : dest.domesticAvgDailySpend ?? dest.avgDailySpend ?? 0;

      const entryRate =
        touristType === 'Foreign'
          ? dest.foreignEntryFee ?? dest.entryFee ?? 0
          : dest.domesticEntryFee ?? dest.entryFee ?? 0;

      const estimatedTripCost = dailyRate * dCount * pax + entryRate * pax;
      const budgetRemaining = totalBudget - estimatedTripCost;
      const budgetUtilizationPct =
        totalBudget > 0 ? Math.round((estimatedTripCost / totalBudget) * 100) : 0;

      return {
        dest,
        dailyRate,
        entryRate,
        estimatedTripCost,
        budgetRemaining,
        budgetUtilizationPct,
      };
    })
      .filter((item) => {
        if (item.estimatedTripCost > totalBudget || item.dailyRate === 0) return false;
        if (preferredCategory !== 'All' && item.dest.category !== preferredCategory) return false;
        if (preferredSeason !== 'All' && !item.dest.tourismSeasons.includes(preferredSeason)) {
          return false;
        }
        if (preferredState !== 'All' && item.dest.state !== preferredState) return false;
        return true;
      })
      .sort((a, b) => (b.dest.avgRating || 0) - (a.dest.avgRating || 0));
  }, [
    totalBudget,
    travellers,
    days,
    preferredCategory,
    preferredSeason,
    preferredState,
    touristType,
  ]);

  const maxDailyBudgetPerPerson = useMemo(() => {
    return Math.round(totalBudget / (Math.max(1, travellers) * Math.max(1, days)));
  }, [totalBudget, travellers, days]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="border-b border-[#101D2B]/10 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
            Empirical Affordability Engine
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#101D2B] mt-1">
            Travel Budget Explorer
          </h1>
          <p className="text-sm text-[#101D2B]/70 mt-1 max-w-2xl">
            Enter your total travel budget, group size, trip duration, and preferences to discover Indian destinations whose verified dataset spending fits comfortably within your budget.
          </p>
        </div>

        <div className="bg-[#101D2B] text-[#F8F7F3] px-5 py-3 rounded-2xl flex items-center gap-3">
          <Calculator className="w-5 h-5 text-[#D99B48]" />
          <div className="text-xs">
            <span className="text-[#F8F7F3]/65 block">Target Per-Person Daily Cap</span>
            <span className="font-mono text-base font-bold text-[#D99B48]">
              ≤ {formatINR(maxDailyBudgetPerPerson)} / person / day
            </span>
          </div>
        </div>
      </div>

      {/* Budget Input Controls & Formula Explanation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white border border-[#101D2B]/12 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {/* Total Budget */}
            <div className="sm:col-span-3">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#101D2B]/75">
                  Total Group Travel Budget (INR)
                </label>
                <span className="font-mono text-lg font-bold text-[#244C3B]">
                  {formatINR(totalBudget)}
                </span>
              </div>
              <input
                type="range"
                min={3000}
                max={200000}
                step={1000}
                value={totalBudget}
                onChange={(e) => setTotalBudget(Number(e.target.value))}
                className="w-full accent-[#244C3B] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#101D2B]/50 mt-1">
                <span>₹3,000</span>
                <span>₹25,000</span>
                <span>₹75,000</span>
                <span>₹2,00,000</span>
              </div>
            </div>

            {/* Number of Travellers */}
            <div>
              <label className="block text-xs font-semibold text-[#101D2B]/75 mb-1">
                Number of Travellers
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={travellers}
                onChange={(e) => setTravellers(Math.max(1, Number(e.target.value)))}
                className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3.5 py-2.5 font-mono text-sm font-bold"
              />
            </div>

            {/* Number of Days */}
            <div>
              <label className="block text-xs font-semibold text-[#101D2B]/75 mb-1">
                Number of Days
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={days}
                onChange={(e) => setDays(Math.max(1, Number(e.target.value)))}
                className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3.5 py-2.5 font-mono text-sm font-bold"
              />
            </div>

            {/* Tourist Type */}
            <div>
              <label className="block text-xs font-semibold text-[#101D2B]/75 mb-1">
                Rate Profile
              </label>
              <select
                value={touristType}
                onChange={(e) => setTouristType(e.target.value as 'Domestic' | 'Foreign')}
                className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2.5 text-xs font-semibold"
              >
                <option value="Domestic">Domestic Tourist</option>
                <option value="Foreign">Foreign Tourist</option>
              </select>
            </div>

            {/* Preferred Category */}
            <div>
              <label className="block text-xs font-semibold text-[#101D2B]/75 mb-1">
                Preferred Category
              </label>
              <select
                value={preferredCategory}
                onChange={(e) => setPreferredCategory(e.target.value)}
                className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2.5 text-xs font-semibold"
              >
                <option value="All">All Categories (9)</option>
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Preferred Tourism Season */}
            <div>
              <label className="block text-xs font-semibold text-[#101D2B]/75 mb-1">
                Preferred Tourism Season
              </label>
              <select
                value={preferredSeason}
                onChange={(e) => setPreferredSeason(e.target.value)}
                className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2.5 text-xs font-semibold"
              >
                <option value="All">Any Season</option>
                {ALL_SEASONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Preferred State */}
            <div>
              <label className="block text-xs font-semibold text-[#101D2B]/75 mb-1">
                Preferred State (Optional)
              </label>
              <select
                value={preferredState}
                onChange={(e) => setPreferredState(e.target.value)}
                className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2.5 text-xs font-semibold"
              >
                <option value="All">All 21 States</option>
                {ALL_STATES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Transparent Formula Explanation Box */}
        <div className="lg:col-span-4 bg-[#244C3B] text-[#F8F7F3] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#D99B48] text-xs font-semibold uppercase tracking-widest">
            <Wallet className="w-4 h-4" />
            <span>Transparent Estimation Formula</span>
          </div>
          <h3 className="font-serif-display text-2xl font-bold">
            How Your Budget Match Works
          </h3>
          <p className="text-xs text-[#F8F7F3]/80 leading-relaxed">
            Every destination in <code className="text-[#D99B48]">India_Tourism_Dataset.csv</code> records empirical <code className="text-[#D99B48]">Avg_Daily_Spend</code> and <code className="text-[#D99B48]">Entry_Fee</code> values for both Domestic and Foreign visitors.
          </p>
          <div className="p-3.5 rounded-xl bg-[#101D2B]/55 border border-[#F8F7F3]/15 font-mono text-xs space-y-1.5">
            <div className="text-[#D99B48] font-bold">Estimated Cost =</div>
            <div>(Avg_Daily_Spend × {days} Days × {travellers} Pax)</div>
            <div>+ (Entry_Fee × {travellers} Pax)</div>
          </div>
          <p className="text-[11px] text-[#F8F7F3]/70">
            Currently matching <strong className="text-[#D99B48]">{matchingResults.length}</strong> of {UNIQUE_DESTINATIONS.length} destinations where Estimated Cost ≤ {formatINR(totalBudget)}.
          </p>
        </div>
      </div>

      {/* Matching Destinations Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-3xl font-bold text-[#101D2B]">
            Matching Destinations ({matchingResults.length})
          </h2>
          <span className="text-xs text-[#101D2B]/65">
            Sorted by highest visitor rating within your budget
          </span>
        </div>

        {matchingResults.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matchingResults.map(
              ({
                dest,
                dailyRate,
                entryRate,
                estimatedTripCost,
                budgetRemaining,
                budgetUtilizationPct,
              }) => (
                <div
                  key={dest.id}
                  className="bg-white border border-[#101D2B]/12 rounded-2xl overflow-hidden flex flex-col justify-between hover:shadow-lg transition-all"
                >
                  <div>
                    <div
                      onClick={() => navigateTo('destination-detail', { destinationId: dest.id })}
                      className="h-44 relative bg-[#101D2B] cursor-pointer overflow-hidden group"
                    >
                      <img
                        src={getDestinationPhotoUrl(
                          dest.name,
                          dest.category,
                          dest.state,
                          0
                        )}
                        alt={dest.name}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            getDestinationArtworkDataUri(
                              dest.name,
                              dest.category,
                              dest.state,
                              0
                            );
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#101D2B]/85 via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded bg-[#244C3B] text-[#F8F7F3] text-xs font-mono font-bold">
                          {budgetUtilizationPct}% of Budget
                        </span>
                        {dest.hiddenGem && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#D99B48] text-[#101D2B] text-xs font-bold">
                            <Sparkles className="w-3 h-3" />
                            Hidden Gem
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-[#F8F7F3]">
                        <div>
                          <span className="text-[11px] uppercase tracking-wider text-[#D99B48] block">
                            {dest.category} · {dest.state}
                          </span>
                          <h3 className="font-serif-display text-xl font-bold">
                            {dest.name}
                          </h3>
                        </div>
                        {dest.avgRating && (
                          <span className="font-mono text-xs font-bold bg-[#101D2B]/80 px-2 py-0.5 rounded flex items-center gap-1">
                            <Star className="w-3 h-3 text-[#D99B48] fill-[#D99B48]" />
                            {dest.avgRating.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Transparent Budget Breakdown */}
                    <div className="p-4 space-y-2.5 text-xs">
                      <div className="flex justify-between text-[#101D2B]/70">
                        <span>Dataset Daily Spend ({touristType}):</span>
                        <span className="font-mono font-semibold text-[#101D2B]">
                          {formatINR(dailyRate)}/day
                        </span>
                      </div>
                      <div className="flex justify-between text-[#101D2B]/70">
                        <span>Dataset Entry Fee ({touristType}):</span>
                        <span className="font-mono font-semibold text-[#101D2B]">
                          {formatINR(entryRate)}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-[#101D2B]/10 flex justify-between font-bold text-sm text-[#244C3B]">
                        <span>Est. Cost ({travellers}p, {days}d):</span>
                        <span className="font-mono">{formatINR(estimatedTripCost)}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-[#101D2B]/65">
                        <span className="inline-flex items-center gap-1 text-[#244C3B] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Saves {formatINR(budgetRemaining)} under budget
                        </span>
                        <span>Season: {dest.bestSeason}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 pt-2 border-t border-[#101D2B]/10 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => addDestinationToTrip(dest.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#244C3B] hover:text-[#101D2B]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add to Trip
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('destination-detail', { destinationId: dest.id })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F8F7F3] hover:bg-[#101D2B] text-[#101D2B] hover:text-[#F8F7F3] text-xs font-semibold transition-colors"
                    >
                      Details
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        ) : (
          <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-12 text-center max-w-lg mx-auto space-y-3">
            <h3 className="font-serif-display text-2xl font-bold text-[#101D2B]">
              No destinations fit this exact budget &amp; duration
            </h3>
            <p className="text-xs text-[#101D2B]/70 leading-relaxed">
              Your current per-person daily cap is <strong>{formatINR(maxDailyBudgetPerPerson)}/day</strong>. Try increasing the total budget slightly, reducing the number of days, or setting Category to All.
            </p>
            <button
              type="button"
              onClick={() => {
                setTotalBudget(35000);
                setPreferredCategory('All');
                setPreferredSeason('All');
                setPreferredState('All');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#101D2B] text-[#F8F7F3] text-xs font-semibold"
            >
              Reset Budget to ₹35,000
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
