import { useState, useMemo } from 'react';
import { RefreshCw, Wifi, WifiOff, FileText, TrendingUp, Users, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePedidosContabilidad } from '@/hooks/usePedidosContabilidad';

const ESTADO_COLORS: Record<string, string> = {
  pendiente: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  pagado: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  entregado: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  anulado: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

const METODO_LABELS: Record<string, string> = {
  efectivo: 'Efectivo',
  transferencia: 'Transferencia',
  debito: 'Débito',
  credito: 'Crédito',
  cuenta_corriente: 'Cta. Corriente',
};

export function ContabilidadPage() {
  const { pedidos, loading, error, refetch } = usePedidosContabilidad();
  const [search, setSearch] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [realtimeActive] = useState(true);

  const filtered = useMemo(() => {
    return pedidos.filter((p) => {
      const matchSearch =
        !search ||
        p.cliente?.nombre.toLowerCase().includes(search.toLowerCase()) ||
        p.id.toLowerCase().includes(search.toLowerCase()) ||
        (p.cliente?.email ?? '').toLowerCase().includes(search.toLowerCase());
      const matchEstado = filtroEstado === 'todos' || p.estado === filtroEstado;
      return matchSearch && matchEstado;
    });
  }, [pedidos, search, filtroEstado]);

  const totales = useMemo(() => {
    const activos = filtered.filter((p) => p.estado !== 'anulado');
    return {
      ingresos: activos.reduce((s, p) => s + p.total, 0),
      cantidad: activos.length,
      pendientes: activos.filter((p) => p.estado === 'pendiente').reduce((s, p) => s + p.total, 0),
      clientes: new Set(activos.map((p) => p.cliente?.id).filter(Boolean)).size,
    };
  }, [filtered]);

  const formatMoney = (n: number) =>
    new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Contabilidad</h1>
          <p className="text-sm text-muted-foreground">Pedidos y clientes desde Supabase · Service Role</p>
        </div>
        <div className="flex items-center gap-2">
          {realtimeActive ? (
            <span className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400 font-medium">
              <Wifi className="h-3.5 w-3.5 animate-pulse" />
              Tiempo real activo
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <WifiOff className="h-3.5 w-3.5" />
              Sin tiempo real
            </span>
          )}
          <Button variant="outline" size="sm" onClick={refetch} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="h-4 w-4 text-green-500" />
            <span className="text-xs text-muted-foreground font-medium">Ingresos</span>
          </div>
          <p className="text-xl font-bold text-foreground">{formatMoney(totales.ingresos)}</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-2 mb-1">
            <ShoppingBag className="h-4 w-4 text-blue-500" />
            <span className="text-xs text-muted-foreground font-medium">Pedidos</span>
          </div>
          <p className="text-xl font-bold text-foreground">{totales.cantidad}</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-2 mb-1">
            <FileText className="h-4 w-4 text-yellow-500" />
            <span className="text-xs text-muted-foreground font-medium">Pendiente cobro</span>
          </div>
          <p className="text-xl font-bold text-foreground">{formatMoney(totales.pendientes)}</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-2 mb-1">
            <Users className="h-4 w-4 text-purple-500" />
            <span className="text-xs text-muted-foreground font-medium">Clientes únicos</span>
          </div>
          <p className="text-xl font-bold text-foreground">{totales.clientes}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Buscar por cliente, email o ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <div className="flex gap-2 flex-wrap">
          {['todos', 'pendiente', 'pagado', 'entregado', 'anulado'].map((e) => (
            <button
              key={e}
              onClick={() => setFiltroEstado(e)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize ${
                filtroEstado === e
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-accent text-accent-foreground hover:bg-accent/80'
              }`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 text-sm text-destructive">
          <strong>Error al conectar con Supabase:</strong> {error}
          <br />
          <span className="text-xs opacity-80">
            Verificá que <code>VITE_SUPABASE_SERVICE_ROLE_KEY</code> esté configurada en el archivo <code>.env</code>
          </span>
        </div>
      )}

      {/* Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw className="h-8 w-8 text-muted-foreground animate-spin" />
            <span className="ml-3 text-muted-foreground">Cargando pedidos desde Supabase...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">
              {pedidos.length === 0 ? 'No hay pedidos registrados aún.' : 'Sin resultados para el filtro actual.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-accent/50 border-b border-border">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Fecha</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Cliente</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tipo</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Items</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Método</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Estado</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-accent/30 transition-colors">
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {formatDate(p.fecha)}
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <span className="font-medium text-card-foreground">
                          {p.cliente?.nombre ?? '—'}
                        </span>
                        {p.cliente?.email && (
                          <p className="text-xs text-muted-foreground">{p.cliente.email}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {p.cliente?.tipo ? (
                        <span className="capitalize text-muted-foreground">{p.cliente.tipo}</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {p.productos.length} {p.productos.length === 1 ? 'ítem' : 'ítems'}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {METODO_LABELS[p.metodo_pago] ?? p.metodo_pago}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                          ESTADO_COLORS[p.estado] ?? 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {p.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-card-foreground whitespace-nowrap">
                      {formatMoney(p.total)}
                      {p.descuento > 0 && (
                        <p className="text-xs text-muted-foreground font-normal">
                          -{p.descuento}% dto.
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-accent/30 border-t border-border">
                <tr>
                  <td colSpan={6} className="px-4 py-3 text-sm font-medium text-muted-foreground">
                    {filtered.length} pedido{filtered.length !== 1 ? 's' : ''}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-foreground">
                    {formatMoney(totales.ingresos)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground text-center">
        Conectado a Supabase con Service Role Key · Se actualiza automáticamente con cambios en tiempo real
      </p>
    </div>
  );
}
