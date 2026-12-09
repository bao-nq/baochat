import type { UserStatus } from '../../types';

interface AvatarProps {
  name: string;
  avatarUrl?: string | null;
  status?: UserStatus;
  size?: 'sm' | 'md' | 'lg';
  showStatus?: boolean;
}

const sizeClasses = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-xl',
};

const dotSizeClasses = {
  sm: 'h-2.5 w-2.5',
  md: 'h-3 w-3',
  lg: 'h-3.5 w-3.5',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({
  name,
  avatarUrl,
  status = 'OFFLINE',
  size = 'md',
  showStatus = false,
}: AvatarProps) {
  return (
    <div className="relative inline-flex shrink-0">
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={name}
          className={`${sizeClasses[size]} rounded-full object-cover ring-2 ring-white dark:ring-slate-900`}
        />
      ) : (
        <div
          className={`${sizeClasses[size]} flex items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 font-semibold text-white ring-2 ring-white dark:ring-slate-900`}
        >
          {getInitials(name)}
        </div>
      )}

      {showStatus && (
        <span
          title={status === 'ONLINE' ? 'Đang hoạt động' : 'Ngoại tuyến'}
          className={`absolute bottom-0 right-0 rounded-full border-2 border-white dark:border-slate-900 ${dotSizeClasses[size]} ${
            status === 'ONLINE' ? 'bg-emerald-500' : 'bg-slate-400'
          }`}
        />
      )}
    </div>
  );
}
