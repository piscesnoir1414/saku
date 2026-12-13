import { APP_VERSION, WALLETS, walletOf, GROUPS, CATEGORIES, categoryOf, rupiah as formatRupiah, localDate, summarize, monthlyReport, spendingInsights, sortTransactions, validateTransaction, normalizeState, validateOpeningBalances, readBackup } from './domain.js';
import { FREQUENCIES, GOAL_COLORS, GOAL_ICONS, advanceSchedule, goalProgress, removeGoal, nextDueDate } from './domain.js';
import { openDatabase, loadState, updateState } from './storage.js';
import { advancedReport, reportRange, reportCSV } from './domain.js';
import { renderPersonalization, setupPersonalization, setExpression } from './personalization.js';
import { greeting } from './domain.js';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const paths = {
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
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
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
const privacyKey = 'saku-hide-amounts';
let masked = false;
try { masked = localStorage.getItem(privacyKey) === 'true'; } catch { /* Session only. */ }
const rupiah = value => masked ? '••••••' : formatRupiah(value);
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
setupPersonalization({ commit, toast });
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

function toast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 5500);
}

async function commit(change) {
  if (!ready) throw new Error('Penyimpanan belum siap. Muat ulang aplikasi.');
  const operation = async () => {
    state = await updateState(change);
    render();
    channel?.postMessage('changed');
  };
  if (navigator.locks) await navigator.locks.request('saku-write', operation);
  else await operation();
}

function transactionRows(records, emptyMessage = 'Belum ada catatan') {
  if (!records.length) return `<div class="empty-state"><span class="empty-icon">${icon('wallet')}</span><h3>${emptyMessage}</h3><p>Atur saldo awal dompet di atas,<br>lalu catat pemasukan dan pengeluaranmu.</p><button class="button button-secondary" data-add="income">${icon('plus')} Catat pemasukan</button></div>`;
  return records.map(record => {
    const income = record.type === 'income';
    const transfer = record.type === 'transfer';
    const category = categoryOf(record.category);
    const group = GROUPS.find(item => item.id === category?.group);
    const wallet = walletOf(record.wallet).name;
    const goal = record.goalId && state.goals.find(item => item.id === record.goalId);
    const title = transfer ? `${wallet} → ${walletOf(record.toWallet).name}` : income ? record.source : goal ? `${category.name} · ${goal.name}` : category.name;
    return `<article class="transaction-row"><span class="transaction-icon ${transfer ? 'transfer' : income ? 'income' : group.id}">${icon(transfer ? 'transfer' : income ? 'arrow-down-left' : group.icon)}</span><div class="transaction-details"><h3>${escapeHTML(title)}</h3><p>${dateLabel(record.date)} <span>·</span> ${transfer ? 'Pindah uang' : `${income ? 'Pemasukan' : escapeHTML(group.name)} · ${wallet}`}</p>${record.fee ? `<p class="transaction-note">Biaya admin ${rupiah(record.fee)} · ${wallet}</p>` : ''}${record.note ? `<p class="transaction-note">${escapeHTML(record.note)}</p>` : ''}</div><div class="transaction-end"><strong class="${income ? 'positive' : ''}">${transfer ? '↔ ' : income ? '+' : '−'}${rupiah(record.amount)}</strong><div class="row-actions"><button class="icon-button" data-edit="${record.id}" aria-label="Edit ${escapeHTML(title)}">${icon('edit')}</button><button class="icon-button" data-delete="${record.id}" aria-label="Hapus ${escapeHTML(title)}">${icon('trash')}</button></div></div></article>`;
  }).join('');
}

