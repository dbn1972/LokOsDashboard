import { motion } from 'motion/react';
import { useState } from 'react';

interface State {
  name: string;
  value: number;
  coords: string;
}

interface IndiaMapProps {
  /** External data to override internal hardcoded values */
  data?: { state: string; value: number }[];
  /** Callback fired when a state is clicked */
  onStateClick?: (stateName: string) => void;
  /** Label shown in the tooltip alongside the value (default: "Achievement Rate") */
  metric?: string;
}

export function IndiaMap({ data, onStateClick, metric = 'Achievement Rate' }: IndiaMapProps) {
  const [hoveredState, setHoveredState] = useState<string | null>(null);

  const getColor = (value: number) => {
    if (value >= 90) return '#10b981';
    if (value >= 80) return '#3b82f6';
    if (value >= 70) return '#f59e0b';
    return '#ef4444';
  };

  // Simplified state coordinates for demonstration
  const baseStates: State[] = [
    { name: 'Uttar Pradesh', value: 90, coords: 'M 400 250 L 500 250 L 500 350 L 400 350 Z' },
    { name: 'Maharashtra', value: 97, coords: 'M 250 350 L 350 350 L 350 450 L 250 450 Z' },
    { name: 'Bihar', value: 84, coords: 'M 500 250 L 600 250 L 600 320 L 500 320 Z' },
    { name: 'Tamil Nadu', value: 96, coords: 'M 300 550 L 380 550 L 380 650 L 300 650 Z' },
    { name: 'Gujarat', value: 95, coords: 'M 150 300 L 250 300 L 250 420 L 150 420 Z' },
    { name: 'Karnataka', value: 96, coords: 'M 250 450 L 350 450 L 350 550 L 250 550 Z' },
    { name: 'Rajasthan', value: 93, coords: 'M 200 150 L 350 150 L 350 300 L 200 300 Z' },
    { name: 'West Bengal', value: 88, coords: 'M 600 300 L 680 300 L 680 400 L 600 400 Z' },
  ];

  // Merge external data into base states if provided
  const states: State[] = baseStates.map((s) => {
    if (!data) return s;
    const override = data.find((d) => d.state === s.name);
    return override ? { ...s, value: Math.round(override.value) } : s;
  });

  const hoveredStateData = states.find((s) => s.name === hoveredState);

  return (
    <div className="relative w-full h-full min-h-[400px]">
      <svg
        viewBox="0 0 800 700"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Background */}
        <rect width="800" height="700" fill="#f9fafb" />

        {/* States */}
        {states.map((state, index) => (
          <motion.path
            key={state.name}
            d={state.coords}
            fill={getColor(state.value)}
            stroke="#ffffff"
            strokeWidth="3"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: hoveredState === state.name ? 1 : 0.8, scale: hoveredState === state.name ? 1.05 : 1 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            whileHover={{ opacity: 1, scale: 1.05 }}
            onMouseEnter={() => setHoveredState(state.name)}
            onMouseLeave={() => setHoveredState(null)}
            onClick={() => onStateClick?.(state.name)}
            className={`transition-all ${onStateClick ? 'cursor-pointer' : 'cursor-default'}`}
            style={{
              filter: hoveredState === state.name ? 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))' : 'none',
            }}
          />
        ))}

        {/* State Labels */}
        {states.map((state) => {
          const [x, y] = state.coords.split(' ').slice(1, 3).map(Number);
          return (
            <text
              key={`label-${state.name}`}
              x={x + 40}
              y={y + 40}
              fontSize="11"
              fill="#ffffff"
              fontWeight="600"
              textAnchor="middle"
              pointerEvents="none"
              style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
            >
              {state.value}%
            </text>
          );
        })}
      </svg>

      {/* Tooltip */}
      {hoveredState && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-4 right-4 bg-black/90 text-white px-4 py-3 rounded-lg shadow-xl border border-white/10"
        >
          <p className="font-semibold text-sm">{hoveredState}</p>
          <p className="text-xs text-gray-300">
            {metric}: {hoveredStateData?.value}%
          </p>
          {onStateClick && (
            <p className="text-xs text-blue-300 mt-1">Click to filter</p>
          )}
        </motion.div>
      )}

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-4 py-3 rounded-lg shadow-lg border">
        <p className="text-xs font-semibold mb-2">Achievement Rate</p>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ background: '#10b981' }} />
            <span className="text-xs">90%+</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ background: '#3b82f6' }} />
            <span className="text-xs">80-89%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ background: '#f59e0b' }} />
            <span className="text-xs">70-79%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ background: '#ef4444' }} />
            <span className="text-xs">Below 70%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
