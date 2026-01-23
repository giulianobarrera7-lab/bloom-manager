import { useState, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import { Plus, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Leaf, Package, CheckCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Tarea } from '@/lib/storage';
import { useTareas, useLotes, useVariedades } from '@/hooks/useStorage';
import { useToast } from '@/hooks/use-toast';

const prioridadColors = {
  alta: 'bg-destructive/10 text-destructive border-destructive/20',
  media: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  baja: 'bg-primary/10 text-primary border-primary/20',
};

export function CalendarioPage() {
  const { tareas, addTarea, updateTarea } = useTareas();
  const { lotes } = useLotes();
  const { variedades } = useVariedades();
  const { toast } = useToast();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [form, setForm] = useState({
    descripcion: '',
    fechaLimite: format(new Date(), 'yyyy-MM-dd'),
    prioridad: 'media' as Tarea['prioridad'],
    loteId: '',
  });

  const resetForm = () => {
    setForm({
      descripcion: '',
      fechaLimite: format(new Date(), 'yyyy-MM-dd'),
      prioridad: 'media',
      loteId: '',
    });
  };

  const handleSave = () => {
    if (!form.descripcion) {
      toast({ title: 'Error', description: 'La descripción es requerida', variant: 'destructive' });
      return;
    }

    addTarea({
      ...form,
      fechaLimite: new Date(form.fechaLimite).toISOString(),
      estado: 'pendiente',
      loteId: form.loteId || undefined,
    });
    
    toast({ title: 'Tarea creada', description: 'La tarea ha sido agregada al calendario' });
    setDialogOpen(false);
    resetForm();
  };

  const handleToggleComplete = (id: string) => {
    const tarea = tareas.find(t => t.id === id);
    if (tarea) {
      updateTarea(id, { estado: tarea.estado === 'completada' ? 'pendiente' : 'completada' });
    }
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get first day of week offset
  const firstDayOffset = monthStart.getDay();
  const emptyDays = Array.from({ length: firstDayOffset }, (_, i) => i);

  const getEventsForDay = (date: Date) => {
    const events: Array<{ type: 'tarea' | 'cosecha' | 'siembra'; label: string; priority?: string; id?: string }> = [];

    // Tareas
    tareas
      .filter(t => isSameDay(new Date(t.fechaLimite), date))
      .forEach(t => {
        events.push({ type: 'tarea', label: t.descripcion, priority: t.prioridad, id: t.id });
      });

    // Cosechas estimadas
    lotes
      .filter(l => isSameDay(new Date(l.fechaEstimadaCosecha), date) && l.estado !== 'cosechado' && l.estado !== 'vendido')
      .forEach(l => {
        const variedad = variedades.find(v => v.id === l.variedadId);
        events.push({ type: 'cosecha', label: `Cosecha: ${variedad?.nombre || 'Lote'}` });
      });

    // Siembras
    lotes
      .filter(l => isSameDay(new Date(l.fechaSiembra), date))
      .forEach(l => {
        const variedad = variedades.find(v => v.id === l.variedadId);
        events.push({ type: 'siembra', label: `Siembra: ${variedad?.nombre || 'Lote'}` });
      });

    return events;
  };

  const selectedDayEvents = useMemo(() => {
    if (!selectedDate) return [];
    return getEventsForDay(selectedDate);
  }, [selectedDate, tareas, lotes, variedades]);

  const pendingTasks = tareas.filter(t => t.estado !== 'completada').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Calendario</h1>
          <p className="text-muted-foreground">Gestiona tareas, siembras y cosechas</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nueva Tarea
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Nueva Tarea</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Descripción *</Label>
                <Textarea
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  placeholder="Describe la tarea..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Fecha Límite</Label>
                  <Input
                    type="date"
                    value={form.fechaLimite}
                    onChange={(e) => setForm({ ...form, fechaLimite: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Prioridad</Label>
                  <Select value={form.prioridad} onValueChange={(v: Tarea['prioridad']) => setForm({ ...form, prioridad: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="baja">Baja</SelectItem>
                      <SelectItem value="media">Media</SelectItem>
                      <SelectItem value="alta">Alta</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Asociar a Lote (opcional)</Label>
                <Select value={form.loteId} onValueChange={(v) => setForm({ ...form, loteId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar lote" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Ninguno</SelectItem>
                    {lotes.filter(l => l.estado !== 'vendido').map(l => {
                      const variedad = variedades.find(v => v.id === l.variedadId);
                      return (
                        <SelectItem key={l.id} value={l.id}>
                          {variedad?.nombre} - {l.ubicacion}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>Cancelar</Button>
              <Button onClick={handleSave}>Crear Tarea</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Pending tasks count */}
      {pendingTasks > 0 && (
        <div className="flex items-center gap-3 p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg">
          <Clock className="h-5 w-5 text-amber-600" />
          <span className="text-amber-600 font-medium">
            {pendingTasks} {pendingTasks === 1 ? 'tarea pendiente' : 'tareas pendientes'}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2 bg-card rounded-xl border border-border p-6">
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-6">
            <Button variant="ghost" size="icon" onClick={() => setCurrentDate(subMonths(currentDate, 1))}>
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <h2 className="text-lg font-semibold text-card-foreground">
              {format(currentDate, 'MMMM yyyy', { locale: es }).charAt(0).toUpperCase() + format(currentDate, 'MMMM yyyy', { locale: es }).slice(1)}
            </h2>
            <Button variant="ghost" size="icon" onClick={() => setCurrentDate(addMonths(currentDate, 1))}>
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
              <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty cells for offset */}
            {emptyDays.map(i => (
              <div key={`empty-${i}`} className="h-20 rounded-lg" />
            ))}
            
            {/* Days */}
            {daysInMonth.map(day => {
              const events = getEventsForDay(day);
              const isToday = isSameDay(day, new Date());
              const isSelected = selectedDate && isSameDay(day, selectedDate);

              return (
                <button
                  key={day.toString()}
                  onClick={() => setSelectedDate(day)}
                  className={cn(
                    'h-20 p-1 rounded-lg text-left transition-colors border',
                    isToday && 'border-primary',
                    isSelected && 'bg-primary/10 border-primary',
                    !isToday && !isSelected && 'border-transparent hover:bg-accent/50'
                  )}
                >
                  <span className={cn(
                    'text-sm font-medium',
                    isToday ? 'text-primary' : 'text-card-foreground'
                  )}>
                    {format(day, 'd')}
                  </span>
                  <div className="mt-1 space-y-0.5 overflow-hidden">
                    {events.slice(0, 2).map((event, i) => (
                      <div
                        key={i}
                        className={cn(
                          'text-xs px-1 py-0.5 rounded truncate',
                          event.type === 'tarea' && 'bg-amber-500/20 text-amber-700',
                          event.type === 'cosecha' && 'bg-emerald-500/20 text-emerald-700',
                          event.type === 'siembra' && 'bg-primary/20 text-primary'
                        )}
                      >
                        {event.label}
                      </div>
                    ))}
                    {events.length > 2 && (
                      <div className="text-xs text-muted-foreground px-1">
                        +{events.length - 2} más
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex gap-4 mt-4 pt-4 border-t border-border">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-amber-500/50" />
              <span className="text-xs text-muted-foreground">Tareas</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-emerald-500/50" />
              <span className="text-xs text-muted-foreground">Cosechas</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-primary/50" />
              <span className="text-xs text-muted-foreground">Siembras</span>
            </div>
          </div>
        </div>

        {/* Selected Day Events */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-primary" />
            {selectedDate 
              ? format(selectedDate, "d 'de' MMMM", { locale: es })
              : 'Selecciona un día'
            }
          </h3>

          {!selectedDate ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Haz clic en un día para ver sus eventos
            </p>
          ) : selectedDayEvents.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No hay eventos para este día
            </p>
          ) : (
            <div className="space-y-3">
              {selectedDayEvents.map((event, i) => (
                <div
                  key={i}
                  className={cn(
                    'p-3 rounded-lg border',
                    event.type === 'tarea' && 'bg-amber-500/5 border-amber-500/20',
                    event.type === 'cosecha' && 'bg-emerald-500/5 border-emerald-500/20',
                    event.type === 'siembra' && 'bg-primary/5 border-primary/20'
                  )}
                >
                  <div className="flex items-start gap-3">
                    {event.type === 'tarea' && <Clock className="h-4 w-4 text-amber-600 mt-0.5" />}
                    {event.type === 'cosecha' && <Leaf className="h-4 w-4 text-emerald-600 mt-0.5" />}
                    {event.type === 'siembra' && <Package className="h-4 w-4 text-primary mt-0.5" />}
                    <div className="flex-1">
                      <p className="text-sm font-medium text-card-foreground">{event.label}</p>
                      {event.priority && (
                        <Badge variant="outline" className={cn('text-xs mt-1', prioridadColors[event.priority as keyof typeof prioridadColors])}>
                          {event.priority.charAt(0).toUpperCase() + event.priority.slice(1)}
                        </Badge>
                      )}
                    </div>
                    {event.type === 'tarea' && event.id && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => handleToggleComplete(event.id!)}
                      >
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
