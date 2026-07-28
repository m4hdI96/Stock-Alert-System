import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useListClients,
  getListClientsQueryKey,
  useCreateClient,
  useUpdateClient,
  useDeleteClient,
} from '@workspace/api-client-react';
import type { Client, ClientInput } from '@workspace/api-client-react';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Pencil, Trash2, Mail, Phone } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';

const clientSchema = z.object({
  nom: z.string().min(1, 'Nom requis'),
  contact: z.string().optional(),
  telephone: z.string().optional(),
  email: z.string().email('Email invalide').optional().or(z.literal('')),
  adresse: z.string().optional(),
});

type ClientFormData = z.infer<typeof clientSchema>;

export default function Clients() {
  const { data: clients = [], isLoading } = useListClients();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const createClient = useCreateClient();
  const updateClient = useUpdateClient();
  const deleteClient = useDeleteClient();

  const form = useForm<ClientFormData>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      nom: '',
      contact: '',
      telephone: '',
      email: '',
      adresse: '',
    },
  });

  const handleOpenDialog = (client?: Client) => {
    if (client) {
      setEditingClient(client);
      form.reset({
        nom: client.nom,
        contact: client.contact || '',
        telephone: client.telephone || '',
        email: client.email || '',
        adresse: client.adresse || '',
      });
    } else {
      setEditingClient(null);
      form.reset({
        nom: '',
        contact: '',
        telephone: '',
        email: '',
        adresse: '',
      });
    }
    setDialogOpen(true);
  };

  const handleSubmit = (data: ClientFormData) => {
    const payload: ClientInput = {
      nom: data.nom,
      contact: data.contact || undefined,
      telephone: data.telephone || undefined,
      email: data.email || undefined,
      adresse: data.adresse || undefined,
    };

    if (editingClient) {
      updateClient.mutate(
        { id: editingClient.id, data: payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListClientsQueryKey() });
            toast({ title: 'Client mis à jour' });
            setDialogOpen(false);
          },
          onError: () => {
            toast({ title: 'Erreur', description: 'Impossible de mettre à jour le client', variant: 'destructive' });
          },
        }
      );
    } else {
      createClient.mutate(
        { data: payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListClientsQueryKey() });
            toast({ title: 'Client créé' });
            setDialogOpen(false);
          },
          onError: () => {
            toast({ title: 'Erreur', description: 'Impossible de créer le client', variant: 'destructive' });
          },
        }
      );
    }
  };

  const handleDelete = (id: number) => {
    if (confirm('Supprimer ce client ?')) {
      deleteClient.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListClientsQueryKey() });
            toast({ title: 'Client supprimé' });
          },
          onError: () => {
            toast({ title: 'Erreur', description: 'Impossible de supprimer le client', variant: 'destructive' });
          },
        }
      );
    }
  };

  const columns = [
    {
      header: 'ID',
      accessor: (row: Client) => <span className="font-mono text-muted-foreground">#{row.id}</span>,
      className: 'w-20',
    },
    {
      header: 'Nom',
      accessor: (row: Client) => <span className="font-medium text-foreground">{row.nom}</span>,
    },
    {
      header: 'Contact',
      accessor: (row: Client) => (
        <span className="text-muted-foreground">{row.contact || '—'}</span>
      ),
    },
    {
      header: 'Téléphone',
      accessor: (row: Client) => (
        row.telephone ? (
          <div className="flex items-center gap-2 text-sm">
            <Phone className="w-3 h-3 text-muted-foreground" />
            <span className="font-mono">{row.telephone}</span>
          </div>
        ) : (
          <span className="text-muted-foreground">—</span>
        )
      ),
    },
    {
      header: 'Email',
      accessor: (row: Client) => (
        row.email ? (
          <div className="flex items-center gap-2 text-sm">
            <Mail className="w-3 h-3 text-muted-foreground" />
            <span className="font-mono">{row.email}</span>
          </div>
        ) : (
          <span className="text-muted-foreground">—</span>
        )
      ),
    },
    {
      header: 'Actions',
      accessor: (row: Client) => (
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
            <h1 className="text-3xl font-bold text-foreground font-mono tracking-tight">Clients</h1>
            <p className="text-muted-foreground text-sm mt-1">Gérer les clients et destinataires</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()} data-testid="button-add-client">
                <Plus className="w-4 h-4 mr-2" />
                Nouveau Client
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="font-mono">
                  {editingClient ? 'Modifier le Client' : 'Nouveau Client'}
                </DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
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
                    name="contact"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Personne de Contact</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-contact" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="telephone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Téléphone</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-telephone" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input type="email" {...field} data-testid="input-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="adresse"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Adresse</FormLabel>
                        <FormControl>
                          <Textarea {...field} rows={3} data-testid="input-adresse" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)}>
                      Annuler
                    </Button>
                    <Button type="submit" disabled={createClient.isPending || updateClient.isPending} data-testid="button-submit-client">
                      {editingClient ? 'Modifier' : 'Créer'}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <DataTable
          data={clients}
          columns={columns}
          isLoading={isLoading}
          emptyMessage="Aucun client enregistré"
        />
      </div>
    </AppShell>
  );
}
