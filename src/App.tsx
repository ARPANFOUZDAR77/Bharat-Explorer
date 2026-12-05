/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SurpriseMeModal } from './components/SurpriseMeModal';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { DestinationDetailPage } from './pages/DestinationDetailPage';
import { HiddenGemsPage } from './pages/HiddenGemsPage';
import { IndiaMapPage } from './pages/IndiaMapPage';
import { TripPlannerPage } from './pages/TripPlannerPage';
import { BudgetExplorerPage } from './pages/BudgetExplorerPage';
import { ComparisonPage } from './pages/ComparisonPage';
import { AnalyticsDashboardPage } from './pages/AnalyticsDashboardPage';
import { StatisticsPage } from './pages/StatisticsPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { AboutPage } from './pages/AboutPage';

const MainRouter: React.FC = () => {
  const { currentPage, toastMessage } = useApp();

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'explore':
        return <ExplorePage />;
      case 'destination-detail':
        return <DestinationDetailPage />;
      case 'hidden-gems':
        return <HiddenGemsPage />;
      case 'map':
        return <IndiaMapPage />;
      case 'trip-planner':
        return <TripPlannerPage />;
      case 'budget-explorer':
        return <BudgetExplorerPage />;
      case 'compare':
        return <ComparisonPage />;
      case 'analytics':
        return <AnalyticsDashboardPage />;
      case 'statistics':
        return <StatisticsPage />;
      case 'favorites':
        return <FavoritesPage />;
      case 'about':
        return <AboutPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden flex flex-col bg-[#F8F7F3] text-[#101D2B] pb-14 md:pb-0">
      <Navbar />
      <main className="flex-1 w-full max-w-full overflow-x-hidden">{renderPage()}</main>
      <Footer />
      <SurpriseMeModal />

      {/* Non-blocking Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-16 md:bottom-5 right-3 sm:right-5 left-3 sm:left-auto z-50 bg-[#101D2B] text-[#F8F7F3] border border-[#D99B48]/50 px-4 py-3 rounded-xl shadow-2xl text-xs font-medium flex items-center gap-2.5 animate-fade-in no-print">
          <span className="w-2 h-2 rounded-full bg-[#D99B48] shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainRouter />
    </AppProvider>
  );
}
