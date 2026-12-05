// Generates rich, high-craft editorial SVG travel artwork and curated visual themes for every destination and category.
// Ensures 100% offline reliability with zero broken external image links while giving each destination a distinct look.

export interface CategoryTheme {
  category: string;
  tagline: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  skyTop: string;
  skyBottom: string;
  description: string;
}

export const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  'Hill Station': {
    category: 'Hill Station',
    tagline: 'Misty ridges, pine valleys & high-altitude retreats',
    primaryColor: '#1E3F32',
    secondaryColor: '#2E5A47',
    accentColor: '#D99B48',
    skyTop: '#162836',
    skyBottom: '#4A6D63',
    description: 'Elevated mountain sanctuaries across the Western Ghats, Himalayas, and Nilgiris offering crisp alpine air and panoramic valleys.',
  },
  'Beach': {
    category: 'Beach',
    tagline: 'Sun-drenched coastlines, Arabian Sea coves & island shores',
    primaryColor: '#133B4E',
    secondaryColor: '#1D5B75',
    accentColor: '#E5A952',
    skyTop: '#14293D',
    skyBottom: '#D99B48',
    description: 'Golden coastal stretches along the Konkan coast, Goa, Kerala, and the emerald waters of the Andaman archipelago.',
  },
  'Nature': {
    category: 'Nature',
    tagline: 'Pristine lakes, alpine meadows, crater ecosystems & ghats',
    primaryColor: '#244C3B',
    secondaryColor: '#366953',
    accentColor: '#D99B48',
    skyTop: '#10241D',
    skyBottom: '#3D6E57',
    description: 'Breathtaking natural landscapes ranging from high-altitude Himalayan valleys and salt deserts to biodiversity plateaus.',
  },
  'Religious': {
    category: 'Religious',
    tagline: 'Sacred temples, ancient ghats & spiritual pilgrimage circuits',
    primaryColor: '#5B2C1D',
    secondaryColor: '#8B4526',
    accentColor: '#EAB354',
    skyTop: '#241517',
    skyBottom: '#8C4E2B',
    description: 'Revered spiritual centres, Jyotirlinga shrines, historic gurdwaras, and riverfront ghats preserving millennia of devotion.',
  },
  'Wildlife': {
    category: 'Wildlife',
    tagline: 'Tiger reserves, mangrove deltas & avian sanctuaries',
    primaryColor: '#1F3A28',
    secondaryColor: '#355B3E',
    accentColor: '#D99B48',
    skyTop: '#122218',
    skyBottom: '#3A583E',
    description: 'Protected biosphere reserves and national parks safeguarding Bengal tigers, one-horned rhinos, Asiatic lions, and rare flora.',
  },
  'Waterfall': {
    category: 'Waterfall',
    tagline: 'Monsoon cascades, basalt gorges & forest plunge pools',
    primaryColor: '#193E46',
    secondaryColor: '#2A626E',
    accentColor: '#76C7C0',
    skyTop: '#10252E',
    skyBottom: '#2F646B',
    description: 'Thundering cliffside waterfalls and hidden forest cascades that come alive during the Indian monsoon and post-monsoon months.',
  },
  'Historical': {
    category: 'Historical',
    tagline: 'Sea forts, rock-cut Buddhist caves, royal palaces & monuments',
    primaryColor: '#4A3123',
    secondaryColor: '#724D37',
    accentColor: '#D99B48',
    skyTop: '#1F1A24',
    skyBottom: '#6B4C38',
    description: 'UNESCO heritage monuments, Maratha hill and sea forts, Mughal architecture, and ancient rock-cut cave complexes.',
  },
  'Cultural': {
    category: 'Cultural',
    tagline: 'Living heritage, Gandhian ashrams & monumental civic icons',
    primaryColor: '#3D2638',
    secondaryColor: '#66405D',
    accentColor: '#D99B48',
    skyTop: '#1B1626',
    skyBottom: '#614154',
    description: 'Cultural landmarks, historic ashrams, and modern architectural marvels celebrating India’s social and artistic fabric.',
  },
  'Village': {
    category: 'Village',
    tagline: 'Eco-villages, turtle conservation coasts & rural craftsmanship',
    primaryColor: '#2C4932',
    secondaryColor: '#486F4E',
    accentColor: '#D99B48',
    skyTop: '#19291E',
    skyBottom: '#527354',
    description: 'Model rural communities, literary villages, and coastal conservation hamlets showcasing sustainable Indian village tourism.',
  },
};

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

import enrichedDestinationsJson from '../data/enrichedDestinations.json';
import { EnrichedInternetData } from '../types/tourism';

export const ENRICHED_DESTINATIONS: Record<string, EnrichedInternetData> =
  enrichedDestinationsJson as Record<string, EnrichedInternetData>;

/**
 * Returns real internet photography from Wikimedia Commons / Wikipedia for the destination,
 * falling back to the editorial SVG landscape artwork only if the image index is out of bounds.
 */