function renderHistory() {
  const search = $('#search').value.trim().toLocaleLowerCase('id-ID');
  const filter = $('#filter-type').value;
  const month = $('#filter-month').value;
  const wallet = $('#filter-wallet').value;
  const records = sortTransactions(state.transactions).filter(record => {
    const category = categoryOf(record.category);
    return (filter === 'all' || (['income', 'transfer'].includes(filter) ? record.type === filter : category?.group === filter || (filter === 'needs' && record.type === 'transfer' && record.fee > 0)))
      && (wallet === 'all' || record.wallet === wallet || record.toWallet === wallet)
      && (!month || record.date.startsWith(month))
      && (!search || `${record.source} ${record.note} ${record.goalId && state.goals.find(g => g.id === record.goalId)?.name || ''} ${category?.name || ''} ${GROUPS.find(group => group.id === category?.group)?.name || ''} ${walletOf(record.wallet).name} ${walletOf(record.toWallet)?.name || ''} ${record.type === 'transfer' ? 'Pindah uang biaya admin' : ''}`.toLocaleLowerCase('id-ID').includes(search));
  });
  const totals = summarize(records);
  $('#history-summary').textContent = `${records.length} catatan · Pemasukan ${rupiah(totals.income)} · Pengeluaran ${rupiah(totals.expense)} (termasuk biaya admin). Pindah uang tidak dihitung sebagai arus baru.`;
  $('#history-list').innerHTML = records.length ? transactionRows(records) : state.transactions.length ? '<div class="empty-state"><h3>Tidak ada transaksi yang cocok</h3><p>Coba kata kunci lain atau reset filter.</p></div>' : transactionRows([]);
}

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
  const data = spendingInsights(state.transactions, localDate(), summary.groups);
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
  $('#insight-detail').innerHTML = `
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
    analysis = advancedReport(state.transactions, { start: start.value, end: end.value, wallet: $('#analysis-wallet').value });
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
  downloadFile(blob, `saku-${analysis.wallet}-${analysis.start}-${analysis.end}.csv`);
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
  const report = monthlyReport(state.transactions, reportMonth);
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
  try { monthlyReport([], month); }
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
function render() {
  renderPersonalization(state.preferences);
  $('#today-label').textContent = dateLabel(localDate(), {weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const summary = summarize(state.transactions, state.openingBalances);
  setExpression(summary, state.transactions.length, celebration);
  renderInsights(summary);
  renderPlans();
  $('#wallet-grid').innerHTML = summary.wallets.map(wallet => `<article class="wallet-card ${wallet.id}"><span class="wallet-icon">${icon(wallet.icon)}</span><h3>${wallet.name}</h3><strong data-money class="${wallet.balance < 0 ? 'negative' : ''}">${rupiah(wallet.balance)}</strong></article>`).join('');
  $('#wallet-review').hidden = !state.walletReviewNeeded;
  $('#wallet-warning').hidden = !summary.wallets.some(wallet => wallet.balance < 0);
  $('#balance').textContent = rupiah(summary.balance);
  $('#income-total').textContent = rupiah(summary.income);
  $('#expense-total').textContent = rupiah(summary.expense);
  $('#expense-footnote').textContent = summary.saved ? `Tabungan tercatat: ${rupiah(summary.saved)}` : 'Termasuk uang yang disisihkan';
  $('#budget-grid').innerHTML = summary.groups.map(group => {
    const savings = group.id === 'savings';
    const over = !savings && group.remaining < 0;
    const label = savings ? (group.remaining < 0 ? 'di atas alokasi' : group.remaining === 0 && group.used ? 'sisa target' : 'sisa alokasi') : over ? 'melewati anggaran' : 'sisa anggaran';
    const progress = group.allocated ? Math.min(100, Math.round(group.used / group.allocated * 100)) : group.used ? 100 : 0;
    return `<article class="budget-card ${group.id} ${over ? 'over-budget' : ''}"><div class="budget-top"><span class="budget-icon">${icon(group.icon)}</span><span class="budget-percent">${group.percent}%</span></div><h3>${group.name}</h3><p class="budget-description">${group.description}</p><div class="budget-amount"><strong data-money>${rupiah(Math.abs(group.remaining))}</strong><span>${label}</span></div><div class="progress-track" role="progressbar" aria-label="${group.name} ${savings ? 'disisihkan' : 'terpakai'}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><span style="width:${progress}%"></span></div><div class="budget-numbers"><span>${savings ? 'Disisihkan' : 'Terpakai'} <b>${rupiah(group.used)}</b></span><span>Alokasi <b>${rupiah(group.allocated)}</b></span></div></article>`;
  }).join('');
  $('#recent-list').innerHTML = transactionRows(sortTransactions(state.transactions).slice(0, 5));
  $('#backup-status').textContent = state.lastBackup ? `Backup diunduh: ${new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(state.lastBackup))}. Pastikan file tersimpan di tempat aman.` : 'Belum pernah membuat backup di perangkat ini.';
  renderHistory();
  if (!$('#view-rekap').hidden) renderActiveReport();
  scheduleMoneyFit();
}

