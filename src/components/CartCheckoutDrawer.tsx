import { useEffect, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Banknote,
  CreditCard,
  CheckCircle2,
  ShoppingBag,
  Mail,
  MessageCircle,
  Copy,
  Check,
  XCircle,
  Clock,
} from 'lucide-react';
import type { CartItem, Order, OrderType, PaymentMethod, UserProfile } from '../types';
import { VALIDATION_LIMITS } from '../types';
import { getLocalizedMealText, TRANSLATIONS, type Language } from '../i18n';
import {
  buildOrderWhatsappMessage,
  buildWhatsappUrl,
  type WhatsappOrderSummary,
} from '../utils/whatsapp';
import { MealArtwork } from './MealArtwork';

interface CartCheckoutDrawerProps {
  lang: Language;
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  orders: Order[];
  userProfile: UserProfile | null;
  onUpdateQty: (mealId: string, delta: number) => void;
  onRemoveItem: (mealId: string) => void;
  onPlaceOrder: (input: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    orderType: OrderType;
    paymentMethod: PaymentMethod;
    paymentReference?: string;
    notes: string;
  }) => Promise<{ orderId: string; orderNumber: string; whatsappSummary: WhatsappOrderSummary }>;
  onCancelOrder: (orderId: string) => Promise<void>;
  onGoToOrders: () => void;
  isEmailVerified: boolean;
  onResendVerification: () => Promise<void>;
  onCheckVerification: () => Promise<boolean>;
  restaurantWhatsappPhone?: string;
}

