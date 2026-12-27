import { CATEGORIES, categoryOf, walletOf, localDate, summarize, sortTransactions, readBackup } from './domain.js';
import { loadRecovery } from './storage.js';
import { backupJSON, confirmSaved, reminder, checkPreview, checkImportSize, restoreState, reviewRows, duplicateGroups, transactionCSV, csvWallets, columns, types, parseCSV, mapCSV } from './data.js';

const $ = selector => document.querySelector(selector);
const timestamp = value => new Intl.DateTimeFormat('id-ID', { dateStyle:'medium', timeStyle:'short' }).format(new Date(value));
const labels = { new:'Baru', same:'Sudah ada', similar:'Mirip', conflict:'Konflik', error:'Perlu diperbaiki' };
const safe = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[character]);
const options = list => list.map(item => `<option value="${safe(item.id)}">${safe(item.optionLabel || item.name)}</option>`).join('');
const walletOptions = wallets => {
  const { names } = csvWallets(wallets);
  return options(wallets.map(wallet => ({ ...wallet, optionLabel: names.get(wallet.id) })));
};
const filters = wallets => `<div class="data-fields">
  <label class="field">Mulai<input type="date" id="d-start"></label><label class="field">Sampai<input type="date" id="d-end"></label>
  <label class="field">Dompet<select id="d-wallet"><option value="">Semua dompet</option><option value="group:ewallet">Semua E-Wallet</option><option value="group:bank">Semua Bank</option>${walletOptions(wallets)}</select></label>
  <label class="field">Jenis<select id="d-type"><option value="">Semua jenis</option>${Object.entries(types).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
  <label class="field data-wide">Kategori<select id="d-category"><option value="">Semua kategori</option>${options(CATEGORIES)}</select></label></div>`;

function predicate(wallets) {
  const [start,end,wallet,type,category] = ['start','end','wallet','type','category'].map(k => $(`#d-${k}`).value);
  if (start && end && start > end) throw new Error('Tanggal akhir harus sama atau setelah tanggal mulai.');
  return row => (!start || row.date >= start) && (!end || row.date <= end) && (!wallet || (wallet.startsWith('group:') ? [row.wallet,row.toWallet].some(id=>walletOf(id,wallets)?.group===wallet.slice(6)) : wallet === row.wallet || wallet === row.toWallet))
    && (!type || type === row.type) && (!category || category === row.category);
}

