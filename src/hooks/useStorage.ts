import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  Variedad, Lote, Insumo, MovimientoInventario, Cliente, Venta, Gasto, Tarea, ConfigNegocio, ProductoVenta,
} from '@/lib/storage';

// Re-export types for convenience
export type { Variedad, Lote, Insumo, MovimientoInventario, Cliente, Venta, Gasto, Tarea, ConfigNegocio, ProductoVenta };

// ─── Mappers: DB (snake_case) ↔ App (camelCase) ────────────────────────

function mapVariedadFromDb(row: any): Variedad {
  return {
    id: row.id,
    nombre: row.nombre,
    tipoCultivo: row.tipo_cultivo,
    diasHastaCosecha: row.dias_hasta_cosecha,
    precioVenta: Number(row.precio_venta),
    costoProduccion: Number(row.costo_produccion),
    unidad: row.unidad,
    foto: row.foto ?? undefined,
    notas: row.notas ?? undefined,
    createdAt: row.created_at,
  };
}

function mapVariedadToDb(v: Partial<Variedad>) {
  const m: any = {};
  if (v.nombre !== undefined) m.nombre = v.nombre;
  if (v.tipoCultivo !== undefined) m.tipo_cultivo = v.tipoCultivo;
  if (v.diasHastaCosecha !== undefined) m.dias_hasta_cosecha = v.diasHastaCosecha;
  if (v.precioVenta !== undefined) m.precio_venta = v.precioVenta;
  if (v.costoProduccion !== undefined) m.costo_produccion = v.costoProduccion;
  if (v.unidad !== undefined) m.unidad = v.unidad;
  if (v.foto !== undefined) m.foto = v.foto;
  if (v.notas !== undefined) m.notas = v.notas;
  return m;
}

function mapLoteFromDb(row: any): Lote {
  return {
    id: row.id,
    variedadId: row.variedad_id,
    fechaSiembra: row.fecha_siembra,
    cantidadPlantada: Number(row.cantidad_plantada),
    fechaEstimadaCosecha: row.fecha_estimada_cosecha,
    estado: row.estado,
    ubicacion: row.ubicacion,
    notas: row.notas ?? undefined,
    cantidadCosechada: row.cantidad_cosechada != null ? Number(row.cantidad_cosechada) : undefined,
    createdAt: row.created_at,
  };
}

function mapLoteToDb(l: Partial<Lote>) {
  const m: any = {};
  if (l.variedadId !== undefined) m.variedad_id = l.variedadId;
  if (l.fechaSiembra !== undefined) m.fecha_siembra = l.fechaSiembra;
  if (l.cantidadPlantada !== undefined) m.cantidad_plantada = l.cantidadPlantada;
  if (l.fechaEstimadaCosecha !== undefined) m.fecha_estimada_cosecha = l.fechaEstimadaCosecha;
  if (l.estado !== undefined) m.estado = l.estado;
  if (l.ubicacion !== undefined) m.ubicacion = l.ubicacion;
  if (l.notas !== undefined) m.notas = l.notas;
  if (l.cantidadCosechada !== undefined) m.cantidad_cosechada = l.cantidadCosechada;
  return m;
}

function mapInsumoFromDb(row: any): Insumo {
  return {
    id: row.id,
    nombre: row.nombre,
    categoria: row.categoria,
    unidadMedida: row.unidad_medida,
    stockActual: Number(row.stock_actual),
    stockMinimo: Number(row.stock_minimo),
    costoPorUnidad: Number(row.costo_por_unidad),
    proveedor: row.proveedor ?? undefined,
    ultimaCompra: row.ultima_compra ?? undefined,
    createdAt: row.created_at,
  };
}

function mapInsumoToDb(i: Partial<Insumo>) {
  const m: any = {};
  if (i.nombre !== undefined) m.nombre = i.nombre;
  if (i.categoria !== undefined) m.categoria = i.categoria;
  if (i.unidadMedida !== undefined) m.unidad_medida = i.unidadMedida;
  if (i.stockActual !== undefined) m.stock_actual = i.stockActual;
  if (i.stockMinimo !== undefined) m.stock_minimo = i.stockMinimo;
  if (i.costoPorUnidad !== undefined) m.costo_por_unidad = i.costoPorUnidad;
  if (i.proveedor !== undefined) m.proveedor = i.proveedor;
  if (i.ultimaCompra !== undefined) m.ultima_compra = i.ultimaCompra;
  return m;
}

