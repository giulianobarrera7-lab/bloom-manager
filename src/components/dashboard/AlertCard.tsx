import { cn } from '@/lib/utils';
import { AlertTriangle, Clock, Package, Leaf } from 'lucide-react';

interface Alert {
  id: string;
  type: 'stock' | 'cosecha' | 'tarea' | 'general';
  message: string;
  priority: 'alta' | 'media' | 'baja';
}

interface AlertCardProps {
  alerts: Alert[];
}

const alertIcons = {
  stock: Package,
  cosecha: Leaf,
  tarea: Clock,
  general: AlertTriangle,
};

const priorityColors = {
  alta: 'border-l-destructive bg-destructive/5',
  media: 'border-l-amber-500 bg-amber-500/5',
  baja: 'border-l-primary bg-primary/5',
};

export function AlertCard({ alerts }: AlertCardProps) {
  if (alerts.length === 0) {
    return (
      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-primary" />
          Alertas
        </h3>
        <p className="text-sm text-muted-foreground text-center py-4">
          ¡Todo en orden! No hay alertas pendientes.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl p-6 border border-border">
      <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
        <AlertTriangle className="h-5 w-5 text-primary" />
        Alertas ({alerts.length})
      </h3>
      <div className="space-y-3 max-h-64 overflow-y-auto">
        {alerts.map((alert) => {
          const Icon = alertIcons[alert.type];
          return (
            <div
              key={alert.id}
              className={cn(
                'p-3 rounded-lg border-l-4 flex items-start gap-3',
                priorityColors[alert.priority]
              )}
            >
              <Icon className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <p className="text-sm text-card-foreground">{alert.message}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
