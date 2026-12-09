import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function LoadingSpinner({ label = 'Đang tải...', size = 'md' }: LoadingSpinnerProps) {
  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-6 text-slate-500 dark:text-slate-400">
      <Loader2 className={`${iconSize} animate-spin text-blue-600`} />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}
