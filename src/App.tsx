import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { Bell, Globe, LogIn, Mail, Shield, X } from 'lucide-react';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebase';
import { INITIAL_MEALS_SEED, LEGACY_SAMPLE_MEAL_IDS } from './data/initialMeals';
import { TRANSLATIONS, type Language } from './i18n';
import type {
  AdminNotification,
  CartItem,
  Meal,
  MenuCategory,
  Order,
  OrderStatus,
  OrderType,
  PaymentMethod,
  UserProfile,
  WeeklySchedule,
  WorkingHoursSettings,
} from './types';
import {
  DAYS_OF_WEEK,
  DEFAULT_WEEKLY_SCHEDULE,
  DEFAULT_WORKING_HOURS,
  VALIDATION_LIMITS,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopBar, type AppView } from './components/TopBar';
import { HeroSection } from './components/HeroSection';
import { MenuSection } from './components/MenuSection';
import { AboutSection } from './components/AboutSection';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { OrdersAndAccountView } from './components/OrdersAndAccountView';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { sanitizeWhatsappPhoneInput, type WhatsappOrderSummary } from './utils/whatsapp';
import {
  installSoundUnlock,
  isSoundReady,
  onSoundReadyChange,
  playNewOrderSound,
  playStatusSound,
  unlockSound,
} from './utils/alerts';

const NEW_ORDER_REPEAT_MS = 6000;

type StatusToast = { orderId: string; orderNumber: string; status: OrderStatus; orderType: OrderType };

const LANGUAGE_OPTIONS: { code: Language; label: string }[] = [
  { code: 'ar', label: 'العربية' },
  { code: 'fr', label: 'Français' },
  { code: 'en', label: 'English' },
];

function checkIsAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return path === '/admin' || path.endsWith('/admin') || hash === '#admin' || params.get('admin') === '1';
}

