'use strict';
const $ = id => document.getElementById(id);
const kategoriler = (window.FILO || { kategoriler: [] }).kategoriler;
const araclar = kategoriler.flatMap(k => k.araclar.map(a => ({ ...a, kategori: k.kod })));
const sayi = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 });
const metre = n => sayi.format(n) + '\u00a0m';
const sirala = new Intl.Collator('tr', { numeric: true }).compare;
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
const telefon = matchMedia('(max-width: 860px)');
const yerelDosya = location.protocol === 'file:';

function oge(ad, ozellik = {}, ...cocuk) {
  const e = Object.assign(document.createElement(ad), ozellik);
  e.append(...cocuk);
  return e;
}

/* Telefonda çapraz, masaüstünde yandan görünüş */
function aracResmi(v) {
  const img = oge('img', { alt: '', loading: 'lazy', decoding: 'async' });
  img.width = Math.round(v.olcu[2] * 80);
  img.height = Math.round(v.olcu[1] * 80);
  img.src = `${v.resim || v.capraz}?v=${v.surum}`;
  const p = oge('picture');
  if (v.capraz) p.append(oge('source', { media: telefon.media, srcset: `${v.capraz}?v=${v.surum}` }));
  p.append(img);
  return p;
}

/* ---------------------------------------------------------------- galeri */
let kategori = kategoriler[0]?.kod;
let liste = [];

/* Üst satırdaki süzgeçler. Boş değer "hepsi" demektir. */
const suzmeler = [
  { alan: 'marka', ad: 'Marka', hepsi: 'Tüm markalar', uyar: (a, d) => a.marka === d },
  { alan: 'uzunluk', ad: 'Uzunluk', hepsi: 'Tüm uzunluklar',
    secenek: [['0-10', '10 m altı'], ['10-15', '10–15 m'], ['15-999', '15 m ve üstü']],
    uyar: (a, d) => { const [alt, ust] = d.split('-').map(Number); return a.uzunluk >= alt && a.uzunluk < ust; } },
  { alan: 'yakit', ad: 'Yakıt', hepsi: 'Tüm yakıtlar', uyar: (a, d) => a.yakit === d },
  { alan: 'sira', ad: 'Sırala', secenek: [['', 'Kısadan uzuna'], ['marka', 'Markaya göre']] },
];
const secim = {};

/* Seçili süzgeçlere uyan araçlar. haric: sayımı yapılan süzgecin kendisi */
const uyanlar = haric => araclar.filter(a => a.kategori === kategori
  && suzmeler.every(s => s === haric || !s.uyar || !secim[s.alan] || s.uyar(a, secim[s.alan])));

function suzmeKur(s) {
  s.yazi = oge('span');
  s.dugme = oge('button', { type: 'button' }, s.yazi);
  s.menu = oge('div', { className: 'menu', id: `menu-${s.alan}`, popover: 'auto', role: 'menu' });
  s.menu.setAttribute('aria-label', s.ad);
  s.dugme.setAttribute('aria-haspopup', 'menu');
  s.dugme.popoverTargetElement = s.menu;
  s.menu.addEventListener('beforetoggle', e => {
    if (e.newState !== 'open') return;
    menuDoldur(s);
    // Masaüstünde düğmenin altına açılır, telefonda konumu stil.css verir (alttan panel)
    const k = s.dugme.getBoundingClientRect();
    s.menu.style.setProperty('--ust', `${k.bottom + scrollY + 6}px`);
    s.menu.style.setProperty('--sag', `${Math.max(12, document.documentElement.clientWidth - k.right - 12)}px`);
  });
  s.menu.addEventListener('toggle', e => {
    if (e.newState === 'open') s.menu.querySelector('[aria-checked=true]')?.focus({ preventScroll: true });
  });
  s.menu.addEventListener('keydown', e => {
    const yon = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!yon) return;
    e.preventDefault();
    const hepsi = [...s.menu.querySelectorAll('button:enabled')];
    hepsi[(hepsi.indexOf(document.activeElement) + yon + hepsi.length) % hepsi.length].focus();
  });
  return oge('div', { className: `suzme s-${s.alan}` }, s.dugme, s.menu);
}

