export default function CandidateDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Detalle de Candidatura
          </h1>
          <p className="text-gray-600">
            Candidatura ID: <code className="bg-gray-100 px-2 py-1 rounded">{params.id}</code>
          </p>
          <p className="text-gray-500 mt-4">
            Esta página se implementará en el próximo paso.
          </p>
        </div>
      </div>
    </div>
  );
}
