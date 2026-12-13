export const APP_VERSION = '0.8.0';
export const GOAL_ICONS = ['plant', 'home', 'phone', 'wallet', 'sparkles', 'bank'];
export const GOAL_COLORS = ['mint', 'gold', 'lilac', 'blue', 'rose'];
export const FREQUENCIES = { daily: 'Harian', weekly: 'Mingguan', monthly: 'Bulanan', yearly: 'Tahunan' };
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
  const record = { id: raw.id, type: raw.type, amount: raw.amount, date: raw.date, source, category, wallet, ...(raw.type === 'transfer' ? { toWallet, fee } : {}), note: raw.note.trim(), createdAt: raw.createdAt };
  if (raw.goalId !== undefined) {
    if (categoryOf(category)?.group !== 'savings' || typeof raw.goalId !== 'string' || !raw.goalId) throw new Error('Target hanya dapat ditautkan ke tabungan atau investasi.');
    record.goalId = raw.goalId;
  }
  return record;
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

function planList(rows, validate) {
  if (!Array.isArray(rows) || rows.length > 500) throw new Error('Format rencana tidak valid atau lebih dari 500 entri.');
  const ids = new Set();
  return rows.map(row => {
    if (typeof row?.id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(row.id) || ids.has(row.id)) throw new Error('ID rencana tidak valid atau ganda.');
    ids.add(row.id);
    if (typeof row.name !== 'string' || !row.name.trim() || row.name.length > 60) throw new Error('Isi nama rencana, maksimal 60 karakter.');
    return { ...validate(row), name: row.name.trim(), id: row.id };
  });
}

function validateGoal({ amount, deadline, icon, color }) {
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > MAX_AMOUNT) throw new Error('Isi target antara Rp1 dan Rp1 triliun.');
  if (deadline !== '' && !validDate(deadline)) throw new Error('Tanggal target tidak valid.');
  if (!GOAL_ICONS.includes(icon) || !GOAL_COLORS.includes(color)) throw new Error('Ikon atau warna target tidak valid.');
  return { amount, deadline, icon, color };
}

function validateSchedule(row) {
  const { frequency, anchor, paused } = row;
  if (typeof frequency !== 'string' || !Object.hasOwn(FREQUENCIES, frequency) || typeof paused !== 'boolean') throw new Error('Pengulangan tidak valid.');
  if (!Number.isInteger(anchor) || anchor < 1 || anchor > 31 || !row.wallet) throw new Error('Detail jadwal tidak lengkap.');
  if (row.goalId !== undefined && typeof row.name === 'string' && row.name.trim().length > 60) throw new Error('Nama jadwal maksimal 60 karakter.');
  const record = validateTransaction(row);
  if (['monthly','yearly'].includes(frequency)) {
    const [year, month, day] = row.date.split('-').map(Number);
    if (day !== Math.min(anchor, new Date(year, month, 0).getDate())) throw new Error('Tanggal jadwal tidak sesuai.');
  }
  return { ...record, frequency, anchor, paused };
}

// Use local calendar days, keeping the original day across short months and leap years.
export function nextDueDate({ date, frequency, anchor }) {
  const [year, month, day] = date.split('-').map(Number);
  const next = new Date(year, month - 1, day, 12);
  if (frequency === 'daily' || frequency === 'weekly') next.setDate(day + (frequency === 'daily' ? 1 : 7));
  else {
    const target = month - 1 + (frequency === 'monthly' ? 1 : 12);
    const targetYear = year + Math.floor(target / 12);
    next.setFullYear(targetYear, target % 12, Math.min(anchor, new Date(targetYear, target % 12 + 1, 0).getDate()));
  }
  return !Number.isFinite(next.getTime()) || next.getFullYear() > 9999 ? null : localDate(next);
}

export function advanceSchedule(state, expected, transaction = null, today = localDate()) {
  const rule = state.schedules.find(item => item.id === expected.id);
  if (!rule || rule.paused || rule.date > today || JSON.stringify(rule) !== JSON.stringify(expected)) throw new Error('Jadwal sudah berubah atau belum jatuh tempo. Periksa kembali di Rencana.');
  const date = nextDueDate(rule);
  const schedules = state.schedules.flatMap(item => item.id !== rule.id ? [item] : date ? [{ ...rule, date }] : []);
  if (!transaction) return { ...state, schedules };
  return { ...state, schedules, transactions: [...state.transactions, transaction], lastWallet: transaction.wallet, lastType: transaction.type };
}

