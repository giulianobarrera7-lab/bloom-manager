import { useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { DashboardPage } from '@/components/pages/DashboardPage';
import { ProduccionPage } from '@/components/pages/ProduccionPage';
import { VentasPage } from '@/components/pages/VentasPage';
import { ClientesPage } from '@/components/pages/ClientesPage';
import { InventarioPage } from '@/components/pages/InventarioPage';
import { GastosPage } from '@/components/pages/GastosPage';
import { ContabilidadPage } from '@/components/pages/ContabilidadPage';
import { ReportesPage } from '@/components/pages/ReportesPage';
import { MarketingPage } from '@/components/pages/MarketingPage';
import { CalendarioPage } from '@/components/pages/CalendarioPage';
import { ConfiguracionPage } from '@/components/pages/ConfiguracionPage';

const Index = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardPage />;
      case 'produccion': return <ProduccionPage />;
      case 'ventas': return <VentasPage />;
      case 'clientes': return <ClientesPage />;
      case 'inventario': return <InventarioPage />;
      case 'gastos': return <GastosPage />;
      case 'contabilidad': return <ContabilidadPage />;
      case 'reportes': return <ReportesPage />;
      case 'marketing': return <MarketingPage />;
      case 'calendario': return <CalendarioPage />;
      case 'configuracion': return <ConfiguracionPage />;
      default: return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen flex w-full bg-background">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 p-4 lg:p-8 lg:ml-0 pt-16 lg:pt-8 overflow-auto">
        <div className="max-w-7xl mx-auto">
          {renderPage()}
        </div>
      </main>
    </div>
  );
};

export default Index;
