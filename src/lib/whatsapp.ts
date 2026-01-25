import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Venta, Cliente, Variedad, ConfigNegocio } from './storage';

interface WhatsAppMessageData {
  venta: Venta;
  cliente: Cliente;
  variedades: Variedad[];
  config: ConfigNegocio;
}

export function generateWhatsAppMessage(data: WhatsAppMessageData): string {
  const { venta, cliente, variedades, config } = data;
  
  const fechaFormateada = format(new Date(venta.fecha), "dd 'de' MMMM 'de' yyyy", { locale: es });
  
  // Build product list
  const productosText = venta.productos.map(p => {
    const variedad = variedades.find(v => v.id === p.variedadId);
    const unidad = variedad?.unidad === 'kg' ? 'kg' : 'un.';
    return `  • ${variedad?.nombre || 'Producto'}: ${p.cantidad} ${unidad} x $${p.precioUnitario.toLocaleString('es-AR')} = $${p.subtotal.toLocaleString('es-AR')}`;
  }).join('\n');

  const subtotal = venta.productos.reduce((sum, p) => sum + p.subtotal, 0);
  const descuentoMonto = subtotal * (venta.descuento / 100);

  let message = `🌱 *${config.nombre || 'HydroGest'}*\n`;
  message += `━━━━━━━━━━━━━━━━━━━━\n\n`;
  message += `📋 *COMPROBANTE DE VENTA*\n`;
  message += `📅 Fecha: ${fechaFormateada}\n`;
  message += `🔢 N°: ${venta.id.split('-')[0]}\n\n`;
  message += `👤 *Cliente:* ${cliente.nombre}\n\n`;
  message += `📦 *Detalle:*\n`;
  message += `${productosText}\n\n`;
  
  if (venta.descuento > 0) {
    message += `💰 Subtotal: $${subtotal.toLocaleString('es-AR')}\n`;
    message += `🏷️ Descuento (${venta.descuento}%): -$${descuentoMonto.toLocaleString('es-AR')}\n`;
  }
  
  message += `━━━━━━━━━━━━━━━━━━━━\n`;
  message += `💵 *TOTAL: $${venta.total.toLocaleString('es-AR')}*\n`;
  message += `━━━━━━━━━━━━━━━━━━━━\n\n`;
  message += `✅ ¡Gracias por su compra!\n`;
  
  if (config.telefono) {
    message += `📞 Contacto: ${config.telefono}\n`;
  }

  return message;
}

export function getWhatsAppUrl(phoneNumber: string | undefined, message: string): string {
  // Clean phone number (remove spaces, dashes, etc.)
  let cleanPhone = phoneNumber?.replace(/[\s\-\(\)]/g, '') || '';
  
  // Add country code if not present (default Argentina)
  if (cleanPhone && !cleanPhone.startsWith('+') && !cleanPhone.startsWith('54')) {
    cleanPhone = '54' + cleanPhone;
  }
  
  // Remove the + if present
  cleanPhone = cleanPhone.replace('+', '');
  
  const encodedMessage = encodeURIComponent(message);
  
  // If we have a phone number, send directly to that number
  if (cleanPhone) {
    return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
  }
  
  // Otherwise, just open WhatsApp with the message (user selects contact)
  return `https://wa.me/?text=${encodedMessage}`;
}

export function shareViaWhatsApp(data: WhatsAppMessageData): void {
  const message = generateWhatsAppMessage(data);
  const phone = data.cliente.whatsapp || data.cliente.telefono;
  const url = getWhatsAppUrl(phone, message);
  window.open(url, '_blank');
}
