import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../../lib/hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-[var(--color-warning)] text-white px-4 py-3 shadow-lg">
      <div className="container mx-auto flex items-center gap-2 justify-center">
        <WifiOff className="w-5 h-5" />
        <span className="font-medium">
          You are currently offline. Some features may not be available.
        </span>
      </div>
    </div>
  );
}
