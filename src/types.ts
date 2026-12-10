import type { Timestamp } from 'firebase/firestore';

export type BuiltinMealCategory =
  | 'fast_food'
  | 'pizza'
  | 'tacos'
  | 'dibiterie'
  | 'grills'
  | 'mains'
  | 'burgers'
  | 'seafood'
  | 'appetizers'
  | 'desserts'
  | 'drinks';

export type MealCategory = BuiltinMealCategory | (string & {});

export interface MenuCategory {
  id: string;
  name: string;
  nameFr?: string;
  nameEn?: string;
  sortOrder: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type OrderType = 'delivery' | 'pickup';
export type PaymentMethod = 'cash' | 'electronic';
export type PaymentStatus = 'pending_cash' | 'pending_electronic' | 'paid_electronic' | 'paid_cash';
export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'delivered' | 'cancelled';

export interface Meal {
  id: string;
  name: string;
  description: string;
  category: MealCategory;
  price: number;
  prepMinutes: number;
  calories: number;
  imageKey: string;
  available: boolean;
  featured: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface OrderItem {
  mealId: string;
  name: string;
  price: number;
  quantity: number;
  imageKey?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  orderType: OrderType;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  notes?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AdminNotification {
  id: string;
  orderId: string;
  orderNumber: string;
  type: 'new_order' | 'order_cancelled';
  title: string;
  message: string;
  customerId: string;
  customerName: string;
  paymentMethod: PaymentMethod;
  total: number;
  isRead: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  phone?: string;
  address?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CartItem {
  meal: Meal;
  quantity: number;
}

export type DayOfWeek = 'sat' | 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri';

export interface DayWorkingHours {
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

export type WeeklySchedule = Record<DayOfWeek, DayWorkingHours>;

export interface WorkingHoursSettings {
  id: 'hours';
  isTemporarilyClosed: boolean;
  note?: string;
  whatsappPhone?: string;
  schedule: WeeklySchedule;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export const DAYS_OF_WEEK: DayOfWeek[] = ['sat', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri'];

export const DEFAULT_WEEKLY_SCHEDULE: WeeklySchedule = {
  sat: { isOpen: true, openTime: '12:00', closeTime: '00:30' },
  sun: { isOpen: true, openTime: '12:00', closeTime: '00:30' },
  mon: { isOpen: true, openTime: '12:00', closeTime: '00:30' },
  tue: { isOpen: true, openTime: '12:00', closeTime: '00:30' },
  wed: { isOpen: true, openTime: '12:00', closeTime: '00:30' },
  thu: { isOpen: true, openTime: '12:00', closeTime: '00:30' },
  fri: { isOpen: true, openTime: '12:00', closeTime: '00:30' },
};

export const DEFAULT_WORKING_HOURS: WorkingHoursSettings = {
  id: 'hours',
  isTemporarilyClosed: false,
  note: '',
  whatsappPhone: '',
  schedule: DEFAULT_WEEKLY_SCHEDULE,
};

// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALIDATION_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_\-]+$/,
  ID_MAX: 128,
  NAME_MIN: 2,
  NAME_MAX: 100,
  DESC_MIN: 2,
  DESC_MAX: 400,
  PRICE_MIN: 1,
  PRICE_MAX: 500000,
  DELIVERY_FEE: 1500,
  PREP_MIN: 1,
  PREP_MAX: 180,
  CALORIES_MIN: 0,
  CALORIES_MAX: 5000,
  IMAGE_KEY_MAX: 180000,
  ORDER_IMAGE_KEY_MAX: 300,
  CATEGORY_ID_MAX: 40,
  CATEGORY_NAME_MIN: 2,
  CATEGORY_NAME_MAX: 60,
  PHONE_MIN: 5,
  PHONE_MAX: 30,
  WHATSAPP_PHONE_MAX: 20,
  WHATSAPP_PHONE_PATTERN: /^(\+?[0-9]{7,15})?$/,
  ADDRESS_MIN: 2,
  ADDRESS_MAX: 250,
  NOTES_MAX: 300,
  MAX_ORDER_ITEMS: 10, // must match isPricedFromMenu in firestore.rules
  MAX_ITEM_QTY: 50,
  HOURS_NOTE_MAX: 150,
  TIME_PATTERN: /^([01][0-9]|2[0-3]):[0-5][0-9]$/,
} as const;

export const CATEGORY_LABELS: Record<BuiltinMealCategory, string> = {
  fast_food: 'فاست فود (Fast-Food)',
  pizza: 'بيتزا (Pizza)',
  tacos: 'تاكوس (Tacos)',
  dibiterie: 'ديبيتيري ومشاوي (Dibiterie)',
  grills: 'مشاوي على الفحم',
  mains: 'أطباق رئيسية',
  burgers: 'برجر مرحبا',
  seafood: 'مأكولات بحرية',
  appetizers: 'مقبلات باردة وساخنة',
  desserts: 'حلويات شرقية',
  drinks: 'مشروبات طازجة',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'قيد الانتظار',
  preparing: 'قيد التحضير',
  ready: 'جاهز للاستلام',
  delivered: 'تم التوصيل',
  cancelled: 'ملغي',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'نقدي عند الاستلام',
  electronic: 'دفع إلكتروني',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending_cash: 'بانتظار الدفع النقدي',
  pending_electronic: 'دفع إلكتروني بانتظار تأكيد المطعم',
  paid_electronic: 'مدفوع إلكترونياً',
  paid_cash: 'تم التحصيل نقداً',
};
