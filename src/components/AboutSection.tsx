import { Clock } from 'lucide-react';
import { TRANSLATIONS, type Language } from '../i18n';
import {
  DAYS_OF_WEEK,
  DEFAULT_WORKING_HOURS,
  type DayOfWeek,
  type WorkingHoursSettings,
} from '../types';

interface AboutSectionProps {
  lang: Language;
  workingHours?: WorkingHoursSettings;
}

const JS_DAY_TO_KEY: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

function isRestaurantOpenNow(hours: WorkingHoursSettings): boolean {
  if (hours.isTemporarilyClosed) return false;

  // Use Africa/Dakar timezone (UTC+0 year-round)
  let dayIndex = new Date().getUTCDay();
  let currentMinutes = new Date().getUTCHours() * 60 + new Date().getUTCMinutes();
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Africa/Dakar',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? '';
    const hourNum = Number(parts.find((p) => p.type === 'hour')?.value ?? '0') % 24;
    const minNum = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    const map: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };
    if (weekdayStr in map) {
      dayIndex = map[weekdayStr];
      currentMinutes = hourNum * 60 + minNum;
    }
  } catch {
    // Fallback to UTC
  }

  const todayKey = JS_DAY_TO_KEY[dayIndex];
  const yesterdayKey = JS_DAY_TO_KEY[(dayIndex + 6) % 7];

  const todayCfg = hours.schedule[todayKey];
  if (todayCfg?.isOpen) {
    const openMins = parseMinutes(todayCfg.openTime);
    const closeMins = parseMinutes(todayCfg.closeTime);
    if (closeMins > openMins) {
      if (currentMinutes >= openMins && currentMinutes < closeMins) return true;
    } else {
      // Overnight window (e.g., 12:00 to 00:30)
      if (currentMinutes >= openMins) return true;
    }
  }

  // Check if yesterday's overnight shift is still active past midnight
  const yesterdayCfg = hours.schedule[yesterdayKey];
  if (yesterdayCfg?.isOpen) {
    const openMins = parseMinutes(yesterdayCfg.openTime);
    const closeMins = parseMinutes(yesterdayCfg.closeTime);
    if (closeMins <= openMins && currentMinutes < closeMins) {
      return true;
    }
  }

  return false;
}

export function AboutSection({
  lang,
  workingHours = DEFAULT_WORKING_HOURS,
}: AboutSectionProps) {
  const t = TRANSLATIONS[lang];

  const firstDay = workingHours.schedule[DAYS_OF_WEEK[0]];
  const isUniformSchedule = DAYS_OF_WEEK.every((d) => {
    const cfg = workingHours.schedule[d];
    return (
      cfg.isOpen === firstDay.isOpen &&
      cfg.openTime === firstDay.openTime &&
      cfg.closeTime === firstDay.closeTime
    );
  });

  const openNow = isRestaurantOpenNow(workingHours);

  return (
    <section className="max-w-6xl mx-auto px-6 py-12">
      <div className="bg-white border border-[#E5D7B8] rounded-xl p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5">
          <p className="text-xs font-bold text-[#B45309] mb-2">{t.about.kicker}</p>
          <h2 className="font-display text-3xl font-bold text-[#18181B] leading-snug [text-wrap:balance]">
            {t.about.title}
          </h2>
        </div>

        <div className="lg:col-span-7 space-y-4 text-sm text-[#57534E] leading-relaxed">
          <p>{t.about.p1}</p>
          <p>{t.about.p2}</p>

          <div className="pt-4 border-t border-[#E5D7B8] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Clock className="w-3.5 h-3.5 text-[#991B1B] shrink-0" />
                <span className="font-bold text-[#991B1B]">{t.about.hoursLabel}</span>
              </div>

              <div>
                <span
                  className={`inline-block font-semibold px-2 py-0.5 rounded border text-[11px] ${
                    workingHours.isTemporarilyClosed
                      ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                      : openNow
                        ? 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]'
                        : 'bg-[#FAF8F5] text-[#57534E] border-[#E5D7B8]'
                  }`}
                >
                  {workingHours.isTemporarilyClosed
                    ? t.about.statusTempClosed
                    : openNow
                      ? t.about.statusOpenNow
                      : t.about.statusClosedNow}
                </span>
              </div>

              {!workingHours.isTemporarilyClosed && (
                isUniformSchedule ? (
                  <div className="tabular-nums text-[#18181B] font-medium">
                    {firstDay.isOpen
                      ? `${t.about.dailyPrefix} ${firstDay.openTime} – ${firstDay.closeTime}`
                      : t.about.closedDay}
                  </div>
                ) : (
                  <ul className="space-y-1 pt-0.5">
                    {DAYS_OF_WEEK.map((day) => {
                      const cfg = workingHours.schedule[day];
                      return (
                        <li
                          key={day}
                          className="flex items-center justify-between gap-2 text-[11px]"
                        >
                          <span className="font-semibold text-[#18181B]">{t.days[day]}</span>
                          <span className="tabular-nums text-[#57534E]">
                            {cfg.isOpen
                              ? `${cfg.openTime} – ${cfg.closeTime}`
                              : t.about.closedDay}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )
              )}

              {workingHours.note && workingHours.note.trim().length > 0 && (
                <p className="text-[11px] text-[#B45309] leading-snug pt-0.5">
                  {workingHours.note}
                </p>
              )}
            </div>

            <div>
              <div className="font-bold text-[#991B1B]">{t.about.paymentLabel}</div>
              <div className="mt-1">{t.about.paymentValue}</div>
            </div>
            <div>
              <div className="font-bold text-[#991B1B]">{t.about.directLabel}</div>
              <div className="mt-1">{t.about.directValue}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
