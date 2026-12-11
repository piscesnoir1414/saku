import { normalizeState } from './domain.js';

let database;
export function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) return reject(new Error('Penyimpanan browser tidak tersedia. Gunakan Safari biasa dan aktifkan penyimpanan situs.'));
    const request = indexedDB.open('saku-personal', 2);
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
        const value = request.result || { transactions: [], lastBackup: null };
        resolve(normalizeState(value));
      } catch (error) { reject(error); }
    };
    request.onerror = () => reject(new Error('Data tidak berhasil dibaca. Muat ulang aplikasi.'));
  });
}

export function saveState(state) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('state', 'readwrite');
    transaction.objectStore('state').put(normalizeState(state), 'main');
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(new Error('Data belum tersimpan. Penyimpanan mungkin penuh; buat backup lalu coba lagi.'));
    transaction.onerror = () => {}; // The abort handler reports the failure after rollback.
  });
}
