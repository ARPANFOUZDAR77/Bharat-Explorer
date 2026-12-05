import React, { useState } from 'react';
import {
  Search,
  Sparkles,
  Compass,
  MapPin,
  BarChart3,
  ArrowRight,
  Sun,
  CloudRain,
  Snowflake,
  Calendar,
  Shuffle,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  UNIQUE_DESTINATIONS,
  STATE_SUMMARIES,
  ALL_CATEGORIES,
  DATASET_OVERVIEW,
  formatCompactNumber,
  formatINR,
} from '../utils/dataUtils';
import {
  CATEGORY_THEMES,
  getDestinationPhotoUrl,
  getDestinationArtworkDataUri,
} from '../utils/destinationVisuals';
import { DestinationCard } from '../components/DestinationCard';

export const HomePage: React.FC = () => {
  const { navigateTo, setSurpriseModalOpen } = useApp();
  const [heroSearch, setHeroSearch] = useState('');
  const [activeSeasonTab, setActiveSeasonTab] = useState<'Winter' | 'Summer' | 'Monsoon' | 'All Year'>('Winter');

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateTo('explore', { preset: { search: heroSearch.trim() } });
  };

  // 1. Trending Destinations (Top 6 by recorded tourist visits)
  const trendingDestinations = UNIQUE_DESTINATIONS.slice(0, 6);

  // 2. Popular States (Top 8 by recorded tourist visits)
  const popularStates = STATE_SUMMARIES.slice(0, 8);

  // 4. Hidden Gems of India (Top 4 highest-rated Hidden Gems)
  const topHiddenGems = [...UNIQUE_DESTINATIONS]
    .filter((d) => d.hiddenGem)
    .sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0))
    .slice(0, 4);

  // 5. Seasonal Destinations
  const seasonalDestinations = UNIQUE_DESTINATIONS.filter(
    (d) => d.bestSeason === activeSeasonTab || d.tourismSeasons.includes(activeSeasonTab)
  ).slice(0, 4);

  // 9. Featured Destinations (Curated high-rating diversity across India)
  const featuredDestinations = [...UNIQUE_DESTINATIONS]
    .filter((d) => !trendingDestinations.some((t) => t.id === d.id))
    .sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0))
    .slice(0, 6);

  const heroBgUri = getDestinationPhotoUrl('Taj Mahal', 'Historical', 'Uttar Pradesh', 0);

  return (
    <div className="space-y-20 pb-20">
      {/* HERO SECTION */}
      <section className="relative bg-[#101D2B] text-[#F8F7F3] overflow-hidden border-b border-[#F8F7F3]/10">
        <div className="absolute inset-0 opacity-45">
          <img
            src={heroBgUri}
            alt="Indian Landscape Panorama"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101D2B] via-[#101D2B]/80 to-[#101D2B]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101D2B] via-transparent to-[#101D2B]/50" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 lg:py-28">
          <div className="max-w-3xl space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.15em] sm:tracking-[0.2em] text-[#D99B48]">
              <span>BHARAT EXPLORER · Discover India. Explore Beyond the Ordinary.</span>
            </div>

            <h1 className="font-serif-display text-3xl sm:text-6xl lg:text-7xl font-bold leading-[1.08] text-[#F8F7F3]">
              Discover the Incredible India
            </h1>

            <p className="text-base sm:text-xl text-[#F8F7F3]/85 leading-relaxed max-w-2xl">
              From the Himalayas to the Indian Ocean, find your next adventure across{' '}
              <span className="text-[#D99B48] font-semibold">{DATASET_OVERVIEW.uniqueDestinations} verified destinations</span>,{' '}
              <span className="text-[#D99B48] font-semibold">{DATASET_OVERVIEW.uniqueStates} states</span>, and{' '}
              <span className="text-[#D99B48] font-semibold">{DATASET_OVERVIEW.hiddenGemsCount} hidden gems</span>.
            </p>

            {/* Large Destination Search Bar */}
            <form
              onSubmit={handleHeroSearchSubmit}
              className="mt-8 bg-[#F8F7F3] p-2 rounded-2xl shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl border border-[#D99B48]/30"
            >
              <div className="flex items-center gap-3 flex-1 px-3 py-2 text-[#101D2B]">
                <Search className="w-5 h-5 text-[#244C3B] shrink-0" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search destination, state, district, or category (e.g. Spiti, Kerala, Fort)..."
                  className="w-full bg-transparent text-sm text-[#101D2B] placeholder-[#101D2B]/50 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#101D2B] text-[#F8F7F3] text-sm font-semibold hover:bg-[#244C3B] transition-colors shrink-0"
              >
                Search India
              </button>
            </form>

            {/* Hero Action Buttons */}
            <div className="pt-3 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigateTo('explore')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#D99B48] text-[#101D2B] text-sm font-semibold hover:bg-[#F8F7F3] transition-colors shadow-lg"
              >
                <Compass className="w-4 h-4" />
                Explore Destinations
              </button>

              <button
                type="button"
                onClick={() => navigateTo('hidden-gems')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#244C3B] text-[#F8F7F3] border border-[#D99B48]/40 text-sm font-semibold hover:bg-[#D99B48] hover:text-[#101D2B] transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#D99B48]" />
                Discover Hidden Gems ({DATASET_OVERVIEW.hiddenGemsCount})
              </button>

              <button
                type="button"
                onClick={() => setSurpriseModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#F8F7F3]/10 text-[#F8F7F3] border border-[#F8F7F3]/20 text-sm font-medium hover:bg-[#F8F7F3]/20 transition-colors"
              >
                <Shuffle className="w-4 h-4 text-[#D99B48]" />
                Surprise Me!
              </button>
            </div>
          </div>

          {/* Dataset Quick Bar */}
          <div className="mt-14 pt-8 border-t border-[#F8F7F3]/15 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-6">
            <div>
              <span className="text-xs uppercase tracking-wider text-[#F8F7F3]/60 block">Unique Destinations</span>
              <span className="font-mono text-2xl font-bold text-[#D99B48] tabular-nums">
                {DATASET_OVERVIEW.uniqueDestinations}
              </span>
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-[#F8F7F3]/60 block">States &amp; UTs</span>
              <span className="font-mono text-2xl font-bold text-[#F8F7F3] tabular-nums">
                {DATASET_OVERVIEW.uniqueStates}
              </span>
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-[#F8F7F3]/60 block">Hidden Gems</span>
              <span className="font-mono text-2xl font-bold text-[#D99B48] tabular-nums">
                {DATASET_OVERVIEW.hiddenGemsCount}
              </span>
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-[#F8F7F3]/60 block">Tourism Categories</span>
              <span className="font-mono text-2xl font-bold text-[#F8F7F3] tabular-nums">
                {DATASET_OVERVIEW.totalCategories}
              </span>
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-[#F8F7F3]/60 block">Verified CSV Records</span>
              <span className="font-mono text-2xl font-bold text-[#F8F7F3] tabular-nums">
                {DATASET_OVERVIEW.totalRecords.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-[#F8F7F3]/60 block">Recorded Visits</span>
              <span className="font-mono text-2xl font-bold text-[#D99B48] tabular-nums">
                {formatCompactNumber(DATASET_OVERVIEW.totalRecordedTourists)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 1. TRENDING DESTINATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
              01 · High Visitor Footfall
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#101D2B] mt-1">
              Trending Destinations in India
            </h2>
            <p className="text-sm text-[#101D2B]/70 mt-1">
              Ranked by cumulative recorded domestic and international tourist visits in the dataset ({DATASET_OVERVIEW.minYear}–{DATASET_OVERVIEW.maxYear}).
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('explore')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#244C3B] hover:text-[#101D2B]"
          >
            View All {DATASET_OVERVIEW.uniqueDestinations} Destinations
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trendingDestinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      </section>

      {/* 2. POPULAR STATES */}
      <section className="bg-[#E9E9E5]/60 py-16 border-y border-[#101D2B]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
                02 · Regional Discovery
              </span>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#101D2B] mt-1">
                Popular States &amp; Union Territories
              </h2>
              <p className="text-sm text-[#101D2B]/70 mt-1">
                Explore India’s regional diversity across {DATASET_OVERVIEW.uniqueStates} states covered in the dataset.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('statistics')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#244C3B] hover:text-[#101D2B]"
            >
              State-wise Tourism Report
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {popularStates.map((st) => {
              const sampleDest = st.topDestinations[0];
              const artUri = getDestinationPhotoUrl(
                sampleDest?.name || st.state,
                sampleDest?.category || 'Historical',
                st.state,
                0
              );
              const fallbackUri = getDestinationArtworkDataUri(
                sampleDest?.name || st.state,
                sampleDest?.category || 'Historical',
                st.state,
                1
              );
              return (
                <div
                  key={st.state}
                  onClick={() => navigateTo('explore', { preset: { state: st.state } })}
                  className="group cursor-pointer bg-white rounded-2xl border border-[#101D2B]/10 overflow-hidden hover:shadow-lg hover:border-[#101D2B]/25 transition-all"
                >
                  <div className="h-36 relative overflow-hidden bg-[#101D2B]">
                    <img
                      src={artUri}
                      alt={st.state}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = fallbackUri;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101D2B]/85 via-[#101D2B]/25 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 text-[#F8F7F3]">
                      <h3 className="font-serif-display text-xl font-bold group-hover:text-[#D99B48] transition-colors">
                        {st.state}
                      </h3>
                      <p className="text-xs text-[#F8F7F3]/75">
                        {st.uniqueDestinations} destinations · {st.uniqueDistricts} districts
                      </p>
                    </div>
                  </div>
                  <div className="p-4 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[#101D2B]/55 block">Recorded Visits</span>
                      <span className="font-mono font-semibold text-[#101D2B] tabular-nums">
                        {formatCompactNumber(st.totalTourists)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[#101D2B]/55 block">Avg Rating</span>
                      <span className="font-mono font-semibold text-[#244C3B] tabular-nums">
                        ★ {st.avgRating?.toFixed(2) || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. EXPLORE BY CATEGORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
            03 · Landscape Taxonomy
          </span>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#101D2B] mt-1">
            Explore by Category
          </h2>
          <p className="text-sm text-[#101D2B]/70 mt-1">
            All 9 official destination categories from the India Tourism Dataset with real destination counts and average daily budgets.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {ALL_CATEGORIES.map((category) => {
            const catDests = UNIQUE_DESTINATIONS.filter((d) => d.category === category);
            const hiddenCount = catDests.filter((d) => d.hiddenGem).length;
            const avgSpend =
              catDests.reduce((s, d) => s + (d.avgDailySpend || 0), 0) / (catDests.length || 1);
            const theme = CATEGORY_THEMES[category] || CATEGORY_THEMES['Nature'];

            return (
              <div
                key={category}
                onClick={() => navigateTo('explore', { preset: { category } })}
                className="group cursor-pointer bg-white border border-[#101D2B]/10 rounded-2xl p-5 hover:border-[#244C3B] hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-[#244C3B]">
                      {catDests.length} Destinations · {hiddenCount} Hidden Gems
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#101D2B]/40 group-hover:text-[#D99B48] group-hover:translate-x-1 transition-all" />
                  </div>
                  <h3 className="font-serif-display text-2xl font-bold text-[#101D2B] mt-1.5 group-hover:text-[#244C3B] transition-colors">
                    {category}
                  </h3>
                  <p className="text-xs text-[#101D2B]/70 mt-1 leading-relaxed">
                    {theme.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#101D2B]/10 flex items-center justify-between text-xs">
                  <span className="text-[#101D2B]/60">Avg Daily Spend:</span>
                  <span className="font-mono font-semibold text-[#101D2B] tabular-nums">
                    {formatINR(avgSpend)}/day
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. HIDDEN GEMS OF INDIA */}
      <section className="bg-[#101D2B] text-[#F8F7F3] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#D99B48]">
                <Sparkles className="w-3.5 h-3.5" />
                04 · Uncrowded Sanctuaries
              </span>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#F8F7F3] mt-1">
                Hidden Gems of India
              </h2>
              <p className="text-sm text-[#F8F7F3]/75 mt-1 max-w-2xl">
                Explore {DATASET_OVERVIEW.hiddenGemsCount} lesser-known destinations flagged with <code className="text-[#D99B48]">Hidden_Gem = Yes</code> in the dataset — from basalt crater lakes and secluded Konkan beaches to high-altitude valleys.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('hidden-gems')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D99B48] text-[#101D2B] text-xs font-semibold hover:bg-[#F8F7F3] transition-colors shrink-0"
            >
              Explore All {DATASET_OVERVIEW.hiddenGemsCount} Hidden Gems
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {topHiddenGems.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} variant="compact" />
            ))}
          </div>
        </div>
      </section>

      {/* 5. SEASONAL DESTINATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
              05 · Climate &amp; Timing
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#101D2B] mt-1">
              Seasonal Destinations
            </h2>
            <p className="text-sm text-[#101D2B]/70 mt-1">
              Discover where to travel based on peak seasonal visitor patterns recorded in the dataset.
            </p>
          </div>

          {/* Interactive Season Selector */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'Winter', label: 'Winter Peak', icon: <Snowflake className="w-3.5 h-3.5" /> },
                { id: 'Summer', label: 'Summer Escapes', icon: <Sun className="w-3.5 h-3.5" /> },
                { id: 'Monsoon', label: 'Monsoon Lush', icon: <CloudRain className="w-3.5 h-3.5" /> },
                { id: 'All Year', label: 'All Year Round', icon: <Calendar className="w-3.5 h-3.5" /> },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSeasonTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  activeSeasonTab === tab.id
                    ? 'bg-[#244C3B] text-[#F8F7F3]'
                    : 'bg-white border border-[#101D2B]/15 text-[#101D2B] hover:bg-[#E9E9E5]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {seasonalDestinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} variant="compact" />
          ))}
        </div>
      </section>

      {/* 6. POPULAR TRAVEL EXPERIENCES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
            06 · Curated Circuits
          </span>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#101D2B] mt-1">
            Popular Travel Experiences
          </h2>
          <p className="text-sm text-[#101D2B]/70 mt-1">
            Thematic journeys combining dataset insights on stay facilities, transport modes, and regional clusters.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#101D2B]/10 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-[#244C3B]">
                Sahyadri &amp; Deccan Heritage
              </span>
              <h3 className="font-serif-display text-2xl font-bold text-[#101D2B] mt-2">
                Maratha Forts &amp; Rock-Cut Caves
              </h3>
              <p className="text-sm text-[#101D2B]/70 mt-2 leading-relaxed">
                Journey through Raigad, Pratapgad, Sindhudurg, Ajanta, Ellora, and hidden cliff forts like Kalavantin Durg and Visapur.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('explore', { preset: { category: 'Historical' } })}
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#244C3B] hover:text-[#101D2B]"
            >
              Explore Historical Monuments
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-white border border-[#101D2B]/10 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-[#244C3B]">
                Biosphere &amp; Tiger Reserves
              </span>
              <h3 className="font-serif-display text-2xl font-bold text-[#101D2B] mt-2">
                Wilderness &amp; Eco-Sanctuaries
              </h3>
              <p className="text-sm text-[#101D2B]/70 mt-2 leading-relaxed">
                Track Bengal tigers, Asiatic lions, and one-horned rhinos across Ranthambore, Tadoba, Gir, Kaziranga, Periyar, and Sundarbans.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('explore', { preset: { category: 'Wildlife' } })}
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#244C3B] hover:text-[#101D2B]"
            >
              Explore Wildlife Reserves
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-white border border-[#101D2B]/10 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-[#244C3B]">
                Coastal &amp; Village Trails
              </span>
              <h3 className="font-serif-display text-2xl font-bold text-[#101D2B] mt-2">
                Konkan Coast &amp; Model Eco-Villages
              </h3>
              <p className="text-sm text-[#101D2B]/70 mt-2 leading-relaxed">
                Experience olive ridley turtle conservation in Velas, India’s first book village in Bhilar, Mawlynnong in Meghalaya, and pristine beaches.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('explore', { preset: { category: 'Village' } })}
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#244C3B] hover:text-[#101D2B]"
            >
              Explore Eco-Villages
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 7. TOURISM STATISTICS PREVIEW & 8. EXPLORE INDIA MAP PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Tourism Statistics Preview (7 cols) */}
          <div className="lg:col-span-7 bg-[#101D2B] text-[#F8F7F3] rounded-3xl p-5 sm:p-8 flex flex-col justify-between border border-[#101D2B]">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#D99B48]">
                07 · Empirical Tourism Intelligence
              </span>
              <h2 className="font-serif-display text-3xl font-bold mt-2">
                Tourism Analytics &amp; Dataset Insights
              </h2>
              <p className="text-sm text-[#F8F7F3]/75 mt-2 leading-relaxed">
                Analyze {DATASET_OVERVIEW.totalRecords.toLocaleString()} monthly and yearly tourism records from {DATASET_OVERVIEW.minYear} to {DATASET_OVERVIEW.maxYear}. Compare domestic versus international visitor flows, seasonal surges, spending distributions, and transport preferences.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-[#F8F7F3]/15">
                <div>
                  <span className="text-xs text-[#F8F7F3]/60 block">Domestic Visits</span>
                  <span className="font-mono text-xl font-bold text-[#F8F7F3] tabular-nums">
                    {formatCompactNumber(DATASET_OVERVIEW.domesticTourists)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#F8F7F3]/60 block">Foreign Visits</span>
                  <span className="font-mono text-xl font-bold text-[#D99B48] tabular-nums">
                    {formatCompactNumber(DATASET_OVERVIEW.foreignTourists)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#F8F7F3]/60 block">Weighted Avg Spend</span>
                  <span className="font-mono text-xl font-bold text-[#F8F7F3] tabular-nums">
                    {formatINR(DATASET_OVERVIEW.overallAvgDailySpend)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#F8F7F3]/60 block">Weighted Avg Rating</span>
                  <span className="font-mono text-xl font-bold text-[#D99B48] tabular-nums flex items-center gap-1">
                    <Star className="w-4 h-4 fill-[#D99B48]" />
                    {DATASET_OVERVIEW.overallAvgRating?.toFixed(2)} / 5.0
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#F8F7F3]/60 block">Districts Covered</span>
                  <span className="font-mono text-xl font-bold text-[#F8F7F3] tabular-nums">
                    {DATASET_OVERVIEW.uniqueDistricts}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#F8F7F3]/60 block">Time Horizon</span>
                  <span className="font-mono text-xl font-bold text-[#F8F7F3] tabular-nums">
                    {DATASET_OVERVIEW.minYear}–{DATASET_OVERVIEW.maxYear}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigateTo('analytics')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D99B48] text-[#101D2B] text-xs font-semibold hover:bg-[#F8F7F3] transition-colors"
              >
                <BarChart3 className="w-4 h-4" />
                Launch Interactive Dashboard (12 Charts)
              </button>
              <button
                type="button"
                onClick={() => navigateTo('statistics')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F8F7F3]/10 text-[#F8F7F3] text-xs font-semibold hover:bg-[#F8F7F3]/20 transition-colors"
              >
                View Statistical Reports
              </button>
            </div>
          </div>

          {/* Explore India Map Preview (5 cols) */}
          <div className="lg:col-span-5 bg-[#244C3B] text-[#F8F7F3] rounded-3xl p-5 sm:p-8 flex flex-col justify-between border border-[#244C3B]">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#D99B48]">
                08 · Spatial Discovery
              </span>
              <h2 className="font-serif-display text-3xl font-bold mt-2">
                Explore India Interactive Map
              </h2>
              <p className="text-sm text-[#F8F7F3]/80 mt-2 leading-relaxed">
                Visualize all {DATASET_OVERVIEW.uniqueDestinations} destinations across {DATASET_OVERVIEW.uniqueStates} states on an interactive OpenStreetMap canvas. Filter markers by state, category, and hidden gem status, and preview ratings and daily budgets in one click.
              </p>

              <div className="mt-6 p-4 rounded-2xl bg-[#101D2B]/40 border border-[#F8F7F3]/15 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#F8F7F3]/70">Interactive State &amp; District Pins</span>
                  <span className="font-mono font-semibold text-[#D99B48]">{DATASET_OVERVIEW.uniqueDestinations} Markers</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#F8F7F3]/70">Hidden Gem Highlight Layer</span>
                  <span className="font-mono font-semibold text-[#D99B48]">{DATASET_OVERVIEW.hiddenGemsCount} Locations</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#F8F7F3]/70">Coordinate Precision</span>
                  <span className="font-mono font-semibold text-[#F8F7F3]">Wikipedia GPS Verified</span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => navigateTo('map')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#F8F7F3] text-[#101D2B] text-xs font-semibold hover:bg-[#D99B48] transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#244C3B]" />
                Open Interactive India Map
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FEATURED DESTINATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
              09 · Highest Visitor Acclaim
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#101D2B] mt-1">
              Featured Destinations
            </h2>
            <p className="text-sm text-[#101D2B]/70 mt-1">
              Top-rated destinations celebrated by travellers for their natural beauty, heritage, and hospitality.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('compare')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#244C3B] hover:text-[#101D2B]"
          >
            Compare Destinations Side-by-Side
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredDestinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      </section>
    </div>
  );
};
