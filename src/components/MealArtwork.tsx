import { useEffect, useState } from 'react';
import { Utensils } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';

interface MealArtworkProps {
  imageKey: string;
  alt: string;
  className?: string;
}

function isSafeImageSrc(src: string): boolean {
  const trimmed = src.trim();
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) return true;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return true;
  return /^data:image\/(jpeg|jpg|png|webp|gif);base64,[a-zA-Z0-9+/=]+$/i.test(trimmed);
}

export function MealArtwork({ imageKey, alt, className = '' }: MealArtworkProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [imageKey]);

  const safeSrc = isSafeImageSrc(imageKey) ? imageKey.trim() : '';

  if (imageKey.startsWith('svg:') || imgError || !safeSrc) {
    const variant = imageKey.replace('svg:', '');
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FBF6EA] via-[#F3E8CE] to-[#EAD7AE] overflow-hidden ${className}`}
        aria-label={alt}
      >
        {variant === 'pizza' ? (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="120" cy="92" r="64" fill="#FDE68A" stroke="#B45309" strokeWidth="6" />
            <circle cx="120" cy="92" r="54" fill="#FEF3C7" />
            <circle cx="102" cy="74" r="9" fill="#991B1B" />
            <circle cx="138" cy="80" r="8" fill="#991B1B" />
            <circle cx="114" cy="112" r="9" fill="#991B1B" />
            <circle cx="142" cy="110" r="7" fill="#16A34A" />
            <circle cx="96" cy="100" r="6" fill="#16A34A" />
            <line x1="56" y1="92" x2="184" y2="92" stroke="#D4AF37" strokeWidth="1.5" />
            <line x1="120" y1="28" x2="120" y2="156" stroke="#D4AF37" strokeWidth="1.5" />
          </svg>
        ) : variant === 'tacos' ? (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M56 118C56 76 86 48 120 48C154 48 184 76 184 118H56Z" fill="#FDE68A" stroke="#B45309" strokeWidth="3" />
            <path d="M68 112C76 92 98 86 120 86C142 86 164 92 172 112" stroke="#16A34A" strokeWidth="7" strokeLinecap="round" />
            <circle cx="94" cy="102" r="6" fill="#991B1B" />
            <circle cx="122" cy="96" r="6" fill="#991B1B" />
            <circle cx="148" cy="103" r="6" fill="#991B1B" />
            <rect x="64" y="114" width="112" height="14" rx="7" fill="#F59E0B" />
          </svg>
        ) : variant === 'chawarma' ? (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="58" y="64" width="124" height="52" rx="22" fill="#FEF3C7" stroke="#B45309" strokeWidth="3" />
            <path d="M74 78L108 102M108 78L142 102M142 78L166 96" stroke="#C99728" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="68" cy="90" r="10" fill="#16A34A" fillOpacity="0.8" />
            <circle cx="172" cy="90" r="10" fill="#991B1B" fillOpacity="0.85" />
          </svg>
        ) : variant === 'fataya' ? (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M62 124L120 46L178 124H62Z" fill="#FCD34D" stroke="#B45309" strokeWidth="3" strokeLinejoin="round" />
            <path d="M84 114L120 66L156 114H84Z" fill="#FDE68A" />
            <circle cx="120" cy="98" r="7" fill="#991B1B" />
          </svg>
        ) : variant === 'chicken' ? (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="120" cy="112" rx="68" ry="26" fill="#FFFFFF" stroke="#D4AF37" strokeWidth="2.5" />
            <ellipse cx="118" cy="94" rx="44" ry="28" fill="#B45309" />
            <ellipse cx="112" cy="86" rx="24" ry="12" fill="#D97706" />
            <circle cx="152" cy="104" r="7" fill="#16A34A" />
            <circle cx="88" cy="108" r="6" fill="#991B1B" />
          </svg>
        ) : variant === 'appetizer' ? (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="120" cy="94" r="64" fill="#FFFFFF" stroke="#D4AF37" strokeWidth="2" />
            <circle cx="120" cy="94" r="50" fill="#F5EBD4" />
            <circle cx="120" cy="94" r="34" fill="#EBDAB6" />
            <path d="M104 86C112 78 128 78 136 86" stroke="#991B1B" strokeWidth="3" strokeLinecap="round" />
            <circle cx="110" cy="96" r="4" fill="#B45309" />
            <circle cx="127" cy="100" r="3.5" fill="#B45309" />
            <circle cx="119" cy="88" r="3" fill="#991B1B" />
            <circle cx="131" cy="89" r="2.5" fill="#991B1B" />
            <path d="M88 128C98 140 142 140 152 128" stroke="#C99728" strokeWidth="2" strokeLinecap="round" />
          </svg>
        ) : variant === 'drink' ? (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="84" y="42" width="72" height="104" rx="12" fill="#FFFFFF" fillOpacity="0.9" stroke="#C99728" strokeWidth="2.5" />
            <rect x="90" y="68" width="60" height="72" rx="8" fill="#FEF2F2" />
            <circle cx="108" cy="92" r="11" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />
            <circle cx="130" cy="112" r="9" fill="#FCA5A5" />
            <path d="M126 32L116 118" stroke="#991B1B" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M132 54C140 46 148 48 146 56C144 64 134 62 132 54Z" fill="#B45309" />
          </svg>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 text-[#57534E]">
            <div className="w-12 h-12 rounded-full bg-white/90 border border-[#D4AF37] flex items-center justify-center">
              <Utensils className="w-5 h-5 text-[#991B1B]" />
            </div>
            <span className="text-xs font-medium text-[#57534E] px-4 text-center line-clamp-1">{alt}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <img
      src={assetUrl(safeSrc)}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
