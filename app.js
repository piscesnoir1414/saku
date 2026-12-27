import { APP_VERSION, WALLET_GROUPS, PROVIDERS, providerOf, walletOf, GROUPS, CATEGORIES, categoryOf, rupiah as formatRupiah, localDate, summarize, monthlyReport, spendingInsights, sortTransactions, validateTransaction, normalizeState, validateOpeningBalances, addWallet, accountBalance, adjustWalletBalance, archiveWallet, restoreWallet, migrateLegacyBank, skipLegacyBankMigration } from './domain.js';
import { recentMatch, checkPreview, checkTransaction, undoDeletion } from './data.js';
import { setupData } from './data-view.js';
import { FREQUENCIES, GOAL_COLORS, GOAL_ICONS, advanceSchedule, goalProgress, removeGoal, nextDueDate } from './domain.js';
import { openDatabase, loadState, updateState } from './storage.js';
import { advancedReport, reportRange, reportCSV, filterWalletRecords, walletFilterMatches } from './domain.js';
import { renderPersonalization, setupPersonalization, setExpression } from './personalization.js';
import { greeting, editWallet, moveWallet, negativeBalances, parseRupiahInput } from './domain.js';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const paths = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon: '<path d="M20 14a9 9 0 0 1-10-11A9.2 9.2 0 1 0 20 14Z"/>',
  settings: '<path d="m10 2 4 0 .6 2.6 2.1 1.2 2.6-.7 2 3.5-1.9 2v2.8l1.9 2-2 3.5-2.6-.7-2.1 1.2L14 22h-4l-.6-2.6-2.1-1.2-2.6.7-2-3.5 1.9-2v-2.8l-1.9-2 2-3.5 2.6.7 2.1-1.2Z"/><circle cx="12" cy="12" r="3.5"/>',
  palette: '<path d="M13 2a10 10 0 1 0 0 20q3 0 1-4t4-4c7 0 4-12-5-12Z"/><path stroke-width="3" d="M7 10h.01M11 6.8h.01M16 8h.01"/>',
  chart: '<path d="M3 3v18h18M8 16v-5m5 5V5m5 11V9"/>',
  target: '<circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="m11 13 9-9m-3 3V3l3-2v3h3l-2 3Z"/>',
  repeat: '<path d="m15 2 4 4-4 4M19 6H7a4 4 0 0 0-4 4v2m6 10-4-4 4-4m-4 4h12a4 4 0 0 0 4-4v-2"/>',
  eye: '<path d="M2 12Q12-4 22 12 12 28 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  hidden: '<path d="m3 3 18 18M10 5Q17 4 22 12l-3 4m-3 2Q8 22 2 12l4-5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18M8 15h2m4 0h2m-8 3h2"/>',
  'chevron-left': '<path d="m15 6-6 6 6 6"/>',
  'chevron-right': '<path d="m9 6 6 6-6 6"/>',
  dashboard: '<path d="M3 10 10.5 3a2.3 2.3 0 0 1 3 0L21 10v9a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2Z"/>',
  history: '<path d="M3 11a9 9 0 1 1 2.6 7M3 4v7h7M12 7v5l3 2"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  'arrow-up-right': '<path d="m6 18 12-12M6 6h12v12"/>',
  'arrow-down-left': '<path d="M18 6 6 18M6 6v12h12"/>',
  wallet: '<path d="M20 8V5a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h15V8H5a2 2 0 0 1-2-2m17 6h-5v4h5"/>',
  bank: '<path d="m3 8 9-5 9 5ZM3 21h18M5 11v7m7-7v7m7-7v7"/>',
  transfer: '<path d="M4 7h16m-4-4 4 4-4 4M20 17H4m4-4-4 4 4 4"/>',
  home: '<path d="m3 10 9-7 9 7v10H3Zm6 10v-7h6v7"/>',
  sparkles: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5ZM20 2v4m-2-2h4"/>',
  plant: '<path d="M12 21v-9m0 4C4 17 3 10 3 10c7-1 9 6 9 6Zm0-4C11 4 20 3 20 3c1 8-8 9-8 9Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6"/>',
  upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 15v6h16v-6"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 5h4m-3 14h2"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  edit: '<path d="m15 4 5 5M4 20l5-1L21 7l-5-5L4 14Z"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.wallet}</svg>`;
