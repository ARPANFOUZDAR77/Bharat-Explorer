import React, { useState } from 'react';
import { Heart, Plus, ArrowUpRight, Scale, Star, Sparkles } from 'lucide-react';
import { DestinationSummary } from '../types/tourism';
import { useApp } from '../context/AppContext';
import {
  getDestinationPhotoUrl,
  getDestinationArtworkDataUri,
} from '../utils/destinationVisuals';
import { formatINR, formatCompactNumber } from '../utils/dataUtils';

interface DestinationCardProps {
  destination: DestinationSummary;
  variant?: 'default' | 'compact' | 'featured';
}

export const DestinationCard: React.FC<DestinationCardProps> = ({
  destination,
  variant = 'default',
}) => {
  const {
    navigateTo,
    toggleFavorite,
    isFavorite,
    toggleCompare,
    isInCompare,
    addDestinationToTrip,
  } = useApp();

  const fav = isFavorite(destination.id);
  const compared = isInCompare(destination.id);

  const primaryPhoto = getDestinationPhotoUrl(
    destination.name,
    destination.category,
    destination.state,
    0
  );
  const fallbackSvg = getDestinationArtworkDataUri(
    destination.name,
    destination.category,
    destination.state,
    0
  );
  const [imgSrc, setImgSrc] = useState<string>(primaryPhoto);

  return (
    <article
      className="group relative flex flex-col bg-white border border-[#101D2B]/10 rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-[#101D2B]/25"
    >
      {/* Image Carrier */}
      <div
        onClick={() => navigateTo('destination-detail', { destinationId: destination.id })}
        className={`relative w-full overflow-hidden cursor-pointer bg-[#101D2B] ${
          variant === 'featured' ? 'h-64' : variant === 'compact' ? 'h-44' : 'h-52'
        }`}
      >
        <img
          src={imgSrc}
          alt={`${destination.name} — ${destination.state}`}
          onError={() => {
            if (imgSrc !== fallbackSvg) setImgSrc(fallbackSvg);
          }}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101D2B]/90 via-[#101D2B]/25 to-transparent" />

        {/* Top Action Overlays */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {destination.hiddenGem && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#244C3B] text-[#F8F7F3] text-xs font-medium tracking-wide shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-[#D99B48]" />
                Hidden Gem
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => toggleCompare(destination.id)}
              title={compared ? 'Remove from comparison' : 'Compare destination'}
              className={`p-2 rounded-lg backdrop-blur-md transition-colors ${
                compared
                  ? 'bg-[#D99B48] text-[#101D2B]'
                  : 'bg-[#101D2B]/60 text-[#F8F7F3] hover:bg-[#101D2B]'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(destination.id)}
              title={fav ? 'Remove from favorites' : 'Save to favorites'}
              className={`p-2 rounded-lg backdrop-blur-md transition-colors ${
                fav
                  ? 'bg-[#D99B48] text-[#101D2B]'
                  : 'bg-[#101D2B]/60 text-[#F8F7F3] hover:bg-[#101D2B]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${fav ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Bottom Overlay Context */}
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-[#F8F7F3]">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[#D99B48]">
              {destination.category} · {destination.state}
            </p>
            <h3 className="text-xl font-semibold leading-tight text-[#F8F7F3] group-hover:text-[#D99B48] transition-colors">
              {destination.name}
            </h3>
          </div>
          {destination.avgRating !== null && (
            <div className="flex items-center gap-1 text-sm font-mono tabular-nums bg-[#101D2B]/80 px-2 py-0.5 rounded border border-[#F8F7F3]/15">
              <Star className="w-3.5 h-3.5 text-[#D99B48] fill-[#D99B48]" />
              <span>{destination.avgRating.toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3.5">
        <div className="space-y-2">
          <p className="text-xs text-[#101D2B]/70">
            District: <span className="font-medium text-[#101D2B]">{destination.district}</span> · Best in{' '}
            <span className="font-medium text-[#244C3B]">{destination.bestSeason || 'All Year'}</span>
          </p>

          {variant !== 'compact' && destination.enrichedData?.summary && (
            <p className="text-xs text-[#101D2B]/65 line-clamp-2 leading-relaxed">
              {destination.enrichedData.summary}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#101D2B]/10 text-xs">
            <div>
              <span className="text-[#101D2B]/55 block">Avg Daily Spend</span>
              <span className="font-mono font-semibold text-[#101D2B] tabular-nums">
                {destination.avgDailySpend !== null ? `${formatINR(destination.avgDailySpend)}/day` : 'Unavailable'}
              </span>
            </div>
            <div>
              <span className="text-[#101D2B]/55 block">Recorded Visits</span>
              <span className="font-mono font-semibold text-[#101D2B] tabular-nums">
                {formatCompactNumber(destination.totalTourists)} ({destination.recordCount} recs)
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#101D2B]/10">
          <button
            type="button"
            onClick={() => addDestinationToTrip(destination.id)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#244C3B] hover:text-[#101D2B] transition-colors py-1.5 px-2 rounded-md hover:bg-[#E9E9E5]/60"
          >
            <Plus className="w-3.5 h-3.5" />
            Add to Trip
          </button>

          <button
            type="button"
            onClick={() => navigateTo('destination-detail', { destinationId: destination.id })}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#101D2B] group-hover:text-[#D99B48] transition-colors py-1.5 px-2.5 rounded-md bg-[#F8F7F3] group-hover:bg-[#101D2B]"
          >
            View Details
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
