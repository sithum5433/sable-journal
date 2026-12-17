import React, { useRef, useState } from 'react';
import { BookOpen, ImagePlus, Plus, Sparkles, Check } from 'lucide-react';
import type { CoverTheme, JournalBook, PaperStyle } from '../types/journal';
import { BookCover } from './BookCover';

interface BookshelfViewProps {
  books: JournalBook[];
  activeBookId: string;
  entryCounts: Record<string, number>;
  onSelectBook: (bookId: string) => void;
  onCreateBook: (book: Omit<JournalBook, 'id' | 'createdAt'>) => void;
}

const COVER_THEMES: { id: CoverTheme; label: string }[] = [
  { id: 'oxblood-foil', label: 'Oxblood Foil' },
  { id: 'sable-watercolor', label: 'Sable Watercolor' },
  { id: 'botanical-sage', label: 'Botanical Sage' },
  { id: 'midnight-celestial', label: 'Midnight Celestial' },
  { id: 'linen-ivory', label: 'Linen Ivory' },
  { id: 'obsidian-gold', label: 'Obsidian Deco' },
];

const PAPER_STYLES: { id: PaperStyle; label: string }[] = [
  { id: 'cream', label: 'Warm Cream' },
  { id: 'lined', label: 'Ruled Lines' },
  { id: 'dotted', label: 'Bullet Dotted' },
  { id: 'grid', label: 'Studio Grid' },
];

export const BookshelfView: React.FC<BookshelfViewProps> = ({
  books,
  activeBookId,
  entryCounts,
  onSelectBook,
  onCreateBook,
}) => {
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('Notice more. Keep what matters.');
  const [author, setAuthor] = useState('Personal Edition');
  const [coverTheme, setCoverTheme] = useState<CoverTheme>('oxblood-foil');
  const [paperStyle, setPaperStyle] = useState<PaperStyle>('cream');
  const [customCoverDataUrl, setCustomCoverDataUrl] = useState<string | undefined>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadCover = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomCoverDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreateBook({
      title: title.trim(),
      subtitle: subtitle.trim() || 'A quiet place for your thoughts.',
      author: author.trim() || 'Personal',
      coverTheme,
      paperStyle,
      customCoverDataUrl,
    });
    setTitle('');
    setCustomCoverDataUrl(undefined);
    setCreating(false);
  };

  return (
    <div className="h-full overflow-y-auto px-6 py-8 md:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#3A1D1B]/12 pb-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7D3A46]">
            Your Library
          </p>
          <h2 className="font-editorial text-4xl font-semibold text-[#2A1B18] mt-1">
            Bound Journals & Covers
          </h2>
          <p className="font-editorial italic text-lg text-[#6A5650] mt-1">
            Choose a volume to open, or bind a new hardcover diary.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-[#3A111A] px-5 py-2.5 text-sm font-medium text-[#F5EFE6] shadow-md transition hover:bg-[#521C27]"
        >
          <Plus className="h-4 w-4" />
          {creating ? 'Close Studio' : 'Bind New Journal'}
        </button>
      </div>

      {creating && (
        <form
          onSubmit={handleCreate}
          className="mt-8 grid gap-8 rounded-2xl border border-[#3A1D1B]/15 bg-[#FAF6EE] p-6 shadow-sm lg:grid-cols-[240px_1fr]"
        >
          <div className="flex flex-col items-center justify-center rounded-xl bg-[#2A0E14] p-6">
            <BookCover
              book={{
                title: title || 'Untitled Journal',
                subtitle,
                author,
                coverTheme,
                customCoverDataUrl,
              }}
              size="md"
            />
            <span className="mt-4 text-[11px] tracking-widest uppercase text-[#D8C3B2]/75">
              Live 3D Preview
            </span>
          </div>

          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5F4B46]">
                  Journal Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Autumn Reflections"
                  className="mt-1.5 w-full rounded-xl border border-[#3A1D1B]/20 bg-white/80 px-3.5 py-2.5 text-sm text-[#2A1B18] focus:border-[#521C27] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5F4B46]">
                  Edition / Label
                </label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Personal Edition"
                  className="mt-1.5 w-full rounded-xl border border-[#3A1D1B]/20 bg-white/80 px-3.5 py-2.5 text-sm text-[#2A1B18] focus:border-[#521C27] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5F4B46]">
                Subtitle / Motto
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#3A1D1B]/20 bg-white/80 px-3.5 py-2.5 text-sm text-[#2A1B18] focus:border-[#521C27] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#5F4B46]">
                  Bespoke Cover Finish
                </label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7D2434] hover:underline"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  {customCoverDataUrl ? 'Change Custom Photo' : 'Upload Custom Cover'}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadCover}
                  className="hidden"
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {COVER_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setCoverTheme(t.id);
                      setCustomCoverDataUrl(undefined);
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      coverTheme === t.id && !customCoverDataUrl
                        ? 'bg-[#3A111A] text-[#F5EFE6]'
                        : 'border border-[#3A1D1B]/20 bg-white/70 text-[#4A3834] hover:bg-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5F4B46]">
                Default Paper Texture
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {PAPER_STYLES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPaperStyle(p.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      paperStyle === p.id
                        ? 'bg-[#521C27] text-[#F5EFE6]'
                        : 'border border-[#3A1D1B]/20 bg-white/70 text-[#4A3834] hover:bg-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="rounded-full px-4 py-2 text-sm text-[#5F4B46] hover:bg-black/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#3A111A] px-6 py-2 text-sm font-medium text-[#F5EFE6] hover:bg-[#521C27]"
              >
                <Sparkles className="h-4 w-4" />
                Create Journal
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Bookshelf Grid */}
      <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((book) => {
          const isActive = book.id === activeBookId;
          const count = entryCounts[book.id] ?? 0;
          return (
            <div
              key={book.id}
              className="group flex flex-col items-center rounded-2xl border border-[#3A1D1B]/10 bg-[#FAF6EE]/70 p-6 transition hover:bg-[#FAF6EE] hover:shadow-md"
            >
              <BookCover book={book} active={isActive} onClick={() => onSelectBook(book.id)} />

              <div className="mt-5 text-center">
                <div className="flex items-center justify-center gap-2">
                  <h3 className="font-editorial text-xl font-semibold text-[#2A1B18]">
                    {book.title}
                  </h3>
                  {isActive && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#3A111A] px-2 py-0.5 text-[10px] font-medium text-[#F5EFE6]">
                      <Check className="h-2.5 w-2.5" /> Open
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#6A5650]">
                  {count} {count === 1 ? 'entry' : 'entries'} · {book.paperStyle} paper
                </p>
                <button
                  type="button"
                  onClick={() => onSelectBook(book.id)}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#3A1D1B]/20 px-4 py-1.5 text-xs font-medium text-[#3A111A] transition group-hover:bg-[#3A111A] group-hover:text-[#F5EFE6]"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  {isActive ? 'Continue Writing' : 'Open Journal'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
