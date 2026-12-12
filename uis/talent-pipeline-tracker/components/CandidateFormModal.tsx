'use client';

import { useState, useEffect } from 'react';
import { trackerApi } from '@/services';
import { BRASALAND_POSITIONS } from '@/lib/brasaland-domain';
import type { Candidate, CandidatePayload } from '@/types/candidate';

interface CandidateFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (candidate: Candidate) => void;
  initialData?: Candidate;
  mode?: 'create' | 'edit';
}

interface FormErrors {
  [key: string]: string;
}

export function CandidateFormModal({
  isOpen,
  onClose,
  onSuccess,
  initialData,
  mode = 'create',
}: CandidateFormModalProps) {
  const [formData, setFormData] = useState<CandidatePayload>({
    full_name: '',
    email: '',
    phone: '',
    position: '',
    linkedin_url: null,
    cv_url: null,
    experience_years: 0,
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Sincronizar datos iniciales cuando se abre el modal o cambian los datos
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (mode === 'edit' && initialData) {
      setFormData({
        full_name: initialData.full_name,
        email: initialData.email,
        phone: initialData.phone,
        position: initialData.position,
        linkedin_url: initialData.linkedin_url,
        cv_url: initialData.cv_url,
        experience_years: initialData.experience_years,
      });
    } else {
      setFormData({
        full_name: '',
        email: '',
        phone: '',
        position: '',
        linkedin_url: null,
        cv_url: null,
        experience_years: 0,
      });
    }

    setErrors({});
    setApiError(null);
    setSuccessMessage(null);
  }, [isOpen, initialData, mode]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.full_name.trim()) {
      newErrors.full_name = 'El nombre completo es requerido';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'El correo electrónico es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Ingresa un correo electrónico válido';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'El teléfono es requerido';
    }

    if (!formData.position.trim()) {
      newErrors.position = 'La posición es requerida';
    }

    if (formData.experience_years < 0) {
      newErrors.experience_years = 'Los años de experiencia no pueden ser negativos';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    if (name === 'experience_years') {
      setFormData((prev) => ({
        ...prev,
        [name]: parseInt(value, 10) || 0,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    if (errors[name]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);
    setSuccessMessage(null);

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      let candidate: Candidate;

      if (mode === 'edit' && initialData) {
        candidate = await trackerApi.updateRecord(initialData.id, formData);
        setSuccessMessage('Candidatura actualizada correctamente');
      } else {
        candidate = await trackerApi.createRecord(formData);
        setSuccessMessage('Candidatura creada correctamente');
      }

      onSuccess(candidate);

      setTimeout(() => {
        handleClose();
      }, 2000);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      setApiError(errorMessage);
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      full_name: '',
      email: '',
      phone: '',
      position: '',
      linkedin_url: null,
      cv_url: null,
      experience_years: 0,
    });
    setErrors({});
    setApiError(null);
    setSuccessMessage(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-screen overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-amber-900 via-orange-700 to-red-700 text-white px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            {mode === 'edit' ? 'Editar Candidatura' : 'Nueva Candidatura'}
          </h2>
          <button
            onClick={handleClose}
            className="text-white hover:text-amber-100 text-2xl leading-none"
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Success Alert */}
          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
              <p className="font-semibold">✓ {successMessage}</p>
            </div>
          )}

          {/* Error Alert */}
          {apiError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              <p className="font-semibold">Error al guardar</p>
              <p className="text-sm">{apiError}</p>
            </div>
          )}

          {/* Full Name */}
          <div>
            <label htmlFor="full_name" className="block text-sm font-medium text-gray-700 mb-1">
              Nombre Completo *
            </label>
            <input
              id="full_name"
              name="full_name"
              type="text"
              value={formData.full_name}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500 ${
                errors.full_name ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Juan Pérez"
            />
            {errors.full_name && (
              <p className="text-red-600 text-sm mt-1">{errors.full_name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Correo Electrónico *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500 ${
                errors.email ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="juan@example.com"
            />
            {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email}</p>}
          </div>

          {/* Phone */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
              Teléfono *
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500 ${
                errors.phone ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="+57 300 123 4567"
            />
            {errors.phone && <p className="text-red-600 text-sm mt-1">{errors.phone}</p>}
          </div>

          {/* Position */}
          <div>
            <label htmlFor="position" className="block text-sm font-medium text-gray-700 mb-1">
              Posición *
            </label>
            <select
              id="position"
              name="position"
              value={formData.position}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500 ${
                errors.position ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">Selecciona una posición...</option>
              {BRASALAND_POSITIONS.map((position) => (
                <option key={position} value={position}>
                  {position}
                </option>
              ))}
            </select>
            {errors.position && (
              <p className="text-red-600 text-sm mt-1">{errors.position}</p>
            )}
          </div>

          {/* Experience Years */}
          <div>
            <label
              htmlFor="experience_years"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Años de Experiencia *
            </label>
            <input
              id="experience_years"
              name="experience_years"
              type="number"
              min="0"
              value={formData.experience_years}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500 ${
                errors.experience_years ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="5"
            />
            {errors.experience_years && (
              <p className="text-red-600 text-sm mt-1">{errors.experience_years}</p>
            )}
          </div>

          {/* LinkedIn URL */}
          <div>
            <label htmlFor="linkedin_url" className="block text-sm font-medium text-gray-700 mb-1">
              URL de LinkedIn (Opcional)
            </label>
            <input
              id="linkedin_url"
              name="linkedin_url"
              type="url"
              value={formData.linkedin_url || ''}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500"
              placeholder="https://linkedin.com/in/juan-perez"
            />
          </div>

          {/* CV URL */}
          <div>
            <label htmlFor="cv_url" className="block text-sm font-medium text-gray-700 mb-1">
              URL del CV (Opcional)
            </label>
            <input
              id="cv_url"
              name="cv_url"
              type="url"
              value={formData.cv_url || ''}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500"
              placeholder="https://example.com/cv/juan-perez.pdf"
            />
          </div>

          {/* Footer */}
          <div className="flex gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading || successMessage !== null}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || successMessage !== null}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-md hover:from-amber-700 hover:to-orange-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                  Guardando...
                </>
              ) : successMessage ? (
                <>
                  <span>✓ Guardado</span>
                </>
              ) : (
                'Guardar'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
