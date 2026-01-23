// Storage utility for persistent data management
export interface Variedad {
  id: string;
  nombre: string;
  tipoCultivo: string;
  diasHastaCosecha: number;
  precioVenta: number;
  costoProduccion: number;
  unidad: 'kg' | 'unidad';
  foto?: string;
  notas?: string;
  createdAt: string;
}

export interface Lote {
  id: string;
  variedadId: string;
  fechaSiembra: string;
  cantidadPlantada: number;
  fechaEstimadaCosecha: string;
  estado: 'germinacion' | 'crecimiento' | 'listo' | 'cosechado' | 'vendido';
  ubicacion: string;
  notas?: string;
  cantidadCosechada?: number;
  createdAt: string;
}

export interface Insumo {
  id: string;
  nombre: string;
  categoria: 'nutrientes' | 'semillas' | 'sustratos' | 'materiales' | 'equipos';
  unidadMedida: string;
  stockActual: number;
  stockMinimo: number;
  costoPorUnidad: number;
  proveedor?: string;
  ultimaCompra?: string;
  createdAt: string;
}

export interface MovimientoInventario {
  id: string;
  insumoId: string;
  tipo: 'entrada' | 'salida';
  cantidad: number;
  fecha: string;
  motivo: string;
  costo?: number;
  loteId?: string;
  createdAt: string;
}

export interface Cliente {
  id: string;
  tipo: 'particular' | 'restaurante' | 'tienda' | 'supermercado' | 'mayorista';
  nombre: string;
  telefono?: string;
  email?: string;
  whatsapp?: string;
  direccion?: string;
  cuit?: string;
  condicionPago: 'efectivo' | 'transferencia' | 'plazo';
  descuento: number;
  notas?: string;
  estado: 'activo' | 'inactivo';
  createdAt: string;
}

