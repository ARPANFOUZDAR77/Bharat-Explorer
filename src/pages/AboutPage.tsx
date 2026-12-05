import React from 'react';
import {
  Compass,
  Database,
  Globe,
  Code2,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { DATASET_OVERVIEW } from '../utils/dataUtils';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { navigateTo } = useApp();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="bg-[#101D2B] text-[#F8F7F3] rounded-3xl p-8 sm:p-12 space-y-4 border border-[#101D2B]">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D99B48]">
          Platform Documentation &amp; Complete Data Architecture
        </span>
        <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#F8F7F3]">
          About BHARAT EXPLORER
        </h1>
        <p className="text-base text-[#F8F7F3]/80 leading-relaxed max-w-3xl">
          <strong>BHARAT EXPLORER</strong> (<em>&ldquo;Discover India. Explore Beyond the Ordinary.&rdquo;</em>) is a comprehensive Indian tourism discovery directory, interactive map, multi-destination travel and budget planner, hidden gem explorer, and empirical tourism analytics platform.
        </p>
        <div className="pt-4 flex flex-wrap items-center gap-4 text-xs text-[#D99B48] font-mono">
          <span>{DATASET_OVERVIEW.totalRecords.toLocaleString()} Verified Records</span>
          <span>·</span>
          <span>{DATASET_OVERVIEW.uniqueDestinations} Unique Destinations</span>
          <span>·</span>
          <span>{DATASET_OVERVIEW.uniqueStates} States &amp; UTs (100% Hidden Gem Coverage)</span>
          <span>·</span>
          <span>{DATASET_OVERVIEW.hiddenGemsCount} Hidden Gems</span>
        </div>
      </div>

      {/* 1. Purpose & How to Use */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#244C3B] font-semibold text-xs uppercase tracking-wider">
            <Compass className="w-4 h-4" />
            <span>1. Purpose of BHARAT EXPLORER</span>
          </div>
          <h2 className="font-serif-display text-2xl font-bold text-[#101D2B]">
            Bridging Travel Discovery &amp; Data Analytics
          </h2>
          <p className="text-xs text-[#101D2B]/75 leading-relaxed">
            BHARAT EXPLORER unifies encyclopedic destination discovery with empirical visitor metrics. Travellers can explore iconic landmarks and verified hidden gems across every state in the dataset, view authentic Wikimedia Commons photography, inspect historical visitor patterns (2015–2025), compare daily spending benchmarks, and build offline-ready itineraries.
          </p>
        </div>

        <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#244C3B] font-semibold text-xs uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4" />
            <span>2. How to Use the Website</span>
          </div>
          <h2 className="font-serif-display text-2xl font-bold text-[#101D2B]">
            Core Workflows
          </h2>
          <ul className="space-y-2 text-xs text-[#101D2B]/75">
            <li>
              <strong>Explore &amp; Hidden Gems:</strong> Search and filter all {DATASET_OVERVIEW.uniqueDestinations} unique destinations and {DATASET_OVERVIEW.hiddenGemsCount} hidden gems across all {DATASET_OVERVIEW.uniqueStates} states by category, season, rating, and daily spend.
            </li>
            <li>
              <strong>Trip &amp; Budget Planner:</strong> Build multi-stop itineraries and compare dataset spending benchmarks against your custom hotel and transport budget.
            </li>
            <li>
              <strong>Compare &amp; Analytics:</strong> Benchmark up to 4 destinations side-by-side across 15 parameters or slice {DATASET_OVERVIEW.totalRecords.toLocaleString()} records across 12 interactive Chart.js charts.
            </li>
          </ul>
        </div>
      </div>

      {/* 3. Dataset Methodology */}
      <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-[#244C3B] font-semibold text-xs uppercase tracking-wider">
          <Database className="w-4 h-4" />
          <span>3. Dataset Methodology &amp; Internet Enrichment</span>
        </div>
        <h2 className="font-serif-display text-2xl font-bold text-[#101D2B]">
          Complete Coverage Across All {DATASET_OVERVIEW.uniqueStates} States &amp; {DATASET_OVERVIEW.totalCategories} Categories
        </h2>
        <p className="text-xs text-[#101D2B]/75 leading-relaxed">
          Built on <code className="font-mono">India_Tourism_Dataset.csv</code> and enriched with verified Wikipedia &amp; Wikimedia Commons data, the platform maintains <strong>{DATASET_OVERVIEW.totalRecords.toLocaleString()} records</strong> across <strong>{DATASET_OVERVIEW.uniqueDestinations} unique destinations</strong> so that every state features both major landmarks and verified hidden gems.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
          <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#101D2B]/10 space-y-1">
            <strong className="text-[#101D2B] block">Unique Destination Deduplication:</strong>
            <span>
              Repeated monthly and yearly rows for the same destination are grouped by <code className="font-mono">Destination_Name</code> into <strong>{DATASET_OVERVIEW.uniqueDestinations} unique destination profiles</strong> with full chronological series.
            </span>
          </div>
          <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#101D2B]/10 space-y-1">
            <strong className="text-[#101D2B] block">Weighted Averages &amp; Split Fees:</strong>
            <span>
              Visitor ratings, average stay durations, entry fees, and daily spending are aggregated using weighted averages alongside complete Domestic and Foreign breakdowns.
            </span>
          </div>
        </div>
      </div>

      {/* 4. Internet Enrichment & 5. Technology Stack */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#244C3B] font-semibold text-xs uppercase tracking-wider">
            <Globe className="w-4 h-4" />
            <span>4. Wikipedia &amp; Wikimedia Commons Integration</span>
          </div>
          <h2 className="font-serif-display text-2xl font-bold text-[#101D2B]">
            100% Real Photography &amp; Travel Logistics
          </h2>
          <ul className="space-y-2 text-xs text-[#101D2B]/75 leading-relaxed">
            <li>
              • <strong>Real Multi-Photo Galleries:</strong> Every destination is paired with authentic photography sourced from Wikimedia Commons and Wikipedia REST APIs.
            </li>
            <li>
              • <strong>Verified GPS Coordinates:</strong> All {DATASET_OVERVIEW.uniqueDestinations} destinations are mapped with precision landmark coordinates on the interactive OpenStreetMap canvas.
            </li>
            <li>
              • <strong>Complete Transit &amp; Visiting Guides:</strong> Every destination dossier includes nearest airport hubs, railway junctions, national highway corridors, visiting hours, ideal travel months, and traveller advisories.
            </li>
          </ul>
        </div>

        <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#244C3B] font-semibold text-xs uppercase tracking-wider">
            <Code2 className="w-4 h-4" />
            <span>5. Technology Stack</span>
          </div>
          <h2 className="font-serif-display text-2xl font-bold text-[#101D2B]">
            Modern Frontend Architecture
          </h2>
          <ul className="space-y-2 text-xs text-[#101D2B]/75">
            <li>• <strong>Core Framework:</strong> React 19 + Vite + TypeScript</li>
            <li>• <strong>Styling &amp; Design:</strong> Tailwind CSS + Editorial Serif/Sans/Mono Typography</li>
            <li>• <strong>Data Visualization:</strong> Chart.js + react-chartjs-2 (12 interactive analytics charts)</li>
            <li>• <strong>Spatial Mapping:</strong> Leaflet + react-leaflet with OpenStreetMap tiles</li>
            <li>• <strong>Live Knowledge Sync:</strong> MediaWiki &amp; Wikimedia Commons API integration</li>
            <li>• <strong>Persistence:</strong> Browser <code className="font-mono">localStorage</code> for Favorites, Comparisons, and Trip Plans</li>
          </ul>
        </div>
      </div>

      {/* 6. Creator Credit & 7. Official Disclaimer */}
      <div className="bg-[#244C3B] text-[#F8F7F3] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#D99B48]">
            <ShieldAlert className="w-4 h-4" />
            <span>Independent Project Disclaimer &amp; Creator Credit</span>
          </div>
          <h3 className="font-serif-display text-2xl font-bold flex items-center gap-2">
            <span>Made with ❤️ for India by Arpan.</span>
          </h3>
          <p className="text-xs text-[#F8F7F3]/80 max-w-2xl leading-relaxed">
            <strong>Disclaimer:</strong> BHARAT EXPLORER is an independent tourism discovery, travel planning, and data visualization project created for educational and analytical exploration. It is <strong>not</strong> an official government website and is not affiliated with the Ministry of Tourism, Government of India.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigateTo('explore')}
          className="px-5 py-3 rounded-xl bg-[#D99B48] text-[#101D2B] text-xs font-bold hover:bg-[#F8F7F3] transition-colors shrink-0"
        >
          Start Exploring India →
        </button>
      </div>
    </div>
  );
};
