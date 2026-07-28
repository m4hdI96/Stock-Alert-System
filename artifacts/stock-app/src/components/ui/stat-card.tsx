import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string;
    positive?: boolean;
  };
  alert?: boolean;
}

export function StatCard({ label, value, icon: Icon, trend, alert }: StatCardProps) {
  return (
    <div
      className={cn(
        'bg-card border border-card-border rounded p-5 transition-all',
        alert && 'border-destructive/50 shadow-lg shadow-destructive/10'
      )}
      data-testid={`stat-${label.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
            {label}
          </div>
          <div className={cn(
            'text-3xl font-mono font-bold',
            alert ? 'text-destructive' : 'text-foreground'
          )}>
            {value}
          </div>
          {trend && (
            <div className={cn(
              'text-xs font-mono mt-2',
              trend.positive ? 'text-chart-2' : 'text-muted-foreground'
            )}>
              {trend.value}
            </div>
          )}
        </div>
        <div className={cn(
          'p-3 rounded',
          alert ? 'bg-destructive/10' : 'bg-muted'
        )}>
          <Icon className={cn(
            'w-5 h-5',
            alert ? 'text-destructive' : 'text-muted-foreground'
          )} />
        </div>
      </div>
    </div>
  );
}
