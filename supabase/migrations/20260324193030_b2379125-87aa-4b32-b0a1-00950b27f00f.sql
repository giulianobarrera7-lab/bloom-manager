
-- Create update_updated_at function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Variedades de cultivos
CREATE TABLE public.variedades (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  tipo_cultivo TEXT NOT NULL,
  dias_hasta_cosecha INTEGER NOT NULL DEFAULT 30,
  precio_venta NUMERIC NOT NULL DEFAULT 0,
  costo_produccion NUMERIC NOT NULL DEFAULT 0,
  unidad TEXT NOT NULL DEFAULT 'kg' CHECK (unidad IN ('kg', 'unidad')),
  foto TEXT,
  notas TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Lotes de producción
CREATE TABLE public.lotes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  variedad_id UUID NOT NULL REFERENCES public.variedades(id) ON DELETE CASCADE,
  fecha_siembra DATE NOT NULL,
  cantidad_plantada INTEGER NOT NULL DEFAULT 0,
  fecha_estimada_cosecha DATE NOT NULL,
  estado TEXT NOT NULL DEFAULT 'germinacion' CHECK (estado IN ('germinacion', 'crecimiento', 'listo', 'cosechado', 'vendido')),
  ubicacion TEXT NOT NULL DEFAULT '',
  notas TEXT,
  cantidad_cosechada NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Insumos
CREATE TABLE public.insumos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  categoria TEXT NOT NULL CHECK (categoria IN ('nutrientes', 'semillas', 'sustratos', 'materiales', 'equipos')),
  unidad_medida TEXT NOT NULL,
  stock_actual NUMERIC NOT NULL DEFAULT 0,
  stock_minimo NUMERIC NOT NULL DEFAULT 0,
  costo_por_unidad NUMERIC NOT NULL DEFAULT 0,
  proveedor TEXT,
  ultima_compra DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Movimientos de inventario
CREATE TABLE public.movimientos_inventario (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  insumo_id UUID NOT NULL REFERENCES public.insumos(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('entrada', 'salida')),
  cantidad NUMERIC NOT NULL,
  fecha DATE NOT NULL,
  motivo TEXT NOT NULL DEFAULT '',
  costo NUMERIC,
  lote_id UUID REFERENCES public.lotes(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Clientes
CREATE TABLE public.clientes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo TEXT NOT NULL CHECK (tipo IN ('particular', 'restaurante', 'tienda', 'supermercado', 'mayorista')),
  nombre TEXT NOT NULL,
  telefono TEXT,
  email TEXT,
  whatsapp TEXT,
  direccion TEXT,
  cuit TEXT,
  condicion_pago TEXT NOT NULL DEFAULT 'efectivo' CHECK (condicion_pago IN ('efectivo', 'transferencia', 'plazo')),
  descuento NUMERIC NOT NULL DEFAULT 0,
  notas TEXT,
  estado TEXT NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'inactivo')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Ventas
CREATE TABLE public.ventas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  fecha DATE NOT NULL,
  productos JSONB NOT NULL DEFAULT '[]'::jsonb,
  descuento NUMERIC NOT NULL DEFAULT 0,
  metodo_pago TEXT NOT NULL DEFAULT 'efectivo' CHECK (metodo_pago IN ('efectivo', 'transferencia', 'debito', 'credito', 'cuenta_corriente')),
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'pagado', 'entregado', 'anulado')),
  total NUMERIC NOT NULL DEFAULT 0,
  notas TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Gastos
CREATE TABLE public.gastos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  fecha DATE NOT NULL,
  categoria TEXT NOT NULL CHECK (categoria IN ('insumos', 'servicios', 'mantenimiento', 'transporte', 'salarios', 'marketing', 'otros')),
  descripcion TEXT NOT NULL,
  monto NUMERIC NOT NULL DEFAULT 0,
  proveedor TEXT,
  metodo_pago TEXT NOT NULL DEFAULT 'efectivo',
  comprobante TEXT,
  lote_id UUID REFERENCES public.lotes(id) ON DELETE SET NULL,
  recurrente BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tareas
CREATE TABLE public.tareas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  descripcion TEXT NOT NULL,
  fecha_limite DATE NOT NULL,
  prioridad TEXT NOT NULL DEFAULT 'media' CHECK (prioridad IN ('baja', 'media', 'alta')),
  lote_id UUID REFERENCES public.lotes(id) ON DELETE SET NULL,
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'en_proceso', 'completada')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Configuración del negocio
CREATE TABLE public.config_negocio (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL DEFAULT 'HydroGest',
  direccion TEXT,
  telefono TEXT,
  email TEXT,
  sitio_web TEXT,
  logo TEXT,
  cuit TEXT,
  condicion_iva TEXT,
  moneda TEXT NOT NULL DEFAULT 'ARS',
  formato_fecha TEXT NOT NULL DEFAULT 'DD/MM/YYYY',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Promociones (módulo de marketing)
CREATE TABLE public.promociones (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'descuento' CHECK (tipo IN ('descuento', 'oferta', '2x1', 'combo', 'otro')),
  valor_descuento NUMERIC,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  estado TEXT NOT NULL DEFAULT 'borrador' CHECK (estado IN ('borrador', 'activa', 'finalizada', 'cancelada')),
  segmento_clientes TEXT[] DEFAULT '{}',
  productos_ids TEXT[] DEFAULT '{}',
  imagen TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.variedades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insumos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movimientos_inventario ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ventas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gastos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tareas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.config_negocio ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promociones ENABLE ROW LEVEL SECURITY;

-- Permissive policies (public access - restrict when auth is added)
CREATE POLICY "Allow all access to variedades" ON public.variedades FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to lotes" ON public.lotes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to insumos" ON public.insumos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to movimientos_inventario" ON public.movimientos_inventario FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to clientes" ON public.clientes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to ventas" ON public.ventas FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to gastos" ON public.gastos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to tareas" ON public.tareas FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to config_negocio" ON public.config_negocio FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to promociones" ON public.promociones FOR ALL USING (true) WITH CHECK (true);

-- Triggers for updated_at
CREATE TRIGGER update_variedades_updated_at BEFORE UPDATE ON public.variedades FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_lotes_updated_at BEFORE UPDATE ON public.lotes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_insumos_updated_at BEFORE UPDATE ON public.insumos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_clientes_updated_at BEFORE UPDATE ON public.clientes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_ventas_updated_at BEFORE UPDATE ON public.ventas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_gastos_updated_at BEFORE UPDATE ON public.gastos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_tareas_updated_at BEFORE UPDATE ON public.tareas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_config_negocio_updated_at BEFORE UPDATE ON public.config_negocio FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_promociones_updated_at BEFORE UPDATE ON public.promociones FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default config
INSERT INTO public.config_negocio (nombre, moneda, formato_fecha) VALUES ('HydroGest', 'ARS', 'DD/MM/YYYY');
