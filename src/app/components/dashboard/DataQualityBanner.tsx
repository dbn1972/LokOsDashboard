/**
 * DataQualityBanner — shown on all pages when data completeness < 90%.
 * Property 8: visible iff completeness < 90, pure function of the prop.
 * Requirement 11.9
 */
import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useNavigate } from 'react-router';

interface DataQualityBannerProps {
  completeness: number; // 0–100
}

export function DataQualityBanner({ completeness }: DataQualityBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const navigate = useNavigate();

  // Property 8: banner is visible iff completeness < 90
  if (completeness >= 90 || dismissed) return null;

  return (
    <div
      data-testid="dq-banner"
      role="alert"
      className="flex items-center justify-between gap-3 px-4 py-2.5 bg-amber-50 border-b border-amber-200 text-amber-800"
    >
      <div className="flex items-center gap-2 text-sm">
        <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" aria-hidden="true" />
        <span>
          Data completeness is <strong>{completeness}%</strong>. Some metrics may be incomplete.{' '}
          <button
            onClick={() => navigate('/data-quality')}
            className="underline font-medium hover:text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500 rounded"
          >
            View Data Quality →
          </button>
        </span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        aria-label="Dismiss data quality warning"
        className="shrink-0 p-1 rounded hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
