import { Link, useLocation } from 'wouter';
import { LayoutDashboard, Package, Users, TrendingUp, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AppShellProps {
  children: React.ReactNode;
}

const navItems = [
  { path: '/', label: 'Tableau de Bord', icon: LayoutDashboard },
  { path: '/produits', label: 'Produits', icon: Package },
  { path: '/clients', label: 'Clients', icon: Users },
  { path: '/mouvements', label: 'Mouvements', icon: TrendingUp },
  { path: '/alertes', label: 'Alertes', icon: AlertTriangle },
];

export function AppShell({ children }: AppShellProps) {
  const [location] = useLocation();

  return (
    <div className="flex min-h-[100dvh] bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-sidebar-border bg-sidebar flex flex-col">
        {/* Logo */}
        <div className="h-16 px-6 flex items-center border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse-alert" />
            <span className="font-mono text-lg font-bold text-sidebar-foreground tracking-tight">
              VidéoStock
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                data-testid={`nav-${item.path.slice(1) || 'dashboard'}`}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded transition-colors font-medium text-sm',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                )}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-sidebar-border">
          <div className="text-xs font-mono text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-chart-2 rounded-full" />
              <span>SYSTÈME ACTIF</span>
            </div>
            <div className="mt-1 text-muted-foreground/60">
              v1.0.0
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
