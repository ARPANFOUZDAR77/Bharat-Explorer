import React, { useState, useMemo } from 'react';
import { Heart, Search, Trash2, Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DESTINATION_BY_ID } from '../utils/dataUtils';
import { DestinationCard } from '../components/DestinationCard';

export const FavoritesPage: React.FC = () => {
  const { favorites, toggleFavorite, navigateTo } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const favoriteDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return favorites
      .map((id) => DESTINATION_BY_ID.get(id))
      .filter((d): d is NonNullable<typeof d> => d !== undefined)
      .filter((d) => {
        if (!q) return true;
        return (
          d.name.toLowerCase().includes(q) ||
          d.state.toLowerCase().includes(q) ||
          d.district.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q)
        );
      });
  }, [favorites, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-[#101D2B]/10 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
            Personal Bucket List · Persisted in LocalStorage
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#101D2B] mt-1">
            Saved Favorite Destinations ({favorites.length})
          </h1>
          <p className="text-sm text-[#101D2B]/70 mt-1">
            Your saved destinations remain stored locally on your device for instant offline access.
          </p>
        </div>

        {favorites.length > 0 && (
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#101D2B]/45 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your saved destinations..."
              className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#101D2B]/15 rounded-xl text-xs"
            />
          </div>
        )}
      </div>

      {favoriteDestinations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favoriteDestinations.map((dest) => (
            <div key={dest.id} className="relative">
              <DestinationCard destination={dest} />
              <button
                type="button"
                onClick={() => toggleFavorite(dest.id)}
                className="mt-2 w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white border border-[#101D2B]/15 text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove {dest.name} from Favorites
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-12 text-center max-w-lg mx-auto space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E9E9E5] text-[#244C3B] flex items-center justify-center mx-auto">
            <Heart className="w-6 h-6" />
          </div>
          <h3 className="font-serif-display text-2xl font-bold text-[#101D2B]">
            {favorites.length === 0
              ? 'No Favorite Destinations Saved Yet'
              : 'No Saved Favorites Match Your Search'}
          </h3>
          <p className="text-xs text-[#101D2B]/70 leading-relaxed">
            Click the heart icon on any destination card across Bharat Explorer to build your personal Indian travel collection.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('explore')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#101D2B] text-[#F8F7F3] text-xs font-semibold hover:bg-[#D99B48] hover:text-[#101D2B] transition-colors"
          >
            <Compass className="w-4 h-4" />
            Explore All Destinations
          </button>
        </div>
      )}
    </div>
  );
};
