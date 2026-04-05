import { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, Search, Package, AlertTriangle, ArrowUpCircle, ArrowDownCircle, ShoppingBag } from 'lucide-react';
import { ProductosExternos } from '@/components/inventario/ProductosExternos';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Insumo } from '@/lib/storage';
import { useInsumos, useMovimientos } from '@/hooks/useStorage';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const categoriaLabels = {
  nutrientes: 'Nutrientes',
  semillas: 'Semillas',
  sustratos: 'Sustratos',
  materiales: 'Materiales',
  equipos: 'Equipos',
};

const categoriaColors = {
  nutrientes: 'bg-emerald-500/10 text-emerald-600',
  semillas: 'bg-amber-500/10 text-amber-600',
  sustratos: 'bg-orange-500/10 text-orange-600',
  materiales: 'bg-primary/10 text-primary',
  equipos: 'bg-purple-500/10 text-purple-600',
};

export function InventarioPage() {
  const { insumos, addInsumo, updateInsumo, deleteInsumo, refresh: refreshInsumos } = useInsumos();
  const { movimientos, addMovimiento } = useMovimientos();
  const { toast } = useToast();
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [movimientoDialogOpen, setMovimientoDialogOpen] = useState(false);
  const [editingInsumo, setEditingInsumo] = useState<Insumo | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategoria, setFilterCategoria] = useState<string>('all');

  const [form, setForm] = useState({
    nombre: '',
    categoria: 'nutrientes' as Insumo['categoria'],
    unidadMedida: 'litros',
    stockActual: 0,
    stockMinimo: 0,
    costoPorUnidad: 0,
    proveedor: '',
  });

  const [movForm, setMovForm] = useState({
    insumoId: '',
    tipo: 'entrada' as 'entrada' | 'salida',
    cantidad: 0,
    motivo: '',
    costo: 0,
  });

  const resetForm = () => {
    setForm({
      nombre: '',
      categoria: 'nutrientes',
      unidadMedida: 'litros',
      stockActual: 0,
      stockMinimo: 0,
      costoPorUnidad: 0,
      proveedor: '',
    });
    setEditingInsumo(null);
  };

  const resetMovForm = () => {
    setMovForm({
      insumoId: '',
      tipo: 'entrada',
      cantidad: 0,
      motivo: '',
      costo: 0,
    });
  };

  const handleSave = () => {
    if (!form.nombre) {
      toast({ title: 'Error', description: 'El nombre es requerido', variant: 'destructive' });
      return;
    }

    if (editingInsumo) {
      updateInsumo(editingInsumo.id, form);
      toast({ title: 'Insumo actualizado', description: `${form.nombre} ha sido actualizado` });
    } else {
      addInsumo(form);
      toast({ title: 'Insumo creado', description: `${form.nombre} ha sido agregado` });
    }
    
    setDialogOpen(false);
    resetForm();
  };

  const handleEdit = (insumo: Insumo) => {
    setEditingInsumo(insumo);
    setForm({
      nombre: insumo.nombre,
      categoria: insumo.categoria,
      unidadMedida: insumo.unidadMedida,
      stockActual: insumo.stockActual,
      stockMinimo: insumo.stockMinimo,
      costoPorUnidad: insumo.costoPorUnidad,
      proveedor: insumo.proveedor || '',
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteInsumo(id);
    toast({ title: 'Insumo eliminado', description: 'El insumo ha sido eliminado' });
  };

  const handleSaveMovimiento = () => {
    if (!movForm.insumoId || movForm.cantidad <= 0) {
      toast({ title: 'Error', description: 'Completa los campos requeridos', variant: 'destructive' });
      return;
    }

    addMovimiento({
      ...movForm,
      fecha: new Date().toISOString(),
    });
    
    toast({ 
      title: movForm.tipo === 'entrada' ? 'Entrada registrada' : 'Salida registrada', 
      description: `Stock actualizado correctamente` 
    });
    
    refreshInsumos();
    setMovimientoDialogOpen(false);
    resetMovForm();
  };

  const filteredInsumos = useMemo(() => {
    return insumos
      .filter(i => {
        const matchSearch = i.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
          i.proveedor?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchCategoria = filterCategoria === 'all' || i.categoria === filterCategoria;
        return matchSearch && matchCategoria;
      })
      .sort((a, b) => {
        // Low stock items first
        const aLow = a.stockActual < a.stockMinimo;
        const bLow = b.stockActual < b.stockMinimo;
        if (aLow && !bLow) return -1;
        if (!aLow && bLow) return 1;
        return a.nombre.localeCompare(b.nombre);
      });
  }, [insumos, searchTerm, filterCategoria]);

  const lowStockCount = insumos.filter(i => i.stockActual < i.stockMinimo).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Inventario</h1>
          <p className="text-muted-foreground">Gestiona tus insumos y materiales</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={movimientoDialogOpen} onOpenChange={(open) => { setMovimientoDialogOpen(open); if (!open) resetMovForm(); }}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <ArrowUpCircle className="h-4 w-4 mr-2" />
                Movimiento
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Registrar Movimiento</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Insumo *</Label>
                  <Select value={movForm.insumoId} onValueChange={(v) => setMovForm({ ...movForm, insumoId: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar insumo" />
                    </SelectTrigger>
                    <SelectContent>
                      {insumos.map(i => (
                        <SelectItem key={i.id} value={i.id}>{i.nombre}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Tipo de Movimiento</Label>
                  <Select value={movForm.tipo} onValueChange={(v: 'entrada' | 'salida') => setMovForm({ ...movForm, tipo: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="entrada">Entrada (compra)</SelectItem>
                      <SelectItem value="salida">Salida (uso)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Cantidad *</Label>
                  <Input
                    type="number"
                    value={movForm.cantidad || ''}
                    onChange={(e) => setMovForm({ ...movForm, cantidad: parseFloat(e.target.value) || 0 })}
                    placeholder="Cantidad"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Motivo</Label>
                  <Input
                    value={movForm.motivo}
                    onChange={(e) => setMovForm({ ...movForm, motivo: e.target.value })}
                    placeholder="Ej: Compra mensual, Uso en lote..."
                  />
                </div>
                {movForm.tipo === 'entrada' && (
                  <div className="space-y-2">
                    <Label>Costo Total</Label>
                    <Input
                      type="number"
                      value={movForm.costo || ''}
                      onChange={(e) => setMovForm({ ...movForm, costo: parseFloat(e.target.value) || 0 })}
                      placeholder="Costo de la compra"
                    />
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => { setMovimientoDialogOpen(false); resetMovForm(); }}>Cancelar</Button>
                <Button onClick={handleSaveMovimiento}>Registrar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Insumo
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{editingInsumo ? 'Editar Insumo' : 'Nuevo Insumo'}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Nombre *</Label>
                  <Input
                    value={form.nombre}
                    onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                    placeholder="Nombre del insumo"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Categoría</Label>
                    <Select value={form.categoria} onValueChange={(v: Insumo['categoria']) => setForm({ ...form, categoria: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="nutrientes">Nutrientes</SelectItem>
                        <SelectItem value="semillas">Semillas</SelectItem>
                        <SelectItem value="sustratos">Sustratos</SelectItem>
                        <SelectItem value="materiales">Materiales</SelectItem>
                        <SelectItem value="equipos">Equipos</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Unidad de Medida</Label>
                    <Input
                      value={form.unidadMedida}
                      onChange={(e) => setForm({ ...form, unidadMedida: e.target.value })}
                      placeholder="Ej: litros, kg, unidades"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Stock Actual</Label>
                    <Input
                      type="number"
                      value={form.stockActual || ''}
                      onChange={(e) => setForm({ ...form, stockActual: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Stock Mínimo</Label>
                    <Input
                      type="number"
                      value={form.stockMinimo || ''}
                      onChange={(e) => setForm({ ...form, stockMinimo: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Costo por Unidad</Label>
                    <Input
                      type="number"
                      value={form.costoPorUnidad || ''}
                      onChange={(e) => setForm({ ...form, costoPorUnidad: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Proveedor</Label>
                    <Input
                      value={form.proveedor}
                      onChange={(e) => setForm({ ...form, proveedor: e.target.value })}
                      placeholder="Nombre del proveedor"
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>Cancelar</Button>
                <Button onClick={handleSave}>Guardar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockCount > 0 && (
        <div className="flex items-center gap-3 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          <span className="text-destructive font-medium">
            {lowStockCount} {lowStockCount === 1 ? 'insumo tiene' : 'insumos tienen'} stock bajo el mínimo
          </span>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre o proveedor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterCategoria} onValueChange={setFilterCategoria}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Categoría" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las categorías</SelectItem>
            <SelectItem value="nutrientes">Nutrientes</SelectItem>
            <SelectItem value="semillas">Semillas</SelectItem>
            <SelectItem value="sustratos">Sustratos</SelectItem>
            <SelectItem value="materiales">Materiales</SelectItem>
            <SelectItem value="equipos">Equipos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="inventario" className="space-y-4">
        <TabsList>
          <TabsTrigger value="inventario">Insumos</TabsTrigger>
          <TabsTrigger value="productos">
            <ShoppingBag className="h-4 w-4 mr-1" />
            Productos Tienda
          </TabsTrigger>
          <TabsTrigger value="movimientos">Movimientos</TabsTrigger>
        </TabsList>

        <TabsContent value="inventario">
          {filteredInsumos.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-xl border border-border">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No hay insumos registrados.</p>
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-accent/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Nombre</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Categoría</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Stock</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Mínimo</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Costo/U</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Proveedor</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredInsumos.map(insumo => {
                      const isLowStock = insumo.stockActual < insumo.stockMinimo;
                      return (
                        <tr key={insumo.id} className={cn(
                          'hover:bg-accent/30 transition-colors',
                          isLowStock && 'bg-destructive/5'
                        )}>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {isLowStock && <AlertTriangle className="h-4 w-4 text-destructive" />}
                              <span className="font-medium text-card-foreground">{insumo.nombre}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant="outline" className={cn('text-xs', categoriaColors[insumo.categoria])}>
                              {categoriaLabels[insumo.categoria]}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <span className={cn(
                              'font-medium',
                              isLowStock ? 'text-destructive' : 'text-card-foreground'
                            )}>
                              {insumo.stockActual} {insumo.unidadMedida}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">
                            {insumo.stockMinimo} {insumo.unidadMedida}
                          </td>
                          <td className="px-4 py-3 text-sm text-card-foreground">
                            ${insumo.costoPorUnidad.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">
                            {insumo.proveedor || '-'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(insumo)}>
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
                                  <AlertDialogTitle>¿Eliminar insumo?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Esta acción no se puede deshacer.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(insumo.id)}>Eliminar</AlertDialogAction>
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
          )}
        </TabsContent>

        <TabsContent value="movimientos">
          {movimientos.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-xl border border-border">
              <ArrowUpCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No hay movimientos registrados.</p>
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-accent/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Fecha</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Tipo</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Insumo</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Cantidad</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Motivo</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Costo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {movimientos.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()).map(mov => {
                      const insumo = insumos.find(i => i.id === mov.insumoId);
                      return (
                        <tr key={mov.id} className="hover:bg-accent/30 transition-colors">
                          <td className="px-4 py-3 text-sm text-muted-foreground">
                            {format(new Date(mov.fecha), 'dd/MM/yyyy HH:mm', { locale: es })}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {mov.tipo === 'entrada' ? (
                                <ArrowUpCircle className="h-4 w-4 text-emerald-600" />
                              ) : (
                                <ArrowDownCircle className="h-4 w-4 text-destructive" />
                              )}
                              <span className={cn(
                                'text-sm font-medium',
                                mov.tipo === 'entrada' ? 'text-emerald-600' : 'text-destructive'
                              )}>
                                {mov.tipo === 'entrada' ? 'Entrada' : 'Salida'}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-medium text-card-foreground">
                            {insumo?.nombre || 'N/A'}
                          </td>
                          <td className="px-4 py-3 text-sm text-card-foreground">
                            {mov.cantidad} {insumo?.unidadMedida}
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">
                            {mov.motivo || '-'}
                          </td>
                          <td className="px-4 py-3 text-sm text-card-foreground">
                            {mov.costo ? `$${mov.costo.toLocaleString()}` : '-'}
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

        <TabsContent value="productos">
          <ProductosExternos />
        </TabsContent>
      </Tabs>
    </div>
  );
}
