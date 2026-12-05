import React, { useState, useMemo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import {
  Search,
  Sparkles,
  Star,
  ArrowUpRight,
  Info,
  RotateCcw,
  Layers,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  UNIQUE_DESTINATIONS,
  ALL_STATES,
  ALL_CATEGORIES,
  STATE_SUMMARIES,
  formatINR,
  formatCompactNumber,
} from '../utils/dataUtils';
import {
  STATE_COORDINATES,
  getDestinationGeo,
} from '../data/geoCoordinates';
import {
  getDestinationPhotoUrl,
  getDestinationArtworkDataUri,
} from '../utils/destinationVisuals';

const MapViewportController: React.FC<{ center: [number, number]; zoom: number }> = ({
  center,
  zoom,
}) => {
  const map = useMap();
  React.useEffect(() => {
    map.flyTo(center, zoom, { duration: 1.1 });
  }, [center, zoom, map]);
  return null;
};

export const IndiaMapPage: React.FC = () => {
  const { navigateTo, addDestinationToTrip } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [hiddenGemFilter, setHiddenGemFilter] = useState<'All' | 'Yes' | 'No'>('All');
  const [activeDestId, setActiveDestId] = useState<string | null>(null);

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return UNIQUE_DESTINATIONS.filter((d) => {
      if (q) {
        const hit =
          d.name.toLowerCase().includes(q) ||
          d.state.toLowerCase().includes(q) ||
          d.district.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (selectedState !== 'All' && d.state !== selectedState) return false;
      if (selectedCategory !== 'All' && d.category !== selectedCategory) return false;
      if (hiddenGemFilter === 'Yes' && !d.hiddenGem) return false;
      if (hiddenGemFilter === 'No' && d.hiddenGem) return false;
      return true;
    });
  }, [searchQuery, selectedState, selectedCategory, hiddenGemFilter]);

  const mapViewport = useMemo((): { center: [number, number]; zoom: number } => {
    if (activeDestId) {
      const target = UNIQUE_DESTINATIONS.find((d) => d.id === activeDestId);
      if (target) {
        const geo = getDestinationGeo(target.name, target.district, target.state);
        return { center: [geo.lat, geo.lng], zoom: 9 };
      }
    }
    if (selectedState !== 'All' && STATE_COORDINATES[selectedState]) {
      const st = STATE_COORDINATES[selectedState];
      return { center: [st.lat, st.lng], zoom: st.zoom };
    }
    return { center: [22.35, 79.0], zoom: 5 };
  }, [selectedState, activeDestId]);

  const activeDest = useMemo(() => {
    if (!activeDestId) return filteredDestinations[0] || null;
    return (
      filteredDestinations.find((d) => d.id === activeDestId) ||
      filteredDestinations[0] ||
      null
    );
  }, [activeDestId, filteredDestinations]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Data Precision Notice */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#101D2B]/10 pb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
            Spatial Tourism Explorer · Leaflet + OpenStreetMap
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#101D2B] mt-1">
            Explore India Interactive Map
          </h1>
          <p className="text-sm text-[#101D2B]/70 mt-1 max-w-2xl">
            Explore all {UNIQUE_DESTINATIONS.length} destinations across {ALL_STATES.length} states and union territories. Click any marker or state summary to inspect real Wikimedia photographs, visitor statistics, and daily budgets.
          </p>
        </div>

        <div className="bg-white border border-[#101D2B]/12 rounded-xl p-3 max-w-md flex items-start gap-2.5 text-xs text-[#101D2B]/75">
          <Info className="w-4 h-4 text-[#D99B48] shrink-0 mt-0.5" />
          <span>
            <strong>Verified GPS Geolocation:</strong> Every destination marker is plotted using verified landmark GPS coordinates supplemented from the Wikipedia GeoData API alongside State and District records.
          </span>
        </div>
      </div>

      {/* Filters Row */}
      <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-[#101D2B]/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setActiveDestId(null);
            }}
            placeholder="Search destination or district..."
            className="w-full pl-9 pr-3 py-2.5 bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl"
          />
        </div>

        <select
          value={selectedState}
          onChange={(e) => {
            setSelectedState(e.target.value);
            setActiveDestId(null);
          }}
          className="bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2.5 font-medium"
        >
          <option value="All">All 21 States &amp; UTs (Full India View)</option>
          {ALL_STATES.map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>

        <select
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setActiveDestId(null);
          }}
          className="bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2.5 font-medium"
        >
          <option value="All">All 9 Categories</option>
          {ALL_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          value={hiddenGemFilter}
          onChange={(e) => {
            setHiddenGemFilter(e.target.value as 'All' | 'Yes' | 'No');
            setActiveDestId(null);
          }}
          className="bg-[#F8F7F3] border border-[#101D2B]/15 rounded-xl px-3 py-2.5 font-medium"
        >
          <option value="All">All Markers ({UNIQUE_DESTINATIONS.length})</option>
          <option value="Yes">Hidden Gems Only (Golden Markers)</option>
          <option value="No">Major Landmarks Only (Forest Green)</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setSelectedState('All');
            setSelectedCategory('All');
            setHiddenGemFilter('All');
            setActiveDestId(null);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#101D2B] text-[#F8F7F3] font-semibold hover:bg-[#244C3B] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Map View
        </button>
      </div>

      {/* Main Split View: Map Canvas (8 cols) + Destination Sidebar (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Map Container */}
        <div className="lg:col-span-8 bg-white border border-[#101D2B]/15 rounded-2xl overflow-hidden shadow-md flex flex-col">
          <div className="px-4 py-3 bg-[#101D2B] text-[#F8F7F3] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#D99B48] inline-block border border-white" />
                Hidden Gem ({filteredDestinations.filter((d) => d.hiddenGem).length})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#244C3B] inline-block border border-white" />
                Major Landmark ({filteredDestinations.filter((d) => !d.hiddenGem).length})
              </span>
            </div>
            <span className="font-mono text-[#D99B48]">
              {filteredDestinations.length} Active Markers
            </span>
          </div>

          <div className="h-[540px] w-full relative">
            <MapContainer
              center={mapViewport.center}
              zoom={mapViewport.zoom}
              scrollWheelZoom={true}
              className="w-full h-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapViewportController center={mapViewport.center} zoom={mapViewport.zoom} />

              {filteredDestinations.map((dest) => {
                const geo = getDestinationGeo(dest.name, dest.district, dest.state);
                const isSelected = activeDest?.id === dest.id;
                return (
                  <CircleMarker
                    key={dest.id}
                    center={[geo.lat, geo.lng]}
                    radius={isSelected ? 11 : dest.hiddenGem ? 8 : 7}
                    pathOptions={{
                      fillColor: dest.hiddenGem ? '#D99B48' : '#244C3B',
                      fillOpacity: 0.92,
                      color: isSelected ? '#101D2B' : '#F8F7F3',
                      weight: isSelected ? 3 : 1.5,
                    }}
                    eventHandlers={{
                      click: () => setActiveDestId(dest.id),
                    }}
                  >
                    <Popup>
                      <div className="overflow-hidden rounded-t-xl">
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
                          className="w-full h-28 object-cover"
                        />
                      </div>
                      <div className="p-3.5 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold uppercase tracking-wider text-[#244C3B]">
                            {dest.category} · {dest.state}
                          </span>
                          {dest.avgRating && (
                            <span className="font-mono font-bold text-[#101D2B]">
                              ★ {dest.avgRating.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <div>
                          <h4 className="font-serif-display text-lg font-bold text-[#101D2B] leading-tight">
                            {dest.name}
                          </h4>
                          <p className="text-[11px] text-[#101D2B]/65">
                            District: {dest.district} · {dest.hiddenGem ? 'Hidden Gem' : 'Landmark'}
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#101D2B]/10">
                          <div>
                            <span className="text-[#101D2B]/55 block">Avg Daily Spend</span>
                            <span className="font-mono font-semibold">
                              {formatINR(dest.avgDailySpend)}
                            </span>
                          </div>
                          <div>
                            <span className="text-[#101D2B]/55 block">Visits</span>
                            <span className="font-mono font-semibold">
                              {formatCompactNumber(dest.totalTourists)}
                            </span>
                          </div>
                        </div>
                        <div className="pt-2 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => addDestinationToTrip(dest.id)}
                            className="px-2.5 py-1.5 rounded bg-[#E9E9E5] text-[#101D2B] font-semibold hover:bg-[#244C3B] hover:text-white transition-colors"
                          >
                            + Add to Trip
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              navigateTo('destination-detail', { destinationId: dest.id })
                            }
                            className="px-3 py-1.5 rounded bg-[#101D2B] text-[#F8F7F3] font-semibold hover:bg-[#D99B48] hover:text-[#101D2B] transition-colors"
                          >
                            View Details →
                          </button>
                        </div>
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          </div>
        </div>

        {/* Right Sidebar: Selected Preview + Scrollable Destination List */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          {activeDest && (
            <div className="bg-[#101D2B] text-[#F8F7F3] rounded-2xl overflow-hidden border border-[#101D2B]">
              <div className="h-36 relative bg-[#101D2B]">
                <img
                  src={getDestinationPhotoUrl(
                    activeDest.name,
                    activeDest.category,
                    activeDest.state,
                    0
                  )}
                  alt={activeDest.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src =
                      getDestinationArtworkDataUri(
                        activeDest.name,
                        activeDest.category,
                        activeDest.state,
                        0
                      );
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101D2B] via-transparent to-transparent" />
              </div>
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#D99B48] font-semibold uppercase tracking-wider">
                    Active Map Selection
                  </span>
                  {activeDest.hiddenGem && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#244C3B] text-[#F8F7F3] text-[11px]">
                      <Sparkles className="w-3 h-3 text-[#D99B48]" />
                      Hidden Gem
                    </span>
                  )}
                </div>
                <h3 className="font-serif-display text-2xl font-bold text-[#F8F7F3]">
                  {activeDest.name}
                </h3>
                <p className="text-xs text-[#F8F7F3]/75">
                  {activeDest.district} District, {activeDest.state} · Category: {activeDest.category}
                </p>
                <p className="text-[11px] text-[#F8F7F3]/70 line-clamp-2">
                  {activeDest.enrichedData.summary}
                </p>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#F8F7F3]/15 text-xs">
                <div>
                  <span className="text-[#F8F7F3]/55 block">Rating</span>
                  <span className="font-mono font-bold text-[#D99B48] flex items-center gap-1">
                    <Star className="w-3 h-3 fill-[#D99B48]" />
                    {activeDest.avgRating?.toFixed(2) || 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-[#F8F7F3]/55 block">Daily Spend</span>
                  <span className="font-mono font-semibold">
                    {formatINR(activeDest.avgDailySpend)}
                  </span>
                </div>
                <div>
                  <span className="text-[#F8F7F3]/55 block">Best Season</span>
                  <span className="font-semibold text-[#F8F7F3]">
                    {activeDest.bestSeason || 'All Year'}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    navigateTo('destination-detail', { destinationId: activeDest.id })
                  }
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D99B48] text-[#101D2B] text-xs font-semibold hover:bg-[#F8F7F3] transition-colors"
                >
                  Open Full Dossier
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
              </div>
            </div>
          )}

          {/* Scrollable Directory linked to Map */}
          <div className="bg-white border border-[#101D2B]/12 rounded-2xl overflow-hidden flex-1 flex flex-col max-h-[360px]">
            <div className="px-4 py-3 bg-[#E9E9E5]/70 border-b border-[#101D2B]/10 flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#244C3B]" />
                Filtered Destinations ({filteredDestinations.length})
              </span>
              <span className="text-[11px] text-[#101D2B]/60">Click to focus map</span>
            </div>
            <div className="overflow-y-auto divide-y divide-[#101D2B]/10">
              {filteredDestinations.map((dest) => {
                const isSelected = activeDest?.id === dest.id;
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => setActiveDestId(dest.id)}
                    className={`w-full px-4 py-2.5 text-left transition-colors flex items-center justify-between gap-2 text-xs ${
                      isSelected ? 'bg-[#244C3B] text-[#F8F7F3]' : 'hover:bg-[#F8F7F3]'
                    }`}
                  >
                    <div>
                      <span className="font-semibold block">{dest.name}</span>
                      <span
                        className={`text-[11px] ${
                          isSelected ? 'text-[#F8F7F3]/75' : 'text-[#101D2B]/60'
                        }`}
                      >
                        {dest.district}, {dest.state} · {dest.category}
                      </span>
                    </div>
                    <div className="text-right shrink-0 font-mono">
                      <span className={isSelected ? 'text-[#D99B48] font-bold' : 'text-[#101D2B]'}>
                        ★ {dest.avgRating?.toFixed(1) || 'N/A'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* State-Level Quick Jump Grid */}
      <section className="space-y-4 pt-4">
        <h2 className="font-serif-display text-2xl font-bold text-[#101D2B]">
          State-Level Exploration ({STATE_SUMMARIES.length} States &amp; Union Territories)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {STATE_SUMMARIES.map((st) => (
            <button
              key={st.state}
              type="button"
              onClick={() => {
                setSelectedState(st.state);
                setActiveDestId(null);
              }}
              className={`p-3 rounded-xl border text-left transition-all text-xs ${
                selectedState === st.state
                  ? 'bg-[#101D2B] text-[#F8F7F3] border-[#101D2B]'
                  : 'bg-white text-[#101D2B] border-[#101D2B]/12 hover:border-[#244C3B]'
              }`}
            >
              <span className="font-semibold block truncate">{st.state}</span>
              <span
                className={`text-[11px] font-mono ${
                  selectedState === st.state ? 'text-[#D99B48]' : 'text-[#101D2B]/60'
                }`}
              >
                {st.uniqueDestinations} dests · {st.hiddenGemsCount} gems
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
