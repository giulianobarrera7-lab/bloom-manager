import { useState } from 'react';
import { format, differenceInDays, addDays } from 'date-fns';
import { es } from 'date-fns/locale';
import { Plus, Edit, Trash2, Leaf, Calendar, MapPin, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { Variedad, Lote } from '@/lib/storage';
import { useVariedades, useLotes } from '@/hooks/useStorage';
import { useToast } from '@/hooks/use-toast';

const estadoColors = {
  germinacion: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  crecimiento: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  listo: 'bg-primary/10 text-primary border-primary/20',
  cosechado: 'bg-secondary/10 text-secondary-foreground border-secondary/20',
  vendido: 'bg-muted/50 text-muted-foreground border-muted',
};

const estadoLabels = {
  germinacion: 'Germinación',
  crecimiento: 'Crecimiento',
  listo: 'Listo para cosecha',
  cosechado: 'Cosechado',
  vendido: 'Vendido',
};

export function ProduccionPage() {
  const { variedades, addVariedad, updateVariedad, deleteVariedad } = useVariedades();
  const { lotes, addLote, updateLote, deleteLote } = useLotes();
  const { toast } = useToast();
  
  const [variedadDialogOpen, setVariedadDialogOpen] = useState(false);
  const [loteDialogOpen, setLoteDialogOpen] = useState(false);
  const [editingVariedad, setEditingVariedad] = useState<Variedad | null>(null);
  const [editingLote, setEditingLote] = useState<Lote | null>(null);

  // Form states
  const [variedadForm, setVariedadForm] = useState({
    nombre: '',
    tipoCultivo: '',
    diasHastaCosecha: 30,
    precioVenta: 0,
    costoProduccion: 0,
    unidad: 'kg' as 'kg' | 'unidad',
    notas: '',
  });

  const [loteForm, setLoteForm] = useState({
    variedadId: '',
    fechaSiembra: format(new Date(), 'yyyy-MM-dd'),
    cantidadPlantada: 0,
    ubicacion: '',
    notas: '',
  });

  const resetVariedadForm = () => {
    setVariedadForm({
      nombre: '',
      tipoCultivo: '',
      diasHastaCosecha: 30,
      precioVenta: 0,
      costoProduccion: 0,
      unidad: 'kg',
      notas: '',
    });
    setEditingVariedad(null);
  };

  const resetLoteForm = () => {
    setLoteForm({
      variedadId: '',
      fechaSiembra: format(new Date(), 'yyyy-MM-dd'),
      cantidadPlantada: 0,
      ubicacion: '',
      notas: '',
    });
    setEditingLote(null);
  };

  const handleSaveVariedad = () => {
    if (!variedadForm.nombre || !variedadForm.tipoCultivo) {
      toast({ title: 'Error', description: 'Completa los campos requeridos', variant: 'destructive' });
      return;
    }

    if (editingVariedad) {
      updateVariedad(editingVariedad.id, variedadForm);
      toast({ title: 'Variedad actualizada', description: `${variedadForm.nombre} ha sido actualizada` });
    } else {
      addVariedad(variedadForm);
      toast({ title: 'Variedad creada', description: `${variedadForm.nombre} ha sido agregada` });
    }
    
    setVariedadDialogOpen(false);
    resetVariedadForm();
  };

  const handleEditVariedad = (variedad: Variedad) => {
    setEditingVariedad(variedad);
    setVariedadForm({
      nombre: variedad.nombre,
      tipoCultivo: variedad.tipoCultivo,
      diasHastaCosecha: variedad.diasHastaCosecha,
      precioVenta: variedad.precioVenta,
      costoProduccion: variedad.costoProduccion,
      unidad: variedad.unidad,
      notas: variedad.notas || '',
    });
    setVariedadDialogOpen(true);
  };

  const handleDeleteVariedad = (id: string) => {
    deleteVariedad(id);
    toast({ title: 'Variedad eliminada', description: 'La variedad ha sido eliminada' });
  };

  const handleSaveLote = () => {
    if (!loteForm.variedadId || !loteForm.ubicacion || loteForm.cantidadPlantada <= 0) {
      toast({ title: 'Error', description: 'Completa los campos requeridos', variant: 'destructive' });
      return;
    }

    const variedad = variedades.find(v => v.id === loteForm.variedadId);
    const fechaEstimadaCosecha = addDays(new Date(loteForm.fechaSiembra), variedad?.diasHastaCosecha || 30).toISOString();

    if (editingLote) {
      updateLote(editingLote.id, { ...loteForm, fechaEstimadaCosecha });
      toast({ title: 'Lote actualizado', description: 'El lote ha sido actualizado' });
    } else {
      addLote({
        ...loteForm,
        fechaSiembra: new Date(loteForm.fechaSiembra).toISOString(),
        fechaEstimadaCosecha,
        estado: 'germinacion',
      });
      toast({ title: 'Lote creado', description: 'El lote ha sido agregado' });
    }
    
    setLoteDialogOpen(false);
    resetLoteForm();
  };

  const handleEditLote = (lote: Lote) => {
    setEditingLote(lote);
    setLoteForm({
      variedadId: lote.variedadId,
      fechaSiembra: format(new Date(lote.fechaSiembra), 'yyyy-MM-dd'),
      cantidadPlantada: lote.cantidadPlantada,
      ubicacion: lote.ubicacion,
      notas: lote.notas || '',
    });
    setLoteDialogOpen(true);
  };

  const handleDeleteLote = (id: string) => {
    deleteLote(id);
    toast({ title: 'Lote eliminado', description: 'El lote ha sido eliminado' });
  };

  const handleChangeEstado = (loteId: string, nuevoEstado: Lote['estado']) => {
    updateLote(loteId, { estado: nuevoEstado });
    toast({ title: 'Estado actualizado', description: `El lote ahora está en ${estadoLabels[nuevoEstado]}` });
  };

  const activeLotes = lotes.filter(l => ['germinacion', 'crecimiento', 'listo'].includes(l.estado));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Producción</h1>
          <p className="text-muted-foreground">Gestiona tus variedades y lotes de cultivo</p>
        </div>
      </div>

      <Tabs defaultValue="lotes" className="space-y-4">
        <TabsList>
          <TabsTrigger value="lotes">Lotes Activos</TabsTrigger>
          <TabsTrigger value="variedades">Catálogo de Variedades</TabsTrigger>
          <TabsTrigger value="historial">Historial</TabsTrigger>
        </TabsList>

        {/* Lotes Tab */}
        <TabsContent value="lotes" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={loteDialogOpen} onOpenChange={(open) => { setLoteDialogOpen(open); if (!open) resetLoteForm(); }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo Lote
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>{editingLote ? 'Editar Lote' : 'Nuevo Lote'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Variedad *</Label>
                    <Select value={loteForm.variedadId} onValueChange={(v) => setLoteForm({ ...loteForm, variedadId: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar variedad" />
                      </SelectTrigger>
                      <SelectContent>
                        {variedades.map(v => (
                          <SelectItem key={v.id} value={v.id}>{v.nombre}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Fecha de Siembra *</Label>
                    <Input
                      type="date"
                      value={loteForm.fechaSiembra}
                      onChange={(e) => setLoteForm({ ...loteForm, fechaSiembra: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Cantidad Plantada *</Label>
                    <Input
                      type="number"
                      value={loteForm.cantidadPlantada || ''}
                      onChange={(e) => setLoteForm({ ...loteForm, cantidadPlantada: parseInt(e.target.value) || 0 })}
                      placeholder="Número de plantas"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Ubicación *</Label>
                    <Input
                      value={loteForm.ubicacion}
                      onChange={(e) => setLoteForm({ ...loteForm, ubicacion: e.target.value })}
                      placeholder="Ej: Mesa 1, Torre A"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Notas</Label>
                    <Textarea
                      value={loteForm.notas}
                      onChange={(e) => setLoteForm({ ...loteForm, notas: e.target.value })}
                      placeholder="Notas adicionales..."
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => { setLoteDialogOpen(false); resetLoteForm(); }}>Cancelar</Button>
                  <Button onClick={handleSaveLote}>Guardar</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {activeLotes.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-xl border border-border">
              <Leaf className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No hay lotes activos. ¡Crea uno nuevo!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeLotes.map(lote => {
                const variedad = variedades.find(v => v.id === lote.variedadId);
                const diasDesdeSimiembra = differenceInDays(new Date(), new Date(lote.fechaSiembra));
                const diasTotales = variedad?.diasHastaCosecha || 30;
                const progreso = Math.min((diasDesdeSimiembra / diasTotales) * 100, 100);
                const diasRestantes = Math.max(diasTotales - diasDesdeSimiembra, 0);

                return (
                  <div key={lote.id} className="bg-card rounded-xl border border-border p-5 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-card-foreground">{variedad?.nombre || 'Sin variedad'}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {lote.ubicacion}
                        </p>
                      </div>
                      <Badge variant="outline" className={cn('text-xs', estadoColors[lote.estado])}>
                        {estadoLabels[lote.estado]}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Progreso</span>
                        <span className="font-medium text-card-foreground">{diasDesdeSimiembra} / {diasTotales} días</span>
                      </div>
                      <Progress value={progreso} className="h-2" />
                      <p className="text-xs text-muted-foreground">
                        {diasRestantes > 0 ? `${diasRestantes} días para cosecha` : 'Listo para cosecha'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Package className="h-4 w-4" />
                      <span>{lote.cantidadPlantada} plantas</span>
                      <span className="mx-1">•</span>
                      <Calendar className="h-4 w-4" />
                      <span>{format(new Date(lote.fechaSiembra), 'dd/MM/yy', { locale: es })}</span>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-border">
                      <Select 
                        value={lote.estado} 
                        onValueChange={(v) => handleChangeEstado(lote.id, v as Lote['estado'])}
                      >
                        <SelectTrigger className="flex-1 h-9 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="germinacion">Germinación</SelectItem>
                          <SelectItem value="crecimiento">Crecimiento</SelectItem>
                          <SelectItem value="listo">Listo para cosecha</SelectItem>
                          <SelectItem value="cosechado">Cosechado</SelectItem>
                          <SelectItem value="vendido">Vendido</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => handleEditLote(lote)}>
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
                            <AlertDialogTitle>¿Eliminar lote?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta acción no se puede deshacer. Se eliminará permanentemente este lote.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteLote(lote.id)}>Eliminar</AlertDialogAction>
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

        {/* Variedades Tab */}
        <TabsContent value="variedades" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={variedadDialogOpen} onOpenChange={(open) => { setVariedadDialogOpen(open); if (!open) resetVariedadForm(); }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Nueva Variedad
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>{editingVariedad ? 'Editar Variedad' : 'Nueva Variedad'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
                  <div className="space-y-2">
                    <Label>Nombre *</Label>
                    <Input
                      value={variedadForm.nombre}
                      onChange={(e) => setVariedadForm({ ...variedadForm, nombre: e.target.value })}
                      placeholder="Ej: Lechuga Crespa"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Tipo de Cultivo *</Label>
                    <Input
                      value={variedadForm.tipoCultivo}
                      onChange={(e) => setVariedadForm({ ...variedadForm, tipoCultivo: e.target.value })}
                      placeholder="Ej: Hoja verde, Fruto, Aromática"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Días hasta Cosecha</Label>
                    <Input
                      type="number"
                      value={variedadForm.diasHastaCosecha || ''}
                      onChange={(e) => setVariedadForm({ ...variedadForm, diasHastaCosecha: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Precio Venta</Label>
                      <Input
                        type="number"
                        value={variedadForm.precioVenta || ''}
                        onChange={(e) => setVariedadForm({ ...variedadForm, precioVenta: parseFloat(e.target.value) || 0 })}
                        placeholder="$/unidad"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Costo Producción</Label>
                      <Input
                        type="number"
                        value={variedadForm.costoProduccion || ''}
                        onChange={(e) => setVariedadForm({ ...variedadForm, costoProduccion: parseFloat(e.target.value) || 0 })}
                        placeholder="$/unidad"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Unidad de Venta</Label>
                    <Select value={variedadForm.unidad} onValueChange={(v: 'kg' | 'unidad') => setVariedadForm({ ...variedadForm, unidad: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="kg">Kilogramo</SelectItem>
                        <SelectItem value="unidad">Unidad</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Notas</Label>
                    <Textarea
                      value={variedadForm.notas}
                      onChange={(e) => setVariedadForm({ ...variedadForm, notas: e.target.value })}
                      placeholder="Notas adicionales..."
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => { setVariedadDialogOpen(false); resetVariedadForm(); }}>Cancelar</Button>
                  <Button onClick={handleSaveVariedad}>Guardar</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-accent/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Nombre</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Tipo</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Días</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Precio</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Costo</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Margen</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {variedades.map(v => {
                    const margen = v.precioVenta > 0 ? ((v.precioVenta - v.costoProduccion) / v.precioVenta * 100).toFixed(1) : 0;
                    return (
                      <tr key={v.id} className="hover:bg-accent/30 transition-colors">
                        <td className="px-4 py-3 font-medium text-card-foreground">{v.nombre}</td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{v.tipoCultivo}</td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{v.diasHastaCosecha}</td>
                        <td className="px-4 py-3 text-sm text-card-foreground">${v.precioVenta}/{v.unidad}</td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">${v.costoProduccion}/{v.unidad}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className={cn(
                            'text-xs',
                            Number(margen) >= 30 ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'
                          )}>
                            {margen}%
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditVariedad(v)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>¿Eliminar variedad?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Esta acción no se puede deshacer. Se eliminará permanentemente esta variedad.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteVariedad(v.id)}>Eliminar</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* Historial Tab */}
        <TabsContent value="historial" className="space-y-4">
          {lotes.filter(l => ['cosechado', 'vendido'].includes(l.estado)).length === 0 ? (
            <div className="text-center py-12 bg-card rounded-xl border border-border">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No hay lotes en el historial todavía.</p>
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-accent/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Variedad</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Ubicación</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Siembra</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Cantidad</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {lotes.filter(l => ['cosechado', 'vendido'].includes(l.estado)).map(lote => {
                      const variedad = variedades.find(v => v.id === lote.variedadId);
                      return (
                        <tr key={lote.id} className="hover:bg-accent/30 transition-colors">
                          <td className="px-4 py-3 font-medium text-card-foreground">{variedad?.nombre || 'N/A'}</td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{lote.ubicacion}</td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">
                            {format(new Date(lote.fechaSiembra), 'dd/MM/yyyy', { locale: es })}
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{lote.cantidadPlantada}</td>
                          <td className="px-4 py-3">
                            <Badge variant="outline" className={cn('text-xs', estadoColors[lote.estado])}>
                              {estadoLabels[lote.estado]}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
