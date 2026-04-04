import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Plus, Edit, Trash2, Search, ShoppingCart, Eye, Check, Truck, FileText, Download, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Venta, ProductoVenta } from '@/lib/storage';
import { useVentas, useClientes, useVariedades, useConfig } from '@/hooks/useStorage';
import { useToast } from '@/hooks/use-toast';
import { generateInvoicePdf } from '@/lib/invoicePdf';
import { shareViaWhatsApp } from '@/lib/whatsapp';
const estadoColors = {
  pendiente: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  pagado: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  entregado: 'bg-primary/10 text-primary border-primary/20',
};

const metodoPagoLabels = {
  efectivo: 'Efectivo',
  transferencia: 'Transferencia',
  debito: 'Débito',
  credito: 'Crédito',
  cuenta_corriente: 'Cuenta Corriente',
};

export function VentasPage() {
  const { ventas, addVenta, updateVenta, deleteVenta } = useVentas();
  const { clientes } = useClientes();
  const { variedades } = useVariedades();
  const { config } = useConfig();
  const { toast } = useToast();
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedVenta, setSelectedVenta] = useState<Venta | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState<string>('all');

  const [form, setForm] = useState({
    clienteId: '',
    fecha: format(new Date(), 'yyyy-MM-dd'),
    productos: [] as ProductoVenta[],
    descuento: 0,
    metodoPago: 'efectivo' as Venta['metodoPago'],
    estado: 'pendiente' as Venta['estado'],
    notas: '',
  });

  const [productoTemp, setProductoTemp] = useState({
    variedadId: '',
    cantidad: 0,
    precioUnitario: 0,
  });

  const resetForm = () => {
    setForm({
      clienteId: '',
      fecha: format(new Date(), 'yyyy-MM-dd'),
      productos: [],
      descuento: 0,
      metodoPago: 'efectivo',
      estado: 'pendiente',
      notas: '',
    });
    setProductoTemp({ variedadId: '', cantidad: 0, precioUnitario: 0 });
  };

  const handleAddProducto = () => {
    if (!productoTemp.variedadId || productoTemp.cantidad <= 0) {
      toast({ title: 'Error', description: 'Selecciona un producto y cantidad válida', variant: 'destructive' });
      return;
    }
    
    const subtotal = productoTemp.cantidad * productoTemp.precioUnitario;
    setForm({
      ...form,
      productos: [...form.productos, { ...productoTemp, subtotal }],
    });
    setProductoTemp({ variedadId: '', cantidad: 0, precioUnitario: 0 });
  };

  const handleRemoveProducto = (index: number) => {
    setForm({
      ...form,
      productos: form.productos.filter((_, i) => i !== index),
    });
  };

  const calcularTotal = () => {
    const subtotal = form.productos.reduce((sum, p) => sum + p.subtotal, 0);
    const descuentoMonto = subtotal * (form.descuento / 100);
    return subtotal - descuentoMonto;
  };

  const handleSave = () => {
    if (!form.clienteId || form.productos.length === 0) {
      toast({ title: 'Error', description: 'Selecciona un cliente y agrega productos', variant: 'destructive' });
      return;
    }

    const ventaData = {
      ...form,
      fecha: new Date(form.fecha).toISOString(),
      total: calcularTotal(),
    };

    addVenta(ventaData);
    toast({ title: 'Venta registrada', description: `Venta por $${calcularTotal().toLocaleString()} registrada` });
    
    setDialogOpen(false);
    resetForm();
  };

  const handleChangeEstado = (ventaId: string, nuevoEstado: Venta['estado']) => {
    updateVenta(ventaId, { estado: nuevoEstado });
    toast({ title: 'Estado actualizado', description: `La venta ahora está ${nuevoEstado}` });
  };

  const handleDelete = (id: string) => {
    deleteVenta(id);
    toast({ title: 'Venta eliminada', description: 'La venta ha sido eliminada' });
  };

  const handleGeneratePdf = async (venta: Venta) => {
    const cliente = clientes.find(c => c.id === venta.clienteId);
    if (!cliente) {
      toast({ title: 'Error', description: 'No se encontró el cliente', variant: 'destructive' });
      return;
    }
    
    const config = getConfig();
    
    try {
      await generateInvoicePdf({
        venta,
        cliente,
        variedades,
        config,
      });
      toast({ title: 'Factura generada', description: 'El PDF se ha descargado correctamente' });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({ title: 'Error', description: 'No se pudo generar la factura', variant: 'destructive' });
    }
  };

  const handleShareWhatsApp = (venta: Venta) => {
    const cliente = clientes.find(c => c.id === venta.clienteId);
    if (!cliente) {
      toast({ title: 'Error', description: 'No se encontró el cliente', variant: 'destructive' });
      return;
    }
    
    const config = getConfig();
    
    shareViaWhatsApp({
      venta,
      cliente,
      variedades,
      config,
    });
    
    toast({ title: 'WhatsApp abierto', description: 'Se abrió WhatsApp con el comprobante' });
  };

  const filteredVentas = useMemo(() => {
    return ventas
      .filter(v => {
        const cliente = clientes.find(c => c.id === v.clienteId);
        const matchSearch = cliente?.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
          v.id.toLowerCase().includes(searchTerm.toLowerCase());
        const matchEstado = filterEstado === 'all' || v.estado === filterEstado;
        return matchSearch && matchEstado;
      })
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  }, [ventas, clientes, searchTerm, filterEstado]);

  const handleSelectVariedad = (variedadId: string) => {
    const variedad = variedades.find(v => v.id === variedadId);
    setProductoTemp({
      ...productoTemp,
      variedadId,
      precioUnitario: variedad?.precioVenta || 0,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Ventas</h1>
          <p className="text-muted-foreground">Gestiona tus ventas y facturación</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nueva Venta
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Nueva Venta</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Cliente *</Label>
                  <Select value={form.clienteId} onValueChange={(v) => setForm({ ...form, clienteId: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar cliente" />
                    </SelectTrigger>
                    <SelectContent>
                      {clientes.filter(c => c.estado === 'activo').map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Fecha</Label>
                  <Input
                    type="date"
                    value={form.fecha}
                    onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                  />
                </div>
              </div>

              {/* Agregar productos */}
              <div className="space-y-3 p-4 bg-accent/30 rounded-lg">
                <Label className="text-sm font-medium">Agregar Productos</Label>
                <div className="grid grid-cols-4 gap-3">
                  <Select value={productoTemp.variedadId} onValueChange={handleSelectVariedad}>
                    <SelectTrigger>
                      <SelectValue placeholder="Producto" />
                    </SelectTrigger>
                    <SelectContent>
                      {variedades.map(v => (
                        <SelectItem key={v.id} value={v.id}>{v.nombre}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    placeholder="Cantidad"
                    value={productoTemp.cantidad || ''}
                    onChange={(e) => setProductoTemp({ ...productoTemp, cantidad: parseFloat(e.target.value) || 0 })}
                  />
                  <Input
                    type="number"
                    placeholder="Precio"
                    value={productoTemp.precioUnitario || ''}
                    onChange={(e) => setProductoTemp({ ...productoTemp, precioUnitario: parseFloat(e.target.value) || 0 })}
                  />
                  <Button type="button" onClick={handleAddProducto}>Agregar</Button>
                </div>
              </div>

              {/* Lista de productos */}
              {form.productos.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Productos en la venta</Label>
                  <div className="border border-border rounded-lg divide-y divide-border">
                    {form.productos.map((p, i) => {
                      const variedad = variedades.find(v => v.id === p.variedadId);
                      return (
                        <div key={i} className="flex items-center justify-between p-3">
                          <div>
                            <p className="font-medium text-card-foreground">{variedad?.nombre}</p>
                            <p className="text-sm text-muted-foreground">
                              {p.cantidad} x ${p.precioUnitario.toLocaleString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-medium text-card-foreground">${p.subtotal.toLocaleString()}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive"
                              onClick={() => handleRemoveProducto(i)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Descuento (%)</Label>
                  <Input
                    type="number"
                    value={form.descuento || ''}
                    onChange={(e) => setForm({ ...form, descuento: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Método de Pago</Label>
                  <Select value={form.metodoPago} onValueChange={(v: Venta['metodoPago']) => setForm({ ...form, metodoPago: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="efectivo">Efectivo</SelectItem>
                      <SelectItem value="transferencia">Transferencia</SelectItem>
                      <SelectItem value="debito">Débito</SelectItem>
                      <SelectItem value="credito">Crédito</SelectItem>
                      <SelectItem value="cuenta_corriente">Cuenta Corriente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Notas</Label>
                <Textarea
                  value={form.notas}
                  onChange={(e) => setForm({ ...form, notas: e.target.value })}
                  placeholder="Notas de entrega o instrucciones..."
                />
              </div>

              {/* Total */}
              <div className="flex justify-between items-center p-4 bg-primary/10 rounded-lg">
                <span className="font-semibold text-card-foreground">Total</span>
                <span className="text-2xl font-bold text-primary">${calcularTotal().toLocaleString()}</span>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>Cancelar</Button>
              <Button onClick={handleSave}>Registrar Venta</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterEstado} onValueChange={setFilterEstado}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            <SelectItem value="pendiente">Pendiente</SelectItem>
            <SelectItem value="pagado">Pagado</SelectItem>
            <SelectItem value="entregado">Entregado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Ventas List */}
      {filteredVentas.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-xl border border-border">
          <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No hay ventas registradas.</p>
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-accent/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Fecha</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Cliente</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Productos</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Total</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Estado</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Pago</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredVentas.map(venta => {
                  const cliente = clientes.find(c => c.id === venta.clienteId);
                  return (
                    <tr key={venta.id} className="hover:bg-accent/30 transition-colors">
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {format(new Date(venta.fecha), 'dd/MM/yyyy', { locale: es })}
                      </td>
                      <td className="px-4 py-3 font-medium text-card-foreground">{cliente?.nombre || 'N/A'}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{venta.productos.length} items</td>
                      <td className="px-4 py-3 font-medium text-card-foreground">${venta.total.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={cn('text-xs', estadoColors[venta.estado])}>
                          {venta.estado.charAt(0).toUpperCase() + venta.estado.slice(1)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {metodoPagoLabels[venta.metodoPago]}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => { setSelectedVenta(venta); setViewDialogOpen(true); }}
                            title="Ver detalle"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-primary"
                            onClick={() => handleGeneratePdf(venta)}
                            title="Generar factura PDF"
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-emerald-500"
                            onClick={() => handleShareWhatsApp(venta)}
                            title="Compartir por WhatsApp"
                          >
                            <MessageCircle className="h-4 w-4" />
                          </Button>
                          {venta.estado !== 'pagado' && venta.estado !== 'entregado' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-emerald-600"
                              onClick={() => handleChangeEstado(venta.id, 'pagado')}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                          )}
                          {venta.estado === 'pagado' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-primary"
                              onClick={() => handleChangeEstado(venta.id, 'entregado')}
                            >
                              <Truck className="h-4 w-4" />
                            </Button>
                          )}
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>¿Eliminar venta?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Esta acción no se puede deshacer.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(venta.id)}>Eliminar</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Detalle de Venta</DialogTitle>
          </DialogHeader>
          {selectedVenta && (
            <div className="space-y-4 py-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fecha</span>
                <span className="font-medium text-card-foreground">
                  {format(new Date(selectedVenta.fecha), 'dd/MM/yyyy', { locale: es })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cliente</span>
                <span className="font-medium text-card-foreground">
                  {clientes.find(c => c.id === selectedVenta.clienteId)?.nombre}
                </span>
              </div>
              <div className="border-t border-border pt-4">
                <p className="text-sm font-medium text-card-foreground mb-2">Productos</p>
                <div className="space-y-2">
                  {selectedVenta.productos.map((p, i) => {
                    const variedad = variedades.find(v => v.id === p.variedadId);
                    return (
                      <div key={i} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{variedad?.nombre} x {p.cantidad}</span>
                        <span className="text-card-foreground">${p.subtotal.toLocaleString()}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              {selectedVenta.descuento > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Descuento ({selectedVenta.descuento}%)</span>
                  <span className="text-destructive">
                    -${(selectedVenta.productos.reduce((sum, p) => sum + p.subtotal, 0) * selectedVenta.descuento / 100).toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-4 border-t border-border">
                <span className="font-semibold text-card-foreground">Total</span>
                <span className="text-xl font-bold text-primary">${selectedVenta.total.toLocaleString()}</span>
              </div>
              
              {/* Action Buttons */}
              <div className="pt-4 border-t border-border space-y-2">
                <Button 
                  className="w-full" 
                  onClick={() => handleGeneratePdf(selectedVenta)}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Descargar Factura PDF
                </Button>
                <Button 
                  variant="outline"
                  className="w-full text-emerald-600 border-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20" 
                  onClick={() => handleShareWhatsApp(selectedVenta)}
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Compartir por WhatsApp
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
