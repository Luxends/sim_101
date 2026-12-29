/* Sahne ve grafik cizimi: tek canvas, 2B ve 3B ayni cizgi dili */
/* Renkler gorselden: tahta #262931, zemin #cabd9d, gomlek #8199e4, kablo #d38854, kapak #867b53, LED #d4415c.
   Gunduz temasinda yazi ve egri olacak renkler okunsun diye ayni tonda koyulastirildi. */
const TEMA = {
  gun: { zemin: '#dcd2b7', izgara: '#cabd9d', eksen: '#867b53', yazi: '#262931', soluk: '#585241', cisim: '#383b3f', kart: '#262931', seri: ['#3148a6', '#97400f', '#575018', '#a01c3a'], kartSeri: ['#8fa6ee', '#dc9665', '#cfc348', '#ef8093'] },
  gece: { zemin: '#262931', izgara: '#353841', eksen: '#6d6a66', yazi: '#e8dfc8', soluk: '#afa086', cisim: '#cabd9d', kart: '#3d414b', seri: ['#8fa6ee', '#dc9665', '#cfc348', '#ef8093'], kartSeri: ['#a3b6f4', '#e5a67a', '#d9ce5a', '#f59aa9'] },
};
const Cizim = (() => {
const YAZI = "400 13px 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace";
const BOSLUK = 8;
let cv, cx, W = 0, H = 0, tema = TEMA.gun, kosu = null, hucreler = [], durum = {}, okuma = null;
const bicim = (v, adim) => { if (v === 0) return '0'; const a = Math.abs(v); if (a >= 1e5 || a < 1e-3) return v.toExponential(adim ? 1 : 2).replace('e+', 'e').replace('-', '−'); const b = adim ? Math.max(0, Math.min(6, -Math.floor(Math.log10(adim) + 1e-9))) : a >= 1000 ? 1 : a >= 1 ? 2 : 4; return v.toFixed(b).replace('-', '−'); };
const guzel = (aralik, n) => { const h = aralik / Math.max(1, n), u = 10 ** Math.floor(Math.log10(h)), k = h / u; return (k <= 1.15 ? 1 : k <= 2.3 ? 2 : k <= 5.75 ? 5 : 10) * u; };
const ton = (h, k) => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const h2 = k < 0 ? 0 : 255, a = Math.abs(k); return `rgb(${c.map(v => Math.round(v + (h2 - v) * a))})`; };
const cizgi = (n, r, w = 2) => { cx.strokeStyle = r; cx.lineWidth = w; cx.beginPath(); n.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.stroke(); };

/* koru: kaydirici oynarken olcek yerinde kalsin, yalnizca sigmiyorsa ya da cok bos kaldiysa degissin */
function sifirla(k, olcu, koru) {
  kosu = k; const eski = durum; durum = {}; if (!koru) okuma = null; if (!k) return;
  const uygun = (ar, y, eks) => ar && eks.every(i => { const a = ar[i + 1] - ar[i], b = y[i + 1] - y[i]; return y[i] >= ar[i] - a * .001 && y[i + 1] <= ar[i + 1] + a * .001 && (b > a * .35 || b < 1e-12); });
  const kur = (an, y, eks) => { const e = koru && eski[an], D = durum[an] = {}; if (e) for (const x of ['bak', 'elle', 'yakin', 'dondu', 'yon', 'egim']) if (x in e) D[x] = e[x]; if (e?.elle) { D.mx = e.mx; D.my = e.my; D.ol = e.ol; } if (y && y.slice(0, 4).every(Number.isFinite)) D.ar = e && uygun(e.ar, y, eks) ? e.ar : y.slice(); };
  kur('sahne', olcu?.sahne, [0, 2]); (olcu?.grafikler || []).forEach((y, i) => kur('g' + i, y, [0, 2]));
}
/* veri olcegin disina tasarsa kare kare degil, bir kerede genis bir adimla buyur */
function buyut(ar, y, eks, pay) { for (const i of eks) { const en = Math.max(ar[i + 1] - ar[i], y[i + 1] - y[i]), t = en * 1e-9; if (y[i] < ar[i] - t) ar[i] = y[i] - en * pay; if (y[i + 1] > ar[i + 1] + t) ar[i + 1] = y[i + 1] + en * pay; } return ar; }
function boyutla() { const d = Math.min(3, devicePixelRatio || 1), r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); cx.setTransform(d, 0, 0, d, 0, 0); }
/* mercek: tek bir degerin buyuk resmi, sahnenin yerine cizilir */
let buyuk = null; function mercek(g) { if (!g || !buyuk || g.an !== buyuk.an) { delete durum.mercek; okuma = null; } buyuk = g; }
function yerlestir() {
  const L = []; if (!kosu) return L; if (buyuk) return [{ tip: 'grafik', an: 'mercek', g: buyuk, x: 0, y: 44, w: W, h: H - 44 }]; if (kosu.R.cisimler.some(o => o.görünür)) L.push({ tip: 'sahne', an: 'sahne' });
  kosu.R.grafikler.forEach((g, i) => { if (g.getir) { const D = durum['g' + i]; g.getir(...(D?.bak || [-10, 10])); } if (g.egriler.some(e => e.x.length)) L.push({ tip: 'grafik', an: 'g' + i, g }); });
  const n = L.length; if (!n) return L; let en = 1, ep = 1e9; for (let k = 1; k <= n; k++) { const s = Math.ceil(n / k), o = Math.abs(Math.log((W / k) / (H / s) / 1.4)) + (k * s - n) * .3; if (o < ep) { ep = o; en = k; } } if (W < 560 && n <= 3) en = 1;
  const s = Math.ceil(n / en); L.forEach((h, i) => { const sat = Math.floor(i / en), bu = sat === s - 1 ? n - en * (s - 1) : en; h.x = (i % en) * W / bu; h.y = sat * H / s; h.w = W / bu; h.h = H / s; }); return L;
}
function ciz() {
  cx.fillStyle = tema.zemin; cx.fillRect(0, 0, W, H); cx.font = YAZI; cx.lineJoin = cx.lineCap = 'round'; cx.textBaseline = 'alphabetic';
  hucreler = yerlestir();
  for (const h of hucreler) { cx.save(); cx.beginPath(); cx.rect(h.x, h.y, h.w, h.h); cx.clip(); cx.translate(h.x, h.y); if (h.tip === 'grafik') grafik(h); else sahne(h); cx.restore(); }
}

