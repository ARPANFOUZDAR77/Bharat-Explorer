import React, { createContext, useContext, useState, useEffect } from 'react';
import { PageRoute, SavedTripPlan } from '../types/tourism';
import { DESTINATION_BY_ID, UNIQUE_DESTINATIONS } from '../utils/dataUtils';

export interface ExploreFilterPreset {
  search?: string;
  state?: string;
  district?: string;
  category?: string;
  season?: string;
  hiddenGemOnly?: boolean;
}

interface AppContextType {
  currentPage: PageRoute;
  selectedDestinationId: string;
  explorePreset: ExploreFilterPreset | null;
  favorites: string[];
  compareList: string[];
  savedTrips: SavedTripPlan[];
  activeTripId: string | null;
  isSurpriseModalOpen: boolean;
  toastMessage: string | null;
  navigateTo: (page: PageRoute, options?: { destinationId?: string; preset?: ExploreFilterPreset }) => void;
  toggleFavorite: (destinationId: string) => void;
  isFavorite: (destinationId: string) => boolean;
  toggleCompare: (destinationId: string) => void;
  isInCompare: (destinationId: string) => boolean;
  clearCompare: () => void;
  addDestinationToTrip: (destinationId: string, tripId?: string) => void;
  saveTripPlan: (trip: SavedTripPlan) => void;
  deleteTripPlan: (tripId: string) => void;
  setActiveTripId: (tripId: string | null) => void;
  setSurpriseModalOpen: (open: boolean) => void;
  showToast: (msg: string) => void;
  clearExplorePreset: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  FAVORITES: 'bharat_explorer_favorites_v1',
  COMPARE: 'bharat_explorer_compare_v1',
  TRIPS: 'bharat_explorer_trips_v1',
};

