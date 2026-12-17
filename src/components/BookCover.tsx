import React from 'react';
import type { CoverTheme, JournalBook } from '../types/journal';

interface BookCoverProps {
  book: Pick<JournalBook, 'title' | 'subtitle' | 'author' | 'coverTheme' | 'customCoverDataUrl'>;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  onClick?: () => void;
  className?: string;
}

const THEME_STYLES: Record<
  CoverTheme,
  {
    bg: string;
    spine: string;
    border: string;
    titleColor: string;
    subtitleColor: string;
    ribbon: string;
    ornament: 'foil-frame' | 'watercolor' | 'botanical' | 'celestial' | 'linen' | 'deco';
  }
> = {
  'oxblood-foil': {
    bg: 'bg-gradient-to-br from-[#4D1622] via-[#340D16] to-[#21070D]',
    spine: 'bg-[#1D060B]',
    border: 'border-[#D4AF7A]/55',
    titleColor: 'text-[#F3DFC1]',
    subtitleColor: 'text-[#D4AF7A]/85',
    ribbon: 'bg-[#9E2A3B]',
    ornament: 'foil-frame',
  },
  'sable-watercolor': {
    bg: 'bg-gradient-to-br from-[#FAF5EC] via-[#F2E6D8] to-[#E6D0C4]',
    spine: 'bg-[#D8C3B2]',
    border: 'border-[#8C3B4A]/30',
    titleColor: 'text-[#3A161D]',
    subtitleColor: 'text-[#734A4E]',
    ribbon: 'bg-[#7D2434]',
    ornament: 'watercolor',
  },
  'botanical-sage': {
    bg: 'bg-gradient-to-br from-[#354C40] via-[#263930] to-[#1A2821]',
    spine: 'bg-[#15201A]',
    border: 'border-[#D7C69E]/45',
    titleColor: 'text-[#F2EAD8]',
    subtitleColor: 'text-[#C8BC9D]',
    ribbon: 'bg-[#B89763]',
    ornament: 'botanical',
  },
  'midnight-celestial': {
    bg: 'bg-gradient-to-br from-[#1C2340] via-[#12172B] to-[#0A0D1A]',
    spine: 'bg-[#080A14]',
    border: 'border-[#E6C78B]/50',
    titleColor: 'text-[#F7E9CC]',
    subtitleColor: 'text-[#C5B084]',
    ribbon: 'bg-[#C9A25E]',
    ornament: 'celestial',
  },
  'linen-ivory': {
    bg: 'bg-gradient-to-br from-[#F4EDE1] via-[#EAE0D0] to-[#DFD2BE]',
    spine: 'bg-[#5A3E36]',
    border: 'border-[#5A3E36]/25',
    titleColor: 'text-[#33211D]',
    subtitleColor: 'text-[#6B5049]',
    ribbon: 'bg-[#5A3E36]',
    ornament: 'linen',
  },
  'obsidian-gold': {
    bg: 'bg-gradient-to-br from-[#2A2629] via-[#1B181B] to-[#110F11]',
    spine: 'bg-[#0C0A0C]',
    border: 'border-[#E0BC79]/60',
    titleColor: 'text-[#F6E3BC]',
    subtitleColor: 'text-[#C9A86A]',
    ribbon: 'bg-[#C9A86A]',
    ornament: 'deco',
  },
};

