import type { DiaryEntry, JournalBook } from '../types/journal';

const DB_NAME = 'sable_journal_db';
const DB_VERSION = 1;
const STORE_BOOKS = 'books';
const STORE_ENTRIES = 'entries';
const STORE_META = 'meta';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_BOOKS)) {
        db.createObjectStore(STORE_BOOKS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_ENTRIES)) {
        const entryStore = db.createObjectStore(STORE_ENTRIES, { keyPath: 'id' });
        entryStore.createIndex('bookId', 'bookId', { unique: false });
        entryStore.createIndex('date', 'date', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(req.error);
  });
}

async function putToStore<T>(storeName: string, value: T): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function deleteFromStore(storeName: string, id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export const journalDB = {
  async loadAll(): Promise<{ books: JournalBook[]; entries: DiaryEntry[]; activeBookId?: string }> {
    const [books, entries, meta] = await Promise.all([
      getAllFromStore<JournalBook>(STORE_BOOKS),
      getAllFromStore<DiaryEntry>(STORE_ENTRIES),
      getAllFromStore<{ key: string; value: string }>(STORE_META),
    ]);
    const activeBookMeta = meta.find((m) => m.key === 'activeBookId');
    return {
      books,
      entries: entries.sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt)),
      activeBookId: activeBookMeta?.value,
    };
  },

  async saveBook(book: JournalBook): Promise<void> {
    await putToStore(STORE_BOOKS, book);
  },

  async deleteBook(bookId: string): Promise<void> {
    await deleteFromStore(STORE_BOOKS, bookId);
  },

  async saveEntry(entry: DiaryEntry): Promise<void> {
    await putToStore(STORE_ENTRIES, entry);
  },

  async deleteEntry(entryId: string): Promise<void> {
    await deleteFromStore(STORE_ENTRIES, entryId);
  },

  async setActiveBookId(bookId: string): Promise<void> {
    await putToStore(STORE_META, { key: 'activeBookId', value: bookId });
  },

  async exportBackup(): Promise<string> {
    const data = await this.loadAll();
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        books: data.books,
        entries: data.entries,
      },
      null,
      2
    );
  },

  async importBackup(jsonText: string): Promise<{ books: JournalBook[]; entries: DiaryEntry[] }> {
    const parsed = JSON.parse(jsonText) as { books?: JournalBook[]; entries?: DiaryEntry[] };
    const books = parsed.books ?? [];
    const entries = parsed.entries ?? [];
    for (const book of books) {
      await this.saveBook(book);
    }
    for (const entry of entries) {
      await this.saveEntry(entry);
    }
    return { books, entries };
  },
};
