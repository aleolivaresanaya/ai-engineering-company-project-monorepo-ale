'use client';

import Link from 'next/link';
import type { Candidate } from '@/types/candidate';
import {
  getStatusLabel,
  getStatusColor,
  getStageLabel,
  getStageColor,
} from '@/lib/brasaland-domain';

interface CandidateCardProps {
  candidate: Candidate;
}

export function CandidateCard({ candidate }: CandidateCardProps) {
  const statusColor = getStatusColor(candidate.status);
  const stageColor = getStageColor(candidate.stage);
  const statusLabel = getStatusLabel(candidate.status);
  const stageLabel = getStageLabel(candidate.stage);

  const appliedDate = new Date(candidate.applied_at).toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="border border-gray-200 rounded-lg shadow-sm p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-lg text-gray-900">{candidate.full_name}</h3>
          <p className="text-sm text-gray-600">{candidate.position}</p>
        </div>
      </div>

      <div className="mb-3 flex gap-2">
        <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${statusColor}`}>
          {statusLabel}
        </span>
        <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${stageColor}`}>
          {stageLabel}
        </span>
      </div>

      <div className="space-y-1 text-sm text-gray-700 mb-3">
        <div>
          <span className="text-gray-600">Email:</span> <a href={`mailto:${candidate.email}`} className="text-blue-600 hover:underline">{candidate.email}</a>
        </div>
        <div>
          <span className="text-gray-600">Teléfono:</span> {candidate.phone}
        </div>
        <div>
          <span className="text-gray-600">Experiencia:</span> {candidate.experience_years} años
        </div>
        <div>
          <span className="text-gray-600">Fecha de postulación:</span> {appliedDate}
        </div>
      </div>

      <div className="flex gap-2 text-xs mb-4">
        {candidate.linkedin_url && (
          <a
            href={candidate.linkedin_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            LinkedIn
          </a>
        )}
        {candidate.cv_url && (
          <a
            href={candidate.cv_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            CV
          </a>
        )}
        {candidate.notes_count > 0 && (
          <span className="text-gray-600">
            {candidate.notes_count} nota{candidate.notes_count !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      <Link
        href={`/candidates/${candidate.id}`}
        className="inline-block px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded transition-colors"
      >
        Ver candidatura
      </Link>
    </div>
  );
}
