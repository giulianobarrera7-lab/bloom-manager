import { useState, useEffect, useCallback } from 'react';
import {
  Variedad, Lote, Insumo, MovimientoInventario, Cliente, Venta, Gasto, Tarea, ConfigNegocio,
  getVariedades, setVariedades,
  getLotes, setLotes,
  getInsumos, setInsumos,
  getMovimientos, setMovimientos,
  getClientes, setClientes,
  getVentas, setVentas,
  getGastos, setGastos,
  getTareas, setTareas,
  getConfig, setConfig,
  generateId,
  initializeDemoData,
} from '@/lib/storage';

export function useVariedades() {
  const [variedades, setLocalVariedades] = useState<Variedad[]>([]);

  useEffect(() => {
    initializeDemoData();
    setLocalVariedades(getVariedades());
  }, []);

  const addVariedad = useCallback((variedad: Omit<Variedad, 'id' | 'createdAt'>) => {
    const newVariedad: Variedad = {
      ...variedad,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...getVariedades(), newVariedad];
    setVariedades(updated);
    setLocalVariedades(updated);
    return newVariedad;
  }, []);

  const updateVariedad = useCallback((id: string, updates: Partial<Variedad>) => {
    const current = getVariedades();
    const updated = current.map(v => v.id === id ? { ...v, ...updates } : v);
    setVariedades(updated);
    setLocalVariedades(updated);
  }, []);

  const deleteVariedad = useCallback((id: string) => {
    const updated = getVariedades().filter(v => v.id !== id);
    setVariedades(updated);
    setLocalVariedades(updated);
  }, []);

  return { variedades, addVariedad, updateVariedad, deleteVariedad, refresh: () => setLocalVariedades(getVariedades()) };
}

export function useLotes() {
  const [lotes, setLocalLotes] = useState<Lote[]>([]);

  useEffect(() => {
    initializeDemoData();
    setLocalLotes(getLotes());
  }, []);

  const addLote = useCallback((lote: Omit<Lote, 'id' | 'createdAt'>) => {
    const newLote: Lote = {
      ...lote,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...getLotes(), newLote];
    setLotes(updated);
    setLocalLotes(updated);
    return newLote;
  }, []);

  const updateLote = useCallback((id: string, updates: Partial<Lote>) => {
    const current = getLotes();
    const updated = current.map(l => l.id === id ? { ...l, ...updates } : l);
    setLotes(updated);
    setLocalLotes(updated);
  }, []);

  const deleteLote = useCallback((id: string) => {
    const updated = getLotes().filter(l => l.id !== id);
    setLotes(updated);
    setLocalLotes(updated);
  }, []);

  return { lotes, addLote, updateLote, deleteLote, refresh: () => setLocalLotes(getLotes()) };
}

export function useInsumos() {
  const [insumos, setLocalInsumos] = useState<Insumo[]>([]);

  useEffect(() => {
    initializeDemoData();
    setLocalInsumos(getInsumos());
  }, []);

  const addInsumo = useCallback((insumo: Omit<Insumo, 'id' | 'createdAt'>) => {
    const newInsumo: Insumo = {
      ...insumo,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...getInsumos(), newInsumo];
    setInsumos(updated);
    setLocalInsumos(updated);
    return newInsumo;
  }, []);

  const updateInsumo = useCallback((id: string, updates: Partial<Insumo>) => {
    const current = getInsumos();
    const updated = current.map(i => i.id === id ? { ...i, ...updates } : i);
    setInsumos(updated);
    setLocalInsumos(updated);
  }, []);

  const deleteInsumo = useCallback((id: string) => {
    const updated = getInsumos().filter(i => i.id !== id);
    setInsumos(updated);
    setLocalInsumos(updated);
  }, []);

  return { insumos, addInsumo, updateInsumo, deleteInsumo, refresh: () => setLocalInsumos(getInsumos()) };
}

export function useMovimientos() {
  const [movimientos, setLocalMovimientos] = useState<MovimientoInventario[]>([]);

  useEffect(() => {
    setLocalMovimientos(getMovimientos());
  }, []);

  const addMovimiento = useCallback((movimiento: Omit<MovimientoInventario, 'id' | 'createdAt'>) => {
    const newMovimiento: MovimientoInventario = {
      ...movimiento,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...getMovimientos(), newMovimiento];
    setMovimientos(updated);
    setLocalMovimientos(updated);
    
    // Update stock
    const insumos = getInsumos();
    const insumo = insumos.find(i => i.id === movimiento.insumoId);
    if (insumo) {
      const newStock = movimiento.tipo === 'entrada' 
        ? insumo.stockActual + movimiento.cantidad
        : insumo.stockActual - movimiento.cantidad;
      const updatedInsumos = insumos.map(i => 
        i.id === movimiento.insumoId ? { ...i, stockActual: Math.max(0, newStock) } : i
      );
      setInsumos(updatedInsumos);
    }
    
    return newMovimiento;
  }, []);

  return { movimientos, addMovimiento, refresh: () => setLocalMovimientos(getMovimientos()) };
}

