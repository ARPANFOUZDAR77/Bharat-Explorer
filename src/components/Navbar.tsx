import React, { useState } from 'react';
import {
  Compass,
  Sparkles,
  Map as MapIcon,
  Calendar,
  Wallet,
  Scale,
  BarChart3,
  FileSpreadsheet,
  Heart,
  Shuffle,
  Info,
  Menu,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageRoute } from '../types/tourism';

export const Navbar: React.FC = () => {
  const {
    currentPage,
    navigateTo,
    favorites,
    compareList,
    setSurpriseModalOpen,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const primaryLinks: { id: PageRoute; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: <Compass className="w-4 h-4" /> },
    { id: 'explore', label: 'Destinations', icon: <Compass className="w-4 h-4" /> },
    { id: 'hidden-gems', label: 'Hidden Gems', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'map', label: 'India Map', icon: <MapIcon className="w-4 h-4" /> },
    { id: 'trip-planner', label: 'Trip Planner', icon: <Calendar className="w-4 h-4" /> },
    { id: 'budget-explorer', label: 'Budget', icon: <Wallet className="w-4 h-4" /> },
    { id: 'compare', label: 'Compare', icon: <Scale className="w-4 h-4" />, badge: compareList.length },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'statistics', label: 'Reports', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'about', label: 'About', icon: <Info className="w-4 h-4" /> },
  ];

  const handleNav = (route: PageRoute) => {
    navigateTo(route);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#101D2B]/95 backdrop-blur-md text-[#F8F7F3] border-b border-[#F8F7F3]/10 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left group shrink-0"
        >
          <div className="w-9 h-9 rounded-lg bg-[#244C3B] border border-[#D99B48]/40 flex items-center justify-center text-[#D99B48] font-serif-display font-bold text-xl">
            B
          </div>
          <span className="font-serif-display font-bold tracking-wider text-xl text-[#F8F7F3] group-hover:text-[#D99B48] transition-colors">
            BHARAT EXPLORER
          </span>
        </button>

        {/* Desktop Nav Links */}
        <nav className="hidden xl:flex items-center gap-1">
          {primaryLinks.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  active
                    ? 'bg-[#D99B48] text-[#101D2B] font-semibold'
                    : 'text-[#F8F7F3]/80 hover:text-[#F8F7F3] hover:bg-[#F8F7F3]/10'
                }`}
              >
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] font-mono tabular-nums ${
                      active ? 'bg-[#101D2B] text-[#F8F7F3]' : 'bg-[#244C3B] text-[#D99B48]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions: Surprise Me + Favorites */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSurpriseModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#244C3B] text-[#F8F7F3] border border-[#D99B48]/40 hover:bg-[#D99B48] hover:text-[#101D2B] transition-colors whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#D99B48] group-hover:text-[#101D2B]" />
            <span>Surprise Me!</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('favorites')}
            title="Saved Favorites"
            className={`relative p-2 rounded-lg border transition-colors ${
              currentPage === 'favorites'
                ? 'bg-[#D99B48] text-[#101D2B] border-[#D99B48]'
                : 'border-[#F8F7F3]/15 text-[#F8F7F3]/85 hover:bg-[#F8F7F3]/10'
            }`}
          >
            <Heart className="w-4 h-4" />
            {favorites.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#D99B48] text-[#101D2B] text-[10px] font-mono font-bold flex items-center justify-center tabular-nums">
                {favorites.length}
              </span>
            )}
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 rounded-lg border border-[#F8F7F3]/15 text-[#F8F7F3] hover:bg-[#F8F7F3]/10"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-[#101D2B] border-b border-[#F8F7F3]/15 px-4 pt-3 pb-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {primaryLinks.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium text-left ${
                    active
                      ? 'bg-[#D99B48] text-[#101D2B] font-semibold'
                      : 'bg-[#F8F7F3]/5 text-[#F8F7F3]/85 hover:bg-[#F8F7F3]/10'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="ml-auto px-1.5 py-0.5 rounded bg-[#244C3B] text-[#D99B48] font-mono text-[10px]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('favorites')}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium text-left ${
                currentPage === 'favorites'
                  ? 'bg-[#D99B48] text-[#101D2B] font-semibold'
                  : 'bg-[#F8F7F3]/5 text-[#F8F7F3]/85 hover:bg-[#F8F7F3]/10'
              }`}
            >
              <Heart className="w-4 h-4" />
              <span>Favorites ({favorites.length})</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
