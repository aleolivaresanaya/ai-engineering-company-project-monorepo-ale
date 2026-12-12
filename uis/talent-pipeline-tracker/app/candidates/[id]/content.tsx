'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { trackerApi } from '@/services';
import { CandidatePipelineControls, CandidateNotes, CandidateFormModal, Toast } from '@/components';
import { getStatusColor, getStatusLabel, getStageColor, getStageLabel } from '@/lib/brasaland-domain';
import type { Candidate } from '@/types/candidate';

type UIState = 'loading' | 'error' | 'success';

export default function CandidateDetailContent() {
  const params = useParams<{ id: string }>();
  const candidateId = params.id;

  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [uiState, setUiState] = useState<UIState>('loading');
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Cargar datos del candidato
  useEffect(() => {
    const loadCandidate = async () => {
      setUiState('loading');
      setError(null);

      try {
        const fetchedCandidate = await trackerApi.getRecordById(candidateId);
        setCandidate(fetchedCandidate);
        setUiState('success');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Error al cargar candidato';
        setError(errorMessage);
        setUiState('error');
      }
    };

    loadCandidate();
  }, [candidateId]);

  const handleEditSuccess = useCallback((updatedCandidate: Candidate) => {
    setCandidate(updatedCandidate);
    setIsEditModalOpen(false);
    setToast({ message: 'Candidatura actualizada correctamente', type: 'success' });

    // Hide toast after 4 seconds
    setTimeout(() => setToast(null), 4000);
  }, []);

  const handleRetry = useCallback(async () => {
    setUiState('loading');
    setError(null);

    try {
      const fetchedCandidate = await trackerApi.getRecordById(candidateId);
      setCandidate(fetchedCandidate);
      setUiState('success');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar candidato';
      setError(errorMessage);
      setUiState('error');
    }
  }, [candidateId]);

  const handleNotesCountChange = useCallback((count: number) => {
    setCandidate((prev) => (prev ? { ...prev, notes_count: count } : null));
  }, []);

  const handleCandidateUpdate = useCallback((updates: Partial<Candidate>) => {
    setCandidate((prev) => (prev ? { ...prev, ...updates } : null));
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Estado: Cargando
  if (uiState === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 h-10 bg-gray-200 rounded w-24 animate-pulse"></div>
          <div className="bg-white rounded-lg shadow p-8 flex justify-center">
            <div className="animate-spin h-12 w-12 border-4 border-amber-600 border-t-transparent rounded-full"></div>
          </div>
        </div>
      </div>
    );
  }

  // Estado: Error
  if (uiState === 'error' || !candidate) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-amber-600 hover:text-amber-700 mb-6"
          >
            ← Volver al pipeline
          </Link>
          <div className="bg-white rounded-lg shadow p-8">
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6">
              <p className="font-semibold mb-2">Error al cargar candidatura</p>
              <p className="text-sm mb-4">{error || 'No se pudo cargar el candidato'}</p>
              <button
                onClick={handleRetry}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
              >
                Reintentar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Estado: Éxito
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header con navegación */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-amber-600 hover:text-amber-700 font-medium"
          >
            ← Volver al pipeline
          </Link>
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 transition-colors font-medium"
          >
            ✎ Editar candidatura
          </button>
        </div>

        {/* Información principal */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="mb-4">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{candidate.full_name}</h1>
            <div className="flex gap-3 flex-wrap">
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(candidate.status)}`}>
                {getStatusLabel(candidate.status)}
              </span>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStageColor(candidate.stage)}`}>
                {getStageLabel(candidate.stage)}
              </span>
            </div>
          </div>

          {/* Grid de información */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Columna izquierda */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Correo Electrónico</label>
                <a
                  href={`mailto:${candidate.email}`}
                  className="text-amber-600 hover:text-amber-700 font-medium break-all"
                >
                  {candidate.email}
                </a>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Teléfono</label>
                <a
                  href={`tel:${candidate.phone}`}
                  className="text-amber-600 hover:text-amber-700 font-medium"
                >
                  {candidate.phone}
                </a>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Puesto</label>
                <p className="text-gray-900 font-medium">{candidate.position}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Años de Experiencia</label>
                <p className="text-gray-900 font-medium">{candidate.experience_years} años</p>
              </div>
            </div>

            {/* Columna derecha */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">LinkedIn</label>
                {candidate.linkedin_url ? (
                  <a
                    href={candidate.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-600 hover:text-amber-700 font-medium break-all"
                  >
                    Ver perfil →
                  </a>
                ) : (
                  <p className="text-gray-500 italic">No especificado</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">CV</label>
                {candidate.cv_url ? (
                  <a
                    href={candidate.cv_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-600 hover:text-amber-700 font-medium break-all"
                  >
                    Descargar CV →
                  </a>
                ) : (
                  <p className="text-gray-500 italic">No especificado</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Fecha de Aplicación</label>
                <p className="text-gray-900 font-medium">{formatDate(candidate.applied_at)}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Total de Notas</label>
                <p className="text-gray-900 font-medium">{candidate.notes_count} nota(s)</p>
              </div>
            </div>
          </div>
        </div>

        {/* Pipeline Controls */}
        <CandidatePipelineControls
          candidateId={candidateId}
          initialStatus={candidate.status}
          initialStage={candidate.stage}
          onUpdated={setCandidate}
        />

        {/* Notes */}
        <div className="mt-6">
          <CandidateNotes
            candidateId={candidateId}
            onNotesCountChange={handleNotesCountChange}
            onCandidateUpdate={handleCandidateUpdate}
          />
        </div>

        {/* Modal de edición */}
        <CandidateFormModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSuccess={handleEditSuccess}
          initialData={candidate}
          mode="edit"
        />

        {/* Toast */}
        <Toast
          message={toast?.message || ''}
          type={toast?.type || 'success'}
          isVisible={toast !== null}
        />
      </div>
    </div>
  );
}
