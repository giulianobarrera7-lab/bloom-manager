import { useMemo } from 'react';
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { es } from 'date-fns/locale';
import { DollarSign, TrendingUp, TrendingDown, Users, Leaf, AlertTriangle, RefreshCw, Cloud } from 'lucide-react';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { AlertCard } from '@/components/dashboard/AlertCard';
import { TaskList } from '@/components/dashboard/TaskList';
import { RevenueChart } from '@/components/dashboard/RevenueChart';
import { SalesTrendChart } from '@/components/dashboard/SalesTrendChart';
import { useVentas, useGastos, useClientes, useLotes, useInsumos, useTareas, useVariedades } from '@/hooks/useStorage';
import { useExternalSync } from '@/hooks/useExternalSync';

export function DashboardPage() {
  const { ventas } = useVentas();
  const { gastos } = useGastos();
  const { clientes } = useClientes();
  const { lotes } = useLotes();
  const { insumos } = useInsumos();
  const { tareas, updateTarea } = useTareas();
  const { variedades } = useVariedades();
  const { lastSync, isSyncing, syncError, syncNow } = useExternalSync();

  const stats = useMemo(() => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    // Current month calculations
    const monthlyIncome = ventas
      .filter(v => isWithinInterval(new Date(v.fecha), { start: monthStart, end: monthEnd }))
      .reduce((sum, v) => sum + v.total, 0);

    const monthlyExpenses = gastos
      .filter(g => isWithinInterval(new Date(g.fecha), { start: monthStart, end: monthEnd }))
      .reduce((sum, g) => sum + g.monto, 0);

    const activeClients = clientes.filter(c => c.estado === 'activo').length;
    const activeLotes = lotes.filter(l => ['germinacion', 'crecimiento', 'listo'].includes(l.estado)).length;

    return {
      monthlyIncome,
      monthlyExpenses,
      netProfit: monthlyIncome - monthlyExpenses,
      activeClients,
      activeLotes,
    };
  }, [ventas, gastos, clientes, lotes]);

  const alerts = useMemo(() => {
    const alertsList: Array<{
      id: string;
      type: 'stock' | 'cosecha' | 'tarea' | 'general';
      message: string;
      priority: 'alta' | 'media' | 'baja';
    }> = [];

    // Low stock alerts
    insumos
      .filter(i => i.stockActual < i.stockMinimo)
      .forEach(i => {
        alertsList.push({
          id: `stock-${i.id}`,
          type: 'stock',
          message: `Stock bajo de ${i.nombre}: ${i.stockActual} ${i.unidadMedida} (mín: ${i.stockMinimo})`,
          priority: i.stockActual === 0 ? 'alta' : 'media',
        });
      });

    // Upcoming harvests (3 days)
    const now = new Date();
    const threeDaysLater = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    lotes
      .filter(l => l.estado === 'listo' || (l.estado === 'crecimiento' && new Date(l.fechaEstimadaCosecha) <= threeDaysLater))
      .forEach(l => {
        const variedad = variedades.find(v => v.id === l.variedadId);
        alertsList.push({
          id: `cosecha-${l.id}`,
          type: 'cosecha',
          message: `${variedad?.nombre || 'Lote'} en ${l.ubicacion} listo para cosecha`,
          priority: 'alta',
        });
      });

    // Overdue tasks
    tareas
      .filter(t => t.estado !== 'completada' && new Date(t.fechaLimite) < now)
      .forEach(t => {
        alertsList.push({
          id: `tarea-${t.id}`,
          type: 'tarea',
          message: `Tarea vencida: ${t.descripcion}`,
          priority: 'alta',
        });
      });

    return alertsList.slice(0, 5);
  }, [insumos, lotes, tareas, variedades]);

  const chartData = useMemo(() => {
    const months: Array<{ month: string; ingresos: number; egresos: number; ventas: number }> = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = subMonths(now, i);
      const monthStart = startOfMonth(date);
      const monthEnd = endOfMonth(date);
      const monthName = format(date, 'MMM', { locale: es });

      const monthIncome = ventas
        .filter(v => isWithinInterval(new Date(v.fecha), { start: monthStart, end: monthEnd }))
        .reduce((sum, v) => sum + v.total, 0);

      const monthExpenses = gastos
        .filter(g => isWithinInterval(new Date(g.fecha), { start: monthStart, end: monthEnd }))
        .reduce((sum, g) => sum + g.monto, 0);

      months.push({
        month: monthName.charAt(0).toUpperCase() + monthName.slice(1),
        ingresos: monthIncome,
        egresos: monthExpenses,
        ventas: monthIncome,
      });
    }

    return months;
  }, [ventas, gastos]);

  const handleToggleTask = (id: string) => {
    const task = tareas.find(t => t.id === id);
    if (task) {
      updateTarea(id, { estado: task.estado === 'completada' ? 'pendiente' : 'completada' });
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(value);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Resumen general de tu negocio hidropónico</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Cloud className="h-4 w-4" />
          <span>
            {lastSync
              ? `Última sync: ${lastSync.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}`
              : 'Sincronizando...'}
          </span>
          {syncError && (
            <span className="text-destructive text-xs" title={syncError}>⚠</span>
          )}
          <button
            onClick={syncNow}
            disabled={isSyncing}
            className="p-1 rounded hover:bg-accent transition-colors disabled:opacity-50"
            title="Sincronizar ahora"
          >
            <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatsCard
          title="Ingresos del Mes"
          value={formatCurrency(stats.monthlyIncome)}
          icon={DollarSign}
          variant="success"
        />
        <StatsCard
          title="Egresos del Mes"
          value={formatCurrency(stats.monthlyExpenses)}
          icon={TrendingDown}
          variant="warning"
        />
        <StatsCard
          title="Ganancia Neta"
          value={formatCurrency(stats.netProfit)}
          icon={TrendingUp}
          variant={stats.netProfit >= 0 ? 'success' : 'danger'}
        />
        <StatsCard
          title="Clientes Activos"
          value={stats.activeClients}
          icon={Users}
          variant="default"
        />
        <StatsCard
          title="Lotes en Producción"
          value={stats.activeLotes}
          icon={Leaf}
          variant="default"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart data={chartData} />
        <SalesTrendChart data={chartData} />
      </div>

      {/* Alerts and Tasks Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AlertCard alerts={alerts} />
        <TaskList tasks={tareas} onToggleComplete={handleToggleTask} />
      </div>
    </div>
  );
}