/* ---------- grafik ---------- */
function grafik(h) {
  const g = h.g; if (h.an === 'mercek' && g.getir) g.getir(...(durum.mercek?.bak || [-10, 10])); const E = g.egriler.filter(e => e.x.length), D = durum[h.an] ??= {}; D.adlar = [];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const e of E) { const s = e.fonk || !e._s || e._n > e.x.length ? (e._s = [Infinity, -Infinity, Infinity, -Infinity], e._n = 0, e._s) : e._s; for (let i = e._n; i < e.x.length; i++) { const x = e.x[i], y = e.y[i]; if (x < s[0]) s[0] = x; if (x > s[1]) s[1] = x; if (y < s[2]) s[2] = y; if (y > s[3]) s[3] = y; } e._n = e.x.length; x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[1]); y0 = Math.min(y0, s[2]); y1 = Math.max(y1, s[3]); }
  if (E.every(e => e.fonk)) { const t = E.flatMap(e => e.y.filter(Number.isFinite)).sort((a, b) => a - b), a = t[Math.floor(t.length * .02)], b = t[Math.floor(t.length * .98)], o = (b - a) || 1; y0 = Math.max(y0, a - o * .5); y1 = Math.min(y1, b + o * .5); }
  if (!E.some(e => e.fonk)) { const y = [x0, x1, y0, y1]; D.ar = D.ar ? buyut(D.ar, y, [0, 2], .5) : y; [x0, x1, y0, y1] = D.ar; }
  const ac = (a, b) => { if (b - a < 1e-12 * Math.max(1, Math.abs(a))) { const d = Math.abs(a) * .1 || 1; return [a - d, b + d]; } return [a, b]; }; [x0, x1] = ac(x0, x1); [y0, y1] = ac(y0, y1);
  const zaman = /^(t|n|step)$/.test(g.xAd || '') || E.every(e => e.fonk); if (!zaman) { const p = (x1 - x0) * .06; x0 -= p; x1 += p; } { const p = (y1 - y0) * .08; y0 -= p; y1 += p; }
  if (g.evet) { y0 = -.08; y1 = 1.08; } if (D.bak) [x0, x1, y0, y1] = D.bak;
  if (g.esit && !D.bak) { const p = h.w - 64, q = h.h - 52, a = Math.max((x1 - x0) / p, (y1 - y0) / q), mx = (x0 + x1) / 2, my = (y0 + y1) / 2; x0 = mx - a * p / 2; x1 = mx + a * p / 2; y0 = my - a * q / 2; y1 = my + a * q / 2; }
  const ust = 28, alt = 24, sag = 16, yp = h.h - ust - alt, ya = guzel(y1 - y0, yp / 32); let sol = 24;
  const yT = []; if (g.evet) { yT.push([0, 'no'], [1, 'yes']); sol = 44; } else for (let i = Math.ceil(y0 / ya); i * ya <= y1; i++) { const m = bicim(i * ya, ya); yT.push([i * ya, m]); sol = Math.max(sol, cx.measureText(m).width + 16); }
  const xp = h.w - sol - sag; if (yp < 20 || xp < 20) return;
  const xa = guzel(x1 - x0, xp / 72); const X = x => sol + (x - x0) / (x1 - x0) * xp, Y = y => ust + (y1 - y) / (y1 - y0) * yp; Object.assign(D, { x0, x1, y0, y1, sol, ust, xp, yp, X, Y });
  cx.fillStyle = tema.soluk; cx.textAlign = 'right'; for (const [y, m] of yT) { cizgi([[sol, Y(y)], [sol + xp, Y(y)]], Math.abs(y) < ya / 2 ? tema.eksen : tema.izgara, 1); cx.fillText(m, sol - 8, Y(y) + 4); }
  const xw = g.xAd ? cx.measureText(g.xAd).width : 0; cx.textAlign = 'center'; for (let i = Math.ceil(x0 / xa); i * xa <= x1; i++) { const x = i * xa, m = bicim(x, xa); cizgi([[X(x), ust], [X(x), ust + yp]], i === 0 ? tema.eksen : tema.izgara, 1); const g2 = cx.measureText(m).width / 2; if (X(x) + g2 < h.w - 16 - xw) cx.fillText(m, X(x), h.h - 8); }
  // ust satir: eksen adi ve egri adlari, veriyle cakismaz
  cx.textAlign = 'left'; let lx = sol; const adli = E.filter(e => e.ad); if (g.yAd || g.ad) { cx.fillStyle = tema.yazi; const m = g.ad || g.yAd; if (g.ad || adli.length !== 1) { cx.fillText(m, lx, 18); lx += cx.measureText(m).width + 16; } }
  const kes = (m, w) => { if (cx.measureText(m).width <= w) return m; while (m && cx.measureText(m + '…').width > w) m = m.slice(0, -1); return m + '…'; };
  E.forEach((e, i) => { if (!e.ad || lx > h.w - 32) return; const x0ad = lx, ad = kes(e.ad, (h.w - 8 - lx) / Math.max(1, E.length - i) - 20); cx.fillStyle = renk(e); cx.beginPath(); cx.arc(lx + 4, 14, 4, 0, 7); cx.fill(); cx.fillText(ad, lx + 12, 18); lx += cx.measureText(ad).width + 28; if (g.igne !== undefined) D.adlar.push({ ad: e.ad, x: x0ad - 8, w: lx - x0ad }); });
  if (g.xAd) { cx.fillStyle = tema.yazi; cx.textAlign = 'right'; cx.fillText(g.xAd, h.w - 8, h.h - 8); }
  cx.save(); cx.beginPath(); cx.rect(sol, ust - 4, xp + 4, yp + 8); cx.clip();
  const noktali = [];
  for (const e of E) {
    const r = renk(e), n = e.x.length; let yol = 0, px, py, acik = false; cx.strokeStyle = r; cx.lineWidth = 2; cx.beginPath();
    for (let i = 0; i < n; i++) { const y = e.y[i]; if (y !== y) { acik = false; continue; } const a = X(e.x[i]), b = Math.max(-1e4, Math.min(1e4, Y(y))); if (acik) { yol += Math.hypot(a - px, b - py); if (!(Math.abs(a - px) < .3 && Math.abs(b - py) < .3)) cx.lineTo(a, b); else continue; } else cx.moveTo(a, b); acik = true; px = a; py = b; }
    if (g.evet) { cx.fillStyle = r; e.pay.forEach((v, j) => { if (!v) return; const a = X(e.x[2 * j]); cx.globalAlpha = .3 + .7 * v; cx.fillRect(a, Y(1), Math.max(2, X(e.x[2 * j + 1]) - a), Y(0) - Y(1)); }); cx.globalAlpha = 1; } else if (!e.nokta) cx.stroke();
    if (!e.fonk && !e.duz) noktali.push([e, r, yol / n]);
  }
  // adim noktalari: grafikteki butun egrilerde ya hep ya hic
  const hepsi = noktali.every(q => q[2] > 9 && q[0].x.length <= 80);
  for (const [e, r] of noktali) if (hepsi || e.nokta) { cx.fillStyle = r; for (let i = 0; i < e.x.length; i++) { cx.beginPath(); cx.arc(X(e.x[i]), Y(e.y[i]), 3, 0, 7); cx.fill(); } }
  if (!okuma || okuma.an !== h.an) for (const e of E) if (!e.fonk && (!e.duz || e.uc) && (!kosu.bitti || e.uc)) { const n = e.x.length - 1; cx.fillStyle = renk(e); cx.beginPath(); cx.arc(X(e.x[n]), Y(e.y[n]), 5, 0, 7); cx.fill(); }
  if (okuma && okuma.an === h.an) oku(h, E, D);
  cx.restore();
}
const renk = e => e.renk || tema.seri[e.sira % 4];
function oku(h, E, D) {
  let en = null, eu = Infinity; const { X, Y } = D, tek = E.every(e => /^(t|n|step)$/.test(h.g.xAd || '') || e.fonk);
  for (const e of E) for (let i = 0; i < e.x.length; i++) { const dx = X(e.x[i]) - okuma.x, dy = tek ? 0 : Y(e.y[i]) - okuma.y, u = dx * dx + dy * dy; if (u < eu) { eu = u; en = [e, i]; } }
  if (!en) return; const [e0, i0] = en, sat = [];
  for (const e of E) { const i = e.adimlar === e0.adimlar ? Math.min(i0, e.x.length - 1) : Math.min(e.x.length - 1, Math.round(i0 * e0.adimlar / e.adimlar)); if (e.y[i] !== e.y[i]) continue; cx.beginPath(); cx.arc(X(e.x[i]), Y(e.y[i]), 7, 0, 7); cx.fillStyle = tema.zemin; cx.fill(); cx.strokeStyle = renk(e); cx.lineWidth = 2; cx.stroke(); sat.push([e, `${h.g.xAd || 'x'} ${bicim(e.x[i])}  ${(h.g.yAd || (E.length > 1 ? '' : e.ad) || 'y').slice(0, 8)} ${bicim(e.y[i])}`]); }
  const w = Math.max(...sat.map(s => cx.measureText(s[1]).width)) + 24, b = sat.length * 20 + 12, sagda = okuma.x > D.sol + D.xp / 2, altta = okuma.y > D.ust + D.yp / 2; const kx = sagda ? D.sol + 8 : D.sol + D.xp - w - 8, ky = altta ? D.ust + 8 : D.ust + D.yp - b - 8;
  cx.fillStyle = tema.kart; cx.beginPath(); cx.roundRect(kx, ky, w, b, 8); cx.fill(); cx.textAlign = 'left'; sat.forEach(([e, m], i) => { cx.fillStyle = e.renk ? ton(e.renk, .4) : tema.kartSeri[e.sira % 4]; cx.fillText(m, kx + 12, ky + 20 + i * 20); });
}

