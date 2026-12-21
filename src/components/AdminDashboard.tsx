import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Utensils,
  ClipboardList,
  LogOut,
  RotateCcw,
  CheckCheck,
  ImagePlus,
  Upload,
  Link2,
  Tag,
  Clock,
  MessageCircle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { IMAGE_PRESET_OPTIONS } from '../data/initialMeals';
import type {
  AdminNotification,
  BuiltinMealCategory,
  DayOfWeek,
  Meal,
  MealCategory,
  MenuCategory,
  Order,
  OrderStatus,
  WeeklySchedule,
  WorkingHoursSettings,
} from '../types';
import { DAYS_OF_WEEK, DEFAULT_WEEKLY_SCHEDULE, VALIDATION_LIMITS } from '../types';
import { getCategoryLabel, getLocalizedMealText, TRANSLATIONS, type Language } from '../i18n';
import {
  buildAdminCustomerWhatsappMessage,
  buildWhatsappUrl,
  isValidWhatsappPhoneInput,
  sanitizeWhatsappPhoneInput,
} from '../utils/whatsapp';
import { MealArtwork } from './MealArtwork';

interface AdminDashboardProps {
  lang: Language;
  meals: Meal[];
  categories: MenuCategory[];
  orders: Order[];
  notifications: AdminNotification[];
  workingHours: WorkingHoursSettings;
  adminEmail: string;
  soundReady: boolean;
  onEnableSound: () => void;
  openOrdersSignal: number;
  onCreateMeal: (meal: Omit<Meal, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdateMeal: (
    mealId: string,
    updates: Partial<Omit<Meal, 'id' | 'createdAt' | 'updatedAt'>>,
  ) => Promise<void>;
  onDeleteMeal: (mealId: string) => Promise<void>;
  onSeedDefaultMeals: () => Promise<void>;
  onCreateCategory: (input: { name: string; nameFr?: string; nameEn?: string }) => Promise<string>;
  onDeleteCategory: (categoryId: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  onMarkCashPaid: (orderId: string) => Promise<void>;
  onMarkElectronicPaid: (orderId: string) => Promise<void>;
  onMarkNotificationRead: (notificationId: string) => Promise<void>;
  onMarkAllNotificationsRead: () => Promise<void>;
  onDeleteNotification: (notificationId: string) => Promise<void>;
  onSaveWorkingHours: (input: {
    isTemporarilyClosed: boolean;
    note: string;
    whatsappPhone: string;
    schedule: WeeklySchedule;
  }) => Promise<void>;
  onSignOut: () => Promise<void>;
  onBackToStorefront: () => void;
}

type AdminTab = 'notifications' | 'meals' | 'orders' | 'hours';

interface MealFormState {
  name: string;
  description: string;
  category: MealCategory;
  price: string;
  prepMinutes: string;
  calories: string;
  imageKey: string;
  available: boolean;
  featured: boolean;
}

const DEFAULT_MEAL_FORM: MealFormState = {
  name: '',
  description: '',
  category: 'fast_food',
  price: '1500',
  prepMinutes: '15',
  calories: '520',
  imageKey: IMAGE_PRESET_OPTIONS[0].value,
  available: true,
  featured: false,
};

const PRIMARY_BUILTIN_CATEGORIES: BuiltinMealCategory[] = [
  'fast_food',
  'pizza',
  'tacos',
  'dibiterie',
];
const EXTRA_BUILTIN_CATEGORIES: BuiltinMealCategory[] = [
  'grills',
  'mains',
  'burgers',
  'seafood',
  'appetizers',
  'desserts',
  'drinks',
];

type ImageInputMode = 'preset' | 'upload' | 'url';

function detectImageMode(imageKey: string): ImageInputMode {
  if (imageKey.startsWith('data:')) return 'upload';
  if (imageKey.startsWith('http://') || imageKey.startsWith('https://')) return 'url';
  return 'preset';
}

async function compressImageFileToDataUrl(file: File, maxChars: number): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('INVALID_FILE');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('INVALID_FILE'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('INVALID_FILE'));
    el.src = rawDataUrl;
  });

  const attempts: [number, number][] = [
    [720, 0.78],
    [600, 0.65],
    [480, 0.52],
    [360, 0.42],
  ];

  for (const [maxDim, quality] of attempts) {
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    ctx.drawImage(img, 0, 0, width, height);

    const compressed = canvas.toDataURL('image/jpeg', quality);
    if (compressed.length <= maxChars) {
      return compressed;
    }
  }

  throw new Error('TOO_LARGE');
}