const escapeHTML = (text) => String(text).replace(/[&<>"']/g, value => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[value]);
$$('[data-icon]').forEach(element => { element.innerHTML = icon(element.dataset.icon); });

$$('[data-app-version]').forEach(element => { element.textContent = `v${APP_VERSION}`; });
let state = normalizeState({ transactions: [] });
let ready = false, formType = 'expense', editingId = null, toastTimer;
let reportMonth = localDate().slice(0, 7), reportLimit = 50, followCurrentMonth = true;
let insightWallet = 'all';
const privacyKey = 'saku-hide-amounts';
let masked = false;
try { masked = localStorage.getItem(privacyKey) === 'true'; } catch { /* Session only. */ }
const rupiah = value => masked ? '••••••' : formatRupiah(value);
const accountOf = id => walletOf(id, state.wallets);
function updateEyes() {
  for (const button of $$('.eye')) {
    button.innerHTML = icon(masked ? 'hidden' : 'eye');
    button.title = masked ? 'Tampilkan nominal' : 'Sembunyikan nominal';
    button.setAttribute('aria-label', button.title);
    button.onclick = () => {
      masked = !masked;
      try { localStorage.setItem(privacyKey, String(masked)); } catch { /* Session only. */ }
      updateEyes();
      render();
    };
  }
}
updateEyes();
setupPersonalization({ commit, toast, getWallets: () => state.wallets });
function applyVisibility() {
  if (state.preferences.visibility !== 'last') masked = state.preferences.visibility === 'hide';
  else try { masked = localStorage.getItem(privacyKey) === 'true'; } catch { /* Session only. */ }
  updateEyes();
}
window.addEventListener('storage', event => {
  if (event.key !== privacyKey) return;
  masked = event.newValue === 'true';
  updateEyes();
  render();
});
$('#report-month').innerHTML = Array.from({ length: 12 }, (_, index) => {
  const value = String(index + 1).padStart(2, '0');
  const label = new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(new Date(2026, index, 1));
  return `<option value="${value}">${label}</option>`;
}).join('');
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('saku-updates') : null;
const dateLabel = (value, options = { day: 'numeric', month: 'short', year: 'numeric' }) => new Intl.DateTimeFormat('id-ID', options).format(new Date(`${value}T12:00:00`));

function walletFilterChoices(select, includeGroups = true) {
  if (!select) return;
  const value = select.value || 'all';
  const groups = includeGroups ? WALLET_GROUPS.map(group => `<option value="group:${group.id}">${group.id === 'cash' ? group.name : `Semua ${group.name}`}</option>`).join('') : '';
  const accounts = state.wallets.filter(wallet => wallet.group !== 'cash');
  select.innerHTML = `<option value="all">Semua dompet</option>${groups}${accounts.map(wallet => `<option value="${escapeHTML(wallet.id)}">${escapeHTML(walletLabel(wallet))}${wallet.archived ? ' · Diarsipkan' : ''}</option>`).join('')}`;
  select.value = [...select.options].some(option => option.value === value) ? value : 'all';
}

function walletLabel(wallet) {
  if (!wallet) return 'Dompet';
  const key = w => w.name.toLowerCase().replace(/\s+/g,' ');
  const matches = state.wallets.filter(item => key(item) === key(wallet));
  if (matches.length < 2) return wallet.name;
  const peers = matches.filter(w => w.provider === wallet.provider);
  let length = 4;
  while (length < 100 && peers.some(w => w.id !== wallet.id && w.id.slice(-length) === wallet.id.slice(-length))) length++;
  return `${wallet.name} · ${providerOf(wallet.provider)?.name || 'Bank lama'}${peers.length > 1 ? ' · #' + wallet.id.slice(-length) : ''}`;
}

function activeWalletChoices(select, selected, includeArchived = false) {
  const wallets = state.wallets.filter(wallet => !wallet.archived || (includeArchived && wallet.id === selected));
  select.innerHTML = wallets.map(wallet => `<option value="${escapeHTML(wallet.id)}">${escapeHTML(walletLabel(wallet))}</option>`).join('');
  if (wallets.some(wallet => wallet.id === selected)) select.value = selected;
  else select.value = wallets[0]?.id || '';
}

function toast(message, undo) {
  clearTimeout(toastTimer);
  const parent = walletDialog.open ? walletDialog : document.body;
  if ($('#toast').parentElement !== parent) parent.append($('#toast'));
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  if (undo) {
    const button = document.createElement('button');
    button.textContent = 'Urungkan';
    button.className = 'button button-secondary';
    button.onclick = async () => {
      button.disabled = true;
      try { await commit(undo); toast('Catatan dikembalikan.'); }
      catch (error) { toast(error.message); }
    };
    $('#toast').append(' ', button);
  }
  toastTimer = setTimeout(() => { $('#toast').hidden = true; $('#toast').replaceChildren(); }, undo ? 12000 : 5500);
}

async function commit(change, options) {
  if (!ready) throw new Error('Penyimpanan belum siap. Muat ulang aplikasi.');
  const operation = async () => {
    state = await updateState(change, options);
    render();
    channel?.postMessage('changed');
  };
  if (navigator.locks) await navigator.locks.request('saku-write', operation);
  else await operation();
}

function transactionRows(records, emptyMessage = 'Belum ada catatan') {
  if (!records.length) return `<div class="empty-state"><span class="empty-icon">${icon('wallet')}</span><h3>${emptyMessage}</h3><p>Isi saldo awal lewat Pengaturan atau catat pemasukan pertamamu.</p><button class="button button-secondary" data-add="income">${icon('plus')} Catat pemasukan</button></div>`;
  return records.map(record => {
    const income = record.type === 'income';
    const transfer = record.type === 'transfer';
    const adjustment = record.type === 'adjustment';
    const category = categoryOf(record.category);
    const group = GROUPS.find(item => item.id === category?.group);
    const walletName = walletLabel(accountOf(record.wallet));
    const wallet = escapeHTML(walletName);
    const locked = !!(accountOf(record.wallet)?.archived || accountOf(record.toWallet)?.archived);
    const goal = record.goalId && state.goals.find(item => item.id === record.goalId);
    const title = adjustment ? 'Penyesuaian saldo' : transfer ? `${walletName} → ${walletLabel(accountOf(record.toWallet))}` : income ? record.source : goal ? `${category.name} · ${goal.name}` : category.name;
    const typeLabel = adjustment ? wallet : transfer ? 'Pindah uang' : `${income ? 'Pemasukan' : escapeHTML(group.name)} · ${wallet}`;
    const displayAmount = adjustment ? record.delta : record.amount;
    return `<article class="transaction-row"><span class="transaction-icon ${adjustment ? 'adjustment' : transfer ? 'transfer' : income ? 'income' : group.id}">${icon(adjustment ? 'wallet' : transfer ? 'transfer' : income ? 'arrow-down-left' : group.icon)}</span><div class="transaction-details"><h3>${escapeHTML(title)}</h3><p>${dateLabel(record.date)} <span>·</span> ${typeLabel}</p>${record.fee ? `<p class="transaction-note">Biaya admin ${rupiah(record.fee)} · ${wallet}</p>` : ''}${record.note ? `<p class="transaction-note">${escapeHTML(record.note)}</p>` : ''}${locked ? '<p class="transaction-note">Pulihkan akun untuk mengubah catatan ini.</p>' : ''}</div><div class="transaction-end"><strong class="${income || (adjustment && displayAmount > 0) ? 'positive' : ''}">${transfer ? '↔ ' : income ? '+' : adjustment ? `${displayAmount > 0 ? '+' : '−'}` : '−'}${rupiah(Math.abs(displayAmount))}</strong><div class="row-actions">${!locked && !adjustment ? `<button class="icon-button" data-edit="${record.id}" aria-label="Edit ${escapeHTML(title)}">${icon('edit')}</button>` : ''}${!locked ? `<button class="icon-button" data-delete="${record.id}" aria-label="Hapus ${escapeHTML(title)}">${icon('trash')}</button>` : ''}</div></div></article>`;
  }).join('');
}

let sortedSource, sortedRows, historyTimer, historyRows = [], historyLimit = 50;
let searchIndex = new WeakMap();
function orderedRows() {
  if (sortedSource !== state.transactions) {
    sortedSource = state.transactions;
    sortedRows = sortTransactions(sortedSource);
    searchIndex = new WeakMap();
  }
  return sortedRows;
}
function searchText(record, category) {
  if (!searchIndex.has(record)) {
    const text = [record.source,record.note,record.goalId && state.goals.find(g => g.id === record.goalId)?.name,
      category?.name,GROUPS.find(group => group.id === category?.group)?.name,accountOf(record.wallet)?.name,
      accountOf(record.toWallet)?.name,record.type === 'transfer' ? 'Pindah uang biaya admin' : record.type === 'adjustment' ? 'Penyesuaian saldo' : ''];
    searchIndex.set(record,text.join(' ').toLowerCase());
  }
  return searchIndex.get(record);
}
function renderHistory() {
  clearTimeout(historyTimer);
  if ($('#view-riwayat').hidden) return;
  const search = $('#search').value.trim().toLocaleLowerCase('id-ID');
  const filter = $('#filter-type').value;
  const month = $('#filter-month').value;
  const wallet = $('#filter-wallet').value;
  const records = orderedRows().filter(record => {
    const category = categoryOf(record.category);
    const adminFee = filter === 'needs' && record.type === 'transfer' && record.fee > 0 && walletFilterMatches(wallet, record, state.wallets);
    return (filter === 'all' || record.type === filter || category?.group === filter || adminFee)
      && (wallet === 'all' || (wallet.startsWith('group:') ? [record.wallet,record.toWallet].some(id=>accountOf(id)?.group===wallet.slice(6)) : record.wallet === wallet || record.toWallet === wallet))
      && (!month || record.date.startsWith(month))
      && (!search || searchText(record, category).includes(search));
  });
  // Keep incoming transfers visible, but charge fees only to the sending account.
  const totals = summarize(filterWalletRecords(records, wallet, state.wallets), undefined, state.wallets);
  $('#history-summary').textContent = `${records.length} catatan · Pemasukan ${rupiah(totals.income)} · Pengeluaran ${rupiah(totals.expense)}. Biaya admin dihitung di akun asal. Pindah uang tidak dihitung sebagai arus baru.`;
  historyRows = records;
  $('#history-more').hidden = records.length <= historyLimit;
  $('#history-list').innerHTML = records.length ? transactionRows(records.slice(0,historyLimit)) : state.transactions.length ? '<div class="empty-state"><h3>Tidak ada transaksi yang cocok</h3><p>Coba kata kunci lain atau reset filter.</p></div>' : transactionRows([]);
}
$('#history-more').onclick = () => {
  const next = historyRows.slice(historyLimit,historyLimit+50);
  if (!next.length) return;
  $('#history-list').insertAdjacentHTML('beforeend',transactionRows(next));
  historyLimit += 50;
  $('#history-more').hidden = historyRows.length <= historyLimit;
};

const monthLabel = month => dateLabel(`${month}-01`, { month: 'long', year: 'numeric' });
const percentage = value => new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(value);

const insightCard = $('.insight-card');
const insightDialog = $('#insight-dialog');
let slides = [], slideIndex = 0;
const statusLabels = {
  safe: 'Aman', watch: 'Perlu diperhatikan', low: 'Hampir habis', spent: 'Habis', over: 'Melebihi anggaran',
  unallocated: 'Belum ada alokasi', saving: 'Progres tabungan', achieved: 'Alokasi tercapai',
};

function budgetInsight({ id, name, allocated, remaining, used, usage, status }) {
  const savings = id === 'savings';
  const share = usage === null ? '' : usage > 0 && usage < .1 ? 'kurang dari 0,1%' : `${percentage(Math.floor(usage * 10 + 1e-10) / 10)}%`;
  const tone = savings ? 'good' : ['over', 'spent'].includes(status) ? 'alert' : ['low', 'watch'].includes(status) ? 'warn' : 'calm';
  let text;
  if (!allocated) text = `${savings ? 'Disisihkan' : 'Terpakai'} ${rupiah(used)}. Alokasi mengikuti pemasukan yang tercatat.`;
  else if (savings) text = `Kamu sudah menyisihkan ${rupiah(used)} (${share} dari alokasi ${rupiah(allocated)}).`;
  else if (remaining < 0) text = `Terpakai ${rupiah(used)} dari ${rupiah(allocated)}, lebih ${rupiah(-remaining)}.`;
  else if (!remaining) text = `Seluruh alokasi ${rupiah(allocated)} sudah terpakai.`;
  else text = `Terpakai ${share} dari ${rupiah(allocated)}. Tersisa ${rupiah(remaining)}.`;
  const title = savings && allocated ? (remaining <= 0 ? 'Alokasi tabungan tercapai!' : 'Progres tabungan & investasi') : `${name} · ${statusLabels[status]}`;
  return { title, text, tone };
}

function renderInsights(summary) {
  walletFilterChoices($('#insight-wallet-filter'));
  $('#insight-wallet-filter').value = insightWallet;
  const insightRows = insightWallet === 'all' ? state.transactions : filterWalletRecords(state.transactions, insightWallet, state.wallets);
  const insightSummary = insightWallet === 'all' ? summary : summarize(insightRows, undefined, state.wallets);
  const data = spendingInsights(insightRows, localDate(), insightSummary.groups);
  const { day, current, previous, previousMonth, month, change } = data.period;
  const range = day === 1 ? 'tanggal 1' : `tanggal 1–${day}`;
  const trend = change === null ? 'Belum cukup data pembanding' : !change ? 'Belanja tetap sama'
    : `Belanja ${change > 0 ? 'naik' : 'turun'} ${Math.abs(change) < .05 ? 'kurang dari 0,1' : percentage(Math.abs(change))}%`;
  const forecast = data.forecast === null ? (data.spendingDays < 7
    ? `Estimasi muncul setelah ada belanja di 7 tanggal berbeda bulan ini (${data.spendingDays}/7).` : 'Estimasi di luar batas perhitungan.')
    : `Perkiraan akhir bulan ${rupiah(data.forecast)} jika pola ini berlanjut.`;
  const cards = {
    start: { title: 'Yuk, catat belanja pertamamu bulan ini', text: 'Setelah ada pengeluaran, kamu bisa melihat rata-rata harian dan kategori terbesarmu.' },
    trend: { title: trend, tone: change >= 20 ? 'warn' : change < 0 ? 'good' : 'calm',
      text: change === null ? `Perlu belanja pada ${range} di kedua bulan untuk menghitung perubahan.`
        : `Pada ${range}, kamu membelanjakan ${rupiah(current)} bulan ini dan ${rupiah(previous)} bulan lalu.` },
    category: { title: 'Kategori belanja terbesar', text: data.total
      ? `${data.leaders.length > 1 ? `${data.leaders.length} kategori sama besar, masing-masing` : data.leaders[0] + ' ·'} ${rupiah(data.largest)} (${percentage(data.largest / data.total * 100)}%) bulan ini.`
      : 'Belum ada belanja bulan ini.' },
    daily: { title: 'Rata-rata belanja harian', text: `${rupiah(data.average)} per hari. ${forecast}` },
  };
  for (const group of data.budgets) cards[group.id] = budgetInsight(group);
  const last = slides[slideIndex], first = slides[0];
  slides = data.highlights.map(id => ({ id, ...cards[id] }));
  $('#insight-nav').hidden = slides.length < 2;
  $('#insight-dots').innerHTML = slides.map((_, i) => `<button aria-label="Insight ${i + 1} dari ${slides.length}"></button>`).join('');
  const priorityChanged = first?.id !== slides[0].id || first?.title !== slides[0].title;
  showInsight(priorityChanged ? 0 : Math.max(0, slides.findIndex(s => s.id === last?.id)));

  const row = ({ title, text, tone = 'calm' }) => `<section data-tone="${tone}"><h3>${escapeHTML(title)}</h3><p>${escapeHTML(text)}</p></section>`;
  $('#insight-date').textContent = `HINGGA ${dateLabel(data.today).toUpperCase()}`;
  $('#insight-detail-content').innerHTML = `
    <h3>Belanja · ${monthLabel(month)}</h3>
    <strong data-money-single>${rupiah(data.total)}</strong>
    <p>Kebutuhan, keinginan, dan biaya admin hingga hari ini. Berbeda dari Rekap, belanja di sini tidak mencakup tabungan atau investasi.</p>
    ${row(cards.daily)}
    ${row({ ...cards.category, text: cards.category.text + (data.leaders.length > 1 ? ` ${data.leaders.join(' · ')}.` : '') })}
    ${row({ ...cards.trend, text: `${range[0].toUpperCase() + range.slice(1)} · ${monthLabel(previousMonth)}: ${rupiah(previous)} · ${monthLabel(month)}: ${rupiah(current)}.${change === null ? ' ' + cards.trend.text : ''}` })}
    <h3>Anggaran kumulatif · 50/30/20</h3>
    <p>Seluruh catatan, tanpa reset bulanan.</p>
    ${data.budgets.map(group => row(cards[group.id])).join('')}
    <details><summary>Cara Saku menghitung</summary><p>Rata-rata memakai semua hari yang sudah berjalan, termasuk hari tanpa belanja. Estimasi memakai rata-rata sebelum pembulatan × jumlah hari dalam bulan ini. Perbandingan memakai jumlah hari yang sama di kedua bulan.</p><p>Kebutuhan dan keinginan: aman di bawah 70%, perlu diperhatikan mulai 70%, hampir habis mulai 85%, habis pada 100%. Tabungan diukur sebagai pencapaian. Saldo awal dan nominal pindah uang tidak menambah alokasi.</p></details>`;
}

function showInsight(index) {
  slideIndex = (index + slides.length) % slides.length;
  const { title, text, tone = 'calm' } = slides[slideIndex];
  insightCard.dataset.tone = tone;
  $('#insight-title').textContent = title;
  $('#insight-text').textContent = text;
  $('#insight-count').textContent = slides.length > 1 ? `${slideIndex + 1} / ${slides.length}` : '';
  $('#insight-mouth').setAttribute('d', { good: 'M26 43q6 10 12 0', calm: 'M27 44q5 5 10 0', warn: 'M28 45h8', alert: 'M27 47q5-6 10 0' }[state.preferences.mascot === 'static' ? 'calm' : tone]);
  $$('#insight-dots button').forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === slideIndex));
    button.onclick = () => showInsight(i);
  });
}
$('#insight-nav > button:first-child').onclick = () => showInsight(slideIndex - 1);
$('#insight-nav > button:last-child').onclick = () => showInsight(slideIndex + 1);
insightCard.onkeydown = event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showInsight(slideIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  }
};
let swipeStart;
insightCard.addEventListener('touchstart', event => {
  swipeStart = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
insightCard.addEventListener('touchend', event => {
  if (!swipeStart) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - swipeStart.clientX, dy = end.clientY - swipeStart.clientY;
  swipeStart = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) showInsight(slideIndex + (dx < 0 ? 1 : -1));
}, { passive: true });
$('#open-insight').onclick = () => {
  insightDialog.showModal();
  insightDialog.scrollTop = 0;
  scheduleMoneyFit();
};
$('#close-insight').onclick = () => insightDialog.close();
$('#insight-wallet-filter').onchange = event => {
  insightWallet = event.target.value;
  renderInsights(summarize(state.transactions, state.openingBalances, state.wallets));
};

function drawPeriod({ month, previousMonth, period: {day, current, previous} }) {
  const limit = Math.max(current.expense, previous.expense, 1);
  const bar = (key, row) => `<div class="chart-bar"><div><span>${monthLabel(key)}</span><b>${row.count ? rupiah(row.expense) : 'Tanpa catatan'}</b></div><div class="chart-line"><i style="width:${100 * row.expense / limit}%"></i></div></div>`;
  const delta = current.expense - previous.expense;
  const comparison = !previous.count || !current.count ? 'Belum ada catatan di salah satu periode.'
    : !delta ? 'Pengeluaran sama di kedua periode.'
    : `${delta > 0 ? 'Naik' : 'Turun'} ${rupiah(Math.abs(delta))}${previous.expense ? ` (${percentage(Math.abs(delta / previous.expense * 100))}%)` : ''} dari periode sebelumnya.`;
  const range = day ? `Tanggal ${day === 1 ? '1' : `1–${day}`} di kedua bulan` : 'Dua bulan penuh';
  $('#period-chart').innerHTML = `<p class="muted">${range}</p>${bar(previousMonth,previous)}${bar(month,current)}<p class="delta">${comparison}</p>`;
}

let selectedCategory = '';
function drawCategories({ expense, categories }) {
  const chart = $('#category-chart');
  if (!expense) {
    chart.innerHTML = '<div class="chart-empty"><div class="donut" aria-hidden="true"><span>—</span></div><p class="muted">Grafik muncul setelah ada pengeluaran atau biaya admin.</p></div>';
    return;
  }
  const palette = ['#23755e','#e6ad4a','#9c87ce','#86bda9','#df8877','#528bb6'];
  const colors = categories.map((_, i) => palette[i] || `hsl(${(i * 137) % 360} 50% 57%)`);
  let total = 0;
  const stops = categories.map(({amount}, i) => {
    const start = total;
    total += amount;
    return `${colors[i]} ${start / expense * 100}% ${total / expense * 100}%`;
  });
  chart.innerHTML = `<div class="category-layout"><div class="donut" aria-hidden="true"><span></span></div><div class="legend">${categories.map(({name,amount},i) => `<button style="--swatch:${colors[i]}"><span>${escapeHTML(name)}</span><b>${percentage(amount / expense * 100)}%</b></button>`).join('')}</div></div><div class="delta" aria-live="polite"></div>`;
  const donut = chart.querySelector('.donut');
  donut.style.background = `conic-gradient(${stops.join(',')})`;
  const buttons = chart.querySelectorAll('button');
  const choose = category => {
    selectedCategory = category.name;
    buttons.forEach((button,i) => button.setAttribute('aria-pressed', String(categories[i] === category)));
    donut.firstElementChild.textContent = `${percentage(category.amount / expense * 100)}%`;
    chart.querySelector('.delta').textContent = `${category.name} · ${rupiah(category.amount)}`;
  };
  buttons.forEach((button,i) => { button.onclick = () => choose(categories[i]); });
  choose(categories.find(c => c.name === selectedCategory) || categories[0]);
}

const rangeLabel = ({ start, end }) => start === end ? dateLabel(start) : `${dateLabel(start)} – ${dateLabel(end)}`;
let analysis, analysisLimit = 20, categoryFilter = '', selectedPeriod = '';

function drawFlow({ periods, days }) {
  const chart = $('#flow-chart');
  const max = Math.max(1, ...periods.map(p => Math.max(p.income, p.expense)));
  const bar = value => `<i style="height:${100 * value / max}%;min-height:${value ? 2 : 0}px"></i>`;
  chart.innerHTML = periods.map(p => {
    const label = days <= 42 ? dateLabel(p.start, { day: 'numeric', month: 'short' })
      : days > 366 ? dateLabel(p.start, { month: 'short', year: '2-digit' }) : dateLabel(p.start, { month: 'short' });
    return `<button aria-label="${rangeLabel(p)}, pemasukan ${rupiah(p.income)}, pengeluaran ${rupiah(p.expense)}"><span>${bar(p.income)}${bar(p.expense)}</span>${label}</button>`;
  }).join('');
  const buttons = [...chart.querySelectorAll('button')];
  function choose(period, scroll) {
    selectedPeriod = period.start;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(periods[i] === period)));
    const active = buttons[periods.indexOf(period)];
    if (scroll) chart.scrollLeft = active.offsetLeft - (chart.clientWidth - active.offsetWidth) / 2;
    $('#flow-detail').innerHTML = `<b>${rangeLabel(period)}</b><span>${period.count ? `Masuk ${rupiah(period.income)} · Keluar ${rupiah(period.expense)}` : 'Tanpa catatan'}</span>`;
  }
  buttons.forEach((button, i) => { button.onclick = () => choose(periods[i], false); });
  choose(periods.find(p => p.start === selectedPeriod) || periods.slice().reverse().find(p => p.count) || periods.at(-1), true);
}