function menuDoldur(s) {
  const bu = s.uyar && uyanlar(s);
  const satirlar = s.uyar ? [['', s.hepsi], ...s.degerler] : s.degerler;
  s.menu.replaceChildren(oge('p', { textContent: s.ad }), ...satirlar.map(([d, yazi]) => {
    const b = oge('button', { type: 'button' }, oge('span', { textContent: yazi }));
    b.setAttribute('role', 'menuitemradio');
    b.setAttribute('aria-checked', (secim[s.alan] || '') === d);
    if (bu) {
      const adet = d ? bu.filter(a => s.uyar(a, d)).length : bu.length;
      b.append(oge('small', { textContent: adet }));
      b.disabled = !adet;
    }
    b.onclick = () => { secim[s.alan] = d; s.menu.hidePopover(); ciz(); };
    return b;
  }));
}

function kategoriSec(kod) {
  kategori = kod;
  const bu = araclar.filter(a => a.kategori === kod);
  for (const s of suzmeler) {
    if (s.uyar) secim[s.alan] = '';
    s.degerler = s.secenek || [...new Set(bu.map(a => a[s.alan]).filter(Boolean))].sort(sirala).map(d => [d, d]);
    // Tek seçeneği olan süzgeç işe yaramaz, gizlenir
    s.dugme.parentElement.hidden = !!s.uyar && s.degerler.filter(([d]) => bu.some(a => s.uyar(a, d))).length < 2;
  }
  for (const b of $('kategoriler').children) b.setAttribute('aria-pressed', b.dataset.kod === kod);
  ciz();
}

function kart(a) {
  const v = a.varyantlar[0];
  const li = oge('li');
  li.style.setProperty('--uz', a.uzunluk || 12);
  const baslik = oge('h2', {}, oge('span', { textContent: a.marka }), a.ad);
  if (!v) {
    li.append(oge('div', { className: 'bekleyen' },
      oge('div', { className: 'arac', textContent: 'Yakında' }), baslik,
      oge('p', { textContent: '3D modeli hazırlanıyor' })));
    return li;
  }
  const arac = oge('div', { className: 'arac' });
  if (v.resim || v.capraz) arac.append(aracResmi(v));
  const ek = [a.yakit, a.varyantlar.length > 1 && `${a.varyantlar.length} görünüm`].filter(Boolean).join(', ');
  li.append(oge('a', { href: `#/${a.kod}` }, arac,
    oge('div', { className: 'olcu' }, oge('span', { textContent: metre(a.uzunluk) })), baslik));
  if (ek) li.firstChild.append(oge('p', { textContent: ek }));
  return li;
}

function ciz() {
  liste = uyanlar();
  const ada = (a, b) => sirala(`${a.marka} ${a.ad}`, `${b.marka} ${b.ad}`);
  const boya = (a, b) => (a.uzunluk || 999) - (b.uzunluk || 999);
  liste.sort(secim.sira === 'marka' ? (a, b) => ada(a, b) || boya(a, b) : (a, b) => boya(a, b) || ada(a, b));
  $('park').replaceChildren(...liste.map(kart));
  for (const s of suzmeler) {
    const d = secim[s.alan] || '';
    const deger = s.degerler.find(x => x[0] === d)?.[1];
    s.yazi.textContent = s.uyar && deger || s.ad;       // sıralama süzgeç değil, adı hep aynı kalır
    s.dugme.classList.toggle('secili', !!s.uyar && !!d);
    s.dugme.setAttribute('aria-label', deger ? `${s.ad}: ${deger}` : s.ad);
  }
  $('sonuc').textContent = `${liste.length} araç gösteriliyor`;
  olcekle();
  basaDon();
}

/* Telefonda süzgeç üstte sabit durur, liste değişince başından gösterilir */
function basaDon() {
  if (!telefon.matches || $('galeri').hidden) return;
  const ust = $('park').getBoundingClientRect().top + scrollY - document.querySelector('.suzgec').offsetHeight - 16;
  if (scrollY > ust) scrollTo(0, Math.max(0, ust));
}

function olcekle() {
  const bu = araclar.filter(a => a.kategori === kategori);
  const uzun = Math.max(12, ...bu.map(a => a.uzunluk || 0));
  const tavan = Math.max(...bu.flatMap(a => a.varyantlar.map(v => v.olcu[1] * a.uzunluk / v.olcu[2])), 3);
  const p = $('park');
  p.style.setProperty('--m', Math.min(30, p.clientWidth / uzun).toFixed(3));
  p.style.setProperty('--tavan', tavan.toFixed(2));
}

