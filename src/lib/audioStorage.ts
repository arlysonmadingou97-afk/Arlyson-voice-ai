import type { LanguageCode, VoiceId, VoiceStyleId } from './voiceConfig';

export interface HistoryItem {
  id: string;
  createdAt: number;
  text: string;
  voiceId: VoiceId;
  voiceName: string;
  languageCode: LanguageCode;
  languageLabel: string;
  styleId: VoiceStyleId;
  styleLabel: string;
  durationSeconds: number;
  sizeBytes: number;
  filename: string;
  waveformPeaks: number[];
  audioBlob: Blob;
}

export interface StudioPreferences {
  voiceId: VoiceId;
  languageCode: LanguageCode;
  styleId: VoiceStyleId;
}

const DB_NAME = 'arlyson_voice_ai_db';
const DB_VERSION = 1;
const STORE_NAME = 'generations';
const PREFS_KEY = 'arlyson_voice_ai_prefs_v1';
const MAX_HISTORY_ITEMS = 40;

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponible'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Erreur ouverture base locale'));
  });
}

export async function saveHistoryItem(item: HistoryItem): Promise<void> {
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Erreur sauvegarde locale'));
    });

    // Keep storage tidy by removing oldest entries past MAX_HISTORY_ITEMS
    const all = await listHistoryItems();
    if (all.length > MAX_HISTORY_ITEMS) {
      const toDelete = all.slice(MAX_HISTORY_ITEMS);
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        for (const old of toDelete) {
          store.delete(old.id);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error('Erreur nettoyage local'));
      });
    }
  } finally {
    db.close();
  }
}

export async function listHistoryItems(): Promise<HistoryItem[]> {
  try {
    const db = await openDatabase();
    try {
      return await new Promise<HistoryItem[]>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const request = store.getAll();
        request.onsuccess = () => {
          const items = (request.result as HistoryItem[]) ?? [];
          items.sort((a, b) => b.createdAt - a.createdAt);
          resolve(items);
        };
        request.onerror = () => reject(request.error ?? new Error('Erreur lecture historique'));
      });
    } finally {
      db.close();
    }
  } catch {
    return [];
  }
}

export async function deleteHistoryItem(id: string): Promise<void> {
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Erreur suppression'));
    });
  } finally {
    db.close();
  }
}

export async function clearHistory(): Promise<void> {
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Erreur vidage historique'));
    });
  } finally {
    db.close();
  }
}

export function loadStudioPreferences(): StudioPreferences {
  const fallback: StudioPreferences = {
    voiceId: 'Kore',
    languageCode: 'fr-FR',
    styleId: 'professionnel',
  };
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StudioPreferences>;
    return {
      voiceId: parsed.voiceId ?? fallback.voiceId,
      languageCode: parsed.languageCode ?? fallback.languageCode,
      styleId: parsed.styleId ?? fallback.styleId,
    };
  } catch {
    return fallback;
  }
}

export function saveStudioPreferences(prefs: StudioPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private mode issues
  }
}