export const BookCover: React.FC<BookCoverProps> = ({
  book,
  size = 'md',
  active = false,
  onClick,
  className = '',
}) => {
  const theme = THEME_STYLES[book.coverTheme] ?? THEME_STYLES['oxblood-foil'];

  const sizeClasses =
    size === 'sm'
      ? 'w-28 h-40 rounded-r-lg'
      : size === 'lg'
        ? 'w-56 h-80 rounded-r-2xl'
        : 'w-44 h-64 rounded-r-xl';

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      className={`perspective-1200 select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <div
        className={`book-3d relative ${sizeClasses} overflow-hidden shadow-[0_18px_36px_-12px_rgba(10,3,5,0.65)] ${
          active ? 'ring-2 ring-[#E0BC79] ring-offset-2 ring-offset-[#2A0E14]' : ''
        }`}
      >
        {/* Cover background or custom image */}
        {book.customCoverDataUrl ? (
          <div className="absolute inset-0">
            <img
              src={book.customCoverDataUrl}
              alt={book.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/35" />
          </div>
        ) : (
          <div className={`absolute inset-0 ${theme.bg}`} />
        )}

        {/* Realistic hardcover spine */}
        <div
          className={`absolute left-0 top-0 bottom-0 w-3.5 ${
            book.customCoverDataUrl ? 'bg-black/45' : theme.spine
          } shadow-[inset_-2px_0_4px_rgba(255,255,255,0.08)]`}
        />
        <div className="absolute left-3.5 top-0 bottom-0 w-[2px] bg-black/30" />
        <div className="absolute left-4 top-0 bottom-0 w-[1px] bg-white/15" />

        {/* Right & bottom page stack illusion */}
        <div className="absolute right-0 top-1 bottom-1 w-1 bg-gradient-to-l from-[#EDE4D5] to-[#D4C5B0] opacity-85" />

        {/* Decorative SVG Ornaments */}
        {!book.customCoverDataUrl && (
          <div className="absolute inset-0 pointer-events-none">
            {theme.ornament === 'watercolor' && (
              <svg viewBox="0 0 200 280" className="w-full h-full opacity-55">
                <circle cx="135" cy="145" r="58" fill="#B84B59" opacity="0.25" />
                <circle cx="95" cy="175" r="44" fill="#6F4C46" opacity="0.16" />
              </svg>
            )}
            {theme.ornament === 'botanical' && (
              <svg viewBox="0 0 200 280" className="w-full h-full opacity-45">
                <path d="M110 250 Q108 170 120 95" stroke="#D7C69E" strokeWidth="1.2" fill="none" />
                <path d="M112 185 Q82 172 78 152 Q100 158 112 175 Z" stroke="#D7C69E" strokeWidth="1" fill="none" />
                <path d="M114 148 Q144 134 148 114 Q126 122 114 140 Z" stroke="#D7C69E" strokeWidth="1" fill="none" />
              </svg>
            )}
            {theme.ornament === 'celestial' && (
              <svg viewBox="0 0 200 280" className="w-full h-full opacity-65">
                <path
                  d="M115 92 A24 24 0 1 0 132 130 A18 18 0 1 1 115 92 Z"
                  fill="#E6C78B"
                  opacity="0.7"
                />
                <circle cx="72" cy="86" r="1.5" fill="#F7E9CC" />
                <circle cx="145" cy="76" r="1.2" fill="#F7E9CC" />
                <circle cx="152" cy="142" r="1.6" fill="#F7E9CC" />
                <circle cx="80" cy="188" r="1.2" fill="#F7E9CC" />
              </svg>
            )}
            {theme.ornament === 'deco' && (
              <svg viewBox="0 0 200 280" className="w-full h-full opacity-40">
                <polygon points="105,65 145,140 105,215 65,140" stroke="#E0BC79" strokeWidth="1" fill="none" />
                <circle cx="105" cy="140" r="24" stroke="#E0BC79" strokeWidth="0.9" fill="none" />
              </svg>
            )}
          </div>
        )}

        {/* Embossed inner frame */}
        <div
          className={`absolute inset-y-3 left-6 right-3 border ${
            book.customCoverDataUrl ? 'border-white/35' : theme.border
          } rounded-sm flex flex-col justify-between p-3`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-[8px] tracking-[0.25em] uppercase ${
                book.customCoverDataUrl ? 'text-white/80' : theme.subtitleColor
              }`}
            >
              {book.author || 'Personal'}
            </span>
          </div>

          <div className="my-auto text-center px-1">
            <h3
              className={`font-editorial font-semibold leading-tight tracking-wide ${
                size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-2xl' : 'text-lg'
              } ${book.customCoverDataUrl ? 'text-white drop-shadow' : theme.titleColor}`}
            >
              {book.title}
            </h3>
            {size !== 'sm' && (
              <p
                className={`mt-1.5 font-editorial italic text-[11px] leading-snug line-clamp-2 ${
                  book.customCoverDataUrl ? 'text-white/85' : theme.subtitleColor
                }`}
              >
                {book.subtitle}
              </p>
            )}
          </div>

          <div className="flex justify-center">
            <span
              className={`h-[1px] w-8 ${
                book.customCoverDataUrl ? 'bg-white/50' : 'bg-current opacity-35'
              } ${theme.titleColor}`}
            />
          </div>
        </div>

        {/* Silk ribbon bookmark */}
        <div
          className={`absolute -bottom-1 right-6 w-2.5 h-6 ${theme.ribbon} shadow-sm`}
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%)' }}
        />
      </div>
    </div>
  );
};
