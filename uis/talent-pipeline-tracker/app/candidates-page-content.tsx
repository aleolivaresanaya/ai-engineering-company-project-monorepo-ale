'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Navbar, CandidateFilters, CandidateFormModal, CandidateList, Toast } from '@/components';

export function CandidatesPageContent() {
  const searchParams = useSearchParams();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const status = searchParams.get('status') || undefined;
  const stage = searchParams.get('stage') || undefined;
  const search = searchParams.get('search') || undefined;

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setToast({ message: 'Candidatura guardada correctamente', type: 'success' });
    setRefreshKey((prev) => prev + 1);

    // Hide toast after 4 seconds
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onNewCandidateClick={() => setIsFormOpen(true)} />

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <CandidateFilters />

        <CandidateList
          key={refreshKey}
          status={status}
          stage={stage}
          search={search}
        />
      </div>

      <CandidateFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={handleFormSuccess}
        mode="create"
      />

      <Toast
        message={toast?.message || ''}
        type={toast?.type || 'success'}
        isVisible={toast !== null}
      />
    </div>
  );
}