function createStarterTrip(): SavedTripPlan {
  const manali = DESTINATION_BY_ID.get('manali') || UNIQUE_DESTINATIONS[0];
  const spiti = DESTINATION_BY_ID.get('spiti-valley-kaza') || UNIQUE_DESTINATIONS[1];
  return {
    id: 'trip-himalayan-circuit',
    name: 'Himalayan Alpine & Valley Circuit',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    startDate: '2025-10-12',
    endDate: '2025-10-18',
    travellers: 2,
    touristTypePreference: 'Domestic',
    destinations: [
      {
        destinationId: manali.id,
        destinationName: manali.name,
        state: manali.state,
        category: manali.category,
        days: Math.max(2, Math.round(manali.avgStayDays || 3)),
        datasetAvgDailySpend: Math.round(manali.domesticAvgDailySpend || manali.avgDailySpend || 2500),
        datasetEntryFee: Math.round(manali.domesticEntryFee ?? manali.entryFee ?? 0),
        notes: 'Acclimatization, valley views & pine trails',
      },
      {
        destinationId: spiti.id,
        destinationName: spiti.name,
        state: spiti.state,
        category: spiti.category,
        days: Math.max(3, Math.round(spiti.avgStayDays || 4)),
        datasetAvgDailySpend: Math.round(spiti.domesticAvgDailySpend || spiti.avgDailySpend || 2800),
        datasetEntryFee: Math.round(spiti.domesticEntryFee ?? spiti.entryFee ?? 0),
        notes: 'High-altitude hidden gem exploration',
      },
    ],
    customTransportCost: 8500,
    customAccommodationPerNight: 3200,
    customFoodPerDayPerPerson: 900,
    customAdditionalExpenses: 3000,
    useCustomOverrides: false,
    notes: 'Sample multi-destination itinerary built from India Tourism Dataset metrics.',
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [selectedDestinationId, setSelectedDestinationId] = useState<string>(
    UNIQUE_DESTINATIONS[0]?.id || 'taj-mahal'
  );
  const [explorePreset, setExplorePreset] = useState<ExploreFilterPreset | null>(null);
  const [isSurpriseModalOpen, setSurpriseModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      return raw ? JSON.parse(raw) : ['taj-mahal', 'lonar-lake', 'spiti-valley-kaza', 'alleppey-backwaters'];
    } catch {
      return [];
    }
  });

  const [compareList, setCompareList] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.COMPARE);
      return raw ? JSON.parse(raw) : ['mahabaleshwar', 'munnar', 'manali'];
    } catch {
      return ['mahabaleshwar', 'munnar', 'manali'];
    }
  });

  const [savedTrips, setSavedTrips] = useState<SavedTripPlan[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TRIPS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return [createStarterTrip()];
    } catch {
      return [createStarterTrip()];
    }
  });

  const [activeTripId, setActiveTripId] = useState<string | null>(() => {
    return savedTrips[0]?.id || null;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
    } catch {
      // ignore storage errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.COMPARE, JSON.stringify(compareList));
    } catch {
      // ignore storage errors
    }
  }, [compareList]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TRIPS, JSON.stringify(savedTrips));
    } catch {
      // ignore storage errors
    }
  }, [savedTrips]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const navigateTo = (
    page: PageRoute,
    options?: { destinationId?: string; preset?: ExploreFilterPreset }
  ) => {
    if (options?.destinationId) {
      setSelectedDestinationId(options.destinationId);
    }
    if (options?.preset) {
      setExplorePreset(options.preset);
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearExplorePreset = () => setExplorePreset(null);

  const toggleFavorite = (destinationId: string) => {
    const dest = DESTINATION_BY_ID.get(destinationId);
    setFavorites((prev) => {
      const exists = prev.includes(destinationId);
      if (exists) {
        showToast(`Removed ${dest?.name || 'destination'} from Favorites`);
        return prev.filter((id) => id !== destinationId);
      } else {
        showToast(`Saved ${dest?.name || 'destination'} to Favorites`);
        return [...prev, destinationId];
      }
    });
  };

  const isFavorite = (destinationId: string) => favorites.includes(destinationId);

  const toggleCompare = (destinationId: string) => {
    const dest = DESTINATION_BY_ID.get(destinationId);
    setCompareList((prev) => {
      if (prev.includes(destinationId)) {
        showToast(`Removed ${dest?.name || 'destination'} from Comparison`);
        return prev.filter((id) => id !== destinationId);
      }
      if (prev.length >= 4) {
        showToast('Comparison supports up to 4 destinations at once. Remove one first.');
        return prev;
      }
      showToast(`Added ${dest?.name || 'destination'} to Comparison (${prev.length + 1}/4)`);
      return [...prev, destinationId];
    });
  };

  const isInCompare = (destinationId: string) => compareList.includes(destinationId);

  const clearCompare = () => {
    setCompareList([]);
    showToast('Cleared destination comparison list');
  };

  const addDestinationToTrip = (destinationId: string, targetTripId?: string) => {
    const dest = DESTINATION_BY_ID.get(destinationId);
    if (!dest) return;

    const newItem = {
      destinationId: dest.id,
      destinationName: dest.name,
      state: dest.state,
      category: dest.category,
      days: Math.max(1, Math.round(dest.avgStayDays || 2)),
      datasetAvgDailySpend: Math.round(dest.domesticAvgDailySpend || dest.avgDailySpend || 2200),
      datasetEntryFee: Math.round(dest.domesticEntryFee ?? dest.entryFee ?? 0),
      notes: `Best season: ${dest.bestSeason || 'All Year'} · Primary transport: ${dest.primaryTransportMode || 'Road'}`,
    };

    setSavedTrips((prev) => {
      if (prev.length === 0) {
        const freshTrip: SavedTripPlan = {
          id: `trip-${Date.now()}`,
          name: `My Bharat Expedition (${dest.state})`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          startDate: new Date().toISOString().slice(0, 10),
          endDate: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
          travellers: 2,
          touristTypePreference: 'Domestic',
          destinations: [newItem],
          customTransportCost: 5000,
          customAccommodationPerNight: 2500,
          customFoodPerDayPerPerson: 800,
          customAdditionalExpenses: 2000,
          useCustomOverrides: false,
          notes: '',
        };
        setActiveTripId(freshTrip.id);
        showToast(`Created new trip with ${dest.name}`);
        return [freshTrip];
      }

      const idToUpdate = targetTripId || activeTripId || prev[0].id;
      return prev.map((trip) => {
        if (trip.id !== idToUpdate) return trip;
        if (trip.destinations.some((d) => d.destinationId === destinationId)) {
          showToast(`${dest.name} is already in "${trip.name}"`);
          return trip;
        }
        showToast(`Added ${dest.name} to "${trip.name}"`);
        return {
          ...trip,
          updatedAt: new Date().toISOString(),
          destinations: [...trip.destinations, newItem],
        };
      });
    });
  };

  const saveTripPlan = (trip: SavedTripPlan) => {
    setSavedTrips((prev) => {
      const exists = prev.some((t) => t.id === trip.id);
      if (exists) {
        return prev.map((t) => (t.id === trip.id ? { ...trip, updatedAt: new Date().toISOString() } : t));
      }
      return [{ ...trip, updatedAt: new Date().toISOString() }, ...prev];
    });
    setActiveTripId(trip.id);
    showToast(`Saved trip plan "${trip.name}"`);
  };

  const deleteTripPlan = (tripId: string) => {
    setSavedTrips((prev) => {
      const next = prev.filter((t) => t.id !== tripId);
      if (activeTripId === tripId) {
        setActiveTripId(next[0]?.id || null);
      }
      return next;
    });
    showToast('Deleted trip plan');
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        selectedDestinationId,
        explorePreset,
        favorites,
        compareList,
        savedTrips,
        activeTripId,
        isSurpriseModalOpen,
        toastMessage,
        navigateTo,
        toggleFavorite,
        isFavorite,
        toggleCompare,
        isInCompare,
        clearCompare,
        addDestinationToTrip,
        saveTripPlan,
        deleteTripPlan,
        setActiveTripId,
        setSurpriseModalOpen,
        showToast,
        clearExplorePreset,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