/* ---------------------------------------------------------------- inceleme */
const GORUS = 28;                       // dikey görüş açısı, derece
const ACILAR = {                        // yatay açı (0 = ön), dikey açı, kenar payı
  capraz: [-38, 76, 1.12], on: [0, 86, 1.25], arka: [180, 86, 1.25],
  sag: [-90, 86, 1.1], sol: [90, 86, 1.1], ust: [-90, 0.5, 1.15],
};
let mv, acikArac, acikVaryant, aci = 'capraz', kaydirma = 0;

/* Dış kutunun sekiz köşesini de kareye sığdıran en kısa kamera uzaklığı.
   ortala açıksa hedef de kaydırılır, araç perspektif yüzünden bir yana yığılmaz. */
function kadraj([yatay, dikey, pay], [en, boy, uzun], ortala) {
  const t = yatay * Math.PI / 180, f = dikey * Math.PI / 180;
  const kare = $('sahne').getBoundingClientRect();
  const tam = Math.tan(GORUS * Math.PI / 360), tx = tam * kare.width / kare.height;
  const ty = telefon.matches ? tam * (kare.height - 136) / kare.height : tam;   // üst ve alt düğmelerin payı
  const geri = [Math.sin(f) * Math.sin(t), Math.cos(f), Math.sin(f) * Math.cos(t)];
  const sag = [Math.cos(t), 0, -Math.sin(t)];
  const yukari = [-Math.cos(f) * Math.sin(t), Math.sin(f), -Math.cos(f) * Math.cos(t)];
  const nokta = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const koseler = [];
  for (const x of [-en / 2, en / 2]) for (const y of [-boy / 2, boy / 2]) for (const z of [-uzun / 2, uzun / 2]) koseler.push([x, y, z]);
  let d = 0, sx = 0, sy = 0;
  for (let tur = 0; tur < (ortala ? 12 : 1); tur++) {
    d = Math.max(...koseler.map(k => nokta(k, geri)
      + pay * Math.max(Math.abs(nokta(k, sag) - sx) / tx, Math.abs(nokta(k, yukari) - sy) / ty)));
    if (!ortala) break;
    const orta = (eksen, s) => {
      const p = koseler.map(k => (nokta(k, eksen) - s) / (d - nokta(k, geri)));
      return (Math.max(...p) + Math.min(...p)) / 2 * d;
    };
    const ex = orta(sag, sx), ey = orta(yukari, sy);
    sx += ex; sy += ey;
  }
  return { d, kayma: [0, 1, 2].map(i => sag[i] * sx + yukari[i] * sy) };
}

function aciyaGit(ad, hemen) {
  aci = ad;
  const a = [...ACILAR[ad]];
  const olcu = acikVaryant.olcu;
  // Telefonda araç kareyi doldursun: uzun araçlara daha önden bakılır (araclar/resim.html ile aynı açı)
  const dar = telefon.matches && ad === 'capraz';
  if (dar) { a[0] = -Math.max(17, Math.min(40, 48 - olcu[2] * 1.2)); a[2] = 1.02; }
  else if (telefon.matches) a[2] = 1.04;
  const donuyor = $('dondur').getAttribute('aria-pressed') === 'true';
  let { d, kayma } = kadraj(a, dar ? [olcu[0] * 0.84, olcu[1], olcu[2]] : olcu,   // aynalar kadrajı küçültmesin
    dar && !donuyor && mv.loaded);
  if (donuyor && ad !== 'ust') d = Math.max(d, kadraj([-90, a[1], 1.05], olcu).d);   // yandan geçerken de sığsın
  let hedef = 'auto auto auto';
  if (kayma.some(k => k)) {
    const o = mv.getBoundingBoxCenter();
    hedef = [o.x, o.y, o.z].map((n, i) => (n + kayma[i]).toFixed(3) + 'm').join(' ');
  }
  mv.cameraTarget = hedef;
  mv.fieldOfView = GORUS + 'deg';
  mv.resetTurntableRotation?.(0);
  mv.cameraOrbit = `${a[0]}deg ${a[1]}deg ${d.toFixed(2)}m`;
  if (hemen || azHareket) mv.jumpCameraToGoal();
  aciIsaretle();
}

function aciIsaretle() {
  for (const b of $('acilar').children) b.setAttribute('aria-pressed', b.dataset.aci === aci);
}

function hataGoster(metin) {
  $('yukleme').hidden = $('on-resim').hidden = true;
  $('hata').textContent = metin;
  $('hata').hidden = false;
}

