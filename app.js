import { GROUPS, CATEGORIES, categoryOf, rupiah, localDate, summarize, sortTransactions, validateTransaction, validateTransactions, parseBackup } from './domain.js';
import { openDatabase, loadState, saveState } from './storage.js';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const paths = {
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  history: '<path d="M3 11a9 9 0 1 1 2.6 7M3 4v7h7M12 7v5l3 2"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  'arrow-up-right': '<path d="m6 18 12-12M6 6h12v12"/>',
  'arrow-down-left': '<path d="M18 6 6 18M6 6v12h12"/>',
  wallet: '<path d="M20 8V5a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h15V8H5a2 2 0 0 1-2-2m17 6h-5v4h5"/>',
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

let state = { transactions: [], lastBackup: null };
let ready = false, formType = 'expense', editingId = null, toastTimer;
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('saku-updates') : null;
const dateLabel = (value, options = { day: 'numeric', month: 'short', year: 'numeric' }) => new Intl.DateTimeFormat('id-ID', options).format(new Date(`${value}T12:00:00`));
$('#today-label').textContent = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).toUpperCase();

function toast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 5500);
}

async function commit(change) {
  if (!ready) throw new Error('Penyimpanan belum siap. Muat ulang aplikasi.');
  const operation = async () => {
    const latest = await loadState();
    const next = change(latest);
    next.transactions = validateTransactions(next.transactions);
    await saveState(next);
    state = next;
    render();
    channel?.postMessage('changed');
  };
  if (navigator.locks) await navigator.locks.request('saku-write', operation);
  else await operation();
}

function transactionRows(records, emptyMessage = 'Belum ada catatan') {
  if (!records.length) return `<div class="empty-state"><span class="empty-icon">${icon('wallet')}</span><h3>${emptyMessage}</h3><p>Mulai dari uang yang kamu punya.<br>Catat sebagai pemasukan “Saldo awal”.</p><button class="button button-secondary" data-add="income">${icon('plus')} Catat pemasukan</button></div>`;
  return records.map(record => {
    const income = record.type === 'income';
    const category = income ? null : categoryOf(record.category);
    const group = income ? null : GROUPS.find(item => item.id === category.group);
    const title = income ? record.source : category.name;
    return `<article class="transaction-row"><span class="transaction-icon ${income ? 'income' : group.id}">${icon(income ? 'arrow-down-left' : group.icon)}</span><div class="transaction-details"><h3>${escapeHTML(title)}</h3><p>${dateLabel(record.date)} <span>·</span> ${income ? 'Pemasukan' : escapeHTML(group.name)}</p>${record.note ? `<p class="transaction-note">${escapeHTML(record.note)}</p>` : ''}</div><div class="transaction-end"><strong class="${income ? 'positive' : ''}">${income ? '+' : '−'}${rupiah(record.amount)}</strong><div class="row-actions"><button class="icon-button" data-edit="${record.id}" aria-label="Edit ${escapeHTML(title)}">${icon('edit')}</button><button class="icon-button" data-delete="${record.id}" aria-label="Hapus ${escapeHTML(title)}">${icon('trash')}</button></div></div></article>`;
  }).join('');
}

function renderHistory() {
  const search = $('#search').value.trim().toLocaleLowerCase('id-ID');
  const filter = $('#filter-type').value;
  const month = $('#filter-month').value;
  const records = sortTransactions(state.transactions).filter(record => {
    const category = categoryOf(record.category);
    return (filter === 'all' || (filter === 'income' ? record.type === 'income' : category?.group === filter))
      && (!month || record.date.startsWith(month))
      && (!search || `${record.source} ${record.note} ${category?.name || ''} ${GROUPS.find(group => group.id === category?.group)?.name || ''}`.toLocaleLowerCase('id-ID').includes(search));
  });
  const totals = summarize(records);
  $('#history-summary').textContent = `${records.length} transaksi · Masuk ${rupiah(totals.income)} · Keluar ${rupiah(totals.expense)}`;
  $('#history-list').innerHTML = records.length ? transactionRows(records) : state.transactions.length ? '<div class="empty-state"><h3>Tidak ada transaksi yang cocok</h3><p>Coba kata kunci lain atau reset filter.</p></div>' : transactionRows([]);
}

