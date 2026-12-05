import React, { useState } from 'react';
import {
  Scale,
  Plus,
  X,
  Star,
  Sparkles,
  ArrowUpRight,
  Trash2,
} from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import { useApp } from '../context/AppContext';
import {
  UNIQUE_DESTINATIONS,
  DESTINATION_BY_ID,
  formatINR,
  formatNumber,
} from '../utils/dataUtils';
import {
  getDestinationPhotoUrl,
  getDestinationArtworkDataUri,
} from '../utils/destinationVisuals';

export const ComparisonPage: React.FC = () => {
  const {
    compareList,
    toggleCompare,
    clearCompare,
    navigateTo,
    addDestinationToTrip,
  } = useApp();

  const [selectedToAdd, setSelectedToAdd] = useState<string>(
    UNIQUE_DESTINATIONS[0]?.id || ''
  );

  const comparedDestinations = compareList
    .map((id) => DESTINATION_BY_ID.get(id))
    .filter((d): d is NonNullable<typeof d> => d !== undefined);

  const handleAdd = () => {
    if (!selectedToAdd) return;
    if (!compareList.includes(selectedToAdd)) {
      toggleCompare(selectedToAdd);
    }
  };

  // Visual Comparison Chart Datasets
  const spendChartData = {
    labels: comparedDestinations.map((d) => d.name),
    datasets: [
      {
        label: 'Domestic Avg Daily Spend (₹)',
        data: comparedDestinations.map((d) => d.domesticAvgDailySpend ?? d.avgDailySpend ?? 0),
        backgroundColor: '#244C3B',
        borderRadius: 6,
      },
      {
        label: 'Foreign Avg Daily Spend (₹)',
        data: comparedDestinations.map((d) => d.foreignAvgDailySpend ?? d.avgDailySpend ?? 0),
        backgroundColor: '#D99B48',
        borderRadius: 6,
      },
    ],
  };

  const visitsChartData = {
    labels: comparedDestinations.map((d) => d.name),
    datasets: [
      {
        label: 'Total Recorded Visits',
        data: comparedDestinations.map((d) => d.totalTourists),
        backgroundColor: '#101D2B',
        borderRadius: 6,
      },
    ],
  };

  const ratingAndStayChartData = {
    labels: comparedDestinations.map((d) => d.name),
    datasets: [
      {
        label: 'Visitor Rating (out of 5)',
        data: comparedDestinations.map((d) => d.avgRating ?? 0),
        backgroundColor: '#D99B48',
        borderRadius: 6,
      },
      {
        label: 'Avg Stay Duration (Days)',
        data: comparedDestinations.map((d) => d.avgStayDays ?? 0),
        backgroundColor: '#244C3B',
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="border-b border-[#101D2B]/10 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
            Multi-Destination Side-by-Side Matrix (2 to 4 Destinations)
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#101D2B] mt-1">
            Destination Comparison
          </h1>
          <p className="text-sm text-[#101D2B]/70 mt-1 max-w-2xl">
            Compare 2 to 4 Indian destinations side-by-side across all 12 empirical parameters from <code className="font-mono">India_Tourism_Dataset.csv</code>.
          </p>
        </div>

        {/* Add Destination to Compare Bar */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto max-w-full">
          <select
            value={selectedToAdd}
            onChange={(e) => setSelectedToAdd(e.target.value)}
            disabled={comparedDestinations.length >= 4}
            className="w-full sm:w-auto max-w-full min-w-0 bg-white border border-[#101D2B]/15 rounded-xl px-3 py-2.5 text-xs font-medium disabled:opacity-50"
          >
            {UNIQUE_DESTINATIONS.map((d) => (
              <option key={d.id} value={d.id} disabled={compareList.includes(d.id)}>
                {d.name} ({d.state} · {d.category})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleAdd}
            disabled={comparedDestinations.length >= 4 || compareList.includes(selectedToAdd)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#244C3B] text-[#F8F7F3] text-xs font-semibold hover:bg-[#101D2B] transition-colors disabled:opacity-40"
          >
            <Plus className="w-4 h-4 text-[#D99B48]" />
            Add Destination ({comparedDestinations.length}/4)
          </button>

          {comparedDestinations.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl bg-white border border-[#101D2B]/15 text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All
            </button>
          )}
        </div>
      </div>

      {comparedDestinations.length >= 1 ? (
        <>
          {/* Side-by-Side Comparison Matrix Table */}
          <div className="bg-white border border-[#101D2B]/12 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#101D2B] text-[#F8F7F3]">
                    <th className="py-5 px-5 font-semibold w-52 align-top">
                      <span className="text-xs uppercase tracking-widest text-[#D99B48] block">
                        Dataset Parameter
                      </span>
                      <span className="font-serif-display text-xl font-bold mt-1 block">
                        Comparing {comparedDestinations.length} of 4
                      </span>
                    </th>
                    {comparedDestinations.map((dest) => (
                      <th key={dest.id} className="py-4 px-5 min-w-[230px] align-top">
                        <div className="relative h-32 rounded-xl overflow-hidden mb-3 border border-[#F8F7F3]/15">
                          <img
                            src={getDestinationPhotoUrl(
                              dest.name,
                              dest.category,
                              dest.state,
                              0
                            )}
                            alt={dest.name}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src =
                                getDestinationArtworkDataUri(
                                  dest.name,
                                  dest.category,
                                  dest.state,
                                  0
                                );
                            }}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => toggleCompare(dest.id)}
                            title="Remove from comparison"
                            className="absolute top-2 right-2 p-1 rounded-md bg-[#101D2B]/80 text-[#F8F7F3] hover:bg-red-600 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-[11px] uppercase tracking-wider text-[#D99B48] block">
                          {dest.category}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            navigateTo('destination-detail', { destinationId: dest.id })
                          }
                          className="font-serif-display text-xl font-bold text-[#F8F7F3] hover:text-[#D99B48] inline-flex items-center gap-1 text-left"
                        >
                          {dest.name}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#101D2B]/10">
                  <tr>
                    <td className="py-3.5 px-5 font-semibold bg-[#F8F7F3]">1. State</td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-3.5 px-5 font-medium">{d.state}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-semibold bg-[#F8F7F3]">2. District</td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-3.5 px-5">{d.district}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-semibold bg-[#F8F7F3]">3. Category</td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-3.5 px-5 font-semibold text-[#244C3B]">
                        {d.category}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-semibold bg-[#F8F7F3]">4. Visitor Rating</td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-3.5 px-5 font-mono font-bold">
                        {d.avgRating !== null ? (
                          <span className="inline-flex items-center gap-1 text-[#101D2B]">
                            <Star className="w-3.5 h-3.5 text-[#D99B48] fill-[#D99B48]" />
                            {d.avgRating.toFixed(2)} / 5.0
                          </span>
                        ) : (
                          'Information not available'
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-semibold bg-[#F8F7F3]">
                      5. Average Stay Duration
                    </td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-3.5 px-5 font-mono">
                        {d.avgStayDays !== null ? `${d.avgStayDays} Days` : 'Information not available'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-semibold bg-[#F8F7F3]">
                      6. Average Daily Spend
                    </td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-3.5 px-5 font-mono">
                        <div className="font-bold text-[#101D2B]">
                          Overall: {formatINR(d.avgDailySpend)}
                        </div>
                        <div className="text-[11px] text-[#101D2B]/65">
                          Dom: {formatINR(d.domesticAvgDailySpend)} · For: {formatINR(d.foreignAvgDailySpend)}
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-semibold bg-[#F8F7F3]">7. Entry Fee</td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-3.5 px-5 font-mono">
                        <div>Domestic: <strong>{formatINR(d.domesticEntryFee ?? d.entryFee)}</strong></div>
                        <div className="text-[11px] text-[#101D2B]/65">
                          Foreign: {formatINR(d.foreignEntryFee)}
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-semibold bg-[#F8F7F3]">
                      8. Recorded Tourist Count
                    </td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-3.5 px-5 font-mono">
                        <div className="font-bold text-[#101D2B]">
                          {formatNumber(d.totalTourists)}
                        </div>
                        <div className="text-[11px] text-[#101D2B]/60">
                          Dom: {formatNumber(d.domesticTourists)} · For: {formatNumber(d.foreignTourists)} ({d.recordCount} recs)
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-semibold bg-[#F8F7F3]">9. Transport Mode</td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-3.5 px-5">
                        <span className="font-semibold block">
                          Primary: {d.primaryTransportMode || 'N/A'}
                        </span>
                        <span className="text-[11px] text-[#101D2B]/60">
                          All: {d.transportModes.join(', ') || 'N/A'}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-semibold bg-[#F8F7F3]">10. Stay Facility</td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-3.5 px-5">
                        <span className="font-semibold block">
                          Primary: {d.primaryStayFacility || 'N/A'}
                        </span>
                        <span className="text-[11px] text-[#101D2B]/60">
                          All: {d.stayFacilities.join(', ') || 'N/A'}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-semibold bg-[#F8F7F3]">11. Tourism Season</td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-3.5 px-5">
                        <span className="font-semibold text-[#244C3B] block">
                          Peak: {d.bestSeason || 'All Year'}
                        </span>
                        <span className="text-[11px] text-[#101D2B]/60">
                          Recorded: {d.tourismSeasons.join(', ')}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-semibold bg-[#F8F7F3]">
                      12. Hidden Gem Status
                    </td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-3.5 px-5">
                        {d.hiddenGem ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#244C3B] text-[#F8F7F3] font-semibold">
                            <Sparkles className="w-3 h-3 text-[#D99B48]" />
                            Yes (Hidden Gem)
                          </span>
                        ) : (
                          <span className="text-[#101D2B]/70">No (Major Landmark)</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-semibold bg-[#F8F7F3]">
                      13. Nearest Airport (Internet)
                    </td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-3.5 px-5">
                        {d.enrichedData.nearestAirport}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-semibold bg-[#F8F7F3]">
                      14. Nearest Railway (Internet)
                    </td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-3.5 px-5">
                        {d.enrichedData.nearestRailway}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-semibold bg-[#F8F7F3]">
                      15. Visiting Hours &amp; Ideal Months
                    </td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-3.5 px-5">
                        <span className="font-semibold text-[#244C3B] block">
                          {d.enrichedData.idealMonths}
                        </span>
                        <span className="text-[11px] text-[#101D2B]/65">
                          {d.enrichedData.visitingHours}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-4 px-5 font-semibold bg-[#F8F7F3]">Quick Actions</td>
                    {comparedDestinations.map((d) => (
                      <td key={d.id} className="py-4 px-5 space-x-2">
                        <button
                          type="button"
                          onClick={() => addDestinationToTrip(d.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#244C3B] text-[#F8F7F3] font-semibold hover:bg-[#101D2B] transition-colors"
                        >
                          + Add to Trip
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Visual Comparison Charts */}
          <section className="space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#244C3B]">
                Visual Benchmarking
              </span>
              <h2 className="font-serif-display text-3xl font-bold text-[#101D2B] mt-1">
                Side-by-Side Comparison Charts
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-[#101D2B] mb-4">
                  Avg Daily Spending Comparison (₹)
                </h3>
                <div className="h-64">
                  <Bar
                    data={spendChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { position: 'bottom' } },
                    }}
                  />
                </div>
              </div>

              <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-[#101D2B] mb-4">
                  Total Recorded Tourist Visits
                </h3>
                <div className="h-64">
                  <Bar
                    data={visitsChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { position: 'bottom' } },
                    }}
                  />
                </div>
              </div>

              <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-[#101D2B] mb-4">
                  Visitor Rating &amp; Avg Stay Days
                </h3>
                <div className="h-64">
                  <Bar
                    data={ratingAndStayChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { position: 'bottom' } },
                    }}
                  />
                </div>
              </div>
            </div>
          </section>
        </>
      ) : (
        <div className="bg-white border border-[#101D2B]/12 rounded-2xl p-12 text-center max-w-lg mx-auto space-y-4">
          <Scale className="w-10 h-10 text-[#244C3B] mx-auto" />
          <h3 className="font-serif-display text-2xl font-bold text-[#101D2B]">
            Your Comparison Matrix is Empty
          </h3>
          <p className="text-xs text-[#101D2B]/70">
            Select 2 to 4 destinations using the dropdown selector above or click the scale icon on any destination card to compare them side-by-side.
          </p>
        </div>
      )}
    </div>
  );
};
