export const APP_VERSION = '0.3.0';
export const WALLETS = [
  { id: 'cash', name: 'Cash', icon: 'wallet' },
  { id: 'gopay', name: 'GoPay', icon: 'phone' },
  { id: 'bank', name: 'Bank', icon: 'bank' },
];
export const walletOf = id => WALLETS.find(wallet => wallet.id === id);
export const GROUPS = [
  { id: 'needs', name: 'Kebutuhan pokok', percent: 50, icon: 'home', description: 'Untuk keseharian yang terjaga' },
  { id: 'wants', name: 'Keinginan', percent: 30, icon: 'sparkles', description: 'Nikmati hal yang kamu suka' },
  { id: 'savings', name: 'Tabungan & investasi', percent: 20, icon: 'plant', description: 'Bekal untuk hari mendatang' },
];

export const CATEGORIES = [
  { id: 'food', group: 'needs', name: 'Makan & kebutuhan harian' },
  { id: 'housing', group: 'needs', name: 'Tempat tinggal / sewa' },
  { id: 'utilities', group: 'needs', name: 'Listrik, air & internet' },
  { id: 'transport', group: 'needs', name: 'Transportasi' },
  { id: 'health', group: 'needs', name: 'BPJS & kesehatan' },
  { id: 'needs-other', group: 'needs', name: 'Kebutuhan pokok lainnya' },
  { id: 'hangout', group: 'wants', name: 'Nongkrong & jajan' },
  { id: 'hobby', group: 'wants', name: 'Belanja & hobi' },
  { id: 'entertainment', group: 'wants', name: 'Hiburan & streaming' },
  { id: 'holiday', group: 'wants', name: 'Liburan' },
  { id: 'wants-other', group: 'wants', name: 'Keinginan lainnya' },
  { id: 'emergency', group: 'savings', name: 'Dana darurat' },
  { id: 'goal', group: 'savings', name: 'Tabungan tujuan khusus' },
  { id: 'gold', group: 'savings', name: 'Emas' },
  { id: 'mutual-fund', group: 'savings', name: 'Reksa dana' },
  { id: 'bonds', group: 'savings', name: 'SBN' },
  { id: 'savings-other', group: 'savings', name: 'Tabungan & investasi lainnya' },
];

export const MAX_AMOUNT = 1_000_000_000_000;
export const MAX_TRANSACTIONS = 50_000;
export const categoryOf = (id) => CATEGORIES.find(category => category.id === id);
export const rupiah = (amount) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount).replace(/\u00a0/g, '');
export const localDate = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value && value >= '1900-01-01' && value <= '9999-12-31';
}

export function validateTransaction(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('Format transaksi tidak valid.');
  if (typeof raw.id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(raw.id)) throw new Error('ID transaksi tidak valid.');
  if (!['income', 'expense', 'transfer'].includes(raw.type)) throw new Error('Jenis transaksi tidak valid.');
  if (!Number.isSafeInteger(raw.amount) || raw.amount <= 0 || raw.amount > MAX_AMOUNT) throw new Error('Nominal harus berupa rupiah bulat, lebih dari 0, maksimal Rp1 triliun.');
  if (!validDate(raw.date)) throw new Error('Tanggal transaksi tidak valid.');
  if (typeof raw.note !== 'string' || raw.note.length > 240) throw new Error('Catatan maksimal 240 karakter.');
  if (!Number.isSafeInteger(raw.createdAt) || raw.createdAt < 0 || raw.createdAt > 8_640_000_000_000_000) throw new Error('Waktu pencatatan tidak valid.');
  const wallet = raw.wallet === undefined ? 'cash' : raw.wallet;
  if (!walletOf(wallet)) throw new Error('Dompet tidak dikenal. Pilih Cash, GoPay, atau Bank.');
  let source = '', category = '', toWallet = '', fee = 0;
  if (raw.type === 'income') {
    if (typeof raw.source !== 'string' || !raw.source.trim() || raw.source.length > 80) throw new Error('Isi sumber pemasukan, maksimal 80 karakter.');
    source = raw.source.trim();
  } else if (raw.type === 'expense') {
    if (!categoryOf(raw.category)) throw new Error('Kategori pengeluaran tidak dikenal.');
    category = raw.category;
  } else {
    if (!walletOf(raw.toWallet) || raw.toWallet === wallet) throw new Error('Pilih dompet tujuan yang berbeda dari dompet asal.');
    toWallet = raw.toWallet;
    fee = raw.fee ?? 0;
    if (!Number.isSafeInteger(fee) || fee < 0 || fee > MAX_AMOUNT) throw new Error('Biaya admin harus berupa rupiah bulat, mulai dari 0, maksimal Rp1 triliun.');
  }
  return { id: raw.id, type: raw.type, amount: raw.amount, date: raw.date, source, category, wallet, ...(raw.type === 'transfer' ? { toWallet, fee } : {}), note: raw.note.trim(), createdAt: raw.createdAt };
}

