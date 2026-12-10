import { useMemo, useState } from 'react';
import { Plus, Minus, Search, UtensilsCrossed } from 'lucide-react';
import type { CartItem, Meal, MealCategory, MenuCategory } from '../types';
import { getCategoryLabel, getLocalizedMealText, TRANSLATIONS, type Language } from '../i18n';
import { MealArtwork } from './MealArtwork';

interface MenuSectionProps {
  lang: Language;
  meals: Meal[];
  categories?: MenuCategory[];
  loading: boolean;
  cart: CartItem[];
  onAddToCart: (meal: Meal) => void;
  onUpdateQty: (mealId: string, delta: number) => void;
}

const PRIMARY_CATEGORIES: MealCategory[] = ['fast_food', 'pizza', 'tacos', 'dibiterie'];
const LEGACY_CATEGORIES: MealCategory[] = [
  'grills',
  'mains',
  'burgers',
  'seafood',
  'appetizers',
  'desserts',
  'drinks',
];

export function MenuSection({
  lang,
  meals,
  categories = [],
  loading,
  cart,
  onAddToCart,
  onUpdateQty,
}: MenuSectionProps) {
  const t = TRANSLATIONS[lang];
  const [selectedCategory, setSelectedCategory] = useState<'all' | MealCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const availableCategories = useMemo<('all' | MealCategory)[]>(() => {
    const customIds = categories.map((c) => c.id);
    const legacyPresent = LEGACY_CATEGORIES.filter((cat) =>
      meals.some((meal) => meal.category === cat),
    );
    const knownSet = new Set<string>([...PRIMARY_CATEGORIES, ...customIds, ...legacyPresent]);
    const extraFromMeals = meals
      .map((m) => m.category)
      .filter((cat) => {
        if (knownSet.has(cat)) return false;
        knownSet.add(cat);
        return true;
      });
    return ['all', ...PRIMARY_CATEGORIES, ...customIds, ...legacyPresent, ...extraFromMeals];
  }, [meals, categories]);

  const filteredMeals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return meals.filter((meal) => {
      const localized = getLocalizedMealText(meal.id, meal.name, meal.description, lang);
      const categoryLabel = getCategoryLabel(meal.category, lang, categories).toLowerCase();
      const matchesCategory = selectedCategory === 'all' || meal.category === selectedCategory;
      const matchesSearch =
        !q ||
        localized.name.toLowerCase().includes(q) ||
        localized.description.toLowerCase().includes(q) ||
        meal.name.toLowerCase().includes(q) ||
        categoryLabel.includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [meals, categories, selectedCategory, searchQuery, lang]);

  const getCartQuantity = (mealId: string) =>
    cart.find((item) => item.meal.id === mealId)?.quantity ?? 0;

  return (
    <section id="menu-catalog" className="max-w-6xl mx-auto px-6 pb-16">
      {/* Header + Search + Category Filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-3xl font-bold text-[#18181B]">{t.menu.title}</h2>
          <p className="text-sm text-[#57534E] mt-1">{t.menu.subtitle}</p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#B45309] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.menu.searchPlaceholder}
            className="w-full ps-9 pe-3 py-2 bg-white border border-[#E5D7B8] rounded-lg text-sm text-[#18181B] placeholder:text-[#78716C] focus:outline-none focus:border-[#991B1B]"
          />
        </div>
      </div>

      {/* Interactive Category Segmented Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1.5 bg-[#FBF6EA] border border-[#E5D7B8] rounded-xl overflow-x-auto mb-8">
        {availableCategories.map((cat) => {
          const isActive = selectedCategory === cat;
          const label = cat === 'all' ? t.menu.allCategory : getCategoryLabel(cat, lang, categories);
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#991B1B] text-white shadow-sm'
                  : 'text-[#57534E] hover:text-[#991B1B]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Populated / Loading / Empty States */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="bg-white border border-[#E5D7B8] rounded-xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-[#F3E8CE]" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-24 bg-[#F3E8CE] rounded" />
                <div className="h-5 w-44 bg-[#F3E8CE] rounded" />
                <div className="h-4 w-full bg-[#FBF6EA] rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredMeals.length === 0 ? (
        <div className="bg-white border border-[#E5D7B8] rounded-xl p-12 text-center">
          <UtensilsCrossed className="w-8 h-8 text-[#B45309] mx-auto mb-3" />
          <h3 className="text-base font-bold text-[#18181B] mb-1">{t.menu.emptyTitle}</h3>
          <p className="text-sm text-[#57534E] mb-4">{t.menu.emptyDesc}</p>
          {(selectedCategory !== 'all' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 bg-[#991B1B] text-white text-xs font-semibold rounded-lg hover:bg-[#7F1D1D] transition-colors cursor-pointer"
            >
              {t.menu.showAllBtn}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMeals.map((meal) => {
            const qty = getCartQuantity(meal.id);
            const localized = getLocalizedMealText(meal.id, meal.name, meal.description, lang);
            return (
              <article
                key={meal.id}
                className="bg-white border border-[#E5D7B8] hover:border-[#C99728] rounded-xl overflow-hidden flex flex-col transition-all duration-150 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] bg-[#FBF6EA] overflow-hidden relative">
                  <MealArtwork imageKey={meal.imageKey} alt={localized.name} />
                  {!meal.available && (
                    <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
                      <span className="text-sm font-bold text-white px-4 py-1.5 bg-[#18181B]/90 border border-[#C99728]/50 rounded-lg">
                        {t.menu.unavailable}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs text-[#57534E] mb-1.5 flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-[#B45309]">
                        {getCategoryLabel(meal.category, lang, categories)}
                      </span>
                      <span aria-hidden="true" className="text-[#D4AF37]">·</span>
                      <span className="tabular-nums">
                        {meal.prepMinutes} {t.menu.minutesUnit}
                      </span>
                      <span aria-hidden="true" className="text-[#D4AF37]">·</span>
                      <span className="tabular-nums">
                        {meal.calories} {t.menu.caloriesUnit}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#18181B] mb-1.5">
                      <span dir="ltr" className="inline-block">
                        {localized.name}
                      </span>
                    </h3>
                    <p className="text-sm text-[#57534E] leading-relaxed line-clamp-2">
                      {localized.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E5D7B8] flex items-center justify-between gap-3">
                    <span className="text-lg font-bold text-[#991B1B] tabular-nums">
                      {meal.price.toFixed(2).replace(/\.00$/, '')} {t.currency}
                    </span>

                    {!meal.available ? (
                      <span className="text-xs font-semibold text-[#78716C]">
                        {t.menu.outOfStock}
                      </span>
                    ) : qty > 0 ? (
                      <div className="inline-flex items-center gap-2 bg-[#FBF6EA] border border-[#E5D7B8] rounded-lg p-1">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(meal.id, 1)}
                          aria-label={`+ ${localized.name}`}
                          className="w-8 h-8 rounded-md bg-white border border-[#E5D7B8] flex items-center justify-center text-[#991B1B] hover:border-[#991B1B] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-bold text-[#18181B] tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(meal.id, -1)}
                          aria-label={`- ${localized.name}`}
                          className="w-8 h-8 rounded-md bg-white border border-[#E5D7B8] flex items-center justify-center text-[#18181B] hover:border-[#991B1B] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddToCart(meal)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#991B1B] text-white text-xs font-semibold rounded-lg border border-[#C99728]/40 hover:bg-[#7F1D1D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#FDE68A]" />
                        <span>{t.menu.addToCart}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
