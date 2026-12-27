import { ACCENTS, AVATARS, HOME_SECTIONS, WALLETS, greeting, preferences, providerOf } from './domain.js';

const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const dialog = $('#settings-dialog');
const form = $('#settings-form');
const fields = form.elements;
const escapeText = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const titles = { profile: 'Profil saya', theme: 'Tampilan & tema', home: 'Sesuaikan Beranda', mascot: 'Maskot Saku', defaults: 'Preferensi transaksi' };
const sections = Object.fromEntries([...document.querySelectorAll('[data-home]')].map(el => [el.dataset.home, el]));
let current = preferences(), panel, photo, layout, upload = 0;

function theme({ mode, accent, motion }) {
  root.dataset.theme = (mode === 'system' ? systemDark.matches : mode === 'dark') ? 'dark' : 'light';
  root.dataset.accent = accent;
  root.dataset.motion = (motion === 'system' ? reduced.matches : motion === 'minimal') ? 'minimal' : 'active';
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--sky-top').trim();
  const toggle = $('.theme-toggle');
  toggle.title = root.dataset.theme === 'dark' ? 'Mode terang' : 'Mode gelap';
  toggle.setAttribute('aria-label', toggle.title);
}
const previewTheme = () => theme(dialog.open && panel === 'theme' ? Object.fromEntries(new FormData(form)) : current);
systemDark.addEventListener('change', previewTheme);
reduced.addEventListener('change', previewTheme);

