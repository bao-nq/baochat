import { Wifi, WifiOff } from 'lucide-react';
import type { WsConnectionStatus } from '../../types';

interface ConnectionBadgeProps {
  status: WsConnectionStatus;
}

export function ConnectionBadge({ status }: ConnectionBadgeProps) {
  if (status === 'CONNECTED') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
        <Wifi className="h-3.5 w-3.5" />
        Đã kết nối realtime
      </span>
    );
  }

  if (status === 'CONNECTING') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
        <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
        Đang kết nối...
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
      <WifiOff className="h-3.5 w-3.5" />
      Mất kết nối
    </span>
  );
}
