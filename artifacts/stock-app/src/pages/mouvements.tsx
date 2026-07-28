import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useListMouvements,
  getListMouvementsQueryKey,
  useCreateMouvement,
  useListProduits,
  useListClients,
  getListProduitsQueryKey,
  getGetDashboardStatsQueryKey,
} from '@workspace/api-client-react';
import type { Mouvement, MouvementInput } from '@workspace/api-client-react';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const mouvementSchema = z.object({
  type: z.enum(['entree', 'sortie']),
  quantite: z.coerce.number().min(1, 'Quantité >= 1'),
  produitId: z.coerce.number().min(1, 'Produit requis'),
  clientId: z.coerce.number().optional(),
  notes: z.string().optional(),
});

type MouvementFormData = z.infer<typeof mouvementSchema>;

export default function Mouvements() {
  const { data: mouvements = [], isLoading } = useListMouvements();
  const { data: produits = [] } = useListProduits();
  const { data: clients = [] } = useListClients();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);

  const createMouvement = useCreateMouvement();

  const form = useForm<MouvementFormData>({
    resolver: zodResolver(mouvementSchema),
    defaultValues: {
      type: 'entree',
      quantite: 1,
      produitId: 0,
      clientId: 0,
      notes: '',
    },
  });

  const handleOpenDialog = () => {
    form.reset({
      type: 'entree',
      quantite: 1,
      produitId: 0,
      clientId: 0,
      notes: '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = (data: MouvementFormData) => {
    const payload: MouvementInput = {
      type: data.type,
      quantite: data.quantite,
      produitId: data.produitId,
      clientId: data.clientId || undefined,
      notes: data.notes || undefined,
    };

    createMouvement.mutate(
      { data: payload },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListMouvementsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListProduitsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
          toast({ title: 'Mouvement enregistré' });
          setDialogOpen(false);
        },
        onError: () => {
          toast({ title: 'Erreur', description: 'Impossible d\'enregistrer le mouvement', variant: 'destructive' });
        },
      }
    );
  };

  const columns = [
    {
      header: 'ID',
      accessor: (row: Mouvement) => <span className="font-mono text-muted-foreground">#{row.id}</span>,
      className: 'w-20',
    },
    {
      header: 'Type',
      accessor: (row: Mouvement) => (
        <div className="flex items-center gap-2">
          {row.type === 'entree' ? (
            <>
              <ArrowDownCircle className="w-4 h-4 text-chart-2" />
              <span className="font-mono text-sm text-chart-2 font-semibold">ENTRÉE</span>
            </>
          ) : (
            <>
              <ArrowUpCircle className="w-4 h-4 text-chart-3" />
              <span className="font-mono text-sm text-chart-3 font-semibold">SORTIE</span>
            </>
          )}
        </div>
      ),
      className: 'w-32',
    },
    {
      header: 'Produit',
      accessor: (row: Mouvement) => <span className="font-medium text-foreground">{row.produitNom}</span>,
    },
    {
      header: 'Quantité',
      accessor: (row: Mouvement) => (
        <span className="font-mono font-semibold">
          {row.type === 'entree' ? '+' : '-'}{row.quantite}
        </span>
      ),
      className: 'text-right',
    },
    {
      header: 'Client',
      accessor: (row: Mouvement) => (
        <span className="text-sm text-muted-foreground">{row.clientNom || '—'}</span>
      ),
    },
    {
      header: 'Notes',
      accessor: (row: Mouvement) => (
        <span className="text-sm text-muted-foreground italic">{row.notes || '—'}</span>
      ),
    },
    {
      header: 'Date',
      accessor: (row: Mouvement) => (
        <span className="font-mono text-xs text-muted-foreground">
          {format(new Date(row.createdAt), 'dd/MM/yyyy HH:mm', { locale: fr })}
        </span>
      ),
      className: 'text-right',
    },
  ];

  return (
    <AppShell>
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground font-mono tracking-tight">Mouvements</h1>
            <p className="text-muted-foreground text-sm mt-1">Historique des entrées et sorties de stock</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleOpenDialog} data-testid="button-add-mouvement">
                <Plus className="w-4 h-4 mr-2" />
                Nouveau Mouvement
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="font-mono">Enregistrer un Mouvement</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-type">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="entree">Entrée (Réception)</SelectItem>
                            <SelectItem value="sortie">Sortie (Expédition)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="produitId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Produit</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                            <FormControl>
                              <SelectTrigger data-testid="select-produit">
                                <SelectValue placeholder="Sélectionner..." />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {produits.map((p) => (
                                <SelectItem key={p.id} value={p.id.toString()}>
                                  {p.nom} {p.reference ? `(${p.reference})` : ''}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="quantite"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quantité</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} data-testid="input-quantite" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="clientId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Client (optionnel)</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                          <FormControl>
                            <SelectTrigger data-testid="select-client">
                              <SelectValue placeholder="Aucun" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="0">Aucun</SelectItem>
                            {clients.map((c) => (
                              <SelectItem key={c.id} value={c.id.toString()}>
                                {c.nom}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea {...field} rows={3} data-testid="input-notes" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)}>
                      Annuler
                    </Button>
                    <Button type="submit" disabled={createMouvement.isPending} data-testid="button-submit-mouvement">
                      Enregistrer
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <DataTable
          data={mouvements}
          columns={columns}
          isLoading={isLoading}
          emptyMessage="Aucun mouvement enregistré"
        />
      </div>
    </AppShell>
  );
}
