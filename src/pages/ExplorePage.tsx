import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  ArrowUpDown,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  UNIQUE_DESTINATIONS,
  ALL_STATES,
  ALL_DISTRICTS,
  ALL_CATEGORIES,
  ALL_SEASONS,
  DATASET_OVERVIEW,
  formatINR,
} from '../utils/dataUtils';
import { DestinationCard } from '../components/DestinationCard';

export const ExplorePage: React.FC = () => {
  const { explorePreset, clearExplorePreset } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('All');
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSeason, setSelectedSeason] = useState('All');
  const [hiddenGemFilter, setHiddenGemFilter] = useState<'All' | 'Yes' | 'No'>('All');
  const [minRating, setMinRating] = useState<number>(0);
  const [maxDailySpend, setMaxDailySpend] = useState<number>(15000);
  const [sortBy, setSortBy] = useState<'tourists-desc' | 'rating-desc' | 'spend-asc' | 'spend-desc' | 'alpha-asc'>('tourists-desc');
  const [visibleCount, setVisibleCount] = useState<number>(18);

  // Apply incoming preset from Home or Footer
  useEffect(() => {
    if (explorePreset) {
      if (explorePreset.search !== undefined) setSearchQuery(explorePreset.search);
      if (explorePreset.state !== undefined) setSelectedState(explorePreset.state);
      if (explorePreset.district !== undefined) setSelectedDistrict(explorePreset.district);
      if (explorePreset.category !== undefined) setSelectedCategory(explorePreset.category);
      if (explorePreset.season !== undefined) setSelectedSeason(explorePreset.season);
      if (explorePreset.hiddenGemOnly !== undefined) {
        setHiddenGemFilter(explorePreset.hiddenGemOnly ? 'Yes' : 'All');
      }
      clearExplorePreset();
    }
  }, [explorePreset, clearExplorePreset]);

  // Districts filtered by selected state
  const availableDistricts = useMemo(() => {
    if (selectedState === 'All') return ALL_DISTRICTS;
    return Array.from(
      new Set(
        UNIQUE_DESTINATIONS.filter((d) => d.state === selectedState).map((d) => d.district)
      )
    ).sort();
  }, [selectedState]);

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = UNIQUE_DESTINATIONS.filter((d) => {
      if (q) {
        const inName = d.name.toLowerCase().includes(q);
        const inState = d.state.toLowerCase().includes(q);
        const inDistrict = d.district.toLowerCase().includes(q);
        const inCat = d.category.toLowerCase().includes(q);
        if (!inName && !inState && !inDistrict && !inCat) return false;
      }
      if (selectedState !== 'All' && d.state !== selectedState) return false;
      if (selectedDistrict !== 'All' && d.district !== selectedDistrict) return false;
      if (selectedCategory !== 'All' && d.category !== selectedCategory) return false;
      if (selectedSeason !== 'All' && !d.tourismSeasons.includes(selectedSeason)) return false;
      if (hiddenGemFilter === 'Yes' && !d.hiddenGem) return false;
      if (hiddenGemFilter === 'No' && d.hiddenGem) return false;
      if (minRating > 0 && (d.avgRating === null || d.avgRating < minRating)) return false;
      if (maxDailySpend < 15000 && d.avgDailySpend !== null && d.avgDailySpend > maxDailySpend) {
        return false;
      }
      return true;
    });

    return matches.sort((a, b) => {
      if (sortBy === 'alpha-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'rating-desc') return (b.avgRating || 0) - (a.avgRating || 0);
      if (sortBy === 'spend-asc') return (a.avgDailySpend || 0) - (b.avgDailySpend || 0);
      if (sortBy === 'spend-desc') return (b.avgDailySpend || 0) - (a.avgDailySpend || 0);
      return b.totalTourists - a.totalTourists;
    });
  }, [
    searchQuery,
    selectedState,
    selectedDistrict,
    selectedCategory,
    selectedSeason,
    hiddenGemFilter,
    minRating,
    maxDailySpend,
    sortBy,
  ]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedState('All');
    setSelectedDistrict('All');
    setSelectedCategory('All');
    setSelectedSeason('All');
    setHiddenGemFilter('All');
    setMinRating(0);
    setMaxDailySpend(15000);
    setSortBy('tourists-desc');
    setVisibleCount(18);
  };

  const activeFilterTags: { label: string; onClear: () => void }[] = [];
  if (searchQuery.trim()) {
    activeFilterTags.push({ label: `Query: "${searchQuery}"`, onClear: () => setSearchQuery('') });
  }
  if (selectedState !== 'All') {
    activeFilterTags.push({
      label: `State: ${selectedState}`,
      onClear: () => {
        setSelectedState('All');
        setSelectedDistrict('All');
      },
    });
  }
  if (selectedDistrict !== 'All') {
    activeFilterTags.push({ label: `District: ${selectedDistrict}`, onClear: () => setSelectedDistrict('All') });
  }
  if (selectedCategory !== 'All') {
    activeFilterTags.push({ label: `Category: ${selectedCategory}`, onClear: () => setSelectedCategory('All') });
  }
  if (selectedSeason !== 'All') {
    activeFilterTags.push({ label: `Season: ${selectedSeason}`, onClear: () => setSelectedSeason('All') });
  }
  if (hiddenGemFilter !== 'All') {
    activeFilterTags.push({
      label: hiddenGemFilter === 'Yes' ? 'Hidden Gems Only' : 'Major Landmarks Only',
      onClear: () => setHiddenGemFilter('All'),
    });
  }
  if (minRating > 0) {
    activeFilterTags.push({ label: `Rating ≥ ${minRating}★`, onClear: () => setMinRating(0) });
  }
  if (maxDailySpend < 15000) {
    activeFilterTags.push({
      label: `Max Spend ≤ ${formatINR(maxDailySpend)}`,
      onClear: () => setMaxDailySpend(15000),
    });
  }

  const displayedDestinations = filteredDestinations.slice(0, visibleCount);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-[#101D2B]/10 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
            Complete Destination Directory
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#101D2B] mt-1">
            Explore Indian Destinations
          </h1>
          <p className="text-sm text-[#101D2B]/70 mt-1 max-w-2xl">
            Every unique destination is aggregated from all its historical monthly and yearly records ({UNIQUE_DESTINATIONS.length} unique destinations across {DATASET_OVERVIEW.totalRecords.toLocaleString()} records &amp; {DATASET_OVERVIEW.uniqueStates} states).
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono bg-white px-4 py-2.5 rounded-xl border border-[#101D2B]/12">
          <span>Showing</span>
          <strong className="text-base text-[#244C3B] font-bold tabular-nums">
            {filteredDestinations.length}
          </strong>
          <span>of {UNIQUE_DESTINATIONS.length} unique destinations</span>
        </div>
      </div>

      {/* Filter Control Panel */}
      <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-5 shadow-sm space-y-5">
        {/* Top Row: Search + Sort */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 relative">
            <Search className="w-4 h-4 text-[#101D2B]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(18);
              }}
              placeholder="Search by destination name, state, or district (e.g., Lonar, Satara, Meghalaya)..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl text-sm text-[#101D2B] placeholder-[#101D2B]/45 focus:outline-none focus:border-[#244C3B]"
            />
          </div>

          <div className="lg:col-span-5 flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#101D2B]/70 shrink-0">
              <ArrowUpDown className="w-4 h-4 text-[#244C3B]" />
              <span>Sort By:</span>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="flex-1 bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#101D2B] focus:outline-none focus:border-[#244C3B]"
            >
              <option value="tourists-desc">Tourist Visits (Highest First)</option>
              <option value="rating-desc">Visitor Rating (Highest First)</option>
              <option value="alpha-asc">Alphabetical (A → Z)</option>
              <option value="spend-asc">Avg Daily Spending (Low → High)</option>
              <option value="spend-desc">Avg Daily Spending (High → Low)</option>
            </select>
          </div>
        </div>

        {/* Second Row: Dropdown Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3 pt-4 border-t border-[#101D2B]/10 text-xs">
          {/* State */}
          <div>
            <label className="block font-semibold text-[#101D2B]/70 mb-1">State</label>
            <select
              value={selectedState}
              onChange={(e) => {
                setSelectedState(e.target.value);
                setSelectedDistrict('All');
                setVisibleCount(18);
              }}
              className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2.5 py-2 text-[#101D2B]"
            >
              <option value="All">All States ({ALL_STATES.length})</option>
              {ALL_STATES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* District */}
          <div>
            <label className="block font-semibold text-[#101D2B]/70 mb-1">District</label>
            <select
              value={selectedDistrict}
              onChange={(e) => {
                setSelectedDistrict(e.target.value);
                setVisibleCount(18);
              }}
              className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2.5 py-2 text-[#101D2B]"
            >
              <option value="All">All Districts ({availableDistricts.length})</option>
              {availableDistricts.map((dist) => (
                <option key={dist} value={dist}>{dist}</option>
              ))}
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="block font-semibold text-[#101D2B]/70 mb-1">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setVisibleCount(18);
              }}
              className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2.5 py-2 text-[#101D2B]"
            >
              <option value="All">All Categories ({ALL_CATEGORIES.length})</option>
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Season */}
          <div>
            <label className="block font-semibold text-[#101D2B]/70 mb-1">Tourism Season</label>
            <select
              value={selectedSeason}
              onChange={(e) => {
                setSelectedSeason(e.target.value);
                setVisibleCount(18);
              }}
              className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2.5 py-2 text-[#101D2B]"
            >
              <option value="All">All Seasons</option>
              {ALL_SEASONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Hidden Gem */}
          <div>
            <label className="block font-semibold text-[#101D2B]/70 mb-1">Hidden Gem Status</label>
            <select
              value={hiddenGemFilter}
              onChange={(e) => {
                setHiddenGemFilter(e.target.value as 'All' | 'Yes' | 'No');
                setVisibleCount(18);
              }}
              className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2.5 py-2 text-[#101D2B]"
            >
              <option value="All">All Destinations ({DATASET_OVERVIEW.uniqueDestinations})</option>
              <option value="Yes">Hidden Gems Only ({DATASET_OVERVIEW.hiddenGemsCount})</option>
              <option value="No">Standard Landmarks ({DATASET_OVERVIEW.uniqueDestinations - DATASET_OVERVIEW.hiddenGemsCount})</option>
            </select>
          </div>

          {/* Min Rating */}
          <div>
            <label className="block font-semibold text-[#101D2B]/70 mb-1">Min Visitor Rating</label>
            <select
              value={minRating}
              onChange={(e) => {
                setMinRating(Number(e.target.value));
                setVisibleCount(18);
              }}
              className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2.5 py-2 text-[#101D2B]"
            >
              <option value={0}>Any Rating</option>
              <option value={4.0}>4.0★ &amp; above</option>
              <option value={4.3}>4.3★ &amp; above</option>
              <option value={4.5}>4.5★ &amp; above</option>
              <option value={4.7}>4.7★ &amp; above</option>
            </select>
          </div>

          {/* Max Daily Spend */}
          <div>
            <label className="block font-semibold text-[#101D2B]/70 mb-1">
              Max Daily Spend: <span className="font-mono">{maxDailySpend >= 15000 ? 'Any' : `₹${maxDailySpend}`}</span>
            </label>
            <input
              type="range"
              min={1000}
              max={15000}
              step={500}
              value={maxDailySpend}
              onChange={(e) => {
                setMaxDailySpend(Number(e.target.value));
                setVisibleCount(18);
              }}
              className="w-full accent-[#244C3B] mt-2 cursor-pointer"
            />
          </div>
        </div>

        {/* Active Filters Bar */}
        {activeFilterTags.length > 0 && (
          <div className="pt-3 border-t border-[#101D2B]/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#101D2B]/60 flex items-center gap-1">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Active Filters:
              </span>
              {activeFilterTags.map((tag) => (
                <button
                  key={tag.label}
                  type="button"
                  onClick={tag.onClear}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#E9E9E5] hover:bg-[#101D2B] hover:text-[#F8F7F3] text-xs font-medium transition-colors"
                >
                  <span>{tag.label}</span>
                  <span className="font-bold">×</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#244C3B] hover:text-[#101D2B]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear All Filters
            </button>
          </div>
        )}
      </div>

      {/* Destination Cards Grid */}
      {displayedDestinations.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedDestinations.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>

          {/* Load More / Pagination */}
          {visibleCount < filteredDestinations.length && (
            <div className="pt-8 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 18)}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-[#101D2B] text-[#F8F7F3] text-sm font-semibold hover:bg-[#244C3B] transition-colors shadow-md"
              >
                <span>
                  Load More Destinations ({filteredDestinations.length - visibleCount} remaining)
                </span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      ) : (
        /* Empty Search Results State */
        <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-12 text-center max-w-xl mx-auto my-8 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E9E9E5] text-[#244C3B] flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="font-serif-display text-2xl font-bold text-[#101D2B]">
            No destinations match your active filters
          </h3>
          <p className="text-sm text-[#101D2B]/70">
            We couldn’t find any destination in the India Tourism Dataset matching all selected criteria. Try broadening your daily spending limit or resetting filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#101D2B] text-[#F8F7F3] text-xs font-semibold hover:bg-[#D99B48] hover:text-[#101D2B] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
};
