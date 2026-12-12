import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { NumberTicker } from '@/components/ui/number-ticker';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: number;
  suffix?: string;
  decimalPlaces?: number;
  icon: LucideIcon;
  description?: ReactNode;
  trend?: { value: number; positive: boolean };
  className?: string;
}

export function StatCard({ title, value, suffix, decimalPlaces = 0, icon: Icon, description, className }: StatCardProps) {
  return (
    <Card className={cn('', className)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="mt-1 text-2xl font-bold">
              <NumberTicker value={value} decimalPlaces={decimalPlaces} />
              {suffix}
            </p>
            {description && (
              <div className="mt-1.5 text-xs text-muted-foreground">{description}</div>
            )}
          </div>
          <div className="shrink-0 rounded-full bg-primary/10 p-2.5">
            <Icon className="h-4 w-4 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
