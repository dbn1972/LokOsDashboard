import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Info, Minus, ArrowUp, ArrowDown } from 'lucide-react';
import { Card } from '../ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import type { KPITooltipContent } from '../../lib/types';

interface PremiumKPICardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  target?: number;
  status?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  /** Plain string or structured KPITooltipContent with formula/source/lastUpdated */
  tooltip?: string | KPITooltipContent;
  sparklineData?: number[];
  icon?: React.ReactNode;
}

export function PremiumKPICard({
  title,
  value,
  change,
  changeLabel,
  target,
  status = 'neutral',
  tooltip,
  sparklineData,
  icon,
}: PremiumKPICardProps) {
  const gradients = {
    success: 'from-[#10b981] to-[#059669]',
    warning: 'from-[#f59e0b] to-[#d97706]',
    danger: 'from-[#ef4444] to-[#dc2626]',
    info: 'from-[#3b82f6] to-[#2563eb]',
    neutral: 'from-gray-100 to-gray-200',
  };

  const borderColors = {
    success: 'border-l-[#10b981]',
    warning: 'border-l-[#f59e0b]',
    danger: 'border-l-[#ef4444]',
    info: 'border-l-[#3b82f6]',
    neutral: 'border-l-gray-300',
  };

  const glowColors = {
    success: 'shadow-[0_0_15px_rgba(16,185,129,0.1)]',
    warning: 'shadow-[0_0_15px_rgba(245,158,11,0.1)]',
    danger: 'shadow-[0_0_15px_rgba(239,68,68,0.1)]',
    info: 'shadow-[0_0_15px_rgba(59,130,246,0.1)]',
    neutral: 'shadow-md',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.02, y: -4 }}
      className="h-full"
    >
      <Card
        className={`p-5 border-l-4 ${borderColors[status]} ${glowColors[status]} transition-all duration-300 hover:shadow-xl backdrop-blur-sm bg-white/80 relative overflow-hidden h-full`}
      >
        {/* Gradient overlay */}
        <div className={`absolute inset-0 bg-gradient-to-br ${gradients[status]} opacity-[0.03] pointer-events-none`} />

        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                {icon && <div className="text-muted-foreground">{icon}</div>}
                <h4 className="text-sm font-medium text-muted-foreground tracking-wide uppercase">{title}</h4>
              </div>
            </div>
            {tooltip && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                      <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                    </motion.div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs bg-black/90 text-white border-0">
                    {typeof tooltip === 'string' ? (
                      <p className="text-xs">{tooltip}</p>
                    ) : (
                      <div className="text-xs space-y-1">
                        {tooltip.description && <p className="mb-1">{tooltip.description}</p>}
                        <p><span className="text-gray-400">Formula:</span> {tooltip.formula}</p>
                        <p><span className="text-gray-400">Source:</span> {tooltip.source}</p>
                        <p><span className="text-gray-400">Updated:</span> {tooltip.lastUpdated}</p>
                      </div>
                    )}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>

          {/* Value */}
          <div className="mb-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="text-3xl font-bold tracking-tight tabular-nums"
            >
              {value}
            </motion.div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between">
            {change !== undefined && (
              <motion.div
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-1.5"
              >
                <motion.div
                  animate={{ y: change > 0 ? [-1, 0, -1] : change < 0 ? [1, 0, 1] : 0 }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  {change > 0 ? (
                    <ArrowUp className="w-3.5 h-3.5 text-[#10b981]" />
                  ) : change < 0 ? (
                    <ArrowDown className="w-3.5 h-3.5 text-[#ef4444]" />
                  ) : (
                    <Minus className="w-3.5 h-3.5 text-muted-foreground" />
                  )}
                </motion.div>
                <span
                  className={`text-sm font-semibold tabular-nums ${
                    change > 0 ? 'text-[#10b981]' : change < 0 ? 'text-[#ef4444]' : 'text-muted-foreground'
                  }`}
                >
                  {change > 0 ? '+' : ''}{change}%
                </span>
                {changeLabel && <span className="text-xs text-muted-foreground">{changeLabel}</span>}
              </motion.div>
            )}

            {target !== undefined && (
              <div className="text-xs text-muted-foreground">
                Target: <span className="font-semibold">{target}%</span>
              </div>
            )}
          </div>

          {/* Sparkline */}
          {sparklineData && sparklineData.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-4 h-10 relative"
            >
              <svg width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none" className="overflow-visible">
                <defs>
                  <linearGradient id={`gradient-${status}`} x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor={status === 'success' ? '#10b981' : status === 'info' ? '#3b82f6' : '#6b7280'} stopOpacity="0.3" />
                    <stop offset="100%" stopColor={status === 'success' ? '#10b981' : status === 'info' ? '#3b82f6' : '#6b7280'} stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Area fill */}
                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, delay: 0.4 }}
                  d={`M 0 40 ${sparklineData
                    .map((value, index) => {
                      const x = (index / (sparklineData.length - 1)) * 100;
                      const y = 40 - (value / Math.max(...sparklineData)) * 38;
                      return `L ${x} ${y}`;
                    })
                    .join(' ')} L 100 40 Z`}
                  fill={`url(#gradient-${status})`}
                />

                {/* Line */}
                <motion.polyline
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, delay: 0.4 }}
                  fill="none"
                  stroke={status === 'success' ? '#10b981' : status === 'info' ? '#3b82f6' : '#6b7280'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={sparklineData
                    .map((value, index) => {
                      const x = (index / (sparklineData.length - 1)) * 100;
                      const y = 40 - (value / Math.max(...sparklineData)) * 38;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
              </svg>
            </motion.div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
