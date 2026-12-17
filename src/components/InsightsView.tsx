import React from 'react';
import { BookOpen, Feather, Flame, Heart } from 'lucide-react';
import type { DiaryEntry, JournalBook, MoodType } from '../types/journal';

interface InsightsViewProps {
  entries: DiaryEntry[];
  books: JournalBook[];
}

const MOOD_LABELS: Record<MoodType, string> = {
  radiant: 'Radiant',
  calm: 'Calm',
  reflective: 'Good / Reflective',
  melancholy: 'Quiet',
  weary: 'Weary',
};

export const InsightsView: React.FC<InsightsViewProps> = ({ entries, books }) => {
  const activeEntries = entries.filter((e) => !e.isArchived);
  const totalWords = activeEntries.reduce(
    (sum, e) => sum + (e.content.trim() ? e.content.trim().split(/\s+/).length : 0),
    0
  );
  const totalStrokes = activeEntries.reduce((sum, e) => sum + (e.strokes?.length ?? 0), 0);
  const bookmarkedCount = activeEntries.filter((e) => e.isBookmarked).length;

  const moodCounts = activeEntries.reduce<Record<MoodType, number>>(
    (acc, e) => {
      acc[e.mood] = (acc[e.mood] ?? 0) + 1;
      return acc;
    },
    { radiant: 0, calm: 0, reflective: 0, melancholy: 0, weary: 0 }
  );

  const maxMood = Math.max(1, ...Object.values(moodCounts));

  return (
    <div className="h-full overflow-y-auto px-6 py-8 md:px-10">
      <div className="border-b border-[#3A1D1B]/12 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7D3A46]">
          Reflection Analytics
        </p>
        <h2 className="font-editorial text-4xl font-semibold text-[#2A1B18] mt-1">
          Journal Insights
        </h2>
        <p className="font-editorial italic text-lg text-[#6A5650] mt-1">
          Patterns in your quiet moments, words, and ink.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Entries', value: activeEntries.length, icon: <BookOpen className="h-4 w-4" /> },
          { label: 'Words Written', value: totalWords.toLocaleString(), icon: <Flame className="h-4 w-4" /> },
          { label: 'Stylus Strokes', value: totalStrokes.toLocaleString(), icon: <Feather className="h-4 w-4" /> },
          { label: 'Journals & Favs', value: `${books.length} / ${bookmarkedCount}`, icon: <Heart className="h-4 w-4" /> },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#3A1D1B]/12 bg-[#FAF6EE] p-5 shadow-sm"
          >
            <div className="flex items-center justify-between text-[#7D3A46]">
              <span className="text-xs font-semibold uppercase tracking-wider">{stat.label}</span>
              {stat.icon}
            </div>
            <p className="mt-3 font-editorial text-3xl font-semibold text-[#2A1B18]">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-[#3A1D1B]/12 bg-[#FAF6EE] p-6 shadow-sm">
        <h3 className="font-editorial text-2xl font-semibold text-[#2A1B18]">
          Emotional Landscape
        </h3>
        <div className="mt-5 space-y-4">
          {(Object.keys(MOOD_LABELS) as MoodType[]).map((mood) => {
            const count = moodCounts[mood];
            const pct = Math.round((count / maxMood) * 100);
            return (
              <div key={mood}>
                <div className="flex justify-between text-xs font-medium text-[#543E39]">
                  <span>{MOOD_LABELS[mood]}</span>
                  <span>{count} {count === 1 ? 'entry' : 'entries'}</span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E8DEC9]">
                  <div
                    className="h-full rounded-full bg-[#521C27] transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