/* ---------- sahne ---------- */
const { yaricap } = Motor;
function sahne(h) {
  const R = kosu.R, D = durum.sahne ??= {}, uc = R.cisimler.some(o => o._3 && o.görünür), simdi = Motor.sinir(R, Motor.bosSinir()), s = D.ar = D.ar ? buyut(D.ar, simdi, [0, 2, 4], .25) : simdi; D.uc = uc; const O = R.cisimler.filter(o => o.görünür);
  const m = [(s[0] + s[1]) / 2, (s[2] + s[3]) / 2, (s[4] + s[5]) / 2]; const yak = (a, b) => { D[a] = b; };
  let P;
  if (!uc) {
    const ic = 24; let ol = Math.min((h.w - 2 * ic) / Math.max(s[1] - s[0], 1e-9), (h.h - 2 * ic) / Math.max(s[3] - s[2], 1e-9)); if (Math.max(s[1] - s[0], s[3] - s[2]) <= 0) ol = 40; if (R.sahne.range) ol = Math.min(h.w, h.h) / 2 / R.sahne.range;
    if (!D.elle) { yak('mx', R.sahne.range ? 0 : m[0]); yak('my', R.sahne.range ? 0 : m[1]); yak('ol', ol); }
    P = (x, y) => [h.w / 2 + (x - D.mx) * D.ol, h.h / 2 - (y - D.my) * D.ol, D.ol, 0]; D.ters = (px, py) => [(px - h.w / 2) / D.ol + D.mx, (h.h / 2 - py) / D.ol + D.my];
    const a = guzel(h.w / D.ol, h.w / 64), [l, t] = D.ters(0, 0), [r, b] = D.ters(h.w, h.h); cx.fillStyle = tema.soluk; cx.textAlign = 'left';
    for (let i = Math.ceil(l / a); i * a <= r; i++) { const x = P(i * a, 0)[0]; cizgi([[x, 0], [x, h.h]], i ? tema.izgara : tema.eksen, 1); if (x > 8 && x < h.w - 32) cx.fillText(bicim(i * a, a), x + 4, h.h - 8); }
    for (let i = Math.ceil(b / a); i * a <= t; i++) { const y = P(0, i * a)[1]; cizgi([[0, y], [h.w, y]], i ? tema.izgara : tema.eksen, 1); if (y > 24 && y < h.h - 32) cx.fillText(bicim(i * a, a), 4, y - 4); }
  } else {
    D.yon ??= .5; D.egim ??= .42; const Rr = R.sahne.range || Math.max(1e-9, Math.hypot(s[1] - s[0], s[3] - s[2], s[5] - s[4]) / 2); yak('R', Rr); yak('mx', R.sahne.range ? 0 : m[0]); yak('my', R.sahne.range ? 0 : m[1]); yak('mz', R.sahne.range ? 0 : m[2]);
    const uzak = D.R * 3.2, od = Math.min(h.w, h.h) / 2 * 2.9 * (D.yakin ?? 1), c = Math.cos(D.yon), q = Math.sin(D.yon), ce = Math.cos(D.egim), se = Math.sin(D.egim);
    P = (x, y, z) => { x -= D.mx; y -= D.my; z -= D.mz; const a = x * c - z * q, b = x * q + z * c, y2 = y * ce - b * se, d = uzak - (b * ce + y * se), k = od / Math.max(d, uzak * .05); return [h.w / 2 + a * k, h.h / 2 - y2 * k, k, d]; }; D.ters = null;
    const duz = s[5] - s[4] <= 2.2 * Math.max(0, ...O.map(yaricap)) + 1e-9 && s[3] - s[2] > 1.5 * (s[5] - s[4]), a = guzel(D.R * 2, 6), n = Math.ceil(D.R * 1.2 / a), o = v => Math.round(v / a) * a, gx = o(D.mx), gb = duz ? o(D.my) : o(D.mz), sb = duz ? D.mz : Math.min(s[2], 0) === 0 && s[2] > -D.R * .1 ? 0 : s[2];
    for (let i = -n; i <= n; i++) { const A = duz ? [[gx + i * a, gb - n * a, sb], [gx + i * a, gb + n * a, sb]] : [[gx + i * a, sb, gb - n * a], [gx + i * a, sb, gb + n * a]], B = duz ? [[gx - n * a, gb + i * a, sb], [gx + n * a, gb + i * a, sb]] : [[gx - n * a, sb, gb + i * a], [gx + n * a, sb, gb + i * a]]; cizgi(A.map(p => P(...p)), Math.abs(gx + i * a) < a / 2 ? tema.eksen : tema.izgara, 1); cizgi(B.map(p => P(...p)), Math.abs(gb + i * a) < a / 2 ? tema.eksen : tema.izgara, 1); }
  }
  const isler = []; const son = o => { const p = o.pos, a = o.axis; return [p.x + a.x, p.y + a.y, p.z + a.z]; }; let sr = 0;
  for (const o of O) {
    const p = o.pos, r = Motor.renkCoz(o.color), u = P(p.x, p.y, p.z), alfa = o.opacity; const is = (d, f) => isler.push([uc ? d : 0, () => { cx.globalAlpha = alfa; f(); cx.globalAlpha = 1; }]);
    if (o._iz.length > 1) { const ir = Motor.renkCoz(o.iz_rengi) || r || tema.seri[sr % 4]; is(1e30, () => cizgi(o._iz.map(v => P(v.x, v.y, v.z)), ir)); }
    if (o.tip === 'daire' || o.tip === 'küre') { const c = r || (o.trail ? tema.seri[sr % 4] : tema.cisim), y = Math.max(2, o.radius * u[2]); is(u[3] - o.radius, () => { if (o._3) { const g = cx.createRadialGradient(u[0] - y * .35, u[1] - y * .4, y * .1, u[0], u[1], y); g.addColorStop(0, ton(c, .25)); g.addColorStop(1, ton(c, -.18)); cx.fillStyle = g; } else cx.fillStyle = c; cx.beginPath(); cx.arc(u[0], u[1], y, 0, 7); cx.fill(); }); }
    else if (o.tip === 'nokta') is(u[3], () => { cx.fillStyle = r || tema.cisim; cx.beginPath(); cx.arc(u[0], u[1], 4, 0, 7); cx.fill(); });
    else if (o.tip === 'kutu' && !uc) is(0, () => { cx.save(); cx.translate(u[0], u[1]); cx.rotate(-o.angle); cx.fillStyle = r || tema.cisim; cx.fillRect(-o.w * u[2] / 2, -o.h * u[2] / 2, o.w * u[2], o.h * u[2]); cx.restore(); });
    else if (o.tip === 'kutu') kutu3(o, r || tema.cisim, P, D, is);
    else if (o.tip === 'yazı') is(-1e30, () => { cx.fillStyle = r || tema.yazi; cx.textAlign = 'center'; cx.font = YAZI.replace('13px', '16px'); cx.strokeStyle = tema.zemin; cx.lineWidth = 6; const m = Motor.metin(o.text ?? ''); cx.strokeText(m, u[0], u[1] + 5); cx.fillText(m, u[0], u[1] + 5); cx.font = YAZI; });
    else {
      const e = son(o), v = P(...e), d = (u[3] + v[3]) / 2, c = r || (o.tip === 'çizgi' ? tema.eksen : tema.cisim);
      if (o.tip === 'çizgi') is(d, () => cizgi([u, v], c));
      if (o.tip === 'silindir') is(d, () => { const w = Math.max(2, 2 * o.radius * (u[2] + v[2]) / 2); cx.lineCap = 'butt'; cizgi([u, v], ton(c, -.12), w); cizgi([u, v], ton(c, .12), w * .5); cx.lineCap = 'round'; });
      if (o.tip === 'ok') is(d, () => { const a = Math.atan2(v[1] - u[1], v[0] - u[0]), L = Math.hypot(v[0] - u[0], v[1] - u[1]), b = Math.min(12, L * .5); if (L < 1) return; cizgi([u, [v[0] - Math.cos(a) * b, v[1] - Math.sin(a) * b]], c); cx.fillStyle = c; cx.beginPath(); cx.moveTo(v[0], v[1]); cx.lineTo(v[0] - b * Math.cos(a - .42), v[1] - b * Math.sin(a - .42)); cx.lineTo(v[0] - b * Math.cos(a + .42), v[1] - b * Math.sin(a + .42)); cx.fill(); });
      if (o.tip === 'yay') is(d, () => { const dx = v[0] - u[0], dy = v[1] - u[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, g = Math.min(12, Math.max(4, o.radius * u[2])), n = 10, q = [u]; for (let i = 0; i <= n * 2; i++) { const f = .1 + .8 * i / (n * 2), s2 = i === 0 || i === n * 2 ? 0 : i % 2 ? g : -g; q.push([u[0] + dx * f + nx * s2, u[1] + dy * f + ny * s2]); } q.push(v); cizgi(q, c); });
    }
    if (o.trail && !r) sr++;
  }
  isler.sort((a, b) => b[0] - a[0]).forEach(i => i[1]()); D.P = P;
}
function kutu3(o, c, P, D, is) {
  const p = o.pos, V = Motor.Vec; let ex = o._axis ? o._axis.hat : new V(1, 0, 0), ey = Math.abs(ex.y) > .99 ? new V(1, 0, 0) : new V(0, 1, 0); const ez = ex.cross(ey).hat; ey = ez.cross(ex);
  const E = [[ex, o.w / 2], [ey, o.h / 2], [ez, o.d / 2]], isik = new V(.4, .8, .45).hat;
  for (let i = 0; i < 3; i++) for (const y of [1, -1]) {
    const [n, a] = E[i], [b, bu] = E[(i + 1) % 3], [e, eu] = E[(i + 2) % 3], N = u => Math.max(1, Math.min(8, Math.ceil(2 * u / (D.R * .3)))), nb = N(bu), ne = N(eu), nk = (s, t) => P(p.x + n.x * a * y + b.x * s + e.x * t, p.y + n.y * a * y + b.y * s + e.y * t, p.z + n.z * a * y + b.z * s + e.z * t);
    const q = [nk(-bu, -eu), nk(bu, -eu), nk(bu, eu), nk(-bu, eu)]; const al = q.reduce((t, k, j) => { const l = q[(j + 1) % 4]; return t + k[0] * l[1] - l[0] * k[1]; }, 0); if (al * y > 0) continue;
    const r = ton(c, (n.dot(isik) * y) * .22);
    for (let j = 0; j < nb; j++) for (let k = 0; k < ne; k++) { const s = -bu + 2 * bu * j / nb, s2 = s + 2 * bu / nb, t = -eu + 2 * eu * k / ne, t2 = t + 2 * eu / ne, K = [nk(s, t), nk(s2, t), nk(s2, t2), nk(s, t2)]; is((K[0][3] + K[2][3]) / 2, () => { cx.fillStyle = cx.strokeStyle = r; cx.lineWidth = 1; cx.beginPath(); K.forEach((m, z) => z ? cx.lineTo(m[0], m[1]) : cx.moveTo(m[0], m[1])); cx.closePath(); cx.fill(); cx.stroke(); }); }
  }
}

/* ---------- dokunma ---------- */
const hucre = (x, y) => hucreler.find(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h);
const elleMi = () => Object.values(durum).some(d => d.elle || d.bak || d.yakin || d.dondu);
function sigdir() { for (const k of Reflect.ownKeys(durum)) { const d = durum[k]; delete d.bak; delete d.elle; delete d.yakin; delete d.dondu; delete d.yon; delete d.egim; } okuma = null; }
function yakinlas(h, x, y, k) { const D = durum[h.an]; if (!D) return; x -= h.x; y -= h.y; if (h.tip === 'grafik') { if (!D.X) return; const fx = D.x0 + (x - D.sol) / D.xp * (D.x1 - D.x0), fy = D.y1 - (y - D.ust) / D.yp * (D.y1 - D.y0); D.bak = [fx - (fx - D.x0) / k, fx + (D.x1 - fx) / k, fy - (fy - D.y0) / k, fy + (D.y1 - fy) / k]; [D.x0, D.x1, D.y0, D.y1] = D.bak; } else if (D.uc) D.yakin = Math.max(.2, Math.min(20, (D.yakin ?? 1) * k)); else { const [wx, wy] = D.ters(x, y); D.elle = true; D.ol *= k; D.mx = wx - (x - h.w / 2) / D.ol; D.my = wy - (h.h / 2 - y) / D.ol; } }
function kaydir(h, dx, dy) { const D = durum[h.an]; if (!D) return; if (h.tip === 'grafik') { if (!D.X) return; const a = dx / D.xp * (D.x1 - D.x0), b = dy / D.yp * (D.y1 - D.y0); D.bak = [D.x0 - a, D.x1 - a, D.y0 + b, D.y1 + b]; [D.x0, D.x1, D.y0, D.y1] = D.bak; } else if (D.uc) { D.yon += dx * .008; D.egim = Math.max(-1.5, Math.min(1.5, D.egim + dy * .008)); D.dondu = true; } else { D.elle = true; D.mx -= dx / D.ol; D.my += dy / D.ol; } }
function bagla(canvas, degisti) {
  cv = canvas; cx = cv.getContext('2d'); const pt = new Map(); let h0 = null, son = 0;
  const yer = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const dunya = (x, y) => { const D = durum.sahne; if (!kosu || !h0 || !D?.ters) return; const [a, b] = D.ters(x - h0.x, y - h0.y); kosu.R.dokunma.x = a; kosu.R.dokunma.y = b; };
  const oy = () => kosu?.dokunma && h0?.tip === 'sahne' && !durum.sahne?.uc;
  cv.addEventListener('pointerdown', e => { const [x, y] = yer(e); cv.setPointerCapture(e.pointerId); pt.set(e.pointerId, [x, y]); if (pt.size === 1) { h0 = hucre(x, y); if (!h0) return; if (oy()) { dunya(x, y); kosu.R.dokunma.down = true; } else if (performance.now() - son < 300) sigdir(); else if (h0.tip === 'grafik') { const u = x - h0.x, v = y - h0.y, D = durum[h0.an], ad = v < 32 && D?.adlar?.find(q => u >= q.x && u <= q.x + q.w); if (ad && api.adBasildi) { pt.clear(); api.adBasildi(ad.ad); return; } if (h0.g.igne !== undefined && v > h0.h - 36 && u > h0.w - 72 && api.eksenBasildi?.(h0.g.igne)) { pt.clear(); return; } okuma = { an: h0.an, x: u, y: v }; } son = performance.now(); } degisti(); });
  cv.addEventListener('pointermove', e => { const [x, y] = yer(e); if (!pt.has(e.pointerId)) { if (e.pointerType === 'mouse') { const h = hucre(x, y); const o = okuma; okuma = h?.tip === 'grafik' ? { an: h.an, x: x - h.x, y: y - h.y } : null; if (o || okuma) degisti(); } return; } const [a, b] = pt.get(e.pointerId); if (!h0) return;
    if (pt.size === 2) { const [q] = [...pt].filter(p => p[0] !== e.pointerId).map(p => p[1]); const u0 = Math.hypot(a - q[0], b - q[1]) || 1, u1 = Math.hypot(x - q[0], y - q[1]) || 1; okuma = null; yakinlas(h0, (x + q[0]) / 2, (y + q[1]) / 2, u1 / u0); if (!durum[h0.an]?.uc) kaydir(h0, (x - a) / 2, (y - b) / 2); }
    else if (oy()) dunya(x, y); else if (h0.tip === 'grafik') { if (e.shiftKey) kaydir(h0, x - a, y - b); else okuma = { an: h0.an, x: x - h0.x, y: y - h0.y }; } else kaydir(h0, x - a, y - b);
    pt.set(e.pointerId, [x, y]); degisti(); });
  const birak = e => { pt.delete(e.pointerId); if (!pt.size && kosu) kosu.R.dokunma.down = false; degisti(); }; cv.addEventListener('pointerup', birak); cv.addEventListener('pointercancel', birak);
  cv.addEventListener('pointerleave', () => { if (!pt.size && okuma && matchMedia('(hover:hover)').matches) { okuma = null; degisti(); } });
  cv.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = yer(e), h = hucre(x, y); if (h) { yakinlas(h, x, y, Math.exp(-e.deltaY * .0015)); degisti(); } }, { passive: false });
}
const api = { mercek, bagla, hucreler: () => hucreler, boyutla, ciz, sifirla, sigdir, elleMi, tema: t => { tema = TEMA[t]; }, bosMu: () => !yerlestir().length, bicim, _durum: () => durum };
api.api = api; return api;
})();
