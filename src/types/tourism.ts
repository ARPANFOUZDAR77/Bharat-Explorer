export interface RawTourismRecord {
  state: string;
  district: string;
  destination: string;
  category: string;
  hiddenGem: boolean;
  year: number;
  month: string;
  touristType: 'Domestic' | 'Foreign' | string;
  touristCount: number | null;
  avgStayDays: number | null;
  avgDailySpend: number | null;
  entryFee: number | null;
  visitorRating: number | null;
  transportMode: string | null;
  stayFacility: string | null;
  tourismSeason: string | null;
}

export interface YearlyStat {
  year: number;
  totalTourists: number;
  domesticTourists: number;
  foreignTourists: number;
  avgRating: number | null;
  avgDailySpend: number | null;
  recordCount: number;
}

export interface MonthlyStat {
  month: string;
  totalTourists: number;
  domesticTourists: number;
  foreignTourists: number;
  recordCount: number;
}

export interface EnrichedInternetData {
  name: string;
  wikiTitle: string;
  wikiUrl: string;
  summary: string;
  imageUrl: string | null;
  galleryUrls: string[];
  coordinates: { lat: number; lng: number } | null;
  nearestAirport: string;
  nearestRailway: string;
  highwayAccess: string;
  visitingHours: string;
  idealMonths: string;
  terrainType: string;
  travelTips: string;
  unescoOrProtected: string;
}

export interface DestinationSummary {
  id: string; // slug of destination
  name: string;
  state: string;
  district: string;
  category: string;
  hiddenGem: boolean;
  recordCount: number;
  totalTourists: number;
  domesticTourists: number;
  foreignTourists: number;
  avgRating: number | null; // Weighted by touristCount when available, else simple avg
  simpleAvgRating: number | null;
  minRating: number | null;
  maxRating: number | null;
  avgStayDays: number | null;
  avgDailySpend: number | null; // Overall weighted avg daily spend
  domesticAvgDailySpend: number | null;
  foreignAvgDailySpend: number | null;
  entryFee: number | null; // Typical/median or minimum entry fee
  domesticEntryFee: number | null;
  foreignEntryFee: number | null;
  minEntryFee: number | null;
  maxEntryFee: number | null;
  transportModes: string[];
  primaryTransportMode: string | null;
  stayFacilities: string[];
  primaryStayFacility: string | null;
  tourismSeasons: string[];
  bestSeason: string | null; // Season with highest recorded tourist arrivals
  yearsCovered: number[];
  yearlyStats: YearlyStat[];
  monthlyStats: MonthlyStat[];
  records: RawTourismRecord[];
  enrichedData: EnrichedInternetData;
}

export interface StateSummary {
  state: string;
  uniqueDestinations: number;
  uniqueDistricts: number;
  hiddenGemsCount: number;
  totalTourists: number;
  domesticTourists: number;
  foreignTourists: number;
  avgRating: number | null;
  avgDailySpend: number | null;
  categories: string[];
  topDestinations: DestinationSummary[];
  recordCount: number;
}

export interface TripDestinationItem {
  destinationId: string;
  destinationName: string;
  state: string;
  category: string;
  days: number;
  datasetAvgDailySpend: number;
  datasetEntryFee: number;
  notes?: string;
}

export interface SavedTripPlan {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  startDate: string;
  endDate: string;
  travellers: number;
  touristTypePreference: 'Domestic' | 'Foreign';
  destinations: TripDestinationItem[];
  customTransportCost: number;
  customAccommodationPerNight: number;
  customFoodPerDayPerPerson: number;
  customAdditionalExpenses: number;
  useCustomOverrides: boolean;
  notes: string;
}

export type PageRoute =
  | 'home'
  | 'explore'
  | 'destination-detail'
  | 'hidden-gems'
  | 'map'
  | 'trip-planner'
  | 'budget-explorer'
  | 'compare'
  | 'analytics'
  | 'statistics'
  | 'favorites'
  | 'about';
