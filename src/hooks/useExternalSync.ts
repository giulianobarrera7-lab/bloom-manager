import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

const SYNC_URL = 'https://neuqu-n-fresh-greens.onrender.com/pedidos/sync';
const SYNC_INTERVAL_MS = 3 * 60 * 1000; // 3 minutes

interface PedidoExterno {
  id_pedido_origen: string;
  cliente_nombre: string;
  cliente_telefono: string;
  cliente_email?: string;
  cliente_direccion?: string;
  productos: Array<{
    nombre: string;
    cantidad: number;
    precio_unitario: number;
    subtotal: number;
    variedad_id?: string;
  }>;
  total: number;
  fecha: string;
  metodo_pago?: string;
  notas?: string;
}

export function useExternalSync() {
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const syncPedidos = useCallback(async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncError(null);

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      const response = await fetch(SYNC_URL, { signal: controller.signal });
      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`API respondió con status ${response.status}`);
      }

      const pedidos: PedidoExterno[] = await response.json();

      if (!Array.isArray(pedidos)) {
        throw new Error('Formato de respuesta inválido');
      }

      // Fetch existing clients
      const { data: existingClientes } = await supabase
        .from('clientes')
        .select('id, telefono');

      // Fetch existing ventas to check id_pedido_origen in notas
      const { data: existingVentas } = await supabase
        .from('ventas')
        .select('id, notas');

      const clientesByTelefono = new Map<string, string>();
      (existingClientes ?? []).forEach((c) => {
        if (c.telefono) clientesByTelefono.set(c.telefono, c.id);
      });

      const existingOrigenIds = new Set<string>();
      (existingVentas ?? []).forEach((v) => {
        if (v.notas && v.notas.startsWith('SYNC:')) {
          existingOrigenIds.add(v.notas.split('SYNC:')[1].split('|')[0]);
        }
      });

      let newClientes = 0;
      let newVentas = 0;

      for (const pedido of pedidos) {
        if (!pedido.id_pedido_origen || !pedido.cliente_telefono) continue;

        // Skip already synced
        if (existingOrigenIds.has(pedido.id_pedido_origen)) continue;

        // Find or create client
        let clienteId = clientesByTelefono.get(pedido.cliente_telefono);

        if (!clienteId) {
          const { data: newCliente, error: clienteError } = await supabase
            .from('clientes')
            .insert({
              nombre: pedido.cliente_nombre || 'Cliente externo',
              tipo: 'particular',
              telefono: pedido.cliente_telefono,
              email: pedido.cliente_email || null,
              direccion: pedido.cliente_direccion || null,
              whatsapp: pedido.cliente_telefono,
              condicion_pago: 'efectivo',
              descuento: 0,
              estado: 'activo',
            })
            .select('id')
            .single();

          if (clienteError || !newCliente) {
            console.error('Error creando cliente:', clienteError);
            continue;
          }

          clienteId = newCliente.id;
          clientesByTelefono.set(pedido.cliente_telefono, clienteId);
          newClientes++;
        }

        // Create sale
        const productos = (pedido.productos ?? []).map((p) => ({
          variedadId: p.variedad_id || '',
          cantidad: p.cantidad,
          precioUnitario: p.precio_unitario,
          subtotal: p.subtotal ?? p.cantidad * p.precio_unitario,
        }));

        const notaSync = `SYNC:${pedido.id_pedido_origen}|${pedido.notas || ''}`;

        const { error: ventaError } = await supabase.from('ventas').insert({
          cliente_id: clienteId,
          fecha: pedido.fecha || new Date().toISOString().split('T')[0],
          productos: productos as any,
          total: pedido.total ?? 0,
          metodo_pago: pedido.metodo_pago || 'efectivo',
          estado: 'pendiente',
          descuento: 0,
          notas: notaSync,
        });

        if (ventaError) {
          console.error('Error creando venta:', ventaError);
          continue;
        }

        existingOrigenIds.add(pedido.id_pedido_origen);
        newVentas++;
      }

      if (newClientes > 0 || newVentas > 0) {
        console.log(`Sync completada: ${newClientes} clientes, ${newVentas} ventas nuevas`);
      }

      setLastSync(new Date());
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setSyncError('Timeout: la API no respondió a tiempo');
      } else {
        setSyncError(err.message || 'Error de sincronización');
      }
      console.error('Sync error:', err);
      // Still update lastSync attempt time
      setLastSync(new Date());
    } finally {
      setIsSyncing(false);
    }
  }, [isSyncing]);

  useEffect(() => {
    // Initial sync on mount
    syncPedidos();

    // Set up interval
    intervalRef.current = setInterval(syncPedidos, SYNC_INTERVAL_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { lastSync, isSyncing, syncError, syncNow: syncPedidos };
}