function renderActiveReport() {
  if ($('#monthly-panel').hidden) renderAnalysis();
  else renderReport();
}

function changeView(view) {
  if (!['ringkasan', 'riwayat', 'rekap', 'laporan', 'rencana', 'pengaturan', 'data'].includes(view)) view = 'ringkasan';
  const report = view === 'rekap' || view === 'laporan';
  $$('.view').forEach(element => { element.hidden = element.id !== `view-${report ? 'rekap' : view}`; });
  $('.topbar .eye').hidden = ['ringkasan','data','pengaturan'].includes(view);
  $$('[data-view]').forEach(element => {
    const active = element.dataset.view === (report ? 'laporan' : view === 'data' ? 'pengaturan' : view);
    element.classList.toggle('active', active);
    element.setAttribute('aria-current', active ? 'page' : 'false');
  });
  $('#page-label').textContent = { ringkasan: 'Beranda', riwayat: 'Riwayat', laporan: 'Laporan', rekap: 'Rekap bulanan', rencana: 'Rencana', pengaturan: 'Pengaturan', data: 'Data & backup' }[view];
  if (report) {
    $('#monthly-panel').hidden = view !== 'rekap';
    $('#analysis-panel').hidden = view !== 'laporan';
    $$('.report-switch button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.go === view)));
    renderActiveReport();
  }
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
  const wallet = walletOf(rule.wallet).name;
  const detail = type === 'transfer' ? `${wallet} → ${walletOf(rule.toWallet).name}` : `${rule.source || categoryOf(rule.category).name} · ${wallet}`;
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
  editingGoal = goal;
  $('#goal-title').textContent = goal ? 'Edit target' : 'Buat target';
  $('#goal-name').value = goal?.name || '';
  $('#goal-amount').value = goal ? goal.amount.toLocaleString('id-ID') : '';
  $('#goal-deadline').value = goal?.deadline || '';
  $('#goal-form').elements.symbol.value = goal?.icon || GOAL_ICONS[0];
  $('#goal-form').elements.color.value = goal?.color || GOAL_COLORS[0];
  $('#goal-error').textContent = '';
  $('#goal-dialog').showModal();
  $('#goal-name').focus();
}
$('#new-goal').onclick = () => openGoal();
$('#close-goal').onclick = () => $('#goal-dialog').close();
$('#goal-form').onsubmit = async event => {
  event.preventDefault();
  if ($('#save-goal').disabled) return;
  $('#save-goal').disabled = true;
  const form = event.target.elements;
  try {
    const goal = { id: editingGoal?.id || crypto.randomUUID(), name: $('#goal-name').value, amount: Number($('#goal-amount').value.replaceAll('.', '')), deadline: $('#goal-deadline').value, icon: form.symbol.value, color: form.color.value };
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
  if ($('#to-wallet').value === $('#wallet').value) $('#to-wallet').value = WALLETS.find(wallet => wallet.id !== $('#wallet').value).id;
}
$('#wallet').addEventListener('change', updateTransferDestination);

$('#category').innerHTML = GROUPS.map(group => `<optgroup label="${group.name} · ${group.percent}%">${CATEGORIES.filter(category => category.group === group.id).map(category => `<option value="${category.id}">${category.name}</option>`).join('')}</optgroup>`).join('');

let formMode = 'transaction', activeRule = null;
function openForm(type, record = null, mode = 'transaction') {
  if (!ready) return toast('Penyimpanan belum siap. Muat ulang aplikasi.');
  $('#transaction-form').reset();
  formMode = mode;
  const schedule = mode === 'schedule', occurrence = mode === 'occurrence';
  activeRule = (schedule || occurrence) && record?.id ? record : null;
  editingId = mode === 'transaction' ? record?.id || null : null;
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
  $('#wallet').value = record?.wallet || (state.preferences.wallet === 'last' ? state.lastWallet : state.preferences.wallet);
  $('#to-wallet').value = record?.toWallet || ($('#wallet').value === 'gopay' ? 'bank' : 'gopay');
  $('#transfer-fee').value = record?.fee ? record.fee.toLocaleString('id-ID') : '';
  $('#form-error').textContent = '';
  updateType(record?.type || type);
  $('#transaction-dialog').showModal();
  $(schedule ? '#schedule-name' : '#amount').focus();
}

function confirmAction(title, message, label = 'Lanjutkan') {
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
    if (await confirmAction('Hapus catatan ini?', `${rupiah(record.amount)} · ${record.type === 'transfer' ? `${walletOf(record.wallet).name} → ${walletOf(record.toWallet).name}` : record.source || categoryOf(record.category).name}. Saldo dompet dan anggaran akan dihitung ulang.`, 'Hapus catatan')) {
      try { await commit(latest => ({ ...latest, transactions: latest.transactions.filter(item => item.id !== record.id) })); toast('Catatan dihapus. Anggaran sudah diperbarui.'); }
      catch (error) { toast(error.message); }
    }
  }
});

