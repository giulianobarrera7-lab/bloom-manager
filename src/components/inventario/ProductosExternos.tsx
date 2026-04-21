import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit, Trash2, RefreshCw, Package, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

const API_BASE = 'https://neuqu-n-fresh-greens.onrender.com';

interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio_unidad: number;
  precio_caja: number;
  unidades_por_caja: number;
  stock: number;
  imagen_url: string;
  activo: boolean;
}

const emptyForm = {
  nombre: '',
  descripcion: '',
  precio_unidad: 0,
  precio_caja: 0,
  unidades_por_caja: 1,
  stock: 0,
  imagen_url: '',
  activo: true,
};

export function ProductosExternos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiWaking, setApiWaking] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [stockDialogOpen, setStockDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Producto | null>(null);
  const [stockTarget, setStockTarget] = useState<Producto | null>(null);
  const [newStock, setNewStock] = useState(0);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const fetchProductos = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    // Render.com free tier can take up to 50s to wake from sleep
    const TIMEOUT_MS = 55000;
    const wakeTimer = setTimeout(() => setApiWaking(true), 5000);
    try {
      const res = await fetch(`${API_BASE}/productos`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!res.ok) throw new Error(`El servidor respondió con error ${res.status}`);
      const data = await res.json();
      // Handle both [{...}] and {productos: [{...}]} response formats
      const lista: Producto[] = Array.isArray(data) ? data : (data.productos ?? []);
      setProductos(lista);
    } catch (err: any) {
      const msg = err?.name === 'TimeoutError'
        ? 'El servidor tardó demasiado en responder. Probá de nuevo en unos segundos.'
        : (err?.message ?? 'No se pudo conectar con la tienda');
      setFetchError(msg);
      toast.error(msg);
    } finally {
      clearTimeout(wakeTimer);
      setApiWaking(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProductos(); }, [fetchProductos]);

  const resetForm = () => { setForm(emptyForm); setEditing(null); };

  const openEdit = (p: Producto) => {
    setEditing(p);
    setForm({
      nombre: p.nombre,
      descripcion: p.descripcion || '',
      precio_unidad: p.precio_unidad,
      precio_caja: p.precio_caja,
      unidades_por_caja: p.unidades_por_caja,
      stock: p.stock,
      imagen_url: p.imagen_url || '',
      activo: p.activo ?? true,
    });
    setDialogOpen(true);
  };

  const handleImageUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Solo se permiten archivos de imagen');
      return;
    }
    setUploadingImage(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `productos/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('imagenes').upload(path, file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from('imagenes').getPublicUrl(path);
      setForm((prev) => ({ ...prev, imagen_url: data.publicUrl }));
      toast.success('Imagen subida correctamente');
    } catch (e: any) {
      toast.error('Error al subir imagen: ' + (e.message ?? 'Error desconocido'));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async () => {
    if (!form.nombre) { toast.error('El nombre es requerido'); return; }
    setSaving(true);
    try {
      const url = editing ? `${API_BASE}/productos/${editing.id}` : `${API_BASE}/productos`;
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
        signal: AbortSignal.timeout(55000),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`Error ${res.status}${body ? ': ' + body : ''}`);
      }
      toast.success(editing ? 'Producto actualizado' : 'Producto creado');
      setDialogOpen(false);
      resetForm();
      fetchProductos();
    } catch (err: any) {
      const msg = err?.name === 'TimeoutError'
        ? 'El servidor tardó demasiado. El producto puede haberse guardado — actualizá la lista para verificar.'
        : (err?.message ?? 'Error al guardar el producto');
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API_BASE}/productos/${id}`, {
        method: 'DELETE',
        signal: AbortSignal.timeout(55000),
      });
      if (!res.ok) throw new Error(`Error ${res.status}`);
      toast.success('Producto eliminado');
      fetchProductos();
    } catch (err: any) {
      toast.error(err?.message ?? 'Error al eliminar el producto');
    }
  };

  const handleStockUpdate = async () => {
    if (!stockTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/productos/${stockTarget.id}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: newStock }),
        signal: AbortSignal.timeout(55000),
      });
      if (!res.ok) throw new Error(`Error ${res.status}`);
      toast.success('Stock actualizado');
      setStockDialogOpen(false);
      setStockTarget(null);
      fetchProductos();
    } catch (err: any) {
      toast.error(err?.message ?? 'Error al actualizar stock');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12 bg-card rounded-xl border border-border space-y-2">
        <RefreshCw className="h-8 w-8 mx-auto text-muted-foreground animate-spin mb-4" />
        <p className="text-muted-foreground font-medium">
          {apiWaking ? 'Despertando servidor... puede tardar hasta 60 segundos' : 'Cargando productos...'}
        </p>
        {apiWaking && (
          <p className="text-xs text-muted-foreground">El servidor de la tienda estuvo inactivo. Por favor esperá.</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{productos.length} productos en la tienda online</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchProductos}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualizar
          </Button>
          <Button size="sm" onClick={() => { resetForm(); setDialogOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Producto
          </Button>
        </div>
      </div>

      {fetchError && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive space-y-2">
          <p><strong>No se pudo conectar con la tienda:</strong> {fetchError}</p>
          <Button size="sm" variant="outline" onClick={fetchProductos}>
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
            Reintentar
          </Button>
        </div>
      )}

      {!fetchError && productos.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-xl border border-border">
          <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No hay productos en la tienda online.</p>
          <Button className="mt-4" onClick={() => { resetForm(); setDialogOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" />
            Crear Primer Producto
          </Button>
        </div>
      ) : productos.length > 0 ? (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-accent/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Nombre</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Precio Unidad</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Precio Caja</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Stock</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Estado</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {productos.map(p => (
                  <tr key={p.id} className="hover:bg-accent/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.imagen_url && (
                          <img src={p.imagen_url} alt={p.nombre} className="h-10 w-10 rounded-lg object-cover" />
                        )}
                        <div>
                          <span className="font-medium text-card-foreground">{p.nombre}</span>
                          {p.descripcion && <p className="text-xs text-muted-foreground truncate max-w-[200px]">{p.descripcion}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-card-foreground">${p.precio_unidad?.toLocaleString()}</td>
                    <td className="px-4 py-3 text-card-foreground">${p.precio_caja?.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => { setStockTarget(p); setNewStock(p.stock); setStockDialogOpen(true); }}
                        className="font-medium text-primary hover:underline cursor-pointer"
                      >
                        {p.stock}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={p.activo ? 'default' : 'secondary'}>
                        {p.activo ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(p)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Eliminar {p.nombre}?</AlertDialogTitle>
                              <AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(p.id)} className="bg-destructive text-destructive-foreground">Eliminar</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) resetForm(); }}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar Producto' : 'Nuevo Producto'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nombre *</Label>
              <Input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} placeholder="Ej: Lechuga Crespa" />
            </div>
            <div className="space-y-2">
              <Label>Descripción</Label>
              <Textarea value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} placeholder="Descripción del producto" rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Precio Unidad ($)</Label>
                <Input type="number" value={form.precio_unidad || ''} onChange={e => setForm({ ...form, precio_unidad: parseFloat(e.target.value) || 0 })} />
              </div>
              <div className="space-y-2">
                <Label>Precio Caja ($)</Label>
                <Input type="number" value={form.precio_caja || ''} onChange={e => setForm({ ...form, precio_caja: parseFloat(e.target.value) || 0 })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Unidades por Caja</Label>
                <Input type="number" value={form.unidades_por_caja || ''} onChange={e => setForm({ ...form, unidades_por_caja: parseInt(e.target.value) || 1 })} />
              </div>
              <div className="space-y-2">
                <Label>Stock</Label>
                <Input type="number" value={form.stock || ''} onChange={e => setForm({ ...form, stock: parseInt(e.target.value) || 0 })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Imagen del producto</Label>
              {form.imagen_url && (
                <img
                  src={form.imagen_url}
                  alt="preview"
                  className="h-24 w-24 rounded-lg object-cover border border-border"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              )}
              <div className="flex gap-2">
                <Input
                  value={form.imagen_url}
                  onChange={e => setForm({ ...form, imagen_url: e.target.value })}
                  placeholder="https://... o subí un archivo"
                  className="flex-1"
                />
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload(file);
                    }}
                  />
                  <Button type="button" variant="outline" size="icon" disabled={uploadingImage} asChild>
                    <span>
                      <ImageIcon className="h-4 w-4" />
                    </span>
                  </Button>
                </label>
              </div>
              {uploadingImage && <p className="text-xs text-muted-foreground">Subiendo imagen...</p>}
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
              <div>
                <Label htmlFor="activo-switch" className="font-medium">Producto activo</Label>
                <p className="text-xs text-muted-foreground">Los productos inactivos no aparecen en la tienda</p>
              </div>
              <Switch
                id="activo-switch"
                checked={form.activo}
                onCheckedChange={(v) => setForm({ ...form, activo: v })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Stock Dialog */}
      <Dialog open={stockDialogOpen} onOpenChange={(o) => { setStockDialogOpen(o); if (!o) setStockTarget(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Actualizar Stock — {stockTarget?.nombre}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nuevo Stock</Label>
              <Input type="number" value={newStock} onChange={e => setNewStock(parseInt(e.target.value) || 0)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStockDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleStockUpdate} disabled={saving}>{saving ? 'Guardando...' : 'Actualizar'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
