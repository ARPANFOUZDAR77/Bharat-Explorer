import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Search,
  Shuffle,
  RotateCcw,
  Star,
  ArrowUpRight,
  Compass,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  UNIQUE_DESTINATIONS,
  ALL_CATEGORIES,
  formatINR,
  formatCompactNumber,
} from '../utils/dataUtils';
import {
  getDestinationPhotoUrl,
  getDestinationArtworkDataUri,
} from '../utils/destinationVisuals';
import { DestinationCard } from '../components/DestinationCard';

export const HiddenGemsPage: React.FC = () => {
  const { navigateTo } = useApp();

  const allHiddenGems = useMemo(
    () => UNIQUE_DESTINATIONS.filter((d) => d.hiddenGem),
    []
  );

  const statesWithGems = useMemo(
    () => Array.from(new Set(allHiddenGems.map((d) => d.state))).sort(),
    [allHiddenGems]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [minRating, setMinRating] = useState<number>(0);
  const [maxSpend, setMaxSpend] = useState<number>(15000);
  const [spotlightIndex, setSpotlightIndex] = useState<number>(0);

  const filteredGems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allHiddenGems.filter((d) => {
      if (q) {
        const hit =
          d.name.toLowerCase().includes(q) ||
          d.state.toLowerCase().includes(q) ||
          d.district.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (selectedState !== 'All' && d.state !== selectedState) return false;
      if (selectedCategory !== 'All' && d.category !== selectedCategory) return false;
      if (minRating > 0 && (d.avgRating === null || d.avgRating < minRating)) return false;
      if (maxSpend < 15000 && d.avgDailySpend !== null && d.avgDailySpend > maxSpend) return false;
      return true;
    });
  }, [allHiddenGems, searchQuery, selectedState, selectedCategory, minRating, maxSpend]);

  const handleRandomHiddenGem = () => {
    const nextIdx = Math.floor(Math.random() * allHiddenGems.length);
    setSpotlightIndex(nextIdx);
  };

  const spotlightGem = allHiddenGems[spotlightIndex % allHiddenGems.length];

  // Top 3 Hidden Gem Highlights by category diversity
  const highlightGems = useMemo(() => {
    return [...allHiddenGems]
      .sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0))
      .slice(0, 3);
  }, [allHiddenGems]);

  return (
    <div className="pb-20 space-y-12">
      {/* Editorial Hero Header */}
      <section className="bg-[#101D2B] text-[#F8F7F3] border-b border-[#F8F7F3]/10 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#D99B48]">
                <Sparkles className="w-4 h-4" />
                <span>Offbeat Discovery · Hidden_Gem = Yes</span>
              </div>
              <h1 className="font-serif-display text-4xl sm:text-6xl font-bold leading-tight">
                Hidden Gems of India
              </h1>
              <p className="text-base text-[#F8F7F3]/80 leading-relaxed max-w-2xl">
                Beyond the crowded tourist circuits lie{' '}
                <strong className="text-[#D99B48]">{allHiddenGems.length} verified hidden gems</strong> across{' '}
                <strong className="text-[#F8F7F3]">{statesWithGems.length} states</strong> — meteorite crater lakes, ancient rock-cut Buddhist caves, olive ridley turtle conservation villages, and high-altitude Himalayan valleys.
              </p>

              <div className="pt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleRandomHiddenGem}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D99B48] text-[#101D2B] text-xs font-semibold hover:bg-[#F8F7F3] transition-colors shadow-lg"
                >
                  <Shuffle className="w-4 h-4" />
                  Random Hidden Gem Spotlight
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('map')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#244C3B] text-[#F8F7F3] border border-[#D99B48]/40 text-xs font-semibold hover:bg-[#F8F7F3] hover:text-[#101D2B] transition-colors"
                >
                  <Compass className="w-4 h-4" />
                  View Hidden Gems on India Map
                </button>
              </div>
            </div>

            {/* Random Hidden Gem Spotlight Card */}
            {spotlightGem && (
              <div className="lg:col-span-5 bg-[#244C3B] border border-[#D99B48]/40 rounded-2xl overflow-hidden shadow-2xl">
                <div className="h-48 relative bg-[#101D2B]">
                  <img
                    src={getDestinationPhotoUrl(
                      spotlightGem.name,
                      spotlightGem.category,
                      spotlightGem.state,
                      0
                    )}
                    alt={spotlightGem.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        getDestinationArtworkDataUri(
                          spotlightGem.name,
                          spotlightGem.category,
                          spotlightGem.state,
                          2
                        );
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101D2B] via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#D99B48] text-[#101D2B] text-xs font-bold">
                    Random Hidden Gem Spotlight
                  </span>
                </div>
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#D99B48] font-semibold uppercase tracking-wider">
                      {spotlightGem.category} · {spotlightGem.district}, {spotlightGem.state}
                    </span>
                    {spotlightGem.avgRating && (
                      <span className="font-mono font-bold text-[#F8F7F3] flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-[#D99B48] fill-[#D99B48]" />
                        {spotlightGem.avgRating.toFixed(2)}
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif-display text-2xl font-bold text-[#F8F7F3]">
                    {spotlightGem.name}
                  </h3>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#F8F7F3]/15 text-xs">
                    <div>
                      <span className="text-[#F8F7F3]/60 block">Avg Daily Spend</span>
                      <span className="font-mono font-semibold text-[#F8F7F3]">
                        {formatINR(spotlightGem.avgDailySpend)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#F8F7F3]/60 block">Best Season</span>
                      <span className="font-semibold text-[#D99B48]">
                        {spotlightGem.bestSeason || 'All Year'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#F8F7F3]/60 block">Recorded Visits</span>
                      <span className="font-mono font-semibold text-[#F8F7F3]">
                        {formatCompactNumber(spotlightGem.totalTourists)}
                      </span>
                    </div>
                  </div>
                  <div className="pt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={handleRandomHiddenGem}
                      className="text-xs font-semibold text-[#D99B48] hover:underline flex items-center gap-1"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      Spin Another Gem
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigateTo('destination-detail', { destinationId: spotlightGem.id })
                      }
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#F8F7F3] text-[#101D2B] text-xs font-semibold hover:bg-[#D99B48] transition-colors"
                    >
                      Inspect Details
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Hidden Gem Highlights Row */}
        <section>
          <div className="mb-5">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
              Editor’s Curated Highlights
            </span>
            <h2 className="font-serif-display text-3xl font-bold text-[#101D2B]">
              Highest-Rated Hidden Gems in the Dataset
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {highlightGems.map((gem, idx) => (
              <div
                key={gem.id}
                onClick={() => navigateTo('destination-detail', { destinationId: gem.id })}
                className="cursor-pointer bg-white border border-[#101D2B]/12 rounded-2xl p-5 hover:border-[#244C3B] hover:shadow-md transition-all flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-[#244C3B] text-[#D99B48] font-mono font-bold text-sm flex items-center justify-center shrink-0">
                  0{idx + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#244C3B]">
                      {gem.category} · {gem.state}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#101D2B]">
                      ★ {gem.avgRating?.toFixed(2)}
                    </span>
                  </div>
                  <h3 className="font-serif-display text-xl font-bold text-[#101D2B] mt-0.5">
                    {gem.name}
                  </h3>
                  <p className="text-xs text-[#101D2B]/65 mt-1">
                    District: {gem.district} · Avg Spend: {formatINR(gem.avgDailySpend)}/day · Season: {gem.bestSeason}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Filter Bar */}
        <section className="bg-white border border-[#101D2B]/12 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
            <div className="lg:col-span-2">
              <label className="block font-semibold text-[#101D2B]/70 mb-1">
                Search Hidden Gems
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#101D2B]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search hidden gem name, district, or state..."
                  className="w-full pl-9 pr-3 py-2 bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#101D2B]/70 mb-1">State Filter</label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2.5 py-2"
              >
                <option value="All">All States ({statesWithGems.length})</option>
                {statesWithGems.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#101D2B]/70 mb-1">Category Filter</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2.5 py-2"
              >
                <option value="All">All Categories</option>
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#101D2B]/70 mb-1">Rating &amp; Budget</label>
              <div className="flex items-center gap-2">
                <select
                  value={minRating}
                  onChange={(e) => setMinRating(Number(e.target.value))}
                  className="w-1/2 bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2 py-2"
                >
                  <option value={0}>Any ★</option>
                  <option value={4.3}>≥ 4.3★</option>
                  <option value={4.5}>≥ 4.5★</option>
                  <option value={4.7}>≥ 4.7★</option>
                </select>
                <select
                  value={maxSpend}
                  onChange={(e) => setMaxSpend(Number(e.target.value))}
                  className="w-1/2 bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-2 py-2"
                >
                  <option value={15000}>Any ₹</option>
                  <option value={2000}>≤ ₹2,000</option>
                  <option value={3000}>≤ ₹3,000</option>
                  <option value={4500}>≤ ₹4,500</option>
                </select>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#101D2B]/10 flex items-center justify-between text-xs">
            <span className="font-mono text-[#101D2B]/70">
              Displaying <strong className="text-[#244C3B]">{filteredGems.length}</strong> of {allHiddenGems.length} verified hidden gems
            </span>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedState('All');
                setSelectedCategory('All');
                setMinRating(0);
                setMaxSpend(15000);
              }}
              className="inline-flex items-center gap-1 font-semibold text-[#244C3B] hover:text-[#101D2B]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          </div>
        </section>

        {/* Hidden Gems Gallery Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGems.map((gem) => (
            <DestinationCard key={gem.id} destination={gem} />
          ))}
        </section>
      </div>
    </div>
  );
};
