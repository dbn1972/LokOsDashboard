import { ReactNode } from 'react';
import { motion } from 'motion/react';
import { Card } from '../ui/card';

interface PremiumChartWrapperProps {
  title: string;
  description?: string;
  children: ReactNode;
  action?: ReactNode;
}

export function PremiumChartWrapper({ title, description, children, action }: PremiumChartWrapperProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -2 }}
      className="h-full"
    >
      <Card className="p-6 shadow-md hover:shadow-xl transition-all duration-300 bg-white backdrop-blur-sm border-0 ring-1 ring-gray-200/50 h-full flex flex-col">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-1">{title}</h3>
            {description && (
              <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
            )}
          </div>
          {action && <div className="ml-4">{action}</div>}
        </div>
        <div className="flex-1 min-h-0">{children}</div>
      </Card>
    </motion.div>
  );
}
