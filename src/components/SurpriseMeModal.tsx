import React, { useState, useMemo } from 'react';
import { X, Shuffle, Sparkles, Star, ArrowUpRight, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  UNIQUE_DESTINATIONS,
  ALL_STATES,
  ALL_CATEGORIES,
  ALL_SEASONS,
  formatINR,
  formatNumber,
} from '../utils/dataUtils';
import {
  getDestinationPhotoUrl,
  getDestinationArtworkDataUri,
} from '../utils/destinationVisuals';

export const SurpriseMeModal: React.FC = () => {
  const {
    isSurpriseModalOpen,
    setSurpriseModalOpen,
    navigateTo,
    addDestinationToTrip,
  } = useApp();

  const [stateFilter, setStateFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [seasonFilter, setSeasonFilter] = useState<string>('All');
  const [hiddenGemFilter, setHiddenGemFilter] = useState<string>('All');
  const [randomSeed, setRandomSeed] = useState<number>(() => Math.floor(Math.random() * 1000));

  const pool = useMemo(() => {
    return UNIQUE_DESTINATIONS.filter((d) => {
      if (stateFilter !== 'All' && d.state !== stateFilter) return false;
      if (categoryFilter !== 'All' && d.category !== categoryFilter) return false;
      if (seasonFilter !== 'All' && !d.tourismSeasons.includes(seasonFilter)) return false;
      if (hiddenGemFilter === 'Yes' && !d.hiddenGem) return false;
      if (hiddenGemFilter === 'No' && d.hiddenGem) return false;
      return true;
    });
  }, [stateFilter, categoryFilter, seasonFilter, hiddenGemFilter]);

  if (!isSurpriseModalOpen) return null;

  const picked = pool.length > 0 ? pool[randomSeed % pool.length] : null;

  const handleRollAgain = () => {
    if (pool.length <= 1) {
      setRandomSeed((s) => s + 1);
      return;
    }
    let next = Math.floor(Math.random() * pool.length);
    if (next === randomSeed % pool.length) {
      next = (next + 1) % pool.length;
    }
    setRandomSeed(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101D2B]/75 backdrop-blur-sm p-4">
      <div className="bg-[#F8F7F3] text-[#101D2B] border border-[#101D2B]/15 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-[#101D2B] text-[#F8F7F3] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Shuffle className="w-5 h-5 text-[#D99B48]" />
            <div>
              <h3 className="font-serif-display text-xl font-bold">
                Random Destination Explorer — &ldquo;Surprise Me!&rdquo;
              </h3>
              <p className="text-xs text-[#F8F7F3]/70">
                Filter your preferences and discover an unexpected Indian destination from the dataset
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSurpriseModalOpen(false)}
            className="p-1.5 rounded-lg text-[#F8F7F3]/70 hover:text-[#F8F7F3] hover:bg-[#F8F7F3]/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters */}
        <div className="p-5 bg-[#E9E9E5]/60 border-b border-[#101D2B]/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-[#101D2B]/70 mb-1">State</label>
            <select
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value);
                setRandomSeed(Math.floor(Math.random() * 500));
              }}
              className="w-full bg-white border border-[#101D2B]/15 rounded-lg px-2.5 py-2 text-[#101D2B]"
            >
              <option value="All">All States (21)</option>
              {ALL_STATES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#101D2B]/70 mb-1">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setRandomSeed(Math.floor(Math.random() * 500));
              }}
              className="w-full bg-white border border-[#101D2B]/15 rounded-lg px-2.5 py-2 text-[#101D2B]"
            >
              <option value="All">All Categories (9)</option>
              {ALL_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#101D2B]/70 mb-1">Tourism Season</label>
            <select
              value={seasonFilter}
              onChange={(e) => {
                setSeasonFilter(e.target.value);
                setRandomSeed(Math.floor(Math.random() * 500));
              }}
              className="w-full bg-white border border-[#101D2B]/15 rounded-lg px-2.5 py-2 text-[#101D2B]"
            >
              <option value="All">Any Season</option>
              {ALL_SEASONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#101D2B]/70 mb-1">Hidden Gem</label>
            <select
              value={hiddenGemFilter}
              onChange={(e) => {
                setHiddenGemFilter(e.target.value);
                setRandomSeed(Math.floor(Math.random() * 500));
              }}
              className="w-full bg-white border border-[#101D2B]/15 rounded-lg px-2.5 py-2 text-[#101D2B]"
            >
              <option value="All">All Destinations</option>
              <option value="Yes">Hidden Gems Only</option>
              <option value="No">Major Landmarks Only</option>
            </select>
          </div>
        </div>

        {/* Result Card */}
        <div className="p-6">
          {picked ? (
            <div className="flex flex-col sm:flex-row gap-5 bg-white border border-[#101D2B]/12 rounded-xl overflow-hidden shadow-sm">
              <div className="sm:w-56 h-48 sm:h-auto relative bg-[#101D2B] shrink-0">
                <img
                  src={getDestinationPhotoUrl(picked.name, picked.category, picked.state, 0)}
                  alt={picked.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = getDestinationArtworkDataUri(
                      picked.name,
                      picked.category,
                      picked.state,
                      1
                    );
                  }}
                  className="w-full h-full object-cover"
                />
                {picked.hiddenGem && (
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#244C3B] text-[#F8F7F3] text-xs font-medium">
                    <Sparkles className="w-3 h-3 text-[#D99B48]" />
                    Hidden Gem
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#244C3B]">
                      {picked.category} · {picked.state}
                    </span>
                    {picked.avgRating !== null && (
                      <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold bg-[#F8F7F3] px-2 py-0.5 rounded border border-[#101D2B]/10">
                        <Star className="w-3.5 h-3.5 text-[#D99B48] fill-[#D99B48]" />
                        {picked.avgRating.toFixed(2)}
                      </span>
                    )}
                  </div>
                  <h4 className="font-serif-display text-2xl font-bold text-[#101D2B] mt-1">
                    {picked.name}
                  </h4>
                  <p className="text-xs text-[#101D2B]/65 mt-0.5">
                    District: {picked.district} · Best Season: {picked.bestSeason || 'All Year'}
                  </p>

                  <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-[#101D2B]/10 text-xs">
                    <div>
                      <span className="text-[#101D2B]/55 block">Avg Daily Spend</span>
                      <span className="font-mono font-semibold text-[#101D2B]">
                        {formatINR(picked.avgDailySpend)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#101D2B]/55 block">Avg Stay</span>
                      <span className="font-mono font-semibold text-[#101D2B]">
                        {picked.avgStayDays ? `${picked.avgStayDays} days` : 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#101D2B]/55 block">Recorded Visits</span>
                      <span className="font-mono font-semibold text-[#101D2B]">
                        {formatNumber(picked.totalTourists)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 mt-5 pt-3 border-t border-[#101D2B]/10">
                  <button
                    type="button"
                    onClick={() => addDestinationToTrip(picked.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#244C3B] hover:text-[#101D2B]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add to Trip Planner
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSurpriseModalOpen(false);
                      navigateTo('destination-detail', { destinationId: picked.id });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#101D2B] text-[#F8F7F3] hover:bg-[#D99B48] hover:text-[#101D2B] transition-colors"
                  >
                    Explore {picked.name}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 bg-white rounded-xl border border-[#101D2B]/10">
              <p className="text-sm font-medium text-[#101D2B]">
                No destinations match this exact filter combination.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStateFilter('All');
                  setCategoryFilter('All');
                  setSeasonFilter('All');
                  setHiddenGemFilter('All');
                }}
                className="mt-3 px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#101D2B] text-[#F8F7F3]"
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Footer Roll Again bar */}
          <div className="mt-5 flex items-center justify-between">
            <span className="text-xs text-[#101D2B]/60 font-mono">
              Matching pool: {pool.length} of {UNIQUE_DESTINATIONS.length} destinations
            </span>
            <button
              type="button"
              onClick={handleRollAgain}
              disabled={pool.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#D99B48] text-[#101D2B] hover:bg-[#101D2B] hover:text-[#F8F7F3] transition-colors disabled:opacity-40"
            >
              <Shuffle className="w-4 h-4" />
              Pick Another Random Destination
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