export function AdminDashboard({
  lang,
  meals,
  categories,
  orders,
  notifications,
  workingHours,
  adminEmail,
  soundReady,
  onEnableSound,
  openOrdersSignal,
  onCreateMeal,
  onUpdateMeal,
  onDeleteMeal,
  onSeedDefaultMeals,
  onCreateCategory,
  onDeleteCategory,
  onUpdateOrderStatus,
  onMarkCashPaid,
  onMarkElectronicPaid,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onDeleteNotification,
  onSaveWorkingHours,
  onSignOut,
  onBackToStorefront,
}: AdminDashboardProps) {
  const t = TRANSLATIONS[lang];
  const [activeTab, setActiveTab] = useState<AdminTab>('notifications');
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [mealSearch, setMealSearch] = useState('');

  // Quick inline price edit state
  const [priceEdits, setPriceEdits] = useState<Record<string, string>>({});
  const [savingPriceId, setSavingPriceId] = useState<string | null>(null);

  // Delete confirmation state (inline, never window.confirm)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Add/Edit Meal modal state
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [isMealModalOpen, setIsMealModalOpen] = useState(false);
  const [mealForm, setMealForm] = useState<MealFormState>(DEFAULT_MEAL_FORM);
  const [imageMode, setImageMode] = useState<ImageInputMode>('preset');
  const [processingImage, setProcessingImage] = useState(false);
  const [savingMeal, setSavingMeal] = useState(false);
  const [mealFormError, setMealFormError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  // Category modal & inline feedback state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [selectNewCategoryInMealForm, setSelectNewCategoryInMealForm] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [categoryNameFr, setCategoryNameFr] = useState('');
  const [categoryNameEn, setCategoryNameEn] = useState('');
  const [savingCategory, setSavingCategory] = useState(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [categoryBarError, setCategoryBarError] = useState<string | null>(null);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null);

  // Working hours & WhatsApp editor state
  const [hoursClosed, setHoursClosed] = useState<boolean>(workingHours.isTemporarilyClosed);
  const [hoursNote, setHoursNote] = useState<string>(workingHours.note || '');
  const [whatsappPhone, setWhatsappPhone] = useState<string>(workingHours.whatsappPhone || '');
  const [hoursSchedule, setHoursSchedule] = useState<WeeklySchedule>(workingHours.schedule);
  const [hoursDirty, setHoursDirty] = useState(false);
  const [quickOpenTime, setQuickOpenTime] = useState('12:00');
  const [quickCloseTime, setQuickCloseTime] = useState('00:30');
  const [savingHours, setSavingHours] = useState(false);
  const [hoursError, setHoursError] = useState<string | null>(null);
  const [hoursSaved, setHoursSaved] = useState(false);

  useEffect(() => {
    if (!hoursDirty) {
      setHoursClosed(workingHours.isTemporarilyClosed);
      setHoursNote(workingHours.note || '');
      setWhatsappPhone(workingHours.whatsappPhone || '');
      setHoursSchedule(workingHours.schedule);
    }
  }, [workingHours, hoursDirty]);

  useEffect(() => {
    if (openOrdersSignal > 0) {
      setActiveTab('orders');
      setOrderFilter('all');
    }
  }, [openOrdersSignal]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );

  const activeOrdersCount = useMemo(
    () => orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled').length,
    [orders],
  );

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.total, 0),
    [orders],
  );

  const allCategoryIds = useMemo<string[]>(() => {
    const customIds = categories.map((c) => c.id);
    const merged = [...PRIMARY_BUILTIN_CATEGORIES, ...customIds, ...EXTRA_BUILTIN_CATEGORIES];
    const seen = new Set<string>();
    return merged.filter((id) => {
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }, [categories]);

  const filteredMeals = useMemo(() => {
    const q = mealSearch.trim().toLowerCase();
    if (!q) return meals;
    return meals.filter((m) => {
      const localized = getLocalizedMealText(m.id, m.name, m.description, lang);
      const catLabel = getCategoryLabel(m.category, lang, categories).toLowerCase();
      return (
        localized.name.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        catLabel.includes(q)
      );
    });
  }, [meals, categories, mealSearch, lang]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'all') return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const openCreateModal = () => {
    setEditingMeal(null);
    setMealForm(DEFAULT_MEAL_FORM);
    setImageMode('preset');
    setMealFormError(null);
    setIsMealModalOpen(true);
  };

  const openEditModal = (meal: Meal) => {
    setEditingMeal(meal);
    setMealForm({
      name: meal.name,
      description: meal.description,
      category: meal.category,
      price: String(meal.price),
      prepMinutes: String(meal.prepMinutes),
      calories: String(meal.calories),
      imageKey: meal.imageKey,
      available: meal.available,
      featured: meal.featured,
    });
    setImageMode(detectImageMode(meal.imageKey));
    setMealFormError(null);
    setIsMealModalOpen(true);
  };

  const openCategoryModal = (autoSelectInMealForm: boolean) => {
    setSelectNewCategoryInMealForm(autoSelectInMealForm);
    setCategoryName('');
    setCategoryNameFr('');
    setCategoryNameEn('');
    setCategoryError(null);
    setCategoryBarError(null);
    setIsCategoryModalOpen(true);
  };

  const handleUploadMealImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setProcessingImage(true);
    setMealFormError(null);
    try {
      const compressed = await compressImageFileToDataUrl(
        file,
        VALIDATION_LIMITS.IMAGE_KEY_MAX - 1000,
      );
      setMealForm((f) => ({ ...f, imageKey: compressed }));
      setImageMode('upload');
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setMealFormError(code === 'TOO_LARGE' ? t.admin.imageTooLarge : t.admin.imageInvalidFile);
    } finally {
      setProcessingImage(false);
    }
  };

  const handleSaveCategoryForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setCategoryError(null);
    const trimmed = categoryName.trim().slice(0, VALIDATION_LIMITS.CATEGORY_NAME_MAX);
    if (trimmed.length < VALIDATION_LIMITS.CATEGORY_NAME_MIN) {
      setCategoryError(t.admin.categoryNameError);
      return;
    }

    setSavingCategory(true);
    try {
      const newCategoryId = await onCreateCategory({
        name: trimmed,
        nameFr: categoryNameFr.trim().slice(0, VALIDATION_LIMITS.CATEGORY_NAME_MAX) || undefined,
        nameEn: categoryNameEn.trim().slice(0, VALIDATION_LIMITS.CATEGORY_NAME_MAX) || undefined,
      });
      if (selectNewCategoryInMealForm) {
        setMealForm((f) => ({ ...f, category: newCategoryId }));
      }
      setIsCategoryModalOpen(false);
    } catch (err) {
      setCategoryError(err instanceof Error ? err.message : t.admin.errors.saveFailed);
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCustomCategory = async (categoryId: string) => {
    setCategoryBarError(null);
    if (meals.some((m) => m.category === categoryId)) {
      setCategoryBarError(t.admin.categoryInUseError);
      return;
    }
    setDeletingCategoryId(categoryId);
    try {
      await onDeleteCategory(categoryId);
    } finally {
      setDeletingCategoryId(null);
    }
  };

  const handleSaveMealForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setMealFormError(null);

    const name = mealForm.name.trim().slice(0, VALIDATION_LIMITS.NAME_MAX);
    const description = mealForm.description.trim().slice(0, VALIDATION_LIMITS.DESC_MAX);
    const price = Number(mealForm.price);
    const prepMinutes = Math.round(Number(mealForm.prepMinutes));
    const calories = Math.round(Number(mealForm.calories));

    if (name.length < VALIDATION_LIMITS.NAME_MIN) {
      setMealFormError(t.admin.errors.nameMin);
      return;
    }
    if (description.length < VALIDATION_LIMITS.DESC_MIN) {
      setMealFormError(t.admin.errors.descMin);
      return;
    }
    if (!Number.isFinite(price) || price <= 0 || price > VALIDATION_LIMITS.PRICE_MAX) {
      setMealFormError(t.admin.errors.priceRange);
      return;
    }
    if (
      !Number.isFinite(prepMinutes) ||
      prepMinutes < VALIDATION_LIMITS.PREP_MIN ||
      prepMinutes > VALIDATION_LIMITS.PREP_MAX
    ) {
      setMealFormError(t.admin.errors.prepRange);
      return;
    }
    if (
      !Number.isFinite(calories) ||
      calories < VALIDATION_LIMITS.CALORIES_MIN ||
      calories > VALIDATION_LIMITS.CALORIES_MAX
    ) {
      setMealFormError(t.admin.errors.caloriesRange);
      return;
    }

    setSavingMeal(true);
    try {
      const rawImg = mealForm.imageKey.trim().slice(0, VALIDATION_LIMITS.IMAGE_KEY_MAX);
      const isAllowedImg =
        rawImg.startsWith('svg:') ||
        rawImg.startsWith('/src/assets/') ||
        rawImg.startsWith('/assets/') ||
        rawImg.startsWith('https://') ||
        rawImg.startsWith('http://') ||
        /^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(rawImg);
      const payload = {
        name,
        description,
        category: mealForm.category,
        price,
        prepMinutes,
        calories,
        imageKey: isAllowedImg ? rawImg : 'svg:main',
        available: mealForm.available,
        featured: mealForm.featured,
      };
      if (editingMeal) {
        await onUpdateMeal(editingMeal.id, payload);
      } else {
        await onCreateMeal(payload);
      }
      setIsMealModalOpen(false);
    } catch (err) {
      setMealFormError(err instanceof Error ? err.message : t.admin.errors.saveFailed);
    } finally {
      setSavingMeal(false);
    }
  };

  const handleSaveQuickPrice = async (meal: Meal) => {
    const raw = priceEdits[meal.id];
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > VALIDATION_LIMITS.PRICE_MAX) {
      return;
    }
    setSavingPriceId(meal.id);
    try {
      await onUpdateMeal(meal.id, { price: parsed });
      setPriceEdits((prev) => {
        const copy = { ...prev };
        delete copy[meal.id];
        return copy;
      });
    } finally {
      setSavingPriceId(null);
    }
  };

  const handleConfirmDelete = async (mealId: string) => {
    setDeletingId(mealId);
    try {
      await onDeleteMeal(mealId);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      await onSeedDefaultMeals();
    } finally {
      setSeeding(false);
    }
  };

  const handleUpdateDayHours = (
    day: DayOfWeek,
    patch: Partial<{ isOpen: boolean; openTime: string; closeTime: string }>,
  ) => {
    setHoursDirty(true);
    setHoursSaved(false);
    setHoursError(null);
    setHoursSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], ...patch },
    }));
  };

  const handleApplyHoursToAll = () => {
    if (
      !VALIDATION_LIMITS.TIME_PATTERN.test(quickOpenTime) ||
      !VALIDATION_LIMITS.TIME_PATTERN.test(quickCloseTime)
    ) {
      setHoursError(t.admin.hoursInvalidTime);
      return;
    }
    setHoursDirty(true);
    setHoursSaved(false);
    setHoursError(null);
    setHoursSchedule((prev) => {
      const next = { ...prev };
      for (const day of DAYS_OF_WEEK) {
        next[day] = {
          isOpen: true,
          openTime: quickOpenTime,
          closeTime: quickCloseTime,
        };
      }
      return next;
    });
  };

  const handleResetDefaultHours = () => {
    setHoursDirty(true);
    setHoursSaved(false);
    setHoursError(null);
    setHoursClosed(false);
    setHoursNote('');
    setHoursSchedule(DEFAULT_WEEKLY_SCHEDULE);
    setQuickOpenTime('12:00');
    setQuickCloseTime('00:30');
  };

  const handleSaveHoursForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setHoursError(null);
    setHoursSaved(false);

    if (!isValidWhatsappPhoneInput(whatsappPhone)) {
      setHoursError(t.admin.whatsappInvalidPhone);
      return;
    }

    for (const day of DAYS_OF_WEEK) {
      const cfg = hoursSchedule[day];
      if (
        !VALIDATION_LIMITS.TIME_PATTERN.test(cfg.openTime) ||
        !VALIDATION_LIMITS.TIME_PATTERN.test(cfg.closeTime)
      ) {
        setHoursError(t.admin.hoursInvalidTime);
        return;
      }
    }

    setSavingHours(true);
    try {
      await onSaveWorkingHours({
        isTemporarilyClosed: hoursClosed,
        note: hoursNote.trim().slice(0, VALIDATION_LIMITS.HOURS_NOTE_MAX),
        whatsappPhone: sanitizeWhatsappPhoneInput(whatsappPhone),
        schedule: hoursSchedule,
      });
      setHoursDirty(false);
      setHoursSaved(true);
    } catch (err) {
      setHoursError(err instanceof Error ? err.message : t.admin.hoursSaveError);
    } finally {
      setSavingHours(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 bg-white border border-[#E5D7B8] rounded-xl p-4 space-y-4">
          <div className="pb-3 border-b border-[#E5D7B8]">
            <h1 className="text-base font-bold text-[#991B1B]">{t.admin.panelTitle}</h1>
            <p className="text-xs text-[#57534E] mt-0.5 truncate">{adminEmail}</p>
          </div>

          <button
            type="button"
            onClick={onEnableSound}
            disabled={soundReady}
            className={`w-full px-3 py-2 rounded-lg border text-xs font-semibold flex items-center gap-2 text-start ${
              soundReady
                ? 'border-[#E5D7B8] text-[#15803D]'
                : 'border-[#C99728] bg-[#FBF6EA] text-[#991B1B] cursor-pointer'
            }`}
          >
            {soundReady ? (
              <Volume2 className="w-4 h-4 shrink-0" />
            ) : (
              <VolumeX className="w-4 h-4 shrink-0" />
            )}
            <span>{soundReady ? t.admin.soundOn : t.admin.soundOff}</span>
          </button>

          <nav className="space-y-1">
            <button
              type="button"
              onClick={() => setActiveTab('notifications')}
              className={`w-full px-3 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                activeTab === 'notifications'
                  ? 'bg-[#991B1B] text-white'
                  : 'text-[#57534E] hover:bg-[#FBF6EA] hover:text-[#18181B]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Bell className="w-4 h-4" />
                <span>{t.admin.tabNotifications}</span>
              </span>
              {unreadCount > 0 && (
                <span className="font-mono text-xs tabular-nums font-bold">{unreadCount}</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`w-full px-3 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                activeTab === 'orders'
                  ? 'bg-[#991B1B] text-white'
                  : 'text-[#57534E] hover:bg-[#FBF6EA] hover:text-[#18181B]'
              }`}
            >
              <span className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4" />
                <span>{t.admin.tabOrders}</span>
              </span>
              <span className="font-mono text-xs tabular-nums">{orders.length}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('meals')}
              className={`w-full px-3 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                activeTab === 'meals'
                  ? 'bg-[#991B1B] text-white'
                  : 'text-[#57534E] hover:bg-[#FBF6EA] hover:text-[#18181B]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Utensils className="w-4 h-4" />
                <span>{t.admin.tabMeals}</span>
              </span>
              <span className="font-mono text-xs tabular-nums">{meals.length}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('hours')}
              className={`w-full px-3 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                activeTab === 'hours'
                  ? 'bg-[#991B1B] text-white'
                  : 'text-[#57534E] hover:bg-[#FBF6EA] hover:text-[#18181B]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{t.admin.tabHours}</span>
              </span>
              {hoursClosed && (
                <span className="text-[11px] font-bold opacity-90">{t.admin.hoursDayClosed}</span>
              )}
            </button>
          </nav>

          <div className="pt-3 border-t border-[#E5D7B8] space-y-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('hours');
                setTimeout(() => {
                  document.getElementById('admin-hours-panel')?.scrollIntoView({ behavior: 'smooth' });
                }, 40);
              }}
              className="w-full px-3 py-2 bg-[#FBF6EA] border border-[#C99728] rounded-lg text-xs font-semibold text-[#991B1B] hover:bg-[#F3E8CE] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-[#B45309]" />
              <span>{t.admin.editHoursBtn}</span>
            </button>
            <button
              type="button"
              onClick={onBackToStorefront}
              className="w-full px-3 py-2 border border-[#E5D7B8] rounded-lg text-xs font-semibold text-[#18181B] hover:bg-[#FBF6EA] cursor-pointer"
            >
              {t.admin.previewStorefront}
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="w-full px-3 py-2 border border-[#E5D7B8] rounded-lg text-xs font-semibold text-[#57534E] hover:text-[#991B1B] hover:border-[#FECACA] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.admin.signOut}</span>
            </button>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="lg:col-span-9 space-y-6">
          {/* Quick Working Hours Bar + Edit Button */}
          <div className="bg-white border border-[#E5D7B8] rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="w-8 h-8 rounded-lg bg-[#FBF6EA] border border-[#E5D7B8] flex items-center justify-center text-[#991B1B] shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <span className="font-bold text-[#18181B]">{t.admin.currentHoursPrefix} </span>
                {workingHours.isTemporarilyClosed ? (
                  <span className="font-semibold text-[#991B1B]">{t.about.statusTempClosed}</span>
                ) : (() => {
                    const first = workingHours.schedule[DAYS_OF_WEEK[0]];
                    const isUniform = DAYS_OF_WEEK.every((d) => {
                      const c = workingHours.schedule[d];
                      return (
                        c.isOpen === first.isOpen &&
                        c.openTime === first.openTime &&
                        c.closeTime === first.closeTime
                      );
                    });
                    if (isUniform) {
                      return (
                        <span className="tabular-nums text-[#57534E] font-medium">
                          {first.isOpen
                            ? `${t.about.dailyPrefix} ${first.openTime} – ${first.closeTime}`
                            : t.about.closedDay}
                        </span>
                      );
                    }
                    const openDaysCount = DAYS_OF_WEEK.filter((d) => workingHours.schedule[d].isOpen).length;
                    return (
                      <span className="text-[#57534E] font-medium">
                        {openDaysCount}/7 {t.admin.hoursDayOpen}
                      </span>
                    );
                  })()}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveTab('hours');
                setTimeout(() => {
                  document.getElementById('admin-hours-panel')?.scrollIntoView({ behavior: 'smooth' });
                }, 40);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#991B1B] text-white text-xs font-semibold rounded-lg border border-[#C99728]/50 hover:bg-[#7F1D1D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Clock className="w-3.5 h-3.5 text-[#FDE68A]" />
              <span>{t.admin.editHoursBtn}</span>
            </button>
          </div>

          {!workingHours.whatsappPhone && activeTab !== 'hours' && (
            <div className="bg-[#FBF6EA] border border-[#C99728] rounded-xl px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs text-[#991B1B] font-semibold">
                <MessageCircle className="w-4 h-4 text-[#16A34A] shrink-0" />
                <span>{t.admin.whatsappMissingBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('hours');
                  setTimeout(() => {
                    document
                      .getElementById('admin-whatsapp-field')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, 50);
                }}
                className="px-3 py-1.5 bg-[#16A34A] text-white text-xs font-semibold rounded-lg hover:bg-[#15803D] cursor-pointer whitespace-nowrap shrink-0"
              >
                {t.admin.whatsappConfigureBtn}
              </button>
            </div>
          )}

          {/* 4-Column Tabular KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E5D7B8] rounded-xl p-4">
              <div className="text-xs text-[#57534E]">{t.admin.kpiRevenue}</div>
              <div className="text-2xl font-bold text-[#991B1B] tabular-nums mt-1">
                {totalRevenue.toFixed(0)} {t.currency}
              </div>
            </div>
            <div className="bg-white border border-[#E5D7B8] rounded-xl p-4">
              <div className="text-xs text-[#57534E]">{t.admin.kpiActiveOrders}</div>
              <div className="text-2xl font-bold text-[#18181B] tabular-nums mt-1">
                {activeOrdersCount}
              </div>
            </div>
            <div className="bg-white border border-[#E5D7B8] rounded-xl p-4">
              <div className="text-xs text-[#57534E]">{t.admin.kpiUnreadAlerts}</div>
              <div className="text-2xl font-bold text-[#B45309] tabular-nums mt-1">
                {unreadCount}
              </div>
            </div>
            <div className="bg-white border border-[#E5D7B8] rounded-xl p-4">
              <div className="text-xs text-[#57534E]">{t.admin.kpiAvailableMeals}</div>
              <div className="text-2xl font-bold text-[#18181B] tabular-nums mt-1">
                {meals.filter((m) => m.available).length} / {meals.length}
              </div>
            </div>
          </div>

          {/* TAB 1: Real-Time Order Notifications */}
          {activeTab === 'notifications' && (
            <section className="bg-white border border-[#E5D7B8] rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E5D7B8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#18181B]">{t.admin.notifTitle}</h2>
                  <p className="text-xs text-[#57534E] mt-0.5">{t.admin.notifSubtitle}</p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllNotificationsRead}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E5D7B8] rounded-lg text-xs font-semibold text-[#18181B] hover:bg-[#FBF6EA] cursor-pointer whitespace-nowrap"
                  >
                    <CheckCheck className="w-3.5 h-3.5 text-[#B45309]" />
                    <span>{t.admin.markAllRead}</span>
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="p-12 text-center">
                  <Bell className="w-8 h-8 text-[#B45309] mx-auto mb-3" />
                  <h3 className="text-sm font-bold text-[#18181B]">{t.admin.noNotifTitle}</h3>
                  <p className="text-xs text-[#57534E] mt-1">{t.admin.noNotifDesc}</p>
                </div>
              ) : (
                <div className="divide-y divide-[#E5D7B8]">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        notif.isRead ? 'bg-white' : 'bg-[#FBF6EA]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-[#18181B]">{notif.title}</span>
                          <span aria-hidden="true" className="text-[#D4AF37]">·</span>
                          <span className="font-mono text-xs text-[#57534E] tabular-nums">
                            {notif.orderNumber}
                          </span>
                          <span aria-hidden="true" className="text-[#D4AF37]">·</span>
                          <span className="text-xs font-bold text-[#991B1B]">
                            {notif.isRead ? t.admin.statusRead : t.admin.statusNew}
                          </span>
                        </div>
                        <p className="text-sm text-[#57534E]">{notif.message}</p>
                        <div className="text-xs text-[#78716C] flex items-center gap-2">
                          <span>
                            {t.admin.customerPrefix} {notif.customerName}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{t.paymentMethods[notif.paymentMethod]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-bold text-[#991B1B] tabular-nums">
                            {notif.total.toFixed(2).replace(/\.00$/, '')} {t.currency}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (!notif.isRead) void onMarkNotificationRead(notif.id);
                            setActiveTab('orders');
                          }}
                          className="px-3 py-1.5 bg-[#991B1B] text-white text-xs font-semibold rounded-lg hover:bg-[#7F1D1D] cursor-pointer whitespace-nowrap"
                        >
                          {t.admin.viewOrderBtn}
                        </button>
                        {!notif.isRead && (
                          <button
                            type="button"
                            onClick={() => onMarkNotificationRead(notif.id)}
                            className="px-3 py-1.5 border border-[#E5D7B8] text-[#18181B] text-xs font-semibold rounded-lg hover:bg-[#FBF6EA] cursor-pointer whitespace-nowrap"
                          >
                            {t.admin.markReadBtn}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteNotification(notif.id)}
                          aria-label={t.admin.cancelBtn}
                          className="p-2 text-[#78716C] hover:text-[#991B1B] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* TAB 2: Orders Management */}
          {activeTab === 'orders' && (
            <section className="bg-white border border-[#E5D7B8] rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E5D7B8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#18181B]">{t.admin.ordersTitle}</h2>
                  <p className="text-xs text-[#57534E] mt-0.5">{t.admin.ordersSubtitle}</p>
                </div>

                <div className="flex items-center gap-1 p-1 bg-[#FBF6EA] border border-[#E5D7B8] rounded-lg overflow-x-auto">
                  {(['all', 'pending', 'preparing', 'ready', 'delivered', 'cancelled'] as const).map(
                    (statusKey) => (
                      <button
                        key={statusKey}
                        type="button"
                        onClick={() => setOrderFilter(statusKey)}
                        className={`px-2.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                          orderFilter === statusKey
                            ? 'bg-[#991B1B] text-white shadow-sm'
                            : 'text-[#57534E]'
                        }`}
                      >
                        {statusKey === 'all' ? t.admin.filterAll : t.orderStatuses[statusKey]}
                      </button>
                    ),
                  )}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="p-12 text-center">
                  <ClipboardList className="w-8 h-8 text-[#B45309] mx-auto mb-3" />
                  <p className="text-sm font-bold text-[#18181B]">{t.admin.noFilteredOrders}</p>
                </div>
              ) : (
                <div className="divide-y divide-[#E5D7B8]">
                  {filteredOrders.map((order) => (
                    <div key={order.id} className="p-5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-sm font-bold text-[#991B1B] tabular-nums">
                            {order.orderNumber}
                          </span>
                          <span aria-hidden="true" className="text-[#D4AF37]">·</span>
                          <span className="text-sm font-bold text-[#18181B]">
                            {order.customerName}
                          </span>
                          <span aria-hidden="true" className="text-[#D4AF37]">·</span>
                          <span className="text-xs text-[#57534E] tabular-nums">
                            {order.customerPhone}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-[#991B1B] tabular-nums">
                          {order.total.toFixed(2).replace(/\.00$/, '')} {t.currency}
                        </span>
                      </div>

                      <div className="text-xs text-[#57534E] flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-[#B45309]">
                          {t.admin.statusLabel} {t.orderStatuses[order.status]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{t.paymentMethods[order.paymentMethod]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{t.paymentStatuses[order.paymentStatus]}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {t.admin.addressLabel} {order.deliveryAddress}
                        </span>
                      </div>

                      <div className="text-xs text-[#18181B] bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg px-3 py-2">
                        {order.items
                          .map((i) => `${i.name} (×${i.quantity})`)
                          .join(' — ')}
                        {order.notes ? ` · ${t.admin.notesLabel} ${order.notes}` : ''}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap pt-1">
                        {order.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => onUpdateOrderStatus(order.id, 'preparing')}
                            className="px-3 py-1.5 bg-[#991B1B] text-white text-xs font-semibold rounded-lg hover:bg-[#7F1D1D] cursor-pointer"
                          >
                            {t.admin.startPreparing}
                          </button>
                        )}
                        {order.status === 'preparing' && (
                          <button
                            type="button"
                            onClick={() => onUpdateOrderStatus(order.id, 'ready')}
                            className="px-3 py-1.5 bg-[#991B1B] text-white text-xs font-semibold rounded-lg hover:bg-[#7F1D1D] cursor-pointer"
                          >
                            {t.admin.markReady}
                          </button>
                        )}
                        {order.status === 'ready' && (
                          <button
                            type="button"
                            onClick={() => onUpdateOrderStatus(order.id, 'delivered')}
                            className="px-3 py-1.5 bg-[#16A34A] text-white text-xs font-semibold rounded-lg hover:bg-[#15803D] cursor-pointer"
                          >
                            {t.admin.markDelivered}
                          </button>
                        )}
                        {order.paymentMethod === 'cash' &&
                          order.paymentStatus === 'pending_cash' &&
                          order.status !== 'cancelled' && (
                            <button
                              type="button"
                              onClick={() => onMarkCashPaid(order.id)}
                              className="px-3 py-1.5 border border-[#B45309] text-[#B45309] text-xs font-semibold rounded-lg hover:bg-[#FBF6EA] cursor-pointer"
                            >
                              {t.admin.confirmCashPaid}
                            </button>
                          )}
                        {order.paymentMethod === 'electronic' &&
                          order.paymentStatus === 'pending_electronic' &&
                          order.status !== 'cancelled' && (
                            <button
                              type="button"
                              onClick={() => onMarkElectronicPaid(order.id)}
                              className="px-3 py-1.5 border border-[#B45309] text-[#B45309] text-xs font-semibold rounded-lg hover:bg-[#FBF6EA] cursor-pointer"
                            >
                              {t.admin.confirmElectronicPaid}
                            </button>
                          )}
                        {order.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => onUpdateOrderStatus(order.id, 'cancelled')}
                            className="px-3 py-1.5 border border-[#FECACA] text-[#991B1B] text-xs font-semibold rounded-lg hover:bg-[#FEF2F2] cursor-pointer"
                          >
                            {t.admin.cancelOrder}
                          </button>
                        )}
                        {(() => {
                          const customerWaUrl = buildWhatsappUrl(
                            order.customerPhone,
                            buildAdminCustomerWhatsappMessage(order, lang),
                          );
                          return customerWaUrl ? (
                            <a
                              href={customerWaUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#16A34A] text-white text-xs font-semibold rounded-lg hover:bg-[#15803D] whitespace-nowrap"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>{t.admin.whatsappCustomerBtn}</span>
                            </a>
                          ) : null;
                        })()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* TAB 3: Meals & Pricing Management */}
          {activeTab === 'meals' && (
            <section className="bg-white border border-[#E5D7B8] rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E5D7B8] flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#18181B]">{t.admin.mealsTitle}</h2>
                  <p className="text-xs text-[#57534E] mt-0.5">{t.admin.mealsSubtitle}</p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <input
                    type="text"
                    value={mealSearch}
                    onChange={(e) => setMealSearch(e.target.value)}
                    placeholder={t.admin.searchMealsPlaceholder}
                    className="px-3 py-1.5 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-xs focus:outline-none focus:border-[#991B1B]"
                  />
                  <button
                    type="button"
                    onClick={() => openCategoryModal(false)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C99728] bg-[#FBF6EA] text-[#991B1B] text-xs font-semibold rounded-lg hover:bg-[#F3E8CE] cursor-pointer whitespace-nowrap"
                  >
                    <Tag className="w-3.5 h-3.5 text-[#B45309]" />
                    <span>{t.admin.addCategoryBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSeedDefaults}
                    disabled={seeding}
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#E5D7B8] text-xs font-semibold rounded-lg hover:bg-[#FBF6EA] cursor-pointer disabled:opacity-60"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#B45309]" />
                    <span>{seeding ? t.admin.restoring : t.admin.restoreDefaults}</span>
                  </button>
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#991B1B] text-white text-xs font-semibold rounded-lg border border-[#C99728]/50 hover:bg-[#7F1D1D] cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4 text-[#FDE68A]" />
                    <span>{t.admin.addMealBtn}</span>
                  </button>
                </div>
              </div>

              {/* Categories Overview & Custom Category Bar */}
              <div className="px-6 py-3 bg-[#FAF8F5] border-b border-[#E5D7B8] space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-[#57534E]">
                    {t.admin.categoriesSectionTitle}:
                  </span>
                  {PRIMARY_BUILTIN_CATEGORIES.map((catId) => (
                    <span
                      key={catId}
                      className="px-2.5 py-1 bg-white border border-[#E5D7B8] rounded-lg text-xs font-semibold text-[#18181B]"
                    >
                      {getCategoryLabel(catId, lang, categories)}
                    </span>
                  ))}
                  {categories.map((cat) => (
                    <span
                      key={cat.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FBF6EA] border border-[#C99728] rounded-lg text-xs font-semibold text-[#991B1B]"
                    >
                      <span>{getCategoryLabel(cat.id, lang, categories)}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomCategory(cat.id)}
                        disabled={deletingCategoryId === cat.id}
                        aria-label={t.admin.deleteCategoryAria}
                        className="text-[#991B1B] hover:text-[#7F1D1D] cursor-pointer disabled:opacity-50"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
                {categoryBarError && (
                  <p className="text-xs text-[#991B1B]">{categoryBarError}</p>
                )}
              </div>

              {filteredMeals.length === 0 ? (
                <div className="p-12 text-center space-y-3">
                  <Utensils className="w-8 h-8 text-[#B45309] mx-auto" />
                  <p className="text-sm font-bold text-[#18181B]">{t.admin.noMealsTitle}</p>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={openCreateModal}
                      className="px-4 py-2 bg-[#991B1B] text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      {t.admin.addFirstMeal}
                    </button>
                    <button
                      type="button"
                      onClick={handleSeedDefaults}
                      disabled={seeding}
                      className="px-4 py-2 border border-[#E5D7B8] text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      {t.admin.loadReadyMenu}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-start border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5D7B8] bg-[#FBF6EA] text-xs font-semibold text-[#57534E]">
                        <th className="py-3 px-4 text-start">{t.admin.colMeal}</th>
                        <th className="py-3 px-4 text-start">{t.admin.colCategory}</th>
                        <th className="py-3 px-4 text-start">{t.admin.colPrice}</th>
                        <th className="py-3 px-4 text-start">{t.admin.colStatus}</th>
                        <th className="py-3 px-4 text-end">{t.admin.colActions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5D7B8] text-sm">
                      {filteredMeals.map((meal) => {
                        const editedPrice = priceEdits[meal.id];
                        const hasPriceChange =
                          editedPrice !== undefined && Number(editedPrice) !== meal.price;
                        const localized = getLocalizedMealText(
                          meal.id,
                          meal.name,
                          meal.description,
                          lang,
                        );

                        return (
                          <tr key={meal.id} className="hover:bg-[#FBF6EA]/50">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(meal)}
                                  title={t.admin.fieldImage}
                                  className="w-12 h-10 rounded-lg overflow-hidden bg-[#FBF6EA] border border-[#E5D7B8] hover:border-[#991B1B] shrink-0 cursor-pointer relative group"
                                >
                                  <MealArtwork imageKey={meal.imageKey} alt={localized.name} />
                                </button>
                                <div className="min-w-0">
                                  <div className="font-bold text-[#18181B] truncate max-w-[220px]">
                                    <span dir="ltr" className="inline-block">
                                      {localized.name}
                                    </span>
                                  </div>
                                  <div className="text-xs text-[#78716C] tabular-nums">
                                    {meal.prepMinutes} {t.menu.minutesUnit} · {meal.calories}{' '}
                                    {t.menu.caloriesUnit}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-4 text-xs text-[#B45309] font-semibold whitespace-nowrap">
                              {getCategoryLabel(meal.category, lang, categories)}
                            </td>

                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min={VALIDATION_LIMITS.PRICE_MIN}
                                  max={VALIDATION_LIMITS.PRICE_MAX}
                                  step="1"
                                  aria-label={localized.name}
                                  value={
                                    editedPrice !== undefined ? editedPrice : String(meal.price)
                                  }
                                  onChange={(e) =>
                                    setPriceEdits((prev) => ({
                                      ...prev,
                                      [meal.id]: e.target.value,
                                    }))
                                  }
                                  className="w-24 px-2.5 py-1.5 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm font-mono tabular-nums focus:outline-none focus:border-[#991B1B]"
                                />
                                {hasPriceChange && (
                                  <button
                                    type="button"
                                    onClick={() => handleSaveQuickPrice(meal)}
                                    disabled={savingPriceId === meal.id}
                                    className="p-1.5 bg-[#991B1B] text-white rounded-lg hover:bg-[#7F1D1D] cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>

                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateMeal(meal.id, { available: !meal.available })
                                }
                                className={`text-xs font-semibold cursor-pointer whitespace-nowrap ${
                                  meal.available ? 'text-[#16A34A]' : 'text-[#991B1B]'
                                }`}
                              >
                                {meal.available
                                  ? t.admin.availableToggleOn
                                  : t.admin.availableToggleOff}
                              </button>
                            </td>

                            <td className="py-3 px-4 text-end whitespace-nowrap">
                              {confirmDeleteId === meal.id ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleConfirmDelete(meal.id)}
                                    disabled={deletingId === meal.id}
                                    className="px-2.5 py-1 bg-[#991B1B] text-white text-xs font-semibold rounded hover:bg-[#7F1D1D] cursor-pointer"
                                  >
                                    {deletingId === meal.id
                                      ? t.admin.deleting
                                      : t.admin.confirmDelete}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-2 py-1 border border-[#E5D7B8] text-xs rounded hover:bg-[#FBF6EA] cursor-pointer"
                                  >
                                    {t.admin.cancelBtn}
                                  </button>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => openEditModal(meal)}
                                    aria-label={localized.name}
                                    className="p-2 text-[#57534E] hover:text-[#B45309] rounded-lg hover:bg-[#FBF6EA] cursor-pointer"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(meal.id)}
                                    aria-label={localized.name}
                                    className="p-2 text-[#57534E] hover:text-[#991B1B] rounded-lg hover:bg-[#FEF2F2] cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* TAB 4: Working Hours Management */}
          {activeTab === 'hours' && (
            <section
              id="admin-hours-panel"
              className="bg-white border border-[#E5D7B8] rounded-xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-[#E5D7B8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#18181B]">{t.admin.hoursTitle}</h2>
                  <p className="text-xs text-[#57534E] mt-0.5">{t.admin.hoursSubtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={handleResetDefaultHours}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#E5D7B8] text-xs font-semibold rounded-lg hover:bg-[#FBF6EA] cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#B45309]" />
                  <span>{t.admin.hoursResetDefault}</span>
                </button>
              </div>

              <form onSubmit={handleSaveHoursForm} className="p-6 space-y-6">
                {/* Restaurant Open / Temporarily Closed Toggle */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#57534E]">
                    {t.admin.hoursStatusLabel}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setHoursClosed(false);
                        setHoursDirty(true);
                        setHoursSaved(false);
                      }}
                      className={`p-3 rounded-lg border text-start text-xs font-semibold transition-colors cursor-pointer ${
                        !hoursClosed
                          ? 'bg-[#F0FDF4] border-[#16A34A] text-[#15803D]'
                          : 'bg-[#FAF8F5] border-[#E5D7B8] text-[#57534E] hover:bg-[#FBF6EA]'
                      }`}
                    >
                      {t.admin.hoursOpenMode}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setHoursClosed(true);
                        setHoursDirty(true);
                        setHoursSaved(false);
                      }}
                      className={`p-3 rounded-lg border text-start text-xs font-semibold transition-colors cursor-pointer ${
                        hoursClosed
                          ? 'bg-[#FEF2F2] border-[#991B1B] text-[#991B1B]'
                          : 'bg-[#FAF8F5] border-[#E5D7B8] text-[#57534E] hover:bg-[#FBF6EA]'
                      }`}
                    >
                      {t.admin.hoursTempClosedMode}
                    </button>
                  </div>
                </div>

                {/* Quick Apply to All Days */}
                <div className="p-4 bg-[#FBF6EA] border border-[#E5D7B8] rounded-xl flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-[#991B1B]">
                      {t.admin.hoursQuickApplyTitle}
                    </div>
                  </div>
                  <div className="flex items-end gap-2 flex-wrap">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#57534E] mb-1">
                        {t.admin.hoursOpenCol}
                      </label>
                      <input
                        type="time"
                        value={quickOpenTime}
                        onChange={(e) => setQuickOpenTime(e.target.value)}
                        className="px-2.5 py-1.5 bg-white border border-[#E5D7B8] rounded-lg text-xs font-mono tabular-nums focus:outline-none focus:border-[#991B1B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#57534E] mb-1">
                        {t.admin.hoursCloseCol}
                      </label>
                      <input
                        type="time"
                        value={quickCloseTime}
                        onChange={(e) => setQuickCloseTime(e.target.value)}
                        className="px-2.5 py-1.5 bg-white border border-[#E5D7B8] rounded-lg text-xs font-mono tabular-nums focus:outline-none focus:border-[#991B1B]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyHoursToAll}
                      className="px-3.5 py-1.5 bg-[#B45309] text-white text-xs font-semibold rounded-lg hover:bg-[#92400E] cursor-pointer whitespace-nowrap"
                    >
                      {t.admin.hoursApplyAllBtn}
                    </button>
                  </div>
                </div>

                {/* 7-Day Weekly Schedule Table */}
                <div className="overflow-x-auto border border-[#E5D7B8] rounded-xl">
                  <table className="w-full text-start border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5D7B8] bg-[#FBF6EA] text-xs font-semibold text-[#57534E]">
                        <th className="py-3 px-4 text-start">{t.admin.hoursDayCol}</th>
                        <th className="py-3 px-4 text-start">{t.admin.hoursStatusCol}</th>
                        <th className="py-3 px-4 text-start">{t.admin.hoursOpenCol}</th>
                        <th className="py-3 px-4 text-start">{t.admin.hoursCloseCol}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5D7B8] text-sm">
                      {DAYS_OF_WEEK.map((day) => {
                        const cfg = hoursSchedule[day];
                        return (
                          <tr key={day} className="hover:bg-[#FBF6EA]/40">
                            <td className="py-3 px-4 font-bold text-[#18181B] whitespace-nowrap">
                              {t.days[day]}
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateDayHours(day, { isOpen: !cfg.isOpen })
                                }
                                className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                                  cfg.isOpen
                                    ? 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]'
                                    : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                                }`}
                              >
                                {cfg.isOpen ? t.admin.hoursDayOpen : t.admin.hoursDayClosed}
                              </button>
                            </td>
                            <td className="py-3 px-4">
                              <input
                                type="time"
                                disabled={!cfg.isOpen}
                                value={cfg.openTime}
                                onChange={(e) =>
                                  handleUpdateDayHours(day, { openTime: e.target.value })
                                }
                                aria-label={`${t.days[day]} ${t.admin.hoursOpenCol}`}
                                className="px-2.5 py-1.5 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-xs font-mono tabular-nums focus:outline-none focus:border-[#991B1B] disabled:opacity-45"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <input
                                type="time"
                                disabled={!cfg.isOpen}
                                value={cfg.closeTime}
                                onChange={(e) =>
                                  handleUpdateDayHours(day, { closeTime: e.target.value })
                                }
                                aria-label={`${t.days[day]} ${t.admin.hoursCloseCol}`}
                                className="px-2.5 py-1.5 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-xs font-mono tabular-nums focus:outline-none focus:border-[#991B1B] disabled:opacity-45"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Restaurant WhatsApp Number for Order Dispatch */}
                <div
                  id="admin-whatsapp-field"
                  className="p-4 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl space-y-2"
                >
                  <label className="flex items-center gap-2 text-xs font-bold text-[#166534]">
                    <MessageCircle className="w-4 h-4 text-[#16A34A] shrink-0" />
                    <span>{t.admin.whatsappPhoneLabel}</span>
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    maxLength={VALIDATION_LIMITS.WHATSAPP_PHONE_MAX}
                    value={whatsappPhone}
                    onChange={(e) => {
                      setWhatsappPhone(e.target.value);
                      setHoursDirty(true);
                      setHoursSaved(false);
                      setHoursError(null);
                    }}
                    placeholder={t.admin.whatsappPhonePlaceholder}
                    className="w-full px-3 py-2 bg-white border border-[#BBF7D0] rounded-lg text-sm font-mono tabular-nums focus:outline-none focus:border-[#16A34A]"
                  />
                  <p className="text-[11px] text-[#166534]/90">{t.admin.whatsappPhoneHint}</p>
                </div>

                {/* Optional Customer Note */}
                <div>
                  <label className="block text-xs font-semibold text-[#57534E] mb-1">
                    {t.admin.hoursNoteLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={VALIDATION_LIMITS.HOURS_NOTE_MAX}
                    value={hoursNote}
                    onChange={(e) => {
                      setHoursNote(e.target.value);
                      setHoursDirty(true);
                      setHoursSaved(false);
                    }}
                    placeholder={t.admin.hoursNotePlaceholder}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm focus:outline-none focus:border-[#991B1B]"
                  />
                </div>

                {hoursError && (
                  <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-2.5">
                    {hoursError}
                  </p>
                )}

                {hoursSaved && (
                  <p className="text-xs text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg p-2.5">
                    {t.admin.hoursSavedSuccess}
                  </p>
                )}

                <div className="flex items-center justify-end pt-2 border-t border-[#E5D7B8]">
                  <button
                    type="submit"
                    disabled={savingHours}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#991B1B] text-white text-xs font-semibold rounded-lg border border-[#C99728]/50 hover:bg-[#7F1D1D] cursor-pointer disabled:opacity-60"
                  >
                    <Check className="w-4 h-4 text-[#FDE68A]" />
                    <span>{savingHours ? t.admin.savingBtn : t.admin.hoursSaveBtn}</span>
                  </button>
                </div>
              </form>
            </section>
          )}
        </main>
      </div>

      {/* Add / Edit Meal Modal */}
      {isMealModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <div className="w-full max-w-lg bg-white border border-[#E5D7B8] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E5D7B8] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#18181B]">
                {editingMeal
                  ? `${t.admin.modalEditTitle} ${getLocalizedMealText(editingMeal.id, editingMeal.name, editingMeal.description, lang).name}`
                  : t.admin.modalAddTitle}
              </h3>
              <button
                type="button"
                onClick={() => setIsMealModalOpen(false)}
                className="p-1.5 text-[#57534E] hover:text-[#991B1B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMealForm} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1">
                  {t.admin.fieldName}
                </label>
                <input
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.NAME_MAX}
                  value={mealForm.name}
                  onChange={(e) => setMealForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm focus:outline-none focus:border-[#991B1B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1">
                  {t.admin.fieldDesc}
                </label>
                <textarea
                  rows={2}
                  required
                  maxLength={VALIDATION_LIMITS.DESC_MAX}
                  value={mealForm.description}
                  onChange={(e) => setMealForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm focus:outline-none focus:border-[#991B1B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-[#57534E]">
                      {t.admin.fieldCategory}
                    </label>
                    <button
                      type="button"
                      onClick={() => openCategoryModal(true)}
                      className="text-[11px] font-semibold text-[#991B1B] hover:underline cursor-pointer"
                    >
                      + {t.admin.addCategoryBtn}
                    </button>
                  </div>
                  <select
                    value={mealForm.category}
                    onChange={(e) =>
                      setMealForm((f) => ({ ...f, category: e.target.value as MealCategory }))
                    }
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm focus:outline-none focus:border-[#991B1B]"
                  >
                    {allCategoryIds.map((cat) => (
                      <option key={cat} value={cat}>
                        {getCategoryLabel(cat, lang, categories)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#57534E] mb-1">
                    {t.admin.fieldPrice}
                  </label>
                  <input
                    type="number"
                    required
                    min={VALIDATION_LIMITS.PRICE_MIN}
                    max={VALIDATION_LIMITS.PRICE_MAX}
                    step="1"
                    value={mealForm.price}
                    onChange={(e) => setMealForm((f) => ({ ...f, price: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm tabular-nums focus:outline-none focus:border-[#991B1B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#57534E] mb-1">
                    {t.admin.fieldPrep}
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={180}
                    value={mealForm.prepMinutes}
                    onChange={(e) => setMealForm((f) => ({ ...f, prepMinutes: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm tabular-nums focus:outline-none focus:border-[#991B1B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#57534E] mb-1">
                    {t.admin.fieldCalories}
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={5000}
                    value={mealForm.calories}
                    onChange={(e) => setMealForm((f) => ({ ...f, calories: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm tabular-nums focus:outline-none focus:border-[#991B1B]"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-semibold text-[#57534E]">
                  {t.admin.fieldImage}
                </label>

                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#FBF6EA] border border-[#E5D7B8] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setImageMode('upload')}
                    className={`py-1.5 px-2 text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 cursor-pointer ${
                      imageMode === 'upload'
                        ? 'bg-[#991B1B] text-white shadow-sm'
                        : 'text-[#57534E] hover:text-[#991B1B]'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{t.admin.imageModeUpload}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageMode('url')}
                    className={`py-1.5 px-2 text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 cursor-pointer ${
                      imageMode === 'url'
                        ? 'bg-[#991B1B] text-white shadow-sm'
                        : 'text-[#57534E] hover:text-[#991B1B]'
                    }`}
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>{t.admin.imageModeUrl}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageMode('preset')}
                    className={`py-1.5 px-2 text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 cursor-pointer ${
                      imageMode === 'preset'
                        ? 'bg-[#991B1B] text-white shadow-sm'
                        : 'text-[#57534E] hover:text-[#991B1B]'
                    }`}
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>{t.admin.imageModePreset}</span>
                  </button>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-24 h-20 rounded-lg overflow-hidden border border-[#E5D7B8] bg-[#FBF6EA] shrink-0">
                    <MealArtwork
                      imageKey={mealForm.imageKey || IMAGE_PRESET_OPTIONS[0].value}
                      alt={mealForm.name || t.admin.imagePreviewLabel}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    {imageMode === 'upload' ? (
                      <div className="space-y-1.5">
                        <label className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 bg-[#FAF8F5] border border-dashed border-[#C99728] rounded-lg text-xs font-semibold text-[#991B1B] hover:bg-[#FBF6EA] cursor-pointer">
                          <Upload className="w-4 h-4 text-[#B45309]" />
                          <span>
                            {processingImage ? t.admin.imageProcessing : t.admin.uploadPhotoBtn}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={processingImage}
                            onChange={handleUploadMealImage}
                            className="sr-only"
                          />
                        </label>
                        <p className="text-[11px] text-[#78716C]">{t.admin.uploadPhotoHint}</p>
                      </div>
                    ) : imageMode === 'url' ? (
                      <input
                        type="url"
                        value={mealForm.imageKey.startsWith('data:') ? '' : mealForm.imageKey}
                        onChange={(e) => setMealForm((f) => ({ ...f, imageKey: e.target.value }))}
                        placeholder={t.admin.imageUrlPlaceholder}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm focus:outline-none focus:border-[#991B1B]"
                      />
                    ) : (
                      <select
                        value={
                          IMAGE_PRESET_OPTIONS.some((o) => o.value === mealForm.imageKey)
                            ? mealForm.imageKey
                            : IMAGE_PRESET_OPTIONS[0].value
                        }
                        onChange={(e) => setMealForm((f) => ({ ...f, imageKey: e.target.value }))}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm focus:outline-none focus:border-[#991B1B]"
                      >
                        {IMAGE_PRESET_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {t.imagePresets[opt.value] || opt.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#18181B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mealForm.available}
                    onChange={(e) => setMealForm((f) => ({ ...f, available: e.target.checked }))}
                    className="accent-[#991B1B]"
                  />
                  <span>{t.admin.fieldAvailable}</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#18181B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mealForm.featured}
                    onChange={(e) => setMealForm((f) => ({ ...f, featured: e.target.checked }))}
                    className="accent-[#991B1B]"
                  />
                  <span>{t.admin.fieldFeatured}</span>
                </label>
              </div>

              {mealFormError && (
                <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-2.5">
                  {mealFormError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5D7B8]">
                <button
                  type="button"
                  onClick={() => setIsMealModalOpen(false)}
                  className="px-4 py-2 border border-[#E5D7B8] text-xs font-semibold rounded-lg hover:bg-[#FBF6EA] cursor-pointer"
                >
                  {t.admin.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={savingMeal || processingImage}
                  className="px-5 py-2 bg-[#991B1B] text-white text-xs font-semibold rounded-lg hover:bg-[#7F1D1D] cursor-pointer disabled:opacity-60"
                >
                  {savingMeal
                    ? t.admin.savingBtn
                    : editingMeal
                      ? t.admin.saveEditsBtn
                      : t.admin.createMealBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-md bg-white border border-[#E5D7B8] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E5D7B8] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#18181B]">{t.admin.categoryModalTitle}</h3>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-1.5 text-[#57534E] hover:text-[#991B1B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategoryForm} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1">
                  {t.admin.categoryNameLabel}
                </label>
                <input
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.CATEGORY_NAME_MAX}
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder={t.admin.categoryNamePlaceholder}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm focus:outline-none focus:border-[#991B1B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1">
                  {t.admin.categoryNameFrLabel}
                </label>
                <input
                  type="text"
                  maxLength={VALIDATION_LIMITS.CATEGORY_NAME_MAX}
                  value={categoryNameFr}
                  onChange={(e) => setCategoryNameFr(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm focus:outline-none focus:border-[#991B1B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1">
                  {t.admin.categoryNameEnLabel}
                </label>
                <input
                  type="text"
                  maxLength={VALIDATION_LIMITS.CATEGORY_NAME_MAX}
                  value={categoryNameEn}
                  onChange={(e) => setCategoryNameEn(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm focus:outline-none focus:border-[#991B1B]"
                />
              </div>

              {categoryError && (
                <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-2.5">
                  {categoryError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5D7B8]">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 border border-[#E5D7B8] text-xs font-semibold rounded-lg hover:bg-[#FBF6EA] cursor-pointer"
                >
                  {t.admin.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={savingCategory}
                  className="px-5 py-2 bg-[#991B1B] text-white text-xs font-semibold rounded-lg hover:bg-[#7F1D1D] cursor-pointer disabled:opacity-60"
                >
                  {savingCategory ? t.admin.savingBtn : t.admin.createCategoryBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
