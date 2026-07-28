import { useGetDashboardStats } from '@workspace/api-client-react';
import { AppShell } from '@/components/layout/app-shell';
import { StatCard } from '@/components/ui/stat-card';
import { Package, Users, TrendingUp, AlertTriangle, Database, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();

  return (
    <AppShell>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground font-mono tracking-tight">
            Tableau de Bord
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Vue d'ensemble de l'inventaire en temps réel
          </p>
        </div>

        {/* Alert Banner */}
        {stats && stats.alertesActives > 0 && (
          <div className="bg-destructive/10 border border-destructive/30 rounded p-4 flex items-start gap-4 animate-fade-in-up">
            <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 animate-pulse-alert" />
            <div className="flex-1">
              <div className="font-semibold text-destructive">
                {stats.alertesActives} alerte{stats.alertesActives > 1 ? 's' : ''} active{stats.alertesActives > 1 ? 's' : ''}
              </div>
              <div className="text-sm text-destructive/80 mt-1">
                Des produits sont en dessous du seuil d'alerte. Action requise.
              </div>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <>
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-card border border-card-border rounded p-5 h-32 animate-pulse" />
              ))}
            </>
          ) : stats ? (
            <>
              <StatCard
                label="Total Produits"
                value={stats.totalProduits}
                icon={Package}
              />
              <StatCard
                label="Total Clients"
                value={stats.totalClients}
                icon={Users}
              />
              <StatCard
                label="Mouvements Aujourd'hui"
                value={stats.mouvementsAujourdhui}
                icon={Activity}
                trend={{ value: 'Dernières 24h', positive: true }}
              />
              <StatCard
                label="Alertes Actives"
                value={stats.alertesActives}
                icon={AlertTriangle}
                alert={stats.alertesActives > 0}
              />
              <StatCard
                label="Produits en Stock"
                value={stats.produitsEnStock}
                icon={Database}
              />
              <StatCard
                label="Total Mouvements"
                value={stats.totalMouvements}
                icon={TrendingUp}
              />
            </>
          ) : null}
        </div>

        {/* Stock by Category Chart */}
        {stats && stats.stockParCategorie.length > 0 && (
          <div className="bg-card border border-card-border rounded p-6">
            <h2 className="text-lg font-semibold text-foreground mb-6 font-mono">
              Stock par Catégorie
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.stockParCategorie}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="categorie"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  fontFamily="var(--app-font-mono)"
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  fontFamily="var(--app-font-mono)"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '4px',
                    fontFamily: 'var(--app-font-mono)',
                  }}
                  labelStyle={{ color: 'hsl(var(--popover-foreground))' }}
                />
                <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                  {stats.stockParCategorie.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.enAlerte > 0 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </AppShell>
  );
}