function pocket(face) {
  const eyes = { wink: 'M22 39l5 1m13-3v3', happy: 'M21 40q3-6 6 0m10 0q3-6 6 0' };
  return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><g transform="rotate(-7 32 32)">
    <path fill="#174b40" d="M6 24Q32 10 58 24L54 41H10Z"/><circle cx="33" cy="19" r="13" fill="#f4b54b"/><circle cx="33" cy="19" r="10" stroke="#fff0aa" stroke-width="2"/><path stroke="#fff0aa" stroke-width="2.5" d="M33 13v12"/>
    <path fill="#91d6b5" stroke="#34755f" d="M6 24Q32 35 58 24V41C58 63 6 63 6 41Z"/><path stroke="#48856c" stroke-dasharray="2 2" d="M9 29Q32 39 55 29V41C55 59 9 59 9 41Z"/>
    ${face === 'cool' ? '<path fill="#184639" d="M16 36h32v3h-2q-5 12-12 0h-4q-7 12-12 0h-2Z"/>' : `<path stroke="#174b40" stroke-width="2.7" stroke-linecap="round" d="${eyes[face] || 'M24 38v2m16-2v2'}"/>`}
    <path stroke="#174b40" stroke-width="2.4" stroke-linecap="round" d="M26 45q6 ${face === 'happy' ? 10 : 6} 12 0"/></g></svg>`;
}

function avatar(target, p) {
  if (p.avatar === 'initials') {
    target.textContent = p.name.split(' ').slice(0, 2).map(word => Array.from(word)[0]).join('').toLocaleUpperCase('id-ID') || 'S';
  } else if (p.avatar === 'photo' && p.photo) {
    const image = new Image();
    image.alt = '';
    image.onerror = () => { if (target.contains(image)) target.innerHTML = pocket('smile'); };
    image.src = p.photo;
    target.replaceChildren(image);
  } else target.innerHTML = pocket(p.avatar);
}

function profilePreview() {
  const p = preferences({ name: fields.namedItem('name').value, avatar: fields.avatar.value, photo });
  $('#greeting-preview').textContent = greeting(p.name);
  avatar($('#avatar-preview'), p);
  avatar($('#avatar-options [value=initials] + span'), { ...p, avatar: 'initials' });
  const radio = $('#avatar-options [value=photo]');
  radio.parentElement.hidden = !photo;
  radio.disabled = !photo;
  if (photo) avatar(radio.nextElementSibling, { avatar: 'photo', photo });
  else radio.nextElementSibling.replaceChildren();
}

async function compressPhoto(file) {
  if (file.size > 20 * 1024 * 1024) throw new Error('Pilih foto berukuran maksimal 20 MB.');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 256, 256);
    const w = image.naturalWidth, h = image.naturalHeight, side = Math.min(w, h);
    ctx.drawImage(image, (w - side) / 2, (h - side) / 2, side, side, 0, 0, 256, 256);
    const data = canvas.toDataURL('image/jpeg', .82);
    if (!preferences({ avatar: 'photo', photo: data }).photo) throw new Error();
    return data;
  } catch { throw new Error('Foto tidak bisa dibaca. Coba foto JPG atau PNG lain.'); }
  finally { URL.revokeObjectURL(url); }
}

const sectionOptions = $('#section-options');
// Only substitute the previous factory layout at display time. Never rewrite a saved backup on load.
function displayOrder(p) {
  return p.order.join(',') === 'actions,insight,plans,wallets,budget,recent' && !p.hidden.length
    ? Object.keys(HOME_SECTIONS) : p.order;
}
function listSections(p) {
  sectionOptions.innerHTML = displayOrder(p).map(key => `<div data-key="${key}">
    <span class="handle" aria-hidden="true">⠿</span><label><input type="checkbox" ${p.hidden.includes(key) ? '' : 'checked'}>${HOME_SECTIONS[key]}</label>
    <button type="button" data-step="-1" aria-label="Naikkan ${HOME_SECTIONS[key]}">↑</button><button type="button" data-step="1" aria-label="Turunkan ${HOME_SECTIONS[key]}">↓</button></div>`).join('');
  updateArrows();
}
function updateArrows() {
  for (const row of sectionOptions.children) {
    row.querySelector('[data-step="-1"]').disabled = !row.previousElementSibling;
    row.querySelector('[data-step="1"]').disabled = !row.nextElementSibling;
  }
}
sectionOptions.onclick = event => {
  const step = Number(event.target.dataset.step);
  if (!step) return;
  const row = event.target.parentElement;
  if (step < 0) row.previousElementSibling.before(row);
  else row.nextElementSibling.after(row);
  updateArrows();
  (event.target.disabled ? row.querySelector('button:enabled') : event.target).focus({ preventScroll: true });
};
sectionOptions.onpointerdown = event => {
  if (!event.target.matches('.handle') || !event.isPrimary) return;
  const row = event.target.parentElement;
  sectionOptions.setPointerCapture(event.pointerId);
  row.classList.add('moving');
  sectionOptions.onpointermove = e => {
    const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-key]');
    if (!over || over === row) return;
    dialog.dataset.dirty = 'true';
    if (e.clientY > row.getBoundingClientRect().bottom) over.after(row);
    else over.before(row);
    updateArrows();
  };
  sectionOptions.onlostpointercapture = () => { row.classList.remove('moving'); sectionOptions.onpointermove = null; };
};
$('#home-reset').onclick = () => listSections(preferences());

function mascotPreview() {
  const value = fields.mascot.value;
  $('#mascot-demo').innerHTML = value === 'off' ? 'Maskot disembunyikan' : (value === 'dynamic' ? ['wink','smile','happy'] : ['smile']).map(pocket).join('');
}
let openedPreferences;
function openSettings(key) {
  openedPreferences = current;
  panel = key;
  $('#settings-title').textContent = titles[key];
  $('#settings-error').textContent = '';
  for (const group of form.querySelectorAll('fieldset')) group.hidden = group.disabled = group.dataset.panel !== key;
  for (const name of ['name', 'avatar', 'mode', 'accent', 'motion', 'mascot', 'wallet', 'quick', 'visibility']) fields.namedItem(name).value = current[name];
  photo = current.photo;
  profilePreview();
  listSections(current);
  mascotPreview();
  dialog.showModal();
  dialog.scrollTop = 0;
}

export function setupPersonalization({ commit, toast, getWallets = () => WALLETS }) {
  const toggle = $('.theme-toggle');
  toggle.onclick = async () => {
    if (toggle.disabled) return;
    toggle.disabled = true;
    const before = current.mode;
    const mode = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      await commit(latest => {
        if (latest.preferences.mode !== before) throw Error('Tema berubah di jendela lain. Coba lagi.');
        return { ...latest, preferences: { ...latest.preferences, mode } };
      });
    } catch (error) { toast(error.message); }
    finally { toggle.disabled = false; }
  };
  const options = (values, key, content) => Object.entries(values).map(([id, label]) => `<label><input type="radio" name="${key}" value="${id}"><span>${content(id)}</span>${label}</label>`).join('');
  $('#avatar-options').innerHTML = options({ ...AVATARS, initials: 'Inisial', photo: 'Foto' }, 'avatar', pocket);
  $('#accent-options').innerHTML = options(ACCENTS, 'accent', id => `<i data-accent="${id}"></i>`);
  const walletOptions = () => {
    const wallets=getWallets().filter(wallet=>!wallet.archived);
    return '<option value="last">Terakhir digunakan</option>' + wallets.map(wallet => `<option value="${escapeText(wallet.id)}">${escapeText(walletLabel(wallet,wallets))}</option>`).join('');
  };
  fields.wallet.innerHTML = walletOptions();
  for (const button of document.querySelectorAll('[data-settings]')) button.onclick = () => openSettings(button.dataset.settings);
  dialog.onclose = () => {
    upload++;
    photo = '';
    $('#avatar-preview').replaceChildren();
    $('#avatar-options [value=photo] + span').replaceChildren();
    $('#settings-save').disabled = false;
    theme(current);
  };
  form.oninput = () => {
    if (panel === 'profile') profilePreview();
    if (panel === 'theme') previewTheme();
    if (panel === 'mascot') mascotPreview();
  };
  $('#choose-photo').onclick = () => $('#photo-file').click();
  $('#photo-file').onchange = async event => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    const token = ++upload;
    $('#settings-save').disabled = true;
    $('#settings-error').textContent = '';
    try {
      const data = await compressPhoto(file);
      if (upload !== token) return;
      photo = data;
      fields.avatar.value = 'photo';
      profilePreview();
    } catch (error) { if (upload === token) $('#settings-error').textContent = error.message; }
    finally { if (upload === token) $('#settings-save').disabled = false; }
  };
  form.onsubmit = async event => {
    event.preventDefault();
    if ($('#settings-save').disabled) return;
    const patch = Object.fromEntries(new FormData(form));
    if (panel === 'profile') patch.photo = photo;
    if (panel === 'home') {
      const rows = [...sectionOptions.children];
      patch.order = rows.map(row => row.dataset.key);
      patch.hidden = rows.filter(row => !row.querySelector('input').checked).map(row => row.dataset.key);
    }
    $('#settings-save').disabled = true;
    try {
      await commit(latest => {
        if (Object.keys(patch).some(key=>JSON.stringify(latest.preferences[key]) !== JSON.stringify(openedPreferences[key]))) throw Error('Pengaturan sudah berubah. Tutup dan buka ulang untuk memeriksanya.');
        return { ...latest, preferences: { ...latest.preferences, ...patch } };
      });
      dialog.close();
      toast('Pengaturan tersimpan.');
    } catch (error) { $('#settings-error').textContent = error.message; }
    finally { $('#settings-save').disabled = false; }
  };
  const status = $('#offline-status');
  const sync = () => { $('#settings-offline').textContent = status.textContent; };
  new MutationObserver(sync).observe(status, { childList: true });
  sync();
}

function walletLabel(wallet, wallets) {
  return wallets.filter(item=>item.name===wallet.name).length>1
    ? `${wallet.name} · ${providerOf(wallet.provider)?.name || wallet.provider} · ${wallet.id}`
    : wallet.name;
}

export function renderPersonalization(p, wallets = WALLETS) {
  current = p;
  const active=wallets.filter(wallet=>!wallet.archived);
  const selected = fields.wallet.value;
  fields.wallet.innerHTML = '<option value="last">Terakhir digunakan</option>' + active.map(wallet => `<option value="${escapeText(wallet.id)}">${escapeText(walletLabel(wallet,active))}</option>`).join('');
  if (dialog.open && (selected === 'last' || active.some(w=>w.id===selected))) fields.wallet.value = selected;
  previewTheme();
  $('#greeting').textContent = greeting(p.name);
  const useMascot = p.avatar === 'smile' && p.mascot !== 'off';
  $('.welcome .pocket').style.display = useMascot ? 'block' : 'none';
  $('.profile-picture').hidden = useMascot;
  if (!useMascot) avatar($('.profile-picture'), p);
  avatar($('.profile-card .avatar'), p);
  $('#profile-title').textContent = p.name || 'Profil saya';
  const label = key => [...fields[key].options].find(option => option.value === p[key]).text;
  $('#theme-label').textContent = `${ACCENTS[p.accent]} · ${label('mode')}`;
  $('#home-label').textContent = `${p.order.length - p.hidden.length} dari ${p.order.length} bagian ditampilkan`;
  $('#mascot-label').textContent = label('mascot');
  $('#defaults-label').textContent = `Tombol + · ${label('quick')}`;
  root.dataset.mascot = p.mascot;
  const nextLayout = JSON.stringify([p.order, p.hidden]);
  if (nextLayout === layout) return;
  layout = nextLayout;
  const order = displayOrder(p);
  const first = order.find(key => !p.hidden.includes(key));
  $('.overview-grid').classList.toggle('solo', first !== 'actions');
  for (const key of order) {
    const section = sections[key];
    section.hidden = p.hidden.includes(key);
    $(key === 'actions' && key === first ? '.overview-grid' : '#home-sections').append(section);
  }
}

export function setExpression(summary, hasRecords, celebration) {
  const groups = summary.groups.filter(g => g.id !== 'savings');
  const mood = current.mascot !== 'dynamic' ? 'smile' : celebration || (!hasRecords ? 'sleep'
    : groups.some(g => g.remaining < 0) ? 'sad' : groups.some(g => g.allocated && g.used / g.allocated >= .85) ? 'worry' : 'smile');
  const faces = {
    smile: 'M51 66v3m28-3v3m-22 5q8 8 16 0', sleep: 'M47 68q4 4 8 0m20 0q4 4 8 0M62 78h6',
    happy: 'M46 68q5-8 10 0m18 0q5-8 10 0M57 74q8 14 16 0Z', celebrate: 'M45 66h12m-6-6v12m22-6h12m-6-6v12M56 75q9 15 18 0Z',
    worry: 'M51 67v3m28-3v3M59 78h12M47 62l6-2m24 0 6 2', sad: 'M51 67v3m28-3v3M57 81q8-10 16 0M47 62l6-3m24 0 6 3',
  };
  $('.pocket g path:last-child').setAttribute('d', faces[mood]);
}
