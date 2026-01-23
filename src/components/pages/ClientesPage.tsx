import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Plus, Edit, Trash2, Search, Users, Phone, Mail, MapPin, Store, User, Building, Warehouse } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Cliente } from '@/lib/storage';
import { useClientes, useVentas } from '@/hooks/useStorage';
import { useToast } from '@/hooks/use-toast';

const tipoIcons = {
  particular: User,
  restaurante: Store,
  tienda: Building,
  supermercado: Warehouse,
  mayorista: Warehouse,
};

const tipoLabels = {
  particular: 'Particular',
  restaurante: 'Restaurante',
  tienda: 'Tienda',
  supermercado: 'Supermercado',
  mayorista: 'Mayorista',
};

export function ClientesPage() {
  const { clientes, addCliente, updateCliente, deleteCliente } = useClientes();
  const { ventas } = useVentas();
  const { toast } = useToast();
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipo, setFilterTipo] = useState<string>('all');

  const [form, setForm] = useState({
    tipo: 'particular' as Cliente['tipo'],
    nombre: '',
    telefono: '',
    email: '',
    whatsapp: '',
    direccion: '',
    cuit: '',
    condicionPago: 'efectivo' as Cliente['condicionPago'],
    descuento: 0,
    notas: '',
    estado: 'activo' as Cliente['estado'],
  });

  const resetForm = () => {
    setForm({
      tipo: 'particular',
      nombre: '',
      telefono: '',
      email: '',
      whatsapp: '',
      direccion: '',
      cuit: '',
      condicionPago: 'efectivo',
      descuento: 0,
      notas: '',
      estado: 'activo',
    });
    setEditingCliente(null);
  };

  const handleSave = () => {
    if (!form.nombre) {
      toast({ title: 'Error', description: 'El nombre es requerido', variant: 'destructive' });
      return;
    }

    if (editingCliente) {
      updateCliente(editingCliente.id, form);
      toast({ title: 'Cliente actualizado', description: `${form.nombre} ha sido actualizado` });
    } else {
      addCliente(form);
      toast({ title: 'Cliente creado', description: `${form.nombre} ha sido agregado` });
    }
    
    setDialogOpen(false);
    resetForm();
  };

  const handleEdit = (cliente: Cliente) => {
    setEditingCliente(cliente);
    setForm({
      tipo: cliente.tipo,
      nombre: cliente.nombre,
      telefono: cliente.telefono || '',
      email: cliente.email || '',
      whatsapp: cliente.whatsapp || '',
      direccion: cliente.direccion || '',
      cuit: cliente.cuit || '',
      condicionPago: cliente.condicionPago,
      descuento: cliente.descuento,
      notas: cliente.notas || '',
      estado: cliente.estado,
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteCliente(id);
    toast({ title: 'Cliente eliminado', description: 'El cliente ha sido eliminado' });
  };

  const getClientStats = (clienteId: string) => {
    const clienteVentas = ventas.filter(v => v.clienteId === clienteId);
    const totalCompras = clienteVentas.reduce((sum, v) => sum + v.total, 0);
    const cantidadCompras = clienteVentas.length;
    return { totalCompras, cantidadCompras };
  };

  const filteredClientes = useMemo(() => {
    return clientes
      .filter(c => {
        const matchSearch = c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.telefono?.includes(searchTerm);
        const matchTipo = filterTipo === 'all' || c.tipo === filterTipo;
        return matchSearch && matchTipo;
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [clientes, searchTerm, filterTipo]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Clientes</h1>
          <p className="text-muted-foreground">Gestiona tu base de clientes</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Cliente
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCliente ? 'Editar Cliente' : 'Nuevo Cliente'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Tipo de Cliente</Label>
                <Select value={form.tipo} onValueChange={(v: Cliente['tipo']) => setForm({ ...form, tipo: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="particular">Particular</SelectItem>
                    <SelectItem value="restaurante">Restaurante</SelectItem>
                    <SelectItem value="tienda">Tienda</SelectItem>
                    <SelectItem value="supermercado">Supermercado</SelectItem>
                    <SelectItem value="mayorista">Mayorista</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Nombre / Razón Social *</Label>
                <Input
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  placeholder="Nombre completo o razón social"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Teléfono</Label>
                  <Input
                    value={form.telefono}
                    onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                    placeholder="11-1234-5678"
                  />
                </div>
                <div className="space-y-2">
                  <Label>WhatsApp</Label>
                  <Input
                    value={form.whatsapp}
                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    placeholder="11-1234-5678"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="cliente@email.com"
                />
              </div>
              <div className="space-y-2">
                <Label>Dirección</Label>
                <Input
                  value={form.direccion}
                  onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                  placeholder="Calle, número, ciudad"
                />
              </div>
              <div className="space-y-2">
                <Label>CUIT/DNI</Label>
                <Input
                  value={form.cuit}
                  onChange={(e) => setForm({ ...form, cuit: e.target.value })}
                  placeholder="00-00000000-0"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Condición de Pago</Label>
                  <Select value={form.condicionPago} onValueChange={(v: Cliente['condicionPago']) => setForm({ ...form, condicionPago: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="efectivo">Efectivo</SelectItem>
                      <SelectItem value="transferencia">Transferencia</SelectItem>
                      <SelectItem value="plazo">A plazo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Descuento (%)</Label>
                  <Input
                    type="number"
                    value={form.descuento || ''}
                    onChange={(e) => setForm({ ...form, descuento: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Estado</Label>
                <Select value={form.estado} onValueChange={(v: Cliente['estado']) => setForm({ ...form, estado: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="activo">Activo</SelectItem>
                    <SelectItem value="inactivo">Inactivo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Notas</Label>
                <Textarea
                  value={form.notas}
                  onChange={(e) => setForm({ ...form, notas: e.target.value })}
                  placeholder="Notas adicionales..."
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
            placeholder="Buscar por nombre, email o teléfono..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterTipo} onValueChange={setFilterTipo}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            <SelectItem value="particular">Particular</SelectItem>
            <SelectItem value="restaurante">Restaurante</SelectItem>
            <SelectItem value="tienda">Tienda</SelectItem>
            <SelectItem value="supermercado">Supermercado</SelectItem>
            <SelectItem value="mayorista">Mayorista</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Clientes Grid */}
      {filteredClientes.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-xl border border-border">
          <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No hay clientes registrados.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClientes.map(cliente => {
            const Icon = tipoIcons[cliente.tipo];
            const stats = getClientStats(cliente.id);
            return (
              <div key={cliente.id} className="bg-card rounded-xl border border-border p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-card-foreground">{cliente.nombre}</h3>
                      <Badge variant="outline" className="text-xs mt-1">
                        {tipoLabels[cliente.tipo]}
                      </Badge>
                    </div>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={cn(
                      'text-xs',
                      cliente.estado === 'activo' 
                        ? 'bg-emerald-500/10 text-emerald-600' 
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {cliente.estado}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm">
                  {cliente.telefono && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span>{cliente.telefono}</span>
                    </div>
                  )}
                  {cliente.email && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span className="truncate">{cliente.email}</span>
                    </div>
                  )}
                  {cliente.direccion && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span className="truncate">{cliente.direccion}</span>
                    </div>
                  )}
                </div>

                <div className="flex justify-between pt-3 border-t border-border text-sm">
                  <div>
                    <p className="text-muted-foreground">Compras</p>
                    <p className="font-medium text-card-foreground">{stats.cantidadCompras}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-muted-foreground">Total</p>
                    <p className="font-medium text-card-foreground">${stats.totalCompras.toLocaleString()}</p>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => handleEdit(cliente)}>
                    <Edit className="h-4 w-4 mr-1" />
                    Editar
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" className="text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>¿Eliminar cliente?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Esta acción no se puede deshacer. Se eliminará permanentemente este cliente.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(cliente.id)}>Eliminar</AlertDialogAction>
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
