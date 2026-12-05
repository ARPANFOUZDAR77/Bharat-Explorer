import rawRecordsJson from '../data/tourismRecords.json';
import {
  RawTourismRecord,
  DestinationSummary,
  StateSummary,
  YearlyStat,
  MonthlyStat,
  EnrichedInternetData,
} from '../types/tourism';
import { ENRICHED_DESTINATIONS } from './destinationVisuals';

export async function fetchLiveWikiRefresh(
  destinationName: string,
  state: string
): Promise<Partial<EnrichedInternetData> | null> {
  try {
    const existing = ENRICHED_DESTINATIONS[destinationName];
    const queryTitle = existing?.wikiTitle || destinationName.replace(/\s*\(.*?\)\s*/g, '').trim();
    const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
      queryTitle
    )}&redirects=1&prop=pageimages|extracts|coordinates|info&inprop=url&exintro=1&explaintext=1&piprop=thumbnail|original&pithumbsize=1200&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const page: any = data?.query?.pages ? Object.values(data.query.pages)[0] : null;
    if (!page || page.missing !== undefined) return null;

    const commonsUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      `filetype:bitmap ${destinationName} ${state}`
    )}&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url&iiurlwidth=1200&format=json&origin=*`;
    const cRes = await fetch(commonsUrl);
    const cData = cRes.ok ? await cRes.json() : null;
    const commonsImgs: string[] = cData?.query?.pages
      ? Object.values(cData.query.pages)
          .map((p: any) => p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url)
          .filter(Boolean)
      : [];

    const mainImg = page.thumbnail?.source || page.original?.source || existing?.imageUrl || null;
    const mergedGallery = Array.from(
      new Set([mainImg, ...commonsImgs, ...(existing?.galleryUrls || [])].filter(Boolean))
    ) as string[];

    return {
      wikiTitle: page.title || existing?.wikiTitle || destinationName,
      wikiUrl: page.fullurl || existing?.wikiUrl,
      summary: page.extract ? page.extract.trim() : existing?.summary,
      imageUrl: mergedGallery[0] || existing?.imageUrl || null,
      galleryUrls: mergedGallery.slice(0, 6),
      coordinates:
        page.coordinates && page.coordinates[0]
          ? { lat: page.coordinates[0].lat, lng: page.coordinates[0].lon }
          : existing?.coordinates || null,
    };
  } catch {
    return null;
  }
}

export const MONTH_ORDER = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const RAW_RECORDS: RawTourismRecord[] = rawRecordsJson as RawTourismRecord[];

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Information not available';
  }
  if (amount === 0) {
    return '₹0 (Free Entry)';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatNumber(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) {
    return 'Information not available';
  }
  return new Intl.NumberFormat('en-IN').format(Math.round(val));
}

export function formatCompactNumber(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) {
    return 'N/A';
  }
  if (val >= 10000000) {
    return `${(val / 10000000).toFixed(2)} Cr`;
  }
  if (val >= 100000) {
    return `${(val / 100000).toFixed(2)} L`;
  }
  if (val >= 1000) {
    return `${(val / 1000).toFixed(1)}K`;
  }
  return String(val);
}

function computeWeightedOrSimpleAverage(
  records: RawTourismRecord[],
  getter: (r: RawTourismRecord) => number | null
): number | null {
  let weightedSum = 0;
  let totalWeight = 0;
  let simpleSum = 0;
  let simpleCount = 0;

  for (const r of records) {
    const val = getter(r);
    if (val !== null && val !== undefined && !Number.isNaN(val)) {
      simpleSum += val;
      simpleCount++;
      const weight = r.touristCount !== null && r.touristCount > 0 ? r.touristCount : 0;
      if (weight > 0) {
        weightedSum += val * weight;
        totalWeight += weight;
      }
    }
  }

  if (totalWeight > 0) {
    return Number((weightedSum / totalWeight).toFixed(2));
  }
  if (simpleCount > 0) {
    return Number((simpleSum / simpleCount).toFixed(2));
  }
  return null;
}

function buildDestinationSummaries(records: RawTourismRecord[]): DestinationSummary[] {
  const byDest = new Map<string, RawTourismRecord[]>();

  for (const r of records) {
    const key = r.destination;
    const list = byDest.get(key);
    if (list) {
      list.push(r);
    } else {
      byDest.set(key, [r]);
    }
  }

  const summaries: DestinationSummary[] = [];

  for (const [name, destRecords] of byDest.entries()) {
    const first = destRecords[0];
    const domesticRecords = destRecords.filter((r) => r.touristType === 'Domestic');
    const foreignRecords = destRecords.filter((r) => r.touristType === 'Foreign');

    let totalTourists = 0;
    let domesticTourists = 0;
    let foreignTourists = 0;

    let ratingSimpleSum = 0;
    let ratingCount = 0;
    let minRating: number | null = null;
    let maxRating: number | null = null;

    let minEntryFee: number | null = null;
    let maxEntryFee: number | null = null;

    const transportFreq = new Map<string, number>();
    const stayFreq = new Map<string, number>();
    const seasonTourists = new Map<string, number>();
    const yearsSet = new Set<number>();

    const yearMap = new Map<number, RawTourismRecord[]>();
    const monthMap = new Map<string, RawTourismRecord[]>();

    for (const r of destRecords) {
      const tc = r.touristCount ?? 0;
      totalTourists += tc;
      if (r.touristType === 'Domestic') domesticTourists += tc;
      if (r.touristType === 'Foreign') foreignTourists += tc;

      if (r.visitorRating !== null) {
        ratingSimpleSum += r.visitorRating;
        ratingCount++;
        if (minRating === null || r.visitorRating < minRating) minRating = r.visitorRating;
        if (maxRating === null || r.visitorRating > maxRating) maxRating = r.visitorRating;
      }

      if (r.entryFee !== null) {
        if (minEntryFee === null || r.entryFee < minEntryFee) minEntryFee = r.entryFee;
        if (maxEntryFee === null || r.entryFee > maxEntryFee) maxEntryFee = r.entryFee;
      }

      if (r.transportMode) {
        transportFreq.set(r.transportMode, (transportFreq.get(r.transportMode) || 0) + (tc || 1));
      }
      if (r.stayFacility) {
        stayFreq.set(r.stayFacility, (stayFreq.get(r.stayFacility) || 0) + (tc || 1));
      }
      if (r.tourismSeason) {
        seasonTourists.set(r.tourismSeason, (seasonTourists.get(r.tourismSeason) || 0) + (tc || 1));
      }

      yearsSet.add(r.year);

      const yList = yearMap.get(r.year) || [];
      yList.push(r);
      yearMap.set(r.year, yList);

      const mList = monthMap.get(r.month) || [];
      mList.push(r);
      monthMap.set(r.month, mList);
    }

    const avgRating = computeWeightedOrSimpleAverage(destRecords, (r) => r.visitorRating);
    const simpleAvgRating = ratingCount > 0 ? Number((ratingSimpleSum / ratingCount).toFixed(2)) : null;
    const avgStayDays = computeWeightedOrSimpleAverage(destRecords, (r) => r.avgStayDays);
    const avgDailySpend = computeWeightedOrSimpleAverage(destRecords, (r) => r.avgDailySpend);
    const domesticAvgDailySpend = computeWeightedOrSimpleAverage(domesticRecords, (r) => r.avgDailySpend);
    const foreignAvgDailySpend = computeWeightedOrSimpleAverage(foreignRecords, (r) => r.avgDailySpend);

    const domesticEntryFees = domesticRecords.map((r) => r.entryFee).filter((v): v is number => v !== null);
    const foreignEntryFees = foreignRecords.map((r) => r.entryFee).filter((v): v is number => v !== null);
    const allEntryFees = destRecords.map((r) => r.entryFee).filter((v): v is number => v !== null);

    const domesticEntryFee = domesticEntryFees.length > 0 ? domesticEntryFees[0] : null;
    const foreignEntryFee = foreignEntryFees.length > 0 ? foreignEntryFees[0] : null;
    const entryFee = domesticEntryFee !== null ? domesticEntryFee : allEntryFees.length > 0 ? allEntryFees[0] : null;

    const sortedTransport = Array.from(transportFreq.entries()).sort((a, b) => b[1] - a[1]);
    const sortedStay = Array.from(stayFreq.entries()).sort((a, b) => b[1] - a[1]);
    const sortedSeasons = Array.from(seasonTourists.entries()).sort((a, b) => b[1] - a[1]);

    const yearsCovered = Array.from(yearsSet).sort((a, b) => a - b);

    const yearlyStats: YearlyStat[] = yearsCovered.map((year) => {
      const yRecs = yearMap.get(year) || [];
      return {
        year,
        totalTourists: yRecs.reduce((s, r) => s + (r.touristCount ?? 0), 0),
        domesticTourists: yRecs.filter((r) => r.touristType === 'Domestic').reduce((s, r) => s + (r.touristCount ?? 0), 0),
        foreignTourists: yRecs.filter((r) => r.touristType === 'Foreign').reduce((s, r) => s + (r.touristCount ?? 0), 0),
        avgRating: computeWeightedOrSimpleAverage(yRecs, (r) => r.visitorRating),
        avgDailySpend: computeWeightedOrSimpleAverage(yRecs, (r) => r.avgDailySpend),
        recordCount: yRecs.length,
      };
    });

    const monthlyStats: MonthlyStat[] = MONTH_ORDER.map((month) => {
      const mRecs = monthMap.get(month) || [];
      return {
        month,
        totalTourists: mRecs.reduce((s, r) => s + (r.touristCount ?? 0), 0),
        domesticTourists: mRecs.filter((r) => r.touristType === 'Domestic').reduce((s, r) => s + (r.touristCount ?? 0), 0),
        foreignTourists: mRecs.filter((r) => r.touristType === 'Foreign').reduce((s, r) => s + (r.touristCount ?? 0), 0),
        recordCount: mRecs.length,
      };
    }).filter((m) => m.recordCount > 0);

    const defaultEnriched: EnrichedInternetData = {
      name,
      wikiTitle: name,
      wikiUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(name)}`,
      summary: `${name} is a prominent ${first.category.toLowerCase()} destination located in ${first.district} district of ${first.state}, India.`,
      imageUrl: null,
      galleryUrls: [],
      coordinates: null,
      nearestAirport: `${first.state} Regional Airport`,
      nearestRailway: `${first.district} Railway Station`,
      highwayAccess: `${first.state} National Highway Network`,
      visitingHours: '6:00 AM – 6:00 PM',
      idealMonths: 'October to March',
      terrainType: `${first.category} Landscape`,
      travelTips: 'Carry valid ID and check seasonal weather conditions prior to travel.',
      unescoOrProtected: 'Verified Indian Tourism Destination',
    };

    summaries.push({
      id: slugify(name),
      name,
      state: first.state,
      district: first.district,
      category: first.category,
      hiddenGem: destRecords.some((r) => r.hiddenGem),
      recordCount: destRecords.length,
      totalTourists,
      domesticTourists,
      foreignTourists,
      avgRating,
      simpleAvgRating,
      minRating,
      maxRating,
      avgStayDays,
      avgDailySpend,
      domesticAvgDailySpend,
      foreignAvgDailySpend,
      entryFee,
      domesticEntryFee,
      foreignEntryFee,
      minEntryFee,
      maxEntryFee,
      transportModes: sortedTransport.map((e) => e[0]),
      primaryTransportMode: sortedTransport.length > 0 ? sortedTransport[0][0] : null,
      stayFacilities: sortedStay.map((e) => e[0]),
      primaryStayFacility: sortedStay.length > 0 ? sortedStay[0][0] : null,
      tourismSeasons: sortedSeasons.map((e) => e[0]),
      bestSeason: sortedSeasons.length > 0 ? sortedSeasons[0][0] : null,
      yearsCovered,
      yearlyStats,
      monthlyStats,
      records: destRecords,
      enrichedData: ENRICHED_DESTINATIONS[name] || defaultEnriched,
    });
  }

  return summaries.sort((a, b) => b.totalTourists - a.totalTourists);
}

