/**
 * FYComparisonToggle — switch to overlay previous FY data on trend charts.
 * Requirement 8.10
 */
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';

interface FYComparisonToggleProps {
  value: boolean;
  onChange: (value: boolean) => void;
}

export function FYComparisonToggle({ value, onChange }: FYComparisonToggleProps) {
  const id = 'fy-comparison-toggle';
  return (
    <div className="flex items-center gap-2">
      <Switch
        id={id}
        checked={value}
        onCheckedChange={onChange}
        aria-label="Compare with previous financial year"
      />
      <Label htmlFor={id} className="text-sm text-muted-foreground cursor-pointer select-none">
        Compare with FY 2024-25
      </Label>
    </div>
  );
}
