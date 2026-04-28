export function formatIndianCurrency(value: number): string {
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(2)} crore`;
  }
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(2)} lakh`;
  }
  return `₹${value.toLocaleString('en-IN')}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString('en-IN');
}

export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function getStatusColor(
  value: number,
  thresholds: { high: number; medium: number }
): 'success' | 'warning' | 'danger' {
  if (value >= thresholds.high) return 'success';
  if (value >= thresholds.medium) return 'warning';
  return 'danger';
}

export function cn(...inputs: any[]): string {
  return inputs.filter(Boolean).join(' ');
}
