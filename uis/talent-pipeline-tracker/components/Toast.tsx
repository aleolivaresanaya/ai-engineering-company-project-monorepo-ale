'use client';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  isVisible: boolean;
}

export function Toast({ message, type, isVisible }: ToastProps) {
  if (!isVisible) return null;

  const bgColor = type === 'success' ? 'bg-green-50' : 'bg-red-50';
  const borderColor = type === 'success' ? 'border-green-200' : 'border-red-200';
  const textColor = type === 'success' ? 'text-green-700' : 'text-red-700';
  const icon = type === 'success' ? '✓' : '✕';

  return (
    <div className={`fixed bottom-4 right-4 max-w-sm ${bgColor} border ${borderColor} ${textColor} px-4 py-3 rounded-lg shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-300 z-50`}>
      <div className="flex items-start gap-3">
        <span className="text-lg font-bold">{icon}</span>
        <p className="text-sm">{message}</p>
      </div>
    </div>
  );
}
