import React, { useState, useEffect, useMemo } from 'react';
import {
  Filter,
  ArrowUpDown,
  LayoutGrid,
  Table as TableIcon,
  Search,
  AlertCircle,
  HelpCircle,
  Sparkles,
  Pill,
} from 'lucide-react';
import { Navbar } from './components/Navbar.tsx';
import { SearchHeader } from './components/SearchHeader.tsx';
import { PriceSummaryCard } from './components/PriceSummaryCard.tsx';
import { OfferCard } from './components/OfferCard.tsx';
import { ComparisonTable } from './components/ComparisonTable.tsx';
import { ApiSetupModal } from './components/ApiSetupModal.tsx';
import { MedicalDisclaimer } from './components/MedicalDisclaimer.tsx';
import {
  MedicineOffer,
  SearchApiResponse,
  ApiConfigStatus,
  MatchConfidence,
} from './services/medicineDataTypes.ts';

type SortOption = 'price_asc' | 'price_desc' | 'confidence';
type ConfidenceFilter = 'all' | 'exact' | 'comparable';

export default function App() {
  const [configStatus, setConfigStatus] = useState<ApiConfigStatus | null>(null);
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchResponse, setSearchResponse] = useState<SearchApiResponse | null>(null);
  const [searchMode, setSearchMode] = useState<'auto' | 'live' | 'demo'>('auto');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sorting & Filtering state
  const [sortBy, setSortBy] = useState<SortOption>('price_asc');
  const [confidenceFilter, setConfidenceFilter] = useState<ConfidenceFilter>('all');
  const [selectedSeller, setSelectedSeller] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Fetch API config status on mount
  const fetchConfigStatus = async () => {
    try {
      const res = await fetch('/api/config-status');
      if (res.ok) {
        const data = await res.json();
        setConfigStatus(data);
      }
    } catch {
      // Ignore network errors on initial status check
    }
  };

  useEffect(() => {
    fetchConfigStatus();
    // Execute a default initial search so the user immediately sees a populated comparison
    handleSearch('paracetamol 500 mg', 'auto');
  }, []);

  const handleSearch = async (query: string, mode: 'auto' | 'live' | 'demo') => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const endpoint = `/api/search?q=${encodeURIComponent(query)}&mode=${mode}`;
      const res = await fetch(endpoint);
      const data: SearchApiResponse = await res.json();

      if (!res.ok || !data.success) {
        setErrorMessage(data.error || 'Failed to retrieve medicine prices. Please try again.');
        if (data.errorCode === 'MISSING_API_KEY' && mode === 'live') {
          setIsSetupOpen(true);
        }
      }

      setSearchResponse(data);
      // Reset filter selections for new query
      setSelectedSeller('all');
      setConfidenceFilter('all');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Communication error';
      setErrorMessage(`Search error: ${msg}. Check backend server.`);
    } finally {
      setIsLoading(false);
    }
  };

  // Extract unique sellers from current response
  const availableSellers = useMemo(() => {
    if (!searchResponse?.offers) return [];
    const sellers = new Set<string>();
    searchResponse.offers.forEach((o) => {
      if (o.seller) sellers.add(o.seller);
    });
    return Array.from(sellers).sort();
  }, [searchResponse]);

  // Filtered and sorted offers
  const processedOffers = useMemo(() => {
    if (!searchResponse?.offers) return [];

    let list = [...searchResponse.offers];

    // Filter by seller
    if (selectedSeller !== 'all') {
      list = list.filter((o) => o.seller.toLowerCase() === selectedSeller.toLowerCase());
    }

    // Filter by match confidence
    if (confidenceFilter === 'exact') {
      list = list.filter((o) => o.matchConfidence === 'exact');
    } else if (confidenceFilter === 'comparable') {
      list = list.filter((o) => o.isComparable);
    }

    // Sort
    list.sort((a, b) => {
      if (sortBy === 'price_asc') {
        return (a.price || Infinity) - (b.price || Infinity);
      }
      if (sortBy === 'price_desc') {
        return (b.price || -Infinity) - (a.price || -Infinity);
      }
      if (sortBy === 'confidence') {
        const order: Record<MatchConfidence, number> = {
          exact: 0,
          close: 1,
          variant: 2,
          uncertain: 3,
        };
        return order[a.matchConfidence] - order[b.matchConfidence];
      }
      return 0;
    });

    return list;
  }, [searchResponse, selectedSeller, confidenceFilter, sortBy]);

  const lowestPriceId = useMemo(() => {
    return searchResponse?.summary.lowestPriceOffer?.id;
  }, [searchResponse]);

  const scrollToSearch = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSafety = () => {
    const el = document.getElementById('safety-advisory');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      {/* Top Bar Navigation */}
      <Navbar
        configStatus={configStatus}
        onOpenSetup={() => setIsSetupOpen(true)}
        onScrollToSearch={scrollToSearch}
        onScrollToSafety={scrollToSafety}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {/* Search & Hero Section */}
        <SearchHeader
          onSearch={handleSearch}
          isLoading={isLoading}
          searchMode={searchMode}
          setSearchMode={setSearchMode}
          hasApiKey={Boolean(configStatus?.hasSerpApiKey)}
          errorMessage={errorMessage}
        />

        {/* Results Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* Notice banner if server returned an informational note */}
          {searchResponse?.notice && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start justify-between gap-3 shadow-xs">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Catalog Notice</p>
                  <p className="mt-0.5 leading-relaxed">{searchResponse.notice}</p>
                </div>
              </div>
              {!configStatus?.hasSerpApiKey && (
                <button
                  onClick={() => setIsSetupOpen(true)}
                  className="px-3 py-1 bg-amber-200 hover:bg-amber-300 text-amber-900 rounded-md font-semibold text-xs whitespace-nowrap cursor-pointer transition-colors"
                >
                  Setup Key
                </button>
              )}
            </div>
          )}

          {/* Price Comparison Summary Card */}
          {searchResponse && searchResponse.offers.length > 0 && (
            <PriceSummaryCard summary={searchResponse.summary} />
          )}

          {/* Controls Bar: Filters, Sort, and View Modes */}
          {searchResponse && searchResponse.offers.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
              {/* Left: Filters */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filter:</span>
                </div>

                {/* Match Filter Tabs */}
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
                  <button
                    onClick={() => setConfidenceFilter('all')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                      confidenceFilter === 'all'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All ({searchResponse.offers.length})
                  </button>
                  <button
                    onClick={() => setConfidenceFilter('exact')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                      confidenceFilter === 'exact'
                        ? 'bg-white text-teal-800 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Exact Matches
                  </button>
                  <button
                    onClick={() => setConfidenceFilter('comparable')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                      confidenceFilter === 'comparable'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Comparable Basis
                  </button>
                </div>

                {/* Seller Dropdown */}
                {availableSellers.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="seller-select" className="text-xs text-slate-500 sr-only">
                      Seller
                    </label>
                    <select
                      id="seller-select"
                      value={selectedSeller}
                      onChange={(e) => setSelectedSeller(e.target.value)}
                      className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:border-teal-600 cursor-pointer"
                    >
                      <option value="all">All Sellers ({availableSellers.length})</option>
                      {availableSellers.map((seller) => (
                        <option key={seller} value={seller}>
                          {seller}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Right: Sort and View Switcher */}
              <div className="flex items-center gap-3 justify-between md:justify-end">
                {/* Sort selector */}
                <div className="flex items-center gap-1.5">
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-xs text-slate-500">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:border-teal-600 cursor-pointer"
                  >
                    <option value="price_asc">Lowest Price First</option>
                    <option value="price_desc">Highest Price First</option>
                    <option value="confidence">Best Match Confidence</option>
                  </select>
                </div>

                {/* View Mode Toggle */}
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                      viewMode === 'grid'
                        ? 'bg-white text-teal-800 shadow-xs'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                    title="Grid Card View"
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('table')}
                    className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                      viewMode === 'table'
                        ? 'bg-white text-teal-800 shadow-xs'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                    title="Detailed Comparison Table"
                  >
                    <TableIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Loading Skeleton */}
          {isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                  <div className="h-6 bg-slate-100 rounded w-1/3"></div>
                  <div className="h-16 bg-slate-100 rounded"></div>
                  <div className="h-8 bg-slate-100 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          )}

          {/* Display Offers (Cards vs Table) */}
          {!isLoading && searchResponse && processedOffers.length > 0 && (
            <div>
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {processedOffers.map((offer) => (
                    <OfferCard
                      key={offer.id}
                      offer={offer}
                      isLowestPrice={offer.id === lowestPriceId}
                    />
                  ))}
                </div>
              ) : (
                <ComparisonTable
                  offers={processedOffers}
                  lowestPriceId={lowestPriceId}
                />
              )}
            </div>
          )}

          {/* Empty state when no offers match filter */}
          {!isLoading && searchResponse && searchResponse.offers.length > 0 && processedOffers.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
              <Pill className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900">No matching offers found</h3>
              <p className="mt-1 text-xs text-slate-500">
                Try resetting your seller or match confidence filters to view all available listings.
              </p>
              <button
                onClick={() => {
                  setConfidenceFilter('all');
                  setSelectedSeller('all');
                }}
                className="mt-4 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium text-xs rounded-lg transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Empty state when search returned 0 results */}
          {!isLoading && searchResponse && searchResponse.offers.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center max-w-lg mx-auto">
              <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900">
                No pharmacy listings found
              </h3>
              <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                We couldn&apos;t find Google Shopping offers for &ldquo;{searchResponse.query}&rdquo;.
                Try searching with the common active salt or brand name:
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  onClick={() => handleSearch('paracetamol 500 mg', searchMode)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-teal-50 text-slate-800 text-xs font-semibold rounded-md border border-slate-200 cursor-pointer"
                >
                  Paracetamol 500 mg
                </button>
                <button
                  onClick={() => handleSearch('cetirizine 10 mg', searchMode)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-teal-50 text-slate-800 text-xs font-semibold rounded-md border border-slate-200 cursor-pointer"
                >
                  Cetirizine 10 mg
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Medical & Regulatory Safety Advisory */}
        <MedicalDisclaimer />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900">MediCompare</span>
            <span aria-hidden="true">·</span>
            <span>Independent Indian Medicine Price Comparison</span>
          </div>
          <div className="flex items-center gap-4 text-slate-500">
            <span>Data: Google Shopping (gl=in) via SerpApi</span>
            <span aria-hidden="true">·</span>
            <button
              onClick={() => setIsSetupOpen(true)}
              className="hover:text-teal-700 underline cursor-pointer"
            >
              API Key Setup
            </button>
          </div>
        </div>
      </footer>

      {/* API Setup & Diagnostics Modal */}
      <ApiSetupModal
        isOpen={isSetupOpen}
        onClose={() => setIsSetupOpen(false)}
        configStatus={configStatus}
        onRefreshStatus={fetchConfigStatus}
      />
    </div>
  );
}
