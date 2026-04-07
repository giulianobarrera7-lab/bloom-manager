import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Plus, Edit, Trash2, Megaphone, Send, Tag, Percent, Gift, Mail, History, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

interface CampanaEnviada {
  id: string;
  promocion_id: string | null;
  titulo_promocion: string;
  canal: string;
  cantidad_clientes: number;
  segmento_destino: string;
  created_at: string;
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

const segmentoLabels: Record<string, string> = {
  todos: 'Todos',
  particular: 'Minorista',
  mayorista: 'Mayorista',
  restaurante: 'Restaurante',
  supermercado: 'Supermercado',
  tienda: 'Tienda',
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
  const [campanas, setCampanas] = useState<CampanaEnviada[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sendDialogOpen, setSendDialogOpen] = useState(false);
  const [sendingPromo, setSendingPromo] = useState<Promocion | null>(null);
  const [sendSegmento, setSendSegmento] = useState('todos');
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
    segmentoClientes: 'todos',
  });

  const fetchPromociones = useCallback(async () => {
    const { data } = await supabase.from('promociones').select('*').order('created_at', { ascending: false });
    if (data) setPromociones(data.map(mapFromDb));
  }, []);

  const fetchCampanas = useCallback(async () => {
    const { data } = await supabase.from('campanas_enviadas').select('*').order('created_at', { ascending: false });
    if (data) setCampanas(data);
  }, []);

  useEffect(() => { fetchPromociones(); fetchCampanas(); }, [fetchPromociones, fetchCampanas]);

  const resetForm = () => {
    setForm({
      titulo: '', descripcion: '', tipo: 'descuento', valorDescuento: 0,
      fechaInicio: format(new Date(), 'yyyy-MM-dd'),
      fechaFin: format(new Date(), 'yyyy-MM-dd'),
      segmentoClientes: 'todos',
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
      segmento_clientes: form.segmentoClientes === 'todos' ? [] : [form.segmentoClientes],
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
      segmentoClientes: promo.segmentoClientes.length > 0 ? promo.segmentoClientes[0] : 'todos',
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

  // Get filtered clients for a promo segment
  const getFilteredClients = (segmento: string) => {
    const active = clientes.filter(c => c.estado === 'activo');
    if (segmento === 'todos') return active;
    return active.filter(c => c.tipo === segmento);
  };

  const openSendDialog = (promo: Promocion) => {
    setSendingPromo(promo);
    setSendSegmento(promo.segmentoClientes.length > 0 ? promo.segmentoClientes[0] : 'todos');
    setSendDialogOpen(true);
  };

  const buildMessage = (promo: Promocion) => {
    let msg = `🌿 *${promo.titulo}*\n\n${promo.descripcion}`;
    if (promo.valorDescuento) msg += `\n💰 ${promo.valorDescuento}% de descuento`;
    msg += `\n📅 Válido hasta: ${format(new Date(promo.fechaFin), 'dd/MM/yyyy')}`;
    msg += `\n\n¡No te lo pierdas!`;
    return msg;
  };

  const handleSendWhatsApp = async () => {
    if (!sendingPromo) return;
    const targets = getFilteredClients(sendSegmento).filter(c => c.whatsapp);
    if (targets.length === 0) {
      toast({ title: 'Sin contactos', description: 'No hay clientes con WhatsApp en este segmento', variant: 'destructive' });
      return;
    }

    const message = encodeURIComponent(buildMessage(sendingPromo));

    // Open WhatsApp for each client with a small delay
    targets.forEach((client, i) => {
      const phone = client.whatsapp?.replace(/[^0-9]/g, '');
      setTimeout(() => {
        window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
      }, i * 1500);
    });

    // Record campaign
    await supabase.from('campanas_enviadas').insert({
      promocion_id: sendingPromo.id,
      titulo_promocion: sendingPromo.titulo,
      canal: 'whatsapp',
      cantidad_clientes: targets.length,
      segmento_destino: segmentoLabels[sendSegmento] || sendSegmento,
    });

    toast({ title: 'Campaña enviada', description: `Se abrieron ${targets.length} chats de WhatsApp` });
    setSendDialogOpen(false);
    fetchCampanas();
  };

  const handleSendEmail = async () => {
    if (!sendingPromo) return;
    const targets = getFilteredClients(sendSegmento).filter(c => c.email);
    if (targets.length === 0) {
      toast({ title: 'Sin emails', description: 'No hay clientes con email en este segmento', variant: 'destructive' });
      return;
    }

    const subject = encodeURIComponent(sendingPromo.titulo);
    const body = encodeURIComponent(buildMessage(sendingPromo).replace(/\*/g, ''));
    const bcc = targets.map(c => c.email).join(',');
    window.open(`mailto:?bcc=${bcc}&subject=${subject}&body=${body}`, '_self');

    await supabase.from('campanas_enviadas').insert({
      promocion_id: sendingPromo.id,
      titulo_promocion: sendingPromo.titulo,
      canal: 'email',
      cantidad_clientes: targets.length,
      segmento_destino: segmentoLabels[sendSegmento] || sendSegmento,
    });

    toast({ title: 'Email preparado', description: `Se generó un correo con ${targets.length} destinatarios en copia oculta` });
    setSendDialogOpen(false);
    fetchCampanas();
  };

  const activeCount = promociones.filter(p => p.estado === 'activa').length;
  const sendTargets = sendingPromo ? getFilteredClients(sendSegmento) : [];
  const whatsappTargets = sendTargets.filter(c => c.whatsapp);
  const emailTargets = sendTargets.filter(c => c.email);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Marketing</h1>
          <p className="text-muted-foreground">Gestiona tus promociones y campañas</p>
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
                <Label>Tipo de Cliente Destino</Label>
                <Select value={form.segmentoClientes} onValueChange={v => setForm({ ...form, segmentoClientes: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    <SelectItem value="particular">Minorista</SelectItem>
                    <SelectItem value="mayorista">Mayorista</SelectItem>
                    <SelectItem value="restaurante">Restaurante</SelectItem>
                    <SelectItem value="supermercado">Supermercado</SelectItem>
                    <SelectItem value="tienda">Tienda</SelectItem>
                  </SelectContent>
                </Select>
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
        <div className="bg-card rounded-xl p-5 border border-border">
          <p className="text-sm text-muted-foreground">Campañas Enviadas</p>
          <p className="text-2xl font-bold text-card-foreground">{campanas.length}</p>
        </div>
      </div>

      <Tabs defaultValue="promociones" className="w-full">
        <TabsList>
          <TabsTrigger value="promociones" className="flex items-center gap-2">
            <Megaphone className="h-4 w-4" />
            Promociones
          </TabsTrigger>
          <TabsTrigger value="historial" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            Historial de Campañas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="promociones" className="mt-4">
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
                const seg = promo.segmentoClientes.length > 0 ? promo.segmentoClientes[0] : 'todos';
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

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-muted-foreground">
                        📅 {format(new Date(promo.fechaInicio), 'dd/MM', { locale: es })} - {format(new Date(promo.fechaFin), 'dd/MM/yyyy', { locale: es })}
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        <Users className="h-3 w-3 mr-1" />
                        {segmentoLabels[seg] || seg}
                      </Badge>
                    </div>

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
                      <Button variant="default" size="sm" className="h-9" onClick={() => openSendDialog(promo)}>
                        <Send className="h-4 w-4 mr-1" />
                        Enviar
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
        </TabsContent>

        <TabsContent value="historial" className="mt-4">
          {campanas.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-xl border border-border">
              <History className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No hay campañas enviadas aún.</p>
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">Fecha</th>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">Promoción</th>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">Segmento</th>
                    <th className="text-center p-3 text-sm font-medium text-muted-foreground">Clientes</th>
                    <th className="text-center p-3 text-sm font-medium text-muted-foreground">Canal</th>
                  </tr>
                </thead>
                <tbody>
                  {campanas.map(c => (
                    <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                      <td className="p-3 text-sm text-card-foreground">
                        {format(new Date(c.created_at), 'dd/MM/yyyy HH:mm', { locale: es })}
                      </td>
                      <td className="p-3 text-sm font-medium text-card-foreground">{c.titulo_promocion}</td>
                      <td className="p-3">
                        <Badge variant="outline" className="text-xs">{c.segmento_destino}</Badge>
                      </td>
                      <td className="p-3 text-center text-sm text-card-foreground">{c.cantidad_clientes}</td>
                      <td className="p-3 text-center">
                        <Badge variant="secondary" className={cn('text-xs', c.canal === 'whatsapp' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-blue-500/10 text-blue-600')}>
                          {c.canal === 'whatsapp' ? '📱 WhatsApp' : '📧 Email'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Send Campaign Dialog */}
      <Dialog open={sendDialogOpen} onOpenChange={setSendDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Enviar Campaña</DialogTitle>
          </DialogHeader>
          {sendingPromo && (
            <div className="space-y-4 py-4">
              <div className="bg-muted/50 rounded-lg p-3">
                <p className="font-semibold text-card-foreground">{sendingPromo.titulo}</p>
                <p className="text-sm text-muted-foreground mt-1">{sendingPromo.descripcion}</p>
              </div>

              <div className="space-y-2">
                <Label>Segmento de clientes</Label>
                <Select value={sendSegmento} onValueChange={setSendSegmento}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    <SelectItem value="particular">Minorista</SelectItem>
                    <SelectItem value="mayorista">Mayorista</SelectItem>
                    <SelectItem value="restaurante">Restaurante</SelectItem>
                    <SelectItem value="supermercado">Supermercado</SelectItem>
                    <SelectItem value="tienda">Tienda</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="bg-muted/50 rounded-lg p-3 space-y-1">
                <p className="text-sm text-muted-foreground">
                  <Users className="h-4 w-4 inline mr-1" />
                  <strong>{sendTargets.length}</strong> clientes activos en este segmento
                </p>
                <p className="text-sm text-muted-foreground">
                  📱 <strong>{whatsappTargets.length}</strong> con WhatsApp
                </p>
                <p className="text-sm text-muted-foreground">
                  📧 <strong>{emailTargets.length}</strong> con Email
                </p>
              </div>

              <div className="flex gap-3">
                <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={handleSendWhatsApp} disabled={whatsappTargets.length === 0}>
                  <Send className="h-4 w-4 mr-2" />
                  WhatsApp ({whatsappTargets.length})
                </Button>
                <Button className="flex-1" variant="outline" onClick={handleSendEmail} disabled={emailTargets.length === 0}>
                  <Mail className="h-4 w-4 mr-2" />
                  Gmail ({emailTargets.length})
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
