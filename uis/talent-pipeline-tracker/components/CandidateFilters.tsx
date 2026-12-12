'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { STATUS_LABELS, STAGE_LABELS } from '@/lib/brasaland-domain';
import type { CandidateStatus, CandidateStage } from '@/types/candidate';

const statusOptions: (CandidateStatus | '')[] = ['', 'received', 'in_progress', 'selected', 'discarded'];
const stageOptions: (CandidateStage | '')[] = ['', 'pending', 'review', 'personal_interview', 'technical_interview', 'offer_presented'];

export function CandidateFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentStatus = searchParams.get('status') || '';
  const currentStage = searchParams.get('stage') || '';
  const currentSearch = searchParams.get('search') || '';

  const [searchInput, setSearchInput] = useState(currentSearch);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      // Only navigate if search input changed from current search param
      if (searchInput !== currentSearch) {
        const params = new URLSearchParams(searchParams);
        if (searchInput) {
          params.set('search', searchInput);
        } else {
          params.delete('search');
        }
        params.delete('page'); // Reset to page 1 on filter change
        router.push(`${pathname}?${params.toString()}`);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, currentSearch, router, pathname, searchParams]);

  const handleStatusChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set('status', value);
    } else {
      params.delete('status');
    }
    params.delete('page'); // Reset to page 1
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleStageChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set('stage', value);
    } else {
      params.delete('stage');
    }
    params.delete('page'); // Reset to page 1
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    router.push(pathname);
  };

  const hasActiveFilters = currentStatus || currentStage || currentSearch;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Estado</label>
          <select
            value={currentStatus}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500"
          >
            <option value="">Todos los estados</option>
            {statusOptions.slice(1).map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status as CandidateStatus].es}
              </option>
            ))}
          </select>
        </div>

        {/* Stage Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Etapa</label>
          <select
            value={currentStage}
            onChange={(e) => handleStageChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500"
          >
            <option value="">Todas las etapas</option>
            {stageOptions.slice(1).map((stage) => (
              <option key={stage} value={stage}>
                {STAGE_LABELS[stage as CandidateStage].es}
              </option>
            ))}
          </select>
        </div>

        {/* Search Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Búsqueda</label>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Nombre o email..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500"
          />
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex justify-end">
          <button
            onClick={handleClearFilters}
            className="text-sm text-gray-600 hover:text-gray-900 font-medium underline"
          >
            Limpiar filtros
          </button>
        </div>
      )}
    </div>
  );
}
