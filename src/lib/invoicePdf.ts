import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Venta, Cliente, Variedad, ConfigNegocio } from './storage';

interface InvoiceData {
  venta: Venta;
  cliente: Cliente;
  variedades: Variedad[];
  config: ConfigNegocio;
}

const metodoPagoLabels: Record<string, string> = {
  efectivo: 'Efectivo',
  transferencia: 'Transferencia Bancaria',
  debito: 'Tarjeta de Débito',
  credito: 'Tarjeta de Crédito',
  cuenta_corriente: 'Cuenta Corriente',
};

const estadoLabels: Record<string, string> = {
  pendiente: 'Pendiente de Pago',
  pagado: 'Pagado',
  entregado: 'Entregado',
};

const tipoClienteLabels: Record<string, string> = {
  particular: 'Particular',
  restaurante: 'Restaurante',
  tienda: 'Tienda',
  supermercado: 'Supermercado',
  mayorista: 'Mayorista',
};

export async function generateInvoicePdf(data: InvoiceData): Promise<void> {
  const { venta, cliente, variedades, config } = data;
  const doc = new jsPDF();
  
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let yPos = margin;

  // Colors
  const primaryColor: [number, number, number] = [34, 139, 94]; // Green from design
  const textColor: [number, number, number] = [51, 51, 51];
  const mutedColor: [number, number, number] = [128, 128, 128];

  // Header with business info
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 45, 'F');

  // Business Logo placeholder (text-based)
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text(config.nombre || 'HydroGest', margin, yPos + 10);

  // Invoice title
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('COMPROBANTE DE VENTA', pageWidth - margin, yPos + 5, { align: 'right' });
  
  // Invoice number
  doc.setFontSize(10);
  const invoiceNumber = `N° ${venta.id.split('-')[0]}`;
  doc.text(invoiceNumber, pageWidth - margin, yPos + 12, { align: 'right' });
  
  // Date
  const fechaFormateada = format(new Date(venta.fecha), "dd 'de' MMMM 'de' yyyy", { locale: es });
  doc.text(`Fecha: ${fechaFormateada}`, pageWidth - margin, yPos + 19, { align: 'right' });

  yPos = 55;

  // Business details section
  doc.setTextColor(...textColor);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('DATOS DEL EMISOR', margin, yPos);
  
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...mutedColor);
  yPos += 6;
  
  if (config.direccion) {
    doc.text(`Dirección: ${config.direccion}`, margin, yPos);
    yPos += 5;
  }
  if (config.telefono) {
    doc.text(`Teléfono: ${config.telefono}`, margin, yPos);
    yPos += 5;
  }
  if (config.email) {
    doc.text(`Email: ${config.email}`, margin, yPos);
    yPos += 5;
  }
  if (config.cuit) {
    doc.text(`CUIT: ${config.cuit}`, margin, yPos);
    yPos += 5;
  }
  if (config.condicionIva) {
    doc.text(`Condición IVA: ${config.condicionIva}`, margin, yPos);
    yPos += 5;
  }

  yPos += 8;

  // Client section
  doc.setFillColor(245, 247, 250);
  doc.roundedRect(margin, yPos, pageWidth - (margin * 2), 45, 3, 3, 'F');
  
  yPos += 8;
  doc.setTextColor(...textColor);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('DATOS DEL CLIENTE', margin + 5, yPos);
  
  yPos += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(cliente.nombre, margin + 5, yPos);
  
  yPos += 6;
  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.text(`Tipo: ${tipoClienteLabels[cliente.tipo] || cliente.tipo}`, margin + 5, yPos);
  
  // Client details in two columns
  const clientCol1X = margin + 5;
  const clientCol2X = pageWidth / 2;
  let clientY = yPos + 6;

  if (cliente.direccion) {
    doc.text(`Dirección: ${cliente.direccion}`, clientCol1X, clientY);
  }
  if (cliente.cuit) {
    doc.text(`CUIT/DNI: ${cliente.cuit}`, clientCol2X, clientY);
  }
  clientY += 5;

  if (cliente.telefono) {
    doc.text(`Teléfono: ${cliente.telefono}`, clientCol1X, clientY);
  } else if (cliente.whatsapp) {
    doc.text(`WhatsApp: ${cliente.whatsapp}`, clientCol1X, clientY);
  }
  if (cliente.email) {
    doc.text(`Email: ${cliente.email}`, clientCol2X, clientY);
  }

  yPos += 45;

  // Products table
  yPos += 10;
  doc.setTextColor(...textColor);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('DETALLE DE PRODUCTOS', margin, yPos);
  
  yPos += 5;

  const tableData = venta.productos.map(p => {
    const variedad = variedades.find(v => v.id === p.variedadId);
    return [
      variedad?.nombre || 'Producto',
      `${p.cantidad} ${variedad?.unidad === 'kg' ? 'kg' : 'un.'}`,
      `${config.moneda || '$'} ${p.precioUnitario.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
      `${config.moneda || '$'} ${p.subtotal.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
    ];
  });

  autoTable(doc, {
    startY: yPos,
    head: [['Producto', 'Cantidad', 'Precio Unit.', 'Subtotal']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: textColor,
    },
    alternateRowStyles: {
      fillColor: [250, 250, 250],
    },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { cellWidth: 35, halign: 'center' },
      2: { cellWidth: 40, halign: 'right' },
      3: { cellWidth: 40, halign: 'right' },
    },
    margin: { left: margin, right: margin },
  });

  // Get the final Y position after the table
  const finalY = (doc as any).lastAutoTable.finalY || yPos + 40;
  yPos = finalY + 10;

  // Totals section
  const totalsX = pageWidth - margin - 80;
  const totalsWidth = 80;

  doc.setFillColor(245, 247, 250);
  doc.roundedRect(totalsX - 5, yPos - 3, totalsWidth + 10, 45, 3, 3, 'F');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...mutedColor);

  const subtotal = venta.productos.reduce((sum, p) => sum + p.subtotal, 0);
  const descuentoMonto = subtotal * (venta.descuento / 100);

  doc.text('Subtotal:', totalsX, yPos + 5);
  doc.text(`${config.moneda || '$'} ${subtotal.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`, totalsX + totalsWidth, yPos + 5, { align: 'right' });

  if (venta.descuento > 0) {
    doc.text(`Descuento (${venta.descuento}%):`, totalsX, yPos + 13);
    doc.text(`- ${config.moneda || '$'} ${descuentoMonto.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`, totalsX + totalsWidth, yPos + 13, { align: 'right' });
  }

  // Total
  doc.setDrawColor(...primaryColor);
  doc.line(totalsX, yPos + 22, totalsX + totalsWidth, yPos + 22);
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...primaryColor);
  doc.text('TOTAL:', totalsX, yPos + 32);
  doc.text(`${config.moneda || '$'} ${venta.total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`, totalsX + totalsWidth, yPos + 32, { align: 'right' });

  yPos += 55;

  // Payment info
  doc.setTextColor(...textColor);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('INFORMACIÓN DE PAGO', margin, yPos);
  
  yPos += 7;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...mutedColor);
  doc.text(`Método de Pago: ${metodoPagoLabels[venta.metodoPago] || venta.metodoPago}`, margin, yPos);
  yPos += 5;
  doc.text(`Estado: ${estadoLabels[venta.estado] || venta.estado}`, margin, yPos);

  // Notes (if any)
  if (venta.notas) {
    yPos += 12;
    doc.setTextColor(...textColor);
    doc.setFont('helvetica', 'bold');
    doc.text('NOTAS:', margin, yPos);
    yPos += 5;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...mutedColor);
    
    // Word wrap for notes
    const splitNotes = doc.splitTextToSize(venta.notas, pageWidth - (margin * 2));
    doc.text(splitNotes, margin, yPos);
  }

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 20;
  doc.setDrawColor(220, 220, 220);
  doc.line(margin, footerY - 5, pageWidth - margin, footerY - 5);
  
  doc.setFontSize(8);
  doc.setTextColor(...mutedColor);
  doc.setFont('helvetica', 'italic');
  doc.text('Gracias por su compra', pageWidth / 2, footerY, { align: 'center' });
  
  if (config.sitioWeb) {
    doc.text(config.sitioWeb, pageWidth / 2, footerY + 5, { align: 'center' });
  }

  // Save the PDF
  const fileName = `Factura_${invoiceNumber.replace('N° ', '')}_${cliente.nombre.replace(/\s+/g, '_')}.pdf`;
  doc.save(fileName);
}