export function setupData({ getState, ready, commit, toast, confirmAction, downloadFile, escapeHTML: html, rupiah, dateLabel, afterProfile }) {
  const dialog = $('#data-dialog'), body = $('#data-content'), apply = $('#data-apply'), error = $('#data-error');
  let masked = false, snapshot, incomingWallets = [];
  const fail = err => { error.textContent = err.message; apply.disabled = true; };
  const say = message => { dialog.close(); toast(message); };
  const downloadCSV = (rows, name) => downloadFile(new Blob(['\uFEFF', transactionCSV(rows, snapshot?.wallets || getState().wallets)], { type:'text/csv;charset=utf-8' }), `saku-${name}.csv`);
  const backupFile = (s, time) => downloadFile(new Blob([backupJSON(s,time)], { type:'application/json' }), `saku-backup-${localDate()}-${Date.now()}.json`);
  let rowNames;
  const rowText = row => [dateLabel(row.date), types[row.type], rowNames.get(row.wallet) || row.wallet, rupiah(row.type === 'adjustment' ? row.delta : row.amount),
    row.toWallet && `→ ${rowNames.get(row.toWallet) || row.toWallet} (admin ${rupiah(row.fee)})`, categoryOf(row.category)?.name, row.source, row.note,
    row.goalId && `Target ${snapshot.goals.find(g=>g.id===row.goalId)?.name || row.goalId}`].filter(Boolean).map(html).join(' · ');
  function open(title, markup, action = '') {
    snapshot = getState();
    rowNames = csvWallets([...snapshot.wallets, ...incomingWallets]).names;
    $('#data-title').textContent = title;
    error.textContent = '';
    body.innerHTML = markup;
    apply.hidden = !action;
    apply.textContent = action;
    apply.disabled = false;
    apply.onclick = null;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  $('#data-close').onclick = () => dialog.close();
  dialog.onclose = () => {
    if (dialog.open) return;
    body.replaceChildren();
    apply.onclick = null;
    snapshot = null;
    incomingWallets = [];
  };

  function render(s, hidden) {
    if (dialog.open && masked !== hidden) dialog.close();
    masked = hidden;
    const b = s.backup, { days, due, visible } = reminder(s);
    const latest = b.confirmed || s.lastBackup;
    $('#export-button').lastChild.textContent = b.pending ? 'Unduh lagi' : 'Unduh backup';
    const detail = b.changes ? `${b.changes} perubahan, termasuk ${b.added} transaksi baru` : `${s.transactions.length} transaksi · ${s.goals.length} target · ${s.schedules.length} jadwal`;
    $('#backup-chip').textContent = b.pending ? 'Unduhan belum dikonfirmasi' : !latest ? 'Belum ada backup' : due ? 'Waktunya backup' : b.since ? 'Ada perubahan' : b.confirmed ? 'Backup terkini' : 'Unduhan terakhir';
    $('#backup-status').textContent = latest ? `${timestamp(latest)} · ${days ? days + ' hari lalu' : 'Hari ini'}` : 'Simpan salinan pertama';
    $('#backup-detail').textContent = detail + (b.pending ? ` · Unduhan dimulai ${timestamp(b.pending)}` : '');
    $('#last-restore').textContent = b.restored ? `Terakhir dipulihkan ${timestamp(b.restored)}` : '';
    $('#reminders').checked = s.preferences.reminders;
    $('#backup-reminder').hidden = !visible;
    $('#reminder-note').textContent = `${latest ? 'Backup terakhir' : 'Perubahan pertama'} ${days} hari lalu. ${detail}.`;
    $('#data-count').textContent = `${s.transactions.length} transaksi · ${s.goals.length} target · ${s.schedules.length} jadwal`;
    $('#csv-export').disabled = hidden || !ready();
    $('#local-copy').disabled = !ready();
    $('#csv-info').textContent = hidden ? 'Tampilkan nominal untuk mengekspor' : 'Pilih periode, dompet, dan kategori';
    for (const id of ['export-button','backup-now','csv-import','import-button','scan-dupes','reminders','data-stats']) $(`#${id}`).disabled = !ready();
    if (dialog.open && snapshot && snapshot.backup.revision !== b.revision) fail(new Error('Data berubah. Buka ulang untuk meninjau data terbaru.'));
  }

  $('#reminders').onchange = async event => {
    const reminders = event.target.checked;
    try { await commit(s => ({ ...s, preferences:{ ...s.preferences, reminders } })); }
    catch (err) { event.target.checked = !reminders; toast(err.message); }
  };
  $('#snooze').onclick = async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate()+1);
    try { await commit(s => ({ ...s, backup:{ ...s.backup, snoozed:localDate(tomorrow) } })); toast('Saku akan mengingatkanmu besok.'); }
    catch (err) { toast(err.message); }
  };
  async function exportBackup() {
    const s = getState(), time = new Date().toISOString();
    try {
      backupFile(s,time);
      await commit(latest => {
        checkPreview(latest,s.backup.revision);
        return { ...latest, backup:{ ...latest.backup, pending:time } };
      });
      const revision = s.backup.revision + 1;
      if (await confirmAction('Backup sudah tersimpan?', 'Periksa file JSON di folder unduhan atau Files. Konfirmasi setelah file tersimpan agar pengingat dihitung dari hari ini.', 'Sudah tersimpan','Belum')) {
        await commit(latest => confirmSaved(latest,revision,time));
        toast('Backup dikonfirmasi.');
      } else toast('Unduhan belum dikonfirmasi. Kamu bisa mengunduh ulang kapan saja.');
    } catch (err) { toast(err.message); }
  }
  $('#export-button').onclick = $('#backup-now').onclick = exportBackup;

  async function checkStorage() {
    const storage = navigator.storage;
    const [info,persisted] = await Promise.all([storage?.estimate?.().catch(()=>null),storage?.persisted?.().catch(()=>null)]);
    const available = Number.isFinite(info?.usage) && info.quota > 0;
    const mb = n => (n/1048576).toLocaleString('id-ID',{maximumFractionDigits:1}) + ' MB';
    $('#storage-warning').hidden = !available || info.usage < info.quota * 0.9;
    const stats = $('#quota-info');
    if (stats) stats.textContent = (available ? `Perkiraan ruang situs: ${mb(Math.max(0,info.quota-info.usage))} tersisa dari ${mb(info.quota)}.` : 'Kuota situs tidak tersedia.') +
      ` Penyimpanan persisten: ${persisted == null ? 'tidak diketahui' : persisted ? 'aktif' : 'belum aktif'}. Tetap simpan backup JSON di luar Saku.`;
  }
  async function offerRecovery() {
    try {
      const copy = await loadRecovery();
      if (!copy) return;
      $('#rescue-copy').hidden = false;
      $('#rescue-copy').onclick = () => backupFile(copy.state,copy.time);
    } catch { /* The database itself may be unavailable. */ }
  }
  $('#local-copy').onclick = async () => {
    try {
      const initial = getState();
      const copy = await loadRecovery();
      checkPreview(getState(),initial.backup.revision);
      if (!copy) return open('Salinan lokal','<p>Belum ada salinan. Saku menyimpan satu salinan sebelum impor, pemulihan atau penghapusan duplikat. Salinan ikut hilang jika data situs dihapus.</p>');
      const next = restoreState(initial,{state:copy.state,hasProfile:true},'replace');
      open('Salinan lokal',`<p>Disimpan ${timestamp(copy.time)}. Pemulihan mengganti seluruh data, termasuk transaksi baru dan profil. Kondisi saat ini menjadi salinan lokal berikutnya.</p><button class="text-button" id="copy-download">Unduh salinan JSON</button><div id="impact"></div>`, 'Pulihkan salinan');
      $('#impact').innerHTML = comparison(next);
      $('#copy-download').onclick = () => backupFile(copy.state,copy.time);
      apply.onclick = () => savePreview(next,'Pulihkan salinan lokal?', 'Seluruh data akan kembali ke kondisi pada '+timestamp(copy.time)+'.','Pulihkan',true,true);
    } catch (err) { toast(err.message); }
  };
  $('#data-stats').onclick = () => {
    const s = getState(), bytes = new Blob([JSON.stringify(s)]).size;
    open('Informasi penyimpanan', `<div class="data-box"><b>${(bytes/1024).toLocaleString('id-ID',{maximumFractionDigits:1})} KB</b><p>Perkiraan ukuran data lokal, termasuk profil. File aplikasi offline dihitung terpisah.</p></div>
      ${Object.entries(types).map(([k,v])=>`<p>${v} · ${s.transactions.filter(r=>r.type===k).length}</p>`).join('')}<p>${s.wallets.length} akun · ${s.goals.length} target · ${s.schedules.length} jadwal</p>`);
    body.insertAdjacentHTML('beforeend','<p id="quota-info" role="status">Memeriksa kuota situs…</p>');
    checkStorage();
  };
  $('#csv-template').onclick = () => downloadCSV([], 'templat');
  $('#csv-export').onclick = () => {
    if (masked) return;
    open('Ekspor transaksi', `${filters(getState().wallets)}<div class="data-box" id="export-count"></div><p>Tanggal kosong mencakup semua waktu. Satu transfer ditulis dalam satu baris, termasuk biaya admin.</p>`, 'Unduh CSV');
    let rows = [];
    const update = () => {
      try {
        error.textContent = '';
        rows = snapshot.transactions.filter(predicate(snapshot.wallets));
        $('#export-count').textContent = `${rows.length} transaksi dipilih`;
        apply.disabled = !rows.length;
      } catch (err) { fail(err); }
    };
    $('.data-fields').onchange = update;
    update();
    apply.onclick = () => { if (!masked && rows.length) { downloadCSV(sortTransactions(rows),`transaksi-${localDate()}`); dialog.close(); } };
  };

  function pager(target, items, renderItem) {
    let page = 0;
    const draw = () => {
      const start = page * 15;
      target.innerHTML = items.slice(start,start+15).map(renderItem).join('') || '<p>Tidak ada catatan yang cocok.</p>';
      if (items.length <= 15) return;
      target.insertAdjacentHTML('beforeend', `<div class="data-actions"><button class="text-button" data-page="-1" ${page?'':'disabled'}>‹ Kembali</button><span>${page+1} / ${Math.ceil(items.length/15)}</span><button class="text-button" data-page="1" ${start+15>=items.length?'disabled':''}>Lanjut ›</button></div>`);
      for (const button of target.querySelectorAll('[data-page]')) button.onclick = () => { page += Number(button.dataset.page); draw(); target.scrollIntoView({block:'start'}); };
    };
    draw();
  }

  function comparison(next, file) {
    const states = [snapshot, ...(file ? [file.state] : []), next];
    const totals = states.map(s => summarize(s.transactions,s.openingBalances,s.wallets));
    const wallets = [...new Map(states.flatMap(s=>s.wallets.map(wallet=>[wallet.id,wallet]))).values()];
    const { names } = csvWallets(wallets);
    const line = (label, values) => `<div><b>${label}</b>${values.map(v=>`<span>${v}</span>`).join('')}</div>`;
    return `<section class="compare" style="--cols:${states.length}">${line('Data',file?['Saat ini','File','Hasil']:['Saat ini','Hasil'])}
      ${line('Transaksi',states.map(s=>s.transactions.length))}${line('Target',states.map(s=>s.goals.length))}${line('Jadwal',states.map(s=>s.schedules.length))}
      ${wallets.map(w=>line(html(names.get(w.id)), states.map((s,i)=>rupiah(totals[i].wallets.find(item=>item.id===w.id)?.balance || 0)))).join('')}${line('Total',totals.map(t=>rupiah(t.balance)))}</section>`;
  }

  async function savePreview(next, title, message, button, restored = false, profile = false) {
    if (!await confirmAction(title,message+' Satu salinan kondisi saat ini akan menggantikan salinan lokal sebelumnya.',button)) return;
    apply.disabled = true;
    try {
      const revision = snapshot.backup.revision;
      await commit(latest => {
        checkPreview(latest,revision);
        return restored ? { ...next, backup:{ ...latest.backup, pending:null, restored:new Date().toISOString() } } : next;
      }, {keepCopy:true});
      checkStorage();
      say(`Data tersimpan. Sekarang ada ${next.transactions.length} transaksi.`);
      if (profile) afterProfile();
    } catch (err) { fail(err); }
  }

  $('#scan-dupes').onclick = () => {
    const groups = duplicateGroups(sortTransactions(getState().transactions));
    open('Periksa duplikat', `<div class="data-box"><b>${groups.length} kelompok mirip</b><p>${groups.length ? 'Tanggal, jenis, dompet dan nominal sama. Centang hanya catatan yang ingin dihapus. Biarkan kosong untuk mempertahankan keduanya.' : 'Seluruh riwayat sudah diperiksa.'}</p></div><div id="scan-list"></div><div id="impact"></div>`, 'Hapus pilihan');
    apply.hidden = !groups.length;
    apply.disabled = true;
    if (!groups.length) return;
    const remove = new Set();
    const rows = groups.flatMap((group,i)=>group.map(row=>({ row, group:i+1 })));
    pager($('#scan-list'), rows, ({row,group})=>`<label class="review-row"><input type="checkbox" value="${row.id}" ${remove.has(row.id)?'checked':''}><span><b>Kelompok ${group} · ${timestamp(row.createdAt)}</b>${rowText(row)}</span></label>`);
    let next;
    $('#scan-list').onchange = ({target}) => {
      if (target.checked) remove.add(target.value); else remove.delete(target.value);
      next = { ...snapshot, transactions:snapshot.transactions.filter(r=>!remove.has(r.id)) };
      $('#impact').innerHTML = remove.size ? comparison(next) : '';
      apply.textContent = `Hapus ${remove.size} pilihan`;
      apply.disabled = !remove.size;
    };
    apply.onclick = () => savePreview(next,'Hapus catatan terpilih?',`${remove.size} transaksi akan dihapus. Saldo, anggaran dan progres target akan dihitung ulang.`,'Hapus');
  };

  function mapFile(csv) {
    open('Cocokkan kolom', `<p>${csv.lines.length} baris · Kolom bertanda * wajib diisi. Gunakan CSV UTF-8 dari Excel atau Sheets.</p>
      <p>Untuk penyesuaian saldo, isi Nominal dan Perubahan saldo. Contoh untuk pengurangan Rp500, gunakan 500 dan -500.</p>
      <div class="data-fields" id="mapping">${Object.entries(columns).map(([key, title])=>`<label class="field">${title[0]}${['date','wallet','amount','type'].includes(key)?' *':''}<select data-map="${key}"><option value="-1">Abaikan</option>${csv.headers.map((h,i)=>`<option value="${i}" ${csv.mapping[key]===i?'selected':''}>${i+1}. ${html(h)}</option>`).join('')}</select></label>`).join('')}
      <label class="field">Urutan tanggal<select id="csv-dates"><option value="">TTTT-BB-HH</option><option value="dmy">Hari / Bulan / Tahun</option><option value="mdy">Bulan / Hari / Tahun</option></select></label>
      <label class="field">Format angka<select id="csv-numbers"><option value="">Rupiah bulat (10000)</option><option value="id">Indonesia (10.000,00)</option><option value="en">Inggris (10,000.00)</option></select></label></div>
      <div id="aliases" class="data-fields"></div><div class="data-box" id="map-sample"></div>`, 'Tinjau transaksi');
    const aliases = new Map();
    let inputs;
    function update() {
      error.textContent = '';
      $('#map-sample').textContent = '';
      try {
        const mapping = Object.fromEntries([...body.querySelectorAll('[data-map]')].map(el=>[el.dataset.map,Number(el.value)]));
        const result = mapCSV(csv,mapping,{dates:$('#csv-dates').value,numbers:$('#csv-numbers').value,aliases,wallets:snapshot.wallets});
        inputs = result.inputs;
        const first = inputs.find(item=>item.row);
        $('#map-sample').innerHTML = `<b>${inputs.filter(i=>i.row).length} dari ${inputs.length} baris valid</b><p>${first ? `Contoh baris ${first.line} · ${rowText(first.row)}` : html(inputs[0].error)}</p>`;
        for (const [key, field] of result.unknown) {
          if (aliases.has(key) || aliases.size >= 100) continue;
          aliases.set(key,'');
          const label = document.createElement('label');
          label.className = 'field';
          label.innerHTML = `${columns[field.key][0]} · ${html(field.value || '(kosong)')}<select><option value="">Lewati baris</option>${['wallet','toWallet'].includes(field.key) ? walletOptions(field.options) : options(field.options)}</select>`;
          label.querySelector('select').onchange = e => { aliases.set(key,e.target.value); update(); };
          $('#aliases').append(label);
        }
        apply.disabled = false;
      } catch (err) { fail(err); }
    }
    $('#mapping').onchange = () => { aliases.clear(); $('#aliases').replaceChildren(); update(); };
    update();
    apply.onclick = () => {
      try { checkPreview(getState(),snapshot.backup.revision); preview(inputs,null,csv); }
      catch (err) { fail(err); }
    };
  }

  function preview(inputs, file, csv) {
    const s = getState();
    incomingWallets = (file?.state.wallets || []).filter(wallet=>!s.wallets.some(current=>current.id===wallet.id));
    const rows = file?.state.transactions || [];
    const incoming = new Map(rows.map(r=>[r.id,r]));
    const missing = s.transactions.filter(r=>!incoming.has(r.id));
    const dates = rows.map(r=>r.date).sort();
    const stats = Object.entries(types).map(([k,v])=>`${rows.filter(r=>r.type===k).length} ${v.toLowerCase()}`).join(' · ');
    open(file ? 'Pratinjau backup' : 'Pratinjau CSV', `${file ? `<div class="data-box"><b>Backup v${file.version} · ${file.exportedAt ? timestamp(file.exportedAt) : 'Tanggal tidak tersedia'}</b>
      <p>${dates.length?`${dateLabel(dates[0])} – ${dateLabel(dates.at(-1))}`:'Tanpa transaksi'}</p><p>${stats}</p>
      <p>${file.hasProfile ? `Profil ${html(file.state.preferences.name || 'tanpa nama')} · ${file.state.preferences.photo?'Dengan foto':'Tanpa foto'}`:'Profil perangkat dipertahankan'}</p>
      ${file.version===1?'<p>Catatan versi 1 masuk ke Cash. Periksa dompet setelah pemulihan.</p>':''}</div>
      <label class="field">Cara pemulihan<select id="restore-mode"><option value="merge">Gabungkan transaksi</option><option value="select">Pilih transaksi tertentu</option><option value="replace">Ganti seluruh data</option>${file.hasProfile?'<option value="profile">Pulihkan profil dan preferensi saja</option>':''}</select></label>` : '<button class="text-button" id="back-map">‹ Ubah pencocokan kolom</button>'}
      <div id="replace-note" hidden><p class="data-warning" id="replace-warning"></p><details><summary>Catatan yang hanya ada di perangkat</summary><div id="missing-rows"></div></details><button id="save-copy" class="text-button">Unduh salinan data saat ini</button></div>
      <div id="merge-options"><p>Target, jadwal dan profil perangkat tetap dipakai. Saldo awal akun baru ikut dipulihkan bersama transaksi terpilih; saldo akun yang sudah ada tetap dipakai.${file?' Pindah perangkat? Pilih Ganti seluruh data untuk memulihkan semuanya.':''}</p><div class="data-fields" id="goal-mapping"></div>
        <details id="data-filter"><summary>Saring transaksi</summary>${filters([...s.wallets,...incomingWallets])}</details>
      <div id="counts" class="data-box"></div><label class="field">Tampilkan<select id="d-status"><option value="">Semua status</option>${Object.entries(labels).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
      <div class="data-actions"><button class="text-button" id="choose-new">Pilih yang baru</button><button class="text-button" id="clear-choice">Kosongkan pilihan</button></div>
      <div id="review-list"></div></div><div id="impact"></div>`, 'Lanjutkan');
    const goals = new Set(s.goals.map(g=>g.id)), links = new Map();
    let items, visible, mode, next, count;
    const selected = new Set();
    function impact() {
      error.textContent = '';
      $('#impact').replaceChildren();
      try {
        const chosen = visible.filter(i=>selected.has(i));
        count = chosen.length;
        const merging = mode === 'merge' || mode === 'select';
        next = restoreState(s,file,merging ? 'merge' : mode,chosen);
        $('#impact').innerHTML = comparison(next,file);
        apply.disabled = merging && !count;
        apply.textContent = merging ? `${file?'Gabungkan':'Impor'} ${count} transaksi` : mode==='profile' ? 'Pulihkan profil' : 'Ganti seluruh data';
      } catch (err) { fail(err); }
    }
    function list() {
      try {
        const test = predicate([...snapshot.wallets,...incomingWallets]);
        const status = $('#d-status').value;
        visible = items.filter(item=>!item.row || test(item.row));
        $('#counts').textContent = Object.entries(labels).map(([k,v])=>`${v} ${visible.filter(i=>i.status===k).length}`).join(' · ');
        pager($('#review-list'),visible.filter(item=>!status || item.status===status), item=>{
          const { row, match, line, status, index } = item;
          const title = `Baris ${line} · ${labels[status]}`;
          const locked = status === 'same' || status === 'error';
          const extra = status === 'conflict' ? ' · Centang untuk mengganti versi perangkat' : status === 'similar' ? ' · Centang untuk tetap menambahkan' : '';
          return `<label class="review-row"><input type="checkbox" data-index="${index}" ${selected.has(item)?'checked':''} ${locked?'disabled':''}><span><b>${title}${extra}</b>${item.error?html(item.error):rowText(row)}${match && !locked?`<small>${item.inFile?'Di file':'Di perangkat'} · ${rowText(match)}</small>`:''}</span></label>`;
        });
        impact();
      } catch (err) { fail(err); }
    }
    function reset() {
      mode = file ? $('#restore-mode').value : 'merge';
      $('#merge-options').hidden = ['replace','profile'].includes(mode);
      $('#replace-note').hidden = mode !== 'replace';
      $('#data-filter').open = mode==='select';
      selected.clear();
      items = reviewRows(s,inputs.map(i=>{
        const id = i.row?.goalId;
        if (!id || goals.has(id)) return i;
        if (!links.get(id)) return { ...i, error:'Pilih target yang sesuai atau lewati baris ini.' };
        return { ...i, row:{ ...i.row,goalId:links.get(id) } };
      }));
      items.forEach((item,index)=>{ item.index = index; if (mode==='merge' && item.status==='new') selected.add(item); });
      if ($('#merge-options').hidden) { visible = []; impact(); } else list();
    }
    for (const {row} of inputs) {
      const id = row?.goalId;
      if (!id || goals.has(id) || links.has(id) || links.size>=500) continue;
      links.set(id,'');
      const label = document.createElement('label');
      label.className = 'field';
      label.innerHTML = `Target · ${html(file?.state.goals.find(g=>g.id===id)?.name || id)}<select><option value="">Lewati transaksi</option>${s.goals.map(g=>`<option value="${g.id}">${html(g.name)}</option>`).join('')}</select>`;
      label.querySelector('select').onchange = e => { links.set(id,e.target.value); reset(); };
      $('#goal-mapping').append(label);
    }
    if (file) {
      $('#restore-mode').onchange = reset;
      const conflicts = reviewRows(s,inputs).filter(item=>item.status==='conflict').length;
      $('#replace-warning').textContent = `Seluruh catatan, saldo awal, target dan jadwal akan diganti. ${missing.length} transaksi hanya ada di perangkat dan akan hilang. ${conflicts ? `${conflicts} transaksi berbeda akan ditimpa. ` : ''}${file.hasProfile?'Profil dan preferensi juga diganti.':''}`;
      pager($('#missing-rows'),missing,r=>`<p>${rowText(r)}</p>`);
      $('#save-copy').onclick = () => backupFile(s,new Date().toISOString());
    } else $('#back-map').onclick = () => mapFile(csv);
    $('#data-filter').onchange = $('#d-status').onchange = list;
    $('#review-list').onchange = ({target}) => {
      const item = items[Number(target.dataset.index)];
      if (target.checked) selected.add(item); else selected.delete(item);
      impact();
    };
    $('#choose-new').onclick = () => { visible.filter(i=>i.status==='new').forEach(i=>selected.add(i)); list(); };
    $('#clear-choice').onclick = () => { selected.clear(); list(); };
    reset();
    apply.onclick = () => {
      const full = mode==='replace', profile = mode==='profile';
      const message = full ? $('#replace-warning').textContent : profile ? 'Profil, foto dan preferensi akan diganti. Semua transaksi dipertahankan.' : `${count} transaksi dipilih. Konflik yang dicentang akan mengganti versi perangkat. Baris lain dilewati.`;
      return savePreview(next,full?'Ganti seluruh data?':profile?'Pulihkan profil?':'Simpan pilihan?',message,full?'Ganti & pulihkan':'Simpan',!!file,profile || (full && file.hasProfile));
    };
  }

  const loading = $('#import-status');
  function fileInput(button, input, json) {
    $(button).onclick = () => $(input).click();
    $(input).onchange = async ({target}) => {
      const file = target.files[0];
      target.value = '';
      if (!file || !loading.hidden) return;
      try {
        checkImportSize(file.size, json ? 'json' : 'csv');
        if (!json && /\.xlsx?$/i.test(file.name)) throw new Error('Simpan lembar Excel sebagai CSV UTF-8 terlebih dahulu.');
        loading.hidden = false;
        loading.textContent = 'Membaca dan memeriksa file…';
        loading.scrollIntoView({block:'nearest'});
        const text = await file.text();
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        if (dialog.open || $('#view-data').hidden || document.querySelector('dialog[open]')) throw Error('Pilih kembali file dari Data & backup.');
        if (!json) return mapFile(parseCSV(text));
        const backup = readBackup(text);
        preview(backup.state.transactions.map((row,i)=>({row,line:i+1})),backup);
      } catch (err) { toast(err.message); }
      finally { loading.hidden = true; loading.textContent = ''; }
    };
  }
  fileInput('#import-button','#import-file',true);
  fileInput('#csv-import','#csv-file',false);
  return { render, checkStorage, offerRecovery };
}
