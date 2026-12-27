import { APP_VERSION, CATEGORIES, WALLETS, MAX_TRANSACTIONS, localDate, normalizeState, validateTransaction, providerOf } from './domain.js';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const byID = rows => new Map(rows.map(r => [r.id, r]));
const day = date => Date.parse(localDate(new Date(date))) / 86400000;

// A full backup can contain 50,000 records with multibyte notes and sources.
export function checkImportSize(bytes, format) {
  const limit = format === 'json' ? 128 : 25;
  if (bytes > limit * 1024 * 1024) throw new Error(`Pilih file ${format.toUpperCase()} maksimal ${limit} MB.`);
}

// Keep backup bookkeeping on the device, outside the portable backup.
export function backupJSON({ backup, lastBackup, ...data }, exportedAt) {
  return JSON.stringify({ ...data, app: 'saku', version: 4, appVersion: APP_VERSION, exportedAt });
}

export function trackChanges(before, next, now = new Date().toISOString()) {
  const old = byID(before.transactions);
  let added = 0, changes = 0;
  for (const row of next.transactions) {
    if (!old.has(row.id)) added++;
    if (!same(row, old.get(row.id))) changes++;
    old.delete(row.id);
  }
  changes += old.size;
  for (const key of ['goals','schedules','wallets','openingBalances','preferences','walletReviewNeeded','walletMigration']) {
    if (!same(before[key], next[key])) changes++;
  }
  const status = next.backup;
  status.revision = before.backup.revision + 1;
  if (changes) {
    status.since ||= now;
    status.changes += changes;
    status.added += added;
  }
  return next;
}

export function reminder(state, now = new Date()) {
  const b = state.backup;
  const base = b.confirmed || state.lastBackup || b.since;
  const days = base ? Math.max(0, day(now) - day(base)) : 0;
  const due = !!b.since && days >= 7;
  return { days, due, visible: due && state.preferences.reminders && b.snoozed <= localDate(new Date(now)) };
}

export function confirmSaved(state, revision, exportedAt) {
  if (state.backup.revision !== revision || state.backup.pending !== exportedAt) throw new Error('Data berubah sejak unduhan. Unduh backup terbaru.');
  return { ...state, lastBackup: exportedAt, backup: { ...state.backup, confirmed: exportedAt, pending: null, changes: 0, added: 0, since: null, snoozed: '' } };
}

const clean = value => String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
const keyOf = row => JSON.stringify([row.date, row.type, row.wallet, row.amount, row.delta, row.toWallet]);
const content = ({ id, createdAt, ...row }) => row;
const identical = (a, b) => same(content(a), content(b));