export const UNIQUE_DESTINATIONS: DestinationSummary[] = buildDestinationSummaries(RAW_RECORDS);

export const DESTINATION_BY_ID: Map<string, DestinationSummary> = new Map(
  UNIQUE_DESTINATIONS.map((d) => [d.id, d])
);

function buildStateSummaries(): StateSummary[] {
  const stateMap = new Map<string, DestinationSummary[]>();
  const rawByState = new Map<string, RawTourismRecord[]>();

  for (const d of UNIQUE_DESTINATIONS) {
    const list = stateMap.get(d.state) || [];
    list.push(d);
    stateMap.set(d.state, list);
  }

  for (const r of RAW_RECORDS) {
    const list = rawByState.get(r.state) || [];
    list.push(r);
    rawByState.set(r.state, list);
  }

  const states: StateSummary[] = [];
  for (const [state, dests] of stateMap.entries()) {
    const rList = rawByState.get(state) || [];
    const districts = new Set(dests.map((d) => d.district));
    const categories = Array.from(new Set(dests.map((d) => d.category)));
    const totalTourists = dests.reduce((s, d) => s + d.totalTourists, 0);
    const domesticTourists = dests.reduce((s, d) => s + d.domesticTourists, 0);
    const foreignTourists = dests.reduce((s, d) => s + d.foreignTourists, 0);

    states.push({
      state,
      uniqueDestinations: dests.length,
      uniqueDistricts: districts.size,
      hiddenGemsCount: dests.filter((d) => d.hiddenGem).length,
      totalTourists,
      domesticTourists,
      foreignTourists,
      avgRating: computeWeightedOrSimpleAverage(rList, (r) => r.visitorRating),
      avgDailySpend: computeWeightedOrSimpleAverage(rList, (r) => r.avgDailySpend),
      categories,
      topDestinations: [...dests].sort((a, b) => b.totalTourists - a.totalTourists).slice(0, 5),
      recordCount: rList.length,
    });
  }

  return states.sort((a, b) => b.totalTourists - a.totalTourists);
}

