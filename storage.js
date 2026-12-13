import { DATA_SCHEMA_VERSION, normalizeState } from './domain.js';
import { trackChanges } from './data.js';

function deviceState(value) {
  const state = normalizeState(value ?? { transactions: [] });
  // Older saves did not track edits. Use known creation times, without writing on load.
  if (value && !value.backup) {
    const last = Date.parse(state.lastBackup) || 0;
    const additions = state.transactions.filter(r => r.createdAt > last);
    const since = additions.reduce((oldest, r) => Math.min(oldest, r.createdAt), Date.now());
    if (additions.length || (!last && (state.goals.length || state.schedules.length || Object.values(state.openingBalances).some(Boolean)))) {
      state.backup.since = new Date(since).toISOString();
      state.backup.added = state.backup.changes = additions.length;
    }
  }
  return state;
}

let database;
export function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) return reject(new Error('Penyimpanan browser tidak tersedia. Gunakan Safari biasa dan aktifkan penyimpanan situs.'));
    const request = indexedDB.open('saku-personal', DATA_SCHEMA_VERSION);
    request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains('state')) request.result.createObjectStore('state'); };
    request.onerror = () => reject(new Error('Penyimpanan tidak bisa dibuka. Periksa pengaturan browser.'));
    request.onblocked = () => reject(new Error('Tutup tab Saku lainnya lalu muat ulang.'));
    request.onsuccess = () => { database = request.result; database.onversionchange = () => { database.close(); location.reload(); }; resolve(); };
  });
}

export function loadState() {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('state', 'readonly');
    const request = transaction.objectStore('state').get('main');
    request.onsuccess = () => {
      try {
        const value = request.result;
        const state = deviceState(value);
        if (request.result && value.schemaVersion !== DATA_SCHEMA_VERSION) {
          // Upgrade legacy records without overwriting another tab's newer edits.
          updateState(current => current).then(resolve, reject);
        } else resolve(state);
      } catch (error) { reject(error); }
    };
    request.onerror = () => reject(new Error('Data tidak berhasil dibaca. Muat ulang aplikasi.'));
  });
}

// Read and write inside one IndexedDB transaction, including on browsers without Web Locks.
export function updateState(change) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('state', 'readwrite');
    const store = transaction.objectStore('state');
    const request = store.get('main');
    let next;
    request.onsuccess = () => {
      try {
        const current = deviceState(request.result);
        next = trackChanges(current, normalizeState(change(current)));
        store.put(next, 'main');
      } catch (error) { transaction.abort(); reject(error); }
    };
    transaction.oncomplete = () => resolve(next);
    transaction.onabort = () => reject(new Error('Data belum tersimpan. Penyimpanan mungkin penuh; buat backup lalu coba lagi.'));
    transaction.onerror = () => {}; // The abort handler reports the failure after rollback.
  });
}