export function removeGoal(state, id) {
  const unlink = item => {
    if (item.goalId !== id) return item;
    const { goalId, ...rest } = item;
    return rest;
  };
  return { ...state, goals: state.goals.filter(goal => goal.id !== id), transactions: state.transactions.map(unlink), schedules: state.schedules.map(unlink) };
}

const monthIndex = date => Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1;
export function goalProgress({ goals, transactions }, today = localDate()) {
  const totals = new Map(goals.map(goal => [goal.id, { saved: 0, first: today, count: 0 }]));
  for (const row of transactions) {
    const total = totals.get(row.goalId);
    if (!total || row.date > today) continue;
    total.saved += row.amount;
    total.count++;
    if (row.date < total.first) total.first = row.date;
  }
  return goals.map(goal => {
    const { saved, first, count } = totals.get(goal.id);
    const remaining = Math.max(0, goal.amount - saved);
    const months = goal.deadline && goal.deadline >= today ? monthIndex(goal.deadline) - monthIndex(today) + 1 : 0;
    const monthly = months && remaining ? Math.ceil(remaining / months) : null;
    const elapsed = monthIndex(today) - monthIndex(first) + 1;
    const finish = saved && remaining && elapsed >= 2 ? monthIndex(today) + Math.ceil(remaining * elapsed / saved) : null;
    const estimate = finish && finish < 120000 ? `${Math.floor(finish / 12)}-${String(finish % 12 + 1).padStart(2, '0')}` : null;
    return { ...goal, saved, count, remaining, monthly, estimate, progress: Math.min(100, Math.floor(saved / goal.amount * 100)) };
  });
}

export const HOME_SECTIONS = { actions: 'Aksi cepat', insight: 'Saku Insight', plans: 'Rencana', wallets: 'Dompet saya', budget: 'Sisa anggaran', recent: 'Catatan terakhir' };
export const ACCENTS = { original: 'Saku Original', ocean: 'Ocean', lavender: 'Lavender', sunset: 'Sunset', blossom: 'Blossom', graphite: 'Graphite' };
export const AVATARS = { smile: 'Senyum', wink: 'Kedip', happy: 'Ceria', cool: 'Kacamata' };

export function preferences(input) {
  const p = input && typeof input === 'object' ? input : {};
  const option = (key, choices) => choices.includes(p[key]) ? p[key] : choices[0];
  const keys = Object.keys(HOME_SECTIONS);
  const sections = value => Array.isArray(value) ? [...new Set(value.filter(key => keys.includes(key)))] : [];
  const order = sections(p.order);
  const photo = typeof p.photo === 'string' && p.photo.length <= 160000 && /^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+={0,2}$/.test(p.photo) ? p.photo : '';
  const avatar = option('avatar', [...Object.keys(AVATARS), 'initials', 'photo']);
  return {
    name: typeof p.name === 'string' ? Array.from(p.name.trim().replace(/\s+/g, ' ')).slice(0, 32).join('') : '',
    avatar: avatar === 'photo' && !photo ? 'smile' : avatar, photo: avatar === 'photo' ? photo : '',
    mode: option('mode', ['system', 'light', 'dark']), accent: option('accent', Object.keys(ACCENTS)),
    motion: option('motion', ['system', 'minimal', 'active']), mascot: option('mascot', ['dynamic', 'static', 'off']),
    wallet: walletOf(p.wallet) ? p.wallet : 'last', quick: option('quick', ['expense', 'income', 'last']),
    visibility: option('visibility', ['last', 'hide', 'show']),
    reminders: p.reminders !== false,
    order: [...order, ...keys.filter(key => !order.includes(key))], hidden: sections(p.hidden),
  };
}

export function greeting(name, hour = new Date().getHours()) {
  const time = hour < 4 || hour >= 18 ? 'malam' : hour < 11 ? 'pagi' : hour < 15 ? 'siang' : 'sore';
  return `Selamat ${time}${name ? `, ${name}` : ''} 👋`;
}

