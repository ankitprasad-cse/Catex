import { CheckCircle2, X } from 'lucide-react';

interface ToastBannerProps {
  message: string | null;
  onDismiss: () => void;
}

export function ToastBanner({ message, onDismiss }: ToastBannerProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#1C1917] text-[#FAF9F6] px-4 py-3 rounded-lg shadow-lg border border-[#292524] flex items-center gap-3"
    >
      <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
      <span className="text-sm font-medium leading-snug">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-[#A8A29E] hover:text-white transition-colors ml-1 shrink-0 p-1"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
