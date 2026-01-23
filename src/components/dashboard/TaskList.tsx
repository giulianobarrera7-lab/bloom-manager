import { format, isToday, isTomorrow, isPast } from 'date-fns';
import { es } from 'date-fns/locale';
import { CheckCircle2, Circle, Clock, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tarea } from '@/lib/storage';
import { Button } from '@/components/ui/button';

interface TaskListProps {
  tasks: Tarea[];
  onToggleComplete: (id: string) => void;
}

const priorityColors = {
  alta: 'text-destructive',
  media: 'text-amber-600',
  baja: 'text-primary',
};

export function TaskList({ tasks, onToggleComplete }: TaskListProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return 'Hoy';
    if (isTomorrow(date)) return 'Mañana';
    return format(date, 'dd MMM', { locale: es });
  };

  const pendingTasks = tasks
    .filter(t => t.estado !== 'completada')
    .sort((a, b) => new Date(a.fechaLimite).getTime() - new Date(b.fechaLimite).getTime())
    .slice(0, 5);

  if (pendingTasks.length === 0) {
    return (
      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          Tareas Pendientes
        </h3>
        <p className="text-sm text-muted-foreground text-center py-4">
          ¡Excelente! No hay tareas pendientes.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl p-6 border border-border">
      <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
        <Clock className="h-5 w-5 text-primary" />
        Tareas Pendientes ({pendingTasks.length})
      </h3>
      <div className="space-y-3">
        {pendingTasks.map((task) => {
          const isOverdue = isPast(new Date(task.fechaLimite)) && task.estado !== 'completada';
          
          return (
            <div
              key={task.id}
              className={cn(
                'flex items-start gap-3 p-3 rounded-lg bg-accent/50 hover:bg-accent transition-colors',
                isOverdue && 'bg-destructive/5'
              )}
            >
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 p-0 flex-shrink-0"
                onClick={() => onToggleComplete(task.id)}
              >
                {task.estado === 'completada' ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : (
                  <Circle className="h-5 w-5 text-muted-foreground" />
                )}
              </Button>
              <div className="flex-1 min-w-0">
                <p className={cn(
                  'text-sm font-medium text-card-foreground',
                  task.estado === 'completada' && 'line-through text-muted-foreground'
                )}>
                  {task.descripcion}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={cn('text-xs', priorityColors[task.prioridad])}>
                    {task.prioridad.charAt(0).toUpperCase() + task.prioridad.slice(1)}
                  </span>
                  <span className="text-xs text-muted-foreground">•</span>
                  <span className={cn(
                    'text-xs',
                    isOverdue ? 'text-destructive font-medium' : 'text-muted-foreground'
                  )}>
                    {isOverdue && <AlertCircle className="h-3 w-3 inline mr-1" />}
                    {formatDate(task.fechaLimite)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