export function getDestinationPhotoUrl(
  destinationName: string,
  category: string,
  state: string,
  variant: number = 0
): string {
  const enriched = ENRICHED_DESTINATIONS[destinationName];
  if (enriched) {
    if (enriched.galleryUrls && enriched.galleryUrls.length > 0) {
      const url = enriched.galleryUrls[variant % enriched.galleryUrls.length];
      if (url) return url;
    }
    if (enriched.imageUrl) {
      return enriched.imageUrl;
    }
  }
  return getDestinationArtworkDataUri(destinationName, category, state, variant);
}

/**
 * Returns an array of gallery photo URLs for a destination (real Wikimedia Commons photos + fallback if needed).
 */
export function getDestinationGalleryUrls(
  destinationName: string,
  category: string,
  state: string
): string[] {
  const enriched = ENRICHED_DESTINATIONS[destinationName];
  if (enriched && enriched.galleryUrls && enriched.galleryUrls.length > 0) {
    const list = [...enriched.galleryUrls];
    while (list.length < 4) {
      list.push(getDestinationArtworkDataUri(destinationName, category, state, list.length));
    }
    return list.slice(0, 5);
  }
  return [0, 1, 2, 3].map((v) =>
    getDestinationArtworkDataUri(destinationName, category, state, v)
  );
}

/**
 * Generates an editorial, magazine-grade SVG data URI tailored to the specific destination,
 * its category, state, and a deterministic seed as an instant fallback.
 */
