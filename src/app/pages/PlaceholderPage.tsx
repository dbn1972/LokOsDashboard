import { FilterBar } from '../components/dashboard/FilterBar';
import { Card } from '../components/ui/card';
import { Construction } from 'lucide-react';

interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div>
      <FilterBar />
      <Card className="p-12 text-center">
        <Construction className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h2 className="text-2xl font-semibold mb-2">{title}</h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          {description}
        </p>
      </Card>
    </div>
  );
}
