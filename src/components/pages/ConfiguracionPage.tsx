import { useState } from 'react';
import { Settings, Building, Download, Upload, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useConfig } from '@/hooks/useStorage';
import { exportAllData, importAllData } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';
import { StockPreciosCard } from '@/components/configuracion/StockPreciosCard';

export function ConfiguracionPage() {
  const { config, updateConfig } = useConfig();
  const { toast } = useToast();
  
  const [form, setForm] = useState({
    nombre: config.nombre || '',
    direccion: config.direccion || '',
    telefono: config.telefono || '',
    email: config.email || '',
    sitioWeb: config.sitioWeb || '',
    cuit: config.cuit || '',
    condicionIva: config.condicionIva || '',
    moneda: config.moneda || 'ARS',
  });

  const handleSave = () => {
    updateConfig(form);
    toast({ title: 'Configuración guardada', description: 'Los cambios han sido guardados' });
  };

  const handleExport = () => {
    const data = exportAllData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hydrogest-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: 'Datos exportados', description: 'El archivo de respaldo ha sido descargado' });
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (importAllData(content)) {
        toast({ title: 'Datos importados', description: 'Los datos han sido restaurados correctamente' });
        window.location.reload();
      } else {
        toast({ title: 'Error', description: 'No se pudieron importar los datos', variant: 'destructive' });
      }
    };
    reader.readAsText(file);
  };

  const handleClearData = () => {
    localStorage.clear();
    toast({ title: 'Datos eliminados', description: 'Todos los datos han sido eliminados' });
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Configuración</h1>
        <p className="text-muted-foreground">Configura los datos de tu negocio</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Business Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5 text-primary" />
              Datos del Negocio
            </CardTitle>
            <CardDescription>Información que aparecerá en facturas y reportes</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Nombre del Emprendimiento</Label>
              <Input
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                placeholder="Mi Cultivo Hidropónico"
              />
            </div>
            <div className="space-y-2">
              <Label>Dirección</Label>
              <Input
                value={form.direccion}
                onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                placeholder="Calle, número, ciudad"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Teléfono</Label>
                <Input
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  placeholder="11-1234-5678"
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="contacto@ejemplo.com"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Sitio Web</Label>
              <Input
                value={form.sitioWeb}
                onChange={(e) => setForm({ ...form, sitioWeb: e.target.value })}
                placeholder="www.ejemplo.com"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>CUIT</Label>
                <Input
                  value={form.cuit}
                  onChange={(e) => setForm({ ...form, cuit: e.target.value })}
                  placeholder="00-00000000-0"
                />
              </div>
              <div className="space-y-2">
                <Label>Condición IVA</Label>
                <Input
                  value={form.condicionIva}
                  onChange={(e) => setForm({ ...form, condicionIva: e.target.value })}
                  placeholder="Monotributo"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Moneda</Label>
              <Select value={form.moneda} onValueChange={(v) => setForm({ ...form, moneda: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ARS">Peso Argentino (ARS)</SelectItem>
                  <SelectItem value="USD">Dólar (USD)</SelectItem>
                  <SelectItem value="EUR">Euro (EUR)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSave} className="w-full">
              Guardar Cambios
            </Button>
          </CardContent>
        </Card>

        {/* Backup & Restore */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              Respaldo de Datos
            </CardTitle>
            <CardDescription>Exporta e importa todos los datos de tu sistema</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 bg-accent/30 rounded-lg space-y-3">
              <h4 className="font-medium text-card-foreground">Exportar Datos</h4>
              <p className="text-sm text-muted-foreground">
                Descarga un archivo JSON con todos tus datos para respaldo
              </p>
              <Button variant="outline" onClick={handleExport} className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Descargar Respaldo
              </Button>
            </div>

            <div className="p-4 bg-accent/30 rounded-lg space-y-3">
              <h4 className="font-medium text-card-foreground">Importar Datos</h4>
              <p className="text-sm text-muted-foreground">
                Restaura datos desde un archivo de respaldo
              </p>
              <div className="relative">
                <Input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <Button variant="outline" className="w-full pointer-events-none">
                  <Upload className="h-4 w-4 mr-2" />
                  Seleccionar Archivo
                </Button>
              </div>
            </div>

            <div className="p-4 bg-destructive/10 rounded-lg space-y-3 border border-destructive/20">
              <h4 className="font-medium text-destructive flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Zona de Peligro
              </h4>
              <p className="text-sm text-muted-foreground">
                Eliminar todos los datos. Esta acción no se puede deshacer.
              </p>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full">
                    Eliminar Todos los Datos
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta acción eliminará permanentemente todos los datos de tu sistema: 
                      variedades, lotes, clientes, ventas, gastos y tareas. 
                      Te recomendamos hacer un respaldo antes de continuar.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleClearData} className="bg-destructive text-destructive-foreground">
                      Sí, eliminar todo
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>

            <div className="text-center pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Los datos se almacenan localmente en tu navegador
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stock & Precios API */}
      <StockPreciosCard />
    </div>
  );
}