export function duplicateGroups(records) {
  const groups = new Map();
  for (const row of records) {
    const key = keyOf(row);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  return [...groups.values()].filter(rows => rows.length > 1);
}

export function recentMatch(records, row) {
  const key = keyOf(row);
  return records.findLast(r => r.id !== row.id && Math.abs(row.createdAt - r.createdAt) <= 300000 && keyOf(r) === key);
}

// Both versions are normalized. Compare only the opened row so unrelated edits can coexist.
export function checkTransaction(state, opened) {
  const current = state.transactions.find(row => row.id === opened.id);
  if (!current) throw Error('Catatan sudah dihapus. Periksa kembali Riwayat.');
  if (!same(current, opened)) throw Error('Catatan sudah berubah. Buka kembali dari Riwayat untuk melihat perubahan terbaru.');
  if (state.wallets.some(w => w.archived && [current.wallet, current.toWallet].includes(w.id))) throw Error('Pulihkan akun yang diarsipkan terlebih dahulu.');
}

export function undoDeletion(state, record, index, revision) {
  if (state.backup.revision !== revision || state.transactions.some(row => row.id === record.id)) throw Error('Data sudah berubah. Penghapusan tidak bisa diurungkan.');
  const transactions = state.transactions.slice();
  transactions.splice(index, 0, record);
  return { ...state, transactions };
}

// Match IDs first. A similar purchase can be legitimate, so it always requires a choice.
export function reviewRows(state, inputs) {
  const local = byID(state.transactions), seen = new Map(), pools = new Map();
  function enqueue(row) {
    const key = keyOf(row);
    if (!pools.has(key)) pools.set(key, { rows: [], index: 0 });
    pools.get(key).rows.push(row);
  }
  for (const row of state.transactions) enqueue(row);
  for (const {row} of inputs) if (row && local.has(row.id) && !identical(row,local.get(row.id))) enqueue(row);
  return inputs.map(item => {
    const { row } = item;
    if (item.error) return { ...item, status: 'error' };
    const previous = seen.get(row.id);
    if (previous) return identical(previous, row) ? { ...item, status: 'same', match: previous }
      : { ...item, status: 'error', error: 'ID berulang dengan isi berbeda di file. Perbaiki ID.' };
    seen.set(row.id, row);
    const match = local.get(row.id);
    if (match) return { ...item, match, status: identical(match, row) ? 'same' : 'conflict' };
    const pool = pools.get(keyOf(row));
    const similar = pool?.rows[pool.index++];
    enqueue(row);
    return { ...item, status: similar ? 'similar' : 'new', match: similar, inFile: similar && local.get(similar.id) !== similar };
  });
}

export function mergeRows(state, selected, source = state) {
  const rows = byID(state.transactions);
  for (const item of selected) {
    if (!['new','similar','conflict'].includes(item.status)) throw new Error('Periksa lagi transaksi yang dipilih.');
    rows.set(item.row.id, item.row);
  }
  const wallets = [...state.wallets];
  const known = new Set(wallets.map(wallet => wallet.id));
  const openingBalances = { ...state.openingBalances };
  const referenced = new Set(selected.flatMap(item => [item.row.wallet, item.row.toWallet].filter(Boolean)));
  for (const wallet of source.wallets || []) {
    if (known.has(wallet.id) || !referenced.has(wallet.id)) continue;
    known.add(wallet.id);
    wallets.push(wallet);
    openingBalances[wallet.id] = source.openingBalances?.[wallet.id] ?? 0;
  }
  return normalizeState({ ...state, wallets, openingBalances, transactions: [...rows.values()] });
}

export function restoreState(current, file, mode, selected = []) {
  if (mode === 'merge') return mergeRows(current, selected, file?.state || current);
  if (mode === 'profile' && file.hasProfile) return { ...current, preferences: file.state.preferences };
  if (mode !== 'replace') throw new Error('Pilih cara pemulihan yang tersedia.');
  return { ...file.state, preferences: file.hasProfile ? file.state.preferences : current.preferences,
    backup: current.backup, lastBackup: current.lastBackup };
}

export function checkPreview(latest, revision) {
  if (latest.backup.revision !== revision) throw new Error('Data perangkat berubah. Buka ulang pratinjau untuk melihat saldo terbaru.');
}

export const types = { income: 'Pemasukan', expense: 'Pengeluaran', transfer: 'Transfer', adjustment: 'Penyesuaian saldo' };
export const columns = {
  id: ['ID','id transaksi','transaction id'], date: ['Tanggal','date','tanggal transaksi'],
  type: ['Jenis','type','jenis transaksi','transaction type'], wallet: ['Dompet','wallet','payment method','metode pembayaran','dompet asal','rekening'],
  delta: ['Perubahan saldo','delta','adjustment','saldo disesuaikan'],
  amount: ['Nominal','amount','jumlah','nilai'], source: ['Sumber','source','sumber pemasukan'],
  category: ['Kategori','category'], toWallet: ['Tujuan','destination','dompet tujuan','to wallet'],
  fee: ['Biaya admin','fee','admin fee'], note: ['Catatan','description','deskripsi','note','notes','keterangan'],
  goalId: ['ID target','goal id','target'], createdAt: ['Waktu catat','created at'],
};
const keys = Object.keys(columns);
const escapeCell = value => {
  let text = String(value ?? '');
  if (/^\s*[=+@\-']/.test(text)) text = "'" + text;
  return /[",;\n\r]/.test(text) ? `"${text.replaceAll('"','""')}"` : text;
};
const walletLabel = wallet => `${wallet.name} · ${providerOf(wallet.provider)?.name || wallet.provider} · ${wallet.id}`;
// Export and import must agree on which names require a provider and ID.
export function csvWallets(wallets) {
  const lookup = new Map();
  const labels = new Map(wallets.map(w => [walletLabel(w), w.id]));
  for (const wallet of wallets) {
    for (const key of [wallet.name, wallet.id, walletLabel(wallet)].map(clean)) {
      lookup.set(key, lookup.has(key) && lookup.get(key) !== wallet.id ? null : wallet.id);
    }
  }
  const names = new Map(wallets.map(w => [w.id, lookup.get(clean(w.name)) === w.id ? w.name : walletLabel(w)]));
  return { names, resolve: text => labels.get(text) ?? lookup.get(clean(text)) };
}

export function transactionCSV(rows = [], wallets = WALLETS) {
  const header = keys.map(key => columns[key][0]).join(',');
  const { names } = csvWallets(wallets);
  const lines = rows.map(row => {
    const fields = { ...row, type: types[row.type] || row.type, delta: row.delta ?? '', wallet: names.get(row.wallet), toWallet: names.get(row.toWallet), category: CATEGORIES.find(c => c.id === row.category)?.name };
    return keys.map(key => escapeCell(fields[key])).join(',');
  });
  return [header, ...lines].join('\r\n');
}

export function parseCSV(text) {
  text = text.replace(/^\uFEFF/, '').trim();
  const headerLine = text.split(/\r?\n/, 1)[0].replace(/"(?:[^"]|"")*"/g, '');
  const sep = headerLine.split(';').length > headerLine.split(',').length ? ';' : ',';
  const lines = [];
  let fields = [], cell = '', quoted = false, closed = false, line = 1, start = 1;
  for (let i = 0; i <= text.length; i++) {
    const ch = text[i] ?? '\n';
    if (quoted) {
      if (ch === '"' && text[i+1] === '"') { cell += '"'; i++; }
      else if (ch === '"') { quoted = false; closed = true; }
      else { cell += ch; if (ch === '\n') line++; }
    } else if (ch === sep || ch === '\n' || ch === '\r') {
      fields.push(cell.trim().replace(/^'(?=\s*[=+@\-'])/, ''));
      if (fields.length > 100) throw new Error('Maksimal 100 kolom per baris CSV.');
      cell = ''; closed = false;
      if (ch === sep) continue;
      if (ch === '\r' && text[i+1] === '\n') i++;
      if (fields.some(Boolean)) lines.push({ line: start, fields });
      if (lines.length > MAX_TRANSACTIONS + 1) throw new Error('Maksimal 50.000 transaksi per file.');
      fields = []; start = ++line;
    } else if (ch === '"' && !cell.trim() && !closed) { quoted = true; cell = ''; }
    else if (ch === '"' || (closed && ch.trim())) throw new Error(`Tanda kutip tidak valid di baris ${line}.`);
    else cell += ch;
  }
  if (quoted) throw new Error(`Tanda kutip belum ditutup di baris ${start}.`);
  const headers = lines.shift()?.fields;
  if (!headers || headers.length < 4 || !lines.length) throw new Error('Pilih CSV transaksi berisi judul kolom dan data. Gunakan pemisah koma atau titik koma.');
  const titles = headers.map(h => clean(h.replaceAll('_',' ')));
  if (titles.includes('mulai') && titles.includes('sampai') && titles.includes('selisih')) throw new Error('CSV ini berisi ringkasan. Gunakan ekspor transaksi atau templat CSV.');
  const mapping = Object.fromEntries(keys.map(key => [key, titles.findIndex(title => columns[key].some(c => clean(c) === title))]));
  return { headers, lines, mapping };
}

function amount(value, format) {
  let text = value.replace(/^rp\.?\s*/i, '');
  if (format === 'id' && /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,0{1,2})?$/.test(text)) text = text.split(',')[0].replaceAll('.', '');
  if (format === 'en' && /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.0{1,2})?$/.test(text)) text = text.split('.')[0].replaceAll(',', '');
  if (!/^\d+$/.test(text)) throw new Error('Periksa nominal atau biaya admin dan format angka. Gunakan rupiah bulat.');
  return Number(text);
}
function signedAmount(value, format) {
  const text = value.trim();
  if (!text) throw new Error('Isi Perubahan saldo untuk penyesuaian. Gunakan tanda minus jika saldo berkurang.');
  return (text.startsWith('-') ? -1 : 1) * amount(text.replace(/^[+-]/, ''), format);
}
function csvDate(value, format) {
  const parts = value.split(/[./-]/);
  if (parts.length !== 3) return value;
  if (parts[0].length !== 4) {
    if (!format) throw new Error('Pilih urutan tanggal untuk data selain TTTT-BB-HH.');
    if (format === 'dmy') parts.reverse();
    else parts.unshift(parts.pop());
  }
  return parts.map(part => part.padStart(2,'0')).join('-');
}