$('#close-form').onclick = () => $('#transaction-dialog').close();
function formatAmountInput(input) {
  const digits = input.value.replace(/\D/g, '').slice(0, 13);
  input.value = digits ? Number(digits).toLocaleString('id-ID') : '';
}
['amount', 'transfer-fee', 'goal-amount'].forEach(id => $(`#${id}`).addEventListener('input', event => formatAmountInput(event.target)));
$('#category').addEventListener('change', updateHint);
$('#transaction-form').addEventListener('submit', async event => {
  event.preventDefault();
  if ($('#save-button').disabled) return;
  $('#form-error').textContent = '';
  $('#save-button').disabled = true;
  try {
    const original = state.transactions.find(record => record.id === editingId);
    const goalId = !$('#target-goal').disabled && $('#target-goal').value || undefined;
    const record = validateTransaction({ id: editingId || crypto.randomUUID(), type: formType, amount: Number($('#amount').value.replace(/\./g, '')), wallet: $('#wallet').value, toWallet: $('#to-wallet').value, fee: Number($('#transfer-fee').value.replace(/\./g, '')), date: $('#date').value, source: $('#source').value, category: $('#category').value, note: $('#note').value, createdAt: original?.createdAt ?? Date.now(), goalId });
    const rule = activeRule, mode = formMode;
    const frequency = $('#schedule-frequency').value;
    const name = $('#schedule-name').value;
    const wasComplete = goalId && goalProgress(state).some(g => g.id === goalId && !g.remaining);
    await commit(latest => {
      if (mode === 'occurrence') return advanceSchedule(latest, rule, record);
      if (mode === 'schedule') {
        if (rule) checkPlan(latest.schedules, rule);
        const anchor = frequency === rule?.frequency && record.date === rule.date ? rule.anchor : Number(record.date.slice(8));
        const schedule = { ...record, id: rule?.id ?? record.id, name, frequency, anchor, paused: rule?.paused ?? false };
        return { ...latest, schedules: rule ? latest.schedules.map(item => item.id === rule.id ? schedule : item) : [...latest.schedules, schedule] };
      }
      if (editingId && !latest.transactions.some(item => item.id === editingId)) throw new Error('Transaksi ini sudah dihapus di tab lain. Tutup form dan periksa riwayat.');
      const transactions = editingId ? latest.transactions.map(item => item.id === editingId ? record : item) : [...latest.transactions, record];
      return { ...latest, lastWallet: record.wallet, lastType: record.type, transactions };
    });
    $('#transaction-dialog').close();
    if (mode === 'schedule') {
      if (!rule && goalId) $('.plan-switch [data-plan=routines]').click();
      return toast('Jadwal tersimpan. Saldo belum berubah.');
    }
    if (!editingId && record.type === 'income') celebrate('happy');
    if (goalId && !wasComplete && goalProgress(state).some(g => g.id === goalId && !g.remaining)) {
      celebrate('celebrate');
      return toast('Target tercapai! Selamat, tabunganmu sudah cukup.');
    }
    if (mode === 'occurrence') {
      const next = nextDueDate(rule);
      return toast(next ? `Transaksi dicatat. Jadwal berikutnya ${dateLabel(next)}.` : 'Transaksi terakhir dicatat.');
    }
    toast(editingId ? 'Perubahan tersimpan. Anggaran sudah diperbarui.' : 'Transaksi tersimpan di perangkatmu.');
  } catch (error) { $('#form-error').textContent = error.message; }
  finally { $('#save-button').disabled = false; }
});