function drawComparison({ previous, income, expense, saved, savingsRate, dailySpending }) {
  const change = (label, value, key) => {
    const base = previous[key];
    const diff = value - base;
    const percent = base ? ` (${percentage(Math.abs(diff / base * 100))}%)` : '';
    return `<div><span>${label}</span><b>${diff ? `${diff > 0 ? 'Naik' : 'Turun'} ${rupiah(Math.abs(diff))}${percent}` : 'Tetap'}</b></div>`;
  };
  $('#analysis-compare').innerHTML = `${previous?.count
    ? `<p class="muted">Dibanding ${rangeLabel(previous)}</p>${change('Pemasukan', income, 'income')}${change('Pengeluaran', expense, 'expense')}${change('Tabungan & investasi', saved, 'saved')}`
    : `<p class="muted">Belum ada catatan pembanding${previous ? ` pada ${rangeLabel(previous)}` : ''}.</p>`}
    <h2>Kebiasaan keuangan</h2><div><span>Belanja per hari</span><b>${rupiah(dailySpending)}</b></div>
    <div><span>Tabungan & investasi</span><b>${rupiah(saved)}</b></div>
    <p class="muted">${savingsRate === null ? 'Rasio tabungan tersedia setelah ada pemasukan.' : `Tabungan setara ${percentage(savingsRate)}% dari pemasukan.`} Rata-rata belanja memakai semua hari dalam periode ini, di luar tabungan.</p>`;
}

function drawAnalysisList() {
  const rows = categoryFilter ? analysis.records.filter(row => (row.type === 'transfer' ? 'Biaya admin' : categoryOf(row.category)?.name) === categoryFilter) : analysis.records;
  $('#analysis-count').textContent = `${categoryFilter || 'Semua kategori'} · ${rows.length} catatan${categoryFilter === 'Biaya admin' ? ' · Hanya biaya admin yang dihitung.' : ''}`;
  $('#analysis-reset').hidden = !categoryFilter;
  $('#analysis-list').innerHTML = rows.length ? transactionRows(rows.slice(0, analysisLimit)) : '';
  $('#analysis-more').hidden = rows.length <= analysisLimit;
  $$('#analysis-categories button').forEach((button, i) => button.setAttribute('aria-pressed', String(analysis.categories[i].name === categoryFilter)));
}
function filterCategory(name) {
  categoryFilter = categoryFilter === name ? '' : name;
  analysisLimit = 20;
  drawAnalysisList();
  $('#analysis-count').scrollIntoView({ block: 'center' });
}
$('#analysis-reset').onclick = () => filterCategory('');
$('#analysis-more').onclick = () => { analysisLimit += 20; drawAnalysisList(); };

function renderAnalysis() {
  const preset = $('#analysis-range').value;
  const start = $('#analysis-start'), end = $('#analysis-end');
  $$('.custom-date').forEach(field => { field.hidden = preset !== 'custom'; });
  if (preset !== 'custom') {
    const range = reportRange(preset);
    start.value = range.start;
    end.value = range.end;
  }
  try {
    walletFilterChoices($('#analysis-wallet'));
    analysis = advancedReport(state.transactions, { start: start.value, end: end.value, wallet: $('#analysis-wallet').value, wallets: state.wallets });
  } catch (error) {
    analysis = null;
    $('#analysis-error').textContent = error.message;
    $('#analysis-results').hidden = true;
    return;
  }
  $('#analysis-error').textContent = '';
  $('#analysis-results').hidden = false;
  const { records, net, income, expense, categories } = analysis;
  const empty = !records.length;
  $('#analysis-dates').textContent = `${rangeLabel(analysis)} · ${analysis.days} hari`;
  $('#analysis-net').textContent = `${net > 0 ? '+' : ''}${rupiah(net)}`;
  $('#analysis-net').classList.toggle('negative', net < 0);
  $('#analysis-income').textContent = rupiah(income);
  $('#analysis-expense').textContent = rupiah(expense);
  $('#analysis-export').disabled = masked || empty;
  $('#analysis-export-note').hidden = !masked || empty;
  $('#analysis-empty').hidden = !empty;
  for (const id of ['flow-chart', 'flow-detail', 'analysis-breakdown']) $(`#${id}`).hidden = empty;
  $('#flow-hint').hidden = true;
  if (empty) return;
  drawFlow(analysis);
  drawComparison(analysis);
  if (!categories.some(c => c.name === categoryFilter)) categoryFilter = '';
  $('#analysis-categories').innerHTML = expense ? `<p class="muted">Ketuk kategori untuk melihat transaksinya.</p>` + categories.map(({name, amount}) => {
    const share = amount / expense * 100;
    return `<button><span>${escapeHTML(name)}</span><b>${rupiah(amount)} · ${percentage(share)}%</b><span class="chart-line"><i style="width:${share}%"></i></span></button>`;
  }).join('') : '<p class="muted">Belum ada pengeluaran pada periode ini.</p>';
  $$('#analysis-categories button').forEach((button, i) => { button.onclick = () => filterCategory(categories[i].name); });
  drawAnalysisList();
}
$('.analysis-filters').onchange = () => {
  categoryFilter = selectedPeriod = '';
  analysisLimit = 20;
  renderAnalysis();
  scheduleMoneyFit();
};
$('#analysis-export').onclick = () => {
  if (masked || !analysis?.records.length) return;
  const blob = new Blob(['\uFEFF', reportCSV(analysis)], { type: 'text/csv;charset=utf-8' });
  const fileWallet = analysis.wallet.replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-|-$/g, '') || 'semua-dompet';
  downloadFile(blob, `saku-${fileWallet}-${analysis.start}-${analysis.end}.csv`);
};

function renderReport() {
  if (followCurrentMonth) {
    const current = localDate().slice(0, 7);
    if (current !== reportMonth) reportLimit = 50;
    reportMonth = current;
  }
  const [year, month] = reportMonth.split('-');
  $('#report-month').value = month;
  $('#report-year').value = year;
  $('#report-year').removeAttribute('aria-invalid');
  walletFilterChoices($('#report-wallet'));
  const report = monthlyReport(state.transactions, reportMonth, localDate(), { wallet: $('#report-wallet').value, wallets: state.wallets });
  drawPeriod(report);
  drawCategories(report);
  $('#report-heading').textContent = monthLabel(reportMonth);
  $('#report-period-note').textContent = report.period.day ? 'Kartu membandingkan seluruh catatan tiap bulan. Grafik batang membandingkan jumlah hari yang sama.' : 'Dihitung dari seluruh catatan bertanggal pada bulan ini.';
  $('#report-prev').disabled = reportMonth === '1900-01';
  $('#report-next').disabled = reportMonth === '9999-12';
  $('#report-income').textContent = rupiah(report.income);
  $('#report-expense').textContent = rupiah(report.expense);
  $('#report-net').textContent = `${report.net > 0 ? '+' : ''}${rupiah(report.net)}`;
  $('#report-net').classList.toggle('negative', report.net < 0);
  for (const key of ['income', 'expense']) {
    const { difference, percent, previous } = report.comparison[key];
    const before = monthLabel(report.previousMonth);
    const text = !report.previousCount ? `Belum ada catatan ${before} untuk pembanding.`
      : !difference ? `Sama dengan ${before}${previous ? '.' : ` (${rupiah(0)}).`}`
      : percent === null ? `Naik ${rupiah(difference)} dari ${rupiah(0)} pada ${before}; persentase belum tersedia.`
      : `${difference > 0 ? 'Naik' : 'Turun'} ${rupiah(Math.abs(difference))} (${percentage(Math.abs(percent))}%) dibanding ${before}.`;
    $(`#report-${key}-compare`).textContent = text;
  }
  $('#report-groups').innerHTML = report.groups.map(group => `<article class="report-group ${group.id}"><div class="report-group-heading"><span class="budget-icon">${icon(group.icon)}</span><h3>${group.name}</h3><span>${percentage(group.percent)}%</span></div><strong data-money>${rupiah(group.used)}</strong><div class="progress-track" role="progressbar" aria-label="${group.name}, bagian pengeluaran" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${group.percent.toFixed(1)}"><span style="width:${group.percent}%"></span></div></article>`).join('');
  const largest = report.groups.filter(group => group.used && group.used === Math.max(...report.groups.map(item => item.used)));
  $('#report-largest').textContent = largest.length ? `Pengeluaran terbesar: ${largest.map(group => group.name).join(' dan ')} · ${rupiah(largest[0].used)}${largest.length > 1 ? ' masing-masing' : ''}.` : 'Belum ada pengeluaran pada bulan ini.';
  $('#report-count').textContent = `${report.records.length} catatan · termasuk pindah uang; nominal pindah uang tidak masuk total bulanan.`;
  $('#report-list').innerHTML = report.records.length ? transactionRows(report.records.slice(0, reportLimit)) : '<div class="empty-state"><span class="empty-icon">' + icon('calendar') + '</span><h3>Belum ada catatan bulan ini</h3><p>Pilih bulan lain atau catat transaksi dengan tanggal pada bulan ini.</p></div>';
  $('#report-more').hidden = report.records.length <= reportLimit;
}

function selectReportMonth(month, follow = false) {
  try { monthlyReport([], month, localDate(), { wallet: $('#report-wallet').value, wallets: state.wallets }); }
  catch (error) { $('#report-error').textContent = error.message; return; }
  $('#report-error').textContent = '';
  reportMonth = month;
  selectedCategory = '';
  followCurrentMonth = follow;
  reportLimit = 50;
  renderReport();
  scheduleMoneyFit();
}
function selectReportPeriod() {
  const year = $('#report-year');
  if (!/^\d{4}$/.test(year.value) || !year.checkValidity()) {
    $('#report-error').textContent = 'Isi tahun antara 1900 dan 9999.';
    year.setAttribute('aria-invalid', 'true');
    return;
  }
  year.removeAttribute('aria-invalid');
  selectReportMonth(`${year.value}-${$('#report-month').value}`);
}
$('#report-month').addEventListener('change', selectReportPeriod);
$('#report-year').addEventListener('change', selectReportPeriod);
$('#report-wallet').addEventListener('change', () => { renderReport(); scheduleMoneyFit(); });
$('#report-year').addEventListener('keydown', event => {
  if (event.key === 'Enter') { event.preventDefault(); selectReportPeriod(); }
});
$('#report-current').onclick = () => selectReportMonth(localDate().slice(0, 7), true);
for (const [id, step] of [['report-prev', -1], ['report-next', 1]]) {
  $(`#${id}`).onclick = () => {
    const [year, month] = reportMonth.split('-').map(Number);
    const date = new Date(year, month - 1 + step, 1, 12);
    selectReportMonth(localDate(date).slice(0, 7));
  };
}
$('#report-more').onclick = () => { reportLimit += 50; renderReport(); scheduleMoneyFit(); };

