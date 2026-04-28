import { motion } from 'motion/react';
import { Card } from '../ui/card';

export function SkeletonCard() {
  return (
    <Card className="p-5">
      <div className="space-y-3">
        <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
        <div className="h-8 w-24 bg-gray-300 rounded animate-pulse" />
        <div className="flex items-center gap-2">
          <div className="h-3 w-12 bg-gray-200 rounded animate-pulse" />
          <div className="h-3 w-16 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>
    </Card>
  );
}

export function SkeletonChart() {
  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="h-64 w-full bg-gray-100 rounded animate-pulse" />
      </div>
    </Card>
  );
}

export function SkeletonTable() {
  return (
    <Card className="p-6">
      <div className="space-y-3">
        <div className="h-6 w-64 bg-gray-200 rounded animate-pulse mb-4" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="h-4 flex-1 bg-gray-100 rounded animate-pulse" />
            <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
            <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
            <div className="h-4 w-32 bg-gray-100 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </Card>
  );
}