export function normalizeState(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('Format data Saku tidak valid.');
  if (raw.schemaVersion !== undefined && ![2, 3].includes(raw.schemaVersion)) throw new Error('Versi data Saku belum didukung. Perbarui aplikasi.');
  if (raw.schemaVersion && (!raw.openingBalances || !Array.isArray(raw.transactions) || raw.transactions.some(record => !record || record.wallet === undefined))) throw new Error('Data dompet pada catatan tidak lengkap.');
  const legacy = Array.isArray(raw.transactions) && raw.transactions.some(record => record && record.wallet === undefined);
  const transactions = validateTransactions(raw.transactions);
  const goals = planList(raw.schemaVersion === 3 ? raw.goals : raw.goals ?? [], validateGoal);
  const schedules = planList(raw.schemaVersion === 3 ? raw.schedules : raw.schedules ?? [], validateSchedule);
  const targetIds = new Set(goals.map(goal => goal.id));
  for (const rows of [transactions, schedules]) {
    if (rows.some(row => row.goalId && !targetIds.has(row.goalId))) throw new Error('Target tabungan tidak ditemukan. Periksa kembali rencana.');
  }
  const openingBalances = validateOpeningBalances(raw.openingBalances);
  const magnitude = transactions.reduce((total, record) => total + record.amount + (record.fee || 0), Object.values(openingBalances).reduce((a, b) => a + b, 0));
  if (!Number.isSafeInteger(magnitude)) throw new Error('Total nominal melebihi batas perhitungan aman.');
  return {
    schemaVersion: 3, transactions, openingBalances, goals, schedules,
    walletReviewNeeded: raw.walletReviewNeeded === true || legacy,
    lastWallet: walletOf(raw.lastWallet) ? raw.lastWallet : 'cash',
    lastType: ['income', 'expense', 'transfer'].includes(raw.lastType) ? raw.lastType : 'expense',
    preferences: preferences(raw.preferences),
    backup: backupStatus(raw.backup),
    lastBackup: typeof raw.lastBackup === 'string' && Number.isFinite(Date.parse(raw.lastBackup)) ? raw.lastBackup : null,
  };
}