// Build a small displacement map at layout time. Only the rim bends the backdrop;
// text stays on its original pixel grid. Engines without SVG backdrop filters use blur.
const svgNS='http://www.w3.org/2000/svg';
function refract(hero,id){
 if(hero.clientWidth>700 || matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more)').matches || !hero.clientWidth || !CSS.supports('backdrop-filter','url(#glass) blur(3px)') || !/Chrome\//.test(navigator.userAgent)){
   hero.style.removeProperty('--bend');
   return;
 }
 const w=hero.clientWidth,h=hero.clientHeight;
 let filter=document.getElementById(id);
 if(!filter){
  filter=document.createElementNS(svgNS,'filter');filter.id=id;
  filter.setAttribute('color-interpolation-filters','sRGB');
  filter.innerHTML='<feImage x="0" y="0" preserveAspectRatio="none" result="rim"/><feDisplacementMap in="SourceGraphic" in2="rim" xChannelSelector="R" yChannelSelector="G" scale="34"/>';
  document.querySelector('.wallet-art defs').append(filter);
 }
 const image=filter.firstElementChild;
 if(+image.getAttribute('width')!==w || +image.getAttribute('height')!==h){
  const map=document.createElement('canvas');map.width=w;map.height=h;
  const ctx=map.getContext('2d'),pixels=ctx.createImageData(w,h);
  const radius=35;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
   const dx=x-Math.max(radius,Math.min(w-radius,x)),dy=y-Math.max(radius,Math.min(h-radius,y));
   const dist=Math.hypot(dx,dy),depth=Math.max(0,radius-dist);
   const bend=dist && depth<16 ? 108*(1-depth/16)**2/dist : 0;
   pixels.data[i]=128-dx*bend;pixels.data[i+1]=128-dy*bend;pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  image.setAttribute('width',w);image.setAttribute('height',h);image.setAttribute('href',map.toDataURL());
 }
 hero.style.setProperty('--bend',`blur(3px) url(#${id})`);
}
const balanceCard = $('.balance-card');
if (window.ResizeObserver) new ResizeObserver(() => refract(balanceCard,'balance-rim')).observe(balanceCard);

// Measure the actual text in the available space, with one size for each set.
let moneyFrame;
function scheduleMoneyFit() {
  cancelAnimationFrame(moneyFrame);
  moneyFrame = requestAnimationFrame(fitMoney);
}
function fitMoney() {
  const chart = $('#flow-chart');
  $('#flow-hint').hidden = chart.scrollWidth <= chart.clientWidth;
  const fit = (elements, minimum) => {
    elements.forEach(element => { element.style.fontSize = ''; });
    const bases = elements.map(element => parseFloat(getComputedStyle(element).fontSize));
    let size = Math.min(...bases);
    const apply = () => elements.forEach(element => { element.style.fontSize = `${size}px`; });
    apply();
    while (size > minimum && elements.some(element => element.scrollWidth > element.clientWidth)) { size -= .5; apply(); }
    return elements.every(element => element.scrollWidth <= element.clientWidth);
  };
  $$('[data-money-group]').filter(group => group.getClientRects().length).forEach(group => {
    group.classList.remove('money-expanded');
    const elements = [...group.querySelectorAll('[data-money]')];
    if (!elements.length) return;
    const minimum = Number(group.dataset.moneyMin || 17);
    if (!fit(elements, minimum)) { group.classList.add('money-expanded'); fit(elements, 14); }
  });
  $$('[data-money-single]').filter(element => element.getClientRects().length).forEach(element => fit([element], 14));
}
window.addEventListener('resize', scheduleMoneyFit);
document.fonts?.ready.then(scheduleMoneyFit);

let celebration, celebrationTimer;
function celebrate(mood) {
  celebration = mood;
  setExpression(summarize(state.transactions), true, mood);
  clearTimeout(celebrationTimer);
  celebrationTimer = setTimeout(() => {
    celebration = null;
    setExpression(summarize(state.transactions), state.transactions.length);
  }, 12000);
}

function walletLogo(wallet) {
  const logo = PROVIDERS.find(provider => provider.logo && provider.logo === wallet.logo)?.logo;
  return logo ? `<img src="./icons/${logo}.png" alt="" width="44" height="44" loading="lazy">` : icon(wallet.icon);
}

function renderWalletCards(summary) {
  $('#wallet-grid').innerHTML = summary.walletGroups.map(group => {
    const active = group.accounts.filter(account => !account.archived);
    const count = group.id === 'cash' ? 'Tunai' : `${active.length} akun aktif`;
    return `<button class="wallet-card wallet-group-card ${group.id}" data-wallet-group="${group.id}" aria-label="Buka ${group.name}, ${count}, saldo ${rupiah(group.balance)}">
      <svg class="mini-wallet" aria-hidden="true" viewBox="0 0 44 38"><use href="#mini-${group.id}"/></svg>
      <span class="wallet-open">${icon('chevron-right')}</span><h3>${group.name}</h3>
      <strong data-money class="${group.balance < 0 ? 'negative' : ''}">${rupiah(group.balance)}</strong></button>`;
  }).join('');
}

const walletDialog = $('#wallet-dialog');
walletDialog.addEventListener('close', () => {
  if (!walletDialog.open && walletDialog.contains($('#toast'))) document.body.append($('#toast'));
});
function showWalletDialog(title, markup) {
  delete walletDialog.dataset.dirty;
  $('#wallet-dialog-title').textContent = title;
  $('#wallet-dialog-content').innerHTML = markup;
  if (!walletDialog.open) walletDialog.showModal();
  walletDialog.scrollTop = 0;
}

function canMigrateBank() {
  return ['pending', 'skipped'].includes(state.walletMigration.status) && !accountOf('bank')?.archived;
}

function openWalletArchive() {
  const archived = state.wallets.filter(wallet => wallet.archived);
  if (!archived.length) return walletDialog.close();
  showWalletDialog('Akun diarsipkan', `<div class="account-list" id="wallet-archive">${archived.map(wallet => `
    <article class="account-row">
      <span class="account-logo">${walletLogo(wallet)}</span>
      <span class="account-meta"><b>${escapeHTML(walletLabel(wallet))}</b><small>${providerOf(wallet.provider)?.name || 'Bank lama'}</small></span>
      <button class="text-button" data-restore-wallet="${wallet.id}">Pulihkan</button>
    </article>`).join('')}</div>`);
}

function walletGroupMarkup(groupID) {
  const group = WALLET_GROUPS.find(item => item.id === groupID);
  const accounts = summarize(state.transactions,state.openingBalances,state.wallets).wallets.filter(wallet => wallet.group === groupID && !wallet.archived);
  return `${groupID !== 'cash' ? `<div class="wallet-dialog-actions"><button class="button button-primary" data-add-wallet="${groupID}">${icon('plus')} Tambah akun ${group.name}</button></div>` : ''}
    <div class="account-list">${accounts.map((wallet,index) => {
      const {balance} = wallet;
      return `<article class="account-row">
        <span class="account-logo">${walletLogo(wallet)}</span>
        <span class="account-meta"><b>${escapeHTML(walletLabel(wallet))}</b><small>${providerOf(wallet.provider)?.name || 'Bank'}${wallet.id === 'bank' && canMigrateBank() ? ' · saldo lama' : ''}</small></span>
        <strong class="${balance < 0 ? 'negative' : ''}">${rupiah(balance)}</strong>
        <div class="account-actions"><button class="text-button" data-wallet-detail="${wallet.id}">Detail</button><button class="text-button" data-adjust-wallet="${wallet.id}">Sesuaikan saldo</button>${wallet.group !== 'cash' ? `<button class="text-button" data-archive-wallet="${wallet.id}" ${balance !== 0 ? 'disabled title="Saldo harus Rp0"' : ''}>Arsipkan</button>` : ''}</div>
        ${accounts.length > 1 ? `<div class="account-actions"><button class="text-button" data-move="${wallet.id}" data-step="-1" ${index ? '' : 'disabled'}>↑ Naik</button><button class="text-button" data-move="${wallet.id}" data-step="1" ${index === accounts.length-1 ? 'disabled' : ''}>↓ Turun</button></div>` : ''}
      </article>`;
    }).join('') || '<p class="muted">Belum ada akun aktif.</p>'}</div>
    ${groupID === 'bank' && canMigrateBank() ? `<div class="wallet-dialog-actions"><button class="text-button" data-migrate-bank>Petakan saldo Bank lama</button></div>` : ''}`;
}

function openAccount(id) {
  const wallet = accountOf(id);
  if (!wallet || wallet.archived) return walletDialog.close();
  const month = localDate().slice(0,7);
  const current = summarize(state.transactions.filter(t=>t.wallet===id && t.date.startsWith(month)),undefined,state.wallets);
  const editable = wallet.group !== 'cash';
  const options = PROVIDERS.filter(p => p.group === wallet.group);
  if (wallet.provider === 'bank') options.unshift({id:'bank',name:'Bank lama'});
  showWalletDialog('Detail akun', `<button class="text-button" data-wallet-group="${wallet.group}">‹ Daftar akun</button>
    <div class="data-box"><b>${escapeHTML(walletLabel(wallet))}</b><p>Saldo saat ini: ${rupiah(accountBalance(state,id))}</p>
    <p>${monthLabel(month)} · Pemasukan ${rupiah(current.income)} · Pengeluaran ${rupiah(current.expense)}</p></div>
    <div class="wallet-dialog-actions"><button class="button button-secondary" data-wallet-history="${id}">Riwayat akun</button><button class="button button-secondary" data-adjust-wallet="${id}">Sesuaikan saldo</button></div>
    ${editable ? `<form id="edit-account"><label class="field">Nama akun<input name="name" maxlength="60" required value="${escapeHTML(wallet.name)}"></label>
    <label class="field">Penyedia<select name="provider" ${id==='bank' && canMigrateBank()?'disabled':''}>${options.map(p=>`<option value="${p.id}" ${p.id===wallet.provider?'selected':''}>${p.name}</option>`).join('')}</select></label>
    ${id==='bank' && canMigrateBank()?'<p class="form-hint">Petakan saldo Bank lama sebelum mengganti penyedia.</p>':''}
    <p role="alert" class="form-error"></p><button class="button button-primary full-width">Simpan perubahan</button></form>` : ''}`);
  if (!editable) return;
  const form = $('#edit-account');
  form.onsubmit = async event => {
    event.preventDefault();
    const save = form.querySelector('button');
    if (save.disabled) return;
    save.disabled = true;
    const changes = {name:form.elements.name.value,provider:form.elements.provider.value};
    try { await commit(latest=>editWallet(latest,wallet,changes)); openWalletGroup(wallet.group); }
    catch (error) { form.querySelector('.form-error').textContent = error.message; save.disabled = false; }
  };
}

function openWalletGroup(groupID) {
  const group = WALLET_GROUPS.find(item => item.id === groupID);
  if (!group) return;
  showWalletDialog(group.name, walletGroupMarkup(groupID));
  walletDialog.dataset.group = groupID;
}

function openWalletManager() {
  showWalletDialog('Kelola akun dompet', `<div class="wallet-manager-groups">${WALLET_GROUPS.map(group => {
    const total = summarize(state.transactions,state.openingBalances,state.wallets).walletGroups.find(item=>item.id===group.id);
    return `<button class="wallet-manager-group" data-wallet-group="${group.id}"><span class="wallet-icon">${icon(group.icon)}</span><span><b>${group.name}</b><small>${state.wallets.filter(wallet=>wallet.group===group.id&&!wallet.archived).length} akun aktif</small></span><strong>${rupiah(total.balance)}</strong><span>›</span></button>`;
  }).join('')}</div><div class="wallet-dialog-actions"><button class="button button-secondary" id="opening-button">Atur saldo awal</button>${canMigrateBank() ? `<button class="text-button" data-migrate-bank>Petakan saldo Bank lama</button>` : ''}</div><p class="muted">Pindah uang antar akun tidak dihitung sebagai pemasukan baru.</p>`);
  walletDialog.dataset.group = '';
}

function openAddWallet(groupID) {
  const group = WALLET_GROUPS.find(item => item.id === groupID);
  const providers = PROVIDERS.filter(provider => provider.group === groupID && provider.id !== 'cash');
  showWalletDialog(`Tambah akun ${group.name}`, `<form id="add-wallet-form">
    <label class="field">Penyedia<select name="provider">${providers.map(provider=>`<option value="${provider.id}">${provider.name}</option>`).join('')}</select></label>
    <label class="field">Nama akun<input name="name" maxlength="60" placeholder="Contoh: ${groupID === 'bank' ? 'BCA Gaji' : 'GoPay Harian'}"></label>
    <label class="field">Saldo awal<input name="openingBalance" inputmode="numeric" autocomplete="off" placeholder="0" value="0"></label>
    <p class="form-hint">Boleh isi saldo sebenarnya saat mulai memakai akun. Saldo awal tidak menambah pemasukan atau anggaran.</p><p id="wallet-form-error" class="form-error" role="alert"></p>
    <button class="button button-primary full-width" type="submit">Simpan akun</button></form>`);
  const form = $('#add-wallet-form');
  form.elements.provider.onchange = () => { const provider=providerOf(form.elements.provider.value); form.elements.name.placeholder=provider?.custom?'Tulis nama penyedia':provider?.name || 'Nama akun'; };
  setupAmountInput(form.elements.openingBalance);
  form.onsubmit = async event => {
    event.preventDefault();
    const save = form.querySelector('[type=submit]');
    if (save.disabled) return;
    save.disabled = true;
    const provider = form.elements.provider.value;
    const name = form.elements.name.value.trim();
    try {
      const value = parseRupiahInput(form.elements.openingBalance.value);
      await commit(latest => addWallet(latest,{ id:crypto.randomUUID(), group:groupID, provider, name, openingBalance:value }));
      toast('Akun dompet ditambahkan.');
      openWalletGroup(groupID);
    } catch(error) { form.querySelector('#wallet-form-error').textContent=error.message; save.disabled = false; }
  };
}

