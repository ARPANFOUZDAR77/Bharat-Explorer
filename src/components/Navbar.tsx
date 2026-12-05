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
  Home,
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
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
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
    <>
      <header className="sticky top-0 z-40 w-full max-w-[100vw] overflow-x-hidden bg-[#101D2B]/95 backdrop-blur-md text-[#F8F7F3] border-b border-[#F8F7F3]/10 no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-2 text-left group min-w-0 shrink"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#244C3B] border border-[#D99B48]/40 flex items-center justify-center text-[#D99B48] font-serif-display font-bold text-lg sm:text-xl shrink-0">
              B
            </div>
            <span className="font-serif-display font-bold tracking-wider text-base sm:text-xl text-[#F8F7F3] group-hover:text-[#D99B48] transition-colors truncate">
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

          {/* Right Actions: Surprise Me + Favorites + Prominent Mobile Menu Button */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSurpriseModalOpen(true)}
              title="Surprise Me!"
              className="inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-lg text-xs font-semibold bg-[#244C3B] text-[#F8F7F3] border border-[#D99B48]/40 hover:bg-[#D99B48] hover:text-[#101D2B] transition-colors whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#D99B48]" />
              <span className="hidden sm:inline">Surprise Me!</span>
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

            {/* Prominent Mobile & Tablet Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="xl:hidden inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#D99B48] text-[#101D2B] font-semibold text-xs shadow-sm hover:bg-[#F8F7F3] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Horizontal Quick-Access Scroll Bar */}
        <div className="xl:hidden border-t border-[#F8F7F3]/10 bg-[#101D2B] px-3 py-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 w-max">
            {primaryLinks.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#D99B48] text-[#101D2B] font-semibold'
                      : 'bg-[#F8F7F3]/8 text-[#F8F7F3]/85 hover:bg-[#F8F7F3]/15'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
                        active ? 'bg-[#101D2B] text-[#F8F7F3]' : 'bg-[#244C3B] text-[#D99B48]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full Mobile & Tablet Menu Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-[#101D2B] border-t border-[#F8F7F3]/15 px-3 sm:px-4 pt-3 pb-5 shadow-2xl">
            <div className="flex items-center justify-between mb-2.5 px-1">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[#D99B48]">
                All Platform Sections
              </span>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSurpriseModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#244C3B] text-[#F8F7F3] border border-[#D99B48]/40 text-[11px] font-semibold"
              >
                <Shuffle className="w-3 h-3 text-[#D99B48]" />
                <span>Surprise Me!</span>
              </button>
            </div>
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
                    <span className="truncate">{item.label}</span>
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
                <Heart className="w-4 h-4 shrink-0" />
                <span className="truncate">Favorites ({favorites.length})</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Fixed Mobile Bottom Navigation Bar for 1-Thumb Access */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#101D2B]/98 backdrop-blur-md border-t border-[#F8F7F3]/15 text-[#F8F7F3] px-2 py-1.5 flex items-center justify-around no-print">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium ${
            currentPage === 'home' ? 'text-[#D99B48] font-semibold' : 'text-[#F8F7F3]/70'
          }`}
        >
          <Home className="w-4 h-4" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => handleNav('explore')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium ${
            currentPage === 'explore' ? 'text-[#D99B48] font-semibold' : 'text-[#F8F7F3]/70'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Explore</span>
        </button>

        <button
          type="button"
          onClick={() => handleNav('hidden-gems')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium ${
            currentPage === 'hidden-gems' ? 'text-[#D99B48] font-semibold' : 'text-[#F8F7F3]/70'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Gems</span>
        </button>

        <button
          type="button"
          onClick={() => handleNav('map')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium ${
            currentPage === 'map' ? 'text-[#D99B48] font-semibold' : 'text-[#F8F7F3]/70'
          }`}
        >
          <MapIcon className="w-4 h-4" />
          <span>Map</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium ${
            mobileMenuOpen ? 'text-[#D99B48] font-semibold' : 'text-[#F8F7F3]/70'
          }`}
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          <span>Menu</span>
        </button>
      </nav>
    </>
  );
};