['search', 'filter-type', 'filter-month', 'filter-wallet'].forEach(id => $(`#${id}`).addEventListener('input', renderHistory));
$('#clear-filters').onclick = () => { $('#search').value = ''; $('#filter-type').value = 'all'; $('#filter-wallet').value = 'all'; $('#filter-month').value = ''; renderHistory(); };
$('#dismiss-wallet-review').onclick = async () => {
  try { await commit(latest => ({ ...latest, walletReviewNeeded: false })); } catch (error) { toast(error.message); }
};
$('#opening-button').onclick = () => {
  if (!ready) return toast('Penyimpanan belum siap.');
  $('#opening-fields').innerHTML = WALLETS.map(wallet => `<label class="field">${wallet.name}<input id="opening-${wallet.id}" inputmode="numeric" autocomplete="off" placeholder="0" aria-label="Saldo awal ${wallet.name}" value="${state.openingBalances[wallet.id].toLocaleString('id-ID')}"></label>`).join('');
  $$('#opening-fields input').forEach(input => input.addEventListener('input', () => formatAmountInput(input)));
  $('#opening-hint').textContent = state.transactions.length ? `Sudah ada ${state.transactions.length} catatan. Saldo dompet = saldo awal + pemasukan − pengeluaran ± pindah uang.` : 'Boleh isi 0 untuk dompet yang belum digunakan.';
  $('#opening-error').textContent = '';
  $('#opening-dialog').showModal();
};
$('#close-opening').onclick = () => $('#opening-dialog').close();
$('#settings-opening').onclick = () => $('#opening-button').click();
$('#opening-form').addEventListener('submit', async event => {
  event.preventDefault();
  if ($('#save-opening').disabled) return;
  $('#save-opening').disabled = true;
  $('#opening-error').textContent = '';
  try {
    const openingBalances = validateOpeningBalances(Object.fromEntries(WALLETS.map(wallet => [wallet.id, Number($(`#opening-${wallet.id}`).value.replace(/\./g, ''))])));
    await commit(latest => ({ ...latest, openingBalances }));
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
$('#export-button').onclick = async () => {
  const button = $('#export-button');
  button.disabled = true;
  try {
    if (!ready) throw new Error('Penyimpanan belum siap.');
    const latest = await loadState();
    const exportedAt = new Date().toISOString();
    const blob = new Blob([JSON.stringify({ ...latest, app: 'saku', version: 3, appVersion: APP_VERSION, exportedAt })], { type: 'application/json' });
    downloadFile(blob, `saku-backup-${localDate()}-${Date.now()}.json`);
    await commit(current => ({ ...current, lastBackup: exportedAt }));
    toast('Backup diunduh. Simpan file di Files atau iCloud Drive.');
  } catch (error) { toast(error.message); }
  finally { button.disabled = false; }
};
$('#import-button').onclick = () => { if (ready) $('#import-file').click(); else toast('Penyimpanan belum siap.'); };
$('#import-file').addEventListener('change', async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  try {
    if (file.size > 25 * 1024 * 1024) throw new Error('File terlalu besar. Maksimal 25 MB.');
    const { state: restored, hasProfile } = readBackup(await file.text());
    if (await confirmAction('Pulihkan data backup?', `Seluruh catatan, saldo awal, target dan jadwal saat ini akan diganti.${hasProfile ? ' Profil dan preferensi juga akan dipulihkan.' : ' Profil dan preferensi saat ini dipertahankan.'} File berisi ${restored.transactions.length} transaksi, ${restored.goals.length} target dan ${restored.schedules.length} jadwal.${restored.walletReviewNeeded ? ' Catatan lama sementara masuk Cash; periksa pilihan dompet setelah pemulihan.' : ''} Simpan backup data saat ini terlebih dahulu jika masih diperlukan.`, 'Ganti & pulihkan')) {
      await commit(latest => ({ ...restored, preferences: hasProfile ? restored.preferences : latest.preferences, lastBackup: null }));
      applyVisibility();
      render();
      toast(`${restored.transactions.length} catatan beserta data dompet berhasil dipulihkan.`);
    }
  } catch (error) { toast(error.message); }
});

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
  navigator.storage?.persist?.().catch(() => {});
} catch (error) {
  $('#recent-list').innerHTML = `<div class="empty-state storage-error" role="alert"><h3>Penyimpanan belum tersedia</h3><p>${escapeHTML(error.message)}</p><p>Catatan belum bisa ditambah. Data yang ada tidak diubah.</p><button class="button button-secondary" id="reload-button">Muat ulang</button></div>`;
  $('#reload-button').onclick = () => location.reload();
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
