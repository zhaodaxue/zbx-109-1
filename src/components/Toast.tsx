import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, X, Info } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  open: boolean;
  type?: ToastType;
  message: string;
  onClose: () => void;
  duration?: number;
}

export function Toast({
  open,
  type = 'info',
  message,
  onClose,
  duration = 3000,
}: ToastProps) {
  useEffect(() => {
    if (open && duration > 0) {
      const t = setTimeout(onClose, duration);
      return () => clearTimeout(t);
    }
  }, [open, duration, onClose]);

  if (!open) return null;

  const configs: Record<ToastType, { bg: string; icon: React.ReactNode }> = {
    success: {
      bg: 'bg-patina-500 border-patina-600',
      icon: <CheckCircle2 className="w-5 h-5" />,
    },
    error: {
      bg: 'bg-red-600 border-red-700',
      icon: <AlertTriangle className="w-5 h-5" />,
    },
    info: {
      bg: 'bg-rust-500 border-rust-600',
      icon: <Info className="w-5 h-5" />,
    },
  };

  const cfg = configs[type];

  return (
    <div className="fixed top-20 right-4 z-[60] max-w-sm animate-slide-up">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded shadow-industrial border-b-4 text-parchment-50 font-serif ${cfg.bg}`}
      >
        {cfg.icon}
        <p className="flex-1 text-sm leading-relaxed">{message}</p>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-black/15 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
