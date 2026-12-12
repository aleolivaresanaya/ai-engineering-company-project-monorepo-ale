'use client';

import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';
import { trackerApi } from '@/services';
import { CandidateCard } from './CandidateCard';
import { getStatusLabel, getStatusColor, getStageLabel, getStageColor } from '@/lib/brasaland-domain';
import type { Candidate, RecordsListResponse } from '@/types/candidate';

interface CandidateListProps {
  status?: string;
  stage?: string;
  search?: string;
  onCandidateCreated?: (candidate: Candidate) => void;
}

type LoadingState = 'idle' | 'loading' | 'error' | 'success';

export function CandidateList({
  status,
  stage,
  search,
  onCandidateCreated,
}: CandidateListProps) {
  const [state, setState] = useState<LoadingState>('loading');
  const [data, setData] = useState<RecordsListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const fetchRecords = useCallback(async () => {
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
  }, [status, stage, search, currentPage]);

  useEffect(() => {
    setCurrentPage(1); // Reset to page 1 when filters change
  }, [status, stage, search]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleRetry = () => {
    fetchRecords();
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

  const hasNextPage = currentPage * pageSize < data.total;
  const hasPrevPage = currentPage > 1;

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

      {/* Pagination */}
      {data.total > pageSize && (
        <div className="flex items-center justify-between bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-600">
            Página {currentPage} de {Math.ceil(data.total / pageSize)}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={!hasPrevPage}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              Anterior
            </button>
            <button
              onClick={() => setCurrentPage((p) => p + 1)}
              disabled={!hasNextPage}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
