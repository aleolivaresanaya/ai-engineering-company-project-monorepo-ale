import { Suspense } from 'react';
import CandidateDetailContent from './content';

function CandidateDetailLoading() {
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

export default function CandidateDetailPage() {
  return (
    <Suspense fallback={<CandidateDetailLoading />}>
      <CandidateDetailContent />
    </Suspense>
  );
}