let kutuphane;
function kutuphaneYukle() {
  return kutuphane ??= new Promise((ok, hata) => {
    document.head.append(oge('script', { src: 'kutuphane/model-viewer-umd.min.js', onload: ok, onerror: hata }));
  });
}

async function modelAc(v) {
  acikVaryant = v;
  $('hata').hidden = true;
  $('yukleme').hidden = false;
  $('ilerleme').value = 0;
  // Telefonda model inene kadar hazır resmi göster
  $('on-resim').hidden = !(telefon.matches && v.capraz && aci === 'capraz');
  if (!$('on-resim').hidden) $('on-resim').src = `${v.capraz}?v=${v.surum}`;
  mv?.remove();
  mv = null;
  if (yerelDosya) {
    return hataGoster('Tarayıcılar, çift tıklanarak açılan sayfalarda 3D modelleri engeller. Siteyi aynı klasördeki baslat.bat ile açın.');
  }
  try { await kutuphaneYukle(); } catch { kutuphane = null; return hataGoster('3D görüntüleyici yüklenemedi. Sayfayı yenileyin.'); }
  if (acikVaryant !== v) return;
  const m = document.createElement('model-viewer');
  const ozellik = {
    'camera-controls': '', 'touch-action': 'pan-y', 'interaction-prompt': 'none', loading: 'eager',
    'environment-image': 'neutral', 'tone-mapping': 'neutral', 'shadow-intensity': '1', 'shadow-softness': '0.8',
    'min-camera-orbit': 'auto 0deg 1.5m', 'max-camera-orbit': 'auto 92deg 120m', 'min-field-of-view': '8deg',
    'max-field-of-view': GORUS + 'deg', 'auto-rotate-delay': '0', 'rotation-per-second': '18deg',
    alt: `${acikArac.marka} ${acikArac.ad}, ${v.ad}`,
  };
  for (const [k, d] of Object.entries(ozellik)) m.setAttribute(k, d);
  mv = m;
  aciyaGit(aci, false);
  m.addEventListener('progress', e => { if (mv === m) $('ilerleme').value = e.detail.totalProgress; });
  m.addEventListener('load', () => { if (mv === m) { $('yukleme').hidden = $('on-resim').hidden = true; aciyaGit(aci || 'capraz', true); } });
  m.addEventListener('error', () => {
    if (mv === m) hataGoster('Model açılamadı. Bağlantınızı ve tarayıcınızda WebGL desteğini kontrol edip sayfayı yenileyin.');
  });
  m.addEventListener('camera-change', e => {
    if (e.detail.source === 'user-interaction' && aci) { aci = null; aciIsaretle(); }
  });
  donusuUygula();
  m.src = `${v.glb}?v=${v.surum}`;
  $('tuval').append(m);
}

function donusuUygula() {
  mv?.toggleAttribute('auto-rotate', $('dondur').getAttribute('aria-pressed') === 'true');
}

function incele(a, vkod) {
  const v = a.varyantlar.find(x => x.kod === vkod) || a.varyantlar[0];
  const yeniArac = acikArac !== a;
  acikArac = a;
  if ($('inceleme').hidden) kaydirma = scrollY;
  $('galeri').hidden = true;
  $('inceleme').hidden = false;
  document.title = `${a.marka} ${a.ad} | 3D Araç Modelleri`;
  $('b-marka').textContent = a.marka;
  $('b-ad').textContent = a.ad;

  const kutu = $('varyantlar');
  kutu.hidden = a.varyantlar.length < 2;
  if (yeniArac) {
    kutu.lastElementChild.replaceChildren(...a.varyantlar.map(x => {
      const giris = oge('input', { type: 'radio', name: 'varyant', value: x.kod });
      giris.addEventListener('change', () => location.replace(`#/${a.kod}/${x.kod}`));
      const e = oge('label', {}, giris);
      if (x.resim || x.capraz) e.append(aracResmi(x));
      e.append(x.ad);
      return e;
    }));
  }
  for (const g of kutu.querySelectorAll('input')) g.checked = g.value === v.kod;

  const [en, boy, uzun] = v.olcu;
  $('ozellikler').replaceChildren(...[
    ['Uzunluk', metre(a.uzunluk)],
    ['Yakıt', a.yakit],
    ['En × boy × yükseklik', [en, uzun, boy].map(n => sayi.format(n)).join(' × ') + '\u00a0m'],
    ['Üçgen sayısı', sayi.format(v.ucgen)],
  ].filter(x => x[1]).map(([t, d]) => oge('div', {}, oge('dt', { textContent: t }), oge('dd', { textContent: d }))));

  // Komşular galerideki süzgeç ve sıralamayı izler
  if (a.kategori !== kategori || !liste.includes(a)) kategoriSec(a.kategori);
  const acilan = liste.filter(x => x.varyantlar.length);
  const i = acilan.indexOf(a);
  for (const [id, k, yazi] of [['onceki', acilan[i - 1], 'Önceki'], ['sonraki', acilan[i + 1], 'Sonraki']]) {
    $(id).hidden = !k;
    if (!k) continue;
    $(id).href = `#/${k.kod}`;
    $(id).replaceChildren(aracResmi(k.varyantlar[0]), oge('small', { textContent: yazi }), `${k.marka} ${k.ad}, ${[k.yakit, metre(k.uzunluk)].filter(Boolean).join(' ')}`);
  }
  if (yeniArac) { aci = 'capraz'; scrollTo(0, 0); $('b-ad').focus({ preventScroll: true }); }
  if (acikVaryant !== v || !mv) { aci ??= 'capraz'; modelAc(v); }
}

