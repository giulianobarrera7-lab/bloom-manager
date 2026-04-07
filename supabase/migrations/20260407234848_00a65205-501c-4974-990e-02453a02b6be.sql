CREATE TABLE public.campanas_enviadas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  promocion_id UUID REFERENCES public.promociones(id) ON DELETE SET NULL,
  titulo_promocion TEXT NOT NULL,
  canal TEXT NOT NULL DEFAULT 'whatsapp',
  cantidad_clientes INTEGER NOT NULL DEFAULT 0,
  segmento_destino TEXT NOT NULL DEFAULT 'todos',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.campanas_enviadas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access to campanas_enviadas"
ON public.campanas_enviadas
FOR ALL
USING (true)
WITH CHECK (true);