export function useClientes() {
  const [clientes, setLocalClientes] = useState<Cliente[]>([]);

  useEffect(() => {
    initializeDemoData();
    setLocalClientes(getClientes());
  }, []);

  const addCliente = useCallback((cliente: Omit<Cliente, 'id' | 'createdAt'>) => {
    const newCliente: Cliente = {
      ...cliente,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...getClientes(), newCliente];
    setClientes(updated);
    setLocalClientes(updated);
    return newCliente;
  }, []);

  const updateCliente = useCallback((id: string, updates: Partial<Cliente>) => {
    const current = getClientes();
    const updated = current.map(c => c.id === id ? { ...c, ...updates } : c);
    setClientes(updated);
    setLocalClientes(updated);
  }, []);

  const deleteCliente = useCallback((id: string) => {
    const updated = getClientes().filter(c => c.id !== id);
    setClientes(updated);
    setLocalClientes(updated);
  }, []);

  return { clientes, addCliente, updateCliente, deleteCliente, refresh: () => setLocalClientes(getClientes()) };
}

export function useVentas() {
  const [ventas, setLocalVentas] = useState<Venta[]>([]);

  useEffect(() => {
    initializeDemoData();
    setLocalVentas(getVentas());
  }, []);

  const addVenta = useCallback((venta: Omit<Venta, 'id' | 'createdAt'>) => {
    const newVenta: Venta = {
      ...venta,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...getVentas(), newVenta];
    setVentas(updated);
    setLocalVentas(updated);
    return newVenta;
  }, []);

  const updateVenta = useCallback((id: string, updates: Partial<Venta>) => {
    const current = getVentas();
    const updated = current.map(v => v.id === id ? { ...v, ...updates } : v);
    setVentas(updated);
    setLocalVentas(updated);
  }, []);

  const deleteVenta = useCallback((id: string) => {
    const updated = getVentas().filter(v => v.id !== id);
    setVentas(updated);
    setLocalVentas(updated);
  }, []);

  return { ventas, addVenta, updateVenta, deleteVenta, refresh: () => setLocalVentas(getVentas()) };
}

export function useGastos() {
  const [gastos, setLocalGastos] = useState<Gasto[]>([]);

  useEffect(() => {
    initializeDemoData();
    setLocalGastos(getGastos());
  }, []);

  const addGasto = useCallback((gasto: Omit<Gasto, 'id' | 'createdAt'>) => {
    const newGasto: Gasto = {
      ...gasto,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...getGastos(), newGasto];
    setGastos(updated);
    setLocalGastos(updated);
    return newGasto;
  }, []);

  const updateGasto = useCallback((id: string, updates: Partial<Gasto>) => {
    const current = getGastos();
    const updated = current.map(g => g.id === id ? { ...g, ...updates } : g);
    setGastos(updated);
    setLocalGastos(updated);
  }, []);

  const deleteGasto = useCallback((id: string) => {
    const updated = getGastos().filter(g => g.id !== id);
    setGastos(updated);
    setLocalGastos(updated);
  }, []);

  return { gastos, addGasto, updateGasto, deleteGasto, refresh: () => setLocalGastos(getGastos()) };
}

export function useTareas() {
  const [tareas, setLocalTareas] = useState<Tarea[]>([]);

  useEffect(() => {
    initializeDemoData();
    setLocalTareas(getTareas());
  }, []);

  const addTarea = useCallback((tarea: Omit<Tarea, 'id' | 'createdAt'>) => {
    const newTarea: Tarea = {
      ...tarea,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...getTareas(), newTarea];
    setTareas(updated);
    setLocalTareas(updated);
    return newTarea;
  }, []);

  const updateTarea = useCallback((id: string, updates: Partial<Tarea>) => {
    const current = getTareas();
    const updated = current.map(t => t.id === id ? { ...t, ...updates } : t);
    setTareas(updated);
    setLocalTareas(updated);
  }, []);

  const deleteTarea = useCallback((id: string) => {
    const updated = getTareas().filter(t => t.id !== id);
    setTareas(updated);
    setLocalTareas(updated);
  }, []);

  return { tareas, addTarea, updateTarea, deleteTarea, refresh: () => setLocalTareas(getTareas()) };
}

export function useConfig() {
  const [config, setLocalConfig] = useState<ConfigNegocio>(getConfig());

  const updateConfig = useCallback((updates: Partial<ConfigNegocio>) => {
    const updated = { ...getConfig(), ...updates };
    setConfig(updated);
    setLocalConfig(updated);
  }, []);

  return { config, updateConfig };
}
