# BHARAT EXPLORER 🇮🇳

> **Discover India. Explore Beyond the Ordinary.**
> A comprehensive Indian tourism discovery, spatial mapping, travel & budget planning, destination comparison, and empirical data analytics platform.

---

## 🌏 Overview

**BHARAT EXPLORER** is an editorial-grade travel discovery and tourism intelligence platform built to showcase the extraordinary breadth of Indian travel—from the high-altitude passes of Ladakh and Arunachal Pradesh to the coral lagoons of Lakshadweep, the living root bridges of Meghalaya, the royal citadels of Rajasthan, and the coastal hamlets of the Konkan and Malabar shores.

Unlike generic travel templates that rely on placeholder text or fabricated metrics, Bharat Explorer is powered by a unified **6,651-record chronological tourism dataset (`2015–2025`)** combined with real-time **Wikipedia & Wikimedia Commons enrichment**, giving travellers and researchers an authentic lens into **328 unique destinations** across **all 36 Indian States and Union Territories**.

---

## 📊 Dataset & Coverage at a Glance

| Metric | Coverage |
| :--- | :--- |
| **Unique Destinations** | **328** verified destinations across India |
| **States & Union Territories** | **36** (All 28 States + 8 Union Territories) |
| **Verified Hidden Gems** | **165** offbeat & uncrowded sanctuaries (`Hidden_Gem = Yes`) |
| **Major Landmarks** | **163** iconic heritage, spiritual, and natural wonders |
| **Chronological Records** | **6,651** monthly & yearly Domestic and Foreign visitor records (`2015–2025`) |
| **Landscape Categories** | **9** (`Historical`, `Nature`, `Hill Station`, `Religious`, `Beach`, `Wildlife`, `Waterfall`, `Cultural`, `Village`) |
| **Photography & Geo-Data** | **100%** verified Wikimedia Commons photography, Wikipedia summaries, and GPS coordinates |

---

## ✨ Core Platform Modules

### 1. Editorial Home & Discovery Hub
- Hero search engine across destinations, states, districts, and landscape categories.
- **Trending Destinations** ranked by cumulative recorded tourist footfall.
- **Popular States & Union Territories** with regional footfall and rating summaries.
- **Explore by Category** taxonomy cards with real destination counts, hidden gem ratios, and average daily budgets.
- **Seasonal Destinations** interactive switcher (`Winter`, `Summer`, `Monsoon`, `All Year`).
- **"Surprise Me!" Randomizer Modal** for serendipitous travel discovery across all 328 destinations or Hidden Gems only.

### 2. Complete Destination Directory (`Explore Destinations`)
- Aggregates repeated monthly records into **328 unique destination profiles**.
- Multi-dimensional filtering by **State (36)**, **District**, **Category (9)**, **Tourism Season**, **Hidden Gem Status**, **Minimum Visitor Rating**, and **Maximum Daily Spending (₹)**.
- Instant sorting by Tourist Visits, Visitor Rating, Alphabetical (`A → Z`), and Average Daily Spending (`Low → High` or `High → Low`).

### 3. Destination Dossier (`Destination Details`)
- Multi-photo **Wikimedia Commons gallery** with instant fallback to bespoke SVG travel artwork.
- Encyclopedic summary and live **"Sync Live Internet Data"** button that queries the Wikipedia REST API on demand.
- Complete empirical dossier: Domestic vs. Foreign daily spending, entry fees, average stay duration, visitor rating, transport modes, and stay facility tiers.
- **Connectivity & Travel Logistics**: Nearest airport, railway junction, highway access, visiting hours, terrain type, and seasonal insider tips.
- Interactive **Destination Expense Calculator** and three destination-specific Chart.js visualizations (Yearly Trend, Monthly Seasonality, and Domestic vs. Foreign Visitor Split).

### 4. Hidden Gems Explorer (`Hidden Gems of India`)
- Dedicated sanctuary for **165 lesser-known destinations** across all 36 States and Union Territories—from *Sandhan Valley*, *Lonar Crater Lake*, and *Gurez Valley* to *Dzukou Valley*, *Gandikota Grand Canyon*, and *Bangaram Atoll*.
- Includes an analytical comparison of Hidden Gems vs. Major Landmarks across visitor volume, ratings, and daily affordability.

