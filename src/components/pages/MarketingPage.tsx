import { useState, useMemo, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Plus, Edit, Trash2, Megaphone, Send, Tag, Percent, Gift, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useClientes } from '@/hooks/useStorage';
import { useToast } from '@/hooks/use-toast';

interface Promocion {
  id: string;
  titulo: string;
  descripcion: string;
  tipo: string;
  valorDescuento: number | null;
  fechaInicio: string;
  fechaFin: string;
  estado: string;
  segmentoClientes: string[];
  productosIds: string[];
  imagen: string | null;
}

const tipoIcons: Record<string, typeof Tag> = {
  descuento: Percent,
  '2x1': Gift,
  envio_gratis: Send,
  combo: Tag,
};

const estadoColors: Record<string, string> = {
  borrador: 'bg-muted text-muted-foreground',
  activa: 'bg-emerald-500/10 text-emerald-600',
  pausada: 'bg-amber-500/10 text-amber-600',
  finalizada: 'bg-destructive/10 text-destructive',
};

function mapFromDb(row: any): Promocion {
  return {
    id: row.id,
    titulo: row.titulo,
    descripcion: row.descripcion,
    tipo: row.tipo,
    valorDescuento: row.valor_descuento != null ? Number(row.valor_descuento) : null,
    fechaInicio: row.fecha_inicio,
    fechaFin: row.fecha_fin,
    estado: row.estado,
    segmentoClientes: row.segmento_clientes || [],
    productosIds: row.productos_ids || [],
    imagen: row.imagen,
  };
}

