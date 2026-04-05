import { useState, useEffect, useCallback } from 'react';
import { Package, Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const API_BASE = 'https://neuqu-n-fresh-greens.onrender.com';

interface StockData {
  stock_kg: number;
  precio_minorista_kg: number;
  precio_mayorista_kg: number;
}

export function StockPreciosCard() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stockKg, setStockKg] = useState('');
  const [precioMinorista, setPrecioMinorista] = useState('');
  const [precioMayorista, setPrecioMayorista] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/stock`, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error('Error al cargar stock');
      const data: StockData = await res.json();
      setStockKg(String(data.stock_kg ?? ''));
      setPrecioMinorista(String(data.precio_minorista_kg ?? ''));
      setPrecioMayorista(String(data.precio_mayorista_kg ?? ''));
    } catch {
      toast({ title: 'Error', description: 'No se pudieron cargar los datos de stock/precios', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const [stockRes, precioRes] = await Promise.all([
        fetch(`${API_BASE}/stock`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nuevo_stock_kg: Number(stockKg) }),
          signal: AbortSignal.timeout(15000),
        }),
        fetch(`${API_BASE}/precio`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            precio_minorista_kg: Number(precioMinorista),
            precio_mayorista_kg: Number(precioMayorista),
          }),
          signal: AbortSignal.timeout(15000),
        }),
      ]);

      if (!stockRes.ok || !precioRes.ok) throw new Error('Error al guardar');
      toast({ title: 'Guardado', description: 'Stock y precios actualizados en la API externa' });
    } catch {
      toast({ title: 'Error', description: 'No se pudieron guardar los cambios', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              Stock y Precios (API Externa)
            </CardTitle>
            <CardDescription>Gestiona el stock y precios sincronizados con Neuquén Fresh Greens</CardDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={fetchData} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-sm text-muted-foreground">Cargando datos...</span>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <Label>Stock actual (kg)</Label>
              <Input
                type="number"
                value={stockKg}
                onChange={(e) => setStockKg(e.target.value)}
                placeholder="1000"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Precio minorista ($/kg)</Label>
                <Input
                  type="number"
                  value={precioMinorista}
                  onChange={(e) => setPrecioMinorista(e.target.value)}
                  placeholder="450"
                />
              </div>
              <div className="space-y-2">
                <Label>Precio mayorista ($/kg)</Label>
                <Input
                  type="number"
                  value={precioMayorista}
                  onChange={(e) => setPrecioMayorista(e.target.value)}
                  placeholder="320"
                />
              </div>
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full">
              {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Guardando...</> : 'Guardar Stock y Precios'}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