export function getDestinationArtworkDataUri(
  destinationName: string,
  category: string,
  state: string,
  variant: number = 0
): string {
  const theme = CATEGORY_THEMES[category] || CATEGORY_THEMES['Nature'];
  const seed = hashString(`${destinationName}-${state}-${variant}`);

  const sunX = 180 + (seed % 440);
  const sunY = 95 + (seed % 75);
  const sunRadius = 38 + (seed % 26);

  // Subtle palette variations based on seed & variant
  const palettes = [
    { top: theme.skyTop, bottom: theme.skyBottom, p1: theme.primaryColor, p2: theme.secondaryColor, acc: theme.accentColor },
    { top: '#101D2B', bottom: theme.secondaryColor, p1: '#152838', p2: theme.primaryColor, acc: '#E6A856' },
    { top: '#1A2421', bottom: '#8E6239', p1: '#243B32', p2: '#395A4C', acc: '#F0B865' },
    { top: '#1D1A2B', bottom: '#6D495A', p1: '#2A243B', p2: '#463A5C', acc: '#E59D5C' },
  ];
  const pal = palettes[(seed + variant) % palettes.length];

  let foregroundSvg = '';

  if (category === 'Hill Station' || category === 'Nature') {
    const peak1 = 160 + (seed % 70);
    const peak2 = 135 + ((seed >> 3) % 65);
    foregroundSvg = `
      <path d="M0 320 L140 ${peak1} L310 250 L490 ${peak2} L660 230 L800 175 L800 500 L0 500 Z" fill="${pal.p2}" opacity="0.72"/>
      <path d="M0 360 L210 215 L410 310 L610 195 L800 295 L800 500 L0 500 Z" fill="${pal.p1}" opacity="0.92"/>
      <path d="M0 415 Q 240 365 450 405 T 800 390 L800 500 L0 500 Z" fill="#101D2B"/>
      <g opacity="0.35" stroke="#F8F7F3" stroke-width="1.5" fill="none">
        <path d="M80 280 Q 200 265 320 280" />
        <path d="M440 235 Q 560 220 680 240" />
      </g>
    `;
  } else if (category === 'Beach') {
    foregroundSvg = `
      <rect x="0" y="275" width="800" height="225" fill="${pal.p2}" />
      <path d="M0 315 Q 200 295 400 315 T 800 310 L800 500 L0 500 Z" fill="${pal.p1}" />
      <path d="M0 390 Q 260 360 560 415 L800 440 L800 500 L0 500 Z" fill="#D99B48" opacity="0.78" />
      <g stroke="${pal.acc}" stroke-width="2" opacity="0.55">
        <line x1="${sunX - 45}" y1="295" x2="${sunX + 45}" y2="295" />
        <line x1="${sunX - 30}" y1="312" x2="${sunX + 30}" y2="312" />
        <line x1="${sunX - 18}" y1="328" x2="${sunX + 18}" y2="328" />
      </g>
      <path d="M90 480 Q 115 350 155 260" stroke="#101D2B" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M155 260 Q 105 245 75 280 M155 260 Q 125 220 90 230 M155 260 Q 195 225 220 255 M155 260 Q 205 255 215 290" stroke="#101D2B" stroke-width="5" fill="none" stroke-linecap="round"/>
    `;
  } else if (category === 'Historical' || category === 'Cultural') {
    foregroundSvg = `
      <path d="M0 340 L200 270 L450 320 L800 260 L800 500 L0 500 Z" fill="${pal.p2}" opacity="0.55"/>
      <g fill="${pal.p1}">
        <rect x="140" y="250" width="520" height="190" />
        <!-- Fort Battlements & Domes -->
        <path d="M320 250 Q 400 145 480 250 Z" />
        <line x1="400" y1="130" x2="400" y2="175" stroke="${pal.acc}" stroke-width="4" />
        <path d="M190 250 Q 230 190 270 250 Z" />
        <path d="M530 250 Q 570 190 610 250 Z" />
        <rect x="120" y="210" width="45" height="230" />
        <rect x="635" y="210" width="45" height="230" />
        <!-- Arches -->
        <path d="M365 420 L365 320 Q 400 285 435 320 L435 420 Z" fill="${pal.acc}" opacity="0.45"/>
        <path d="M225 420 L225 340 Q 250 315 275 340 L275 420 Z" fill="#101D2B" opacity="0.5"/>
        <path d="M525 420 L525 340 Q 550 315 575 340 L575 420 Z" fill="#101D2B" opacity="0.5"/>
      </g>
      <rect x="0" y="410" width="800" height="90" fill="#101D2B"/>
    `;
  } else if (category === 'Religious') {
    foregroundSvg = `
      <path d="M0 360 Q 400 310 800 360 L800 500 L0 500 Z" fill="${pal.p2}" opacity="0.6"/>
      <!-- Temple Shikhara silhouette -->
      <g fill="${pal.p1}">
        <polygon points="400,125 315,375 485,375" />
        <polygon points="270,220 215,375 325,375" />
        <polygon points="530,220 475,375 585,375" />
        <rect x="170" y="365" width="460" height="65" />
      </g>
      <circle cx="400" cy="118" r="9" fill="${pal.acc}" />
      <line x1="400" y1="88" x2="400" y2="120" stroke="${pal.acc}" stroke-width="3.5" />
      <polygon points="400,90 432,102 400,112" fill="${pal.acc}" />
      <rect x="0" y="420" width="800" height="80" fill="#101D2B"/>
    `;
  } else if (category === 'Waterfall') {
    foregroundSvg = `
      <path d="M0 190 L275 190 L310 440 L0 440 Z" fill="${pal.p1}" />
      <path d="M800 190 L495 190 L460 440 L800 440 Z" fill="${pal.p1}" />
      <!-- Cascading water streams -->
      <rect x="285" y="190" width="200" height="250" fill="${pal.p2}" opacity="0.5"/>
      <g stroke="#F8F7F3" stroke-width="3" opacity="0.72">
        <line x1="325" y1="192" x2="315" y2="415" />
        <line x1="360" y1="192" x2="358" y2="420" />
        <line x1="395" y1="192" x2="395" y2="425" />
        <line x1="430" y1="192" x2="438" y2="418" />
        <line x1="460" y1="192" x2="468" y2="412" />
      </g>
      <ellipse cx="390" cy="425" rx="145" ry="26" fill="#F8F7F3" opacity="0.35" />
      <rect x="0" y="430" width="800" height="70" fill="#101D2B"/>
    `;
  } else if (category === 'Wildlife') {
    foregroundSvg = `
      <path d="M0 320 Q 220 270 460 320 T 800 300 L800 500 L0 500 Z" fill="${pal.p2}" opacity="0.75"/>
      <path d="M0 380 Q 320 345 620 385 T 800 375 L800 500 L0 500 Z" fill="${pal.p1}"/>
      <!-- Forest Canopy Trees -->
      <g fill="#101D2B">
        <rect x="135" y="260" width="12" height="150" />
        <circle cx="141" cy="245" r="52" />
        <circle cx="110" cy="265" r="38" />
        <circle cx="172" cy="265" r="38" />
        <rect x="635" y="280" width="10" height="140" />
        <circle cx="640" cy="270" r="44" />
        <circle cx="615" cy="285" r="32" />
        <rect x="0" y="415" width="800" height="85" />
      </g>
    `;
  } else {
    // Village
    foregroundSvg = `
      <path d="M0 330 Q 250 280 520 330 T 800 315 L800 500 L0 500 Z" fill="${pal.p2}" opacity="0.75"/>
      <g fill="${pal.p1}">
        <polygon points="290,305 220,355 360,355" />
        <rect x="238" y="355" width="104" height="65" />
        <polygon points="480,320 420,365 540,365" />
        <rect x="435" y="365" width="90" height="55" />
      </g>
      <rect x="278" y="378" width="24" height="42" fill="${pal.acc}" opacity="0.75" />
      <rect x="0" y="415" width="800" height="85" fill="#101D2B"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
    <defs>
      <linearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="${pal.top}" />
        <stop offset="100%" stop-color="${pal.bottom}" />
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${pal.acc}" stop-opacity="0.6" />
        <stop offset="100%" stop-color="${pal.acc}" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect width="800" height="500" fill="url(#sky)" />
    <circle cx="${sunX}" cy="${sunY}" r="${sunRadius * 2.6}" fill="url(#glow)" />
    <circle cx="${sunX}" cy="${sunY}" r="${sunRadius}" fill="${pal.acc}" opacity="0.88" />
    ${foregroundSvg}
    <rect width="800" height="500" fill="#101D2B" opacity="0.08" />
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