export interface ProductoVenta {
  variedadId: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface Venta {
  id: string;
  clienteId: string;
  fecha: string;
  productos: ProductoVenta[];
  descuento: number;
  metodoPago: 'efectivo' | 'transferencia' | 'debito' | 'credito' | 'cuenta_corriente';
  estado: 'pendiente' | 'pagado' | 'entregado';
  total: number;
  notas?: string;
  createdAt: string;
}

export interface Gasto {
  id: string;
  fecha: string;
  categoria: 'insumos' | 'servicios' | 'mantenimiento' | 'transporte' | 'salarios' | 'marketing' | 'otros';
  descripcion: string;
  monto: number;
  proveedor?: string;
  metodoPago: string;
  comprobante?: string;
  loteId?: string;
  recurrente: boolean;
  createdAt: string;
}

export interface Tarea {
  id: string;
  descripcion: string;
  fechaLimite: string;
  prioridad: 'baja' | 'media' | 'alta';
  loteId?: string;
  estado: 'pendiente' | 'en_proceso' | 'completada';
  createdAt: string;
}

export interface ConfigNegocio {
  nombre: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  sitioWeb?: string;
  logo?: string;
  cuit?: string;
  condicionIva?: string;
  moneda: string;
  formatoFecha: string;
}

// Generate unique ID
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Storage keys
const KEYS = {
  variedades: 'hydrogest_variedades',
  lotes: 'hydrogest_lotes',
  insumos: 'hydrogest_insumos',
  movimientos: 'hydrogest_movimientos',
  clientes: 'hydrogest_clientes',
  ventas: 'hydrogest_ventas',
  gastos: 'hydrogest_gastos',
  tareas: 'hydrogest_tareas',
  config: 'hydrogest_config',
};

// Generic storage functions
export function getData<T>(key: string): T[] {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function setData<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

export function getConfig(): ConfigNegocio {
  try {
    const data = localStorage.getItem(KEYS.config);
    return data ? JSON.parse(data) : {
      nombre: 'HydroGest',
      moneda: 'ARS',
      formatoFecha: 'DD/MM/YYYY',
    };
  } catch {
    return {
      nombre: 'HydroGest',
      moneda: 'ARS',
      formatoFecha: 'DD/MM/YYYY',
    };
  }
}

export function setConfig(config: ConfigNegocio): void {
  localStorage.setItem(KEYS.config, JSON.stringify(config));
}

// Variedades
export const getVariedades = (): Variedad[] => getData<Variedad>(KEYS.variedades);
export const setVariedades = (data: Variedad[]): void => setData(KEYS.variedades, data);

// Lotes
export const getLotes = (): Lote[] => getData<Lote>(KEYS.lotes);
export const setLotes = (data: Lote[]): void => setData(KEYS.lotes, data);

// Insumos
export const getInsumos = (): Insumo[] => getData<Insumo>(KEYS.insumos);
export const setInsumos = (data: Insumo[]): void => setData(KEYS.insumos, data);

// Movimientos
export const getMovimientos = (): MovimientoInventario[] => getData<MovimientoInventario>(KEYS.movimientos);
export const setMovimientos = (data: MovimientoInventario[]): void => setData(KEYS.movimientos, data);

// Clientes
export const getClientes = (): Cliente[] => getData<Cliente>(KEYS.clientes);
export const setClientes = (data: Cliente[]): void => setData(KEYS.clientes, data);

// Ventas
export const getVentas = (): Venta[] => getData<Venta>(KEYS.ventas);
export const setVentas = (data: Venta[]): void => setData(KEYS.ventas, data);

// Gastos
export const getGastos = (): Gasto[] => getData<Gasto>(KEYS.gastos);
export const setGastos = (data: Gasto[]): void => setData(KEYS.gastos, data);

// Tareas
export const getTareas = (): Tarea[] => getData<Tarea>(KEYS.tareas);
export const setTareas = (data: Tarea[]): void => setData(KEYS.tareas, data);

// Initialize with demo data
export function initializeDemoData(): void {
  if (getVariedades().length > 0) return; // Already initialized

  const now = new Date().toISOString();
  const today = new Date();
  
  // Demo variedades
  const variedades: Variedad[] = [
    {
      id: generateId(),
      nombre: 'Lechuga Crespa',
      tipoCultivo: 'Hoja verde',
      diasHastaCosecha: 35,
      precioVenta: 450,
      costoProduccion: 150,
      unidad: 'kg',
      notas: 'Variedad popular, alta demanda',
      createdAt: now,
    },
    {
      id: generateId(),
      nombre: 'Tomate Cherry',
      tipoCultivo: 'Fruto',
      diasHastaCosecha: 75,
      precioVenta: 800,
      costoProduccion: 300,
      unidad: 'kg',
      notas: 'Excelente para ensaladas',
      createdAt: now,
    },
    {
      id: generateId(),
      nombre: 'Albahaca',
      tipoCultivo: 'Aromática',
      diasHastaCosecha: 28,
      precioVenta: 600,
      costoProduccion: 180,
      unidad: 'kg',
      notas: 'Alta rotación en restaurantes',
      createdAt: now,
    },
    {
      id: generateId(),
      nombre: 'Espinaca',
      tipoCultivo: 'Hoja verde',
      diasHastaCosecha: 40,
      precioVenta: 500,
      costoProduccion: 160,
      unidad: 'kg',
      createdAt: now,
    },
    {
      id: generateId(),
      nombre: 'Rúcula',
      tipoCultivo: 'Hoja verde',
      diasHastaCosecha: 30,
      precioVenta: 550,
      costoProduccion: 170,
      unidad: 'kg',
      createdAt: now,
    },
  ];
  setVariedades(variedades);

  // Demo lotes
  const lotes: Lote[] = [
    {
      id: generateId(),
      variedadId: variedades[0].id,
      fechaSiembra: new Date(today.getTime() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      cantidadPlantada: 100,
      fechaEstimadaCosecha: new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      estado: 'crecimiento',
      ubicacion: 'Mesa 1',
      createdAt: now,
    },
    {
      id: generateId(),
      variedadId: variedades[1].id,
      fechaSiembra: new Date(today.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      cantidadPlantada: 50,
      fechaEstimadaCosecha: new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      estado: 'crecimiento',
      ubicacion: 'Torre A',
      createdAt: now,
    },
    {
      id: generateId(),
      variedadId: variedades[2].id,
      fechaSiembra: new Date(today.getTime() - 25 * 24 * 60 * 60 * 1000).toISOString(),
      cantidadPlantada: 80,
      fechaEstimadaCosecha: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      estado: 'listo',
      ubicacion: 'Mesa 2',
      createdAt: now,
    },
    {
      id: generateId(),
      variedadId: variedades[3].id,
      fechaSiembra: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      cantidadPlantada: 120,
      fechaEstimadaCosecha: new Date(today.getTime() + 35 * 24 * 60 * 60 * 1000).toISOString(),
      estado: 'germinacion',
      ubicacion: 'Mesa 3',
      createdAt: now,
    },
  ];
  setLotes(lotes);

  // Demo insumos
  const insumos: Insumo[] = [
    {
      id: generateId(),
      nombre: 'Solución A',
      categoria: 'nutrientes',
      unidadMedida: 'litros',
      stockActual: 15,
      stockMinimo: 10,
      costoPorUnidad: 2500,
      proveedor: 'HidroNutrientes SA',
      createdAt: now,
    },
    {
      id: generateId(),
      nombre: 'Solución B',
      categoria: 'nutrientes',
      unidadMedida: 'litros',
      stockActual: 8,
      stockMinimo: 10,
      costoPorUnidad: 2800,
      proveedor: 'HidroNutrientes SA',
      createdAt: now,
    },
    {
      id: generateId(),
      nombre: 'Semillas Lechuga',
      categoria: 'semillas',
      unidadMedida: 'gramos',
      stockActual: 250,
      stockMinimo: 100,
      costoPorUnidad: 15,
      proveedor: 'Semillas Premium',
      createdAt: now,
    },
    {
      id: generateId(),
      nombre: 'Perlita',
      categoria: 'sustratos',
      unidadMedida: 'kg',
      stockActual: 25,
      stockMinimo: 20,
      costoPorUnidad: 350,
      createdAt: now,
    },
    {
      id: generateId(),
      nombre: 'Vasos Net Pot 3"',
      categoria: 'materiales',
      unidadMedida: 'unidades',
      stockActual: 45,
      stockMinimo: 100,
      costoPorUnidad: 25,
      createdAt: now,
    },
  ];
  setInsumos(insumos);

  // Demo clientes
  const clientes: Cliente[] = [
    {
      id: generateId(),
      tipo: 'restaurante',
      nombre: 'Restaurante El Jardín',
      telefono: '11-4567-8901',
      email: 'compras@eljardin.com',
      direccion: 'Av. Corrientes 1234, CABA',
      condicionPago: 'transferencia',
      descuento: 10,
      estado: 'activo',
      createdAt: now,
    },
    {
      id: generateId(),
      tipo: 'tienda',
      nombre: 'Dietética Natural',
      telefono: '11-2345-6789',
      direccion: 'Calle Florida 456, CABA',
      condicionPago: 'efectivo',
      descuento: 5,
      estado: 'activo',
      createdAt: now,
    },
    {
      id: generateId(),
      tipo: 'particular',
      nombre: 'María González',
      whatsapp: '11-9876-5432',
      direccion: 'Barrio Norte, CABA',
      condicionPago: 'efectivo',
      descuento: 0,
      estado: 'activo',
      createdAt: now,
    },
    {
      id: generateId(),
      tipo: 'mayorista',
      nombre: 'Distribuidora Verde',
      telefono: '11-5555-1234',
      email: 'pedidos@distribuidoraverde.com',
      cuit: '30-12345678-9',
      condicionPago: 'plazo',
      descuento: 15,
      estado: 'activo',
      createdAt: now,
    },
  ];
  setClientes(clientes);

  // Demo ventas
  const ventas: Venta[] = [
    {
      id: generateId(),
      clienteId: clientes[0].id,
      fecha: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      productos: [
        { variedadId: variedades[0].id, cantidad: 5, precioUnitario: 450, subtotal: 2250 },
        { variedadId: variedades[2].id, cantidad: 2, precioUnitario: 600, subtotal: 1200 },
      ],
      descuento: 10,
      metodoPago: 'transferencia',
      estado: 'pagado',
      total: 3105,
      createdAt: now,
    },
    {
      id: generateId(),
      clienteId: clientes[1].id,
      fecha: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      productos: [
        { variedadId: variedades[0].id, cantidad: 3, precioUnitario: 450, subtotal: 1350 },
        { variedadId: variedades[4].id, cantidad: 2, precioUnitario: 550, subtotal: 1100 },
      ],
      descuento: 5,
      metodoPago: 'efectivo',
      estado: 'entregado',
      total: 2327.5,
      createdAt: now,
    },
    {
      id: generateId(),
      clienteId: clientes[3].id,
      fecha: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      productos: [
        { variedadId: variedades[0].id, cantidad: 20, precioUnitario: 450, subtotal: 9000 },
        { variedadId: variedades[3].id, cantidad: 15, precioUnitario: 500, subtotal: 7500 },
      ],
      descuento: 15,
      metodoPago: 'cuenta_corriente',
      estado: 'pendiente',
      total: 14025,
      createdAt: now,
    },
  ];
  setVentas(ventas);

  // Demo gastos
  const gastos: Gasto[] = [
    {
      id: generateId(),
      fecha: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      categoria: 'insumos',
      descripcion: 'Compra de nutrientes',
      monto: 15000,
      proveedor: 'HidroNutrientes SA',
      metodoPago: 'transferencia',
      recurrente: false,
      createdAt: now,
    },
    {
      id: generateId(),
      fecha: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      categoria: 'servicios',
      descripcion: 'Electricidad - Mes actual',
      monto: 8500,
      metodoPago: 'debito',
      recurrente: true,
      createdAt: now,
    },
    {
      id: generateId(),
      fecha: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      categoria: 'transporte',
      descripcion: 'Entregas a clientes',
      monto: 3500,
      metodoPago: 'efectivo',
      recurrente: false,
      createdAt: now,
    },
  ];
  setGastos(gastos);

  // Demo tareas
  const tareas: Tarea[] = [
    {
      id: generateId(),
      descripcion: 'Fertilizar lotes de lechuga',
      fechaLimite: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString(),
      prioridad: 'alta',
      loteId: lotes[0].id,
      estado: 'pendiente',
      createdAt: now,
    },
    {
      id: generateId(),
      descripcion: 'Revisar pH de solución nutritiva',
      fechaLimite: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      prioridad: 'media',
      estado: 'pendiente',
      createdAt: now,
    },
    {
      id: generateId(),
      descripcion: 'Cosechar albahaca - Listo para cosecha',
      fechaLimite: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      prioridad: 'alta',
      loteId: lotes[2].id,
      estado: 'pendiente',
      createdAt: now,
    },
    {
      id: generateId(),
      descripcion: 'Pedir más vasos Net Pot',
      fechaLimite: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      prioridad: 'baja',
      estado: 'pendiente',
      createdAt: now,
    },
  ];
  setTareas(tareas);
}

// Export all data for backup
export function exportAllData(): string {
  return JSON.stringify({
    variedades: getVariedades(),
    lotes: getLotes(),
    insumos: getInsumos(),
    movimientos: getMovimientos(),
    clientes: getClientes(),
    ventas: getVentas(),
    gastos: getGastos(),
    tareas: getTareas(),
    config: getConfig(),
  }, null, 2);
}

// Import data from backup
export function importAllData(jsonData: string): boolean {
  try {
    const data = JSON.parse(jsonData);
    if (data.variedades) setVariedades(data.variedades);
    if (data.lotes) setLotes(data.lotes);
    if (data.insumos) setInsumos(data.insumos);
    if (data.movimientos) setMovimientos(data.movimientos);
    if (data.clientes) setClientes(data.clientes);
    if (data.ventas) setVentas(data.ventas);
    if (data.gastos) setGastos(data.gastos);
    if (data.tareas) setTareas(data.tareas);
    if (data.config) setConfig(data.config);
    return true;
  } catch {
    return false;
  }
}
