import { cn } from '@/lib/utils';

interface AlertBadgeProps {
  active: boolean;
  pulse?: boolean;
}

export function AlertBadge({ active, pulse = true }: AlertBadgeProps) {
  if (!active) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-mono font-semibold bg-muted text-muted-foreground">
        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40" />
        OK
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-mono font-semibold bg-destructive/20 text-destructive border border-destructive/30">
      <span className={cn(
        "w-1.5 h-1.5 rounded-full bg-destructive",
        pulse && "animate-pulse-alert"
      )} />
      ALERTE
    </span>
  );
}