### 5. Interactive India Map (`Leaflet + OpenStreetMap`)
- Plots all **328 destinations** using verified landmark GPS coordinates.
- Color-coded markers distinguishing **Hidden Gems** (Golden Amber `#D99B48`) from **Major Landmarks** (Forest Green `#244C3B`).
- Interactive state fly-to selector, category & search filters, and rich marker popups with photography, ratings, and direct links to destination dossiers or trip plans.

### 6. Interactive Trip Planner (`Multi-Stop Itinerary & Cost Engine`)
- Build custom multi-destination circuits across India and persist multiple trip plans in `localStorage`.
- Side-by-side comparison between **Dataset Empirical Estimates** (`Avg_Daily_Spend` + `Entry_Fee`) and **Custom User Overrides** (transport, hotel, and food/activity budgets).
- Automated day-by-day itinerary timeline generator.

### 7. Budget Travel Explorer (`Reverse Budget Discovery`)
- Input your total budget (₹), trip duration (days), group size, and traveler profile (`Domestic` or `Foreign`) to immediately classify all 328 destinations into:
  - **Within Budget**
  - **Slightly Above Budget** (within +25% stretch)
  - **Premium / Above Budget**

### 8. Side-by-Side Destination Comparison (`2 to 4 Destinations`)
- Compare up to 4 destinations simultaneously across 12 empirical parameters (State, District, Category, Hidden Gem status, Total Visits, Domestic/Foreign split, Stay Duration, Daily Spend, Entry Fee, Rating, Transport, Stay Facility, and Best Season) alongside comparative bar charts.

### 9. Tourism Analytics Dashboard (`12 Interactive Charts`)
- Powered by **Chart.js** with 8 cross-filtering dimensions (`Year`, `Month`, `State`, `District`, `Destination`, `Tourist Type`, `Category`, `Season`):
  1. Yearly Tourism Growth (`2015–2025`)
  2. Monthly Seasonality Curve (`Jan–Dec`)
  3. Top States by Tourist Volume
  4. Top 10 Most Visited Destinations
  5. Domestic vs. Foreign Tourist Distribution
  6. Category-wise Tourism Share
  7. Average Daily Spending by Category
  8. Transport Mode Preferences (`Road`, `Rail`, `Air`, `Mixed`)
  9. Stay Facility Availability (`High`, `Medium`, `Low`, `Limited`)
  10. Hidden Gems vs. Popular Destinations Footfall
  11. Highest Rated Destinations
  12. Seasonal Tourism Distribution (`Winter`, `Summer`, `Monsoon`, `All Year`)

### 10. Statistical Reports & Data Explorer
- Comprehensive State-wise, Category-wise, and Hidden Gem vs. Mainstream analytical summary tables, plus a searchable, paginated raw record browser for all **6,651 chronological records**.

---

## 🎨 Visual Identity & Mobile Experience

- **Editorial Palette**:
  - Deep Navy (`#101D2B`)
  - Warm Alabaster White (`#F8F7F3`)
  - Himalayan Forest Green (`#244C3B`)
  - Marigold Ochre (`#D99B48`)
  - Soft Stone Grey (`#E9E9E5`)
- **Typography**: *Cormorant Garamond* for editorial headings, *Plus Jakarta Sans* for crisp body legibility, and *JetBrains Mono* for tabular figures and financial metrics.
- **Mobile-First Ergonomics**: Zero horizontal overflow, prominent top-right **Menu** drawer button, horizontal quick-access navigation strip, and a fixed one-thumb mobile bottom navigation bar.

---

## 🛠️ Tech Stack

- **Frontend Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS (`@tailwindcss/vite`)
- **Data Visualization**: Chart.js + `react-chartjs-2`
- **Spatial Mapping**: Leaflet + `react-leaflet` + OpenStreetMap
- **Icons**: Lucide React
- **Persistence**: Browser `localStorage` (Saved Favorites, Comparison Queue, and Multi-Stop Trip Plans)

---

## 🚀 Getting Started Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server (runs on port 3000):**
   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   ```
