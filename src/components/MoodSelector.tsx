import React from 'react';
import type { MoodType } from '../types/journal';

interface MoodSelectorProps {
  value: MoodType;
  onChange: (mood: MoodType) => void;
}

const MOODS: { id: MoodType; label: string; eyes: string; mouth: string }[] = [
  { id: 'weary', label: 'Weary', eyes: 'M13 15 Q15 13 17 15 M23 15 Q25 13 27 15', mouth: 'M15 26 Q20 22 25 26' },
  { id: 'melancholy', label: 'Quiet', eyes: 'M15 15 L15 16 M25 15 L25 16', mouth: 'M15 25 L25 25' },
  { id: 'reflective', label: 'Good', eyes: 'M15 15 L15 16.5 M25 15 L25 16.5', mouth: 'M14 23 Q20 28 26 23' },
  { id: 'calm', label: 'Calm', eyes: 'M13 15 Q15 17 17 15 M23 15 Q25 17 27 15', mouth: 'M15 23.5 Q20 26.5 25 23.5' },
  { id: 'radiant', label: 'Radiant', eyes: 'M13 15 Q15 12 17 15 M23 15 Q25 12 27 15', mouth: 'M13.5 22 Q20 29 26.5 22' },
];

export const MoodSelector: React.FC<MoodSelectorProps> = ({ value, onChange }) => {
  return (
    <div className="rounded-2xl border border-[#3A1D1B]/10 bg-[#FAF5EC]/90 px-6 py-4 text-center shadow-sm">
      <p className="font-editorial text-lg font-medium text-[#3A1D1B]">
        How are you feeling?
      </p>
      <div className="mt-3 flex items-center justify-center gap-3 sm:gap-5">
        {MOODS.map((m) => {
          const active = value === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onChange(m.id)}
              className="group flex flex-col items-center gap-1.5 focus:outline-none"
            >
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-full transition-all duration-200 ${
                  active
                    ? 'scale-110 bg-[#521C27] text-[#F5EFE6] shadow-md ring-4 ring-[#521C27]/15'
                    : 'bg-[#EBE2D3] text-[#7D685E] hover:scale-105 hover:bg-[#E1D4C0]'
                }`}
              >
                <svg viewBox="0 0 40 40" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
                  <path d={m.eyes} />
                  <path d={m.mouth} />
                </svg>
              </span>
              <span
                className={`text-[11px] font-medium transition ${
                  active ? 'text-[#521C27] font-semibold' : 'text-[#8C7A74] group-hover:text-[#3A1D1B]'
                }`}
              >
                {m.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
