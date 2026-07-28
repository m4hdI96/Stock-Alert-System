import { useListAlertes } from '@workspace/api-client-react';
import { AppShell } from '@/components/layout/app-shell';
import { AlertTriangle, Package } from 'lucide-react';
import { Link } from 'wouter';

export default function Alertes() {
  const { data: alertes = [], isLoading } = useListAlertes();

  return (
    <AppShell>
      <div className="p-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground font-mono tracking-tight">Alertes</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Produits en dessous du seuil d'alerte
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-card border border-card-border rounded p-6 h-48 animate-pulse" />
            ))}
          </div>
        ) : alertes.length === 0 ? (
          <div className="bg-card border border-card-border rounded p-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-chart-2/10 mb-4">
              <Package className="w-8 h-8 text-chart-2" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Tout va bien</h3>
            <p className="text-muted-foreground text-sm font-mono">
              Aucune alerte active. Tous les produits sont au-dessus du seuil.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {alertes.map((alerte, i) => (
              <div
                key={alerte.produitId}
                className="bg-card border-2 border-destructive/40 rounded p-6 shadow-lg shadow-destructive/10 animate-fade-in-up"
                style={{ animationDelay: `${i * 50}ms` }}
                data-testid={`alert-card-${alerte.produitId}`}
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded bg-destructive/10">
                    <AlertTriangle className="w-6 h-6 text-destructive animate-pulse-alert" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-foreground mb-1 truncate">
                      {alerte.produitNom}
                    </div>
                    {alerte.reference && (
                      <div className="text-xs font-mono text-muted-foreground mb-3">
                        {alerte.reference}
                      </div>
                    )}
                    <div className="inline-flex items-center px-2 py-1 rounded text-xs font-mono bg-muted text-muted-foreground mb-3">
                      {alerte.categorie}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-destructive/20">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Quantité</div>
                      <div className="text-2xl font-mono font-bold text-destructive">
                        {alerte.quantite}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Seuil</div>
                      <div className="text-2xl font-mono font-bold text-muted-foreground">
                        {alerte.seuilAlerte}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <Link
                    href="/produits"
                    className="text-xs font-mono text-primary hover:underline"
                    data-testid={`link-view-product-${alerte.produitId}`}
                  >
                    Voir le produit →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
