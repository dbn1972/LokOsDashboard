import { motion } from 'motion/react';
import { Sparkles, TrendingUp, AlertCircle, Target } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface AIInsightCardProps {
  title: string;
  insight: string;
  impact: 'high' | 'medium' | 'low';
  type: 'opportunity' | 'alert' | 'trend';
  metric?: string;
}

export function AIInsightCard({ title, insight, impact, type, metric }: AIInsightCardProps) {
  const icons = {
    opportunity: <Target className="w-5 h-5" />,
    alert: <AlertCircle className="w-5 h-5" />,
    trend: <TrendingUp className="w-5 h-5" />,
  };

  const colors = {
    opportunity: 'from-[#10b981] to-[#059669]',
    alert: 'from-[#f59e0b] to-[#d97706]',
    trend: 'from-[#3b82f6] to-[#2563eb]',
  };

  const impactColors = {
    high: 'bg-[#ef4444] text-white',
    medium: 'bg-[#f59e0b] text-white',
    low: 'bg-[#3b82f6] text-white',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.01 }}
    >
      <Card className="p-5 border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-white to-gray-50 relative overflow-hidden">
        {/* Animated background glow */}
        <motion.div
          className={`absolute inset-0 bg-gradient-to-br ${colors[type]} opacity-[0.05]`}
          animate={{ opacity: [0.03, 0.07, 0.03] }}
          transition={{ duration: 3, repeat: Infinity }}
        />

        <div className="relative z-10">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <motion.div
                className={`p-2 rounded-lg bg-gradient-to-br ${colors[type]} text-white`}
                whileHover={{ scale: 1.1, rotate: 5 }}
              >
                {icons[type]}
              </motion.div>
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#f59e0b]" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    AI Insight
                  </span>
                </div>
              </div>
            </div>
            <Badge className={impactColors[impact]}>{impact.toUpperCase()}</Badge>
          </div>

          <h4 className="font-semibold text-lg mb-2">{title}</h4>
          <p className="text-sm text-muted-foreground leading-relaxed mb-3">{insight}</p>

          {metric && (
            <div className="pt-3 border-t">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Key Metric</span>
                <span className="text-sm font-semibold">{metric}</span>
              </div>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
