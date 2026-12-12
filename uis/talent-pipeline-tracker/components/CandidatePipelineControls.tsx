'use client';

import { useState } from 'react';
import { trackerApi } from '@/services';
import {
  STATUS_LABELS,
  STAGE_LABELS,
  getStatusLabel,
  getStageLabel,
  getStatusColor,
  getStageColor,
} from '@/lib/brasaland-domain';
import type { Candidate, CandidateStatus, CandidateStage } from '@/types/candidate';

interface CandidatePipelineControlsProps {
  candidateId: string;
  initialStatus: CandidateStatus;
  initialStage: CandidateStage;
  onUpdated?: (updatedCandidate: Candidate) => void;
}

export function CandidatePipelineControls({
  candidateId,
  initialStatus,
  initialStage,
  onUpdated,
}: CandidatePipelineControlsProps) {
  const [status, setStatus] = useState<CandidateStatus>(initialStatus);
  const [stage, setStage] = useState<CandidateStage>(initialStage);
  const [loadingField, setLoadingField] = useState<'status' | 'stage' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleStatusChange = async (newStatus: CandidateStatus) => {
    if (newStatus === status) return;

    setLoadingField('status');
    setError(null);
    setSuccessMessage(null);

    try {
      const updated = await trackerApi.patchRecord(candidateId, { status: newStatus });
      setStatus(updated.status);
      setSuccessMessage('Estado actualizado correctamente');
      onUpdated?.(updated);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar estado';
      setError(errorMessage);
      setTimeout(() => setError(null), 5000);
    } finally {
      setLoadingField(null);
    }
  };

  const handleStageChange = async (newStage: CandidateStage) => {
    if (newStage === stage) return;

    setLoadingField('stage');
    setError(null);
    setSuccessMessage(null);

    try {
      const updated = await trackerApi.patchRecord(candidateId, { stage: newStage });
      setStage(updated.stage);
      setSuccessMessage('Etapa actualizada correctamente');
      onUpdated?.(updated);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar etapa';
      setError(errorMessage);
      setTimeout(() => setError(null), 5000);
    } finally {
      setLoadingField(null);
    }
  };

  const statusOptions = Object.entries(STATUS_LABELS) as [CandidateStatus, { es: string; color: string }][];
  const stageOptions = Object.entries(STAGE_LABELS) as [CandidateStage, { es: string; color: string }][];

  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Pipeline de Candidatura</h3>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <p className="text-sm">{error}</p>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            <p className="text-sm">{successMessage}</p>
          </div>
        )}

        {/* Estado */}
        <div className="mb-6">
          <label htmlFor="status-select" className="block text-sm font-medium text-gray-700 mb-2">
            Estado Actual
          </label>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(status)}`}>
              {getStatusLabel(status)}
            </span>
            {loadingField !== 'status' && (
              <select
                id="status-select"
                value={status}
                onChange={(e) => handleStatusChange(e.target.value as CandidateStatus)}
                className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500"
              >
                {statusOptions.map(([statusKey, statusData]) => (
                  <option key={statusKey} value={statusKey}>
                    {statusData.es}
                  </option>
                ))}
              </select>
            )}
            {loadingField === 'status' && (
              <div className="flex items-center gap-2 text-amber-600">
                <div className="animate-spin h-4 w-4 border-2 border-amber-600 border-t-transparent rounded-full"></div>
                <span className="text-sm">Actualizando...</span>
              </div>
            )}
          </div>
        </div>

        {/* Etapa */}
        <div>
          <label htmlFor="stage-select" className="block text-sm font-medium text-gray-700 mb-2">
            Etapa Actual
          </label>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStageColor(stage)}`}>
              {getStageLabel(stage)}
            </span>
            {loadingField !== 'stage' && (
              <select
                id="stage-select"
                value={stage}
                onChange={(e) => handleStageChange(e.target.value as CandidateStage)}
                className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500"
              >
                {stageOptions.map(([stageKey, stageData]) => (
                  <option key={stageKey} value={stageKey}>
                    {stageData.es}
                  </option>
                ))}
              </select>
            )}
            {loadingField === 'stage' && (
              <div className="flex items-center gap-2 text-amber-600">
                <div className="animate-spin h-4 w-4 border-2 border-amber-600 border-t-transparent rounded-full"></div>
                <span className="text-sm">Actualizando...</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
