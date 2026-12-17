import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowRight,
  BarChart3,
  BookMarked,
  BookOpen,
  CalendarDays,
  Download,
  Feather,
  FolderHeart,
  ImagePlus,
  Library,
  Menu,
  PenLine,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { SEED_BOOKS, SEED_ENTRIES } from './data/seed';
import { journalDB } from './lib/db';
import type {
  DiaryEntry,
  InkStroke,
  JournalBook,
  MoodType,
  NavSection,
  PaperStyle,
} from './types/journal';
import { BookCover } from './components/BookCover';
import { BookshelfView } from './components/BookshelfView';
import { EditorialArt } from './components/EditorialArt';
import { InsightsView } from './components/InsightsView';
import { MoodSelector } from './components/MoodSelector';
import { StylusCanvas } from './components/StylusCanvas';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const ART_PRESETS = [
  { key: 'watercolor-portrait', label: 'Watercolor Muse' },
  { key: 'sunlit-window', label: 'Sunlit Window' },
  { key: 'coastal-cliffs', label: 'Coastal Cliffs' },
  { key: 'botanical-stem', label: 'Botanical Study' },
];

function formatEditorialDate(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d
    .toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
    .toUpperCase();
}

export function App() {
  const [books, setBooks] = useState<JournalBook[]>(SEED_BOOKS);
  const [entries, setEntries] = useState<DiaryEntry[]>(SEED_ENTRIES);
  const [activeBookId, setActiveBookId] = useState<string>(SEED_BOOKS[0].id);
  const [activeEntryId, setActiveEntryId] = useState<string>(SEED_ENTRIES[0].id);
  const [nav, setNav] = useState<NavSection>('today');
  const [selectedMonth, setSelectedMonth] = useState<number>(5); // 0-indexed: 5 = Jun
  const [selectedYear] = useState<number>(2026);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showStylus, setShowStylus] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paperOverride, setPaperOverride] = useState<PaperStyle | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const importInputRef = useRef<HTMLInputElement>(null);
  const entryImageInputRef = useRef<HTMLInputElement>(null);

  // Hydrate from IndexedDB on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await journalDB.loadAll();
        if (!mounted) return;
        if (data.books.length > 0) {
          setBooks(data.books);
          setEntries(data.entries);
          const bookId =
            data.activeBookId && data.books.some((b) => b.id === data.activeBookId)
              ? data.activeBookId
              : data.books[0].id;
          setActiveBookId(bookId);
          const firstEntry = data.entries.find((e) => e.bookId === bookId && !e.isArchived);
          if (firstEntry) setActiveEntryId(firstEntry.id);
        } else {
          // Seed initial DB
          for (const b of SEED_BOOKS) await journalDB.saveBook(b);
          for (const e of SEED_ENTRIES) await journalDB.saveEntry(e);
          await journalDB.setActiveBookId(SEED_BOOKS[0].id);
        }
      } catch {
        // Fallback to in-memory seed if IndexedDB is restricted
      } finally {
        if (mounted) setHydrated(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const activeBook = useMemo(
    () => books.find((b) => b.id === activeBookId) ?? books[0],
    [books, activeBookId]
  );

  const bookEntries = useMemo(
    () => entries.filter((e) => e.bookId === activeBook?.id && !e.isArchived),
    [entries, activeBook]
  );

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookEntries.filter((e) => {
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q)) ||
        (e.collection?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [bookEntries, searchQuery]);

  const activeEntry = useMemo(
    () =>
      bookEntries.find((e) => e.id === activeEntryId) ??
      entries.find((e) => e.id === activeEntryId) ??
      bookEntries[0] ??
      null,
    [bookEntries, entries, activeEntryId]
  );

  const entryCountsByBook = useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of entries) {
      if (!e.isArchived) {
        map[e.bookId] = (map[e.bookId] ?? 0) + 1;
      }
    }
    return map;
  }, [entries]);

  const currentPaperStyle: PaperStyle = paperOverride ?? activeBook?.paperStyle ?? 'cream';

  const updateEntry = (patch: Partial<DiaryEntry>) => {
    if (!activeEntry) return;
    const updated: DiaryEntry = {
      ...activeEntry,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    setEntries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    journalDB.saveEntry(updated).catch(() => {});
  };

  const handleCreateEntry = () => {
    const today = new Date().toISOString().slice(0, 10);
    const newEntry: DiaryEntry = {
      id: `entry-${Date.now()}`,
      bookId: activeBook.id,
      date: today,
      title: 'Untitled Reflection',
      subtitle: 'Quiet Notes',
      content: '',
      handwrittenQuote: 'Notice more. Keep what matters.',
      mood: 'reflective',
      tags: ['journal'],
      collection: 'Reflections',
      artKey: 'watercolor-portrait',
      strokes: [],
      isBookmarked: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEntries((prev) => [newEntry, ...prev]);
    setActiveEntryId(newEntry.id);
    setNav('today');
    setIsEditing(true);
    setShowStylus(true);
    journalDB.saveEntry(newEntry).catch(() => {});
  };

  const handleSelectBook = (bookId: string) => {
    setActiveBookId(bookId);
    setPaperOverride(null);
    journalDB.setActiveBookId(bookId).catch(() => {});
    const first = entries.find((e) => e.bookId === bookId && !e.isArchived);
    if (first) setActiveEntryId(first.id);
    setNav('today');
    setMobileMenuOpen(false);
  };

  const handleCreateBook = (bookData: Omit<JournalBook, 'id' | 'createdAt'>) => {
    const newBook: JournalBook = {
      ...bookData,
      id: `book-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setBooks((prev) => [...prev, newBook]);
    setActiveBookId(newBook.id);
    journalDB.saveBook(newBook).catch(() => {});
    journalDB.setActiveBookId(newBook.id).catch(() => {});

    // Create a welcoming first page in the new book
    const welcome: DiaryEntry = {
      id: `entry-${Date.now() + 1}`,
      bookId: newBook.id,
      date: new Date().toISOString().slice(0, 10),
      title: `First Page of ${newBook.title}`,
      subtitle: newBook.subtitle,
      content: 'Begin writing or switch to the Stylus Studio to sketch your first thought.',
      handwrittenQuote: 'Every blank page is an invitation.',
      mood: 'calm',
      tags: ['beginning'],
      collection: 'Stillness',
      artKey: 'botanical-stem',
      strokes: [],
      isBookmarked: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEntries((prev) => [welcome, ...prev]);
    setActiveEntryId(welcome.id);
    journalDB.saveEntry(welcome).catch(() => {});
    setNav('today');
  };

  const handleSelectMonth = (monthIdx: number) => {
    setSelectedMonth(monthIdx);
    const monthStr = String(monthIdx + 1).padStart(2, '0');
    const match = bookEntries.find((e) => e.date.startsWith(`${selectedYear}-${monthStr}`));
    if (match) {
      setActiveEntryId(match.id);
      setNav('today');
    }
  };

  const handleUploadEntryImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateEntry({ coverImageDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExportBackup = async () => {
    const json = await journalDB.exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sable-journal-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') return;
      try {
        const res = await journalDB.importBackup(reader.result);
        if (res.books.length > 0) setBooks(res.books);
        if (res.entries.length > 0) setEntries(res.entries);
        alert('Journal backup restored successfully!');
      } catch {
        alert('Could not read backup file. Please select a valid Sable Journal JSON.');
      }
    };
    reader.readAsText(file);
  };

  const navItems: { id: NavSection; label: string; icon: React.ReactNode }[] = [
    { id: 'today', label: 'Today', icon: <CalendarDays className="h-4 w-4" /> },
    { id: 'entries', label: 'Entries', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'bookshelf', label: 'Book Covers', icon: <Library className="h-4 w-4" /> },
    { id: 'collections', label: 'Collections', icon: <FolderHeart className="h-4 w-4" /> },
    { id: 'insights', label: 'Insights', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'archive', label: 'Archive', icon: <Archive className="h-4 w-4" /> },
  ];

  const paperBgClass =
    currentPaperStyle === 'lined'
      ? 'paper-texture paper-lined'
      : currentPaperStyle === 'dotted'
        ? 'paper-texture paper-dotted'
        : currentPaperStyle === 'grid'
          ? 'paper-texture paper-grid'
          : 'paper-texture';

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-gradient-to-b from-[#340F17] via-[#2A0E14] to-[#1D080D] px-4 py-6 text-[#EFE4D6]">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2">
          <div>
            <h1 className="font-editorial text-xl font-semibold tracking-[0.12em] text-[#F5EFE6]">
              SABLE
              <br />
              JOURNAL
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1.5 text-[#D8C3B2]/70 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Active Book Mini Pill */}
        <button
          type="button"
          onClick={() => {
            setNav('bookshelf');
            setMobileMenuOpen(false);
          }}
          className="mt-5 flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-2.5 text-left transition hover:bg-white/10"
        >
          <BookCover book={activeBook} size="sm" className="!w-9 !h-12 shrink-0 scale-100" />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#D4AF7A]">Active Book</p>
            <p className="truncate font-editorial text-sm font-semibold text-[#F5EFE6]">
              {activeBook?.title}
            </p>
          </div>
        </button>

        {/* Primary Navigation */}
        <nav className="mt-6 space-y-1">
          {navItems.map((item) => {
            const active = nav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setNav(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                  active
                    ? 'bg-[#521C27] font-medium text-[#FBF5EC] shadow-inner'
                    : 'text-[#D6C2B5]/80 hover:bg-white/5 hover:text-[#F5EFE6]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Year / Month Timeline */}
        <div className="mt-7 border-t border-white/10 pt-5 px-2">
          <div className="flex items-center justify-between text-xs font-semibold tracking-[0.2em] text-[#D4AF7A]">
            <span>{selectedYear}</span>
            <span className="text-[10px] text-[#D6C2B5]/60">{bookEntries.length} notes</span>
          </div>
          <div className="mt-3 max-h-44 space-y-0.5 overflow-y-auto pr-1">
            {MONTHS.map((m, idx) => {
              const isSelected = idx === selectedMonth;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleSelectMonth(idx)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1 text-xs transition ${
                    isSelected
                      ? 'bg-[#521C27]/80 font-semibold text-[#F5EFE6]'
                      : 'text-[#D6C2B5]/65 hover:text-[#F5EFE6]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isSelected ? 'bg-[#F5EFE6]' : 'bg-transparent'
                    }`}
                  />
                  <span>{m}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Backup / Restore Footer */}
      <div className="mt-6 border-t border-white/10 pt-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleExportBackup}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-2 text-[11px] font-medium text-[#E8D8C8] hover:bg-white/10"
          title="Export all journals & stylus strokes as JSON"
        >
          <Download className="h-3.5 w-3.5" />
          Backup
        </button>
        <button
          type="button"
          onClick={() => importInputRef.current?.click()}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-2 text-[11px] font-medium text-[#E8D8C8] hover:bg-white/10"
          title="Restore from JSON backup"
        >
          <Upload className="h-3.5 w-3.5" />
          Restore
        </button>
        <input
          ref={importInputRef}
          type="file"
          accept="application/json"
          onChange={handleImportBackup}
          className="hidden"
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[radial-gradient(circle_at_top,#3E1620_0%,#1C090D_65%,#120508_100%)] p-2 sm:p-4 lg:p-6 flex items-center justify-center">
      {/* Main Hardcover Book Frame */}
      <div className="relative flex h-[94vh] w-full max-w-[1440px] overflow-hidden rounded-[26px] border border-white/10 bg-[#2A0E14] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)]">
        {/* Desktop Left Burgundy Spine */}
        <aside className="hidden w-60 shrink-0 lg:block">{SidebarContent}</aside>

        {/* Mobile / Tablet Slide-over Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-10 w-72 max-w-[82vw] h-full shadow-2xl">{SidebarContent}</div>
          </div>
        )}

        {/* Center Cream Editorial Page */}
        <main
          className={`relative flex-1 overflow-hidden rounded-l-[22px] lg:rounded-l-[24px] ${paperBgClass} book-page-shadow flex flex-col`}
        >
          {/* Top Utility Bar */}
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3A1D1B]/10 px-5 py-3.5 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg p-1.5 text-[#3A1D1B] hover:bg-black/5 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7D665F]">
                {activeEntry ? formatEditorialDate(activeEntry.date) : formatEditorialDate('2026-06-15')}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {showSearch && (
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search entries..."
                  autoFocus
                  className="w-36 sm:w-52 rounded-full border border-[#3A1D1B]/20 bg-white/80 px-3.5 py-1 text-xs text-[#2A1B18] focus:border-[#521C27] focus:outline-none"
                />
              )}
              <button
                type="button"
                onClick={() => setShowSearch((v) => !v)}
                className="rounded-full p-2 text-[#5A443E] hover:bg-black/5"
                title="Search entries"
              >
                <Search className="h-4 w-4" />
              </button>

              {activeEntry && nav === 'today' && (
                <>
                  <button
                    type="button"
                    onClick={() => updateEntry({ isBookmarked: !activeEntry.isBookmarked })}
                    className={`rounded-full p-2 transition ${
                      activeEntry.isBookmarked
                        ? 'bg-[#521C27] text-[#F5EFE6]'
                        : 'text-[#5A443E] hover:bg-black/5'
                    }`}
                    title="Bookmark entry"
                  >
                    <BookMarked className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowStylus((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      showStylus
                        ? 'bg-[#521C27] text-[#F5EFE6] shadow-sm'
                        : 'border border-[#3A1D1B]/20 bg-white/60 text-[#3A111A] hover:bg-white'
                    }`}
                    title="Toggle Stylus & Touch Pen Canvas"
                  >
                    <Feather className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Stylus</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsEditing((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      isEditing
                        ? 'bg-[#3A111A] text-[#F5EFE6]'
                        : 'border border-[#3A1D1B]/20 bg-white/60 text-[#3A111A] hover:bg-white'
                    }`}
                  >
                    <PenLine className="h-3.5 w-3.5" />
                    <span>{isEditing ? 'Done' : 'Edit'}</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={handleCreateEntry}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#3A111A] px-3.5 py-1.5 text-xs font-medium text-[#F5EFE6] shadow-sm transition hover:bg-[#521C27]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New Page</span>
              </button>
            </div>
          </header>

          {/* Main Content Area */}
          <div className="flex-1 overflow-y-auto">
            {!hydrated ? (
              <div className="flex h-full items-center justify-center">
                <p className="font-editorial italic text-xl text-[#7D665F]">Opening journal…</p>
              </div>
            ) : nav === 'bookshelf' ? (
              <BookshelfView
                books={books}
                activeBookId={activeBook.id}
                entryCounts={entryCountsByBook}
                onSelectBook={handleSelectBook}
                onCreateBook={handleCreateBook}
              />
            ) : nav === 'insights' ? (
              <InsightsView entries={entries} books={books} />
            ) : nav === 'entries' || nav === 'collections' || nav === 'archive' ? (
              <div className="px-6 py-8 md:px-10">
                <div className="border-b border-[#3A1D1B]/12 pb-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7D3A46]">
                    {activeBook.title}
                  </p>
                  <h2 className="font-editorial text-4xl font-semibold text-[#2A1B18] mt-1 capitalize">
                    {nav}
                  </h2>
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  {(nav === 'archive'
                    ? entries.filter((e) => e.isArchived)
                    : filteredEntries
                  ).map((entry) => (
                    <div
                      key={entry.id}
                      onClick={() => {
                        if (!entry.isArchived) {
                          setActiveEntryId(entry.id);
                          setNav('today');
                        }
                      }}
                      className="group cursor-pointer rounded-2xl border border-[#3A1D1B]/12 bg-[#FAF6EE] p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="h-36 w-full overflow-hidden rounded-xl bg-[#EDE4D5]">
                        <EditorialArt
                          artKey={entry.artKey}
                          customImageUrl={entry.coverImageDataUrl}
                        />
                      </div>
                      <div className="mt-3 flex items-center justify-between text-[11px] uppercase tracking-wider text-[#8C7A74]">
                        <span>{entry.collection || 'Journal'}</span>
                        <span>{entry.date}</span>
                      </div>
                      <h3 className="mt-1 font-editorial text-xl font-semibold text-[#2A1B18]">
                        {entry.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-[#6A5650]">{entry.content}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-[11px] text-[#7D3A46]">
                          {entry.strokes?.length ? `${entry.strokes.length} ink strokes` : 'Text & Mood'}
                        </span>
                        {entry.isArchived ? (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                journalDB.saveEntry({ ...entry, isArchived: false });
                                setEntries((prev) =>
                                  prev.map((x) => (x.id === entry.id ? { ...x, isArchived: false } : x))
                                );
                              }}
                              className="inline-flex items-center gap-1 rounded-full bg-[#3A111A] px-3 py-1 text-[11px] text-[#F5EFE6]"
                            >
                              <RotateCcw className="h-3 w-3" /> Restore
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                journalDB.deleteEntry(entry.id);
                                setEntries((prev) => prev.filter((x) => x.id !== entry.id));
                              }}
                              className="rounded-full p-1.5 text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <ArrowRight className="h-4 w-4 text-[#521C27] transition group-hover:translate-x-1" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : activeEntry ? (
              /* TODAY / FEATURED EDITORIAL SPREAD */
              <div className="mx-auto max-w-2xl px-6 py-7 sm:px-10">
                {/* Editorial Journal Masthead */}
                <div className="text-center">
                  <h2 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-[0.06em] text-[#2A1B18] uppercase">
                    {activeBook.title}
                  </h2>
                  <p className="mt-1 font-editorial italic text-lg text-[#6B5852]">
                    {activeBook.subtitle}
                  </p>
                </div>

                {/* Paper Style & Image Controls when Editing */}
                {isEditing && (
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[#3A1D1B]/12 bg-[#FAF5EC] p-2.5">
                    {(['cream', 'lined', 'dotted', 'grid'] as PaperStyle[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPaperOverride(p)}
                        className={`rounded-full px-3 py-1 text-[11px] font-medium capitalize ${
                          currentPaperStyle === p
                            ? 'bg-[#3A111A] text-[#F5EFE6]'
                            : 'text-[#5A443E] hover:bg-black/5'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                    <span className="mx-1 h-4 w-[1px] bg-[#3A1D1B]/15" />
                    <button
                      type="button"
                      onClick={() => entryImageInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-full border border-[#3A1D1B]/20 px-3 py-1 text-[11px] font-medium text-[#521C27] hover:bg-white"
                    >
                      <ImagePlus className="h-3 w-3" />
                      Photo
                    </button>
                    <input
                      ref={entryImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleUploadEntryImage}
                      className="hidden"
                    />
                    {ART_PRESETS.map((preset) => (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() =>
                          updateEntry({ artKey: preset.key, coverImageDataUrl: undefined })
                        }
                        className={`rounded-full px-2.5 py-1 text-[11px] ${
                          activeEntry.artKey === preset.key && !activeEntry.coverImageDataUrl
                            ? 'bg-[#521C27]/15 font-semibold text-[#521C27]'
                            : 'text-[#7D665F] hover:bg-black/5'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Centerpiece Artwork + Handwritten Margin Quote */}
                <div className="relative mt-5 flex flex-col items-center">
                  <div className="relative h-60 sm:h-72 w-full max-w-md overflow-hidden rounded-2xl">
                    <EditorialArt
                      artKey={activeEntry.artKey}
                      customImageUrl={activeEntry.coverImageDataUrl}
                    />
                  </div>

                  {isEditing ? (
                    <input
                      type="text"
                      value={activeEntry.handwrittenQuote ?? ''}
                      onChange={(e) => updateEntry({ handwrittenQuote: e.target.value })}
                      placeholder="Write a margin quote..."
                      className="mt-2 w-full max-w-sm border-b border-dashed border-[#3A1D1B]/25 bg-transparent text-center font-handwriting text-2xl text-[#521C27] focus:outline-none"
                    />
                  ) : (
                    activeEntry.handwrittenQuote && (
                      <p className="mt-1 -rotate-2 font-handwriting text-2xl text-[#4E3833]/85">
                        {activeEntry.handwrittenQuote}
                      </p>
                    )
                  )}
                </div>

                {/* Entry Title & Body */}
                <div className="mt-6">
                  {isEditing ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={activeEntry.title}
                        onChange={(e) => updateEntry({ title: e.target.value })}
                        placeholder="Entry title..."
                        className="w-full bg-transparent font-editorial text-3xl font-semibold text-[#2A1B18] focus:outline-none"
                      />
                      <textarea
                        rows={6}
                        value={activeEntry.content}
                        onChange={(e) => updateEntry({ content: e.target.value })}
                        placeholder="Pour your thoughts onto the page..."
                        className="w-full resize-y rounded-xl border border-[#3A1D1B]/12 bg-white/45 p-4 text-[15px] leading-relaxed text-[#34231F] focus:border-[#521C27] focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2A1B18]">
                          {activeEntry.title}
                        </h3>
                        {activeEntry.collection && (
                          <span className="shrink-0 rounded-full bg-[#521C27]/10 px-3 py-0.5 text-[11px] font-medium text-[#521C27]">
                            {activeEntry.collection}
                          </span>
                        )}
                      </div>
                      <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-[#43302B]">
                        {activeEntry.content}
                      </p>
                    </div>
                  )}
                </div>

                {/* Pressure-Sensitive Stylus & Handwriting Canvas */}
                {(showStylus || (activeEntry.strokes && activeEntry.strokes.length > 0)) && (
                  <div className="mt-6">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#7D3A46]">
                        <Sparkles className="h-3.5 w-3.5" />
                        Stylus & Handwriting Canvas
                      </span>
                      {!showStylus && (
                        <button
                          type="button"
                          onClick={() => setShowStylus(true)}
                          className="text-xs font-medium text-[#521C27] hover:underline"
                        >
                          Open Pen Tools
                        </button>
                      )}
                    </div>
                    <StylusCanvas
                      strokes={activeEntry.strokes ?? []}
                      paperStyle={currentPaperStyle}
                      onChange={(newStrokes: InkStroke[]) => updateEntry({ strokes: newStrokes })}
                    />
                  </div>
                )}

                {/* Mood Tracker Widget (Matching Image) */}
                <div className="mt-8 pb-4">
                  <MoodSelector
                    value={activeEntry.mood}
                    onChange={(mood: MoodType) => updateEntry({ mood })}
                  />
                </div>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                <p className="font-editorial text-2xl text-[#3A1D1B]">This journal has no pages yet.</p>
                <button
                  type="button"
                  onClick={handleCreateEntry}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#3A111A] px-5 py-2.5 text-sm font-medium text-[#F5EFE6]"
                >
                  <Plus className="h-4 w-4" /> Write First Entry
                </button>
              </div>
            )}
          </div>
        </main>

        {/* Right Stacked-Page Entry Cards Panel */}
        <aside className="hidden w-72 xl:w-80 shrink-0 border-l border-[#3A1D1B]/10 bg-[#EDE5D8] stacked-page-edge p-4 md:flex md:flex-col">
          <div className="flex items-center justify-between px-1 pb-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7D665F]">
              Recent Pages
            </span>
            <span className="text-[11px] text-[#8C7A74]">{filteredEntries.length}</span>
          </div>

          <div className="flex-1 space-y-3.5 overflow-y-auto pr-1">
            {filteredEntries.map((entry) => {
              const isSelected = entry.id === activeEntry?.id && nav === 'today';
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    setActiveEntryId(entry.id);
                    setNav('today');
                  }}
                  className={`group w-full overflow-hidden rounded-2xl border text-left transition ${
                    isSelected
                      ? 'border-[#521C27]/40 bg-[#FAF6EE] shadow-md ring-1 ring-[#521C27]/15'
                      : 'border-[#3A1D1B]/10 bg-[#F7F1E7]/85 hover:bg-[#FAF6EE] hover:shadow-sm'
                  }`}
                >
                  {(entry.artKey || entry.coverImageDataUrl) && (
                    <div className="h-28 w-full overflow-hidden bg-[#E5DAC8]">
                      <EditorialArt
                        artKey={entry.artKey}
                        customImageUrl={entry.coverImageDataUrl}
                      />
                    </div>
                  )}
                  <div className="p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8C7A74]">
                        {entry.collection || 'Journal'}
                      </span>
                      <BookMarked
                        className={`h-3.5 w-3.5 ${
                          entry.isBookmarked ? 'text-[#521C27] fill-[#521C27]' : 'text-[#B5A59C]'
                        }`}
                      />
                    </div>
                    <h4 className="mt-1 font-editorial text-lg font-semibold leading-snug text-[#2A1B18]">
                      {entry.title}
                    </h4>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#7D665F]">
                      <span>{entry.date}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#521C27] transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default App;