export const STATE_SUMMARIES: StateSummary[] = buildStateSummaries();

export const ALL_STATES: string[] = Array.from(new Set(UNIQUE_DESTINATIONS.map((d) => d.state))).sort();
export const ALL_DISTRICTS: string[] = Array.from(new Set(UNIQUE_DESTINATIONS.map((d) => d.district))).sort();
export const ALL_CATEGORIES: string[] = Array.from(new Set(UNIQUE_DESTINATIONS.map((d) => d.category))).sort();
export const ALL_SEASONS: string[] = ['Winter', 'Summer', 'Monsoon', 'All Year'];
export const ALL_YEARS: number[] = Array.from(new Set(RAW_RECORDS.map((r) => r.year))).sort((a, b) => a - b);

export const DATASET_OVERVIEW = {
  totalRecords: RAW_RECORDS.length,
  uniqueDestinations: UNIQUE_DESTINATIONS.length,
  uniqueStates: ALL_STATES.length,
  uniqueDistricts: ALL_DISTRICTS.length,
  totalCategories: ALL_CATEGORIES.length,
  hiddenGemsCount: UNIQUE_DESTINATIONS.filter((d) => d.hiddenGem).length,
  totalRecordedTourists: RAW_RECORDS.reduce((s, r) => s + (r.touristCount ?? 0), 0),
  domesticTourists: RAW_RECORDS.filter((r) => r.touristType === 'Domestic').reduce((s, r) => s + (r.touristCount ?? 0), 0),
  foreignTourists: RAW_RECORDS.filter((r) => r.touristType === 'Foreign').reduce((s, r) => s + (r.touristCount ?? 0), 0),
  overallAvgRating: computeWeightedOrSimpleAverage(RAW_RECORDS, (r) => r.visitorRating),
  overallAvgDailySpend: computeWeightedOrSimpleAverage(RAW_RECORDS, (r) => r.avgDailySpend),
  minYear: ALL_YEARS[0],
  maxYear: ALL_YEARS[ALL_YEARS.length - 1],
};