function backupStatus(raw = {}) {
  const count = key => Number.isSafeInteger(raw?.[key]) && raw[key] > 0 ? raw[key] : 0;
  const stamp = key => typeof raw?.[key] === 'string' && Number.isFinite(Date.parse(raw[key])) ? raw[key] : null;
  return {
    revision: count('revision'), changes: count('changes'), added: count('added'),
    since: stamp('since'), confirmed: stamp('confirmed'), restored: stamp('restored'), pending: stamp('pending'),
    snoozed: validDate(raw?.snoozed) ? raw.snoozed : '',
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

function expenseCategories(records) {
  const categories = new Map();
  for (const row of records) {
    const fee = row.type === 'transfer';
    if (row.type !== 'expense' && !(fee && row.fee)) continue;
    const name = fee ? 'Biaya admin' : categoryOf(row.category).name;
    categories.set(name, (categories.get(name) || 0) + (fee ? row.fee : row.amount));
  }
  return [...categories].map(([name, amount]) => ({ name, amount })).sort((a,b) => b.amount - a.amount);
}

// Use UTC only for arithmetic on calendar dates, independent of local clock changes.
const dayMs = 86_400_000;
const dayNumber = date => Date.parse(`${date}T00:00:00Z`) / dayMs;
const dayString = number => new Date(number * dayMs).toISOString().slice(0, 10);

export function reportRange(preset, today = localDate()) {
  const [year, month] = today.split('-').map(Number);
  if (preset === '30d') return { start: dayString(dayNumber(today) - 29), end: today };
  if (preset === 'year') return { start: `${year}-01-01`, end: today };
  if (!['3', '6', '12'].includes(preset)) throw new Error('Pilih periode laporan.');
  const start = new Date(Date.UTC(year, month - Number(preset), 1)).toISOString().slice(0, 10);
  return { start, end: today };
}

function trendPeriods(start, end, days) {
  const [year, month] = start.split('-').map(Number);
  const months = (Number(end.slice(0, 4)) - year) * 12 + Number(end.slice(5, 7)) - month + 1;
  const step = days <= 7 ? 1 : days <= 42 ? 7 : 0;
  const stride = Math.ceil(months / 12);
  const periods = [];
  const last = dayNumber(end);
  for (let from = dayNumber(start); from <= last;) {
    const next = step ? from + step : Date.UTC(year, month - 1 + (periods.length + 1) * stride, 1) / dayMs;
    periods.push({ start: dayString(from), end: dayString(Math.min(last, next - 1)), income: 0, expense: 0, saved: 0, count: 0 });
    from = next;
  }
  return periods;
}

export function advancedReport(records, { start, end, wallet = 'all' }) {
  if (!validDate(start) || !validDate(end) || start > end) throw new Error('Pilih tanggal awal dan akhir yang berurutan.');
  if (wallet !== 'all' && !walletOf(wallet)) throw new Error('Pilih dompet yang valid.');
  const days = dayNumber(end) - dayNumber(start) + 1;
  const previousStart = dayNumber(start) - days;
  const before = previousStart >= dayNumber('1900-01-01') ? dayString(previousStart) : null;
  // Transfers contribute only the fee paid by the originating wallet.
  const current = [], previous = [];
  for (const row of records) {
    if (row.date > end || (wallet !== 'all' && (row.wallet || 'cash') !== wallet)) continue;
    if (row.type === 'transfer' && !row.fee) continue;
    if (row.date >= start) current.push(row);
    else if (before && row.date >= before) previous.push(row);
  }
  const { income, expense, saved } = summarize(current);
  const periods = trendPeriods(start, end, days);
  const sorted = sortTransactions(current);
  let index = periods.length - 1;
  for (const row of sorted) {
    while (row.date < periods[index].start) index--;
    const period = periods[index];
    period.count++;
    if (row.type === 'income') period.income += row.amount;
    else if (row.type === 'transfer') period.expense += row.fee;
    else {
      period.expense += row.amount;
      if (categoryOf(row.category).group === 'savings') period.saved += row.amount;
    }
  }
  return {
    start, end, days, wallet, income, expense, net: income - expense, saved,
    savingsRate: income ? saved / income * 100 : null,
    dailySpending: Math.round((expense - saved) / days),
    previous: before ? { start: before, end: dayString(dayNumber(start) - 1), count: previous.length, ...summarize(previous) } : null,
    categories: expenseCategories(current), periods, records: sorted,
  };
}

export function reportCSV({ periods, wallet }) {
  const name = walletOf(wallet)?.name || 'Semua dompet';
  const rows = periods.map(({ start, end, income, expense, saved, count }) =>
    [start, end, name, count, income, expense, income - expense, expense - saved, saved].join(','));
  return ['Mulai,Sampai,Dompet,Catatan,Pemasukan,Pengeluaran,Selisih,Belanja,Tabungan dan investasi', ...rows].join('\r\n');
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
  const comparison = key => ({
    previous: before[key], difference: totals[key] - before[key],
    percent: before[key] ? (totals[key] - before[key]) / before[key] * 100 : null,
  });
  return {
    month, previousMonth, income: totals.income, expense: totals.expense,
    period: { day, current: range(current, totals), previous: range(previous, before) },
    categories: expenseCategories(current),
    net: totals.income - totals.expense,
    groups: totals.groups.map(({ id, name, icon, used }) => ({ id, name, icon, used, percent: totals.expense ? used / totals.expense * 100 : 0 })),
    records: sortTransactions(current), previousCount: previous.length,
    comparison: { income: comparison('income'), expense: comparison('expense') },
  };
}

export function readBackup(text) {
  let backup;
  try { backup = JSON.parse(text); } catch { throw new Error('File bukan JSON yang valid. Pilih file backup Saku.'); }
  if (!backup || backup.app !== 'saku' || ![1, 2, 3].includes(backup.version)) throw new Error('File bukan backup Saku versi yang didukung.');
  const metadata = { version: backup.version, exportedAt: typeof backup.exportedAt === 'string' && Number.isFinite(Date.parse(backup.exportedAt)) ? backup.exportedAt : null };
  if (backup.version === 1) {
    if (!Array.isArray(backup.transactions) || backup.transactions.some(record => !record || !['income', 'expense'].includes(record.type))) throw new Error('Format transaksi backup lama tidak valid.');
    return { ...metadata, state: normalizeState({ transactions: backup.transactions.map(({ wallet, ...record }) => record) }), hasProfile: false };
  }
  const hasProfile = backup.version === 3 && !!backup.preferences && typeof backup.preferences === 'object' && !Array.isArray(backup.preferences);
  return { ...metadata, state: normalizeState({ ...backup, backup: undefined, schemaVersion: backup.version, lastBackup: null }), hasProfile };
}

export function parseBackup(text) {
  return readBackup(text).state;
}