export function mapCSV(csv, mapping, { dates, numbers, aliases = new Map(), wallets = WALLETS } = {}) {
  const missing = ['date','amount','wallet','type'].filter(key => !(mapping[key] >= 0));
  if (missing.length) throw new Error(`Cocokkan kolom ${missing.map(key => columns[key][0]).join(', ')}.`);
  const used = Object.values(mapping).filter(index => index >= 0);
  if (used.length !== new Set(used).size) throw new Error('Gunakan kolom yang berbeda untuk setiap isian.');
  const unknown = new Map();
  const accounts = csvWallets(wallets);
  const choices = { type: Object.entries(types).map(([id,name]) => ({id,name})), wallet: wallets, toWallet: wallets, category: CATEGORIES };
  const inputs = csv.lines.map(({ fields, line }) => {
    try {
      if (fields.length !== csv.headers.length) throw new Error('Jumlah kolom berbeda dengan judul.');
      const row = Object.fromEntries(keys.map(k => [k, fields[mapping[k]] ?? '']));
      for (const [key, options] of Object.entries(choices)) {
        if (key === 'category' && row.type !== 'expense') continue;
        if (key === 'toWallet' && row.type !== 'transfer') continue;
        const alias = JSON.stringify([key,clean(row[key])]);
        const value = aliases.get(alias) || (options === wallets
          ? accounts.resolve(row[key])
          : options.find(v => clean(v.name) === clean(row[key]) || clean(v.id) === clean(row[key]))?.id);
        if (!value) {
          unknown.set(alias, { key, value: row[key], options });
          throw new Error(`${columns[key][0]} belum cocok.`);
        }
        row[key] = value;
      }
      row.id ||= crypto.randomUUID();
      row.createdAt = row.createdAt ? Number(row.createdAt) : Date.now();
      row.amount = amount(row.amount, numbers);
      if (row.type === 'adjustment') {
        row.delta = signedAmount(row.delta, numbers);
      }
      row.fee = row.fee ? amount(row.fee, numbers) : 0;
      if (row.type !== 'transfer' && row.fee) throw new Error('Biaya admin hanya untuk transfer.');
      row.date = csvDate(row.date, dates);
      if (!row.goalId) delete row.goalId;
      return { line, row: validateTransaction(row, wallets) };
    } catch (error) { return { line, error: error.message }; }
  });
  return { inputs, unknown };
}