function openWalletAdjustment(id) {
  const wallet = accountOf(id), balance = accountBalance(state,id);
  const options = {allowNegative:true,required:true};
  showWalletDialog('Sesuaikan saldo', `<form id="adjust-wallet-form"><p class="muted">${escapeHTML(walletLabel(wallet))} · saldo tercatat ${rupiah(balance)}. Isi saldo sebenarnya; selisih akan masuk Riwayat sebagai Penyesuaian saldo tanpa memengaruhi pemasukan, pengeluaran, atau anggaran.</p>
    <label class="field">Saldo sebenarnya<input name="actual" inputmode="numeric" autocomplete="off" value="${balance.toLocaleString('id-ID')}" required></label><p id="adjustment-preview" class="form-hint"></p><p id="wallet-form-error" class="form-error" role="alert"></p><button class="button button-primary full-width" type="submit">Simpan penyesuaian</button></form>`);
  const form = $('#adjust-wallet-form'), input = form.elements.actual;
  input.parentElement.insertAdjacentHTML('afterend','<button type="button" class="text-button" id="toggle-minus">Ubah tanda + / −</button>');
  $('#toggle-minus').onclick = () => {
    input.value = input.value.startsWith('-') ? input.value.slice(1) : '-' + input.value;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.focus();
  };
  const update = () => {
    const preview = $('#adjustment-preview');
    try {
      const delta = parseRupiahInput(input.value, options) - balance;
      preview.textContent = `Penyesuaian: ${delta>0?'+':''}${rupiah(delta)}`;
    } catch { preview.textContent = ''; }
  };
  setupAmountInput(input, true);
  input.addEventListener('input', update); update();
  form.onsubmit = async event => {
    event.preventDefault();
    const save = form.querySelector('[type=submit]');
    if (save.disabled) return;
    save.disabled = true;
    try {
      const actual = parseRupiahInput(input.value, options);
      await commit(latest=>adjustWalletBalance(latest,id,actual,{expectedBalance:balance})); toast('Penyesuaian saldo tersimpan di Riwayat.'); openWalletGroup(wallet.group);
    }
    catch(error) { form.querySelector('#wallet-form-error').textContent=error.message; save.disabled = false; }
  };
}

function migrationRows() {
  return [...$('#migration-allocations').querySelectorAll('.migration-allocation')].map(row=>({
    provider: row.querySelector('[name=provider]').value,
    name: row.querySelector('[name=name]').value.trim(),
    amount: Number(row.querySelector('[name=amount]').value),
  }));
}

function updateMigrationTotal() {
  if (!$('#migration-total')) return;
  const rows=migrationRows(), total=rows.reduce((sum,row)=>sum+row.amount,0), expected=accountBalance(state,'bank');
  $('#migration-total').textContent=`Alokasi ${rupiah(total)} · saldo Bank lama ${rupiah(expected)}`;
  $('#save-wallet-migration').disabled=!rows.length || rows.some(row=>!Number.isSafeInteger(row.amount)) || total!==expected;
}

function openWalletMigration() {
  const balance=accountBalance(state,'bank'), providers=PROVIDERS.filter(provider=>provider.group==='bank');
  const allocation=(provider='bca',name='BCA',amount=balance)=>`<div class="migration-allocation"><label class="field">Bank<select name="provider">${providers.map(item=>`<option value="${item.id}" ${item.id===provider?'selected':''}>${item.name}</option>`).join('')}</select></label><label class="field">Nama rekening<input name="name" maxlength="60" value="${escapeHTML(name)}"></label><label class="field">Alokasi<input name="amount" type="number" step="1" value="${amount}"></label><button type="button" class="text-button" data-remove-allocation aria-label="Hapus rekening">Hapus</button></div>`;
  showWalletDialog('Petakan saldo Bank lama', `<p class="muted">Saldo Bank saat ini ${rupiah(balance)}. Pilih satu rekening atau bagi ke beberapa rekening. Riwayat lama akan tetap berada di akun Bank lama yang diarsipkan; akun baru menerima alokasi. Total alokasi harus sama persis dan tidak dibuat pemasukan atau pengeluaran.</p>
    <div id="migration-allocations">${allocation()}</div><button type="button" class="text-button" id="add-migration-allocation">+ Tambah rekening</button><p id="migration-total" class="data-box"></p><p id="migration-error" class="form-error" role="alert"></p>
    <div class="wallet-dialog-actions"><button type="button" class="button button-primary" id="save-wallet-migration">Simpan migrasi</button><button type="button" class="text-button" id="skip-wallet-migration">Lewati untuk sekarang</button></div>`);
  const container=$('#migration-allocations');
  container.addEventListener('input',updateMigrationTotal);
  container.addEventListener('change',event=>{
    if(event.target.name==='provider'){const p=providerOf(event.target.value);const name=event.target.closest('.migration-allocation').querySelector('[name=name]');name.value=p?.custom?'':p?.name||'';}
    updateMigrationTotal();
  });
  container.onclick=event=>{
    if(!event.target.closest('[data-remove-allocation]')) return;
    event.target.closest('.migration-allocation').remove(); updateMigrationTotal();
  };
  $('#add-migration-allocation').onclick=()=>{container.insertAdjacentHTML('beforeend',allocation('bri','BRI',0));updateMigrationTotal();};
  $('#save-wallet-migration').onclick=async()=>{
    try { await commit(latest=>migrateLegacyBank(latest,migrationRows()));walletDialog.close();toast('Saldo Bank berhasil dipetakan tanpa mengubah total.'); }
    catch(error) { $('#migration-error').textContent=error.message; }
  };
  $('#skip-wallet-migration').onclick=async()=>{
    try { await commit(latest=>skipLegacyBankMigration(latest));walletDialog.close();toast('Saldo Bank lama tetap utuh. Migrasi bisa dilanjutkan dari Pengaturan.'); }
    catch(error) { $('#migration-error').textContent=error.message; }
  };
  updateMigrationTotal();
}

$('#wallet-grid').onclick=event=>{const group=event.target.closest('[data-wallet-group]')?.dataset.walletGroup;if(group)openWalletGroup(group);};
$('#manage-wallets-button').onclick=$('#settings-wallets').onclick=openWalletManager;
$('#settings-archive').onclick = openWalletArchive;
$('#settings-migration').onclick=$('#start-wallet-migration').onclick=()=>openWalletMigration();
$('#wallet-review').querySelector('#start-wallet-migration').onclick=()=>openWalletMigration();
walletDialog.addEventListener('click',async event=>{
  const button=event.target.closest('button'); if(!button)return;
  if(button.id==='opening-button'){walletDialog.close();return openOpeningBalances();}
  if(button.dataset.walletGroup)return openWalletGroup(button.dataset.walletGroup);
  if (button.dataset.walletDetail) return openAccount(button.dataset.walletDetail);
  if (button.dataset.walletHistory) {
    walletDialog.close();
    $('#clear-filters').click();
    $('#filter-wallet').value = button.dataset.walletHistory === 'cash' ? 'group:cash' : button.dataset.walletHistory;
    return changeView('riwayat');
  }
  if (button.dataset.move) {
    button.disabled = true;
    try { await commit(latest => moveWallet(latest,button.dataset.move,Number(button.dataset.step))); }
    catch (error) { toast(error.message); button.disabled = false; }
    return;
  }
  if(button.dataset.addWallet)return openAddWallet(button.dataset.addWallet);
  if(button.dataset.adjustWallet)return openWalletAdjustment(button.dataset.adjustWallet);
  if(button.hasAttribute('data-migrate-bank'))return openWalletMigration();
  if (button.dataset.restoreWallet) {
    try {
      await commit(latest => restoreWallet(latest, button.dataset.restoreWallet));
      toast('Akun dipulihkan.');
    } catch (error) { toast(error.message); }
  }
  if (button.dataset.archiveWallet) {
    const wallet = accountOf(button.dataset.archiveWallet);
    if (!await confirmAction('Arsipkan akun?', `${walletLabel(wallet)} akan hilang dari daftar akun aktif. Riwayat tetap tersimpan. Jadwal terkait akan dijeda dan perlu dilanjutkan secara manual setelah pemulihan lewat Pengaturan → Akun diarsipkan.`, 'Arsipkan')) return;
    try {
      await commit(latest => archiveWallet(latest, wallet.id));
      toast('Akun diarsipkan. Riwayat tetap tersimpan.');
    } catch (error) { toast(error.message); }
  }
});

function render() {
  renderPersonalization(state.preferences, state.wallets);
  $('#today-label').textContent = dateLabel(localDate(), {weekday:'long',day:'numeric',month:'long'});
  const summary = summarize(state.transactions, state.openingBalances, state.wallets);
  setExpression(summary, state.transactions.length, celebration);
  if (!$('#view-ringkasan').hidden || insightDialog.open) renderInsights(summary);
  if (!$('#view-ringkasan').hidden || !$('#view-rencana').hidden) renderPlans();
  renderWalletCards(summary);
  walletFilterChoices($('#filter-wallet'));
  $('#settings-archive').hidden = !state.wallets.some(wallet => wallet.archived);
  if (walletDialog.open && $('#wallet-archive')) openWalletArchive();
  else if (walletDialog.open && walletDialog.querySelector('.account-list')) openWalletGroup(walletDialog.dataset.group);
  $('#wallet-review').hidden = !canMigrateBank() || state.walletMigration.status !== 'pending';
  $('#settings-migration').hidden = !canMigrateBank();
  $('#wallet-warning').hidden = !summary.wallets.some(wallet => wallet.balance < 0);
  const balance = rupiah(summary.balance);
  const prefix = balance.indexOf('Rp');
  if (prefix < 0) $('#balance').textContent = balance;
  else {
    const currency = document.createElement('span');
    currency.textContent = balance.slice(0, prefix + 2);
    $('#balance').replaceChildren(currency, balance.slice(prefix + 2));
  }
  $('#income-total').textContent = rupiah(summary.income);
  $('#expense-total').textContent = rupiah(summary.expense);
  $('#expense-footnote').textContent = summary.saved ? `Termasuk tabungan ${rupiah(summary.saved)}` : '';
  $('#budget-grid').innerHTML = summary.groups.map(group => {
    const savings = group.id === 'savings';
    const over = !savings && group.remaining < 0;
    const label = savings ? (group.remaining < 0 ? 'di atas alokasi' : group.remaining === 0 && group.used ? 'sisa target' : 'sisa alokasi') : over ? 'melewati anggaran' : 'sisa anggaran';
    const progress = group.allocated ? Math.min(100, Math.round(group.used / group.allocated * 100)) : group.used ? 100 : 0;
    return `<article class="budget-card ${group.id} ${over ? 'over-budget' : ''}"><div class="budget-top"><span class="budget-icon">${icon(group.icon)}</span><span class="budget-percent">${group.percent}%</span></div><h3>${group.name}</h3><p class="budget-description">${group.description}</p><div class="budget-amount"><strong data-money>${rupiah(Math.abs(group.remaining))}</strong><span>${label}</span></div><div class="progress-track" role="progressbar" aria-label="${group.name} ${savings ? 'disisihkan' : 'terpakai'}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><span style="width:${progress}%"></span></div><div class="budget-numbers"><span>${savings ? 'Disisihkan' : 'Terpakai'} <b>${rupiah(group.used)}</b></span><span>Alokasi <b>${rupiah(group.allocated)}</b></span></div></article>`;
  }).join('');
  if (!$('#view-ringkasan').hidden) $('#recent-list').innerHTML = transactionRows(orderedRows().slice(0, 5));
  dataView.render(state, masked);
  renderHistory();
  if (!$('#view-rekap').hidden) renderActiveReport();
  scheduleMoneyFit();
}

function renderActiveReport() {
  if ($('#monthly-panel').hidden) renderAnalysis();
  else renderReport();
}