export function validateTransactions(records) {
  if (!Array.isArray(records) || records.length > MAX_TRANSACTIONS) throw new Error('Daftar transaksi tidak valid atau melebihi 50.000 catatan.');
  const ids = new Set();
  let total = 0;
  return records.map(raw => {
    const record = validateTransaction(raw);
    if (ids.has(record.id)) throw new Error('Ada ID transaksi ganda pada data.');
    ids.add(record.id);
    total += record.amount + (record.fee || 0);
    if (!Number.isSafeInteger(total)) throw new Error('Total nominal melebihi batas perhitungan aman.');
    return record;
  });
}

export function validateOpeningBalances(raw = { cash: 0, gopay: 0, bank: 0 }) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Format saldo awal tidak valid.');
  return Object.fromEntries(WALLETS.map(({ id }) => {
    if (!Number.isSafeInteger(raw[id]) || raw[id] < 0 || raw[id] > MAX_AMOUNT) throw new Error('Saldo awal setiap dompet harus berupa rupiah bulat, mulai dari 0, maksimal Rp1 triliun.');
    return [id, raw[id]];
  }));
}

export function normalizeState(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('Format data Saku tidak valid.');
  if (raw.schemaVersion !== undefined && raw.schemaVersion !== 2) throw new Error('Versi data Saku belum didukung. Perbarui aplikasi.');
  if (raw.schemaVersion === 2 && (!raw.openingBalances || !Array.isArray(raw.transactions) || raw.transactions.some(record => !record || record.wallet === undefined))) throw new Error('Data dompet pada catatan tidak lengkap.');
  const legacy = Array.isArray(raw.transactions) && raw.transactions.some(record => record && record.wallet === undefined);
  const transactions = validateTransactions(raw.transactions);
  const openingBalances = validateOpeningBalances(raw.openingBalances);
  const magnitude = transactions.reduce((total, record) => total + record.amount + (record.fee || 0), Object.values(openingBalances).reduce((a, b) => a + b, 0));
  if (!Number.isSafeInteger(magnitude)) throw new Error('Total nominal melebihi batas perhitungan aman.');
  return {
    schemaVersion: 2, transactions, openingBalances,
    walletReviewNeeded: raw.walletReviewNeeded === true || legacy,
    lastWallet: walletOf(raw.lastWallet) ? raw.lastWallet : 'cash',
    lastBackup: typeof raw.lastBackup === 'string' && Number.isFinite(Date.parse(raw.lastBackup)) ? raw.lastBackup : null,
  };
}

export function summarize(records, openingBalances = { cash: 0, gopay: 0, bank: 0 }) {
  let income = 0, expense = 0;
  const balances = { ...openingBalances };
  const used = { needs: 0, wants: 0, savings: 0 };
  for (const record of records) {
    const wallet = record.wallet || 'cash';
    if (record.type === 'income') { income += record.amount; balances[wallet] += record.amount; }
    else if (record.type === 'transfer') {
      const fee = record.fee || 0;
      balances[wallet] -= record.amount + fee;
      balances[record.toWallet] += record.amount;
      expense += fee;
      used.needs += fee;
    } else {
      expense += record.amount; used[categoryOf(record.category).group] += record.amount;
      balances[wallet] -= record.amount;
    }
  }
  // Integer arithmetic keeps the total allocation equal to income, including odd rupiah.
  const needs = Math.floor(income / 2);
  const wants = Math.floor(income / 10) * 3 + Math.floor((income % 10) * 3 / 10);
  const allocations = { needs, wants, savings: income - needs - wants };
  return { income, expense, balance: Object.values(balances).reduce((a, b) => a + b, 0), wallets: WALLETS.map(wallet => ({ ...wallet, balance: balances[wallet.id] })), saved: used.savings, groups: GROUPS.map(group => ({ ...group, allocated: allocations[group.id], used: used[group.id], remaining: allocations[group.id] - used[group.id] })) };
}

export const sortTransactions = records => [...records].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt || b.id.localeCompare(a.id));

function comparisonCalendar(month, today) {
  const [year, number] = month.split('-').map(Number);
  const previousMonth = number === 1 ? `${year - 1}-12` : `${year}-${String(number - 1).padStart(2, '0')}`;
  const elapsed = Number(today.slice(8));
  const day = month === today.slice(0, 7) ? Math.min(elapsed, new Date(year, number - 1, 0).getDate()) : null;
  return { previousMonth, day, elapsed, days: new Date(year, number, 0).getDate() };
}