function galeriyeDon() {
  const onceki = acikArac;
  mv?.remove();
  mv = acikArac = acikVaryant = null;
  $('inceleme').hidden = true;
  $('galeri').hidden = false;
  document.title = '3D Araç Modelleri';
  olcekle();
  if (onceki) {
    scrollTo(0, kaydirma);
    $('park').querySelector(`a[href="#/${onceki.kod}"]`)?.focus({ preventScroll: true });
  }
}

function yonlendir() {
  const [, kod, vkod] = location.hash.split('/');
  const a = araclar.find(x => x.kod === kod && x.varyantlar.length);
  a ? incele(a, vkod) : galeriyeDon();
}

/* ---------------------------------------------------------------- bağlantılar */
$('kategoriler').append(...kategoriler.map(k => {
  const b = oge('button', { type: 'button', textContent: k.ad, onclick: () => kategoriSec(k.kod) });
  b.dataset.kod = k.kod;
  return b;
}));
$('suzmeler').append(...suzmeler.map(suzmeKur));
// Açık menüyü kapatan dokunuş alttaki araca geçmesin
let menuKapatan = false;
addEventListener('pointerdown', e => {
  menuKapatan = !!document.querySelector('.menu:popover-open') && !e.target.closest?.('#suzmeler');
}, true);
addEventListener('click', e => {
  if (menuKapatan) { e.preventDefault(); e.stopPropagation(); }
  menuKapatan = false;
}, true);
const hazir = araclar.filter(a => a.varyantlar.length).length;
const modelSayisi = araclar.reduce((t, a) => t + a.varyantlar.length, 0);
$('ozet').textContent = araclar.length
  ? `${hazir} araç, ${modelSayisi} model. ` : 'Henüz model yok. guncelle.bat dosyasını çalıştırın.';
if (araclar.length) $('ozet').append(oge('span', { textContent: 'Hepsi aynı ölçekte çizildi, 3D incelemek için birini seçin.' }));
$('acilar').addEventListener('click', e => { if (mv && e.target.dataset.aci) aciyaGit(e.target.dataset.aci); });
$('dondur').addEventListener('click', e => {
  const b = e.currentTarget;
  b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  if (mv && aci) aciyaGit(aci);        // dönerken araç kendi ortasında dönsün
  donusuUygula();
});
const zemin = koyu => $('zemin').setAttribute('aria-pressed', $('sahne').classList.toggle('koyu', koyu));
$('zemin').addEventListener('click', () => zemin());
if (telefon.matches && matchMedia('(prefers-color-scheme: dark)').matches) zemin(true);
$('tam').hidden = !document.fullscreenEnabled;
$('tam').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : $('sahne').requestFullscreen());
document.addEventListener('fullscreenchange', () => {
  $('tam').lastElementChild.textContent = document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekran';
});
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('inceleme').hidden && !document.fullscreenElement) location.hash = '';
});
new ResizeObserver(() => { if (mv && aci) aciyaGit(aci, true); }).observe($('sahne'));
addEventListener('resize', () => { if (!$('galeri').hidden) olcekle(); });
addEventListener('hashchange', yonlendir);
if (kategori) kategoriSec(kategori);
yonlendir();
