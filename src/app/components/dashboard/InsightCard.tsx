import { AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface InsightCardProps {
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  category?: string;
  action?: string;
  type?: 'alert' | 'success' | 'info' | 'warning';
}

export function InsightCard({
  title,
  description,
  priority,
  category,
  action,
  type = 'info',
}: InsightCardProps) {
  const priorityColors = {
    high: 'bg-[var(--color-danger)] text-white',
    medium: 'bg-[var(--color-warning)] text-white',
    low: 'bg-[var(--color-info)] text-white',
  };

  const typeIcons = {
    alert: <AlertCircle className="w-5 h-5 text-[var(--color-danger)]" />,
    success: <CheckCircle className="w-5 h-5 text-[var(--color-success)]" />,
    info: <Info className="w-5 h-5 text-[var(--color-info)]" />,
    warning: <AlertTriangle className="w-5 h-5 text-[var(--color-warning)]" />,
  };

  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <div className="mt-1">{typeIcons[type]}</div>
        <div className="flex-1">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h4 className="font-medium">{title}</h4>
            <Badge className={priorityColors[priority]}>{priority.toUpperCase()}</Badge>
          </div>
          <p className="text-sm text-muted-foreground mb-3">{description}</p>
          {action && (
            <div className="text-sm">
              <span className="font-medium">Suggested Action:</span>
              <span className="text-muted-foreground ml-1">{action}</span>
            </div>
          )}
          {category && (
            <div className="mt-2">
              <Badge variant="outline">{category}</Badge>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
