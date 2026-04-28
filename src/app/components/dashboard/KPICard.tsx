import { TrendingUp, TrendingDown, Info, Minus } from 'lucide-react';
import { Card } from '../ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

interface KPICardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  target?: number;
  status?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  tooltip?: string;
  sparklineData?: number[];
}

export function KPICard({
  title,
  value,
  change,
  changeLabel,
  target,
  status = 'neutral',
  tooltip,
  sparklineData,
}: KPICardProps) {
  const statusColors = {
    success: 'bg-[var(--color-success-light)] text-[var(--color-success)] border-[var(--color-success)]',
    warning: 'bg-[var(--color-warning-light)] text-[var(--color-warning)] border-[var(--color-warning)]',
    danger: 'bg-[var(--color-danger-light)] text-[var(--color-danger)] border-[var(--color-danger)]',
    info: 'bg-[var(--color-info-light)] text-[var(--color-info)] border-[var(--color-info)]',
    neutral: 'bg-muted text-foreground border-border',
  };

  const getTrendIcon = () => {
    if (!change) return null;
    if (change > 0) return <TrendingUp className="w-4 h-4" />;
    if (change < 0) return <TrendingDown className="w-4 h-4" />;
    return <Minus className="w-4 h-4" />;
  };

  const changeText = change !== undefined
    ? `${change > 0 ? 'increased' : change < 0 ? 'decreased' : 'unchanged'} by ${Math.abs(change)}%${changeLabel ? ' ' + changeLabel : ''}`
    : '';

  return (
    <Card
      className={`p-4 border-l-4 ${statusColors[status]}`}
      role="article"
      aria-label={`${title}: ${value}${changeText ? '. ' + changeText : ''}`}
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="text-sm text-muted-foreground">{title}</h4>
        {tooltip && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger aria-label={`More information about ${title}`}>
                <Info className="w-4 h-4 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs max-w-xs">{tooltip}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>

      <div className="mb-3">
        <div className="text-2xl font-semibold" aria-live="polite">{value}</div>
      </div>

      <div className="flex items-center justify-between">
        {change !== undefined && (
          <div className="flex items-center gap-1 text-sm" aria-label={changeText}>
            {getTrendIcon()}
            <span className={change > 0 ? 'text-[var(--color-success)]' : change < 0 ? 'text-[var(--color-danger)]' : 'text-muted-foreground'}>
              {change > 0 ? '+' : ''}{change}%
            </span>
            {changeLabel && <span className="text-muted-foreground ml-1">{changeLabel}</span>}
          </div>
        )}

        {target !== undefined && (
          <div className="text-sm text-muted-foreground" aria-label={`Target: ${target} percent`}>
            Target: {target}%
          </div>
        )}
      </div>

      {sparklineData && sparklineData.length > 0 && (
        <div className="mt-3 h-8" role="img" aria-label={`Trend chart for ${title}`}>
          <svg width="100%" height="100%" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
            <polyline
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              points={sparklineData
                .map((value, index) => {
                  const x = (index / (sparklineData.length - 1)) * 100;
                  const y = 30 - (value / Math.max(...sparklineData)) * 28;
                  return `${x},${y}`;
                })
                .join(' ')}
            />
          </svg>
        </div>
      )}
    </Card>
  );
}