function mapMovimientoFromDb(row: any): MovimientoInventario {
  return {
    id: row.id,
    insumoId: row.insumo_id,
    tipo: row.tipo,
    cantidad: Number(row.cantidad),
    fecha: row.fecha,
    motivo: row.motivo,
    costo: row.costo != null ? Number(row.costo) : undefined,
    loteId: row.lote_id ?? undefined,
    createdAt: row.created_at,
  };
}

function mapClienteFromDb(row: any): Cliente {
  return {
    id: row.id,
    tipo: row.tipo,
    nombre: row.nombre,
    telefono: row.telefono ?? undefined,
    email: row.email ?? undefined,
    whatsapp: row.whatsapp ?? undefined,
    direccion: row.direccion ?? undefined,
    cuit: row.cuit ?? undefined,
    condicionPago: row.condicion_pago,
    descuento: Number(row.descuento),
    notas: row.notas ?? undefined,
    estado: row.estado,
    createdAt: row.created_at,
  };
}

function mapClienteToDb(c: Partial<Cliente>) {
  const m: any = {};
  if (c.tipo !== undefined) m.tipo = c.tipo;
  if (c.nombre !== undefined) m.nombre = c.nombre;
  if (c.telefono !== undefined) m.telefono = c.telefono;
  if (c.email !== undefined) m.email = c.email;
  if (c.whatsapp !== undefined) m.whatsapp = c.whatsapp;
  if (c.direccion !== undefined) m.direccion = c.direccion;
  if (c.cuit !== undefined) m.cuit = c.cuit;
  if (c.condicionPago !== undefined) m.condicion_pago = c.condicionPago;
  if (c.descuento !== undefined) m.descuento = c.descuento;
  if (c.notas !== undefined) m.notas = c.notas;
  if (c.estado !== undefined) m.estado = c.estado;
  return m;
}

function mapVentaFromDb(row: any): Venta {
  return {
    id: row.id,
    clienteId: row.cliente_id,
    fecha: row.fecha,
    productos: (row.productos as any[]) ?? [],
    descuento: Number(row.descuento),
    metodoPago: row.metodo_pago,
    estado: row.estado,
    total: Number(row.total),
    notas: row.notas ?? undefined,
    createdAt: row.created_at,
  };
}

function mapVentaToDb(v: Partial<Venta>) {
  const m: any = {};
  if (v.clienteId !== undefined) m.cliente_id = v.clienteId;
  if (v.fecha !== undefined) m.fecha = v.fecha;
  if (v.productos !== undefined) m.productos = v.productos;
  if (v.descuento !== undefined) m.descuento = v.descuento;
  if (v.metodoPago !== undefined) m.metodo_pago = v.metodoPago;
  if (v.estado !== undefined) m.estado = v.estado;
  if (v.total !== undefined) m.total = v.total;
  if (v.notas !== undefined) m.notas = v.notas;
  return m;
}

function mapGastoFromDb(row: any): Gasto {
  return {
    id: row.id,
    fecha: row.fecha,
    categoria: row.categoria,
    descripcion: row.descripcion,
    monto: Number(row.monto),
    proveedor: row.proveedor ?? undefined,
    metodoPago: row.metodo_pago,
    comprobante: row.comprobante ?? undefined,
    loteId: row.lote_id ?? undefined,
    recurrente: row.recurrente,
    createdAt: row.created_at,
  };
}

function mapGastoToDb(g: Partial<Gasto>) {
  const m: any = {};
  if (g.fecha !== undefined) m.fecha = g.fecha;
  if (g.categoria !== undefined) m.categoria = g.categoria;
  if (g.descripcion !== undefined) m.descripcion = g.descripcion;
  if (g.monto !== undefined) m.monto = g.monto;
  if (g.proveedor !== undefined) m.proveedor = g.proveedor;
  if (g.metodoPago !== undefined) m.metodo_pago = g.metodoPago;
  if (g.comprobante !== undefined) m.comprobante = g.comprobante;
  if (g.loteId !== undefined) m.lote_id = g.loteId;
  if (g.recurrente !== undefined) m.recurrente = g.recurrente;
  return m;
}