function render() {
  const summary = summarize(state.transactions);
  $('#balance').textContent = rupiah(summary.balance);
  $('#income-total').textContent = rupiah(summary.income);
  $('#expense-total').textContent = rupiah(summary.expense);
  $('#expense-footnote').textContent = summary.saved ? `Tabungan tercatat: ${rupiah(summary.saved)}` : 'Termasuk uang yang disisihkan';
  $('#budget-grid').innerHTML = summary.groups.map(group => {
    const over = group.remaining < 0;
    const progress = group.allocated ? Math.min(100, Math.round(group.used / group.allocated * 100)) : group.used ? 100 : 0;
    return `<article class="budget-card ${group.id} ${over ? 'over-budget' : ''}"><div class="budget-top"><span class="budget-icon">${icon(group.icon)}</span><span class="budget-percent">${group.percent}%</span></div><h3>${group.name}</h3><p class="budget-description">${group.description}</p><div class="budget-amount"><strong>${rupiah(Math.abs(group.remaining))}</strong><span>${over ? 'melewati anggaran' : 'sisa anggaran'}</span></div><div class="progress-track" role="progressbar" aria-label="${group.name} terpakai" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><span style="width:${progress}%"></span></div><div class="budget-numbers"><span>${group.id === 'savings' ? 'Disisihkan' : 'Terpakai'} <b>${rupiah(group.used)}</b></span><span>Alokasi <b>${rupiah(group.allocated)}</b></span></div></article>`;
  }).join('');
  $('#recent-list').innerHTML = transactionRows(sortTransactions(state.transactions).slice(0, 5));
  $('#backup-status').textContent = state.lastBackup ? `Backup diunduh: ${new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(state.lastBackup))}. Pastikan file tersimpan di tempat aman.` : 'Belum pernah membuat backup di perangkat ini.';
  renderHistory();
}

function changeView(view) {
  if (!['ringkasan', 'riwayat', 'data'].includes(view)) view = 'ringkasan';
  $$('.view').forEach(element => { element.hidden = element.id !== `view-${view}`; });
  $$('[data-view]').forEach(element => { element.classList.toggle('active', element.dataset.view === view); element.setAttribute('aria-current', element.dataset.view === view ? 'page' : 'false'); });
  $('#page-label').textContent = { ringkasan: 'Ringkasan', riwayat: 'Riwayat', data: 'Data & backup' }[view];
  if (location.hash !== `#${view}`) history.replaceState(null, '', `#${view}`);
  window.scrollTo({ top: 0 });
}

function updateType(type) {
  formType = type;
  $$('[data-type]').forEach(button => { button.classList.toggle('selected', button.dataset.type === type); button.setAttribute('aria-pressed', String(button.dataset.type === type)); });
  $('#source-field').hidden = type !== 'income';
  $('#source').required = type === 'income';
  $('#source').disabled = type !== 'income';
  $('#category-field').hidden = type !== 'expense';
  $('#category').disabled = type !== 'expense';
  updateHint();
}

function updateHint() {
  const group = GROUPS.find(group => group.id === categoryOf($('#category').value)?.group);
  $('#category-hint').textContent = formType === 'income' ? 'Otomatis dibagi: 50% kebutuhan, 30% keinginan, 20% tabungan.' : group?.id === 'savings' ? 'Dicatat sebagai uang yang sudah disisihkan. Saldo tersedia akan berkurang; uang tidak dipindahkan oleh aplikasi.' : `Mengurangi jatah ${group?.name.toLowerCase() || 'kelompok ini'}.`;
}

$('#category').innerHTML = GROUPS.map(group => `<optgroup label="${group.name} · ${group.percent}%">${CATEGORIES.filter(category => category.group === group.id).map(category => `<option value="${category.id}">${category.name}</option>`).join('')}</optgroup>`).join('');