const dock = $('.mobile-nav');
const dockButtons = [...dock.querySelectorAll('button')];
const lens = $('.glass-lens');
function positionLens() {
  const selected = dock.querySelector('button.active');
  lens.hidden = !selected;
  if (selected) lens.style.transform = `translateX(${selected.offsetLeft - dockButtons[0].offsetLeft}px)`;
}
window.addEventListener('resize',positionLens);
// Capture only deliberate horizontal drags. A tap or a keyboard click uses the normal buttons.
let swipe;
dock.addEventListener('pointerdown', event => {
  if (event.button === 0 && event.isPrimary) swipe = {id:event.pointerId, start:event.clientX, y:event.clientY};
});
dock.addEventListener('pointermove', event => {
  if (swipe?.id !== event.pointerId) return;
  if (swipe.index === undefined && Math.abs(event.clientX - swipe.start) < Math.max(7, Math.abs(event.clientY - swipe.y))) return;
  dock.setPointerCapture(event.pointerId);
  dock.classList.add('dragging');
  lens.hidden = false;
  const step = (dock.clientWidth - 12) / dockButtons.length;
  const index = Math.max(0, Math.min(4, (event.clientX - dock.getBoundingClientRect().left - 6) / step - .5));
  swipe.index = Math.round(index);
  lens.style.transform = `translateX(${index * step}px)`;
});
// A horizontal slide belongs to the dock. A native fling can swallow the next tap in Chromium.
dock.addEventListener('touchmove',event => {
  if (swipe?.index !== undefined && event.touches.length === 1 && event.cancelable) event.preventDefault();
},{passive:false});
function endSwipe(event) {
  if (swipe?.id !== event.pointerId) return;
  const target = dockButtons[swipe.index]?.dataset.view;
  swipe = null;
  dock.classList.remove('dragging');
  if (target && event.type === 'pointerup') changeView(target);
  else positionLens();
}
for (const type of ['pointercancel','pointerup']) dock.addEventListener(type,endSwipe);
// Touch starts with implicit capture on the tapped child. Moving capture to the dock releases that child.
dock.addEventListener('lostpointercapture',event => { if (event.target === dock) endSwipe(event); });
dock.addEventListener('pointerleave',event => { if (!dock.hasPointerCapture(event.pointerId)) endSwipe(event); });
document.addEventListener('pointermove',event=>{
  if (document.documentElement.dataset.motion !== 'active') return;
  const glass = event.target.closest('.balance-card,.quick-actions button,.theme-toggle,.mobile-nav');
  if (!glass) return;
  const box = glass.getBoundingClientRect();
  glass.style.setProperty('--shine-x', `${100*(event.clientX-box.left)/box.width}%`);
  glass.style.setProperty('--shine-y', `${100*(event.clientY-box.top)/box.height}%`);
},{passive:true});