function mapTareaFromDb(row: any): Tarea {
  return {
    id: row.id,
    descripcion: row.descripcion,
    fechaLimite: row.fecha_limite,
    prioridad: row.prioridad,
    loteId: row.lote_id ?? undefined,
    estado: row.estado,
    createdAt: row.created_at,
  };
}

function mapTareaToDb(t: Partial<Tarea>) {
  const m: any = {};
  if (t.descripcion !== undefined) m.descripcion = t.descripcion;
  if (t.fechaLimite !== undefined) m.fecha_limite = t.fechaLimite;
  if (t.prioridad !== undefined) m.prioridad = t.prioridad;
  if (t.loteId !== undefined) m.lote_id = t.loteId;
  if (t.estado !== undefined) m.estado = t.estado;
  return m;
}

function mapConfigFromDb(row: any): ConfigNegocio {
  return {
    nombre: row.nombre,
    direccion: row.direccion ?? undefined,
    telefono: row.telefono ?? undefined,
    email: row.email ?? undefined,
    sitioWeb: row.sitio_web ?? undefined,
    logo: row.logo ?? undefined,
    cuit: row.cuit ?? undefined,
    condicionIva: row.condicion_iva ?? undefined,
    moneda: row.moneda,
    formatoFecha: row.formato_fecha,
  };
}

function mapConfigToDb(c: Partial<ConfigNegocio>) {
  const m: any = {};
  if (c.nombre !== undefined) m.nombre = c.nombre;
  if (c.direccion !== undefined) m.direccion = c.direccion;
  if (c.telefono !== undefined) m.telefono = c.telefono;
  if (c.email !== undefined) m.email = c.email;
  if (c.sitioWeb !== undefined) m.sitio_web = c.sitioWeb;
  if (c.logo !== undefined) m.logo = c.logo;
  if (c.cuit !== undefined) m.cuit = c.cuit;
  if (c.condicionIva !== undefined) m.condicion_iva = c.condicionIva;
  if (c.moneda !== undefined) m.moneda = c.moneda;
  if (c.formatoFecha !== undefined) m.formato_fecha = c.formatoFecha;
  return m;
}

// ─── Generic Supabase CRUD hook factory ─────────────────────────────────

function useSupabaseTable<T extends { id: string }>(
  tableName: string,
  mapFromDb: (row: any) => T,
  mapToDb: (item: Partial<T>) => any,
) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    const { data, error } = await (supabase.from(tableName as any) as any).select('*').order('created_at', { ascending: false });
    if (!error && data) {
      setItems((data as any[]).map(mapFromDb));
    }
    setLoading(false);
  }, [tableName]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const add = useCallback(async (item: Omit<T, 'id' | 'createdAt'>) => {
    const dbItem = mapToDb(item as Partial<T>);
    const { data, error } = await (supabase.from(tableName as any) as any).insert(dbItem).select().single();
    if (!error && data) {
      const mapped = mapFromDb(data);
      setItems(prev => [mapped, ...prev]);
      return mapped;
    }
    return null;
  }, [tableName]);

  const update = useCallback(async (id: string, updates: Partial<T>) => {
    const dbUpdates = mapToDb(updates);
    const { error } = await (supabase.from(tableName as any) as any).update(dbUpdates).eq('id', id);
    if (!error) {
      setItems(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
    }
  }, [tableName]);

  const remove = useCallback(async (id: string) => {
    const { error } = await (supabase.from(tableName as any) as any).delete().eq('id', id);
    if (!error) {
      setItems(prev => prev.filter(item => item.id !== id));
    }
  }, [tableName]);

  return { items, loading, add, update, remove, refresh: fetchAll };
}

// ─── Exported hooks (same API surface as before) ────────────────────────

export function useVariedades() {
  const { items, loading, add, update, remove, refresh } = useSupabaseTable<Variedad>(
    'variedades', mapVariedadFromDb, mapVariedadToDb
  );
  return {
    variedades: items, loading,
    addVariedad: add,
    updateVariedad: update,
    deleteVariedad: remove,
    refresh,
  };
}

export function useLotes() {
  const { items, loading, add, update, remove, refresh } = useSupabaseTable<Lote>(
    'lotes', mapLoteFromDb, mapLoteToDb
  );
  return {
    lotes: items, loading,
    addLote: add,
    updateLote: update,
    deleteLote: remove,
    refresh,
  };
}

