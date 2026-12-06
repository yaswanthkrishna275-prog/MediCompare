import React from 'react';
import { Pill } from 'lucide-react';

interface NavbarProps {
  onHomeClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onHomeClick }) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-6 px-4 sm:px-6 lg:px-8 py-3.5">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onHomeClick();
          }}
          className="flex items-center gap-2.5 text-slate-900 hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 group"
        >
          <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold shadow-xs group-hover:bg-teal-700 transition-colors">
            <Pill className="w-4 h-4" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            MediCompare
          </span>
        </a>

        <button
          type="button"
          onClick={onHomeClick}
          className="text-sm font-medium text-slate-600 hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Home
        </button>
      </div>
    </header>
  );
};
