import type { CandidateStatus, CandidateStage } from '@/types/candidate';

export const BRASALAND_POSITIONS = [
  'Jefe de Cocina',
  'Cocinero Senior',
  'Cocinero Junior',
  'Mesero Senior',
  'Mesero Junior',
  'Personal de Apoyo en Cocina',
  'Gerente de Restaurante',
  'Coordinador Administrativo',
  'Chef Asador Especialista',
] as const;

export const STATUS_LABELS: Record<CandidateStatus, { es: string; color: string }> = {
  received: {
    es: 'Recibido',
    color: 'bg-blue-100 text-blue-800',
  },
  in_progress: {
    es: 'En revisión',
    color: 'bg-yellow-100 text-yellow-800',
  },
  selected: {
    es: 'Seleccionado',
    color: 'bg-green-100 text-green-800',
  },
  discarded: {
    es: 'Descartado',
    color: 'bg-red-100 text-red-800',
  },
};

export const STAGE_LABELS: Record<CandidateStage, { es: string; color: string }> = {
  pending: {
    es: 'Pendiente',
    color: 'bg-gray-100 text-gray-800',
  },
  review: {
    es: 'Revisión',
    color: 'bg-blue-100 text-blue-800',
  },
  personal_interview: {
    es: 'Entrevista Personal',
    color: 'bg-purple-100 text-purple-800',
  },
  technical_interview: {
    es: 'Entrevista Técnica',
    color: 'bg-indigo-100 text-indigo-800',
  },
  offer_presented: {
    es: 'Oferta Presentada',
    color: 'bg-green-100 text-green-800',
  },
};

export const getStatusLabel = (status: CandidateStatus): string => STATUS_LABELS[status].es;
export const getStatusColor = (status: CandidateStatus): string => STATUS_LABELS[status].color;

export const getStageLabel = (stage: CandidateStage): string => STAGE_LABELS[stage].es;
export const getStageColor = (stage: CandidateStage): string => STAGE_LABELS[stage].color;
