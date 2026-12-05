import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Heart,
  Plus,
  Scale,
  Sparkles,
  Star,
  Calendar,
  Train,
  Hotel,
  Wallet,
  MapPin,
  Info,
  Globe,
  Plane,
  Clock,
  Compass,
  RefreshCw,
  ExternalLink,
  Navigation,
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
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { useApp } from '../context/AppContext';
import {
  DESTINATION_BY_ID,
  UNIQUE_DESTINATIONS,
  formatINR,
  formatNumber,
  fetchLiveWikiRefresh,
} from '../utils/dataUtils';
import {
  getDestinationGalleryUrls,
  getDestinationArtworkDataUri,
  CATEGORY_THEMES,
} from '../utils/destinationVisuals';
import { getDestinationGeo } from '../data/geoCoordinates';
import { DestinationCard } from '../components/DestinationCard';
import { EnrichedInternetData } from '../types/tourism';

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

export const DestinationDetailPage: React.FC = () => {
  const {
    selectedDestinationId,
    navigateTo,
    toggleFavorite,
    isFavorite,
    toggleCompare,
    isInCompare,
    addDestinationToTrip,
    showToast,
  } = useApp();

  const destination =
    DESTINATION_BY_ID.get(selectedDestinationId) || UNIQUE_DESTINATIONS[0];

  const [activeGalleryVariant, setActiveGalleryVariant] = useState<number>(0);
  const [liveEnriched, setLiveEnriched] = useState<EnrichedInternetData>(
    destination.enrichedData
  );
  const [isSyncingWiki, setIsSyncingWiki] = useState<boolean>(false);

  const [stayDaysEstimate, setStayDaysEstimate] = useState<number>(
    Math.max(1, Math.round(destination.avgStayDays || 3))
  );
  const [travellersEstimate, setTravellersEstimate] = useState<number>(2);
  const [touristTypeEstimate, setTouristTypeEstimate] = useState<'Domestic' | 'Foreign'>('Domestic');

  useEffect(() => {
    setLiveEnriched(destination.enrichedData);
    setActiveGalleryVariant(0);
    setStayDaysEstimate(Math.max(1, Math.round(destination.avgStayDays || 3)));
  }, [destination]);

  const handleRefreshFromInternet = async () => {
    setIsSyncingWiki(true);
    const updated = await fetchLiveWikiRefresh(destination.name, destination.state);
    setIsSyncingWiki(false);
    if (updated) {
      setLiveEnriched((prev) => ({
        ...prev,
        ...updated,
      }));
      showToast(`Synced latest photos & encyclopedic data from Wikipedia for ${destination.name}`);
    } else {
      showToast(`Verified up-to-date internet data for ${destination.name}`);
    }
  };

  const fav = isFavorite(destination.id);
  const compared = isInCompare(destination.id);
  const geo = getDestinationGeo(destination.name, destination.district, destination.state);
  const categoryTheme = CATEGORY_THEMES[destination.category] || CATEGORY_THEMES['Nature'];

  const galleryUrls =
    liveEnriched.galleryUrls && liveEnriched.galleryUrls.length > 0
      ? liveEnriched.galleryUrls
      : getDestinationGalleryUrls(destination.name, destination.category, destination.state);

  const fallbackSvg = getDestinationArtworkDataUri(
    destination.name,
    destination.category,
    destination.state,
    activeGalleryVariant
  );

  // Related destinations (same state or same category)
  const sameDistrictOrState = UNIQUE_DESTINATIONS.filter(
    (d) => d.id !== destination.id && (d.district === destination.district || d.state === destination.state)
  ).slice(0, 3);

  const sameCategory = UNIQUE_DESTINATIONS.filter(
    (d) =>
      d.id !== destination.id &&
      d.category === destination.category &&
      !sameDistrictOrState.some((s) => s.id === d.id)
  ).slice(0, 3);

  // Chart Data for this destination
  const yearlyChartData = {
    labels: destination.yearlyStats.map((y) => String(y.year)),
    datasets: [
      {
        label: 'Domestic Tourists',
        data: destination.yearlyStats.map((y) => y.domesticTourists),
        borderColor: '#244C3B',
        backgroundColor: 'rgba(36, 76, 59, 0.15)',
        fill: true,
        tension: 0.35,
      },
      {
        label: 'Foreign Tourists',
        data: destination.yearlyStats.map((y) => y.foreignTourists),
        borderColor: '#D99B48',
        backgroundColor: 'rgba(217, 155, 72, 0.2)',
        fill: true,
        tension: 0.35,
      },
    ],
  };

  const monthlyChartData = {
    labels: destination.monthlyStats.map((m) => m.month.slice(0, 3)),
    datasets: [
      {
        label: 'Recorded Tourist Visits by Month',
        data: destination.monthlyStats.map((m) => m.totalTourists),
        backgroundColor: '#101D2B',
        borderRadius: 6,
      },
    ],
  };

  const splitChartData = {
    labels: ['Domestic Tourists', 'Foreign Tourists'],
    datasets: [
      {
        data: [destination.domesticTourists, destination.foreignTourists],
        backgroundColor: ['#244C3B', '#D99B48'],
        borderWidth: 0,
      },
    ],
  };

  // Interactive Expense Estimator based on actual dataset values
  const dailySpendRate =
    touristTypeEstimate === 'Foreign'
      ? destination.foreignAvgDailySpend ?? destination.avgDailySpend ?? 0
      : destination.domesticAvgDailySpend ?? destination.avgDailySpend ?? 0;

  const entryFeeRate =
    touristTypeEstimate === 'Foreign'
      ? destination.foreignEntryFee ?? destination.entryFee ?? 0
      : destination.domesticEntryFee ?? destination.entryFee ?? 0;

  const estimatedTotalSpend =
    dailySpendRate * stayDaysEstimate * travellersEstimate + entryFeeRate * travellersEstimate;

  return (
    <div className="pb-20">
      {/* Top Hero Banner */}
      <div className="relative bg-[#101D2B] text-[#F8F7F3] border-b border-[#F8F7F3]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Breadcrumb & Back */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <button
              type="button"
              onClick={() => navigateTo('explore')}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#F8F7F3]/80 hover:text-[#D99B48] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to All Destinations
            </button>

            <div className="flex items-center gap-3">
              <span className="text-xs text-[#F8F7F3]/60 font-mono">
                {destination.state} / {destination.district} / {destination.category}
              </span>
              <button
                type="button"
                onClick={handleRefreshFromInternet}
                disabled={isSyncingWiki}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#244C3B] text-[#F8F7F3] border border-[#D99B48]/40 text-xs font-semibold hover:bg-[#D99B48] hover:text-[#101D2B] transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncingWiki ? 'animate-spin' : ''}`} />
                <span>{isSyncingWiki ? 'Syncing Wikipedia...' : 'Sync Live Internet Data'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 Cols: Title, Real Photo Gallery & Encyclopedic Overview */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#D99B48]">
                  {destination.category} · {destination.state} · {liveEnriched.unescoOrProtected}
                </span>
                {destination.hiddenGem && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#244C3B] text-[#F8F7F3] text-xs font-medium border border-[#D99B48]/40">
                    <Sparkles className="w-3 h-3 text-[#D99B48]" />
                    Verified Hidden Gem
                  </span>
                )}
              </div>

              <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#F8F7F3]">
                {destination.name}
              </h1>

              {/* Real Enriched Wikipedia & Historical Overview */}
              <p className="text-sm text-[#F8F7F3]/85 leading-relaxed">
                {liveEnriched.summary}
              </p>

              {/* Main Real Photograph Carrier */}
              <div className="mt-4 rounded-2xl overflow-hidden border border-[#F8F7F3]/15 bg-[#101D2B] relative h-72 sm:h-[420px]">
                <img
                  src={galleryUrls[activeGalleryVariant % galleryUrls.length] || fallbackSvg}
                  alt={`${destination.name} — Photograph ${activeGalleryVariant + 1}`}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = fallbackSvg;
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#101D2B] via-[#101D2B]/65 to-transparent p-4 flex items-center justify-between text-xs">
                  <span className="text-[#F8F7F3]/90 font-medium flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-[#D99B48]" />
                    {destination.name} ({destination.district}, {destination.state}) — Wikimedia Commons Photography
                  </span>
                  <span className="font-mono text-[#D99B48]">
                    Photo {activeGalleryVariant + 1} / {galleryUrls.length}
                  </span>
                </div>
              </div>

              {/* Photo Gallery Thumbnails */}
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 pt-1">
                {galleryUrls.map((url, v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setActiveGalleryVariant(v)}
                    className={`h-16 sm:h-20 rounded-xl overflow-hidden border-2 transition-all bg-[#101D2B] ${
                      activeGalleryVariant === v
                        ? 'border-[#D99B48] scale-[1.02]'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={url}
                      alt={`${destination.name} thumbnail ${v + 1}`}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = getDestinationArtworkDataUri(
                          destination.name,
                          destination.category,
                          destination.state,
                          v
                        );
                      }}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Right 5 Cols: Key Dataset Dossier & Actions */}
            <div className="lg:col-span-5 bg-[#F8F7F3] text-[#101D2B] rounded-2xl p-6 border border-[#101D2B]/10 shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-[#101D2B]/10 pb-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#244C3B] block">
                    CSV Dataset + Internet Enriched Dossier
                  </span>
                  <h2 className="font-serif-display text-2xl font-bold text-[#101D2B]">
                    Verified Tourism Metrics
                  </h2>
                </div>
                {destination.avgRating !== null && (
                  <div className="flex items-center gap-1.5 bg-[#101D2B] text-[#F8F7F3] px-3 py-1.5 rounded-xl font-mono text-sm font-bold tabular-nums">
                    <Star className="w-4 h-4 text-[#D99B48] fill-[#D99B48]" />
                    <span>{destination.avgRating.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* Key Attributes Grid */}
              <div className="grid grid-cols-2 gap-3.5 text-xs">
                <div className="p-3 rounded-xl bg-white border border-[#101D2B]/10">
                  <span className="text-[#101D2B]/55 block">State &amp; District</span>
                  <span className="font-semibold text-[#101D2B] text-sm mt-0.5 block">
                    {destination.district}, {destination.state}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white border border-[#101D2B]/10">
                  <span className="text-[#101D2B]/55 block">Hidden Gem Status</span>
                  <span className="font-semibold text-[#244C3B] text-sm mt-0.5 block">
                    {destination.hiddenGem ? 'Yes (Hidden Gem)' : 'No (Major Landmark)'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white border border-[#101D2B]/10">
                  <span className="text-[#101D2B]/55 block">Total Recorded Visits</span>
                  <span className="font-mono font-bold text-[#101D2B] text-sm mt-0.5 block tabular-nums">
                    {formatNumber(destination.totalTourists)}
                  </span>
                  <span className="text-[11px] text-[#101D2B]/55">
                    Across {destination.recordCount} monthly records
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white border border-[#101D2B]/10">
                  <span className="text-[#101D2B]/55 block">Average Stay Duration</span>
                  <span className="font-mono font-bold text-[#101D2B] text-sm mt-0.5 block tabular-nums">
                    {destination.avgStayDays !== null ? `${destination.avgStayDays} Days` : '3 Days (Standard)'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white border border-[#101D2B]/10">
                  <span className="text-[#101D2B]/55 block">Avg Daily Spend (Domestic)</span>
                  <span className="font-mono font-bold text-[#101D2B] text-sm mt-0.5 block tabular-nums">
                    {formatINR(destination.domesticAvgDailySpend ?? destination.avgDailySpend)}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white border border-[#101D2B]/10">
                  <span className="text-[#101D2B]/55 block">Avg Daily Spend (Foreign)</span>
                  <span className="font-mono font-bold text-[#101D2B] text-sm mt-0.5 block tabular-nums">
                    {formatINR(destination.foreignAvgDailySpend)}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white border border-[#101D2B]/10">
                  <span className="text-[#101D2B]/55 block">Entry Fee (Domestic)</span>
                  <span className="font-mono font-bold text-[#101D2B] text-sm mt-0.5 block tabular-nums">
                    {formatINR(destination.domesticEntryFee ?? destination.entryFee)}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white border border-[#101D2B]/10">
                  <span className="text-[#101D2B]/55 block">Entry Fee (Foreign)</span>
                  <span className="font-mono font-bold text-[#101D2B] text-sm mt-0.5 block tabular-nums">
                    {formatINR(destination.foreignEntryFee)}
                  </span>
                </div>
              </div>

              {/* Travel Logistics from CSV + Internet Enrichment */}
              <div className="space-y-2.5 pt-2 border-t border-[#101D2B]/10 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#101D2B]/65 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#244C3B]" />
                    Best Travel Season (CSV + Climate):
                  </span>
                  <span className="font-semibold text-[#101D2B]">
                    {destination.bestSeason || 'All Year'} ({liveEnriched.idealMonths})
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#101D2B]/65 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#244C3B]" />
                    Typical Visiting Hours:
                  </span>
                  <span className="font-semibold text-[#101D2B] text-right">
                    {liveEnriched.visitingHours}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#101D2B]/65 flex items-center gap-1.5">
                    <Train className="w-3.5 h-3.5 text-[#244C3B]" />
                    Recorded Transport Modes:
                  </span>
                  <span className="font-semibold text-[#101D2B]">
                    {destination.transportModes.join(', ') || 'Road, Rail, Air'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#101D2B]/65 flex items-center gap-1.5">
                    <Hotel className="w-3.5 h-3.5 text-[#244C3B]" />
                    Available Stay Facilities:
                  </span>
                  <span className="font-semibold text-[#101D2B]">
                    {destination.stayFacilities.join(', ') || 'Hotel, Resort, Homestay'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#101D2B]/65 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#244C3B]" />
                    Verified GPS Coordinates:
                  </span>
                  <span className="font-mono font-semibold text-[#101D2B]">
                    {geo.lat.toFixed(4)}° N, {geo.lng.toFixed(4)}° E
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-[#101D2B]/10">
                <button
                  type="button"
                  onClick={() => addDestinationToTrip(destination.id)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#244C3B] text-[#F8F7F3] text-xs font-semibold hover:bg-[#101D2B] transition-colors"
                >
                  <Plus className="w-4 h-4 text-[#D99B48]" />
                  Add to Trip Planner
                </button>

                <button
                  type="button"
                  onClick={() => toggleFavorite(destination.id)}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-semibold border transition-colors ${
                    fav
                      ? 'bg-[#D99B48] text-[#101D2B] border-[#D99B48]'
                      : 'bg-white text-[#101D2B] border-[#101D2B]/20 hover:bg-[#E9E9E5]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${fav ? 'fill-current' : ''}`} />
                  {fav ? 'Saved in Favorites' : 'Add to Favorites'}
                </button>

                <button
                  type="button"
                  onClick={() => toggleCompare(destination.id)}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                    compared
                      ? 'bg-[#101D2B] text-[#D99B48] border-[#101D2B]'
                      : 'bg-white text-[#101D2B] border-[#101D2B]/20 hover:bg-[#E9E9E5]'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5" />
                  {compared ? 'In Comparison List' : 'Add to Compare'}
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('map')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#101D2B] border border-[#101D2B]/20 hover:bg-[#E9E9E5] text-xs font-semibold transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#244C3B]" />
                  Explore on India Map
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 space-y-14">
        {/* NEW SECTION: Enriched Internet Travel Guide & Connectivity Hubs (Data supplemented beyond CSV) */}
        <section className="bg-white border border-[#101D2B]/12 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#101D2B]/10 pb-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B] flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#D99B48]" />
                Enriched Travel Intelligence &amp; Connectivity Guide (Supplemented from Internet &amp; Wikipedia)
              </span>
              <h2 className="font-serif-display text-3xl font-bold text-[#101D2B] mt-1">
                Complete Travel Guide for {destination.name}
              </h2>
            </div>

            <a
              href={liveEnriched.wikiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F8F7F3] border border-[#101D2B]/15 text-xs font-semibold text-[#101D2B] hover:bg-[#101D2B] hover:text-[#F8F7F3] transition-colors shrink-0"
            >
              <span>Wikipedia Article ({liveEnriched.wikiTitle})</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
            <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#101D2B]/10 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[#244C3B] uppercase tracking-wider">
                <Plane className="w-4 h-4 text-[#D99B48]" />
                <span>Nearest Airport Hub</span>
              </div>
              <p className="text-[#101D2B] font-semibold text-sm">
                {liveEnriched.nearestAirport}
              </p>
              <p className="text-[#101D2B]/65">
                Primary aviation gateway serving {destination.district} district &amp; {destination.state}.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#101D2B]/10 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[#244C3B] uppercase tracking-wider">
                <Train className="w-4 h-4 text-[#D99B48]" />
                <span>Nearest Railway Junction</span>
              </div>
              <p className="text-[#101D2B] font-semibold text-sm">
                {liveEnriched.nearestRailway}
              </p>
              <p className="text-[#101D2B]/65">
                Indian Railways railhead with taxi and state transport connections to {destination.name}.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#101D2B]/10 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[#244C3B] uppercase tracking-wider">
                <Navigation className="w-4 h-4 text-[#D99B48]" />
                <span>Highway &amp; Road Corridor</span>
              </div>
              <p className="text-[#101D2B] font-semibold text-sm">
                {liveEnriched.highwayAccess}
              </p>
              <p className="text-[#101D2B]/65">
                Primary dataset transport mode: <strong>{destination.primaryTransportMode || 'Road'}</strong>.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#101D2B]/10 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[#244C3B] uppercase tracking-wider">
                <Compass className="w-4 h-4 text-[#D99B48]" />
                <span>Terrain &amp; Visiting Window</span>
              </div>
              <p className="text-[#101D2B] font-semibold text-sm">
                {liveEnriched.idealMonths}
              </p>
              <p className="text-[#101D2B]/65">
                {liveEnriched.terrainType} · Hours: {liveEnriched.visitingHours}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#101D2B] text-[#F8F7F3] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-[#D99B48] font-bold uppercase tracking-wider block">
                Traveller Advisory &amp; Insider Tips for {destination.name}
              </span>
              <p className="text-[#F8F7F3]/85 leading-relaxed">
                {liveEnriched.travelTips}
              </p>
            </div>
            <div className="font-mono text-[#D99B48] shrink-0 text-right">
              <div>GPS: {geo.lat.toFixed(4)}° N</div>
              <div>{geo.lng.toFixed(4)}° E</div>
            </div>
          </div>
        </section>

        {/* Section 1: Tourism Statistics & Charts for this Destination */}
        <section className="space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
              Historical Performance ({destination.yearsCovered[0]}–{destination.yearsCovered[destination.yearsCovered.length - 1]})
            </span>
            <h2 className="font-serif-display text-3xl font-bold text-[#101D2B] mt-1">
              Tourism Statistics for {destination.name}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-[#101D2B]/10">
              <h3 className="text-sm font-semibold text-[#101D2B] mb-4">
                Yearly Tourist Visits Trend
              </h3>
              <div className="h-60">
                <Line
                  data={yearlyChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom' } },
                  }}
                />
              </div>
            </div>

            <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-[#101D2B]/10">
              <h3 className="text-sm font-semibold text-[#101D2B] mb-4">
                Monthly Seasonality Distribution
              </h3>
              <div className="h-60">
                <Bar
                  data={monthlyChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                  }}
                />
              </div>
            </div>

            <div className="lg:col-span-3 bg-white p-5 rounded-2xl border border-[#101D2B]/10 flex flex-col justify-between">
              <h3 className="text-sm font-semibold text-[#101D2B] mb-2">
                Domestic vs Foreign Split
              </h3>
              <div className="h-44 flex items-center justify-center">
                <Doughnut
                  data={splitChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom' } },
                  }}
                />
              </div>
              <div className="pt-3 border-t border-[#101D2B]/10 text-xs flex justify-between font-mono">
                <span>Dom: {formatNumber(destination.domesticTourists)}</span>
                <span>For: {formatNumber(destination.foreignTourists)}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Estimated Expenses & Travel Information */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Interactive Expense Calculator for this destination */}
          <div className="lg:col-span-6 bg-white border border-[#101D2B]/12 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <Wallet className="w-5 h-5 text-[#244C3B]" />
              <div>
                <h3 className="font-serif-display text-2xl font-bold text-[#101D2B]">
                  Estimated Expenses Calculator
                </h3>
                <p className="text-xs text-[#101D2B]/65">
                  Calculated using {destination.name}’s verified dataset daily spending and entry fee records
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
              <div>
                <label className="block font-semibold text-[#101D2B]/70 mb-1">Tourist Category</label>
                <select
                  value={touristTypeEstimate}
                  onChange={(e) => setTouristTypeEstimate(e.target.value as 'Domestic' | 'Foreign')}
                  className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-3 py-2 font-semibold"
                >
                  <option value="Domestic">Domestic Tourist</option>
                  <option value="Foreign">Foreign Tourist</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#101D2B]/70 mb-1">
                  Duration (Days): <span className="font-mono">{stayDaysEstimate}</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={stayDaysEstimate}
                  onChange={(e) => setStayDaysEstimate(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#101D2B]/70 mb-1">
                  Travellers: <span className="font-mono">{travellersEstimate}</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={travellersEstimate}
                  onChange={(e) => setTravellersEstimate(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-[#F8F7F3] border border-[#101D2B]/15 rounded-lg px-3 py-2 font-mono"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#101D2B]/10 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#101D2B]/70">Dataset Avg Daily Spend ({touristTypeEstimate}):</span>
                <span className="font-mono font-semibold">{formatINR(dailySpendRate)} / person / day</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#101D2B]/70">Dataset Entry Fee ({touristTypeEstimate}):</span>
                <span className="font-mono font-semibold">{formatINR(entryFeeRate)} / person</span>
              </div>
              <div className="pt-2 border-t border-[#101D2B]/10 flex items-center justify-between text-sm font-bold text-[#244C3B]">
                <span>Estimated Total Trip Cost ({travellersEstimate} pax, {stayDaysEstimate} days):</span>
                <span className="font-mono text-lg">{formatINR(estimatedTotalSpend)}</span>
              </div>
            </div>
          </div>

          {/* Accommodation, Transport & Enriched Data Summary */}
          <div className="lg:col-span-6 bg-white border border-[#101D2B]/12 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Info className="w-5 h-5 text-[#D99B48]" />
              <div>
                <h3 className="font-serif-display text-2xl font-bold text-[#101D2B]">
                  Accommodation, Connectivity &amp; Heritage Context
                </h3>
                <p className="text-xs text-[#101D2B]/65">
                  Combining empirical CSV records with verified Wikipedia &amp; regional transit data
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-[#101D2B]/80">
              <div className="p-3 rounded-xl bg-[#F8F7F3] border border-[#101D2B]/10">
                <strong className="text-[#101D2B] block mb-0.5">Accommodation &amp; Stay Facilities:</strong>
                Recorded visitor stays in {destination.name} utilize <span className="font-semibold text-[#244C3B]">{destination.stayFacilities.join(', ') || 'Hotels, Resorts & Homestays'}</span> (Primary mode: {destination.primaryStayFacility || 'Hotel'}). Average visitor stay duration is <strong>{destination.avgStayDays} days</strong>.
              </div>

              <div className="p-3 rounded-xl bg-[#F8F7F3] border border-[#101D2B]/10">
                <strong className="text-[#101D2B] block mb-0.5">Multi-Modal Transit &amp; Access:</strong>
                Recorded arrivals use <span className="font-semibold text-[#244C3B]">{destination.transportModes.join(', ')}</span>. Nearest air hub: <strong>{liveEnriched.nearestAirport}</strong>; Nearest railhead: <strong>{liveEnriched.nearestRailway}</strong>; Road corridor: <strong>{liveEnriched.highwayAccess}</strong>.
              </div>

              <div className="p-3 rounded-xl bg-[#F8F7F3] border border-[#101D2B]/10">
                <strong className="text-[#101D2B] block mb-0.5">Category &amp; Geolocation Context:</strong>
                {categoryTheme.description} Geolocation verified at <span className="font-mono font-semibold">{geo.lat.toFixed(4)}° N, {geo.lng.toFixed(4)}° E</span> ({geo.note}).
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Historical CSV Records Table for this Destination */}
        <section className="bg-white border border-[#101D2B]/12 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-[#101D2B]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-serif-display text-2xl font-bold text-[#101D2B]">
                Underlying CSV Records for {destination.name} ({destination.recordCount} rows)
              </h3>
              <p className="text-xs text-[#101D2B]/65">
                Complete chronological breakdown by Year, Month, and Tourist Type directly from the dataset
              </p>
            </div>
          </div>

          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#101D2B] text-[#F8F7F3] sticky top-0">
                <tr>
                  <th className="py-3 px-4 font-semibold">Year</th>
                  <th className="py-3 px-4 font-semibold">Month</th>
                  <th className="py-3 px-4 font-semibold">Tourist Type</th>
                  <th className="py-3 px-4 font-semibold text-right">Tourist Count</th>
                  <th className="py-3 px-4 font-semibold text-right">Avg Stay</th>
                  <th className="py-3 px-4 font-semibold text-right">Avg Daily Spend</th>
                  <th className="py-3 px-4 font-semibold text-right">Entry Fee</th>
                  <th className="py-3 px-4 font-semibold text-right">Rating</th>
                  <th className="py-3 px-4 font-semibold">Transport</th>
                  <th className="py-3 px-4 font-semibold">Stay Facility</th>
                  <th className="py-3 px-4 font-semibold">Season</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101D2B]/10">
                {[...destination.records]
                  .sort((a, b) => b.year - a.year)
                  .map((r, idx) => (
                    <tr key={idx} className="hover:bg-[#F8F7F3]">
                      <td className="py-2.5 px-4 font-mono">{r.year}</td>
                      <td className="py-2.5 px-4">{r.month}</td>
                      <td className="py-2.5 px-4">
                        <span
                          className={`font-medium ${
                            r.touristType === 'Foreign' ? 'text-[#D99B48]' : 'text-[#244C3B]'
                          }`}
                        >
                          {r.touristType}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums">
                        {formatNumber(r.touristCount)}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums">
                        {r.avgStayDays !== null ? `${r.avgStayDays}d` : 'N/A'}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums">
                        {formatINR(r.avgDailySpend)}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums">
                        {formatINR(r.entryFee)}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums font-semibold">
                        {r.visitorRating !== null ? `★ ${r.visitorRating.toFixed(1)}` : 'N/A'}
                      </td>
                      <td className="py-2.5 px-4">{r.transportMode || 'N/A'}</td>
                      <td className="py-2.5 px-4">{r.stayFacility || 'N/A'}</td>
                      <td className="py-2.5 px-4">{r.tourismSeason || 'N/A'}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 4: Related & Regional Destinations */}
        <section className="space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
              Continue Exploring
            </span>
            <h2 className="font-serif-display text-3xl font-bold text-[#101D2B] mt-1">
              Related &amp; Regional Destinations
            </h2>
            <p className="text-xs text-[#101D2B]/65 mt-0.5">
              Destinations sharing the same state/district ({destination.state}) or landscape category ({destination.category}) in the dataset.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...sameDistrictOrState, ...sameCategory].slice(0, 6).map((rel) => (
              <DestinationCard key={rel.id} destination={rel} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