export function CartCheckoutDrawer({
  lang,
  open,
  onClose,
  cart,
  orders,
  userProfile,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onCancelOrder,
  onGoToOrders,
  isEmailVerified,
  onResendVerification,
  onCheckVerification,
  restaurantWhatsappPhone,
}: CartCheckoutDrawerProps) {
  const t = TRANSLATIONS[lang];
  const [orderType, setOrderType] = useState<OrderType>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cancellingConfirmed, setCancellingConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    orderNumber: string;
    whatsappSummary: WhatsappOrderSummary;
  } | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);

  useEffect(() => {
    if (userProfile) {
      setCustomerName((prev) => prev || userProfile.displayName || '');
      setCustomerPhone((prev) => prev || userProfile.phone || '');
      setDeliveryAddress((prev) => prev || userProfile.address || '');
    }
  }, [userProfile]);

  if (!open) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.meal.price * item.quantity, 0);
  const deliveryFee = orderType === 'delivery' && subtotal > 0 ? VALIDATION_LIMITS.DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isEmailVerified) {
      setError(t.authModal.verificationTitle);
      return;
    }

    if (cart.length === 0) {
      setError(t.cart.errors.emptyCart);
      return;
    }

    const trimmedName = customerName.trim().slice(0, VALIDATION_LIMITS.NAME_MAX);
    const trimmedPhone = customerPhone.trim().slice(0, VALIDATION_LIMITS.PHONE_MAX);
    const trimmedAddress =
      orderType === 'pickup'
        ? t.cart.pickupAddressValue
        : deliveryAddress.trim().slice(0, VALIDATION_LIMITS.ADDRESS_MAX);

    if (trimmedName.length < 1) {
      setError(t.cart.errors.missingName);
      return;
    }
    if (trimmedPhone.length < VALIDATION_LIMITS.PHONE_MIN) {
      setError(t.cart.errors.invalidPhone);
      return;
    }
    if (trimmedAddress.length < VALIDATION_LIMITS.ADDRESS_MIN) {
      setError(t.cart.errors.missingAddress);
      return;
    }

    let paymentReference: string | undefined;
    if (paymentMethod === 'electronic') {
      const cleanCard = cardLast4.replace(/\D/g, '');
      if (cleanCard.length < 4 || !cardHolder.trim()) {
        setError(t.cart.errors.invalidCard);
        return;
      }
      paymentReference = `CARD-${cleanCard.slice(-4)}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    setSubmitting(true);
    try {
      const placed = await onPlaceOrder({
        customerName: trimmedName,
        customerPhone: trimmedPhone,
        deliveryAddress: trimmedAddress,
        orderType,
        paymentMethod,
        paymentReference,
        notes: notes.trim().slice(0, VALIDATION_LIMITS.NOTES_MAX),
      });
      setConfirmedOrder(placed);
      setCopiedSummary(false);
      setNotes('');
      setCardLast4('');
    } catch (err) {
      setError(err instanceof Error ? err.message : t.cart.errors.genericSubmit);
    } finally {
      setSubmitting(false);
    }
  };

  const liveOrder = confirmedOrder
    ? orders.find((o) => o.id === confirmedOrder.orderId)
    : undefined;
  const liveStatus = liveOrder?.status ?? 'pending';

  const whatsappMessage = confirmedOrder
    ? buildOrderWhatsappMessage(confirmedOrder.whatsappSummary, lang)
    : '';
  const whatsappUrl =
    confirmedOrder && liveStatus !== 'cancelled'
      ? buildWhatsappUrl(restaurantWhatsappPhone, whatsappMessage)
      : null;

  const handleCancelConfirmedOrder = async () => {
    if (!confirmedOrder || liveStatus !== 'pending') return;
    setCancellingConfirmed(true);
    try {
      await onCancelOrder(confirmedOrder.orderId);
    } finally {
      setCancellingConfirmed(false);
    }
  };

  const handleCopySummary = async () => {
    if (!whatsappMessage) return;
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopiedSummary(true);
    } catch {
      // Ignore clipboard write errors if unsupported
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]">
      <div className="w-full max-w-lg bg-[#FAF8F5] h-full flex flex-col border-s border-[#E5D7B8] overflow-hidden">
        {/* Drawer Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E5D7B8] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#991B1B]" />
            <h2 className="text-lg font-bold text-[#18181B]">
              {confirmedOrder ? t.cart.confirmedTitle : t.cart.drawerTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              setCopiedSummary(false);
              onClose();
            }}
            aria-label={t.cart.closeAria}
            className="p-2 text-[#57534E] hover:text-[#991B1B] rounded-lg hover:bg-[#FBF6EA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {confirmedOrder ? (
            <div className="bg-white border border-[#E5D7B8] rounded-xl p-6 text-center space-y-4">
              <div
                className={`w-12 h-12 mx-auto rounded-full border flex items-center justify-center ${
                  liveStatus === 'cancelled'
                    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    : 'bg-[#FBF6EA] border-[#D4AF37] text-[#B45309]'
                }`}
              >
                {liveStatus === 'cancelled' ? (
                  <XCircle className="w-6 h-6" />
                ) : (
                  <CheckCircle2 className="w-6 h-6" />
                )}
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#18181B]">
                  {liveStatus === 'cancelled' ? t.orderStatuses.cancelled : t.cart.orderReceived}
                </h3>
                <p className="text-sm text-[#57534E] mt-1">{t.cart.orderReceivedDesc}</p>
              </div>
              <div className="py-3 px-4 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg flex items-center justify-between gap-2">
                <span className="font-mono text-base font-bold text-[#991B1B] tabular-nums">
                  {confirmedOrder.orderNumber}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold ${
                    liveStatus === 'cancelled'
                      ? 'text-[#991B1B]'
                      : liveStatus === 'delivered'
                        ? 'text-[#16A34A]'
                        : 'text-[#B45309]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{t.orderStatuses[liveStatus]}</span>
                </span>
              </div>

              {whatsappUrl && (
                <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl p-4 space-y-2.5 text-center">
                  <p className="text-xs text-[#166534] leading-relaxed">
                    {t.cart.whatsappSendDesc}
                  </p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#16A34A] text-white text-sm font-bold rounded-lg hover:bg-[#15803D] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>{t.cart.whatsappSendBtn}</span>
                  </a>
                </div>
              )}

              <button
                type="button"
                onClick={handleCopySummary}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#FAF8F5] border border-[#E5D7B8] text-[#18181B] text-xs font-semibold rounded-lg hover:bg-[#FBF6EA] cursor-pointer"
              >
                {copiedSummary ? (
                  <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#B45309]" />
                )}
                <span>{copiedSummary ? t.cart.copiedSummary : t.cart.copySummaryBtn}</span>
              </button>

              {liveStatus === 'pending' && (
                <button
                  type="button"
                  onClick={handleCancelConfirmedOrder}
                  disabled={cancellingConfirmed}
                  className="w-full px-4 py-2.5 border border-[#FECACA] text-[#991B1B] text-xs font-semibold rounded-lg hover:bg-[#FEF2F2] cursor-pointer disabled:opacity-50"
                >
                  {cancellingConfirmed ? t.ordersView.cancelling : t.ordersView.cancelOrder}
                </button>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    setCopiedSummary(false);
                    onClose();
                    onGoToOrders();
                  }}
                  className="flex-1 px-4 py-2.5 bg-[#991B1B] text-white text-sm font-semibold rounded-lg hover:bg-[#7F1D1D] cursor-pointer"
                >
                  {t.cart.trackOrder}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    setCopiedSummary(false);
                    onClose();
                  }}
                  className="flex-1 px-4 py-2.5 bg-white border border-[#E5D7B8] text-[#18181B] text-sm font-semibold rounded-lg hover:bg-[#FBF6EA] cursor-pointer"
                >
                  {t.cart.backToMenu}
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="bg-white border border-[#E5D7B8] rounded-xl p-10 text-center">
              <ShoppingBag className="w-8 h-8 text-[#B45309] mx-auto mb-3" />
              <p className="text-base font-bold text-[#18181B] mb-1">{t.cart.emptyTitle}</p>
              <p className="text-sm text-[#57534E]">{t.cart.emptyDesc}</p>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleSubmit} className="space-y-6">
              {/* Cart Items */}
              <div className="bg-white border border-[#E5D7B8] rounded-xl divide-y divide-[#E5D7B8]">
                {cart.map(({ meal, quantity }) => {
                  const localized = getLocalizedMealText(
                    meal.id,
                    meal.name,
                    meal.description,
                    lang,
                  );
                  return (
                    <div key={meal.id} className="p-4 flex items-center gap-3">
                      <div className="w-16 h-14 rounded-lg overflow-hidden bg-[#FBF6EA] shrink-0">
                        <MealArtwork imageKey={meal.imageKey} alt={localized.name} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-[#18181B] truncate">
                          <span dir="ltr" className="inline-block">
                            {localized.name}
                          </span>
                        </h4>
                        <p className="text-xs text-[#B45309] font-semibold tabular-nums mt-0.5">
                          {meal.price} {t.currency} · {t.cart.perMeal}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(meal.id, 1)}
                          className="w-7 h-7 rounded border border-[#E5D7B8] flex items-center justify-center text-[#991B1B] hover:border-[#991B1B] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(meal.id, -1)}
                          className="w-7 h-7 rounded border border-[#E5D7B8] flex items-center justify-center text-[#18181B] hover:border-[#991B1B] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(meal.id)}
                          aria-label={localized.name}
                          className="p-1.5 text-[#78716C] hover:text-[#991B1B] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Order Type Selector */}
              <div className="bg-white border border-[#E5D7B8] rounded-xl p-4 space-y-4">
                <h3 className="text-sm font-bold text-[#18181B]">{t.cart.deliveryMethodTitle}</h3>
                <div className="grid grid-cols-2 gap-2 p-1 bg-[#FBF6EA] border border-[#E5D7B8] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setOrderType('delivery')}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      orderType === 'delivery'
                        ? 'bg-[#991B1B] text-white shadow-sm'
                        : 'text-[#57534E]'
                    }`}
                  >
                    {t.cart.deliveryOption}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderType('pickup')}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      orderType === 'pickup'
                        ? 'bg-[#991B1B] text-white shadow-sm'
                        : 'text-[#57534E]'
                    }`}
                  >
                    {t.cart.pickupOption}
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#57534E] mb-1">
                      {t.cart.fullName}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={VALIDATION_LIMITS.NAME_MAX}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm focus:outline-none focus:border-[#991B1B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#57534E] mb-1">
                      {t.cart.phone}
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={VALIDATION_LIMITS.PHONE_MAX}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+221 77 000 00 00"
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm tabular-nums focus:outline-none focus:border-[#991B1B]"
                    />
                  </div>
                  {orderType === 'delivery' && (
                    <div>
                      <label className="block text-xs font-semibold text-[#57534E] mb-1">
                        {t.cart.address}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={VALIDATION_LIMITS.ADDRESS_MAX}
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder={t.cart.addressPlaceholder}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm focus:outline-none focus:border-[#991B1B]"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-[#57534E] mb-1">
                      {t.cart.notes}
                    </label>
                    <input
                      type="text"
                      maxLength={VALIDATION_LIMITS.NOTES_MAX}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t.cart.notesPlaceholder}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm focus:outline-none focus:border-[#991B1B]"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="bg-white border border-[#E5D7B8] rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-bold text-[#18181B]">{t.cart.paymentMethodTitle}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`p-3 rounded-lg border text-start flex items-center gap-2.5 transition-colors cursor-pointer ${
                      paymentMethod === 'cash'
                        ? 'border-[#991B1B] bg-[#FBF6EA] text-[#991B1B]'
                        : 'border-[#E5D7B8] bg-white text-[#57534E]'
                    }`}
                  >
                    <Banknote className="w-5 h-5 text-[#B45309] shrink-0" />
                    <div>
                      <div className="text-xs font-bold">{t.cart.cashTitle}</div>
                      <div className="text-[11px] opacity-80">{t.cart.cashDesc}</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('electronic')}
                    className={`p-3 rounded-lg border text-start flex items-center gap-2.5 transition-colors cursor-pointer ${
                      paymentMethod === 'electronic'
                        ? 'border-[#991B1B] bg-[#FBF6EA] text-[#991B1B]'
                        : 'border-[#E5D7B8] bg-white text-[#57534E]'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-[#B45309] shrink-0" />
                    <div>
                      <div className="text-xs font-bold">{t.cart.electronicTitle}</div>
                      <div className="text-[11px] opacity-80">{t.cart.electronicDesc}</div>
                    </div>
                  </button>
                </div>

                {paymentMethod === 'electronic' && (
                  <div className="pt-2 space-y-3 border-t border-[#E5D7B8]">
                    <div>
                      <label className="block text-xs font-semibold text-[#57534E] mb-1">
                        {t.cart.cardHolder}
                      </label>
                      <input
                        type="text"
                        required
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder={t.cart.cardHolderPlaceholder}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm focus:outline-none focus:border-[#991B1B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#57534E] mb-1">
                        {t.cart.cardLast4}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={19}
                        value={cardLast4}
                        onChange={(e) => setCardLast4(e.target.value)}
                        placeholder="Wave / OM / 4242"
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm font-mono tabular-nums focus:outline-none focus:border-[#991B1B]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {!isEmailVerified && (
                <div className="bg-[#FBF6EA] border border-[#C99728] rounded-xl p-4 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <Mail className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#991B1B]">
                        {t.authModal.verificationTitle}
                      </p>
                      <p className="text-xs text-[#57534E] leading-relaxed">
                        {t.authModal.verificationDesc}
                      </p>
                    </div>
                  </div>
                  {verifyMsg && (
                    <p className="text-xs text-[#18181B] bg-white border border-[#E5D7B8] rounded-lg px-2.5 py-1.5">
                      {verifyMsg}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={verifying}
                      onClick={async () => {
                        setVerifying(true);
                        setVerifyMsg(null);
                        try {
                          const ok = await onCheckVerification();
                          if (!ok) setVerifyMsg(t.authModal.verificationStillPending);
                        } finally {
                          setVerifying(false);
                        }
                      }}
                      className="px-3 py-1.5 bg-[#991B1B] text-white text-xs font-semibold rounded-lg hover:bg-[#7F1D1D] cursor-pointer disabled:opacity-60"
                    >
                      {verifying ? t.authModal.checkingVerification : t.authModal.checkVerifiedBtn}
                    </button>
                    <button
                      type="button"
                      disabled={verifying}
                      onClick={async () => {
                        setVerifying(true);
                        setVerifyMsg(null);
                        try {
                          await onResendVerification();
                          setVerifyMsg(t.authModal.verificationSentSuccess);
                        } finally {
                          setVerifying(false);
                        }
                      }}
                      className="px-3 py-1.5 bg-white border border-[#E5D7B8] text-[#18181B] text-xs font-semibold rounded-lg hover:bg-[#FAF8F5] cursor-pointer disabled:opacity-60"
                    >
                      {t.authModal.resendVerificationBtn}
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-3">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Drawer Footer Totals */}
        {!confirmedOrder && cart.length > 0 && (
          <div className="p-6 bg-white border-t border-[#E5D7B8] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#57534E]">
                <span>{t.cart.subtotal}</span>
                <span className="tabular-nums">
                  {subtotal.toFixed(2).replace(/\.00$/, '')} {t.currency}
                </span>
              </div>
              <div className="flex justify-between text-[#57534E]">
                <span>{t.cart.deliveryFee}</span>
                <span className="tabular-nums">
                  {deliveryFee} {t.currency}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#18181B] pt-2 border-t border-[#E5D7B8]">
                <span>{t.cart.total}</span>
                <span className="tabular-nums text-[#991B1B]">
                  {total.toFixed(2).replace(/\.00$/, '')} {t.currency}
                </span>
              </div>
            </div>
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting || !isEmailVerified}
              className="w-full py-3 bg-[#991B1B] text-white text-sm font-bold rounded-lg border border-[#C99728]/50 hover:bg-[#7F1D1D] transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting
                ? t.cart.submitting
                : paymentMethod === 'electronic'
                  ? `${t.cart.payElectronicBtn} (${total} ${t.currency})`
                  : `${t.cart.confirmCashBtn} (${total} ${t.currency})`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
