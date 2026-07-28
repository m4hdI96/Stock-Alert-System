import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useListProduits,
  getListProduitsQueryKey,
  useCreateProduit,
  useUpdateProduit,
  useDeleteProduit,
} from '@workspace/api-client-react';
import type { Produit, ProduitInput } from '@workspace/api-client-react';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { AlertBadge } from '@/components/ui/alert-badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';

const produitSchema = z.object({
  nom: z.string().min(1, 'Nom requis'),
  description: z.string().optional(),
  reference: z.string().optional(),
  categorie: z.string().min(1, 'Catégorie requise'),
  quantite: z.coerce.number().min(0, 'Quantité >= 0'),
  seuilAlerte: z.coerce.number().min(0, 'Seuil >= 0'),
});

type ProduitFormData = z.infer<typeof produitSchema>;

export default function Produits() {
  const { data: produits = [], isLoading } = useListProduits();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduit, setEditingProduit] = useState<Produit | null>(null);

  const createProduit = useCreateProduit();
  const updateProduit = useUpdateProduit();
  const deleteProduit = useDeleteProduit();

  const form = useForm<ProduitFormData>({
    resolver: zodResolver(produitSchema),
    defaultValues: {
      nom: '',
      description: '',
      reference: '',
      categorie: '',
      quantite: 0,
      seuilAlerte: 0,
    },
  });

  const handleOpenDialog = (produit?: Produit) => {
    if (produit) {
      setEditingProduit(produit);
      form.reset({
        nom: produit.nom,
        description: produit.description || '',
        reference: produit.reference || '',
        categorie: produit.categorie,
        quantite: produit.quantite,
        seuilAlerte: produit.seuilAlerte,
      });
    } else {
      setEditingProduit(null);
      form.reset({
        nom: '',
        description: '',
        reference: '',
        categorie: '',
        quantite: 0,
        seuilAlerte: 0,
      });
    }
    setDialogOpen(true);
  };

  const handleSubmit = (data: ProduitFormData) => {
    const payload: ProduitInput = {
      nom: data.nom,
      description: data.description || undefined,
      reference: data.reference || undefined,
      categorie: data.categorie,
      quantite: data.quantite,
      seuilAlerte: data.seuilAlerte,
    };

    if (editingProduit) {
      updateProduit.mutate(
        { id: editingProduit.id, data: payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListProduitsQueryKey() });
            toast({ title: 'Produit mis à jour' });
            setDialogOpen(false);
          },
          onError: () => {
            toast({ title: 'Erreur', description: 'Impossible de mettre à jour le produit', variant: 'destructive' });
          },
        }
      );
    } else {
      createProduit.mutate(
        { data: payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListProduitsQueryKey() });
            toast({ title: 'Produit créé' });
            setDialogOpen(false);
          },
          onError: () => {
            toast({ title: 'Erreur', description: 'Impossible de créer le produit', variant: 'destructive' });
          },
        }
      );
    }
  };

  const handleDelete = (id: number) => {
    if (confirm('Supprimer ce produit ?')) {
      deleteProduit.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListProduitsQueryKey() });
            toast({ title: 'Produit supprimé' });
          },
          onError: () => {
            toast({ title: 'Erreur', description: 'Impossible de supprimer le produit', variant: 'destructive' });
          },
        }
      );
    }
  };

  const columns = [
    {
      header: 'ID',
      accessor: (row: Produit) => <span className="font-mono text-muted-foreground">#{row.id}</span>,
      className: 'w-20',
    },
    {
      header: 'Nom',
      accessor: (row: Produit) => <span className="font-medium text-foreground">{row.nom}</span>,
    },
    {
      header: 'Référence',
      accessor: (row: Produit) => (
        <span className="font-mono text-sm text-muted-foreground">{row.reference || '—'}</span>
      ),
    },
    {
      header: 'Catégorie',
      accessor: (row: Produit) => (
        <span className="px-2 py-1 bg-muted rounded text-xs font-mono">{row.categorie}</span>
      ),
    },
    {
      header: 'Quantité',
      accessor: (row: Produit) => <span className="font-mono font-semibold">{row.quantite}</span>,
      className: 'text-right',
    },
    {
      header: 'Seuil',
      accessor: (row: Produit) => <span className="font-mono text-muted-foreground">{row.seuilAlerte}</span>,
      className: 'text-right',
    },
    {
      header: 'Statut',
      accessor: (row: Produit) => <AlertBadge active={!!row.enAlerte} />,
    },
    {
      header: 'Actions',
      accessor: (row: Produit) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleOpenDialog(row)}
            data-testid={`button-edit-${row.id}`}
          >
            <Pencil className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDelete(row.id)}
            data-testid={`button-delete-${row.id}`}
          >
            <Trash2 className="w-4 h-4 text-destructive" />
          </Button>
        </div>
      ),
      className: 'w-32',
    },
  ];

  return (
    <AppShell>
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground font-mono tracking-tight">Produits</h1>
            <p className="text-muted-foreground text-sm mt-1">Gérer l'inventaire des équipements</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()} data-testid="button-add-produit">
                <Plus className="w-4 h-4 mr-2" />
                Nouveau Produit
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="font-mono">
                  {editingProduit ? 'Modifier le Produit' : 'Nouveau Produit'}
                </DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="nom"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nom</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-nom" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="reference"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Référence</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-reference" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="categorie"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Catégorie</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Caméra, DVR, Câble..." data-testid="input-categorie" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea {...field} rows={3} data-testid="input-description" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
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
                    <FormField
                      control={form.control}
                      name="seuilAlerte"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Seuil d'Alerte</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} data-testid="input-seuil" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)}>
                      Annuler
                    </Button>
                    <Button type="submit" disabled={createProduit.isPending || updateProduit.isPending} data-testid="button-submit-produit">
                      {editingProduit ? 'Modifier' : 'Créer'}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <DataTable
          data={produits}
          columns={columns}
          isLoading={isLoading}
          emptyMessage="Aucun produit enregistré"
        />
      </div>
    </AppShell>
  );
}
