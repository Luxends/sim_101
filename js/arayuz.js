{
const $ = i => document.getElementById(i), kok = document.documentElement, S = s => document.createElement(s);
const ik = d => `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IK = { menu: '<path d="M3 6h14M3 10h14M3 14h14"/>', kopya: '<path d="M7 7h9v9H7zM4 13V4h9"/>', dur: '<path d="M7 4v12M13 4v12"/>', oynat: '<path d="M6 4v12l10-6z" fill="currentColor"/>', bas: '<path d="M4 10a6 6 0 1 0 2-4.5M4 3v4h4"/>', adim: '<path d="M5 4v12l8-6zM16 4v12"/>', arti: '<path d="M10 4v12M4 10h12"/>', eksi: '<path d="M4 10h12"/>', geri: '<path d="M7 4 3 8l4 4M3 8h9a4 4 0 0 1 0 8H8"/>', ileri: '<path d="m13 4 4 4-4 4M17 8H8a4 4 0 0 0 0 8h4"/>', son: '<path d="M3 5v10l6-5zM10 5v10l6-5zM17 5v10"/>', deger: '<path d="M3 5h2M8 5h9M3 10h2M8 10h9M3 15h2M8 15h9"/>', sil: '<path d="M4 6h12M8 6V4h4v2M6 6v10h8V6"/>' };
for (const [i, n] of [['menu', 'menu'], ['son', 'son'], ['sCikti', 'deger'], ['bas', 'bas'], ['adim', 'adim'], ['geri', 'geri'], ['ileri', 'ileri'], ['ekle', 'arti'], ['az', 'eksi'], ['cok', 'arti']]) $(i).innerHTML = ik(IK[n]);
const metin = $('metin'), kaba = matchMedia('(pointer:coarse)').matches; let gomulu = false; try { gomulu = self !== top; } catch { gomulu = true; } if (gomulu) document.body.classList.add('gomulu');

/* ---------- kayit ---------- */
const DEPO = 'sim101.v1' + (Tg ? '.tg' + Tg.kim : ''); // ayni telefondaki farkli Telegram hesaplari karismasin
const bulut = Tg?.bulut ? Bulut.kur(Tg.bulut) : null, bekleyenler = new Map(); let bulutZ = 0;
 let depo = { liste: [], acik: null }; try { depo = { ...depo, ...JSON.parse(localStorage.getItem(DEPO) || '{}') }; } catch { }
const sakla = () => { try { localStorage.setItem(DEPO, JSON.stringify(depo)); } catch { bildir('This browser does not allow saving'); } };
const kopya = g => JSON.parse(JSON.stringify(g || []));
let belge = { id: null, ad: '', kod: '', gor: [] }, degerler = {};
const belgeYaz = () => { if (!belge.id) { if (ORNEKLER.some(o => o.ad === belge.ad)) $('ad').value = belge.ad += ' (my copy)'; belge.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5); depo.liste.unshift(belge); } belge.zaman = Date.now(); depo.acik = belge.id; sakla(); bulutaYaz(belge); };
/* degisen kayitlar 1,5 sn sonra topluca buluta gider; pencere kapanirken hemen */
const bulutaYaz = b => { if (!bulut) return; bekleyenler.set(b.id, b); clearTimeout(bulutZ); bulutZ = setTimeout(bosalt, 1500); };
const bosalt = () => { clearTimeout(bulutZ); for (const b of bekleyenler.values()) bulut.yaz(b).catch(() => bildir('Saved on this device, but not to Telegram')); bekleyenler.clear(); };
function ac(b) { mercekKapat(); belge = b; belge.gor ||= []; const eskiKod = b.kod, eskiGor = kopya(b.gor); let tasindi = false; if (!b.goc && b.kod) { const g = Goc.plotlar(b.kod); if (g) { b.kod = g.kod; b.gor = [...b.gor, ...g.gor]; tasindi = true; } b.goc = true; } tohum = yeniTohum(); degerler = {}; $('ad').value = b.ad; metin.value = b.kod; gecmis = [[b.kod, 0, kopya(b.gor)]]; gi = 0; if (tasindi) { gecmis.unshift([eskiKod, 0, eskiGor]); gi = 1; } depo.acik = b.id || null; depo.ornek = b.id ? null : b.ad; sakla(); boya(); $('kod').scrollTo(0, 0); dur(); kosu = null; hataVar = null; hazirla(); geriDurum(); if (tasindi) bildir('Graphs moved out of the code', 'Undo', () => gecmise(-1)); }

/* ---------- calistirma ---------- */
const yeniTohum = () => Math.random() * 2 ** 31 | 0; let tohum = yeniTohum(), olcum = null, sessiz = false, canliZ = 0;
let kosu = null, oynuyor = false, hiz = 1, eskiZaman = 0, kirli = true, kodDegisti = false, hataVar = null, eskiGoster = false;
const kir = () => { kirli = true; };
function dur() { oynuyor = false; arayuz(); }
function hataYakala(e) { if (sessiz) { if (kosu) kosu.bitti = true; return; } if (!(e instanceof Dil.Hata)) { console.error(e); e = new Dil.Hata('Unexpected error: ' + e.message, null); } hataVar = e; oynuyor = false; hataGoster(); arayuz(); kir(); }
let onizleme = false; // acilista sonucu gosteriyoruz, henuz oynatilmadi
const metinBos = () => !metin.value.trim();
function derle(koru) {
  let y; onizleme = false; try { y = new Motor.Kosu(metin.value, { degerler, tohum, izle: true, gor: belge.gor, renk: renkVer() }); if (sessiz) y.R.bekciMs = 300; } catch (e) { eskiGoster = !!kosu; if (kosu) kosu.bitti = true; hataYakala(e); return false; }
  const olcu = olcum = Motor.olc(metin.value, { degerler, tohum, izle: true, gor: belge.gor, renk: renkVer() }, 10, koru ? 40 : 120);
  kosu = y; kodDegisti = false; hataVar = null; eskiGoster = false; hataGoster(); Cizim.sifirla(y, olcu, koru); if (acik !== 's') resimKur(); kayipYaz(); if (!koru) tuslariKur(); return true;
}
function dene(f) { try { f(); return true; } catch (e) { hataYakala(e); return false; } }
function ilk() { dene(() => kosu.tek()); if (kosu.fonklar.length) resimKur(); kaylariKur(); if (kosu.bitti) oynuyor = false; }
function basla(oyna = true) { if (!onizleme && kosu && !kodDegisti) tohum = yeniTohum(); if (metinBos()) { bildir('Write some code first'); return; } if (!derle()) return; oynuyor = oyna; ilk(); arayuz(); kir(); }
/* bir dosya acilinca dogrudan sonuc gorunur; oyunlarda ilk kare */
function hazirla() { if (metinBos()) { kosu = null; Cizim.sifirla(null); kaylariKur(); $('tuslar').replaceChildren(); } else if (derle()) { ilk(); if (!hataVar && !kosu.tuslar.length && !kosu.dokunma && !kosu.bitti) dene(() => kosu.ileriSar(10, 200)); onizleme = true; } arayuz(); kir(); }
/* kaydirici ya da sayi degisti: ayni ana kadar yeniden hesapla, ekranda sonuc aninda degissin */
let bekleyen = 0; function yenidenHesapla(sus) {
  if (bekleyen) return; bekleyen = requestAnimationFrame(() => {
    bekleyen = 0; const sure = kosu ? (kosu.bitti ? Infinity : kosu.sure) : 0, oyna = oynuyor, on = onizleme; sessiz = !!sus; const tamam = derle(true); if (!tamam) { sessiz = false; return; }
    ilk(); if (!hataVar) dene(() => kosu.ileriSar(sure === Infinity ? Math.max(10, kosu.sure) : sure, 60)); sessiz = false; onizleme = on; oynuyor = oyna && !kosu.bitti && !hataVar; arayuz(); kir();
  });
}
function oynatDur() { if (oynuyor) return dur(); if (!kosu || kosu.bitti || kodDegisti || onizleme) return basla(); oynuyor = true; eskiZaman = 0; arayuz(); }
$('oynat').onclick = () => { const o = oynuyor; oynatDur(); if (!o) metin.blur(); };
$('bas').onclick = () => basla(oynuyor);
$('adim').onclick = () => { if (!kosu || kosu.bitti || kodDegisti || onizleme) return basla(false); oynuyor = false; dene(() => kosu.tek()); arayuz(); kir(); };
$('son').onclick = () => { if (!kosu || kodDegisti) basla(false); if (!kosu || hataVar || kosu.bitti) return; oynuyor = onizleme = false; const h = kosu.sure < 9.99 ? 10 : kosu.sure + 10; dene(() => kosu.ileriSar(h, 600)); arayuz(); kir(); };
const HIZLAR = [1, 2, 5, .1, .25, .5]; $('hiz').onclick = () => { hiz = HIZLAR[(HIZLAR.indexOf(hiz) + 1) % HIZLAR.length]; $('hiz').textContent = String(hiz).replace(/^0/, '') + '×'; };
let sonDeger = 0;
function kare(z) {
  const sn = eskiZaman ? Math.min(.1, (z - eskiZaman) / 1000) : 0; eskiZaman = z;
  if (oynuyor && kosu) { try { kosu.ilerle(sn * hiz, 10); } catch (e) { hataYakala(e); } if (kosu.bitti) { oynuyor = false; arayuz(); } kir(); }
  if (Tg) Tg.geri(!$('cekmece').hidden || acik !== null || !$('cikti').hidden, geriTusu);
  if (kirli) { kirli = false; Cizim.ciz(); zamanYaz(); if (z - sonDeger > 100 || !oynuyor) { sonDeger = z; degerleriYaz(); resimGuncel(); } }
  requestAnimationFrame(kare);
}
const sayiYaz = v => { const a = Math.abs(v); return Number.isInteger(v) && a < 1e7 ? String(v) : a >= 1e5 || a < 1e-3 ? v.toExponential(2) : String(+v.toPrecision(5)); };
function zamanYaz() { let t = ''; if (kosu) { const d = guvenliBak(); if (typeof d.t === 'number') t = 't ' + d.t.toFixed(2); else if (kosu.R.adim) t = 'step ' + kosu.R.adim; } $('zaman').textContent = eskiGoster ? 'last run' : t; $('sigdir').hidden = !kosu || !Cizim.elleMi(); $('bos').hidden = !metinBos(); const b = $('buyuk'), yaz = kosu && !metinBos() && Cizim.bosMu(); b.hidden = !yaz; if (yaz) { const m = kosu.R.cikti.slice(-40).join('\n') || (hataVar ? '' : resimler.size ? 'Drag a small picture from beside the code up here to see it.' : 'The code ran, but there is nothing to show yet.'); if (b.textContent !== m) b.textContent = m; } }
const guvenliBak = () => { try { return kosu.bak(); } catch { return {}; } };
function degerleriYaz() {
  if ($('cikti').hidden || !kosu) return; const d = guvenliBak(), dl = $('degerler'); const L = Object.entries(d).filter(([, v]) => v !== undefined && typeof v !== 'function' && !(v instanceof Motor.Obj));
  dl.replaceChildren(...L.flatMap(([a, v]) => { const t = S('dt'), e = S('dd'); t.textContent = a; e.textContent = typeof v === 'number' ? sayiYaz(v) : v instanceof Motor.Vec ? `<${[v.x, v.y, v.z].map(sayiYaz).join(', ')}>` : Motor.metin(v).slice(0, 80); return [t, e]; }));
  const c = $('satirCikti'), m = kosu.R.cikti.join('\n'); if (c.textContent !== m) c.textContent = m;
}
function arayuz() { const o = $('oynat'); const n = oynuyor ? 'dur' : 'oynat'; if (o.dataset.n !== n) { o.dataset.n = n; o.innerHTML = ik(IK[n]); o.setAttribute('aria-label', oynuyor ? 'Pause' : 'Play'); } }

/* ---------- kaydiricilar, oyun tuslari ---------- */
/* kaydirici koddaki sayinin kendisini degistirir; metin tek gercek kaynak */
function sayiYazdir(k, x) {
  const [a, b] = k.poz, y = x.toFixed(Math.max(0, Math.min(8, Math.round(-Math.log10(k.adim))))), f = y.length - (b - a); metin.setRangeText(y, a, b, 'preserve');
  for (const o of kosu.R.kaydiricilar) if (o.poz) { if (o === k) o.poz = [a, a + y.length]; else if (o.poz[0] > a) o.poz = [o.poz[0] + f, o.poz[1] + f]; }
  belge.kod = metin.value; gecmisEkle(true); if (belge.id) belgeYaz(); boya(); geriDurum();
}
function kaylariKur() {
  const L = kosu ? kosu.R.kaydiricilar : [], kap = $('kaylar'), imza = L.map(k => [k.ad, k.lo, k.hi]).join('|'); if (kap.dataset.i === imza) { L.forEach((k, i) => { const e = kap.children[i]._k; e.k = k; e.goster(); }); return; }
  kap.dataset.i = imza; kap.replaceChildren(...L.map(k0 => {
    const l = S('label'), a = S('b'), v = S('b'), r = S('input'); const c = l._k = { k: k0, goster() { const k = c.k; r.min = k.lo; r.max = k.hi; r.step = k.adim; r.value = k.v; r.style.setProperty('--o', (k.v - k.lo) / (k.hi - k.lo) * 100 + '%'); v.textContent = sayiYaz(k.v); } };
    a.textContent = k0.ad; r.type = 'range'; r.id = 'kay-' + k0.ad; l.append(a, r, v); c.goster();
    const koy = x => { if (kodDegisti) { if (!derle(true)) return; ilk(); } const k = c.k; k.v = x; if (k.poz) sayiYazdir(k, x); else degerler[k.ad] = { imza: k.imza, v: x }; c.goster(); const oyun = kosu && (kosu.tuslar.length || kosu.dokunma); if (oyun && k.canli && !kosu.bitti && !kodDegisti && !hataVar) { k.yaz(x); kir(); } else yenidenHesapla(); };
    r.oninput = () => koy(+r.value); return l;
  })); requestAnimationFrame(boyut);
}
const TUSADI = { jump: ['jump', ' '], fire: ['fire', 'x'], sol: ['←', 'ArrowLeft', 'a'], sağ: ['→', 'ArrowRight', 'd'], yukarı: ['↑', 'ArrowUp', 'w'], aşağı: ['↓', 'ArrowDown', 's'], zıpla: ['zıpla', ' '], ateş: ['ateş', 'x'] }; TUSADI.left = TUSADI.sol; TUSADI.right = TUSADI.sağ; TUSADI.up = TUSADI.yukarı; TUSADI.down = TUSADI.aşağı;
const bas = a => { if (kosu) { kosu.R.basili.add(a); kosu.R.basildi.add(a); if (kosu.bitti && !hataVar && !kodDegisti) basla(); } }, birak = a => kosu?.R.basili.delete(a);
function tuslariKur() { $('tuslar').replaceChildren(...kosu.tuslar.map(a => { const b = S('button'); b.textContent = (TUSADI[a] || [a])[0]; b.setAttribute('aria-label', a); if (TUSADI[a]?.[1].startsWith('Arrow') && a !== kosu.tuslar.at(-1)) b.className = 'sol'; b.style.marginLeft = ''; b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('basik'); bas(a); }; b.onpointerup = b.onpointercancel = () => { b.classList.remove('basik'); birak(a); }; return b; })); const s = [...$('tuslar').querySelectorAll('.sol')]; s.slice(0, -1).forEach(b => b.classList.remove('sol')); }
const tusBul = e => kosu?.tuslar.find(a => (TUSADI[a] || [a, a[0]]).slice(1).includes(e.key.length === 1 ? e.key.toLowerCase() : e.key));
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); oynatDur(); return; } if (e.key === 'Escape' && !$('cekmece').hidden) return kapat(); if (/^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName)) return; const a = tusBul(e); if (a) { e.preventDefault(); if (!e.repeat) bas(a); } });
addEventListener('keyup', e => { const a = tusBul(e); if (a) birak(a); }); addEventListener('blur', () => kosu?.R.basili.clear());

/* ---------- kod duzenleyici ---------- */
const kac = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const ANA = new Set('if elif else while for in def return break continue pass global and or not lambda True False None loop repeat'.split(' '));
let secili = null;
function boyaSatir(s) { return s.replace(/(#[^\n]*)|("[^"\n]*"?|'[^'\n]*'?)|([\p{L}_][\p{L}\p{N}_]*)|((?:\d+(?:\.(?!\.)\d*)?|\.\d+)(?:[eE][+-]?\d+)?)|[&<>]/gu, (x, y, m, a, n) => { const t = kac(x); if (n) return `<span class="n">${t}</span>`; if (a && ANA.has(a)) return `<span class="k">${t}</span>`; if (m) { const e = kosu && !kodDegisti && kosu.R.grafikler.flatMap(g => g.egriler).find(e => !e.renk && e.ad === m.slice(1, -1)); return e ? `<span class="s${e.sira % 4}">${t}</span>` : t; } return t; }); }
function boya() {
  const s = metin.value, n = s.split('\n').length; let c = '', satir = 1; const R = /(#[^\n]*)|(f?"[^"\n]*"?|f?'[^'\n]*'?)|([\p{L}_][\p{L}\p{N}_]*)|((?:\d+(?:\.(?!\.)\d*)?|\.\d+)(?:[eE][+-]?\d+)?)|(\n)|([^\p{L}\p{N}_#"'\n.]+|\.)/gu;
  const adlar = {}; if (kosu && !kodDegisti) for (const g of kosu.R.grafikler) g.egriler.forEach(e => { if (e.ad && !e.renk) adlar[e.ad] = e.sira % 4; });
  const hs = hataVar?.satir, yh = hataVar?.a ?? -1; let m; const parca = []; while ((m = R.exec(s))) { let k = ''; const x = m[0]; if (m[1]) { const y = Object.keys(adlar).find(a => a.length > 2 && x.includes(a)); k = y ? 's' + adlar[y] : 'c'; } else if (m[2]) { const y = x.replace(/^f?["']|["']$/g, ''); k = y in adlar ? 's' + adlar[y] : ''; } else if (m[3]) k = ANA.has(x) ? 'k' : ''; else if (m[4]) k = secili && secili.a === m.index ? 'sec' : 'n'; if (m.index === yh) k = 'kotu'; parca.push(m[5] ? '\n' : k ? `<span class="${k}">${kac(x)}</span>` : kac(x)); }
  const olu = kosu && !kodDegisti ? kosu.olu : []; c = parca.join('').split('\n').map(l => olu.includes(++satir - 1) ? `<span class="olu">${l}${satir - 1 === olu[0] ? '  <i>never runs, the loop has no end</i>' : ''}</span>` : satir - 1 === hs ? `<span class="hs">${l || ' '}</span>` : l || ' ').join('\n'); $('renkli').innerHTML = c + '\n'; if ($('satirlar').dataset.n !== String(n)) { $('satirlar').dataset.n = n; $('satirlar').textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n'); }
}
function hataGoster() {
  const h = $('hata'); boya(); h.hidden = !hataVar; if (!hataVar) return; const s = hataVar.satir || 1; h.style.top = s * 24 + 'px'; h.firstElementChild.textContent = hataVar.message; const d = $('duzelt'); d.hidden = !hataVar.oneri; d.textContent = hataVar.oneri ? 'Use ' + hataVar.oneri : '';
  if ($('kod').hidden) { $('kod').hidden = false; $('cikti').hidden = true; $('sCikti').setAttribute('aria-pressed', false); } const k = $('kod'), kay = () => { if (!hataVar) return; if (s * 24 + 60 > k.scrollTop + k.clientHeight || (s - 1) * 24 < k.scrollTop) k.scrollTop = Math.max(0, s * 24 + 76 - k.clientHeight); }; kay(); setTimeout(kay, 400);
}
const duzelt = () => { const { a, b, oneri } = hataVar; degistir(a, b, oneri); basla(); }; $('duzelt').onclick = duzelt;
$('hata').onclick = e => { if (e.target.id !== 'duzelt') $('hata').hidden = true; };
let gecmis = [], gi = 0, gz = 0;
function gecmisEkle(birles) { const z = Date.now(); gecmis.length = gi + 1; if (birles && gi > 0 && z - gz < 600) gecmis[gi] = [metin.value, metin.selectionStart, kopya(belge.gor)]; else { gecmis.push([metin.value, metin.selectionStart, kopya(belge.gor)]); if (gecmis.length > 200) gecmis.shift(); gi = gecmis.length - 1; } gz = z; }
function yazildi(birles = true) { belge.kod = metin.value; kodDegisti = true; if (oynuyor) dur(); if (hataVar) { hataVar = null; $('hata').hidden = true; } gecmisEkle(birles); belgeYaz(); boya(); imlec(); geriDurum(); }
const geriDurum = () => { $('geri').disabled = gi <= 0; $('ileri').disabled = gi >= gecmis.length - 1; };
function gecmise(d) { if (!gecmis[gi + d]) return; gi += d; gz = 0; const [k, i, g] = gecmis[gi]; metin.value = k; belge.gor = kopya(g); metin.setSelectionRange(i, i); belge.kod = k; kodDegisti = true; hataVar = null; $('hata').hidden = true; belgeYaz(); boya(); imlec(); geriDurum(); if (metinBos()) hazirla(); else canliBasla(); }
$('geri').onclick = () => gecmise(-1); $('ileri').onclick = () => gecmise(1);
function degistir(a, b, y, ic = y.length) { metin.setRangeText(y, a, b, 'end'); metin.setSelectionRange(a + ic, a + ic); yazildi(false); }
metin.addEventListener('input', () => { yazildi(); canliBasla(); });
/* yazarken: kod gecerliyse resimler ve sonuc kendiliginden yenilenir, degilse sessizce bekler */
function canliBasla() { clearTimeout(canliZ); canliZ = setTimeout(() => { if (!kodDegisti || metinBos()) return; try { Dil.derle(metin.value, Motor.kur().B); } catch { return; } const o = Motor.olc(metin.value, { degerler, tohum }, 1, 60); if (!o || o.hata) return; yenidenHesapla(true); }, 500); }
metin.addEventListener('keydown', e => {
  const a = metin.selectionStart, b = metin.selectionEnd, s = metin.value, sb = s.lastIndexOf('\n', a - 1) + 1, m = e.ctrlKey || e.metaKey;
  if (m && e.key.toLowerCase() === 'z') { e.preventDefault(); return gecmise(e.shiftKey ? 1 : -1); } if (m && e.key.toLowerCase() === 'y') { e.preventDefault(); return gecmise(1); }
  if (e.key === 'Enter' && !m && !e.isComposing) { e.preventDefault(); degistir(a, b, yeniSatir(s, sb, a)); gorun(); }
  else if (e.key === 'Tab') { e.preventDefault(); girinti(e.shiftKey); }
  else if (e.key === 'Backspace' && a === b && a > sb && /^ +$/.test(s.slice(sb, a))) { e.preventDefault(); degistir(a - ((a - sb) % 4 || 4), a, ''); }
});
const yeniSatir = (s, sb, a) => { const l = s.slice(sb, a); return '\n' + /^ */.exec(l)[0] + (l.replace(/#.*$/, '').trimEnd().endsWith(':') ? '    ' : ''); };
// Android klavyeleri keydown'da Enter bildirmeyebilir
metin.addEventListener('beforeinput', e => { if (e.inputType === 'insertLineBreak' && !e.isComposing) { e.preventDefault(); const a = metin.selectionStart, s = metin.value; degistir(a, metin.selectionEnd, yeniSatir(s, s.lastIndexOf('\n', a - 1) + 1, a)); gorun(); } });
function girinti(ters) { const s = metin.value, a = metin.selectionStart, b = metin.selectionEnd, sb = s.lastIndexOf('\n', a - 1) + 1; if (a === b && !ters) return degistir(a, b, ' '.repeat(4 - (a - sb) % 4)); const p = s.slice(sb, b), y = p.split('\n').map(l => ters ? l.replace(/^ {1,4}/, '') : l && '    ' + l).join('\n'); metin.setRangeText(y, sb, b, 'select'); if (a === b) metin.setSelectionRange(Math.max(sb, a - (p.length - y.length)), Math.max(sb, a - (p.length - y.length))); yazildi(false); }
function gorun() { const k = $('kod'), s = metin.value.slice(0, metin.selectionStart), y = (s.split('\n').length - 1) * 24, x = (s.length - s.lastIndexOf('\n') - 1) * 9.6; if (y < k.scrollTop) k.scrollTop = y; else if (y + 48 > k.scrollTop + k.clientHeight) k.scrollTop = y + 48 - k.clientHeight; if (x < k.scrollLeft) k.scrollLeft = Math.max(0, x - 40); else if (x + 64 > k.scrollLeft + k.clientWidth) k.scrollLeft = x + 64 - k.clientWidth; }

/* sayi cetveli */
function sayiBul() { const i = metin.selectionStart, s = metin.value; if (i !== metin.selectionEnd) return null; const sb = s.lastIndexOf('\n', i - 1) + 1; let ss = s.indexOf('\n', i); if (ss < 0) ss = s.length; const l = s.slice(sb, ss), R = /#.*|"[^"]*"?|'[^']*'?|[\p{L}_][\p{L}\p{N}_]*|(?:\d+(?:\.(?!\.)\d*)?|\.\d+)/gu; let m; while ((m = R.exec(l))) if (/^[\d.]/.test(m[0]) && sb + m.index <= i && i <= sb + m.index + m[0].length) { const o = l.slice(0, m.index); return { a: sb + m.index, b: sb + m.index + m[0].length, y: m[0], eksi: /(^|[=(,*\/~\[<>+:]|\.\.)\s*-\s*$/.test(o) }; } return null; }
const basamak = y => (y.split('.')[1] || '').length, adimi = y => { const b = basamak(y); if (b) return 10 ** -b; const n = y.length; return n >= 3 ? 10 ** (n - 2) : 1; };
function imlec() { secimBak(); const e = secili?.a; secili = document.activeElement === metin ? sayiBul() : null; $('yardimci').hidden = !(document.activeElement === metin && (kaba || secili)); $('semboller').hidden = !kaba; $('cetvel').hidden = !secili; if (secili) cetvelCiz(); if (e !== secili?.a) boya(); }
document.addEventListener('selectionchange', () => { if (document.activeElement === metin && !surukle) imlec(); });
let kayma = 0, surukle = null;
function cetvelCiz() {
  const c = $('cetvelC'), d = Math.min(3, devicePixelRatio || 1), w = c.clientWidth, h = 44; if (!w) return; c.width = w * d; c.height = h * d; const x = c.getContext('2d'); x.scale(d, d); const g = getComputedStyle(kok), say = g.getPropertyValue('--say').trim(), sol = g.getPropertyValue('--ps').trim(); x.lineWidth = 2; x.lineCap = 'round'; x.textAlign = 'center'; const v = +secili.y, a = adimi(secili.y), b = basamak(secili.y), n = Math.ceil(w / 24) + 1, k0 = Math.round(v / a);
  for (let i = -n; i <= n; i++) { const X = w / 2 + i * 12 - kayma, k = k0 + i, u = k % 5 === 0; if (k < 0) continue; x.strokeStyle = sol; x.beginPath(); x.moveTo(X, 8); x.lineTo(X, u ? 20 : 14); x.stroke(); if (u && Math.abs(X - w / 2) > 36) { x.font = '400 13px ' + g.getPropertyValue('--mono'); x.fillStyle = sol; x.fillText((k * a).toFixed(b), X, 38); } }
  x.strokeStyle = x.fillStyle = say; x.beginPath(); x.moveTo(w / 2, 4); x.lineTo(w / 2, 24); x.stroke(); x.font = '600 16px ' + g.getPropertyValue('--mono'); x.fillText((secili.eksi ? '−' : '') + secili.y, w / 2, 40);
}
function sayiArtir(n) { if (!secili) return; const { a, b, y } = secili, s = adimi(surukle?.y0 || y), bs = basamak(surukle?.y0 || y), v = Math.max(0, (Math.round(+(surukle?.y0 || y) / s) + n) * s).toFixed(bs); if (v === y) return; metin.setRangeText(v, a, b, 'end'); metin.setSelectionRange(a + v.length, a + v.length); secili = { ...secili, b: a + v.length, y: v }; const oy = oynuyor; yazildi(); oynuyor = oy; yenidenHesapla(); }
const tut = e => e.preventDefault(); // odak (klavye) kapanmasin
for (const i of ['az', 'cok']) { $(i).onpointerdown = tut; $(i).onclick = () => sayiArtir(i === 'az' ? -1 : 1); }
$('cetvelC').onpointerdown = e => { e.preventDefault(); if (!secili) return; $('cetvelC').setPointerCapture(e.pointerId); surukle = { x: e.clientX, y0: secili.y }; };
$('cetvelC').onpointermove = e => { if (!surukle) return; const d = surukle.x - e.clientX, n = Math.round(d / 12); kayma = d - n * 12; sayiArtir(n); cetvelCiz(); };
$('cetvelC').onpointerup = $('cetvelC').onpointercancel = () => { surukle = null; kayma = 0; if (secili) cetvelCiz(); };
$('semboller').append(...[['⇥', 'Indent'], ['()', 'Parentheses'], ['=', ''], ['+', ''], ['-', ''], ['*', ''], ['/', ''], ['.', ''], [',', ''], [':', ''], ['"', ''], ['~', 'Slider'], ['<', ''], ['>', ''], ['[]', 'Square brackets'], ['#', 'Comment']].map(([k, l]) => { const b = S('button'); b.textContent = k; if (l) b.setAttribute('aria-label', l); b.onpointerdown = tut; b.onclick = () => { const a = metin.selectionStart, e = metin.selectionEnd, s = metin.value.slice(a, e); if (k === '⇥') girinti(false); else if (k.length === 2) degistir(a, e, k[0] + s + k[1], 1 + s.length); else if (k === '~') degistir(a, e, ' ~ 0..10'); else degistir(a, e, k); gorun(); }; return b; }));

// yazarken paneldeki dugmeye basinca odak kaymasin; yoksa duzen degisir ve basis bosa gider
$('panel').addEventListener('mousedown', e => { if (e.target.closest('button,#cetvelC,#tutamac')) e.preventDefault(); });

/* ---------- yazma modu, boyutlar ---------- */
const genis = matchMedia('(min-width:840px)');
metin.addEventListener('focus', () => { if (kaba && !genis.matches) document.body.classList.add('yaz'); imlec(); boyut(); setTimeout(gorun, 350); });
metin.addEventListener('blur', () => { document.body.classList.remove('yaz'); imlec(); boyut(); });
function boyut() { const v = visualViewport; if (v && !gomulu) { kok.style.setProperty('--boy', v.height + 'px'); if (v.offsetTop) scrollTo(0, 0); } Cizim.boyutla(); if (secili) cetvelCiz(); kir(); }
addEventListener('resize', boyut); visualViewport?.addEventListener('resize', boyut); const ro = new ResizeObserver(() => { Cizim.boyutla(); kirli = false; Cizim.ciz(); kir(); }); 
const ustKoy = o => { depo.ust = Math.max(16, Math.min(82, o)); kok.style.setProperty('--ustY', depo.ust + '%'); };
if (depo.ust) ustKoy(depo.ust);
$('tutamac').onpointerdown = e => { $('tutamac').setPointerCapture(e.pointerId); $('tutamac')._s = [e.clientY, $('ust').offsetHeight]; }; $('tutamac').onpointermove = e => { const s = $('tutamac')._s; if (s) ustKoy((s[1] + e.clientY - s[0]) / $('uyg').clientHeight * 100); }; $('tutamac').onpointerup = $('tutamac').onpointercancel = () => { $('tutamac')._s = null; sakla(); };
$('tutamac').onkeydown = e => { const d = { ArrowUp: -4, ArrowDown: 4 }[e.key]; if (d) { e.preventDefault(); ustKoy((depo.ust || 50) + d); sakla(); } };
function goster(v) { $('kod').hidden = v !== 'kod'; $('cikti').hidden = v !== 'cikti'; $('sCikti').setAttribute('aria-pressed', v === 'cikti'); if (v === 'kod' && hataVar) hataGoster(); kir(); sonDeger = 0; }
$('sCikti').onclick = () => goster($('cikti').hidden ? 'cikti' : 'kod');

/* ---------- canli resimler: her satirin gecmisi, satirin saginda ---------- */
let fonkIz = {}, resimler = new Map(), resimKaynak = null, acik = null, secIz = null, secZ = 0;
const satirMetni = n => (metin.value.split('\n')[n - 1] || '').replace(/#.*$/, '').trim();
const HEDEF = /^([\p{L}_][\p{L}\p{N}_]*(?:\.[\p{L}_][\p{L}\p{N}_]*)*)(?:\[.*?\])?\s*(?:\*\*|\/\/|[+\-*\/%])?=(?!=)/u;
/* satirin tasinabilen degeri: atanan ad, kosul ya da ifade */
function deger(n) { const l = satirMetni(n); let m; if ((m = HEDEF.exec(l))) return m[1]; if ((m = /^(?:if|elif|while|else if)\s+(.+?):/.exec(l))) return m[1]; if ((m = /^for\s+(\S+)\s+in\b/.exec(l))) return m[1]; if ((m = /^def\s+([\p{L}_][\p{L}\p{N}_]*)/u.exec(l))) return m[1]; if ((m = /^return\s+(.+)$/.exec(l))) return m[1]; if ((m = /^([\p{L}_][\p{L}\p{N}_]*)\.\w+\(/u.exec(l))) return m[1]; return l; }
/* yan etkili ifadeyi plot'a yazmak programi degistirir (zar iki kez atilir), o yuzden cizdirilmez */
const cizilebilir = (o, ad) => !!o && o.tur !== 'liste' && o.tur !== 'vektor' && o.tur !== 'cisim' && !/\b(random|randint|rastgele\w*|pop)\b/.test(ad);
/* on calistirmanin resmi tam gidisati gosterir; oyunlarda ve ondan sonrasinda gercek calistirmaninki kullanilir */
const kaynak = () => !kosu ? null : !olcum || kosu.tuslar.length || kosu.dokunma || kosu.sure > olcum.sure + .05 ? kosu.R.izler : olcum.izler;
const zamanli = o => o.t1 > o.t0;
/* fonksiyonun -10..10 arasindaki sekli */
function fonkOrnek(ad) { const e = { ad, x: [], y: [] }; kosu.ornekle(e, -10, 10, 96); const s = e.y.filter(Number.isFinite).sort((a, b) => a - b); if (s.length < 2) return { tur: null }; const q = p => s[Math.min(s.length - 1, Math.floor(p * s.length))]; return { tur: 'fonk', ad, v: e.y, a: q(.03), b: q(.97), n: 2 }; }
/* satirin kollari: her cisim (ya da dongudeki her tur) ayri */
const kollar = o => o.kollar?.size > (o.tur === 'cisim' ? 0 : 1) ? [...o.kollar.values()] : [o];
const kolRenk = q => { try { return q.renk instanceof Motor.Obj ? Motor.renkCoz(q.renk.color) : null; } catch { return null; } };
/* konumlar hangi duzlemde degisiyorsa o iki eksen */
function duzlem(K) { const s = [0, 1, 2].map(i => { let a = Infinity, b = -Infinity; for (const q of K) for (const p of q.p || []) { if (p[i] < a) a = p[i]; if (p[i] > b) b = p[i]; } return [a, b]; }), en = i => s[i][1] - s[i][0]; return en(2) > en(1) ? [0, 2, s] : [0, 1, s]; }
/* vektor ve cisim: zamana gore degil, gittigi yol */
function yolResmi(o) {
  const K = kollar(o).filter(q => q.p?.length); if (!K.length) return ''; const [i, j, s] = duzlem(K), ex = s[i][1] - s[i][0], ey = s[j][1] - s[j][0], ol = Math.min(ex > 1e-12 ? 42 / ex : Infinity, ey > 1e-12 ? 16 / ey : Infinity), k = Number.isFinite(ol) ? ol : 0, mx = (s[i][0] + s[i][1]) / 2, my = (s[j][0] + s[j][1]) / 2;
  if (!k && o.tur !== 'cisim') return o.n > 1 ? '' : sayiYaz(+o.v[0].toPrecision(3)); const nok = p => [24 + (p[i] - mx) * k, 10 - (p[j] - my) * k];
  o._n = K.map((q, z) => a => k ? nok(q.p[a]) : [48 - 8 * (K.length - z), 10]); o._k = K;
  return `<svg viewBox="0 0 48 20">${K.map(q => { const r = kolRenk(q), a = Math.max(1, Math.floor(q.p.length / 160)); return (k && q.p.length > 1 ? `<path${r ? ` style="stroke:${r}"` : ''} d="M${q.p.filter((_, t) => t % a === 0).map(p => nok(p).map(v => v.toFixed(1)).join(' ')).join('L')}"/>` : '') + `<circle r="${k ? 2.5 : 4}"${r ? ` style="fill:${r}"` : ''}/>`; }).join('')}</svg>`;
}
function resim(o, id) {
  if (o.tur === 'cisim' || (o.tur === 'vektor' && zamanli(o))) return yolResmi(o);
  if (o.tur === 'fonk') { let d = '', on = false; o.v.forEach((v, j) => { if (!Number.isFinite(v)) { on = false; return; } d += (on ? 'L' : 'M') + (j / 96 * 45).toFixed(1) + ' ' + Math.max(1, Math.min(19, o.b - o.a < 1e-12 ? 10 : 18 - (v - o.a) / (o.b - o.a) * 16)).toFixed(1); on = true; }); return `<svg viewBox="0 0 48 20"><path d="${d}"/></svg>`; }
  if (o.tur === 'liste') { const l = (kosu?.R.izler[id]?.son || o.son).filter?.(v => typeof v === 'number'); if (!l?.length) return ''; const n = Math.min(48, l.length), a = Math.min(0, ...l), b = Math.max(0, ...l) || 1, w = 48 / n, h = v => Math.abs(v) / (b - a) * 18; return `<svg viewBox="0 0 48 20">${l.slice(0, n).map((v, i) => `<rect x="${(i * w).toFixed(1)}" y="${(19 - (Math.max(0, v) - a) / (b - a) * 18).toFixed(1)}" width="${Math.max(.8, w * .75).toFixed(1)}" height="${Math.max(.6, h(v)).toFixed(1)}"/>`).join('')}</svg>`; }
  if (o.n === 1) return o.tur === 'kosul' ? (o.son ? 'yes' : 'no') : o.v.length ? sayiYaz(+o.v[0].toPrecision(3)) : '';
  const z = zamanli(o), son = z ? o.t1 : o.n - 1, bas = z ? o.t0 : 0, X = j => ((z ? o.t[j] : o.i[j]) - bas) / (son - bas || 1) * 45;
  if (o.tur === 'kosul') { const p = paylar(o, 48); let d = ''; p.forEach(([k, v], j) => { if (!v) return; const x0 = (k - bas) / (son - bas || 1) * 45, x1 = j + 1 < p.length ? (p[j + 1][0] - bas) / (son - bas || 1) * 45 : 46; d += `<path class="tik" opacity="${(.35 + .65 * v).toFixed(2)}" d="M${x0.toFixed(1)} 18V4H${Math.max(x1, x0 + 1.5).toFixed(1)}V18Z"/>`; }); return `<svg viewBox="0 0 48 20"><path d="M0 18H46"/>${d}</svg>`; }
  if (!o.v.length) return ''; const Y = v => o.b - o.a < 1e-12 ? 10 : 18 - (v - o.a) / (o.b - o.a) * 16, K = kollar(o).filter(q => q.v.length); o._k = K; o._n = K.map(q => j => [(q.t[j] - bas) / (son - bas || 1) * 45, Y(q.v[j])]);
  return `<svg viewBox="0 0 48 20">${K.map(q => { const r = kolRenk(q), k = Math.max(1, Math.floor(q.v.length / 120)); let d = ''; for (let j = 0; j < q.v.length; j += k) d += (d ? 'L' : 'M') + (((z ? q.t[j] : q.i[j]) - bas) / (son - bas || 1) * 45).toFixed(1) + ' ' + Y(q.v[j]).toFixed(1); return `<path${r ? ` style="stroke:${r}"` : ''} d="${d}"/>${z ? `<circle r="2.5"${r ? ` style="fill:${r}"` : ''}/>` : ''}`; }).join('')}</svg>`;
}
/* kosulun gecmisi en cok n parcada: [baslangic, evet orani] */
function paylar(o, n) { const z = zamanli(o), g = Math.ceil(o.k.length / n), y = []; for (let j = 0; j < o.k.length; j += g) { const q = o.k.slice(j, j + g); const v = q.reduce((t, k) => t + k[1], 0) / q.reduce((t, k) => t + k[2], 0); if (y.at(-1)?.[1] !== v) y.push([z ? q[0][0] : j * o.kw, v]); } return y; }
const CISIM = /\b(circle|box|sphere|cylinder|arrow|spring|helix|line|point|text|label|daire|kutu|küre|silindir|ok|yay|çizgi|nokta|yazı)\(/u;
const SABIT = /=\s*-?[\d.]+\s*(~.*)?$|=\s*(True|False|None|"[^"]*")$/;
const izAl = n => fonkIz[n] || (resimKaynak || {})[n];
function resimKur() {
  const K = kaynak(), kap = $('resimler'), yeni = new Map(); resimKaynak = K; if (!K || kodDegisti) return; const ic = [], renk = kosu.R.renkler; fonkIz = {}; for (const f of kosu.fonklar) fonkIz[f.satir] = fonkOrnek(f.ad);
  for (const id of [...Object.keys(K), ...Object.keys(fonkIz)]) { if (id === 's') continue; const n = +id, o = fonkIz[id] || K[id]; if (!o.tur || SABIT.test(satirMetni(n)) && o.n === 1) continue; if (o.tur === 'cisim' && !CISIM.test(satirMetni(n)) || o.tur === 'vektor' && o.n === 1) continue; /* cismin yolu yalnizca yaratildigi satirda; dongulerde tekrar etmesin */ const h = resim(o, id); if (!h) continue; let b = resimler.get(n); if (!b) { b = S('button'); b.style.top = (n - 1) * 24 + 'px'; b.onpointerdown = e => tut2(e, n); b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mercekAc(n); } }; } if (b._h !== h) { b._h = h; b.innerHTML = h; } b.setAttribute('aria-label', 'Picture of ' + deger(n)); b.title = 'Click to enlarge, drag into the view to graph it'; const rn = renk[deger(n)]; b.className = (acik === n ? 'secik ' : '') + (rn === undefined ? '' : 'p p' + rn % 4); yeni.set(n, b); ic.push(b); }
  resimler = yeni; if (ic.length !== kap.children.length || ic.some((b, i) => kap.children[i] !== b)) kap.replaceChildren(...ic); resimNokta(); mercekYenile(); ipucu();
}
/* ilk kez: resmin tutulup cekilebildigini soyle; bir kez cekince ya da kapatinca bir daha cikmaz */
function ipucu() {
  const h = $('ipucu'); h.hidden = true; if (depo.bildi || acik !== null || $('kod').hidden || !$('cekmece').hidden) return; const k = $('kod').getBoundingClientRect(), b = [...resimler].filter(([n]) => !igneli(deger(n)) && cizilebilir(izAl(n), deger(n))).map(q => q[1]).find(b => { const r = b.getBoundingClientRect(); return b.querySelector('path') && r.top >= k.top && r.bottom < k.bottom - 60; }); if (!b) return;
  h.firstChild.textContent = genis.matches ? 'Drag this picture to the right to graph it' : 'Drag this picture up to graph it'; h.hidden = false; const r = b.getBoundingClientRect(); h.style.left = Math.max(8, r.right - h.offsetWidth) + 'px'; h.style.top = r.bottom + 8 + 'px';
}
const bildi = () => { if (!depo.bildi) { depo.bildi = true; sakla(); } $('ipucu').hidden = true; };
$('ipucu').lastChild.innerHTML = ik('<path d="M5 5l10 10M15 5 5 15"/>'); $('ipucu').lastChild.onclick = bildi; $('kod').addEventListener('scroll', () => { if (!depo.bildi) ipucu(); });
/* mavi nokta su anki ana karsilik gelir */
function resimNokta() { const K = resimKaynak; if (!K || !kosu) return; for (const [n, b] of resimler) { const o = K[n]; if (!o?._n) continue; b.querySelectorAll('circle').forEach((c, i) => { const q = o._k[i]; if (!q?.t.length) return; let a = 0, z = q.t.length - 1; while (a < z) { const m = (a + z) >> 1; q.t[m] < kosu.sure ? a = m + 1 : z = m; } const [x, y] = o._n[i](a); c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); }); } }
function resimGuncel() { if ($('kod').hidden || !kosu || kodDegisti) return; const canli = resimKaynak === kosu.R.izler; if (resimKaynak !== kaynak() || canli && oynuyor) resimKur(); else { for (const [n, b] of resimler) if (izAl(n)?.tur === 'liste') { const h = resim(izAl(n), n); if (h !== b._h) { b._h = h; b.innerHTML = h; } } resimNokta(); if (oynuyor && acik !== null) mercekYenile(); } }

/* mercek: resmin buyugu. acik = satir no ya da 's' (kodda secilen parca) */
function mercekAc(n) { if (acik === n && n !== 's') return mercekKapat(); acik = n; resimKur(); mercekYenile(); }
function mercekKapat() { acik = null; secIz = null; $('mercek').hidden = true; Cizim.mercek(null); for (const b of resimler.values()) b.classList.remove('secik'); kir(); }
function mercekYenile() {
  if (acik === null) return; let o = acik === 's' ? secIz?.o : izAl(acik); if (!o || !o.tur) return mercekKapat(); if (o.tur === 'liste') o = kosu.R.izler[acik]?.tur === 'liste' ? kosu.R.izler[acik] : o;
  const ad = acik === 's' ? secIz.ad : deger(acik), z = o.tur !== 'fonk' && zamanli(o), e = { ad: '', renk: null, sira: kosu.R.renkler[ad] ?? 0, adimlar: 1, fonk: false, nokta: false, x: [], y: [] }; let E = [e], yol = null;
  if (o.tur === 'fonk') e.fonk = true; else if (o.tur === 'liste') { e.nokta = true; e.y = o.son.filter(v => typeof v === 'number'); e.x = e.y.map((_, i) => i); }
  else if (o.tur === 'kosul') { const p = paylar(o, 120), s = z ? o.t1 : o.n; e.duz = true; e.pay = p.map(q => q[1]); p.forEach(([k, v], j) => { e.x.push(k, j + 1 < p.length ? p[j + 1][0] : s); e.y.push(v ? 1 : 0, v ? 1 : 0); }); }
  else if (o.tur === 'cisim' || (o.tur === 'vektor' && z)) { const K = kollar(o).filter(q => q.p?.length), [i, j] = duzlem(K); yol = ['x', j === 2 ? 'z' : 'y']; E = K.map((q, m) => ({ ...e, sira: m, renk: kolRenk(q), duz: true, uc: true, x: q.p.map(p => p[i]), y: q.p.map(p => p[j]) })); }
  else if (kollar(o).length > 1) E = kollar(o).map((q, m) => ({ ...e, sira: m, renk: kolRenk(q), x: z ? q.t : q.i, y: q.v }));
  else { e.x = z ? o.t : o.i; e.y = o.v; }
  Cizim.mercek({ an: acik + ad, egriler: E, esit: !!yol, ...(o.tur === 'fonk' ? { getir: (a, b) => { e.ad = ad; kosu.ornekle(e, a, b); e.ad = ''; } } : {}), xAd: yol ? yol[0] : o.tur === 'fonk' ? 'x' : o.tur === 'liste' ? 'index' : z ? 't' : 'step', evet: o.tur === 'kosul', yAd: yol ? yol[1] : o.tur !== 'kosul' ? '' : o.say === 0 ? 'never yes' : o.say === o.n ? 'always yes' : `yes ${o.say} of ${o.n} times` + (e.pay.some(v => v && v < 1) ? ', brighter = more often' : ''), ad: '' });
  $('mercek').hidden = false; $('mercek').firstChild.textContent = o.tur === 'vektor' && !yol ? `|${ad}|` : yol ? ad + (E.length > 1 ? `, ${E.length} paths` : ', path') : ad; $('mEkle').hidden = !cizilebilir(o, ad); $('mEkle').textContent = igneli(ad) ? 'Remove from view' : 'Show in view'; $('sigdir').hidden = true; kir();
}
$('mKapat').innerHTML = ik('<path d="M5 5l10 10M15 5 5 15"/>'); $('mKapat').onclick = mercekKapat;
$('mEkle').onclick = () => { const ad = acik === 's' ? secIz.ad : deger(acik), f = izAl(acik)?.tur === 'fonk'; mercekKapat(); if (igneli(ad)) gorDegis(g => cikar(g, ad)); else ignele(ad, f, null); };

/* ---------- gorunum: hangi degerler nerede gosterilir; kodun disinda, belgeyle saklanir ---------- */
const igneli = ad => (belge.gor || []).some(g => (g.f || g.e).includes(ad) || g.x === ad);
const cikar = (g, ad) => { for (const p of g) { const k = p.f ? 'f' : 'e'; p[k] = p[k].filter(x => x !== ad); if (p.x === ad) delete p.x; } return g.filter(p => (p.f || p.e).length); };
/* bir ad gorunumde kaldikca rengi degismez; yeni ad bos olan ilk rengi alir */
function renkVer() { const e = belge.renk || {}, y = {}, A = [...new Set((belge.gor || []).flatMap(g => g.f || g.e))]; for (const a of A) if (a in e) y[a] = e[a]; for (const a of A) if (!(a in y)) { let i = 0; while (Object.values(y).includes(i)) i++; y[a] = i; } return belge.renk = y; }
function gorDegis(f) { belge.gor = f(kopya(belge.gor)) || belge.gor; gecmisEkle(false); geriDurum(); belgeYaz(); yenidenHesapla(); }
/* yer: null = yeni grafik, {i} = i. grafige ekle, {i, x: true} = i. grafigin yatay ekseni */
function ignele(ad, fonk, yer) {
  gorDegis(g => { const p = yer && g[yer.i]; if (yer?.x) { if (p.e.includes(ad) && p.e.length === 1) return g; p.e = p.e.filter(x => x !== ad); p.x = ad; } else if (p) { const k = fonk ? 'f' : 'e'; if (!p[k].includes(ad)) p[k].push(ad); if (p.x === ad) delete p.x; } else g.push(fonk ? { f: [ad] } : { e: [ad] }); return g; });
}
Cizim.api.adBasildi = ad => { const n = [...resimler.keys()].find(n => deger(n) === ad); if (n !== undefined) { mercekAc(n); $('kod').scrollTop = Math.max(0, n * 24 - $('kod').clientHeight / 2); } else gorDegis(g => cikar(g, ad)); };
Cizim.api.eksenBasildi = i => { if (!belge.gor[i]?.x) return false; gorDegis(g => { delete g[i].x; return g; }); return true; };
function kayipYaz() { const k = kosu?.kayip || [], h = $('kayip'); h.hidden = !k.length; if (k.length) h.firstChild.textContent = `${k.join(', ')} ${k.length > 1 ? 'are' : 'is'} no longer in the code`; }
$('kayip').lastChild.onclick = () => { const k = kosu.kayip; gorDegis(g => k.reduce(cikar, g)); };
/* surukleme basinca sahnede acilan yerler */
function yerler(ad, fonk) {
  const kap = $('birakma'), r = $('sahne').getBoundingClientRect(), L = [], H = Cizim.hucreler(), ig = H.filter(h => h.g?.igne !== undefined), koy = (t, x, y, w, h, yer) => { const d = S('div'); d.textContent = t; d.style.cssText = `left:${x + 4}px;top:${y + 4}px;width:${w - 8}px;height:${h - 8}px`; L.push({ d, x: x + r.left, y: y + r.top, w, h, yer }); };
  if (!ig.length) koy('Show here', 0, 0, r.width, r.height, null);
  else { const bos = H.find(h => h.tip === 'sahne'); if (bos) koy('New graph', bos.x, bos.y, bos.w, bos.h, null); for (const h of ig) { const p = belge.gor[h.g.igne], ust = bos || h !== ig[0] ? 0 : 52, al = p.f ? 0 : 44; if (ust) koy('New graph', h.x, h.y, h.w, ust, null); if (!!p.f === fonk) koy('Same graph', h.x, h.y + ust, h.w, h.h - ust - al, { i: h.g.igne }); if (al && !fonk) koy('Horizontal axis', h.x, h.y + h.h - al, h.w, al, { i: h.g.igne, x: true }); } }
  kap.replaceChildren(...L.map(q => q.d)); return L;
}
function metinDegis(y) { const oy = oynuyor; metin.value = y; yazildi(false); clearTimeout(canliZ); oynuyor = oy; yenidenHesapla(); }

/* resmi tutup birakma: sahneye birakinca grafik, koda birakinca adi yazilir */
const harf = () => { const c = S('canvas').getContext('2d'); c.font = "400 16px 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace"; return c.measureText('0'.repeat(100)).width / 100; };
function kodYeri(x, y) { const r = $('ic').getBoundingClientRect(), k = $('kod').getBoundingClientRect(); if ($('kod').hidden || y < k.top || y > k.bottom || x < k.left || x > k.right) return null; const L = metin.value.split('\n'), s = Math.floor((y - r.top) / 24); if (s < 0 || s >= L.length) return null; const c = Math.max(0, Math.min(L[s].length, Math.round((x - r.left) / harf()))), bas = L.slice(0, s).join('\n').length + (s ? 1 : 0); let a = c, b = c; const R = /[\p{L}_][\p{L}\p{N}_.]*|(?:\d+(?:\.(?!\.)\d*)?|\.\d+)/gu; let m; while ((m = R.exec(L[s]))) if (m.index <= c && c <= m.index + m[0].length) { a = m.index; b = m.index + m[0].length; } return { s, a, b, i: bas + a, j: bas + b }; }
function tut2(e, n) {
  if (e.button) return; e.preventDefault(); const b = e.currentTarget, x0 = e.clientX, y0 = e.clientY, ad = deger(n), h = $('tasinan'), pay = e.pointerType === 'touch' ? 44 : 0, sr = $('sahne'); let suruk = false, yer = null, ustte = null, Y = []; try { b.setPointerCapture(e.pointerId); } catch { }
  const hg = harf(), o = izAl(n), fonk = o?.tur === 'fonk', cizilir = cizilebilir(o, ad);
  b.onpointermove = v => { if (!suruk && Math.hypot(v.clientX - x0, v.clientY - y0) < 8) return; if (!suruk) { suruk = true; $('ipucu').hidden = true; h.hidden = false; h.textContent = ad; mercekKapat(); Cizim.ciz(); Y = cizilir ? yerler(ad, fonk) : []; $('birakma').hidden = !cizilir; } const x = v.clientX, y = v.clientY - pay, r = sr.getBoundingClientRect(); h.style.transform = `translate(${Math.max(4, Math.min(innerWidth - h.offsetWidth - 4, x - h.offsetWidth / 2))}px,${y - 40}px)`; const yeniU = y > r.top ? Y.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) || null : null; if (yeniU !== ustte) { ustte?.d.classList.remove('ustte'); yeniU?.d.classList.add('ustte'); ustte = yeniU; } yer = ustte ? null : kodYeri(x, y); const q = $('hedef'); q.hidden = !yer; if (yer) { q.style.top = yer.s * 24 + 'px'; q.style.left = yer.a * hg - 2 + 'px'; q.style.width = Math.max(4, (yer.b - yer.a) * hg + 4) + 'px'; } };
  b.onpointerup = b.onpointercancel = v => { b.onpointermove = b.onpointerup = b.onpointercancel = null; h.hidden = $('birakma').hidden = $('hedef').hidden = true; kir(); if (v.type !== 'pointerup') return; if (suruk && !cizilir && v.clientY - pay < sr.getBoundingClientRect().bottom && v.clientX > sr.getBoundingClientRect().left) return bildir(o?.tur === 'cisim' ? 'This shape is already in the view' : 'This one cannot be graphed. Tap it to enlarge'); if (!suruk) return mercekAc(n); if (ustte) { bildi(); Tg?.titre(); ignele(ad, fonk, ustte.yer); } else if (yer) { const s = metin.value; if (s.slice(yer.i, yer.j) !== ad) metinDegis(s.slice(0, yer.i) + ad + s.slice(yer.j)); } };
}
/* kodda bir parca secilince onun resmi */
function secimBak() {
  clearTimeout(secZ); secZ = setTimeout(() => {
    const a = metin.selectionStart, b = metin.selectionEnd, s = metin.value, ifade = s.slice(a, b).trim(); if (document.activeElement !== metin || a === b) { if (acik === 's') mercekKapat(); return; } if (!ifade || /\n/.test(ifade) || ifade.length > 80 || /^[\d.]+$/.test(ifade) || kodDegisti || hataVar) return;
    const satir = s.slice(0, a).split('\n').length, o = Motor.olc(s, { degerler, tohum, izle: false, secim: { satir, ifade } }, 10, 80)?.izler.s; if (!o || !o.tur || o.tur === 'liste') { if (acik === 's') mercekKapat(); return; } secIz = { o, ad: ifade, satir }; acik = 's'; mercekYenile();
  }, 200);
}
$('sigdir').onclick = () => { Cizim.sigdir(); kir(); };

/* ---------- cekmece: listeler, ekleme ---------- */
let donus = null;
function kapat() { $('cekmece').hidden = $('perde').hidden = true; donus?.focus?.(); donus = null; } $('perde').onclick = kapat;
function cekmece(...ic) { donus = document.activeElement === metin ? null : document.activeElement; metin.blur(); $('ipucu').hidden = true; const c = $('cekmece'); c.replaceChildren(...ic); c.hidden = $('perde').hidden = false; c.scrollTop = 0; c.querySelector('button')?.focus({ preventScroll: true }); }
const bas_ = (e, t) => { const h = S(e); h.textContent = t; return h; };
const dugme = (t, f, c = '') => { const b = S('button'); b.textContent = t; b.className = c; b.onclick = f; return b; };
const satirYap = (ad, not, f, ek) => { const d = S('div'), b = S('button'), k = bas_('b', ad); d.className = 'sat'; b.append(k); if (not) b.append(bas_('small', not)); b.onclick = f; d.append(b); if (ek) d.append(ek); return d; };
const tarih = z => { const g = new Date(z), b = new Date(); return g.toDateString() === b.toDateString() ? 'Today ' + g.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : g.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); };
const menuAc = benim => {
  const L = depo.liste.toSorted ? depo.liste.toSorted((a, b) => b.zaman - a.zaman) : [...depo.liste].sort((a, b) => b.zaman - a.zaman);
  const yeni = dugme('New simulation', () => { kapat(); ac({ id: null, ad: '', kod: '' }); metin.focus(); }, 'ana'), ic = S('div'), sec = S('div'); sec.className = 'sec2';
  const kayitli = () => L.length ? L.map(b => { const s = S('button'); s.className = 'kare'; s.innerHTML = ik(IK.sil); s.setAttribute('aria-label', 'Delete ' + (b.ad || 'Untitled')); s.onclick = () => { const i = depo.liste.indexOf(b); depo.liste.splice(i, 1); (depo.silinen ||= {})[b.id] = Date.now(); bekleyenler.delete(b.id); bulut?.sil(b.id, depo.silinen[b.id]).catch(() => { }); const acik = belge === b; if (acik) belge = { id: null, ad: b.ad, kod: b.kod, gor: b.gor, goc: true }; sakla(); s.parentElement.remove(); bildir('Deleted', 'Undo', () => { delete depo.silinen[b.id]; b.zaman = Date.now(); bulutaYaz(b); depo.liste.splice(i, 0, b); if (acik) belge = b; sakla(); if (!$('cekmece').hidden) menuAc(true); }); }; const r = satirYap(b.ad || 'Untitled', tarih(b.zaman), () => { kapat(); ac(b); }, s); if (b === belge) r.classList.add('simdi'); return r; }) : [bas_('small', 'Nothing saved yet. Changing an example saves your own copy here.')];
  const ornekler = () => [...new Set(ORNEKLER.map(o => o.konu))].flatMap(k => [bas_('h3', k), ...ORNEKLER.filter(o => o.konu === k).map(o => satirYap(o.ad, o.not, () => { kapat(); ac({ id: null, ad: o.ad, kod: o.kod, gor: kopya(o.gor) }); }))]);
  const goster2 = b => { ic.replaceChildren(...(b ? kayitli() : ornekler())); [...sec.children].forEach((d, i) => d.setAttribute('aria-pressed', !!i === b)); };
  sec.append(dugme('Examples', () => goster2(false)), dugme('My simulations', () => goster2(true))); goster2(benim);
  cekmece(yeni, sec, ic, bas_('h2', 'This simulation'), satirYap('Copy code', 'To move it to another device or share it', () => { kapat(); kopyala(); }), ...(Tg?.tamEkranVar ? [satirYap(Tg.tamEkran() ? 'Leave full screen' : 'Full screen', 'Hides the Telegram bar', () => { kapat(); Tg.tamEkranDegis(); })] : []));
};
$('menu').onclick = () => menuAc(false);
const PARCA = {
  Shapes: { Circle: 'ball = circle(0, 0, r=0.5)', Box: 'block = box(0, 0, 1, 1)', Spring: 'spring1 = spring(0, 0, 3, 0)', Arrow: 'arrow1 = arrow(0, 0, 1, 1)', Line: 'ground = line(-5, 0, 5, 0)', Text: 'note = text(0, 2, "hello")', 'Sphere (3D)': 'ball = sphere(0, 0, 0, r=0.5)', 'Box (3D)': 'block = box(0, 0, 0, 1, 1, 1)' },
  Code: { Loop: 'loop:\n    ', Repeat: 'repeat 10:\n    ', If: 'if x > 0:\n    ', Function: 'def f(x):\n    return x**2', Slider: 'k = 5 ~ 0..10', Random: 'x = random(0, 1)' },
  Other: { Print: 'print(x)', Button: 'if pressed("jump"):\n    ' },
};
const BILGI = [['picture beside a line', 'How that value changes. Tap it to enlarge, drag it up to show it in the view, or drag it into the code to use its name'], ['select part of a line', 'Shows the picture of just that part'], ['ball = circle(0, 0)', 'Puts a shape in the view. Its picture is the path it takes, in its own color. trail=True draws the path in the view too'], ['name above a graph', 'Tap it to find its line or to remove it. Dropping a picture on the bottom edge of a graph makes it the horizontal axis'], ['def f(x):', 'Its picture is the shape of the function. Drag it up, then pinch the graph to change the range'], ['w = 5 ~ 1..50', 'Slider. Moving it changes the number in the code'], ['loop:', 'Repeats until stopped. t and dt are ready to use; dt is 1/60 unless you set it'], ['repeat 10:', 'Runs the block 10 times at once'], ['circle(x, y, r=1, trail=True)', 'trail=True shows the path'], ['ball.x  ball.pos  ball.color', 'Properties you can change'], ['vec(1, 2, 0)', 'Works with mag, hat, dot and cross'], ['held("left")', 'Adds a button on screen. pressed() fires once per press'], ['touch.x  touch.down', 'Where your finger is in a 2D scene'], ['collide(a, b)', 'For circles, spheres and boxes'], ['break', 'Ends the loop']];
$('ekle').onclick = () => {
  const i = metin.selectionStart; const koy = (p, a) => {
    // kurulum parcalari donguden once, digerleri dongunun altindaki olu bolgeye degil icine
    const LL = metin.value.split('\n'), li = LL.findIndex(l => /^(loop|her ad[ıi]m|while\b.*)\s*:/.test(l)), im = metin.value.slice(0, i).split('\n').length - 1; if (li >= 0) {
      let so = li + 1; while (so < LL.length && (!LL[so].trim() || /^\s/.test(LL[so]))) so++; while (so > li + 1 && !LL[so - 1].trim()) so--; const kurulum = a in PARCA.Shapes || a === 'Slider' || a === 'Function';
      if (kurulum && im >= li || !kurulum && a !== 'Loop' && im >= so) { kapat(); const k = kurulum ? li : so, y = p.split('\n').map(l => (kurulum ? '' : '    ') + l); LL.splice(k, 0, ...y); const yer = LL.slice(0, k + y.length).join('\n').length; metin.value = LL.join('\n'); metin.focus(); metin.setSelectionRange(yer, yer); yazildi(false); canliBasla(); gorun(); return; } } kapat(); const s = metin.value; let sb = s.lastIndexOf('\n', i - 1) + 1, ss = s.indexOf('\n', i); if (ss < 0) ss = s.length; const l = s.slice(sb, ss), g = /^ */.exec(l)[0] + (l.replace(/#.*$/, '').trimEnd().endsWith(':') ? '    ' : ''), y = p.replace(/\n/g, '\n' + g); metin.focus(); if (l.trim()) degistir(ss, ss, '\n' + g + y); else degistir(sb + l.length, ss, (l ? '' : '') + y); canliBasla(); gorun(); };
  const T = S('table'); BILGI.forEach(([a, b]) => { const r = T.insertRow(); r.insertCell().textContent = a; r.insertCell().textContent = b; });
  const degisken = () => { const L = metin.value.split('\n').map((l, j) => [HEDEF.exec(l.trim())?.[1], /^\s/.test(l), j]).filter(q => q[0] && !/^(t|dt)$/.test(q[0])); const o = kosu?.R.izler || {}, sayi = q => o[q[2] + 1]?.tur === 'sayi'; return (L.findLast(q => q[1] && sayi(q)) || L.find(sayi) || ['x'])[0]; };
  const uyarla = (a, k) => ['Print', 'If'].includes(a) ? k.replace(/\bx\b/, degisken()) : k;
  cekmece(bas_('h2', 'Insert code'), ...Object.entries(PARCA).flatMap(([b, p]) => { const d = S('div'); d.className = 'par'; d.append(...Object.entries(p).map(([a, k]) => dugme(a, () => koy(uyarla(a, k), a)))); return [bas_('h3', b), d]; }), bas_('h2', 'Quick reference'), T);
};
let bz = 0; function bildir(m, d, f) { const b = $('bildirim'); b.replaceChildren(m); if (d) b.append(dugme(d, () => { b.hidden = true; f(); })); b.hidden = false; clearTimeout(bz); bz = setTimeout(() => { b.hidden = true; }, d ? 6000 : 2400); }
$('ornekAc').onclick = () => $('menu').click();
const kopyala = async () => { try { await navigator.clipboard.writeText(metin.value); bildir('Code copied'); } catch { metin.focus(); metin.select(); bildir('Code selected, you can copy it now'); } };
$('ad').onchange = () => { belge.ad = $('ad').value.trim(); $('ad').value = belge.ad; if (!metinBos()) belgeYaz(); }; $('ad').onkeydown = e => { if (e.key === 'Enter') $('ad').blur(); };

/* ---------- baslat ---------- */
Cizim.bagla($('tuval'), kir);
const temaKoy = () => { const t = kok.dataset.theme, g = Tg ? Tg.gece() : t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; kok.classList.toggle('gece', g); Cizim.tema(g ? 'gece' : 'gun'); Tg?.renk(TEMA[g ? 'gece' : 'gun'].zemin); kir(); };
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', temaKoy); const mo = new MutationObserver(temaKoy); mo.observe(kok, { attributes: true, attributeFilter: ['data-theme'] }); temaKoy(); ro.observe($('sahne'));
document.addEventListener('visibilitychange', () => { eskiZaman = 0; }); document.fonts?.ready.then(() => { boyut(); });
boyut(); const a0 = depo.liste.find(b => b.id === depo.acik); const o0 = ORNEKLER.find(o => o.ad === depo.ornek); ac(a0 || (o0 ? { id: null, ad: o0.ad, kod: o0.kod, gor: kopya(o0.gor) } : { id: null, ad: '', kod: '' })); requestAnimationFrame(kare);

/* ---------- Telegram ---------- */
function geriTusu() { if (!$('cekmece').hidden) kapat(); else if (acik !== null) mercekKapat(); else goster('kod'); }
async function esitle() {
  if (!bulut) return; bosalt(); let y; try { y = await bulut.esitle({ liste: depo.liste, silinen: depo.silinen }); } catch { return bildir('Could not reach your Telegram storage'); }
  if (!y.gelen.length && !y.silinen.length) return; const aId = belge.id; let yenile = false;
  for (const b of y.gelen) { const i = depo.liste.findIndex(q => q.id === b.id); if (i >= 0 && depo.liste[i].zaman >= b.zaman) continue; if (i >= 0) depo.liste[i] = b; else depo.liste.push(b); if (b.id === aId) yenile = b; }
  for (const id of y.silinen) { depo.liste = depo.liste.filter(b => b.id !== id); if (id === aId) belge = { ...belge, id: null }; }
  sakla(); if (yenile) ac(yenile);
}
if (Tg) { Tg.temaDegisti(temaKoy); Tg.boyDegisti(boyut); Tg.tamEkranOlmadi(() => bildir('Full screen is not available here')); Tg.ayrildi(bosalt); Tg.dondu(esitle); addEventListener('pagehide', bosalt); document.addEventListener('visibilitychange', () => { if (document.hidden) bosalt(); }); esitle(); }
}
