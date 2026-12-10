import { LogIn, ArrowDown } from 'lucide-react';
import { HERO_IMAGE_PATH, INITIAL_MEALS_SEED } from '../data/initialMeals';
import { assetUrl } from '../utils/assetUrl';
import { getCategoryLabel, getLocalizedMealText, TRANSLATIONS, type Language } from '../i18n';
import { MealArtwork } from './MealArtwork';

interface HeroSectionProps {
  lang: Language;
  isSignedIn: boolean;
  userName?: string | null;
  authError: string | null;
  signingIn: boolean;
  onSignIn: () => void;
  onExploreMenu: () => void;
}

export function HeroSection({
  lang,
  isSignedIn,
  userName,
  authError,
  signingIn,
  onSignIn,
  onExploreMenu,
}: HeroSectionProps) {
  const t = TRANSLATIONS[lang];
  const previewMeals = INITIAL_MEALS_SEED.filter((m) => m.featured).slice(0, 6);

  return (
    <section className="max-w-6xl mx-auto px-6 pt-4 pb-12">
      {/* 2-Column Balanced Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 bg-white border border-[#E5D7B8] rounded-xl p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-[#B45309] mb-3">{t.hero.kicker}</p>
            <h1 className="font-display text-4xl lg:text-5xl font-bold text-[#18181B] leading-tight mb-4 [text-wrap:balance]">
              {t.hero.title}
            </h1>
            <p className="text-base text-[#57534E] leading-relaxed mb-6">{t.hero.subtitle}</p>
          </div>

          <div className="space-y-3">
            {isSignedIn ? (
              <div className="space-y-3">
                <p className="text-sm text-[#57534E]">
                  {t.hero.welcome}{' '}
                  <span className="font-semibold text-[#18181B]">
                    {userName || t.hero.guestDefault}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={onExploreMenu}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#991B1B] text-white text-sm font-semibold rounded-lg border border-[#C99728]/50 hover:bg-[#7F1D1D] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{t.hero.exploreCta}</span>
                  <ArrowDown className="w-4 h-4 text-[#FDE68A]" />
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={signingIn}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#991B1B] text-white text-sm font-semibold rounded-lg border border-[#C99728]/50 hover:bg-[#7F1D1D] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4 text-[#FDE68A]" />
                  <span>{signingIn ? t.hero.signingIn : t.hero.signInCta}</span>
                </button>
                <p className="text-xs text-[#57534E]">{t.hero.loginNotice}</p>
              </div>
            )}

            {authError && (
              <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
                {authError}
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl overflow-hidden border border-[#E5D7B8] bg-white flex items-center justify-center p-2 min-h-[240px] lg:min-h-[380px]">
          <img
            src={assetUrl(HERO_IMAGE_PATH)}
            alt={t.hero.altImage}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain rounded-lg"
          />
        </div>
      </div>

      {/* 4-Column Service Guarantees Strip */}
      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {t.hero.guarantees.map((item, idx) => (
          <div key={idx} className="bg-white border border-[#E5D7B8] rounded-xl p-4">
            <div className="text-sm font-bold text-[#991B1B]">{item.title}</div>
            <div className="text-xs text-[#57534E] mt-1">{item.desc}</div>
          </div>
        ))}
      </div>

      {/* Unauthenticated Customer Preview Grid */}
      {!isSignedIn && (
        <div className="mt-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#E5D7B8]">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#18181B]">
                {t.hero.previewTitle}
              </h2>
              <p className="text-sm text-[#57534E] mt-1">{t.hero.previewSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#B45309] text-white text-sm font-semibold rounded-lg hover:bg-[#92400E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.hero.customerLoginBtn}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {previewMeals.map((meal) => {
              const localized = getLocalizedMealText(meal.id, meal.name, meal.description, lang);
              return (
                <article
                  key={meal.id}
                  className="bg-white border border-[#E5D7B8] rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#FBF6EA] overflow-hidden">
                    <MealArtwork imageKey={meal.imageKey} alt={localized.name} />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs text-[#B45309] font-semibold mb-1">
                        <span>{getCategoryLabel(meal.category, lang)}</span>
                        <span aria-hidden="true" className="mx-1.5 text-[#D4AF37]">·</span>
                        <span className="tabular-nums text-[#57534E] font-normal">
                          {meal.prepMinutes} {t.hero.minutesUnit}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#18181B] mb-1.5">
                        <span dir="ltr" className="inline-block">
                          {localized.name}
                        </span>
                      </h3>
                      <p className="text-sm text-[#57534E] line-clamp-2 leading-relaxed">
                        {localized.description}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#E5D7B8] flex items-center justify-between">
                      <span className="text-base font-bold text-[#991B1B] tabular-nums">
                        {meal.price} {t.currency}
                      </span>
                      <button
                        type="button"
                        onClick={onSignIn}
                        className="text-xs font-semibold text-[#B45309] hover:text-[#991B1B] hover:underline cursor-pointer whitespace-nowrap"
                      >
                        {t.hero.signInToOrder}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
