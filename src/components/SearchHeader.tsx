import React, { useState } from 'react';
import { Search, Loader2, Sparkles, AlertCircle } from 'lucide-react';

interface SearchHeaderProps {
  onSearch: (query: string, mode: 'auto' | 'live' | 'demo') => void;
  isLoading: boolean;
  searchMode: 'auto' | 'live' | 'demo';
  setSearchMode: (mode: 'auto' | 'live' | 'demo') => void;
  hasApiKey: boolean;
  errorMessage?: string | null;
}

const EXAMPLE_SEARCHES = [
  'paracetamol 500 mg',
  'cetirizine 10 mg',
  'azithromycin 500 mg',
  'metformin 500 mg',
  'pantoprazole 40 mg',
];

export const SearchHeader: React.FC<SearchHeaderProps> = ({
  onSearch,
  isLoading,
  searchMode,
  setSearchMode,
  hasApiKey,
  errorMessage,
}) => {
  const [queryInput, setQueryInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (queryInput.trim() && !isLoading) {
      onSearch(queryInput.trim(), searchMode);
    }
  };

  const handleExampleClick = (example: string) => {
    setQueryInput(example);
    onSearch(example, searchMode);
  };

  return (
    <div className="w-full bg-white border-b border-slate-200 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight text-balance">
          Smart Medicine Price Comparison Platform
        </h1>
        <p className="mt-3 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
          Compare verified prices from Google Shopping across top pharmacies in India with accurate active ingredient, strength, and pack size matching.
        </p>

        {/* Search Input Form */}
        <form onSubmit={handleSubmit} className="mt-8 max-w-2xl mx-auto">
          <div className="relative flex items-center shadow-sm rounded-xl overflow-hidden border-2 border-slate-300 focus-within:border-teal-600 transition-colors bg-white">
            <div className="pl-4 text-slate-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Enter medicine name, brand, or strength (e.g. Paracetamol 500 mg)..."
              disabled={isLoading}
              className="w-full py-3.5 pl-3 pr-4 text-slate-900 placeholder:text-slate-400 text-sm sm:text-base outline-none bg-transparent"
            />
            <div className="pr-2">
              <button
                type="submit"
                disabled={isLoading || !queryInput.trim()}
                className="flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white font-medium text-sm rounded-lg transition-colors cursor-pointer shrink-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Searching...</span>
                  </>
                ) : (
                  <span>Compare Prices</span>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Error message callout if search failed */}
        {errorMessage && (
          <div className="mt-4 max-w-2xl mx-auto p-3.5 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-2.5 text-left text-sm text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Search notice</p>
              <p className="mt-0.5 text-rose-700">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Example searches: functional buttons */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-700">Popular queries:</span>
          {EXAMPLE_SEARCHES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => handleExampleClick(example)}
              className="px-2.5 py-1 bg-slate-100 hover:bg-teal-50 hover:text-teal-800 hover:border-teal-200 border border-slate-200 rounded-md transition-colors font-medium text-slate-700 cursor-pointer"
            >
              {example}
            </button>
          ))}
        </div>

        {/* Source Mode Segmented Control (Interactive Filter Tabs) */}
        <div className="mt-6 inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
          <button
            type="button"
            onClick={() => setSearchMode('auto')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              searchMode === 'auto'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Auto Mode {hasApiKey ? '(Live API Active)' : '(Demo Catalog)'}
          </button>
          <button
            type="button"
            onClick={() => setSearchMode('live')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              searchMode === 'live'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Live SerpApi (gl=in)
          </button>
          <button
            type="button"
            onClick={() => setSearchMode('demo')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              searchMode === 'demo'
                ? 'bg-white text-amber-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Offline Demonstration Mode
          </button>
        </div>
      </div>
    </div>
  );
};
