export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      campanas_enviadas: {
        Row: {
          canal: string
          cantidad_clientes: number
          created_at: string
          id: string
          promocion_id: string | null
          segmento_destino: string
          titulo_promocion: string
        }
        Insert: {
          canal?: string
          cantidad_clientes?: number
          created_at?: string
          id?: string
          promocion_id?: string | null
          segmento_destino?: string
          titulo_promocion: string
        }
        Update: {
          canal?: string
          cantidad_clientes?: number
          created_at?: string
          id?: string
          promocion_id?: string | null
          segmento_destino?: string
          titulo_promocion?: string
        }
        Relationships: [
          {
            foreignKeyName: "campanas_enviadas_promocion_id_fkey"
            columns: ["promocion_id"]
            isOneToOne: false
            referencedRelation: "promociones"
            referencedColumns: ["id"]
          },
        ]
      }
      clientes: {
        Row: {
          condicion_pago: string
          created_at: string
          cuit: string | null
          descuento: number
          direccion: string | null
          email: string | null
          estado: string
          id: string
          nombre: string
          notas: string | null
          telefono: string | null
          tipo: string
          updated_at: string
          whatsapp: string | null
        }
        Insert: {
          condicion_pago?: string
          created_at?: string
          cuit?: string | null
          descuento?: number
          direccion?: string | null
          email?: string | null
          estado?: string
          id?: string
          nombre: string
          notas?: string | null
          telefono?: string | null
          tipo: string
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          condicion_pago?: string
          created_at?: string
          cuit?: string | null
          descuento?: number
          direccion?: string | null
          email?: string | null
          estado?: string
          id?: string
          nombre?: string
          notas?: string | null
          telefono?: string | null
          tipo?: string
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      config_negocio: {
        Row: {
          condicion_iva: string | null
          created_at: string
          cuit: string | null
          direccion: string | null
          email: string | null
          formato_fecha: string
          id: string
          logo: string | null
          moneda: string
          nombre: string
          sitio_web: string | null
          telefono: string | null
          updated_at: string
        }
        Insert: {
          condicion_iva?: string | null
          created_at?: string
          cuit?: string | null
          direccion?: string | null
          email?: string | null
          formato_fecha?: string
          id?: string
          logo?: string | null
          moneda?: string
          nombre?: string
          sitio_web?: string | null
          telefono?: string | null
          updated_at?: string
        }
        Update: {
          condicion_iva?: string | null
          created_at?: string
          cuit?: string | null
          direccion?: string | null
          email?: string | null
          formato_fecha?: string
          id?: string
          logo?: string | null
          moneda?: string
          nombre?: string
          sitio_web?: string | null
          telefono?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      gastos: {
        Row: {
          categoria: string
          comprobante: string | null
          created_at: string
          descripcion: string
          fecha: string
          id: string
          lote_id: string | null
          metodo_pago: string
          monto: number
          proveedor: string | null
          recurrente: boolean
          updated_at: string
        }
        Insert: {
          categoria: string
          comprobante?: string | null
          created_at?: string
          descripcion: string
          fecha: string
          id?: string
          lote_id?: string | null
          metodo_pago?: string
          monto?: number
          proveedor?: string | null
          recurrente?: boolean
          updated_at?: string
        }
        Update: {
          categoria?: string
          comprobante?: string | null
          created_at?: string
          descripcion?: string
          fecha?: string
          id?: string
          lote_id?: string | null
          metodo_pago?: string
          monto?: number
          proveedor?: string | null
          recurrente?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gastos_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
        ]
      }
      insumos: {
        Row: {
          categoria: string
          costo_por_unidad: number
          created_at: string
          id: string
          nombre: string
          proveedor: string | null
          stock_actual: number
          stock_minimo: number
          ultima_compra: string | null
          unidad_medida: string
          updated_at: string
        }
        Insert: {
          categoria: string
          costo_por_unidad?: number
          created_at?: string
          id?: string
          nombre: string
          proveedor?: string | null
          stock_actual?: number
          stock_minimo?: number
          ultima_compra?: string | null
          unidad_medida: string
          updated_at?: string
        }
        Update: {
          categoria?: string
          costo_por_unidad?: number
          created_at?: string
          id?: string
          nombre?: string
          proveedor?: string | null
          stock_actual?: number
          stock_minimo?: number
          ultima_compra?: string | null
          unidad_medida?: string
          updated_at?: string
        }
        Relationships: []
      }
      lotes: {
        Row: {
          cantidad_cosechada: number | null
          cantidad_plantada: number
          created_at: string
          estado: string
          fecha_estimada_cosecha: string
          fecha_siembra: string
          id: string
          notas: string | null
          ubicacion: string
          updated_at: string
          variedad_id: string
        }
        Insert: {
          cantidad_cosechada?: number | null
          cantidad_plantada?: number
          created_at?: string
          estado?: string
          fecha_estimada_cosecha: string
          fecha_siembra: string
          id?: string
          notas?: string | null
          ubicacion?: string
          updated_at?: string
          variedad_id: string
        }
        Update: {
          cantidad_cosechada?: number | null
          cantidad_plantada?: number
          created_at?: string
          estado?: string
          fecha_estimada_cosecha?: string
          fecha_siembra?: string
          id?: string
          notas?: string | null
          ubicacion?: string
          updated_at?: string
          variedad_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lotes_variedad_id_fkey"
            columns: ["variedad_id"]
            isOneToOne: false
            referencedRelation: "variedades"
            referencedColumns: ["id"]
          },
        ]
      }
      movimientos_inventario: {
        Row: {
          cantidad: number
          costo: number | null
          created_at: string
          fecha: string
          id: string
          insumo_id: string
          lote_id: string | null
          motivo: string
          tipo: string
        }
        Insert: {
          cantidad: number
          costo?: number | null
          created_at?: string
          fecha: string
          id?: string
          insumo_id: string
          lote_id?: string | null
          motivo?: string
          tipo: string
        }
        Update: {
          cantidad?: number
          costo?: number | null
          created_at?: string
          fecha?: string
          id?: string
          insumo_id?: string
          lote_id?: string | null
          motivo?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "movimientos_inventario_insumo_id_fkey"
            columns: ["insumo_id"]
            isOneToOne: false
            referencedRelation: "insumos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_inventario_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
        ]
      }
      promociones: {
        Row: {
          created_at: string
          descripcion: string
          estado: string
          fecha_fin: string
          fecha_inicio: string
          id: string
          imagen: string | null
          productos_ids: string[] | null
          segmento_clientes: string[] | null
          tipo: string
          titulo: string
          updated_at: string
          valor_descuento: number | null
        }
        Insert: {
          created_at?: string
          descripcion: string
          estado?: string
          fecha_fin: string
          fecha_inicio: string
          id?: string
          imagen?: string | null
          productos_ids?: string[] | null
          segmento_clientes?: string[] | null
          tipo?: string
          titulo: string
          updated_at?: string
          valor_descuento?: number | null
        }
        Update: {
          created_at?: string
          descripcion?: string
          estado?: string
          fecha_fin?: string
          fecha_inicio?: string
          id?: string
          imagen?: string | null
          productos_ids?: string[] | null
          segmento_clientes?: string[] | null
          tipo?: string
          titulo?: string
          updated_at?: string
          valor_descuento?: number | null
        }
        Relationships: []
      }
      tareas: {
        Row: {
          created_at: string
          descripcion: string
          estado: string
          fecha_limite: string
          id: string
          lote_id: string | null
          prioridad: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          descripcion: string
          estado?: string
          fecha_limite: string
          id?: string
          lote_id?: string | null
          prioridad?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          descripcion?: string
          estado?: string
          fecha_limite?: string
          id?: string
          lote_id?: string | null
          prioridad?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tareas_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
        ]
      }
      variedades: {
        Row: {
          costo_produccion: number
          created_at: string
          dias_hasta_cosecha: number
          foto: string | null
          id: string
          nombre: string
          notas: string | null
          precio_venta: number
          tipo_cultivo: string
          unidad: string
          updated_at: string
        }
        Insert: {
          costo_produccion?: number
          created_at?: string
          dias_hasta_cosecha?: number
          foto?: string | null
          id?: string
          nombre: string
          notas?: string | null
          precio_venta?: number
          tipo_cultivo: string
          unidad?: string
          updated_at?: string
        }
        Update: {
          costo_produccion?: number
          created_at?: string
          dias_hasta_cosecha?: number
          foto?: string | null
          id?: string
          nombre?: string
          notas?: string | null
          precio_venta?: number
          tipo_cultivo?: string
          unidad?: string
          updated_at?: string
        }
        Relationships: []
      }
      ventas: {
        Row: {
          cliente_id: string
          created_at: string
          descuento: number
          estado: string
          fecha: string
          id: string
          metodo_pago: string
          notas: string | null
          productos: Json
          total: number
          updated_at: string
        }
        Insert: {
          cliente_id: string
          created_at?: string
          descuento?: number
          estado?: string
          fecha: string
          id?: string
          metodo_pago?: string
          notas?: string | null
          productos?: Json
          total?: number
          updated_at?: string
        }
        Update: {
          cliente_id?: string
          created_at?: string
          descuento?: number
          estado?: string
          fecha?: string
          id?: string
          metodo_pago?: string
          notas?: string | null
          productos?: Json
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ventas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
