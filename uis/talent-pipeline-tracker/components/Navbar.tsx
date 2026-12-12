'use client';

import { useState } from 'react';

interface NavbarProps {
  onNewCandidateClick: () => void;
}

export function Navbar({ onNewCandidateClick }: NavbarProps) {
  return (
    <nav className="bg-gradient-to-r from-amber-900 via-orange-700 to-red-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-amber-200 rounded-lg flex items-center justify-center font-bold text-amber-900">
            B
          </div>
          <div>
            <h1 className="text-xl font-bold">Brasaland</h1>
            <p className="text-sm text-amber-100">People & Talent</p>
          </div>
        </div>

        <button
          onClick={onNewCandidateClick}
          className="bg-amber-200 hover:bg-amber-100 text-amber-900 font-semibold px-5 py-2 rounded-lg transition-colors flex items-center space-x-2 shadow-md"
        >
          <span className="text-lg">+</span>
          <span>Nueva Candidatura</span>
        </button>
      </div>
    </nav>
  );
}
