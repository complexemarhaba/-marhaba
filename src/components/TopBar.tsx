import { ShoppingBag, LogIn } from 'lucide-react';
import { TRANSLATIONS, type Language } from '../i18n';

export type AppView = 'menu' | 'orders' | 'about' | 'account' | 'admin';

interface TopBarProps {
  lang: Language;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  isSignedIn: boolean;
  isAdmin: boolean;
  cartCount: number;
  unreadNotifications: number;
  onOpenCart: () => void;
  onSignIn: () => void;
}

export function TopBar({
  lang,
  activeView,
  onNavigate,
  isSignedIn,
  isAdmin,
  cartCount,
  unreadNotifications,
  onOpenCart,
  onSignIn,
}: TopBarProps) {
  const t = TRANSLATIONS[lang];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E5D7B8]">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('menu')}
          dir="ltr"
          className="font-display text-2xl font-bold text-[#991B1B] tracking-tight whitespace-nowrap shrink-0 cursor-pointer hover:text-[#B45309] transition-colors"
        >
          complexe marhaba
        </button>

        {/* Zone 2: 4 clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#57534E]">
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'menu'
                ? 'text-[#991B1B] border-[#C99728]'
                : 'border-transparent hover:text-[#18181B]'
            }`}
          >
            {t.nav.menu}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'orders'
                ? 'text-[#991B1B] border-[#C99728]'
                : 'border-transparent hover:text-[#18181B]'
            }`}
          >
            {t.nav.orders}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('about')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'about'
                ? 'text-[#991B1B] border-[#C99728]'
                : 'border-transparent hover:text-[#18181B]'
            }`}
          >
            {t.nav.about}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('account')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'account'
                ? 'text-[#991B1B] border-[#C99728]'
                : 'border-transparent hover:text-[#18181B]'
            }`}
          >
            {t.nav.account}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          {isSignedIn ? (
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#991B1B] text-white text-sm font-semibold rounded-lg border border-[#C99728]/50 hover:bg-[#7F1D1D] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <ShoppingBag className="w-4 h-4 text-[#FDE68A]" />
              <span>{cartCount > 0 ? `${t.nav.cart} · ${cartCount}` : t.nav.cart}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#991B1B] text-white text-sm font-semibold rounded-lg border border-[#C99728]/50 hover:bg-[#7F1D1D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-[#FDE68A]" />
              <span>{t.nav.signIn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile compact navigation strip */}
      <nav className="md:hidden border-t border-[#E5D7B8] px-4 py-2 flex items-center justify-around text-xs font-semibold text-[#57534E] overflow-x-auto">
        <button
          type="button"
          onClick={() => onNavigate('menu')}
          className={`px-2 py-1 whitespace-nowrap shrink-0 ${
            activeView === 'menu' ? 'text-[#991B1B]' : ''
          }`}
        >
          {t.nav.menu}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className={`px-2 py-1 whitespace-nowrap shrink-0 ${
            activeView === 'orders' ? 'text-[#991B1B]' : ''
          }`}
        >
          {t.nav.orders}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('about')}
          className={`px-2 py-1 whitespace-nowrap shrink-0 ${
            activeView === 'about' ? 'text-[#991B1B]' : ''
          }`}
        >
          {t.nav.about}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('account')}
          className={`px-2 py-1 whitespace-nowrap shrink-0 ${
            activeView === 'account' ? 'text-[#991B1B]' : ''
          }`}
        >
          {t.nav.account}
        </button>
      </nav>
    </header>
  );
}