export function spendingInsights(records, today = localDate(), groups = summarize(records).groups) {
  const month = today.slice(0, 7);
  const { previousMonth, day, elapsed, days } = comparisonCalendar(month, today);
  const dates = new Set(), categories = new Map();
  let total = 0, current = 0, previous = 0;
  for (const row of records) {
    if (row.date > today || row.date < `${previousMonth}-01` || row.type === 'income') continue;
    const category = row.type === 'expense' ? categoryOf(row.category) : null;
    const amount = category ? row.amount : row.fee;
    if (!amount || category?.group === 'savings') continue;
    const inRange = Number(row.date.slice(8)) <= day;
    if (row.date.startsWith(previousMonth)) {
      if (inRange) previous += amount;
      continue;
    }
    if (inRange) current += amount;
    total += amount;
    dates.add(row.date);
    const name = category?.name ?? 'Biaya admin';
    categories.set(name, (categories.get(name) || 0) + amount);
  }
  const largest = Math.max(0, ...categories.values());
  const leaders = [...categories].filter(([, amount]) => amount === largest).map(([name]) => name);
  const change = current && previous ? (current - previous) / previous * 100 : null;
  const forecast = Math.round(total / elapsed * days);
  const budgets = groups.map(group => {
    const { allocated, used, remaining, id } = group;
    const usage = allocated ? used / allocated * 100 : null;
    const status = !allocated ? 'unallocated' : id === 'savings' ? (remaining <= 0 ? 'achieved' : 'saving')
      : remaining < 0 ? 'over' : remaining === 0 ? 'spent' : usage >= 85 ? 'low' : usage >= 70 ? 'watch' : 'safe';
    return { ...group, usage, status };
  });
  const highlights = [];
  for (const status of ['over', 'spent', 'low', 'watch']) {
    for (const group of budgets) if (group.status === status) highlights.push(group.id);
  }
  if (change >= 20) highlights.push('trend');
  if (budgets.some(group => group.id === 'savings' && group.used)) highlights.push('savings');
  if (change !== null && change < 20) highlights.push('trend');
  if (total) highlights.push('category', 'daily');
  if (!highlights.length) highlights.push('start');
  return {
    today, total, average: Math.round(total / elapsed), spendingDays: dates.size,
    forecast: dates.size >= 7 && Number.isSafeInteger(forecast) ? forecast : null,
    period: { month, previousMonth, day, current, previous, change },
    leaders, largest, budgets, highlights: highlights.slice(0, 3),
  };
}

export function monthlyReport(records, month, today = localDate()) {
  if (typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || month < '1900-01' || month > '9999-12') throw new Error('Pilih bulan dan tahun yang valid.');
  const { previousMonth, day } = comparisonCalendar(month, today);
  const current = [], previous = [];
  for (const record of records) {
    if (record.date.startsWith(`${month}-`)) current.push(record);
    else if (record.date.startsWith(`${previousMonth}-`)) previous.push(record);
  }
  const totals = summarize(current);
  const before = summarize(previous);
  // Keep full-month totals intact. Only the elapsed-period chart has a cutoff.
  const running = day !== null;
  const range = (rows, full) => {
    const subset = running ? rows.filter(row => Number(row.date.slice(8)) <= day) : rows;
    return { count: subset.length, expense: running ? summarize(subset).expense : full.expense };
  };
  const categories = new Map();
  for (const row of current) {
    const fee = row.type === 'transfer';
    if (row.type !== 'expense' && !(fee && row.fee)) continue;
    const name = fee ? 'Biaya admin' : categoryOf(row.category).name;
    categories.set(name, (categories.get(name) || 0) + (fee ? row.fee : row.amount));
  }
  const comparison = key => ({
    previous: before[key], difference: totals[key] - before[key],
    percent: before[key] ? (totals[key] - before[key]) / before[key] * 100 : null,
  });
  return {
    month, previousMonth, income: totals.income, expense: totals.expense,
    period: { day, current: range(current, totals), previous: range(previous, before) },
    categories: [...categories].map(([name, amount]) => ({ name, amount })).sort((a,b) => b.amount - a.amount),
    net: totals.income - totals.expense,
    groups: totals.groups.map(({ id, name, icon, used }) => ({ id, name, icon, used, percent: totals.expense ? used / totals.expense * 100 : 0 })),
    records: sortTransactions(current), previousCount: previous.length,
    comparison: { income: comparison('income'), expense: comparison('expense') },
  };
}

export function parseBackup(text) {
  let backup;
  try { backup = JSON.parse(text); } catch { throw new Error('File bukan JSON yang valid. Pilih file backup Saku.'); }
  if (!backup || backup.app !== 'saku' || ![1, 2].includes(backup.version)) throw new Error('File bukan backup Saku versi yang didukung.');
  if (backup.version === 1) {
    if (!Array.isArray(backup.transactions) || backup.transactions.some(record => !record || !['income', 'expense'].includes(record.type))) throw new Error('Format transaksi backup lama tidak valid.');
    return normalizeState({ transactions: backup.transactions.map(({ wallet, ...record }) => record) });
  }
  return normalizeState({ ...backup, schemaVersion: 2, lastBackup: null });
}