function openForm(type, record = null) {
  if (!ready) return toast('Penyimpanan belum siap. Muat ulang aplikasi.');
  $('#transaction-form').reset();
  editingId = record?.id || null;
  $('#form-title').textContent = record ? 'Edit transaksi' : 'Catat transaksi';
  $('#save-button').textContent = record ? 'Simpan perubahan' : 'Simpan transaksi';
  $('#amount').value = record ? record.amount.toLocaleString('id-ID') : '';
  $('#date').value = record?.date || localDate();
  $('#source').value = record?.source || '';
  $('#category').value = record?.category || CATEGORIES[0].id;
  $('#note').value = record?.note || '';
  $('#form-error').textContent = '';
  updateType(record?.type || type);
  $('#transaction-dialog').showModal();
  $('#amount').focus();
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
  if (target.dataset.add) openForm(target.dataset.add);
  if (target.dataset.type) updateType(target.dataset.type);
  if (target.dataset.edit) {
    const record = state.transactions.find(record => record.id === target.dataset.edit);
    if (record) openForm(record.type, record);
  }
  if (target.dataset.delete) {
    const record = state.transactions.find(record => record.id === target.dataset.delete);
    if (!record) return;
    if (await confirmAction('Hapus catatan ini?', `${rupiah(record.amount)} · ${record.source || categoryOf(record.category).name}. Saldo dan anggaran akan dihitung ulang.`, 'Hapus catatan')) {
      try { await commit(latest => ({ ...latest, transactions: latest.transactions.filter(item => item.id !== record.id) })); toast('Catatan dihapus. Anggaran sudah diperbarui.'); }
      catch (error) { toast(error.message); }
    }
  }
});

$('#close-form').onclick = () => $('#transaction-dialog').close();
$('#amount').addEventListener('input', () => {
  const digits = $('#amount').value.replace(/\D/g, '').slice(0, 13);
  $('#amount').value = digits ? Number(digits).toLocaleString('id-ID') : '';
});
$('#category').addEventListener('change', updateHint);
$('#transaction-form').addEventListener('submit', async event => {
  event.preventDefault();
  if ($('#save-button').disabled) return;
  $('#form-error').textContent = '';
  $('#save-button').disabled = true;
  try {
    const original = state.transactions.find(record => record.id === editingId);
    const record = validateTransaction({ id: editingId || crypto.randomUUID(), type: formType, amount: Number($('#amount').value.replace(/\./g, '')), date: $('#date').value, source: $('#source').value, category: $('#category').value, note: $('#note').value, createdAt: original?.createdAt || Date.now() });
    await commit(latest => {
      if (editingId && !latest.transactions.some(item => item.id === editingId)) throw new Error('Transaksi ini sudah dihapus di tab lain. Tutup form dan periksa riwayat.');
      return { ...latest, transactions: editingId ? latest.transactions.map(item => item.id === editingId ? record : item) : [...latest.transactions, record] };
    });
    $('#transaction-dialog').close();
    toast(editingId ? 'Perubahan tersimpan. Anggaran sudah diperbarui.' : 'Transaksi tersimpan di perangkatmu.');
  } catch (error) { $('#form-error').textContent = error.message; }
  finally { $('#save-button').disabled = false; }
});

['search', 'filter-type', 'filter-month'].forEach(id => $(`#${id}`).addEventListener('input', renderHistory));
$('#clear-filters').onclick = () => { $('#search').value = ''; $('#filter-type').value = 'all'; $('#filter-month').value = ''; renderHistory(); };
$('#export-button').onclick = async () => {
  const button = $('#export-button');
  button.disabled = true;
  try {
    if (!ready) throw new Error('Penyimpanan belum siap.');
    const latest = await loadState();
    const exportedAt = new Date().toISOString();
    const blob = new Blob([JSON.stringify({ app: 'saku', version: 1, exportedAt, transactions: latest.transactions }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `saku-backup-${localDate()}-${Date.now()}.json`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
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
    const records = parseBackup(await file.text());
    if (await confirmAction('Pulihkan data backup?', `${state.transactions.length} catatan saat ini akan diganti dengan ${records.length} catatan dari file. Unduh backup data saat ini terlebih dahulu jika masih diperlukan.`, 'Ganti & pulihkan')) {
      await commit(() => ({ transactions: records, lastBackup: null }));
      toast(`${records.length} catatan berhasil dipulihkan.`);
    }
  } catch (error) { toast(error.message); }
});

async function refresh() {
  if (!ready) return;
  try { state = await loadState(); render(); } catch (error) { toast(error.message); }
}
if (channel) channel.onmessage = refresh;
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
window.addEventListener('hashchange', () => changeView(location.hash.slice(1)));
const connection = () => { $('#connection-label').textContent = navigator.onLine ? 'Tersimpan lokal' : 'Mode offline'; };
window.addEventListener('online', connection);
window.addEventListener('offline', connection);
connection();
changeView(location.hash.slice(1));
render();

try {
  await openDatabase();
  state = await loadState();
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
