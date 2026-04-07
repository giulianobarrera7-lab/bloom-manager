import { useMemo } from 'react';
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { es } from 'date-fns/locale';
import { BarChart3, TrendingUp, TrendingDown, DollarSign, Leaf, PieChart, Download, FileText, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, Legend } from 'recharts';
import { Button } from '@/components/ui/button';
import { useVentas, useGastos, useVariedades, useLotes, useClientes } from '@/hooks/useStorage';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const COLORS = ['hsl(198, 93%, 59%)', 'hsl(213, 93%, 67%)', 'hsl(215, 20%, 65%)', 'hsl(215, 16%, 46%)', 'hsl(215, 19%, 34%)', 'hsl(160, 60%, 45%)', 'hsl(30, 80%, 55%)'];

export function ReportesPage() {
  const { ventas } = useVentas();
  const { gastos } = useGastos();
  const { variedades } = useVariedades();
  const { lotes } = useLotes();
  const { clientes } = useClientes();

  const stats = useMemo(() => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    const monthlyIncome = ventas
      .filter(v => isWithinInterval(new Date(v.fecha), { start: monthStart, end: monthEnd }))
      .reduce((sum, v) => sum + v.total, 0);

    const monthlyExpenses = gastos
      .filter(g => isWithinInterval(new Date(g.fecha), { start: monthStart, end: monthEnd }))
      .reduce((sum, g) => sum + g.monto, 0);

    const totalIncome = ventas.reduce((sum, v) => sum + v.total, 0);
    const totalExpenses = gastos.reduce((sum, g) => sum + g.monto, 0);

    return {
      monthlyIncome,
      monthlyExpenses,
      monthlyProfit: monthlyIncome - monthlyExpenses,
      totalIncome,
      totalExpenses,
      totalProfit: totalIncome - totalExpenses,
      profitMargin: totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100).toFixed(1) : 0,
    };
  }, [ventas, gastos]);

  const monthlyData = useMemo(() => {
    const months: Array<{ month: string; ingresos: number; egresos: number }> = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = subMonths(now, i);
      const mStart = startOfMonth(date);
      const mEnd = endOfMonth(date);
      const monthName = format(date, 'MMM', { locale: es });

      const monthIncome = ventas
        .filter(v => isWithinInterval(new Date(v.fecha), { start: mStart, end: mEnd }))
        .reduce((sum, v) => sum + v.total, 0);

      const monthExpenses = gastos
        .filter(g => isWithinInterval(new Date(g.fecha), { start: mStart, end: mEnd }))
        .reduce((sum, g) => sum + g.monto, 0);

      months.push({
        month: monthName.charAt(0).toUpperCase() + monthName.slice(1),
        ingresos: monthIncome,
        egresos: monthExpenses,
      });
    }

    return months;
  }, [ventas, gastos]);

  const expensesByCategory = useMemo(() => {
    const categories: Record<string, number> = {};
    gastos.forEach(g => {
      categories[g.categoria] = (categories[g.categoria] || 0) + g.monto;
    });

    const categoryLabels: Record<string, string> = {
      insumos: 'Insumos', servicios: 'Servicios', mantenimiento: 'Mantenimiento',
      transporte: 'Transporte', salarios: 'Salarios', marketing: 'Marketing', otros: 'Otros',
    };

    return Object.entries(categories)
      .map(([name, value]) => ({ name: categoryLabels[name] || name, value }))
      .sort((a, b) => b.value - a.value);
  }, [gastos]);

  const productProfitability = useMemo(() => {
    return variedades.map(v => {
      const ventasProducto = ventas.flatMap(venta =>
        venta.productos.filter(p => p.variedadId === v.id)
      );
      const totalVendido = ventasProducto.reduce((sum, p) => sum + p.cantidad, 0);
      const ingresos = ventasProducto.reduce((sum, p) => sum + p.subtotal, 0);
      const costos = totalVendido * v.costoProduccion;
      const ganancia = ingresos - costos;
      const margen = ingresos > 0 ? (ganancia / ingresos * 100) : 0;

      return { nombre: v.nombre, totalVendido, ingresos, costos, ganancia, margen };
    }).filter(p => p.totalVendido > 0)
    .sort((a, b) => b.ganancia - a.ganancia);
  }, [variedades, ventas]);

  const topClientes = useMemo(() => {
    const clienteStats = clientes.map(c => {
      const clienteVentas = ventas.filter(v => v.clienteId === c.id);
      const totalCompras = clienteVentas.reduce((sum, v) => sum + v.total, 0);
      const cantidadCompras = clienteVentas.length;
      return { nombre: c.nombre, tipo: c.tipo, totalCompras, cantidadCompras };
    });
    return clienteStats.filter(c => c.cantidadCompras > 0).sort((a, b) => b.totalCompras - a.totalCompras).slice(0, 5);
  }, [clientes, ventas]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(value);
  };

  const handleExportCSV = () => {
    const headers = ['Tipo', 'Fecha', 'Descripción', 'Monto'];
    const rows: string[][] = [];

    ventas.forEach(v => {
      const cliente = clientes.find(c => c.id === v.clienteId);
      rows.push(['Ingreso', format(new Date(v.fecha), 'dd/MM/yyyy'), `Venta a ${cliente?.nombre || 'N/A'}`, v.total.toString()]);
    });

    gastos.forEach(g => {
      rows.push(['Egreso', format(new Date(g.fecha), 'dd/MM/yyyy'), g.descripcion, (-g.monto).toString()]);
    });

    rows.sort((a, b) => {
      const da = a[1].split('/').reverse().join('-');
      const db = b[1].split('/').reverse().join('-');
      return db.localeCompare(da);
    });

    const csvContent = [headers.join(','), ...rows.map(r => r.map(c => `"${c}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte_hydrogest_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    let y = margin;

    const green: [number, number, number] = [34, 139, 94];
    const dark: [number, number, number] = [51, 51, 51];
    const muted: [number, number, number] = [128, 128, 128];

    // Header
    doc.setFillColor(...green);
    doc.rect(0, 0, pageWidth, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('HydroGest — Reporte Financiero', margin, y + 15);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generado el ${format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: es })}`, margin, y + 24);

    y = 50;

    // Resumen general
    doc.setTextColor(...dark);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Resumen General', margin, y);
    y += 8;

    const summaryData = [
      ['Ingresos Totales', formatCurrency(stats.totalIncome)],
      ['Egresos Totales', formatCurrency(stats.totalExpenses)],
      ['Ganancia Neta', formatCurrency(stats.totalProfit)],
      ['Margen de Ganancia', `${stats.profitMargin}%`],
      ['Ingresos del Mes', formatCurrency(stats.monthlyIncome)],
      ['Egresos del Mes', formatCurrency(stats.monthlyExpenses)],
      ['Ganancia del Mes', formatCurrency(stats.monthlyProfit)],
    ];

    autoTable(doc, {
      startY: y,
      head: [['Concepto', 'Valor']],
      body: summaryData,
      theme: 'striped',
      headStyles: { fillColor: green, textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: { 0: { fontStyle: 'bold' }, 1: { halign: 'right' } },
      margin: { left: margin, right: margin },
    });

    y = (doc as any).lastAutoTable.finalY + 12;

    // Ingresos vs Egresos (6 meses)
    doc.setTextColor(...dark);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Ingresos vs Egresos — Últimos 6 Meses', margin, y);
    y += 8;

    autoTable(doc, {
      startY: y,
      head: [['Mes', 'Ingresos', 'Egresos', 'Balance']],
      body: monthlyData.map(m => [
        m.month,
        formatCurrency(m.ingresos),
        formatCurrency(m.egresos),
        formatCurrency(m.ingresos - m.egresos),
      ]),
      theme: 'striped',
      headStyles: { fillColor: green, textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } },
      margin: { left: margin, right: margin },
    });

    y = (doc as any).lastAutoTable.finalY + 12;

    // Gastos por categoría
    if (expensesByCategory.length > 0) {
      if (y > 230) { doc.addPage(); y = margin; }
      doc.setTextColor(...dark);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Gastos por Categoría', margin, y);
      y += 8;

      autoTable(doc, {
        startY: y,
        head: [['Categoría', 'Monto', '% del Total']],
        body: expensesByCategory.map(c => {
          const total = expensesByCategory.reduce((s, x) => s + x.value, 0);
          return [c.name, formatCurrency(c.value), `${(c.value / total * 100).toFixed(1)}%`];
        }),
        theme: 'striped',
        headStyles: { fillColor: green, textColor: [255, 255, 255], fontStyle: 'bold' },
        columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' } },
        margin: { left: margin, right: margin },
      });

      y = (doc as any).lastAutoTable.finalY + 12;
    }

    // Top clientes
    if (topClientes.length > 0) {
      if (y > 230) { doc.addPage(); y = margin; }
      doc.setTextColor(...dark);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Top 5 Clientes', margin, y);
      y += 8;

      autoTable(doc, {
        startY: y,
        head: [['#', 'Cliente', 'Tipo', 'Compras', 'Total Facturado']],
        body: topClientes.map((c, i) => [
          String(i + 1), c.nombre, c.tipo, String(c.cantidadCompras), formatCurrency(c.totalCompras),
        ]),
        theme: 'striped',
        headStyles: { fillColor: green, textColor: [255, 255, 255], fontStyle: 'bold' },
        columnStyles: { 4: { halign: 'right' } },
        margin: { left: margin, right: margin },
      });

      y = (doc as any).lastAutoTable.finalY + 12;
    }

    // Rentabilidad por producto
    if (productProfitability.length > 0) {
      if (y > 200) { doc.addPage(); y = margin; }
      doc.setTextColor(...dark);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Rentabilidad por Producto', margin, y);
      y += 8;

      autoTable(doc, {
        startY: y,
        head: [['Producto', 'Vendido', 'Ingresos', 'Costos', 'Ganancia', 'Margen']],
        body: productProfitability.map(p => [
          p.nombre, p.totalVendido.toFixed(1), formatCurrency(p.ingresos),
          formatCurrency(p.costos), formatCurrency(p.ganancia), `${p.margen.toFixed(1)}%`,
        ]),
        theme: 'striped',
        headStyles: { fillColor: green, textColor: [255, 255, 255], fontStyle: 'bold' },
        columnStyles: { 2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right' } },
        margin: { left: margin, right: margin },
      });
    }

    // Footer
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      const footerY = doc.internal.pageSize.getHeight() - 15;
      doc.setDrawColor(220, 220, 220);
      doc.line(margin, footerY - 5, pageWidth - margin, footerY - 5);
      doc.setFontSize(8);
      doc.setTextColor(...muted);
      doc.text('HydroGest — Sistema de Gestión Hidropónica', margin, footerY);
      doc.text(`Página ${i} de ${totalPages}`, pageWidth - margin, footerY, { align: 'right' });
    }

    doc.save(`reporte_hydrogest_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reportes</h1>
          <p className="text-muted-foreground">Análisis financiero de tu negocio</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleExportPDF} variant="outline">
            <FileText className="h-4 w-4 mr-2" />
            Exportar PDF
          </Button>
          <Button onClick={handleExportCSV} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-emerald-500/10">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
            </div>
            <span className="text-sm text-muted-foreground">Ingresos Totales</span>
          </div>
          <p className="text-2xl font-bold text-card-foreground">{formatCurrency(stats.totalIncome)}</p>
        </div>
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-destructive/10">
              <TrendingDown className="h-5 w-5 text-destructive" />
            </div>
            <span className="text-sm text-muted-foreground">Egresos Totales</span>
          </div>
          <p className="text-2xl font-bold text-card-foreground">{formatCurrency(stats.totalExpenses)}</p>
        </div>
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <DollarSign className="h-5 w-5 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground">Ganancia Neta</span>
          </div>
          <p className={`text-2xl font-bold ${stats.totalProfit >= 0 ? 'text-emerald-600' : 'text-destructive'}`}>
            {formatCurrency(stats.totalProfit)}
          </p>
        </div>
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <BarChart3 className="h-5 w-5 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground">Margen de Ganancia</span>
          </div>
          <p className="text-2xl font-bold text-card-foreground">{stats.profitMargin}%</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-xl p-6 border border-border">
          <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Ingresos vs Egresos (6 meses)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} className="text-muted-foreground" />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} className="text-muted-foreground" />
                <Tooltip
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                />
                <Legend />
                <Bar dataKey="ingresos" name="Ingresos" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="egresos" name="Egresos" fill="hsl(var(--chart-5))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card rounded-xl p-6 border border-border">
          <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
            <PieChart className="h-5 w-5 text-primary" />
            Gastos por Categoría
          </h3>
          <div className="h-64">
            {expensesByCategory.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No hay datos de gastos
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie data={expensesByCategory} cx="50%" cy="50%" labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80} fill="#8884d8" dataKey="value">
                    {expensesByCategory.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                    formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                  />
                </RechartsPieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Top 5 Clients */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          Top 5 Clientes por Volumen de Compra
        </h3>
        {topClientes.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">No hay datos de clientes con compras</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-accent/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">#</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Cliente</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Tipo</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Compras</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Total Facturado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {topClientes.map((c, i) => (
                  <tr key={i} className="hover:bg-accent/30 transition-colors">
                    <td className="px-4 py-3 font-bold text-primary">{i + 1}</td>
                    <td className="px-4 py-3 font-medium text-card-foreground">{c.nombre}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground capitalize">{c.tipo}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{c.cantidadCompras}</td>
                    <td className="px-4 py-3 font-medium text-emerald-600">{formatCurrency(c.totalCompras)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product Profitability */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
          <Leaf className="h-5 w-5 text-primary" />
          Rentabilidad por Producto
        </h3>
        {productProfitability.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">No hay datos de ventas por producto</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-accent/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Producto</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Vendido</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Ingresos</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Costos Est.</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Ganancia</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Margen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {productProfitability.map((p, i) => (
                  <tr key={i} className="hover:bg-accent/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-card-foreground">{p.nombre}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{p.totalVendido.toFixed(1)}</td>
                    <td className="px-4 py-3 text-sm text-emerald-600">{formatCurrency(p.ingresos)}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{formatCurrency(p.costos)}</td>
                    <td className={`px-4 py-3 font-medium ${p.ganancia >= 0 ? 'text-emerald-600' : 'text-destructive'}`}>
                      {formatCurrency(p.ganancia)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        p.margen >= 30 ? 'bg-emerald-500/10 text-emerald-600' : 
                        p.margen >= 15 ? 'bg-amber-500/10 text-amber-600' : 
                        'bg-destructive/10 text-destructive'
                      }`}>
                        {p.margen.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
