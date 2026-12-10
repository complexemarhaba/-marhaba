import { useEffect, useState } from 'react';
import { LogOut, Clock, CheckCircle2, XCircle, Package, Mail, MessageCircle } from 'lucide-react';
import type { Order, UserProfile } from '../types';
import { VALIDATION_LIMITS } from '../types';
import { getLocalizedMealText, TRANSLATIONS, type Language } from '../i18n';
import { buildOrderWhatsappMessage, buildWhatsappUrl } from '../utils/whatsapp';

interface OrdersAndAccountViewProps {
  lang: Language;
  mode: 'orders' | 'account';
  orders: Order[];
  loadingOrders: boolean;
  userProfile: UserProfile | null;
  onCancelOrder: (orderId: string) => Promise<void>;
  onSaveProfile: (updates: { displayName: string; phone: string; address: string }) => Promise<void>;
  onSignOut: () => Promise<void>;
  onGoToMenu: () => void;
  isEmailVerified: boolean;
  onResendVerification: () => Promise<void>;
  onCheckVerification: () => Promise<boolean>;
  restaurantWhatsappPhone?: string;
}

export function OrdersAndAccountView({
  lang,
  mode,
  orders,
  loadingOrders,
  userProfile,
  onCancelOrder,
  onSaveProfile,
  onSignOut,
  onGoToMenu,
  isEmailVerified,
  onResendVerification,
  onCheckVerification,
  restaurantWhatsappPhone,
}: OrdersAndAccountViewProps) {
  const t = TRANSLATIONS[lang];
  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [address, setAddress] = useState(userProfile?.address || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      setPhone(userProfile.phone || '');
      setAddress(userProfile.address || '');
    }
  }, [userProfile]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmailVerified) {
      setProfileFeedback(t.authModal.verificationTitle);
      return;
    }
    setSavingProfile(true);
    setProfileFeedback(null);
    try {
      await onSaveProfile({
        displayName: displayName.trim().slice(0, VALIDATION_LIMITS.NAME_MAX),
        phone: phone.trim().slice(0, VALIDATION_LIMITS.PHONE_MAX),
        address: address.trim().slice(0, VALIDATION_LIMITS.ADDRESS_MAX),
      });
      setProfileFeedback(t.ordersView.profileSaved);
    } catch {
      setProfileFeedback(t.ordersView.profileError);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancel = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      await onCancelOrder(orderId);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      {mode === 'orders' ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5D7B8] pb-4">
            <div>
              <h1 className="font-display text-3xl font-bold text-[#18181B]">
                {t.ordersView.title}
              </h1>
              <p className="text-sm text-[#57534E] mt-1">{t.ordersView.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onGoToMenu}
              className="px-4 py-2 bg-[#991B1B] text-white text-xs font-semibold rounded-lg border border-[#C99728]/50 hover:bg-[#7F1D1D] cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.ordersView.newOrderBtn}
            </button>
          </div>

          {loadingOrders ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="bg-white border border-[#E5D7B8] rounded-xl p-6 animate-pulse"
                >
                  <div className="h-4 w-32 bg-[#F3E8CE] rounded mb-3" />
                  <div className="h-3 w-64 bg-[#FBF6EA] rounded" />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white border border-[#E5D7B8] rounded-xl p-12 text-center">
              <Package className="w-8 h-8 text-[#B45309] mx-auto mb-3" />
              <h3 className="text-base font-bold text-[#18181B] mb-1">
                {t.ordersView.emptyTitle}
              </h3>
              <p className="text-sm text-[#57534E] mb-4">{t.ordersView.emptyDesc}</p>
              <button
                type="button"
                onClick={onGoToMenu}
                className="px-5 py-2.5 bg-[#991B1B] text-white text-xs font-semibold rounded-lg hover:bg-[#7F1D1D] cursor-pointer"
              >
                {t.ordersView.browseMenuBtn}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="bg-white border border-[#E5D7B8] rounded-xl p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E5D7B8]">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-mono text-sm font-bold text-[#991B1B] tabular-nums">
                        {order.orderNumber}
                      </span>
                      <span aria-hidden="true" className="text-[#D4AF37]">·</span>
                      <span className="text-xs font-semibold text-[#57534E]">
                        {t.paymentMethods[order.paymentMethod]}
                      </span>
                      <span aria-hidden="true" className="text-[#D4AF37]">·</span>
                      <span className="text-xs text-[#57534E]">
                        {t.paymentStatuses[order.paymentStatus]}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-bold">
                      {order.status === 'delivered' ? (
                        <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                      ) : order.status === 'cancelled' ? (
                        <XCircle className="w-4 h-4 text-[#991B1B]" />
                      ) : (
                        <Clock className="w-4 h-4 text-[#B45309]" />
                      )}
                      <span
                        className={
                          order.status === 'delivered'
                            ? 'text-[#16A34A]'
                            : order.status === 'cancelled'
                              ? 'text-[#991B1B]'
                              : 'text-[#B45309]'
                        }
                      >
                        {t.orderStatuses[order.status]}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {order.items.map((item, index) => {
                      const localized = getLocalizedMealText(item.mealId, item.name, '', lang);
                      return (
                        <div
                          key={`${order.id}-${index}`}
                          className="flex items-center justify-between text-sm text-[#18181B]"
                        >
                          <span>
                            {localized.name} ×{' '}
                            <span className="tabular-nums font-semibold">{item.quantity}</span>
                          </span>
                          <span className="tabular-nums text-[#57534E]">
                            {(item.price * item.quantity).toFixed(2).replace(/\.00$/, '')}{' '}
                            {t.currency}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-[#E5D7B8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs text-[#57534E]">
                      <span>
                        {t.ordersView.addressPrefix} {order.deliveryAddress}
                      </span>
                      {order.notes && (
                        <span className="block mt-0.5">
                          {t.ordersView.notesPrefix} {order.notes}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-base font-bold text-[#991B1B] tabular-nums">
                        {t.ordersView.totalPrefix}{' '}
                        {order.total.toFixed(2).replace(/\.00$/, '')} {t.currency}
                      </span>
                      {order.status !== 'cancelled' &&
                        order.status !== 'delivered' &&
                        (() => {
                          const waUrl = buildWhatsappUrl(
                            restaurantWhatsappPhone,
                            buildOrderWhatsappMessage(
                              {
                                orderNumber: order.orderNumber,
                                customerName: order.customerName,
                                customerPhone: order.customerPhone,
                                deliveryAddress: order.deliveryAddress,
                                orderType: order.orderType,
                                paymentMethod: order.paymentMethod,
                                paymentReference: order.paymentReference,
                                items: order.items.map((i) => ({
                                  name: getLocalizedMealText(i.mealId, i.name, '', lang).name,
                                  quantity: i.quantity,
                                  price: i.price,
                                })),
                                subtotal: order.subtotal,
                                deliveryFee: order.deliveryFee,
                                total: order.total,
                                notes: order.notes,
                              },
                              lang,
                            ),
                          );
                          return waUrl ? (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#16A34A] text-white text-xs font-semibold rounded-lg hover:bg-[#15803D] whitespace-nowrap"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>{t.ordersView.sendWhatsappBtn}</span>
                            </a>
                          ) : null;
                        })()}
                      {order.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleCancel(order.id)}
                          disabled={cancellingId === order.id}
                          className="px-3 py-1.5 border border-[#FECACA] text-[#991B1B] text-xs font-semibold rounded-lg hover:bg-[#FEF2F2] cursor-pointer disabled:opacity-50 whitespace-nowrap"
                        >
                          {cancellingId === order.id
                            ? t.ordersView.cancelling
                            : t.ordersView.cancelOrder}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="max-w-xl bg-white border border-[#E5D7B8] rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-[#E5D7B8] pb-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#18181B]">
                {t.ordersView.accountTitle}
              </h1>
              <p className="text-xs text-[#57534E] mt-1">{userProfile?.email}</p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#E5D7B8] rounded-lg text-xs font-semibold text-[#57534E] hover:text-[#991B1B] hover:border-[#FECACA] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.ordersView.signOut}</span>
            </button>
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

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#57534E] mb-1">
                {t.ordersView.nameLabel}
              </label>
              <input
                type="text"
                required
                maxLength={VALIDATION_LIMITS.NAME_MAX}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm focus:outline-none focus:border-[#991B1B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#57534E] mb-1">
                {t.ordersView.phoneLabel}
              </label>
              <input
                type="tel"
                maxLength={VALIDATION_LIMITS.PHONE_MAX}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+221 77 000 00 00"
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm tabular-nums focus:outline-none focus:border-[#991B1B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#57534E] mb-1">
                {t.ordersView.defaultAddressLabel}
              </label>
              <input
                type="text"
                maxLength={VALIDATION_LIMITS.ADDRESS_MAX}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={t.ordersView.addressPlaceholder}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D7B8] rounded-lg text-sm focus:outline-none focus:border-[#991B1B]"
              />
            </div>

            {profileFeedback && (
              <p className="text-xs text-[#991B1B] bg-[#FBF6EA] border border-[#D4AF37] rounded-lg px-3 py-2">
                {profileFeedback}
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile || !isEmailVerified}
              className="px-5 py-2.5 bg-[#991B1B] text-white text-sm font-semibold rounded-lg border border-[#C99728]/50 hover:bg-[#7F1D1D] cursor-pointer disabled:opacity-60"
            >
              {savingProfile ? t.ordersView.saving : t.ordersView.saveChanges}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
