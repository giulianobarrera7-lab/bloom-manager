import { useState, useEffect, useCallback } from 'react';
import { supabaseAdmin } from '@/integrations/supabase/adminClient';

export interface PedidoContabilidad {
  id: string;
  fecha: string;
  total: number;
  estado: string;
  metodo_pago: string;
  descuento: number;
  notas: string | null;
  cliente: {
    id: string;
    nombre: string;
    tipo: string;
    telefono: string | null;
    email: string | null;
  } | null;
  productos: Array<{
    variedadId: string;
    cantidad: number;
    precioUnitario: number;
    subtotal: number;
  }>;
}

export function usePedidosContabilidad() {
  const [pedidos, setPedidos] = useState<PedidoContabilidad[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPedidos = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabaseAdmin
      .from('ventas')
      .select(`
        id,
        fecha,
        total,
        estado,
        metodo_pago,
        descuento,
        notas,
        productos,
        clientes (
          id,
          nombre,
          tipo,
          telefono,
          email
        )
      `)
      .order('fecha', { ascending: false });

    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }

    const mapped: PedidoContabilidad[] = (data ?? []).map((row: any) => ({
      id: row.id,
      fecha: row.fecha,
      total: Number(row.total),
      estado: row.estado,
      metodo_pago: row.metodo_pago,
      descuento: Number(row.descuento ?? 0),
      notas: row.notas,
      cliente: row.clientes ?? null,
      productos: Array.isArray(row.productos) ? row.productos : [],
    }));

    setPedidos(mapped);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchPedidos();

    // Suscripción realtime a nuevos pedidos/ventas
    const channel = supabaseAdmin
      .channel('contabilidad-ventas')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'ventas' },
        () => {
          // Re-fetch para obtener el JOIN completo con clientes
          fetchPedidos();
        }
      )
      .subscribe();

    return () => {
      supabaseAdmin.removeChannel(channel);
    };
  }, [fetchPedidos]);

  return { pedidos, loading, error, refetch: fetchPedidos };
}