function RestaurantApp() {
  const [isAdminPortal, setIsAdminPortal] = useState<boolean>(() => checkIsAdminRoute());
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('marhaba_lang');
      if (saved === 'ar' || saved === 'fr' || saved === 'en') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'ar';
  });

  const t = TRANSLATIONS[lang] ?? TRANSLATIONS.ar;

  const handleLanguageChange = useCallback((nextLang: Language) => {
    const nextTrans = TRANSLATIONS[nextLang] ?? TRANSLATIONS.ar;
    document.documentElement.lang = nextLang;
    document.documentElement.dir = nextTrans.dir;
    document.title = nextTrans.htmlTitle;
    try {
      localStorage.setItem('marhaba_lang', nextLang);
    } catch {
      // Ignore storage write errors
    }
    setLang(nextLang);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;
    document.title = t.htmlTitle;
    try {
      localStorage.setItem('marhaba_lang', lang);
    } catch {
      // Ignore storage write errors
    }
  }, [lang, t.dir, t.htmlTitle]);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [bannerVerifyMsg, setBannerVerifyMsg] = useState<string | null>(null);
  const [checkingVerification, setCheckingVerification] = useState(false);

  const [activeView, setActiveView] = useState<AppView>('menu');
  const [meals, setMeals] = useState<Meal[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loadingMeals, setLoadingMeals] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [liveToast, setLiveToast] = useState<AdminNotification | null>(null);
  const [alertIds, setAlertIds] = useState<string[]>([]);
  const [soundReady, setSoundReady] = useState(isSoundReady);
  const [openOrdersSignal, setOpenOrdersSignal] = useState(0);
  const [statusToast, setStatusToast] = useState<StatusToast | null>(null);
  const [workingHours, setWorkingHours] = useState<WorkingHoursSettings>(DEFAULT_WORKING_HOURS);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const seededOnceRef = useRef(false);
  const knownNotificationIdsRef = useRef<Set<string>>(new Set());
  const initialNotifLoadRef = useRef(true);
  const selfCancelledIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const removeUnlock = installSoundUnlock();
    const removeListener = onSoundReadyChange(setSoundReady);
    return () => {
      removeUnlock();
      removeListener();
    };
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      setIsAdminPortal(checkIsAdminRoute());
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const syncUserAccessAndProfile = useCallback(async (currentUser: User) => {
    const verified = Boolean(currentUser.emailVerified);
    setIsEmailVerified(verified);

    const bootstrapMatch =
      verified &&
      (currentUser.email || '').toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

    let adminFlag = bootstrapMatch;
    if (!adminFlag && verified) {
      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        adminFlag = adminSnap.exists();
      } catch {
        adminFlag = false;
      }
    }
    setIsAdmin(adminFlag);

    if (!verified) {
      setUserProfile({
        uid: currentUser.uid,
        displayName: (currentUser.displayName || 'Guest').slice(0, VALIDATION_LIMITS.NAME_MAX),
        email: (currentUser.email || 'user@example.com').slice(0, 200),
        ...(currentUser.photoURL ? { photoURL: currentUser.photoURL.slice(0, 500) } : {}),
      });
      return;
    }

    // Ensure verified user profile exists in /users/{uid}
    const userRef = doc(db, 'users', currentUser.uid);
    try {
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        const newProfile = {
          uid: currentUser.uid,
          displayName: (currentUser.displayName || 'Guest').slice(
            0,
            VALIDATION_LIMITS.NAME_MAX,
          ),
          email: (currentUser.email || 'user@example.com').slice(0, 200),
          ...(currentUser.photoURL ? { photoURL: currentUser.photoURL.slice(0, 500) } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, newProfile);
        setUserProfile({
          uid: currentUser.uid,
          displayName: newProfile.displayName,
          email: newProfile.email,
          photoURL: newProfile.photoURL,
        });
      } else {
        setUserProfile(snap.data() as UserProfile);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}`);
    }
  }, []);

  // 1. Auth State & Role Check
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthError(null);
      setBannerVerifyMsg(null);

      if (!currentUser) {
        setIsEmailVerified(false);
        setIsAdmin(false);
        setUserProfile(null);
        setMeals([]);
        setCategories([]);
        setOrders([]);
        setNotifications([]);
        setCart([]);
        setAuthReady(true);
        return;
      }

      await syncUserAccessAndProfile(currentUser);
      setAuthReady(true);
    });

    return () => unsub();
  }, [syncUserAccessAndProfile]);

  // 2. Seed official menu and remove legacy sample meals if present
  const seedDefaultMeals = useCallback(async () => {
    if (!user || !isEmailVerified || !isAdmin) return;
    try {
      const existingSnap = await getDocs(collection(db, 'meals'));
      const existingIds = new Set(existingSnap.docs.map((d) => d.id));
      const batch = writeBatch(db);
      for (const legacyId of LEGACY_SAMPLE_MEAL_IDS) {
        if (existingIds.has(legacyId)) {
          batch.delete(doc(db, 'meals', legacyId));
        }
      }
      for (const meal of INITIAL_MEALS_SEED) {
        const mealRef = doc(db, 'meals', meal.id);
        if (existingIds.has(meal.id)) {
          batch.update(mealRef, {
            name: meal.name,
            description: meal.description,
            category: meal.category,
            price: meal.price,
            prepMinutes: meal.prepMinutes,
            calories: meal.calories,
            imageKey: meal.imageKey,
            available: meal.available,
            featured: meal.featured,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(mealRef, {
            ...meal,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'meals');
    }
  }, [user, isAdmin]);

  // 3. Real-time Meals Listener (only when verified & authenticated)
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified) {
      setMeals([]);
      setLoadingMeals(false);
      return;
    }
    setLoadingMeals(true);

    const mealsQuery = query(collection(db, 'meals'), orderBy('category'), limit(200));
    const unsub = onSnapshot(
      mealsQuery,
      async (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Meal);
        setMeals(list);
        setLoadingMeals(false);

        const shouldUpgradeMenu =
          list.length === 0 || list.every((m) => LEGACY_SAMPLE_MEAL_IDS.includes(m.id));
        if (shouldUpgradeMenu && isAdmin && !seededOnceRef.current) {
          seededOnceRef.current = true;
          await seedDefaultMeals();
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'meals');
      },
    );

    return () => unsub();
  }, [authReady, user, isEmailVerified, isAdmin, seedDefaultMeals]);

  // 3b. Real-time Custom Categories Listener (only when verified & authenticated)
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified) {
      setCategories([]);
      return;
    }
    const catQuery = query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(100));
    const unsub = onSnapshot(
      catQuery,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as MenuCategory);
        setCategories(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'categories');
      },
    );
    return () => unsub();
  }, [authReady, user, isEmailVerified]);

  // 4. Real-time Orders Listener (Admin sees all orders; Customer sees their own)
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified) {
      setOrders([]);
      setLoadingOrders(false);
      return;
    }
    setLoadingOrders(true);

    const ordersQuery = isAdmin
      ? query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(200))
      : query(collection(db, 'orders'), where('customerId', '==', user.uid), limit(200));

    const unsub = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Order);
        list.sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
        setOrders(list);
        setLoadingOrders(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      },
    );

    return () => unsub();
  }, [authReady, user, isEmailVerified, isAdmin]);

  // 5. Real-time Admin Notifications Listener
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified || !isAdmin) {
      setNotifications([]);
      setLiveToast(null);
      setAlertIds([]);
      initialNotifLoadRef.current = true;
      knownNotificationIdsRef.current.clear();
      return;
    }

    const notifQuery = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(100));
    const unsub = onSnapshot(
      notifQuery,
      (snapshot) => {
        const list = snapshot.docs.map(
          (d) => ({ id: d.id, ...d.data() }) as AdminNotification,
        );
        setNotifications(list);

        if (initialNotifLoadRef.current) {
          list.forEach((n) => knownNotificationIdsRef.current.add(n.id));
          initialNotifLoadRef.current = false;
        } else {
          const newlyAdded = list.filter(
            (n) => !n.isRead && !knownNotificationIdsRef.current.has(n.id),
          );
          list.forEach((n) => knownNotificationIdsRef.current.add(n.id));
          if (newlyAdded.length > 0) {
            setLiveToast(newlyAdded[0]);
            setAlertIds((prev) => [...prev, ...newlyAdded.map((n) => n.id)]);
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'notifications');
      },
    );

    return () => unsub();
  }, [authReady, user, isEmailVerified, isAdmin]);

  // 5b. Repeat the new-order sound until each new order is opened, handled or silenced
  const hasUnseenNewOrder = alertIds.some((id) => {
    const notif = notifications.find((n) => n.id === id);
    if (!notif || notif.isRead) return false;
    const order = orders.find((o) => o.id === notif.orderId);
    return !order || order.status === 'pending';
  });
  const shouldRing = isAdminPortal && isAdmin && hasUnseenNewOrder;

  useEffect(() => {
    if (!shouldRing || !soundReady) return;
    playNewOrderSound();
    const timer = window.setInterval(playNewOrderSound, NEW_ORDER_REPEAT_MS);
    return () => window.clearInterval(timer);
  }, [shouldRing, soundReady]);

  // 5c. Tell the customer when the restaurant changes an order's status. The last seen
  // statuses are kept on the device, so a change made while the site was closed is
  // shown on the next visit.
  useEffect(() => {
    if (!user || loadingOrders || isAdminPortal) return;
    const ownOrders = orders.filter((o) => o.customerId === user.uid);
    if (ownOrders.length === 0) return;

    const storageKey = `marhaba_order_status_${user.uid}`;
    let seen: Record<string, OrderStatus> = {};
    try {
      seen = JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
    } catch {
      // Ignore unreadable storage
    }

    const changed = ownOrders.find(
      (o) =>
        seen[o.id] &&
        seen[o.id] !== o.status &&
        !(o.status === 'cancelled' && selfCancelledIdsRef.current.has(o.id)),
    );

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(Object.fromEntries(ownOrders.map((o) => [o.id, o.status]))),
      );
    } catch {
      // Ignore storage write errors
    }

    if (changed) {
      setStatusToast({
        orderId: changed.id,
        orderNumber: changed.orderNumber,
        status: changed.status,
        orderType: changed.orderType,
      });
      playStatusSound();
    }
  }, [orders, loadingOrders, user, isAdminPortal]);

  // 6. Real-time Restaurant Working Hours Listener (verified users only)
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified) {
      setWorkingHours(DEFAULT_WORKING_HOURS);
      return;
    }
    const hoursRef = doc(db, 'settings', 'hours');
    const unsub = onSnapshot(
      hoursRef,
      (snap) => {
        if (!snap.exists()) {
          setWorkingHours(DEFAULT_WORKING_HOURS);
          return;
        }
        const data = snap.data() as Partial<WorkingHoursSettings>;
        const mergedSchedule: WeeklySchedule = { ...DEFAULT_WEEKLY_SCHEDULE };
        if (data.schedule) {
          for (const day of DAYS_OF_WEEK) {
            if (data.schedule[day]) {
              mergedSchedule[day] = {
                isOpen: Boolean(data.schedule[day].isOpen),
                openTime: data.schedule[day].openTime || DEFAULT_WEEKLY_SCHEDULE[day].openTime,
                closeTime: data.schedule[day].closeTime || DEFAULT_WEEKLY_SCHEDULE[day].closeTime,
              };
            }
          }
        }
        setWorkingHours({
          id: 'hours',
          isTemporarilyClosed: Boolean(data.isTemporarilyClosed),
          note: typeof data.note === 'string' ? data.note : '',
          whatsappPhone: typeof data.whatsappPhone === 'string' ? data.whatsappPhone : '',
          schedule: mergedSchedule,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'settings/hours');
      },
    );
    return () => unsub();
  }, [authReady, user, isEmailVerified]);

  // Auth Actions
  const handleSignIn = () => {
    setAuthError(null);
    setIsAuthModalOpen(true);
  };

  const handleEmailSignIn = async (email: string, password: string) => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } finally {
      setSigningIn(false);
    }
  };

  const handleEmailSignUp = async (name: string, email: string, password: string) => {
    setSigningIn(true);
    setAuthError(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, {
        displayName: name.slice(0, VALIDATION_LIMITS.NAME_MAX),
      });
      setUserProfile({
        uid: cred.user.uid,
        displayName: name.slice(0, VALIDATION_LIMITS.NAME_MAX),
        email: (cred.user.email || email).slice(0, 200),
      });
      try {
        await sendEmailVerification(cred.user);
      } catch {
        // User can request resend from verification banner if initial send fails
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handlePasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } finally {
      setSigningIn(false);
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
  };

  const handleCheckVerification = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    if (auth.currentUser.emailVerified) {
      await auth.currentUser.getIdToken(true);
      await syncUserAccessAndProfile(auth.currentUser);
      return true;
    }
    return false;
  };

  const handleSwitchAccount = async () => {
    await signOut(auth);
    setIsAuthModalOpen(true);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveView('menu');
  };

  const handleExitAdminPortal = () => {
    try {
      window.history.pushState({}, '', '/');
    } catch {
      window.location.hash = '';
    }
    setIsAdminPortal(false);
    setActiveView('menu');
  };

  // Cart Handlers
  const handleAddToCart = (meal: Meal) => {
    if (!meal.available) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.meal.id === meal.id);
      if (existing) {
        return prev.map((item) =>
          item.meal.id === meal.id
            ? { ...item, quantity: Math.min(VALIDATION_LIMITS.MAX_ITEM_QTY, item.quantity + 1) }
            : item,
        );
      }
      if (prev.length >= VALIDATION_LIMITS.MAX_ORDER_ITEMS) return prev;
      return [...prev, { meal, quantity: 1 }];
    });
  };

  const handleUpdateQty = (mealId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.meal.id === mealId
            ? { ...item, quantity: Math.min(VALIDATION_LIMITS.MAX_ITEM_QTY, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (mealId: string) => {
    setCart((prev) => prev.filter((item) => item.meal.id !== mealId));
  };

  // Place Order + Atomic Admin Notification Batch
  const handlePlaceOrder = async (input: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    orderType: OrderType;
    paymentMethod: PaymentMethod;
    paymentReference?: string;
    notes: string;
  }): Promise<{ orderId: string; orderNumber: string; whatsappSummary: WhatsappOrderSummary }> => {
    if (!user || !isEmailVerified) throw new Error('Verified authentication required');

    const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const orderNumber = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;

    const orderItems = cart.slice(0, VALIDATION_LIMITS.MAX_ORDER_ITEMS).map((item) => {
      const liveMeal = meals.find((m) => m.id === item.meal.id);
      const unitPrice = liveMeal ? liveMeal.price : item.meal.price;
      return {
        mealId: item.meal.id,
        // Must equal the live menu name: firestore.rules (menuPrice) rejects any other value.
        name: liveMeal ? liveMeal.name : item.meal.name,
        price: unitPrice,
        quantity: Math.round(item.quantity),
        imageKey: item.meal.imageKey.startsWith('data:')
          ? 'svg:main'
          : item.meal.imageKey.slice(0, VALIDATION_LIMITS.ORDER_IMAGE_KEY_MAX),
      };
    });

    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryFee = input.orderType === 'delivery' ? VALIDATION_LIMITS.DELIVERY_FEE : 0;
    const total = subtotal + deliveryFee;

    const paymentStatus =
      input.paymentMethod === 'electronic' ? 'pending_electronic' : 'pending_cash';

    const orderPayload: Record<string, unknown> = {
      id: orderId,
      orderNumber,
      customerId: user.uid,
      customerName: input.customerName.slice(0, VALIDATION_LIMITS.NAME_MAX),
      customerEmail: (user.email || 'customer@example.com').slice(0, 200),
      customerPhone: input.customerPhone.slice(0, VALIDATION_LIMITS.PHONE_MAX),
      deliveryAddress: input.deliveryAddress.slice(0, VALIDATION_LIMITS.ADDRESS_MAX),
      orderType: input.orderType,
      paymentMethod: input.paymentMethod,
      paymentStatus,
      status: 'pending',
      items: orderItems,
      subtotal,
      deliveryFee,
      total,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (input.paymentReference) {
      orderPayload.paymentReference = input.paymentReference.slice(0, 100);
    }
    if (input.notes) {
      orderPayload.notes = input.notes.slice(0, VALIDATION_LIMITS.NOTES_MAX);
    }

    const notifPayload = {
      id: orderId,
      orderId,
      orderNumber,
      type: 'new_order',
      title: `${t.toast.newOrderTitlePrefix} ${input.customerName}`.slice(0, 140),
      message: `${orderItems.map((i) => `${i.name} (×${i.quantity})`).join(' · ')}`.slice(0, 400),
      customerId: user.uid,
      customerName: input.customerName.slice(0, VALIDATION_LIMITS.NAME_MAX),
      paymentMethod: input.paymentMethod,
      total,
      isRead: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const batch = writeBatch(db);
    batch.set(doc(db, 'orders', orderId), orderPayload);
    batch.set(doc(db, 'notifications', orderId), notifPayload);

    try {
      await batch.commit();
      setCart([]);
      const whatsappSummary: WhatsappOrderSummary = {
        orderNumber,
        customerName: input.customerName.slice(0, VALIDATION_LIMITS.NAME_MAX),
        customerPhone: input.customerPhone.slice(0, VALIDATION_LIMITS.PHONE_MAX),
        deliveryAddress: input.deliveryAddress.slice(0, VALIDATION_LIMITS.ADDRESS_MAX),
        orderType: input.orderType,
        paymentMethod: input.paymentMethod,
        paymentReference: input.paymentReference?.slice(0, 100),
        items: orderItems.map((i) => ({
          name: i.name,
          quantity: i.quantity,
          price: i.price,
        })),
        subtotal,
        deliveryFee,
        total,
        notes: input.notes ? input.notes.slice(0, VALIDATION_LIMITS.NOTES_MAX) : undefined,
      };
      return { orderId, orderNumber, whatsappSummary };
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
    }
  };

  // Customer Order Cancel (pending orders only)
  const handleCancelOrder = async (orderId: string) => {
    if (!user || !isEmailVerified) return;
    const target = orders.find((o) => o.id === orderId);
    if (target && target.status !== 'pending') return;
    selfCancelledIdsRef.current.add(orderId);
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      selfCancelledIdsRef.current.delete(orderId);
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  // Customer Profile Update
  const handleSaveProfile = async (updates: {
    displayName: string;
    phone: string;
    address: string;
  }) => {
    if (!user || !isEmailVerified) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: updates.displayName,
        phone: updates.phone,
        address: updates.address,
        updatedAt: serverTimestamp(),
      });
      setUserProfile((prev) => (prev ? { ...prev, ...updates } : prev));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  // Admin Meal CRUD
  const handleCreateMeal = async (mealInput: Omit<Meal, 'id' | 'createdAt' | 'updatedAt'>) => {
    const mealId = `meal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'meals', mealId), {
        ...mealInput,
        id: mealId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `meals/${mealId}`);
    }
  };

  const handleUpdateMeal = async (
    mealId: string,
    updates: Partial<Omit<Meal, 'id' | 'createdAt' | 'updatedAt'>>,
  ) => {
    try {
      await updateDoc(doc(db, 'meals', mealId), {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `meals/${mealId}`);
    }
  };

  const handleDeleteMeal = async (mealId: string) => {
    try {
      await deleteDoc(doc(db, 'meals', mealId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `meals/${mealId}`);
    }
  };

  // Admin Category CRUD
  const handleCreateCategory = async (input: {
    name: string;
    nameFr?: string;
    nameEn?: string;
  }): Promise<string> => {
    const slug = input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 18);
    const categoryId = `cat_${slug ? `${slug}_` : ''}${Date.now().toString(36)}`.slice(
      0,
      VALIDATION_LIMITS.CATEGORY_ID_MAX,
    );
    const payload: Record<string, unknown> = {
      id: categoryId,
      name: input.name.slice(0, VALIDATION_LIMITS.CATEGORY_NAME_MAX),
      sortOrder: categories.length + 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.nameFr) {
      payload.nameFr = input.nameFr.slice(0, VALIDATION_LIMITS.CATEGORY_NAME_MAX);
    }
    if (input.nameEn) {
      payload.nameEn = input.nameEn.slice(0, VALIDATION_LIMITS.CATEGORY_NAME_MAX);
    }
    try {
      await setDoc(doc(db, 'categories', categoryId), payload);
      return categoryId;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `categories/${categoryId}`);
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    try {
      await deleteDoc(doc(db, 'categories', categoryId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `categories/${categoryId}`);
    }
  };

  // Admin Order & Notification Actions
  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (status === 'cancelled') {
      const target = orders.find((o) => o.id === orderId);
      if (target && target.status !== 'pending') return;
    }
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleMarkCashPaid = async (orderId: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        paymentStatus: 'paid_cash',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleMarkElectronicPaid = async (orderId: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        paymentStatus: 'paid_electronic',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleMarkNotificationRead = async (notificationId: string) => {
    try {
      await updateDoc(doc(db, 'notifications', notificationId), {
        isRead: true,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `notifications/${notificationId}`);
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    const unread = notifications.filter((n) => !n.isRead);
    if (unread.length === 0) return;
    const batch = writeBatch(db);
    unread.forEach((n) => {
      batch.update(doc(db, 'notifications', n.id), {
        isRead: true,
        updatedAt: serverTimestamp(),
      });
    });
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'notifications');
    }
  };

  const handleDeleteNotification = async (notificationId: string) => {
    try {
      await deleteDoc(doc(db, 'notifications', notificationId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `notifications/${notificationId}`);
    }
  };

  // Admin Working Hours & WhatsApp Settings Save
  const handleSaveWorkingHours = async (input: {
    isTemporarilyClosed: boolean;
    note: string;
    whatsappPhone: string;
    schedule: WeeklySchedule;
  }) => {
    const cleanNote = input.note.trim().slice(0, VALIDATION_LIMITS.HOURS_NOTE_MAX);
    const cleanWhatsappPhone = sanitizeWhatsappPhoneInput(input.whatsappPhone);
    const sanitizedSchedule: WeeklySchedule = { ...DEFAULT_WEEKLY_SCHEDULE };
    for (const day of DAYS_OF_WEEK) {
      const cfg = input.schedule[day];
      sanitizedSchedule[day] = {
        isOpen: Boolean(cfg?.isOpen),
        openTime: VALIDATION_LIMITS.TIME_PATTERN.test(cfg?.openTime || '')
          ? cfg.openTime
          : DEFAULT_WEEKLY_SCHEDULE[day].openTime,
        closeTime: VALIDATION_LIMITS.TIME_PATTERN.test(cfg?.closeTime || '')
          ? cfg.closeTime
          : DEFAULT_WEEKLY_SCHEDULE[day].closeTime,
      };
    }

    const hoursRef = doc(db, 'settings', 'hours');
    try {
      const existingSnap = await getDoc(hoursRef);
      if (!existingSnap.exists()) {
        await setDoc(hoursRef, {
          id: 'hours',
          isTemporarilyClosed: Boolean(input.isTemporarilyClosed),
          note: cleanNote,
          whatsappPhone: cleanWhatsappPhone,
          schedule: sanitizedSchedule,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(hoursRef, {
          isTemporarilyClosed: Boolean(input.isTemporarilyClosed),
          note: cleanNote,
          whatsappPhone: cleanWhatsappPhone,
          schedule: sanitizedSchedule,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/hours');
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const unreadNotifications = notifications.filter((n) => !n.isRead).length;

  const handleNavigate = (view: AppView) => {
    if ((view === 'orders' || view === 'account') && !user) {
      handleSignIn();
      return;
    }
    setActiveView(view);
    if (view === 'about') {
      setTimeout(() => {
        document.getElementById('about-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    }
  };

  const scrollToMenu = () => {
    document.getElementById('menu-catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <div className="text-sm font-semibold text-[#991B1B]">{t.loadingApp}</div>
      </div>
    );
  }

  if (isAdminPortal) {
    return (
      <div dir={t.dir} className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#18181B]">
        <header className="bg-[#FAF8F5]/95 border-b border-[#E5D7B8]">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span dir="ltr" className="font-display text-2xl font-bold text-[#991B1B] tracking-tight">
                complexe marhaba
              </span>
              <span className="hidden sm:inline text-xs font-semibold text-[#B45309]">
                · {t.admin.panelTitle}
              </span>
            </div>

            <div
              translate="no"
              className="notranslate inline-flex items-center gap-1 p-1 bg-[#FBF6EA] border border-[#E5D7B8] rounded-lg"
            >
              <Globe className="w-3.5 h-3.5 text-[#B45309] mx-1.5 shrink-0" />
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  translate="no"
                  aria-pressed={lang === opt.code}
                  onClick={() => handleLanguageChange(opt.code)}
                  className={`notranslate px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === opt.code
                      ? 'bg-[#991B1B] text-white shadow-sm'
                      : 'text-[#57534E] hover:text-[#991B1B]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Real-time Admin Toast Notification (only inside Admin Portal) */}
        {isAdmin && liveToast && hasUnseenNewOrder && (
          <div className="fixed bottom-5 inset-x-4 sm:inset-x-auto sm:start-5 z-50 sm:max-w-sm sm:w-full bg-[#18181B] text-white border border-[#C99728] rounded-xl p-4 shadow-lg flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#991B1B] border border-[#C99728]/50 flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4 text-[#FDE68A]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold">{liveToast.title}</div>
              <div className="text-xs text-stone-300 mt-0.5 line-clamp-2">{liveToast.message}</div>
              <div className="mt-2 flex items-center gap-3">
                <span className="text-xs font-mono tabular-nums text-[#FDE68A]">
                  {liveToast.total} {t.currency}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void handleMarkNotificationRead(liveToast.id);
                    setLiveToast(null);
                    setAlertIds([]);
                    setOpenOrdersSignal((n) => n + 1);
                  }}
                  className="px-3 py-1.5 bg-[#991B1B] text-white text-xs font-semibold rounded-lg hover:bg-[#7F1D1D] cursor-pointer"
                >
                  {t.admin.viewOrderBtn}
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setLiveToast(null);
                setAlertIds([]);
              }}
              aria-label={t.toast.stopSound}
              className="text-stone-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex-1">
          {!user ? (
            <div className="max-w-md mx-auto px-6 py-16">
              <div className="bg-white border border-[#E5D7B8] rounded-xl p-8 text-center space-y-5">
                <div className="w-12 h-12 mx-auto rounded-xl bg-[#FBF6EA] border border-[#C99728] flex items-center justify-center text-[#991B1B]">
                  <Shield className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h1 className="font-display text-2xl font-bold text-[#18181B]">
                    {t.adminGate.portalTitle}
                  </h1>
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    {t.adminGate.portalSubtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={signingIn}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#991B1B] text-white text-sm font-semibold rounded-lg border border-[#C99728]/50 hover:bg-[#7F1D1D] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <LogIn className="w-4 h-4 text-[#FDE68A]" />
                  <span>{signingIn ? t.hero.signingIn : t.adminGate.signInBtn}</span>
                </button>
                {authError && (
                  <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
                    {authError}
                  </p>
                )}
              </div>
            </div>
          ) : !isAdmin ? (
            <div className="max-w-md mx-auto px-6 py-16">
              <div className="bg-white border border-[#E5D7B8] rounded-xl p-8 text-center space-y-5">
                <div className="w-12 h-12 mx-auto rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center text-[#991B1B]">
                  <Shield className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h1 className="text-xl font-bold text-[#18181B]">
                    {t.adminGate.unauthorizedTitle}
                  </h1>
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    {t.adminGate.unauthorizedDesc}
                  </p>
                  {user.email && (
                    <p className="text-xs font-mono text-[#78716C] pt-1">{user.email}</p>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handleSwitchAccount}
                    className="flex-1 px-4 py-2.5 bg-[#991B1B] text-white text-xs font-semibold rounded-lg hover:bg-[#7F1D1D] cursor-pointer"
                  >
                    {t.adminGate.switchAccountBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handleExitAdminPortal}
                    className="flex-1 px-4 py-2.5 bg-white border border-[#E5D7B8] text-[#18181B] text-xs font-semibold rounded-lg hover:bg-[#FBF6EA] cursor-pointer"
                  >
                    {t.adminGate.backToStorefrontBtn}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <AdminDashboard
              soundReady={soundReady}
              onEnableSound={() => {
                unlockSound();
              }}
              openOrdersSignal={openOrdersSignal}
              lang={lang}
              meals={meals}
              categories={categories}
              orders={orders}
              notifications={notifications}
              workingHours={workingHours}
              adminEmail={user?.email || BOOTSTRAP_ADMIN_EMAIL}
              onCreateMeal={handleCreateMeal}
              onUpdateMeal={handleUpdateMeal}
              onDeleteMeal={handleDeleteMeal}
              onSeedDefaultMeals={seedDefaultMeals}
              onCreateCategory={handleCreateCategory}
              onDeleteCategory={handleDeleteCategory}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onMarkCashPaid={handleMarkCashPaid}
              onMarkElectronicPaid={handleMarkElectronicPaid}
              onMarkNotificationRead={handleMarkNotificationRead}
              onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
              onDeleteNotification={handleDeleteNotification}
              onSaveWorkingHours={handleSaveWorkingHours}
              onSignOut={handleSignOut}
              onBackToStorefront={handleExitAdminPortal}
            />
          )}
        </div>

        <AuthModal
          lang={lang}
          open={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onEmailSignIn={handleEmailSignIn}
          onEmailSignUp={handleEmailSignUp}
          onPasswordReset={handlePasswordReset}
          onGoogleSignIn={handleGoogleSignIn}
          signingIn={signingIn}
        />
      </div>
    );
  }

  return (
    <div dir={t.dir} className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#18181B]">
      <TopBar
        lang={lang}
        activeView={activeView}
        onNavigate={handleNavigate}
        isSignedIn={Boolean(user)}
        isAdmin={false}
        cartCount={cartCount}
        unreadNotifications={0}
        onOpenCart={() => setIsCartOpen(true)}
        onSignIn={handleSignIn}
      />

      {/* Compact Non-Sticky Language Toolbar */}
      <div className="max-w-6xl w-full mx-auto px-6 pt-4 flex items-center justify-end relative z-20">
        <div
          translate="no"
          className="notranslate inline-flex items-center gap-1 p-1 bg-[#FBF6EA] border border-[#E5D7B8] rounded-lg"
        >
          <Globe className="w-3.5 h-3.5 text-[#B45309] mx-1.5 shrink-0" />
          {LANGUAGE_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              translate="no"
              aria-pressed={lang === opt.code}
              onClick={() => handleLanguageChange(opt.code)}
              className={`notranslate px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === opt.code
                  ? 'bg-[#991B1B] text-white shadow-sm'
                  : 'text-[#57534E] hover:text-[#991B1B]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1">
        {user && !isEmailVerified && (
          <div className="max-w-6xl mx-auto px-6 pt-4">
            <div className="bg-[#FBF6EA] border border-[#C99728] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-[#991B1B]">
                    {t.authModal.verificationTitle}
                  </div>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    {t.authModal.verificationDesc}
                  </p>
                  {bannerVerifyMsg && (
                    <p className="text-xs font-semibold text-[#18181B] pt-1">{bannerVerifyMsg}</p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={checkingVerification}
                  onClick={async () => {
                    setCheckingVerification(true);
                    setBannerVerifyMsg(null);
                    try {
                      const ok = await handleCheckVerification();
                      if (!ok) setBannerVerifyMsg(t.authModal.verificationStillPending);
                    } finally {
                      setCheckingVerification(false);
                    }
                  }}
                  className="px-3 py-1.5 bg-[#991B1B] text-white text-xs font-semibold rounded-lg hover:bg-[#7F1D1D] cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  {checkingVerification
                    ? t.authModal.checkingVerification
                    : t.authModal.checkVerifiedBtn}
                </button>
                <button
                  type="button"
                  disabled={checkingVerification}
                  onClick={async () => {
                    setCheckingVerification(true);
                    setBannerVerifyMsg(null);
                    try {
                      await handleResendVerification();
                      setBannerVerifyMsg(t.authModal.verificationSentSuccess);
                    } finally {
                      setCheckingVerification(false);
                    }
                  }}
                  className="px-3 py-1.5 bg-white border border-[#E5D7B8] text-[#18181B] text-xs font-semibold rounded-lg hover:bg-[#FAF8F5] cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  {t.authModal.resendVerificationBtn}
                </button>
              </div>
            </div>
          </div>
        )}

        {(activeView === 'orders' || activeView === 'account') && user ? (
          <OrdersAndAccountView
            lang={lang}
            mode={activeView}
            orders={orders}
            loadingOrders={loadingOrders}
            userProfile={userProfile}
            onCancelOrder={handleCancelOrder}
            onSaveProfile={handleSaveProfile}
            onSignOut={handleSignOut}
            onGoToMenu={() => setActiveView('menu')}
            isEmailVerified={isEmailVerified}
            onResendVerification={handleResendVerification}
            onCheckVerification={handleCheckVerification}
            restaurantWhatsappPhone={workingHours.whatsappPhone || ''}
          />
        ) : (
          <>
            <HeroSection
              lang={lang}
              isSignedIn={Boolean(user)}
              userName={userProfile?.displayName || user?.displayName}
              authError={authError}
              signingIn={signingIn}
              onSignIn={handleSignIn}
              onExploreMenu={scrollToMenu}
            />

            {user && isEmailVerified && (
              <MenuSection
                lang={lang}
                meals={meals}
                categories={categories}
                loading={loadingMeals}
                cart={cart}
                onAddToCart={handleAddToCart}
                onUpdateQty={handleUpdateQty}
              />
            )}

            <div id="about-section">
              <AboutSection lang={lang} workingHours={workingHours} />
            </div>
          </>
        )}
      </div>

      {/* Clean Minimal Customer Footer (No Admin Links) */}
      <footer className="border-t border-[#E5D7B8] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#57534E]">
          <div>
            {t.footer.rights} {new Date().getFullYear()}
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('menu')}
              className="hover:text-[#991B1B] cursor-pointer"
            >
              {t.nav.menu}
            </button>
            {user && (
              <button
                type="button"
                onClick={() => handleNavigate('orders')}
                className="hover:text-[#991B1B] cursor-pointer"
              >
                {t.nav.orders}
              </button>
            )}
          </div>
        </div>
      </footer>

      {statusToast && (
        <div
          role="status"
          className="fixed bottom-5 inset-x-4 sm:inset-x-auto sm:start-5 z-50 sm:max-w-sm sm:w-full bg-[#18181B] text-white border border-[#C99728] rounded-xl p-4 shadow-lg flex items-start gap-3"
        >
          <div className="w-9 h-9 rounded-lg bg-[#991B1B] border border-[#C99728]/50 flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4 text-[#FDE68A]" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-bold">
              {statusToast.status === 'ready' && statusToast.orderType === 'delivery'
                ? t.toast.readyForDelivery
                : t.toast.orderStatus[statusToast.status]}
            </div>
            <div className="text-xs text-stone-300 mt-0.5 font-mono tabular-nums">
              {statusToast.orderNumber}
            </div>
            <button
              type="button"
              onClick={() => {
                setStatusToast(null);
                setIsCartOpen(false);
                handleNavigate('orders');
              }}
              className="mt-2 px-3 py-1.5 bg-[#991B1B] text-white text-xs font-semibold rounded-lg hover:bg-[#7F1D1D] cursor-pointer"
            >
              {t.nav.orders}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setStatusToast(null)}
            aria-label={t.toast.dismiss}
            className="text-stone-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <CartCheckoutDrawer
        lang={lang}
        open={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        userProfile={userProfile}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
        onGoToOrders={() => setActiveView('orders')}
        isEmailVerified={isEmailVerified}
        onResendVerification={handleResendVerification}
        onCheckVerification={handleCheckVerification}
        restaurantWhatsappPhone={workingHours.whatsappPhone || ''}
        orders={orders}
        onCancelOrder={handleCancelOrder}
      />

      <AuthModal
        lang={lang}
        open={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onEmailSignIn={handleEmailSignIn}
        onEmailSignUp={handleEmailSignUp}
        onPasswordReset={handlePasswordReset}
        onGoogleSignIn={handleGoogleSignIn}
        signingIn={signingIn}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RestaurantApp />
    </ErrorBoundary>
  );
}
