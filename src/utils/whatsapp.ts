import type { Language } from '../i18n';
import { TRANSLATIONS } from '../i18n';
import type { Order, OrderType, PaymentMethod } from '../types';

export interface WhatsappOrderItem {
  name: string;
  quantity: number;
  price: number;
}

export interface WhatsappOrderSummary {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  orderType: OrderType;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  items: WhatsappOrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  notes?: string;
}

export function normalizeWhatsappDigits(phone?: string): string {
  if (!phone) return '';
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  // Senegalese mobile typed without the country code (e.g. 77 123 45 67)
  if (/^7\d{8}$/.test(digits)) {
    digits = `221${digits}`;
  }
  if (digits.length < 7 || digits.length > 15) {
    return '';
  }
  return digits;
}

export function sanitizeWhatsappPhoneInput(phone: string): string {
  const trimmed = phone.trim();
  if (!trimmed) return '';
  let cleaned = trimmed.replace(/[\s\-().]/g, '');
  if (cleaned.startsWith('00')) {
    cleaned = `+${cleaned.slice(2)}`;
  }
  if (!/^\+?[0-9]{7,15}$/.test(cleaned)) {
    return '';
  }
  return cleaned.slice(0, 20);
}

export function isValidWhatsappPhoneInput(phone: string): boolean {
  const trimmed = phone.trim();
  if (!trimmed) return true;
  return sanitizeWhatsappPhoneInput(trimmed) !== '';
}

function formatMoney(amount: number, currency: string): string {
  return `${amount.toFixed(2).replace(/\.00$/, '')} ${currency}`;
}

export function buildOrderWhatsappMessage(
  order: WhatsappOrderSummary,
  lang: Language,
): string {
  const t = TRANSLATIONS[lang];
  const currency = t.currency;

  const lines =
    lang === 'ar'
      ? [
          `*طلب جديد — complexe marhaba*`,
          `رقم الطلب: ${order.orderNumber}`,
          `الزبون: ${order.customerName}`,
          `الهاتف: ${order.customerPhone}`,
          `الاستلام: ${order.orderType === 'delivery' ? t.cart.deliveryOption : t.cart.pickupOption}`,
          `العنوان: ${order.deliveryAddress}`,
          ``,
          `*تفاصيل الوجبات:*`,
          ...order.items.map(
            (i) => `- ${i.name} × ${i.quantity} (${formatMoney(i.price * i.quantity, currency)})`,
          ),
          ``,
          `${t.cart.subtotal}: ${formatMoney(order.subtotal, currency)}`,
          `${t.cart.deliveryFee}: ${formatMoney(order.deliveryFee, currency)}`,
          `*${t.cart.total}: ${formatMoney(order.total, currency)}*`,
          `الدفع: ${t.paymentMethods[order.paymentMethod]}${
            order.paymentReference ? ` (${order.paymentReference})` : ''
          }`,
          ...(order.notes ? [`ملاحظات: ${order.notes}`] : []),
        ]
      : lang === 'fr'
        ? [
            `*Nouvelle commande — complexe marhaba*`,
            `Commande : ${order.orderNumber}`,
            `Client : ${order.customerName}`,
            `Téléphone : ${order.customerPhone}`,
            `Réception : ${order.orderType === 'delivery' ? t.cart.deliveryOption : t.cart.pickupOption}`,
            `Adresse : ${order.deliveryAddress}`,
            ``,
            `*Articles :*`,
            ...order.items.map(
              (i) => `- ${i.name} × ${i.quantity} (${formatMoney(i.price * i.quantity, currency)})`,
            ),
            ``,
            `${t.cart.subtotal} : ${formatMoney(order.subtotal, currency)}`,
            `${t.cart.deliveryFee} : ${formatMoney(order.deliveryFee, currency)}`,
            `*${t.cart.total} : ${formatMoney(order.total, currency)}*`,
            `Paiement : ${t.paymentMethods[order.paymentMethod]}${
              order.paymentReference ? ` (${order.paymentReference})` : ''
            }`,
            ...(order.notes ? [`Notes : ${order.notes}`] : []),
          ]
        : [
            `*New Order — complexe marhaba*`,
            `Order: ${order.orderNumber}`,
            `Customer: ${order.customerName}`,
            `Phone: ${order.customerPhone}`,
            `Type: ${order.orderType === 'delivery' ? t.cart.deliveryOption : t.cart.pickupOption}`,
            `Address: ${order.deliveryAddress}`,
            ``,
            `*Items:*`,
            ...order.items.map(
              (i) => `- ${i.name} × ${i.quantity} (${formatMoney(i.price * i.quantity, currency)})`,
            ),
            ``,
            `${t.cart.subtotal}: ${formatMoney(order.subtotal, currency)}`,
            `${t.cart.deliveryFee}: ${formatMoney(order.deliveryFee, currency)}`,
            `*${t.cart.total}: ${formatMoney(order.total, currency)}*`,
            `Payment: ${t.paymentMethods[order.paymentMethod]}${
              order.paymentReference ? ` (${order.paymentReference})` : ''
            }`,
            ...(order.notes ? [`Notes: ${order.notes}`] : []),
          ];

  return lines.join('\n');
}

export function buildAdminCustomerWhatsappMessage(order: Order, lang: Language): string {
  const t = TRANSLATIONS[lang];
  const statusText = t.orderStatuses[order.status];
  const totalText = formatMoney(order.total, t.currency);

  if (lang === 'ar') {
    return [
      `مرحباً ${order.customerName}، معك مطعم complexe marhaba.`,
      `بخصوص طلبك رقم ${order.orderNumber}:`,
      `الحالة الحالية: ${statusText}`,
      `الإجمالي: ${totalText}`,
    ].join('\n');
  }
  if (lang === 'fr') {
    return [
      `Bonjour ${order.customerName}, ici complexe marhaba.`,
      `Concernant votre commande ${order.orderNumber} :`,
      `Statut actuel : ${statusText}`,
      `Total : ${totalText}`,
    ].join('\n');
  }
  return [
    `Hello ${order.customerName}, this is complexe marhaba.`,
    `Regarding your order ${order.orderNumber}:`,
    `Current status: ${statusText}`,
    `Total: ${totalText}`,
  ].join('\n');
}

export function buildWhatsappUrl(phone: string | undefined, message: string): string | null {
  const digits = normalizeWhatsappDigits(phone);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