function changeView(view) {
  if (!['ringkasan', 'riwayat', 'rekap', 'laporan', 'rencana', 'pengaturan', 'data'].includes(view)) view = 'ringkasan';
  const report = view === 'rekap' || view === 'laporan';
  if (view !== 'riwayat' && !$('#view-riwayat').hidden) {
    clearTimeout(historyTimer);
    $('#history-list').replaceChildren();
    historyRows = [];
    historyLimit = 50;
    searchIndex = new WeakMap();
  }
  $$('.view').forEach(element => { element.hidden = element.id !== `view-${report ? 'rekap' : view}`; });
  $('.topbar .eye').hidden = ['ringkasan','pengaturan'].includes(view);
  document.body.classList.toggle('on-home',view === 'ringkasan');
  $$('[data-view]').forEach(element => {
    const active = element.dataset.view === (report ? 'laporan' : view === 'data' ? 'pengaturan' : view);
    element.classList.toggle('active', active);
    element.setAttribute('aria-current', active ? 'page' : 'false');
  });
  $('#page-label').textContent = { ringkasan: 'Beranda', riwayat: 'Riwayat', laporan: 'Laporan', rekap: 'Rekap bulanan', rencana: 'Rencana', pengaturan: 'Pengaturan', data: 'Data & backup' }[view];
  positionLens();
  if (report) {
    $('#monthly-panel').hidden = view !== 'rekap';
    $('#analysis-panel').hidden = view !== 'laporan';
    $$('.report-switch button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.go === view)));
  }
  if (ready) render();
  scheduleMoneyFit();
  if (location.hash !== `#${view}`) history.replaceState(null, '', `#${view}`);
  window.scrollTo({ top: 0 });
}

const planIcons = ['Tanaman', 'Rumah', 'Ponsel', 'Dompet', 'Bintang', 'Bank'];
const planColors = ['Hijau', 'Emas', 'Ungu', 'Biru', 'Merah muda'];
$('#goal-icon').innerHTML = GOAL_ICONS.map((key, i) => `<label><input type="radio" name="symbol" value="${key}" aria-label="${planIcons[i]}"><span>${icon(key)}</span></label>`).join('');
$('#goal-color').innerHTML = GOAL_COLORS.map((key, i) => `<label class="${key}"><input type="radio" name="color" value="${key}" aria-label="${planColors[i]}"><span></span></label>`).join('');
$('#schedule-frequency').innerHTML = Object.entries(FREQUENCIES).map(([key, label]) => `<option value="${key}">${label}</option>`).join('');

function goalCard(goal) {
  const { id, saved, amount, remaining, monthly, estimate, progress, deadline } = goal;
  const due = deadline ? dateLabel(deadline) : 'Tanpa tenggat';
  const linked = state.schedules.filter(rule => rule.goalId === id);
  const guidance = !remaining ? 'Target tercapai! Kamu berhasil menyisihkan seluruh target.'
    : monthly ? `Sisihkan ${rupiah(monthly)} per bulan mulai bulan ini agar tepat waktu.`
    : deadline ? `Tenggat terlewat. Masih perlu ${rupiah(remaining)}.` : `Sisa target ${rupiah(remaining)}.`;
  return `<article class="plan-card ${goal.color} ${remaining ? '' : 'reached'}">
    <header><span class="plan-symbol">${icon(goal.icon)}</span><div><h3>${escapeHTML(goal.name)}</h3><p>${due} · ${goal.count} setoran</p></div><b>${progress}%</b></header>
    <div class="plan-amount" data-money-group data-money-min="15"><strong data-money>${rupiah(saved)}</strong><span>dari</span><strong data-money>${rupiah(amount)}</strong></div>
    <progress max="100" value="${progress}" aria-label="Progres ${escapeHTML(goal.name)}"></progress>
    <p>${guidance}</p>${estimate ? `<p>Perkiraan tercapai ${monthLabel(estimate)} berdasarkan rata-rata bulanan sejak setoran pertama.</p>` : ''}
    ${linked.length ? `<button class="text-button goal-routine" data-linked="${id}">${icon('repeat')}${!remaining && linked.some(rule => !rule.paused) ? 'Target tercapai, tinjau jadwal aktif' : `Lihat jadwal setoran (${linked.length})`}</button>` : remaining ? `<button class="text-button goal-routine" data-schedule-goal="${id}">${icon('repeat')}Jadwalkan setoran</button>` : ''}
    <footer>${remaining ? `<button class="button button-secondary" data-deposit="${id}">${icon('plus')}Setor</button>` : `<span class="plan-done">${icon('sparkles')}Tercapai</span>`}
      <button class="text-button" data-edit-goal="${id}">Edit</button><button class="text-button" data-remove-goal="${id}">Hapus</button></footer>
  </article>`;
}

function routineCard(rule, today) {
  const { id, date, paused, type, frequency } = rule;
  const due = !paused && date <= today;
  const label = paused ? 'Dijeda' : date < today ? 'Terlewat' : due ? 'Hari ini' : 'Mendatang';
  const wallet = accountOf(rule.wallet)?.name || 'Dompet';
  const detail = type === 'transfer' ? `${wallet} → ${accountOf(rule.toWallet)?.name || 'Dompet'}` : `${rule.source || categoryOf(rule.category).name} · ${wallet}`;
  const goal = rule.goalId && state.goals.find(g => g.id === rule.goalId);
  return `<article class="plan-card ${due ? 'gold due' : 'lilac'}" tabindex="-1" id="routine-${id}">
    <header><span class="plan-symbol">${icon(type === 'transfer' ? 'transfer' : type === 'income' ? 'arrow-down-left' : 'arrow-up-right')}</span><div><h3>${escapeHTML(rule.name)}</h3><p>${FREQUENCIES[frequency]} · ${dateLabel(date)}</p></div><b>${label}</b></header>
    <strong data-money-single>${rupiah(rule.amount)}</strong>
    <p>${escapeHTML(detail)}${rule.fee ? ` · Biaya ${rupiah(rule.fee)}` : ''}${goal ? ` · ${escapeHTML(goal.name)}` : ''}</p>
    ${rule.note ? `<p>${escapeHTML(rule.note)}</p>` : ''}
    ${due ? `<div class="due-actions"><button class="button button-primary" data-confirm-rule="${id}">Konfirmasi</button><button class="text-button" data-skip-rule="${id}">Lewati</button></div>` : ''}
    <footer><button class="text-button" data-pause-rule="${id}">${paused ? 'Lanjutkan' : 'Jeda'}</button><button class="text-button" data-edit-rule="${id}">Edit</button><button class="text-button" data-remove-rule="${id}">Hapus</button></footer>
  </article>`;
}

function renderPlans() {
  const today = localDate();
  const goals = goalProgress(state, today);
  const rules = [...state.schedules].sort((a,b) => Number(a.paused) - Number(b.paused) || a.date.localeCompare(b.date));
  const due = rules.filter(rule => !rule.paused && rule.date <= today).length;
  const finished = goals.filter(goal => !goal.remaining).length;
  $('#goal-preview').textContent = goals.length ? `${finished} dari ${goals.length} tercapai` : 'Buat target pertama';
  $('#routine-preview').textContent = due ? `${due} perlu konfirmasi` : !rules.length ? 'Atur jadwal' : rules[0].paused ? 'Semua dijeda' : dateLabel(rules[0].date);
  $('#routine-preview').closest('button').classList.toggle('due', due > 0);
  $('#goals-heading').textContent = goals.length ? `${finished} dari ${goals.length} target tercapai` : 'Target saya';
  $('#routines-heading').textContent = due ? `${due} jadwal perlu konfirmasi` : 'Jadwal saya';
  $('#goal-list').innerHTML = goals.map(goalCard).join('') || `<div class="plan-empty">${icon('plant')}<h3>Apa yang ingin kamu wujudkan?</h3><p>Mulai dari dana darurat, liburan, atau perangkat baru. Tentukan nominal dan tenggat untuk melihat saran setoran bulanan.</p></div>`;
  $('#routine-list').innerHTML = rules.map(rule => routineCard(rule, today)).join('') || `<div class="plan-empty">${icon('repeat')}<h3>Belum ada jadwal</h3><p>Ingat gajian, sewa, atau setoran tabungan dengan jadwal harian, mingguan, bulanan, atau tahunan.</p></div>`;
}

for (const button of $$('[data-plan]')) button.onclick = () => {
  const panel = button.dataset.plan;
  $('#goals-panel').hidden = panel !== 'goals';
  $('#routines-panel').hidden = panel !== 'routines';
  for (const tab of $$('.plan-switch [data-plan]')) tab.setAttribute('aria-pressed', String(tab.dataset.plan === panel));
  changeView('rencana');
};

let editingGoal = null;
function openGoal(goal = null) {
  amountFeedback($('#goal-amount'));
  editingGoal = goal;
  $('#goal-title').textContent = goal ? 'Edit target' : 'Buat target';
  $('#goal-name').value = goal?.name || '';
  $('#goal-amount').value = goal ? goal.amount.toLocaleString('id-ID') : '';
  $('#goal-deadline').value = goal?.deadline || '';
  $('#goal-form').elements.symbol.value = goal?.icon || GOAL_ICONS[0];
  $('#goal-form').elements.color.value = goal?.color || GOAL_COLORS[0];
  $('#goal-error').textContent = '';
  $('#goal-dialog').showModal();
}
$('#new-goal').onclick = () => openGoal();
$('#goal-form').onsubmit = async event => {
  event.preventDefault();
  if ($('#save-goal').disabled) return;
  $('#save-goal').disabled = true;
  const form = event.target.elements;
  try {
    const goal = { id: editingGoal?.id || crypto.randomUUID(), name: $('#goal-name').value, amount: parseRupiahInput($('#goal-amount').value, {required:true}), deadline: $('#goal-deadline').value, icon: form.symbol.value, color: form.color.value };
    await commit(latest => {
      if (editingGoal) checkPlan(latest.goals, editingGoal);
      return { ...latest, goals: editingGoal ? latest.goals.map(item => item.id === goal.id ? goal : item) : [...latest.goals, goal] };
    });
    $('#goal-dialog').close();
    toast('Target tabungan tersimpan.');
  } catch (error) { $('#goal-error').textContent = error.message; }
  finally { $('#save-goal').disabled = false; }
};
function checkPlan(items, expected) {
  if (JSON.stringify(items.find(item => item.id === expected.id)) !== JSON.stringify(expected)) throw new Error('Rencana sudah berubah. Tutup formulir dan periksa kembali.');
}
$('#goal-list').onclick = async event => {
  const action = event.target.closest('button')?.dataset;
  if (!action) return;
  const goal = state.goals.find(item => item.id === (action.deposit || action.editGoal || action.removeGoal || action.scheduleGoal || action.linked));
  if (!goal) return;
  if (action.linked) {
    $('.plan-switch [data-plan=routines]').click();
    const rule = state.schedules.find(item => item.goalId === goal.id && !item.paused) || state.schedules.find(item => item.goalId === goal.id);
    const card = $(`#routine-${rule.id}`);
    card.focus();
    card.scrollIntoView({ block: 'center' });
    return;
  }
  if (action.scheduleGoal) {
    const { monthly } = goalProgress(state).find(item => item.id === goal.id);
    return openForm('expense', { name: goal.name, category: 'goal', goalId: goal.id, amount: monthly }, 'schedule');
  }
  if (action.deposit) return openForm('expense', { category: 'goal', goalId: goal.id });
  if (action.editGoal) return openGoal(goal);
  if (!await confirmAction('Hapus target?', `${goal.name} akan dihapus. Transaksi dan jadwal tetap ada tanpa tautan ke target ini.`, 'Hapus target')) return;
  try { await commit(latest => { checkPlan(latest.goals, goal); return removeGoal(latest, goal.id); }); toast('Target dihapus. Saldo tetap sama.'); }
  catch (error) { toast(error.message); }
};
$('#new-routine').onclick = () => openForm('expense', null, 'schedule');
$('#routine-list').onclick = async event => {
  const action = event.target.closest('button')?.dataset;
  if (!action) return;
  const rule = state.schedules.find(item => item.id === Object.values(action)[0]);
  if (!rule) return;
  if (action.editRule) return openForm(rule.type, rule, 'schedule');
  if (action.confirmRule) return openForm(rule.type, rule, 'occurrence');
  try {
    if (action.skipRule) {
      if (!await confirmAction('Lewati satu transaksi?', `${rule.name} · ${dateLabel(rule.date)} tidak akan dicatat.`, 'Lewati')) return;
      await commit(latest => advanceSchedule(latest, rule));
      return toast('Tanggal ini dilewati. Saldo tetap sama.');
    }
    if (action.removeRule && !await confirmAction('Hapus jadwal?', `Pengingat ${rule.name} akan berhenti. Transaksi yang sudah dicatat tetap tersimpan.`, 'Hapus jadwal')) return;
    await commit(latest => {
      checkPlan(latest.schedules, rule);
      const schedules = action.removeRule ? latest.schedules.filter(item => item.id !== rule.id)
        : latest.schedules.map(item => item.id === rule.id ? { ...item, paused: !item.paused } : item);
      return { ...latest, schedules };
    });
    toast(action.removeRule ? 'Jadwal dihapus.' : rule.paused ? 'Jadwal dilanjutkan dari tanggal terakhir.' : 'Jadwal dijeda.');
  } catch (error) { toast(error.message); }
};

function updateType(type) {
  formType = type;
  $$('[data-type]').forEach(button => { button.classList.toggle('selected', button.dataset.type === type); button.setAttribute('aria-pressed', String(button.dataset.type === type)); });
  $('#source-field').hidden = type !== 'income';
  $('#source').required = type === 'income';
  $('#source').disabled = type !== 'income';
  $('#category-field').hidden = type !== 'expense';
  $('#category').disabled = type !== 'expense';
  $('#wallet-label').textContent = type === 'transfer' ? 'Dari dompet' : type === 'income' ? 'Masuk ke dompet' : 'Bayar dari dompet';
  $('#transfer-fields').hidden = type !== 'transfer';
  $('#to-wallet').disabled = type !== 'transfer';
  $('#transfer-fee').disabled = type !== 'transfer';
  updateTransferDestination();
  updateHint();
}

function updateHint() {
  const group = GROUPS.find(group => group.id === categoryOf($('#category').value)?.group);
  $('#target-field').hidden = formType !== 'expense' || group?.id !== 'savings' || !state.goals.length;
  $('#target-goal').disabled = $('#target-field').hidden;
  $('#category-hint').textContent = formType === 'transfer' ? 'Nominal masuk utuh ke dompet tujuan. Biaya admin dipotong terpisah dari dompet asal dan masuk kebutuhan pokok.' : formType === 'income' ? 'Otomatis dibagi: 50% kebutuhan, 30% keinginan, 20% tabungan.' : group?.id === 'savings' ? 'Mengurangi saldo dompet untuk uang yang keluar, misalnya membeli emas. Untuk memindahkan tabungan ke Bank, gunakan Pindah uang.' : `Mengurangi jatah ${group?.name.toLowerCase() || 'kelompok ini'}.`;
}

function updateTransferDestination() {
  [...$('#to-wallet').options].forEach(option => { option.disabled = option.value === $('#wallet').value; });
  if ($('#to-wallet').value === $('#wallet').value) $('#to-wallet').value = state.wallets.find(wallet => !wallet.archived && wallet.id !== $('#wallet').value)?.id || '';
}
$('#wallet').addEventListener('change', updateTransferDestination);

$('#category').innerHTML = GROUPS.map(group => `<optgroup label="${group.name} · ${group.percent}%">${CATEGORIES.filter(category => category.group === group.id).map(category => `<option value="${category.id}">${category.name}</option>`).join('')}</optgroup>`).join('');

let formMode = 'transaction', activeRule = null, openedTransaction = null;
function openForm(type, record = null, mode = 'transaction') {
  if (!ready) return toast('Penyimpanan belum siap. Muat ulang aplikasi.');
  $('#transaction-form').reset();
  amountFeedback($('#amount'));
  amountFeedback($('#transfer-fee'));
  formMode = mode;
  const schedule = mode === 'schedule', occurrence = mode === 'occurrence';
  activeRule = (schedule || occurrence) && record?.id ? record : null;
  editingId = mode === 'transaction' ? record?.id || null : null;
  openedTransaction = editingId ? record : null;
  $('#schedule-fields').hidden = !schedule;
  $('#schedule-name').required = schedule;
  $('#schedule-name').value = record?.name || '';
  $('#schedule-frequency').value = activeRule?.frequency || 'monthly';
  $('#date-label').textContent = schedule ? 'Jatuh tempo berikutnya' : 'Tanggal transaksi';
  $('#form-context').textContent = schedule ? 'TRANSAKSI RUTIN' : occurrence ? `JATUH TEMPO · ${dateLabel(record.date)}` : editingId ? 'RIWAYAT' : 'SATU CATATAN BARU';
  $('#form-title').textContent = schedule ? (activeRule ? 'Edit jadwal' : 'Buat jadwal') : occurrence ? record.name : editingId ? 'Edit transaksi' : record?.goalId ? 'Setor ke target' : 'Catat transaksi';
  $('#save-button').textContent = schedule ? 'Simpan jadwal' : occurrence ? 'Konfirmasi & catat' : editingId ? 'Simpan perubahan' : 'Simpan transaksi';
  $('#amount').value = record?.amount ? record.amount.toLocaleString('id-ID') : '';
  $('#date').value = record?.date || localDate();
  $('#date').max = occurrence ? localDate() : '9999-12-31';
  $('#source').value = record?.source || '';
  $('#category').value = record?.category || CATEGORIES[0].id;
  $('#target-goal').innerHTML = '<option value="">Tanpa target</option>' + state.goals.map(goal => `<option value="${goal.id}">${escapeHTML(goal.name)}</option>`).join('');
  $('#target-goal').value = record?.goalId || '';
  $('#note').value = record?.note || (occurrence ? record.name : '');
  activeWalletChoices($('#wallet'), record?.wallet || (state.preferences.wallet === 'last' ? state.lastWallet : state.preferences.wallet), !!record);
  activeWalletChoices($('#to-wallet'), record?.toWallet || state.wallets.find(wallet=>!wallet.archived && wallet.id!==$('#wallet').value)?.id, !!record);
  $('#transfer-fee').value = record?.fee ? record.fee.toLocaleString('id-ID') : '';
  $('#form-error').textContent = '';
  updateType(record?.type || type);
  $('#transaction-dialog').showModal();
}

function confirmAction(title, message, label = 'Lanjutkan', cancel = 'Batal') {
  $('#confirm-cancel').textContent = cancel;
  $('#confirm-title').textContent = title;
  $('#confirm-message').textContent = message;
  $('#confirm-ok').textContent = label;
  const dialog = $('#confirm-dialog');
  dialog.showModal();
  return new Promise(resolve => {
    const finish = (value) => { dialog.close(); $('#confirm-ok').onclick = null; $('#confirm-cancel').onclick = null; dialog.oncancel = null; resolve(value); };
    $('#confirm-ok').onclick = () => finish(true);
    $('#confirm-cancel').onclick = () => finish(false);
    dialog.oncancel = event => { event.preventDefault(); finish(false); };
  });
}

document.addEventListener('click', async event => {
  const target = event.target.closest('button');
  if (!target) return;
  if (target.dataset.view || target.dataset.go) changeView(target.dataset.view || target.dataset.go);
  if (target.dataset.info) {
    changeView('data');
    $(`#${target.dataset.info}`).closest('article').scrollIntoView({ block: 'center' });
  }
  if (target.dataset.add) {
    const quick = state.preferences.quick === 'last' ? state.lastType : state.preferences.quick;
    openForm(target.dataset.add === 'default' ? quick : target.dataset.add);
  }
  if (target.dataset.type) updateType(target.dataset.type);
  if (target.dataset.edit) {
    const record = state.transactions.find(record => record.id === target.dataset.edit);
    if (record) openForm(record.type, record);
  }
  if (target.dataset.delete) {
    const record = state.transactions.find(record => record.id === target.dataset.delete);
    if (!record) return;
    if (await confirmAction('Hapus catatan ini?', `${record.type === 'adjustment' ? 'Penyesuaian saldo' : rupiah(record.amount)} · ${record.type === 'transfer' ? `${accountOf(record.wallet)?.name || 'Dompet'} → ${accountOf(record.toWallet)?.name || 'Dompet'}` : record.source || categoryOf(record.category)?.name || accountOf(record.wallet)?.name}. Saldo dan laporan akan dihitung ulang.`, 'Hapus catatan')) {
      try {
        let index, revision;
        await commit(latest => {
          checkTransaction(latest, record);
          index = latest.transactions.findIndex(item => item.id === record.id);
          revision = latest.backup.revision + 1;
          return { ...latest, transactions: latest.transactions.filter(item => item.id !== record.id) };
        });
        toast('Catatan dihapus.', latest => undoDeletion(latest, record, index, revision));
      }
      catch (error) { toast(error.message); }
    }
  }
});

// iOS and Android may resize only the visual viewport when the keyboard opens.
const visualViewport = window.visualViewport;
if (visualViewport) {
  const root = document.documentElement;
  const syncDialogViewport = () => {
    if (visualViewport.scale !== 1) {
      root.removeAttribute('data-compact-viewport');
      return;
    }
    const top = Math.max(0,visualViewport.offsetTop);
    const viewportEnd = top + visualViewport.height;
    const compact = top > 1 || viewportEnd + 1 < root.clientHeight;
    root.toggleAttribute('data-compact-viewport',compact);
    if (compact) {
      root.style.setProperty('--visual-top',`${top}px`);
      root.style.setProperty('--visual-end',`${viewportEnd}px`);
    }
    const field = document.activeElement;
    const dialog = field?.closest('dialog[open]');
    if (!dialog || !field.matches('input:not([type=hidden]),select,textarea')) return;
    const panel = dialog.getBoundingClientRect(), box = field.getBoundingClientRect();
    const start = panel.top + dialog.clientTop + 8, end = panel.top + dialog.clientTop + dialog.clientHeight - 8;
    if (box.top < start) dialog.scrollTop += box.top - start;
    else if (box.bottom > end) dialog.scrollTop += box.bottom - end;
  };
  // A visual viewport event can arrive before the layout viewport has resized.
  let viewportFrame;
  const queueViewportSync = () => {
    if (viewportFrame !== undefined) return;
    viewportFrame = requestAnimationFrame(() => {
      viewportFrame = undefined;
      syncDialogViewport();
    });
  };
  window.addEventListener('resize',queueViewportSync);
  visualViewport.addEventListener('resize',queueViewportSync);
  visualViewport.addEventListener('scroll',queueViewportSync);
  syncDialogViewport();
}

// Saved forms close directly. Only user-initiated dismissal needs confirmation.
for (const id of ['transaction','goal','opening','wallet','settings']) {
  const dialog = $(`#${id}-dialog`);
  const dirty = () => { dialog.dataset.dirty = 'true'; };
  dialog.addEventListener('input',dirty);
  dialog.addEventListener('change',dirty);
  dialog.addEventListener('click',event=>{
    if (event.target.closest('[data-type],#section-options [data-step],#home-reset,#add-migration-allocation,[data-remove-allocation]')) dirty();
  });
  dialog.addEventListener('close',()=>{ if (!dialog.open) delete dialog.dataset.dirty; });
  const discard = () => confirmAction('Buang perubahan?', 'Isian yang belum disimpan akan hilang.', 'Buang perubahan','Lanjut isi');
  const dismiss = async event => {
    event.preventDefault();
    if (dialog.querySelector('form .full-width:disabled')) return;
    if (!dialog.dataset.dirty || await discard()) dialog.close();
  };
  dialog.addEventListener('cancel', dismiss);
  dialog.querySelector('.dialog-heading button').onclick = dismiss;
  if (id === 'wallet') dialog.addEventListener('click',async event=>{
    const button = event.target.closest('[data-wallet-history],[data-wallet-group],[data-adjust-wallet],#skip-wallet-migration');
    if (!button || !dialog.dataset.dirty) return;
    event.stopImmediatePropagation();
    if (await discard()) { delete dialog.dataset.dirty; button.click(); }
  },true);
}
$('#opening-dialog h2').id = 'opening-title';
$('#opening-dialog').setAttribute('aria-labelledby','opening-title');
const amountErrors = new WeakMap();
function amountFeedback(input, message = '') {
  const hint = amountErrors.get(input);
  if (hint.textContent !== message) hint.textContent = message;
  input.setCustomValidity(message);
  if (message) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}
function setupAmountInput(input, allowNegative = false) {
  const hint = document.createElement('p');
  hint.id = `${input.id || input.name}-rupiah-error`;
  hint.className = 'form-error';
  hint.setAttribute('aria-live', 'polite');
  input.closest('.field').after(hint);
  input.setAttribute('aria-describedby', hint.id);
  amountErrors.set(input, hint);
  const options = {allowNegative,required:input.required};
  let before;
  const formattedAmount = (amount, text) => {
    if (!text.trim()) return '';
    return allowNegative && /^[-−]/.test(text.trim()) && amount === 0 ? '-0' : amount.toLocaleString('id-ID');
  };
  input.addEventListener('beforeinput', () => { before = input.value; });
  input.addEventListener('input', event => {
    const previous = before;
    before = undefined;
    if (event.isComposing) return;
    const text = input.value;
    // Let ordinary edits shift existing grouping separators. Validate pasted text as entered.
    const editingDigits = (event.inputType === 'insertText' && /^\d$/.test(event.data)) || event.inputType?.startsWith('delete');
    const regroup = editingDigits && previous !== undefined &&
      /^-?(?:\d*|\d{1,3}(?:\.\d{3})+)$/.test(previous) && /^-?[\d.]*$/.test(text);
    try {
      const value = regroup ? text.replaceAll('.', '') : text;
      const amount = parseRupiahInput(value, options);
      // Keep currency prefixes and fractional zeros intact until the edit is finished.
      const formatted = /^-?[\d.]*$/.test(text) ? formattedAmount(amount, value) : text;
      if (text !== formatted) {
        let trailingDigits = regroup ? text.slice(input.selectionStart).replace(/\D/g, '').length : 0;
        let caret = formatted.length;
        while (caret > 0 && trailingDigits) if (/\d/.test(formatted[--caret])) trailingDigits--;
        if (event.inputType === 'deleteContentBackward' && formatted === previous && formatted[caret - 1] === '.') caret--;
        input.value = formatted;
        input.setSelectionRange(caret, caret);
      }
      amountFeedback(input);
    } catch (error) { amountFeedback(input, error.message); }
  });
  input.addEventListener('blur', () => {
    before = undefined;
    try {
      input.value = formattedAmount(parseRupiahInput(input.value, options), input.value);
      amountFeedback(input);
    } catch (error) { amountFeedback(input, error.message); }
  });
}
['amount', 'transfer-fee', 'goal-amount'].forEach(id => setupAmountInput($(`#${id}`)));
$('#category').addEventListener('change', updateHint);
$('#transaction-form').addEventListener('submit', async event => {
  event.preventDefault();
  if ($('#save-button').disabled || !$('#transaction-dialog').open) return;
  $('#form-error').textContent = '';
  $('#save-button').disabled = true;
  try {
    const openedID = editingId;
    const original = openedTransaction;
    const goalId = !$('#target-goal').disabled && $('#target-goal').value || undefined;
    const record = validateTransaction({ id: editingId || crypto.randomUUID(), type: formType, amount: parseRupiahInput($('#amount').value, {required:true}), wallet: $('#wallet').value, toWallet: $('#to-wallet').value, fee: formType === 'transfer' ? parseRupiahInput($('#transfer-fee').value) : 0, date: $('#date').value, source: $('#source').value, category: $('#category').value, note: $('#note').value, createdAt: original?.createdAt ?? Date.now(), goalId }, state.wallets);
    const rule = activeRule, mode = formMode;
    let similar;
    if (mode === 'transaction' && !editingId) {
      const saved = await loadState();
      similar = recentMatch(saved.transactions, record);
      if (similar && !await confirmAction('Transaksi serupa baru dicatat', `${dateLabel(similar.date)} · ${accountOf(similar.wallet)?.name || 'Dompet'} · ${rupiah(similar.amount)}. ${similar.note || similar.source || categoryOf(similar.category)?.name || 'Pindah uang'} — dalam 5 menit terakhir. Simpan transaksi ini juga?`, 'Tetap simpan', 'Periksa kembali')) return;
    }
    const warnings = mode === 'schedule' ? [] : negativeBalances(state, record, original);
    if (warnings.length && !await confirmAction('Saldo akan negatif',warnings.map(w => `${w.name}: ${rupiah(w.current)} → ${rupiah(w.balance)}`).join('; ') + '. Periksa nominal dan akun sebelum melanjutkan.', 'Tetap catat', 'Periksa kembali')) return;
    const frequency = $('#schedule-frequency').value;
    const name = $('#schedule-name').value;
    const wasComplete = goalId && goalProgress(state).some(g => g.id === goalId && !g.remaining);
    await commit(latest => {
      if (original) checkTransaction(latest, original);
      if (mode !== 'schedule' && JSON.stringify(warnings) !== JSON.stringify(negativeBalances(latest,record,original))) throw Error('Saldo akun berubah. Periksa kembali sebelum menyimpan.');
      if (mode === 'occurrence') return advanceSchedule(latest, rule, record);
      if (mode === 'schedule') {
        if (rule) checkPlan(latest.schedules, rule);
        const anchor = frequency === rule?.frequency && record.date === rule.date ? rule.anchor : Number(record.date.slice(8));
        const schedule = { ...record, id: rule?.id ?? record.id, name, frequency, anchor, paused: rule?.paused ?? false };
        return { ...latest, schedules: rule ? latest.schedules.map(item => item.id === rule.id ? schedule : item) : [...latest.schedules, schedule] };
      }
      if (!original && recentMatch(latest.transactions, record)?.id !== similar?.id) throw Error('Catatan serupa baru berubah. Periksa Riwayat atau simpan lagi untuk meninjau.');
      const transactions = openedID ? latest.transactions.map(item => item.id === openedID ? record : item) : [...latest.transactions, record];
      return { ...latest, lastWallet: record.wallet, lastType: record.type, transactions };
    });
    $('#transaction-dialog').close();
    if (mode === 'schedule') {
      if (!rule && goalId) $('.plan-switch [data-plan=routines]').click();
      return toast('Jadwal tersimpan. Saldo belum berubah.');
    }
    if (!openedID && record.type === 'income') celebrate('happy');
    if (goalId && !wasComplete && goalProgress(state).some(g => g.id === goalId && !g.remaining)) {
      celebrate('celebrate');
      return toast('Target tercapai! Selamat, tabunganmu sudah cukup.');
    }
    if (mode === 'occurrence') {
      const next = nextDueDate(rule);
      return toast(next ? `Transaksi dicatat. Jadwal berikutnya ${dateLabel(next)}.` : 'Transaksi terakhir dicatat.');
    }
    toast(openedID ? 'Perubahan tersimpan. Anggaran sudah diperbarui.' : 'Transaksi tersimpan di perangkatmu.');
  } catch (error) { $('#form-error').textContent = error.message; }
  finally { $('#save-button').disabled = false; }
});

['search', 'filter-type', 'filter-month', 'filter-wallet'].forEach(id => $(`#${id}`).addEventListener('input', () => {
  historyLimit = 50;
  clearTimeout(historyTimer);
  $('#history-more').hidden = true;
  if (id === 'search') historyTimer = setTimeout(renderHistory, 150);
  else renderHistory();
}));
$('#clear-filters').onclick = () => { $('#search').value = ''; $('#filter-type').value = 'all'; $('#filter-wallet').value = 'all'; $('#filter-month').value = ''; historyLimit = 50; renderHistory(); };
$('#dismiss-wallet-review').onclick = async () => {
  try { await commit(latest => skipLegacyBankMigration(latest)); } catch (error) { toast(error.message); }
};
let openingRevision;
function openOpeningBalances() {
  if (!ready) return toast('Penyimpanan belum siap.');
  openingRevision = state.backup.revision;
  $('#opening-fields').innerHTML = state.wallets.filter(wallet=>!wallet.archived).map(wallet => `<label class="field">${escapeHTML(walletLabel(wallet))}<input id="opening-${wallet.id}" inputmode="numeric" autocomplete="off" placeholder="0" aria-label="Saldo awal ${escapeHTML(walletLabel(wallet))}" value="${state.openingBalances[wallet.id].toLocaleString('id-ID')}"></label>`).join('');
  $$('#opening-fields input').forEach(input => setupAmountInput(input));
  $('#opening-hint').textContent = state.transactions.length ? `Sudah ada ${state.transactions.length} catatan. Saldo dompet = saldo awal + pemasukan − pengeluaran ± pindah uang.` : 'Boleh isi 0 untuk dompet yang belum digunakan.';
  $('#opening-error').textContent = '';
  $('#opening-dialog').showModal();
}
$('#settings-opening').onclick = openOpeningBalances;
$('#opening-form').addEventListener('submit', async event => {
  event.preventDefault();
  if ($('#save-opening').disabled) return;
  $('#save-opening').disabled = true;
  $('#opening-error').textContent = '';
  try {
    const openingBalances = validateOpeningBalances(Object.fromEntries(state.wallets.map(wallet => [wallet.id, $(`#opening-${wallet.id}`) ? parseRupiahInput($(`#opening-${wallet.id}`).value) : state.openingBalances[wallet.id]])), state.wallets);
    await commit(latest => {
      checkPreview(latest, openingRevision);
      return { ...latest, openingBalances };
    });
    $('#opening-dialog').close();
    toast('Saldo awal tersimpan. Total dompet sudah diperbarui.');
  } catch (error) { $('#opening-error').textContent = error.message; }
  finally { $('#save-opening').disabled = false; }
});
function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
const dataView = setupData({ getState: () => state, ready: () => ready, commit, toast, confirmAction, downloadFile,
  escapeHTML, rupiah, dateLabel, afterProfile: () => { applyVisibility(); render(); } });

async function refresh() {
  if (!ready) return;
  try { state = await loadState(); render(); } catch (error) { toast(error.message); }
}
if (channel) channel.onmessage = refresh;
let dayTimer;
function scheduleDayChange() {
  clearTimeout(dayTimer);
  const next = new Date();
  next.setHours(24, 0, 0, 100);
  dayTimer = setTimeout(() => { render(); scheduleDayChange(); }, Math.max(100, next - Date.now()));
}
scheduleDayChange();
setInterval(() => { $('#greeting').textContent = greeting(state.preferences.name); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { refresh(); scheduleDayChange(); } });
window.addEventListener('hashchange', () => changeView(location.hash.slice(1)));
const connection = () => {
  $('#connection-label').textContent = navigator.onLine ? 'Tersimpan lokal' : 'Mode offline';
  $('.topbar').classList.toggle('offline', !navigator.onLine);
};
window.addEventListener('online', connection);
window.addEventListener('offline', connection);
connection();
changeView(location.hash.slice(1));
render();

try {
  await openDatabase();
  state = await loadState();
  applyVisibility();
  ready = true;
  render();
  navigator.storage?.persist?.().catch(() => {}).finally(dataView.checkStorage);
  dataView.checkStorage();
} catch (error) {
  ready = false;
  $('#storage-failure').hidden = false;
  $('#storage-failure').innerHTML = `<h2>Penyimpanan belum tersedia</h2><p>${escapeHTML(error.message)}</p><p>Angka di layar belum bisa dipastikan. Jangan hapus data situs. Tutup tab Saku lainnya, periksa ruang kosong, lalu muat ulang di browser yang sama. Jika tetap gagal, pulihkan backup JSON di profil browser lain.</p><button class="button button-secondary" id="reload-button">Muat ulang</button><button class="button button-secondary" id="rescue-copy" hidden>Unduh salinan lokal</button>`;
  $('#reload-button').onclick = () => location.reload();
  dataView.offerRecovery();
  toast(error.message);
}

if ('serviceWorker' in navigator && window.isSecureContext) {
  try {
    const registration = await navigator.serviceWorker.register('./sw.js');
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Persiapan offline terlalu lama.')), 15000);
      const finish = (error) => { clearTimeout(timeout); error ? reject(error) : resolve(); };
      navigator.serviceWorker.ready.then(() => finish(), finish);
      const worker = registration.installing;
      if (worker) worker.addEventListener('statechange', () => {
        if (worker.state === 'redundant' && !registration.active) finish(new Error('File offline belum lengkap.'));
      });
    });
    const updateOffline = () => { $('#offline-status').textContent = navigator.serviceWorker.controller ? 'Siap digunakan offline di perangkat ini.' : 'File offline sudah tersimpan. Muat ulang sekali untuk mengaktifkan mode offline.'; };
    updateOffline();
    navigator.serviceWorker.addEventListener('controllerchange', updateOffline);
    registration.update().catch(() => {});
  } catch { $('#offline-status').textContent = 'Mode offline belum siap. Pastikan koneksi internet aktif dan semua file aplikasi sudah diunggah, lalu muat ulang. Pencatatan tetap bisa digunakan saat halaman sudah terbuka.'; }
} else {
  $('#offline-status').textContent = 'Mode offline memerlukan alamat HTTPS atau localhost. Saat membuka dari iPhone, gunakan hosting HTTPS.';
}
