import React from 'react';
import { Pill, KeyRound } from 'lucide-react';
import { ApiConfigStatus } from '../services/medicineDataTypes.ts';

interface NavbarProps {
  configStatus: ApiConfigStatus | null;
  onOpenSetup: () => void;
  onScrollToSearch: () => void;
  onScrollToSafety: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  configStatus,
  onOpenSetup,
  onScrollToSearch,
  onScrollToSafety,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-8 px-4 sm:px-6 lg:px-8 py-3.5">
        {/* Zone 1: Single element brand wordmark */}
        <a
          href="/"
          className="flex items-center gap-2 text-slate-900 hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 group"
        >
          <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold shadow-xs group-hover:bg-teal-700 transition-colors">
            <Pill className="w-4 h-4" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            MediCompare
          </span>
        </a>

        {/* Zone 2: 4 single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            onClick={onScrollToSearch}
            className="hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Price Comparison
          </button>
          <button
            onClick={onScrollToSafety}
            className="hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Medical Safety
          </button>
          <a
            href="https://serpapi.com/google-shopping-api"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-teal-700 transition-colors whitespace-nowrap shrink-0"
          >
            SerpApi Engine
          </a>
          <button
            onClick={onOpenSetup}
            className="hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Configuration Guide
          </button>
        </nav>

        {/* Zone 3: 1 primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onOpenSetup}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-slate-600" />
            <span>
              {configStatus?.hasSerpApiKey ? 'API Configured' : 'Setup SerpApi Key'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
