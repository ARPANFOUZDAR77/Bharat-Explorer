import React from 'react';
import { useApp } from '../context/AppContext';
import { DATASET_OVERVIEW, ALL_CATEGORIES } from '../utils/dataUtils';

export const Footer: React.FC = () => {
  const { navigateTo, setSurpriseModalOpen } = useApp();

  return (
    <footer className="bg-[#101D2B] text-[#F8F7F3] border-t border-[#F8F7F3]/10 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Column 1-2: Brand & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#244C3B] border border-[#D99B48]/40 flex items-center justify-center text-[#D99B48] font-serif-display font-bold text-xl">
                B
              </div>
              <div>
                <span className="font-serif-display font-bold tracking-wider text-xl text-[#F8F7F3] block">
                  BHARAT EXPLORER
                </span>
                <span className="text-xs text-[#D99B48] tracking-wide">
                  Discover India. Explore Beyond the Ordinary.
                </span>
              </div>
            </div>
            <p className="text-sm text-[#F8F7F3]/70 leading-relaxed max-w-md">
              A comprehensive Indian tourism discovery, interactive mapping, travel budget planning, and empirical tourism data analytics platform built directly from the verified India Tourism Dataset ({DATASET_OVERVIEW.totalRecords.toLocaleString()} records across {DATASET_OVERVIEW.uniqueDestinations} unique destinations in {DATASET_OVERVIEW.uniqueStates} states &amp; union territories).
            </p>
            <div className="pt-2 text-xs text-[#F8F7F3]/55 font-mono">
              Dataset Coverage: {DATASET_OVERVIEW.minYear}–{DATASET_OVERVIEW.maxYear} · {DATASET_OVERVIEW.hiddenGemsCount} Verified Hidden Gems
            </div>
          </div>

          {/* Column 3: Discovery & Planning */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#D99B48] mb-4">
              Discovery &amp; Planning
            </h4>
            <ul className="space-y-2.5 text-sm text-[#F8F7F3]/75">
              <li>
                <button type="button" onClick={() => navigateTo('explore')} className="hover:text-[#D99B48] transition-colors">
                  Explore All {DATASET_OVERVIEW.uniqueDestinations} Destinations
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('hidden-gems')} className="hover:text-[#D99B48] transition-colors">
                  Hidden Gems of India ({DATASET_OVERVIEW.hiddenGemsCount})
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('map')} className="hover:text-[#D99B48] transition-colors">
                  Interactive India Map
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('trip-planner')} className="hover:text-[#D99B48] transition-colors">
                  Multi-Destination Trip Planner
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('budget-explorer')} className="hover:text-[#D99B48] transition-colors">
                  Travel Budget Explorer
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setSurpriseModalOpen(true)} className="hover:text-[#D99B48] transition-colors">
                  Surprise Me! Random Explorer
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Categories */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#D99B48] mb-4">
              Explore by Category
            </h4>
            <ul className="space-y-2 text-sm text-[#F8F7F3]/75">
              {ALL_CATEGORIES.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => navigateTo('explore', { preset: { category: cat } })}
                    className="hover:text-[#D99B48] transition-colors"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 5: Analytics & Platform */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#D99B48] mb-4">
              Analytics &amp; Intelligence
            </h4>
            <ul className="space-y-2.5 text-sm text-[#F8F7F3]/75">
              <li>
                <button type="button" onClick={() => navigateTo('analytics')} className="hover:text-[#D99B48] transition-colors">
                  Tourism Analytics Dashboard
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('statistics')} className="hover:text-[#D99B48] transition-colors">
                  Tourism Statistical Reports
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('compare')} className="hover:text-[#D99B48] transition-colors">
                  Side-by-Side Comparison
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('favorites')} className="hover:text-[#D99B48] transition-colors">
                  Saved Favorites
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('about')} className="hover:text-[#D99B48] transition-colors">
                  About, Methodology &amp; Disclaimer
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Creator Credit Bar */}
        <div className="mt-12 pt-8 border-t border-[#F8F7F3]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F8F7F3]/65">
          <div>
            <p className="font-medium text-[#F8F7F3]">
              Made with ❤️ for India by Arpan.
            </p>
            <p className="mt-1 text-[#F8F7F3]/50">
              Disclaimer: BHARAT EXPLORER is an independent tourism discovery and analytics project, not an official government website.
            </p>
          </div>
          <div className="text-right font-mono text-[#F8F7F3]/50">
            Source: India_Tourism_Dataset.csv · Offline-Ready Architecture
          </div>
        </div>
      </div>
    </footer>
  );
};