export function MarketingPage() {
  const [promociones, setPromociones] = useState<Promocion[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Promocion | null>(null);
  const { clientes } = useClientes();
  const { toast } = useToast();

  const [form, setForm] = useState({
    titulo: '',
    descripcion: '',
    tipo: 'descuento',
    valorDescuento: 0,
    fechaInicio: format(new Date(), 'yyyy-MM-dd'),
    fechaFin: format(new Date(), 'yyyy-MM-dd'),
    segmentoClientes: [] as string[],
  });

  const fetchPromociones = useCallback(async () => {
    const { data } = await supabase.from('promociones').select('*').order('created_at', { ascending: false });
    if (data) setPromociones(data.map(mapFromDb));
  }, []);

  useEffect(() => { fetchPromociones(); }, [fetchPromociones]);

  const resetForm = () => {
    setForm({
      titulo: '', descripcion: '', tipo: 'descuento', valorDescuento: 0,
      fechaInicio: format(new Date(), 'yyyy-MM-dd'),
      fechaFin: format(new Date(), 'yyyy-MM-dd'),
      segmentoClientes: [],
    });
    setEditing(null);
  };

  const handleSave = async () => {
    if (!form.titulo || !form.descripcion) {
      toast({ title: 'Error', description: 'Completa título y descripción', variant: 'destructive' });
      return;
    }

    const dbData = {
      titulo: form.titulo,
      descripcion: form.descripcion,
      tipo: form.tipo,
      valor_descuento: form.valorDescuento || null,
      fecha_inicio: form.fechaInicio,
      fecha_fin: form.fechaFin,
      segmento_clientes: form.segmentoClientes,
    };

    if (editing) {
      await supabase.from('promociones').update(dbData).eq('id', editing.id);
      toast({ title: 'Promoción actualizada' });
    } else {
      await supabase.from('promociones').insert(dbData);
      toast({ title: 'Promoción creada', description: `"${form.titulo}" ha sido creada` });
    }

    setDialogOpen(false);
    resetForm();
    fetchPromociones();
  };

  const handleEdit = (promo: Promocion) => {
    setEditing(promo);
    setForm({
      titulo: promo.titulo,
      descripcion: promo.descripcion,
      tipo: promo.tipo,
      valorDescuento: promo.valorDescuento || 0,
      fechaInicio: promo.fechaInicio,
      fechaFin: promo.fechaFin,
      segmentoClientes: promo.segmentoClientes,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('promociones').delete().eq('id', id);
    toast({ title: 'Promoción eliminada' });
    fetchPromociones();
  };

  const handleChangeEstado = async (id: string, estado: string) => {
    await supabase.from('promociones').update({ estado }).eq('id', id);
    fetchPromociones();
    toast({ title: 'Estado actualizado' });
  };

  const handleShareAll = (promo: Promocion) => {
    const activeClients = clientes.filter(c => c.estado === 'activo' && c.whatsapp);
    if (activeClients.length === 0) {
      toast({ title: 'Sin contactos', description: 'No hay clientes activos con WhatsApp registrado', variant: 'destructive' });
      return;
    }

    const message = encodeURIComponent(
      `🌿 *${promo.titulo}*\n\n${promo.descripcion}\n${promo.valorDescuento ? `💰 ${promo.valorDescuento}% de descuento` : ''}\n📅 Válido hasta: ${format(new Date(promo.fechaFin), 'dd/MM/yyyy')}\n\n¡No te lo pierdas!`
    );

    // Open WhatsApp for first client as example
    const firstClient = activeClients[0];
    const phone = firstClient.whatsapp?.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
    toast({
      title: 'WhatsApp abierto',
      description: `Se abrió el mensaje para ${firstClient.nombre}. Hay ${activeClients.length} clientes con WhatsApp para enviar.`,
    });
  };

  const activeCount = promociones.filter(p => p.estado === 'activa').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Marketing</h1>
          <p className="text-muted-foreground">Gestiona tus promociones y ofertas</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nueva Promoción
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? 'Editar Promoción' : 'Nueva Promoción'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Título *</Label>
                <Input value={form.titulo} onChange={e => setForm({ ...form, titulo: e.target.value })} placeholder="Ej: Semana de la Lechuga" />
              </div>
              <div className="space-y-2">
                <Label>Descripción *</Label>
                <Textarea value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} placeholder="Describe la promoción..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tipo</Label>
                  <Select value={form.tipo} onValueChange={v => setForm({ ...form, tipo: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="descuento">Descuento %</SelectItem>
                      <SelectItem value="2x1">2x1</SelectItem>
                      <SelectItem value="envio_gratis">Envío gratis</SelectItem>
                      <SelectItem value="combo">Combo especial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {form.tipo === 'descuento' && (
                  <div className="space-y-2">
                    <Label>Descuento (%)</Label>
                    <Input type="number" value={form.valorDescuento || ''} onChange={e => setForm({ ...form, valorDescuento: parseFloat(e.target.value) || 0 })} />
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Fecha Inicio</Label>
                  <Input type="date" value={form.fechaInicio} onChange={e => setForm({ ...form, fechaInicio: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Fecha Fin</Label>
                  <Input type="date" value={form.fechaFin} onChange={e => setForm({ ...form, fechaFin: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Segmento de Clientes</Label>
                <Select onValueChange={v => {
                  if (!form.segmentoClientes.includes(v)) {
                    setForm({ ...form, segmentoClientes: [...form.segmentoClientes, v] });
                  }
                }}>
                  <SelectTrigger><SelectValue placeholder="Agregar segmento" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="particular">Particulares</SelectItem>
                    <SelectItem value="restaurante">Restaurantes</SelectItem>
                    <SelectItem value="tienda">Tiendas</SelectItem>
                    <SelectItem value="supermercado">Supermercados</SelectItem>
                    <SelectItem value="mayorista">Mayoristas</SelectItem>
                  </SelectContent>
                </Select>
                {form.segmentoClientes.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {form.segmentoClientes.map(s => (
                      <Badge key={s} variant="secondary" className="cursor-pointer"
                        onClick={() => setForm({ ...form, segmentoClientes: form.segmentoClientes.filter(x => x !== s) })}>
                        {s} ×
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>Cancelar</Button>
              <Button onClick={handleSave}>Guardar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card rounded-xl p-5 border border-border">
          <p className="text-sm text-muted-foreground">Total Promociones</p>
          <p className="text-2xl font-bold text-card-foreground">{promociones.length}</p>
        </div>
        <div className="bg-card rounded-xl p-5 border border-border">
          <p className="text-sm text-muted-foreground">Activas</p>
          <p className="text-2xl font-bold text-emerald-600">{activeCount}</p>
        </div>
        <div className="bg-card rounded-xl p-5 border border-border">
          <p className="text-sm text-muted-foreground">Clientes con WhatsApp</p>
          <p className="text-2xl font-bold text-card-foreground">{clientes.filter(c => c.estado === 'activo' && c.whatsapp).length}</p>
        </div>
      </div>

      {/* Promotions List */}
      {promociones.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-xl border border-border">
          <Megaphone className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No hay promociones creadas.</p>
          <p className="text-sm text-muted-foreground mt-1">Crea tu primera promoción para empezar a atraer clientes.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {promociones.map(promo => {
            const Icon = tipoIcons[promo.tipo] || Tag;
            return (
              <div key={promo.id} className="bg-card rounded-xl border border-border p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-card-foreground">{promo.titulo}</h3>
                      {promo.valorDescuento && (
                        <p className="text-sm font-medium text-primary">{promo.valorDescuento}% OFF</p>
                      )}
                    </div>
                  </div>
                  <Badge variant="outline" className={cn('text-xs', estadoColors[promo.estado])}>
                    {promo.estado}
                  </Badge>
                </div>

                <p className="text-sm text-muted-foreground line-clamp-2">{promo.descripcion}</p>

                <div className="text-xs text-muted-foreground">
                  📅 {format(new Date(promo.fechaInicio), 'dd/MM', { locale: es })} - {format(new Date(promo.fechaFin), 'dd/MM/yyyy', { locale: es })}
                </div>

                {promo.segmentoClientes.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {promo.segmentoClientes.map(s => (
                      <Badge key={s} variant="outline" className="text-xs capitalize">{s}</Badge>
                    ))}
                  </div>
                )}

                <div className="flex gap-2 pt-2 border-t border-border">
                  <Select value={promo.estado} onValueChange={v => handleChangeEstado(promo.id, v)}>
                    <SelectTrigger className="flex-1 h-9 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="borrador">Borrador</SelectItem>
                      <SelectItem value="activa">Activa</SelectItem>
                      <SelectItem value="pausada">Pausada</SelectItem>
                      <SelectItem value="finalizada">Finalizada</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="icon" className="h-9 w-9 text-emerald-600" onClick={() => handleShareAll(promo)} title="Enviar por WhatsApp">
                    <Send className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => handleEdit(promo)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>¿Eliminar promoción?</AlertDialogTitle>
                        <AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(promo.id)}>Eliminar</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}