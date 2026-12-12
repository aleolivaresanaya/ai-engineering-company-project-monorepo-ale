'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { trackerApi } from '@/services';
import { CandidateCard } from './CandidateCard';
import type { RecordsListResponse } from '@/types/candidate';

interface CandidateListProps {
  status?: string;
  stage?: string;
  search?: string;
}

type LoadingState = 'idle' | 'loading' | 'error' | 'success';

export function CandidateList({
  status,
  stage,
  search,
}: CandidateListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [state, setState] = useState<LoadingState>('loading');
  const [data, setData] = useState<RecordsListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pageSize = 10;
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  // Track previous filter values to detect actual changes
  const prevFiltersRef = useRef<{ status?: string; stage?: string; search?: string }>({
    status,
    stage,
    search,
  });

  // Reset page to 1 when filters actually change
  useEffect(() => {
    const prevFilters = prevFiltersRef.current;
    const filtersChanged =
      prevFilters.status !== status ||
      prevFilters.stage !== stage ||
      prevFilters.search !== search;

    if (filtersChanged && currentPage !== 1) {
      const params = new URLSearchParams();
      if (status) params.set('status', status);
      if (stage) params.set('stage', stage);
      if (search) params.set('search', search);
      params.set('page', '1');
      router.push(`?${params.toString()}`);
    }

    prevFiltersRef.current = { status, stage, search };
  }, [status, stage, search, currentPage, router]);

  useEffect(() => {
    const fetchRecords = async () => {
      setState('loading');
      setError(null);

      try {
        const result = await trackerApi.getRecords({
          status: status || undefined,
          stage: stage || undefined,
          search: search || undefined,
          page: currentPage,
          limit: pageSize,
        });
        setData(result);
        setState('success');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
        setError(errorMessage);
        setState('error');
      }
    };

    fetchRecords();
  }, [status, stage, search, currentPage]);

  const handleRetry = () => {
    setState('loading');
    setError(null);

    trackerApi.getRecords({
      status: status || undefined,
      stage: stage || undefined,
      search: search || undefined,
      page: currentPage,
      limit: pageSize,
    }).then((result) => {
      setData(result);
      setState('success');
    }).catch((err) => {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      setState('error');
    });
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      const params = new URLSearchParams(searchParams);
      params.set('page', String(currentPage - 1));
      router.push(`?${params.toString()}`);
    }
  };

  const handleNextPage = () => {
    if (data && currentPage < Math.ceil(data.total / pageSize)) {
      const params = new URLSearchParams(searchParams);
      params.set('page', String(currentPage + 1));
      router.push(`?${params.toString()}`);
    }
  };

  if (state === 'loading') {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-24 bg-gradient-to-r from-gray-200 to-gray-100 rounded-lg animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (state === 'error') {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-red-800 mb-2">Error al cargar candidaturas</h3>
            <p className="text-red-700 mb-4">{error}</p>
          </div>
        </div>
        <button
          onClick={handleRetry}
          className="bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-lg transition-colors"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (!data || data.data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-12 text-center">
        <div className="mb-4">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6v6m0 0v6m0-6h6m0 0h6m-6-6H6m0 0H0"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No hay candidaturas</h3>
        <p className="text-gray-600 mb-4">
          {status || stage || search
            ? 'No se encontraron candidaturas con los filtros aplicados.'
            : 'Comienza añadiendo tu primera candidatura.'}
        </p>
        {(status || stage || search) && (
          <div className="text-sm text-gray-600">
            Prueba a modificar los filtros de búsqueda.
          </div>
        )}
      </div>
    );
  }

  const totalPages = Math.ceil(data.total / pageSize);

  return (
    <div className="space-y-6">
      {/* Results Summary */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-4">
        <p className="text-sm text-gray-700">
          <span className="font-semibold text-gray-900">{data.total}</span> candidatura
          {data.total !== 1 ? 's' : ''} encontrada
          {data.total !== 1 ? 's' : ''}
          {status || stage || search ? ' con los filtros aplicados' : ''}
        </p>
      </div>

      {/* Candidates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.data.map((candidate) => (
          <Link
            key={candidate.id}
            href={`/candidates/${candidate.id}`}
            className="hover:shadow-lg transition-shadow"
          >
            <CandidateCard candidate={candidate} />
          </Link>
        ))}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white rounded-lg shadow p-4">
          <button
            onClick={handlePreviousPage}
            disabled={currentPage === 1}
            className="px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
          >
            ← Anterior
          </button>

          <div className="text-sm text-gray-600 font-medium">
            Página <span className="font-semibold text-gray-900">{currentPage}</span> de{' '}
            <span className="font-semibold text-gray-900">{totalPages}</span>
            {' '}({data.total} candidatura{data.total !== 1 ? 's' : ''})
          </div>

          <button
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            className="px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
}
