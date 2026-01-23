import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Plus, Edit, Trash2, Search, Receipt, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { Gasto } from '@/lib/storage';
import { useGastos } from '@/hooks/useStorage';
import { useToast } from '@/hooks/use-toast';

const categoriaLabels = {
  insumos: 'Insumos',
  servicios: 'Servicios',
  mantenimiento: 'Mantenimiento',
  transporte: 'Transporte',
  salarios: 'Salarios',
  marketing: 'Marketing',
  otros: 'Otros',
};

const categoriaColors = {
  insumos: 'bg-emerald-500/10 text-emerald-600',
  servicios: 'bg-primary/10 text-primary',
  mantenimiento: 'bg-amber-500/10 text-amber-600',
  transporte: 'bg-purple-500/10 text-purple-600',
  salarios: 'bg-orange-500/10 text-orange-600',
  marketing: 'bg-pink-500/10 text-pink-600',
  otros: 'bg-muted text-muted-foreground',
};

export function GastosPage() {
  const { gastos, addGasto, updateGasto, deleteGasto } = useGastos();
  const { toast } = useToast();
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingGasto, setEditingGasto] = useState<Gasto | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategoria, setFilterCategoria] = useState<string>('all');

  const [form, setForm] = useState({
    fecha: format(new Date(), 'yyyy-MM-dd'),
    categoria: 'insumos' as Gasto['categoria'],
    descripcion: '',
    monto: 0,
    proveedor: '',
    metodoPago: 'efectivo',
    comprobante: '',
    recurrente: false,
  });

  const resetForm = () => {
    setForm({
      fecha: format(new Date(), 'yyyy-MM-dd'),
      categoria: 'insumos',
      descripcion: '',
      monto: 0,
      proveedor: '',
      metodoPago: 'efectivo',
      comprobante: '',
      recurrente: false,
    });
    setEditingGasto(null);
  };

  const handleSave = () => {
    if (!form.descripcion || form.monto <= 0) {
      toast({ title: 'Error', description: 'Completa los campos requeridos', variant: 'destructive' });
      return;
    }

    const gastoData = {
      ...form,
      fecha: new Date(form.fecha).toISOString(),
    };

    if (editingGasto) {
      updateGasto(editingGasto.id, gastoData);
      toast({ title: 'Gasto actualizado', description: 'El gasto ha sido actualizado' });
    } else {
      addGasto(gastoData);
      toast({ title: 'Gasto registrado', description: `Gasto de $${form.monto.toLocaleString()} registrado` });
    }
    
    setDialogOpen(false);
    resetForm();
  };

  const handleEdit = (gasto: Gasto) => {
    setEditingGasto(gasto);
    setForm({
      fecha: format(new Date(gasto.fecha), 'yyyy-MM-dd'),
      categoria: gasto.categoria,
      descripcion: gasto.descripcion,
      monto: gasto.monto,
      proveedor: gasto.proveedor || '',
      metodoPago: gasto.metodoPago,
      comprobante: gasto.comprobante || '',
      recurrente: gasto.recurrente,
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteGasto(id);
    toast({ title: 'Gasto eliminado', description: 'El gasto ha sido eliminado' });
  };

  const filteredGastos = useMemo(() => {
    return gastos
      .filter(g => {
        const matchSearch = g.descripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
          g.proveedor?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchCategoria = filterCategoria === 'all' || g.categoria === filterCategoria;
        return matchSearch && matchCategoria;
      })
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  }, [gastos, searchTerm, filterCategoria]);

  const totalGastos = filteredGastos.reduce((sum, g) => sum + g.monto, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gastos</h1>
          <p className="text-muted-foreground">Registra y controla tus egresos</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Gasto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingGasto ? 'Editar Gasto' : 'Nuevo Gasto'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Fecha *</Label>
                  <Input
                    type="date"
                    value={form.fecha}
                    onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Categoría</Label>
                  <Select value={form.categoria} onValueChange={(v: Gasto['categoria']) => setForm({ ...form, categoria: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="insumos">Insumos</SelectItem>
                      <SelectItem value="servicios">Servicios</SelectItem>
                      <SelectItem value="mantenimiento">Mantenimiento</SelectItem>
                      <SelectItem value="transporte">Transporte</SelectItem>
                      <SelectItem value="salarios">Salarios</SelectItem>
                      <SelectItem value="marketing">Marketing</SelectItem>
                      <SelectItem value="otros">Otros</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Descripción *</Label>
                <Textarea
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  placeholder="Describe el gasto..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Monto *</Label>
                  <Input
                    type="number"
                    value={form.monto || ''}
                    onChange={(e) => setForm({ ...form, monto: parseFloat(e.target.value) || 0 })}
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Método de Pago</Label>
                  <Select value={form.metodoPago} onValueChange={(v) => setForm({ ...form, metodoPago: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="efectivo">Efectivo</SelectItem>
                      <SelectItem value="transferencia">Transferencia</SelectItem>
                      <SelectItem value="debito">Débito</SelectItem>
                      <SelectItem value="credito">Crédito</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Proveedor</Label>
                <Input
                  value={form.proveedor}
                  onChange={(e) => setForm({ ...form, proveedor: e.target.value })}
                  placeholder="Nombre del proveedor"
                />
              </div>
              <div className="space-y-2">
                <Label>N° Comprobante</Label>
                <Input
                  value={form.comprobante}
                  onChange={(e) => setForm({ ...form, comprobante: e.target.value })}
                  placeholder="Número de factura o recibo"
                />
              </div>
              <div className="flex items-center justify-between p-3 bg-accent/30 rounded-lg">
                <div className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 text-muted-foreground" />
                  <Label className="cursor-pointer">Gasto recurrente</Label>
                </div>
                <Switch
                  checked={form.recurrente}
                  onCheckedChange={(checked) => setForm({ ...form, recurrente: checked })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>Cancelar</Button>
              <Button onClick={handleSave}>Guardar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por descripción o proveedor..."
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
            <SelectItem value="insumos">Insumos</SelectItem>
            <SelectItem value="servicios">Servicios</SelectItem>
            <SelectItem value="mantenimiento">Mantenimiento</SelectItem>
            <SelectItem value="transporte">Transporte</SelectItem>
            <SelectItem value="salarios">Salarios</SelectItem>
            <SelectItem value="marketing">Marketing</SelectItem>
            <SelectItem value="otros">Otros</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Total */}
      <div className="flex items-center justify-between p-4 bg-card rounded-xl border border-border">
        <span className="text-muted-foreground">Total de gastos filtrados</span>
        <span className="text-2xl font-bold text-card-foreground">${totalGastos.toLocaleString()}</span>
      </div>

      {/* Gastos List */}
      {filteredGastos.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-xl border border-border">
          <Receipt className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No hay gastos registrados.</p>
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-accent/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Fecha</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Categoría</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Descripción</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Proveedor</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Monto</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredGastos.map(gasto => (
                  <tr key={gasto.id} className="hover:bg-accent/30 transition-colors">
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {format(new Date(gasto.fecha), 'dd/MM/yyyy', { locale: es })}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={cn('text-xs', categoriaColors[gasto.categoria])}>
                        {categoriaLabels[gasto.categoria]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-card-foreground">{gasto.descripcion}</span>
                        {gasto.recurrente && (
                          <RefreshCw className="h-3 w-3 text-muted-foreground" />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{gasto.proveedor || '-'}</td>
                    <td className="px-4 py-3 font-medium text-destructive">${gasto.monto.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(gasto)}>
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
                            <AlertDialogTitle>¿Eliminar gasto?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta acción no se puede deshacer.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(gasto.id)}>Eliminar</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