export function useInsumos() {
  const { items, loading, add, update, remove, refresh } = useSupabaseTable<Insumo>(
    'insumos', mapInsumoFromDb, mapInsumoToDb
  );
  return {
    insumos: items, loading,
    addInsumo: add,
    updateInsumo: update,
    deleteInsumo: remove,
    refresh,
  };
}

export function useMovimientos() {
  const [movimientos, setMovimientos] = useState<MovimientoInventario[]>([]);

  const fetchAll = useCallback(async () => {
    const { data } = await supabase.from('movimientos_inventario').select('*').order('created_at', { ascending: false });
    if (data) setMovimientos(data.map(mapMovimientoFromDb));
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const addMovimiento = useCallback(async (mov: Omit<MovimientoInventario, 'id' | 'createdAt'>) => {
    const dbItem = {
      insumo_id: mov.insumoId,
      tipo: mov.tipo,
      cantidad: mov.cantidad,
      fecha: mov.fecha,
      motivo: mov.motivo,
      costo: mov.costo,
      lote_id: mov.loteId,
    };
    const { data, error } = await supabase.from('movimientos_inventario').insert(dbItem).select().single();
    if (!error && data) {
      const mapped = mapMovimientoFromDb(data);
      setMovimientos(prev => [mapped, ...prev]);

      // Update stock on the insumo
      const stockChange = mov.tipo === 'entrada' ? mov.cantidad : -mov.cantidad;
      await supabase.rpc('update_stock' as any, { p_insumo_id: mov.insumoId, p_delta: stockChange }).catch(() => {
        // fallback: manual update
        supabase.from('insumos').select('stock_actual').eq('id', mov.insumoId).single().then(({ data: ins }) => {
          if (ins) {
            const newStock = Math.max(0, Number(ins.stock_actual) + stockChange);
            supabase.from('insumos').update({ stock_actual: newStock }).eq('id', mov.insumoId);
          }
        });
      });

      return mapped;
    }
    return null;
  }, []);

  return { movimientos, addMovimiento, refresh: fetchAll };
}

export function useClientes() {
  const { items, loading, add, update, remove, refresh } = useSupabaseTable<Cliente>(
    'clientes', mapClienteFromDb, mapClienteToDb
  );
  return {
    clientes: items, loading,
    addCliente: add,
    updateCliente: update,
    deleteCliente: remove,
    refresh,
  };
}

export function useVentas() {
  const { items, loading, add, update, remove, refresh } = useSupabaseTable<Venta>(
    'ventas', mapVentaFromDb, mapVentaToDb
  );
  return {
    ventas: items, loading,
    addVenta: add,
    updateVenta: update,
    deleteVenta: remove,
    refresh,
  };
}

export function useGastos() {
  const { items, loading, add, update, remove, refresh } = useSupabaseTable<Gasto>(
    'gastos', mapGastoFromDb, mapGastoToDb
  );
  return {
    gastos: items, loading,
    addGasto: add,
    updateGasto: update,
    deleteGasto: remove,
    refresh,
  };
}

export function useTareas() {
  const { items, loading, add, update, remove, refresh } = useSupabaseTable<Tarea>(
    'tareas', mapTareaFromDb, mapTareaToDb
  );
  return {
    tareas: items, loading,
    addTarea: add,
    updateTarea: update,
    deleteTarea: remove,
    refresh,
  };
}

export function useConfig() {
  const [config, setLocalConfig] = useState<ConfigNegocio>({
    nombre: 'HydroGest',
    moneda: 'ARS',
    formatoFecha: 'DD/MM/YYYY',
  });
  const [configId, setConfigId] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('config_negocio').select('*').limit(1).single().then(({ data }) => {
      if (data) {
        setLocalConfig(mapConfigFromDb(data));
        setConfigId(data.id);
      }
    });
  }, []);

  const updateConfig = useCallback(async (updates: Partial<ConfigNegocio>) => {
    const dbUpdates = mapConfigToDb(updates);
    if (configId) {
      await supabase.from('config_negocio').update(dbUpdates).eq('id', configId);
    }
    setLocalConfig(prev => ({ ...prev, ...updates }));
  }, [configId]);

  return { config, updateConfig };
}
