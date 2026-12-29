/* Calisma zamani: vektorler, cisimler, grafikler, zamanlama. DOM kullanmaz. */
const Motor = (() => {
const { Hata } = Dil;
const kiz = m => { throw new Hata(m, null); };
const sayi = x => typeof x === 'number' || typeof x === 'boolean';
class Vec {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  get mag() { return Math.hypot(this.x, this.y, this.z); } get mag2() { return this.x ** 2 + this.y ** 2 + this.z ** 2; }
  get hat() { const m = this.mag || 1; return new Vec(this.x / m, this.y / m, this.z / m); }
  get büyüklük() { return this.mag; } get birim() { return this.hat; }
  dot(b) { return this.x * b.x + this.y * b.y + this.z * b.z; }
  cross(b) { return new Vec(this.y * b.z - this.z * b.y, this.z * b.x - this.x * b.z, this.x * b.y - this.y * b.x); }
}
class KW { constructor(o) { Object.assign(this, o); } }
const V = v => v instanceof Vec ? v : Array.isArray(v) ? new Vec(...v) : kiz('Expected a vector here: (x, y, z)');
const tur = x => x === undefined ? 'empty' : x === null ? 'None' : sayi(x) ? 'number' : typeof x === 'string' ? 'text' : Array.isArray(x) ? 'list' : x instanceof Vec ? 'vector' : typeof x === 'function' ? 'function' : x instanceof Obj ? 'object' : 'value';
const olmaz = (o, a, b) => { if (a === undefined || b === undefined) kiz('A variable on this line has no value yet'); kiz(`Cannot do ${tur(a)} ${o} ${tur(b)}`); };

/* ---- islemler ---- */
const Y = {
  _KW: KW,
  _add(a, b) { if (typeof a === 'number' && typeof b === 'number') return a + b; if (a instanceof Vec && b instanceof Vec) return new Vec(a.x + b.x, a.y + b.y, a.z + b.z); if (sayi(a) && sayi(b)) return a + b; if (typeof a === 'string' && typeof b === 'string') return a + b; if (Array.isArray(a) && Array.isArray(b)) return a.concat(b); if (typeof a === 'string' && sayi(b) || sayi(a) && typeof b === 'string') kiz('Cannot add text and a number; use str(...) or f"{...}"'); olmaz('+', a, b); },
  _sub(a, b) { if (typeof a === 'number' && typeof b === 'number') return a - b; if (a instanceof Vec && b instanceof Vec) return new Vec(a.x - b.x, a.y - b.y, a.z - b.z); if (sayi(a) && sayi(b)) return a - b; olmaz('−', a, b); },
  _mul(a, b) { if (typeof a === 'number' && typeof b === 'number') return a * b; if (a instanceof Vec && sayi(b)) return new Vec(a.x * b, a.y * b, a.z * b); if (b instanceof Vec && sayi(a)) return new Vec(b.x * a, b.y * a, b.z * a); if (sayi(a) && sayi(b)) return a * b; if (typeof a === 'string' && sayi(b)) return a.repeat(Math.max(0, b)); if (Array.isArray(a) && sayi(b)) return Array.from({ length: a.length * Math.max(0, b) }, (_, i) => a[i % a.length]); if (a instanceof Vec && b instanceof Vec) kiz('Two vectors cannot be multiplied with *; use dot(a, b) or cross(a, b)'); olmaz('*', a, b); },
  _div(a, b) { if (sayi(b)) { if (b == 0) kiz('Division by zero'); if (sayi(a)) return a / b; if (a instanceof Vec) return new Vec(a.x / b, a.y / b, a.z / b); } olmaz('/', a, b); },
  _mod(a, b) { if (!sayi(a) || !sayi(b)) olmaz('%', a, b); if (b == 0) kiz('Division by zero'); return ((a % b) + +b) % b; },
  _fdiv(a, b) { if (!sayi(a) || !sayi(b)) olmaz('//', a, b); if (b == 0) kiz('Division by zero'); return Math.floor(a / b); },
  _pow(a, b) { if (!sayi(a) || !sayi(b)) olmaz('**', a, b); if (a == 0 && b < 0) kiz('Division by zero'); return a ** +b; },
  _neg(a) { if (sayi(a)) return -a; if (a instanceof Vec) return new Vec(-a.x, -a.y, -a.z); olmaz('−', a, 0); },
  _t(a) { return typeof a === 'boolean' ? a : !(a === 0 || a === '' || a == null || (Array.isArray(a) && !a.length) || (a instanceof Map && !a.size) || a !== a); },
  _kr(o, a, b) {
    if (a === undefined || b === undefined) olmaz(o, a, b);
    switch (o) {
      case '==': return esit(a, b); case '!=': return !esit(a, b);
      case 'in': return Array.isArray(b) ? b.some(x => esit(x, a)) : b instanceof Map ? b.has(a) : typeof b === 'string' ? b.includes(a) : kiz('“in” searches a list, a dictionary or text');
      case 'notin': return !Y._kr('in', a, b);
    }
    if (!(sayi(a) && sayi(b)) && !(typeof a === 'string' && typeof b === 'string')) olmaz(o, a, b);
    return o === '<' ? a < b : o === '>' ? a > b : o === '<=' ? a <= b : a >= b;
  },
  _zin(d, o) { return o.every((x, i) => Y._kr(x, d[i], d[i + 1])); },
  _g(o, a) {
    if (o == null) kiz(o === null ? `None has no “${a}”` : 'A variable on this line has no value yet');
    if (Array.isArray(o) || typeof o === 'string' || sayi(o)) kiz(`A ${tur(o)} has no “${a}”`);
    const v = o[a]; if (v === undefined) { const x = Dil.oner(a, ozellikler(o).filter(x => !ESKIOZ.has(x))); kiz(`This ${tur(o)} has no “${a}”` + (x ? `; did you mean “${x}”?` : '')); } return v;
  },
  _s(o, a, v) { if (v === undefined) kiz('There is no value to assign'); if (o === null || typeof o !== 'object' || Array.isArray(o) || o instanceof Map) kiz(`Cannot set “.${a}” on a ${tur(o)}`); if (o instanceof Vec && !'xyz'.includes(a)) kiz('Only x, y and z of a vector can be set'); if (o instanceof Egri || o === math) kiz(`“${a}” cannot be changed`); o[a] = v; },
  _gi(o, i) { if (o instanceof Map) return o.has(i) ? o.get(i) : kiz(`“${metin(i)}” is not in the dictionary`); if (!Array.isArray(o) && typeof o !== 'string') kiz(`[ ] does not work on a ${tur(o)}`); return o[sira(o, i)]; },
  _si(o, i, v) { if (o instanceof Map) o.set(i, v); else if (Array.isArray(o)) o[sira(o, i)] = v; else kiz(`Cannot write into a ${tur(o)} with [ ]`); },
  _dl(o, a, b) { if (!Array.isArray(o) && typeof o !== 'string') kiz(`Cannot slice a ${tur(o)}`); return o.slice(a ?? 0, b ?? undefined); },
  _it(o) { if (Array.isArray(o) || typeof o === 'string') return o; if (o instanceof Map) return [...o.keys()]; if (o && o[Symbol.iterator]) return o; kiz(sayi(o) ? 'Cannot loop over a number; use range(...)' : `Cannot loop over a ${tur(o)}`); },
  _ac(v, n) { if (v instanceof Vec) v = [v.x, v.y, v.z]; if (!Array.isArray(v)) kiz(`Expected ${n} values, got a ${tur(v)}`); if (v.length !== n) kiz(`Expected ${n} values, got ${v.length}`); return v; },
  _m(o, ad, a) {
    if (Array.isArray(o)) return (LISTE[ad] || kiz(`Lists have no “${ad}”`))(o, ...a);
    if (typeof o === 'string') return (METIN[ad] || kiz(`Text has no “${ad}”`))(o, ...a);
    if (o instanceof Map) return (SOZLUK[ad] || kiz(`Dictionaries have no “${ad}”`))(o, ...a);
    const f = Y._g(o, ad); if (typeof f !== 'function') kiz(`“${ad}” is a value, not a function`); return f.apply(o, a);
  },
  _def(f, ad, p, zorunlu) { const g = function (...a) { if (a.length < zorunlu || a.length > p.length) kiz(`${ad}() ${zorunlu === p.length ? p.length : zorunlu + '-' + p.length} values expected, ${a.length} given`); return f(...a); }; g.p = p; return g; },
  _ckw(f, a, kw) { if (typeof f !== 'function') kiz('This is not a function'); if (!f.p) return f(...a, kw); const d = [...a]; for (const k in kw) { const i = f.p.indexOf(k); if (i < 0) kiz(`The function has no “${k}” argument`); d[i] = kw[k]; } return f(...d); },
  _bic(v, f) { if (!f) return metin(v); const m = /^([<>^]?)(\+?)(\d*)(?:\.(\d+))?([fegd%]?)$/.exec(f); if (!m) kiz(`Unknown format “:${f}”`); let s = !sayi(v) ? metin(v) : m[5] === '%' ? (v * 100).toFixed(m[4] ?? 0) + '%' : m[5] === 'e' ? (+v).toExponential(m[4] ?? 6) : m[5] === 'f' ? (+v).toFixed(m[4] ?? 6) : m[4] ? String(+(+v).toPrecision(+m[4] || 1)) : metin(v); if (m[2] && v >= 0) s = '+' + s; const n = +m[3]; return m[1] === '<' || (!m[1] && !sayi(v)) ? s.padEnd(n) : m[1] === '^' ? s.padStart((s.length + n) >> 1).padEnd(n) : s.padStart(n); },
};
const esit = (a, b) => a === b || (sayi(a) && sayi(b) && +a === +b) || (a instanceof Vec && b instanceof Vec && a.x === b.x && a.y === b.y && a.z === b.z) || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => esit(x, b[i])));
const sira = (o, i) => { if (!sayi(i)) kiz('The index must be a number'); if (!Number.isInteger(+i)) kiz(`The index must be a whole number, got ${metin(i)}`); const k = i < 0 ? +i + o.length : +i; if (k < 0 || k >= o.length) kiz(`Index ${i} is out of range; there are ${o.length} items, counted from 0`); return k; };
const metin = v => v === null || v === undefined ? 'None' : v === true ? 'True' : v === false ? 'False' : typeof v === 'number' ? (Number.isFinite(v) ? String(Number.isInteger(v) ? v : +v.toPrecision(12)) : v !== v ? 'nan' : v > 0 ? 'inf' : '-inf') : typeof v === 'string' ? v : Array.isArray(v) ? '[' + v.map(ic).join(', ') + ']' : v instanceof Vec ? `<${[v.x, v.y, v.z].map(metin).join(', ')}>` : v instanceof Map ? '{' + [...v].map(([a, b]) => ic(a) + ': ' + ic(b)).join(', ') + '}' : typeof v === 'function' ? 'function' : 'object';
const ic = v => typeof v === 'string' ? `'${v}'` : metin(v);
const ozellikler = o => { const S = new Set(Object.keys(o)); for (let p = Object.getPrototypeOf(o); p && p !== Object.prototype; p = Object.getPrototypeOf(p)) Object.getOwnPropertyNames(p).forEach(x => S.add(x)); S.delete('constructor'); return [...S].filter(x => x[0] !== '_'); };
const LISTE = { __proto__: null, append: (o, x) => { o.push(x); return null; }, ekle: (o, x) => { o.push(x); return null; }, pop: (o, i = -1) => o.length ? o.splice(sira(o, i), 1)[0] : kiz('The list is empty'), insert: (o, i, x) => { o.splice(i, 0, x); return null; }, remove: (o, x) => { const i = o.findIndex(y => esit(x, y)); if (i < 0) kiz('That item is not in the list'); o.splice(i, 1); return null; }, index: (o, x) => { const i = o.findIndex(y => esit(x, y)); return i < 0 ? kiz('That item is not in the list') : i; }, count: (o, x) => o.filter(y => esit(x, y)).length, extend: (o, x) => { o.push(...Y._it(x)); return null; }, sort: o => { o.sort((a, b) => a < b ? -1 : a > b ? 1 : 0); return null; }, reverse: o => { o.reverse(); return null; }, clear: o => { o.length = 0; return null; }, copy: o => o.slice() };
const METIN = { __proto__: null, upper: s => s.toUpperCase(), lower: s => s.toLowerCase(), strip: s => s.trim(), split: (s, a) => a === undefined ? s.trim().split(/\s+/) : s.split(a), join: (s, l) => l.join(s), replace: (s, a, b) => s.split(a).join(b), format: (s, ...a) => { let i = 0; return s.replace(/\{(\d*)(?::([^}]*))?\}/g, (_, n, f) => Y._bic(a[n === '' ? i++ : +n], f || '')); }, startswith: (s, a) => s.startsWith(a), endswith: (s, a) => s.endsWith(a) };
const SOZLUK = { __proto__: null, keys: m => [...m.keys()], values: m => [...m.values()], items: m => [...m].map(x => [...x]), get: (m, k, d = null) => m.has(k) ? m.get(k) : d };

/* ---- cisimler ---- */
const KWAD = { __proto__: null, konum: 'pos', renk: 'color', yarıçap: 'radius', r: 'radius', iz: 'trail', make_trail: 'trail', boyut: 'size', eksen: 'axis', en: 'w', width: 'w', boy: 'h', height: 'h', length: 'w', derinlik: 'd', yazı: 'text', açı: 'angle', visible: 'görünür', trail_color: 'iz_rengi', saydamlık: 'opacity' };
class Obj {
  constructor(tip, a, R) {
    const kw = a.at(-1) instanceof KW ? a.pop() : {};
    Object.defineProperties(this, { _R: { value: R }, _iz: { value: [], writable: true }, _pos: { value: new Vec(), writable: true }, _axis: { value: null, writable: true } });
    this.tip = tip; this.color = null; this.trail = false; this.görünür = true; this.angle = 0; this.opacity = 1;
    const yazi = a.findIndex(x => typeof x === 'string'); if (yazi >= 0) { this.text = a[yazi]; a.splice(yazi, 1); }
    let vek = false; const s = []; for (const x of a) { if (x instanceof Vec) { vek = true; s.push(x.x, x.y, x.z); } else if (Array.isArray(x)) s.push(...x); else if (sayi(x)) s.push(+x); else kiz(`A ${tur(x)} cannot go here`); }
    const n = s.length, uclu = tip === 'küre' || tip === 'silindir' || vek;
    this._3 = tip === 'küre' || tip === 'silindir' || (tip === 'kutu' && (n === 3 || n === 6)) || (['ok', 'yay', 'çizgi'].includes(tip) && n === 6 && !vek) || (tip === 'yazı' && n === 3 && !vek);
    if (tip === 'kutu' && !n && kw.pos) this._3 = true;
    const u = this._3 || uclu;
    this._pos = new Vec(s[0] || 0, s[1] || 0, u ? s[2] || 0 : 0); const k = s.slice(u ? 3 : 2);
    if (['ok', 'yay', 'çizgi', 'silindir'].includes(tip)) { const e = new Vec(k[0] ?? 1, k[1] ?? 0, u ? k[2] || 0 : 0); this._axis = tip === 'ok' || tip === 'silindir' ? e : k.length ? new Vec(e.x - this._pos.x, e.y - this._pos.y, e.z - this._pos.z) : e; }
    if (tip === 'kutu') { this.w = k[0] ?? 1; this.h = k[1] ?? 1; this.d = k[2] ?? 1; }
    this.radius = tip === 'küre' || tip === 'daire' ? k[0] ?? (tip === 'küre' ? 1 : .5) : tip === 'silindir' ? k[3] ?? 1 : tip === 'yay' ? .2 : 0;
    for (const x in kw) { const y = KWAD[x] || x; if (y !== '_src' && y !== '_yer') this[y] = kw[x]; }
    if ((kw.pos || kw.axis) && this._pos.z) this._3 = true;
    R.cisimler.push(this);
  }
  get pos() { return this._pos; } set pos(v) { v = V(v); this._pos = new Vec(v.x, v.y, v.z); }
  get axis() { return this._axis || (this._axis = new Vec(1, 0, 0)); } set axis(v) { v = V(v); this._axis = new Vec(v.x, v.y, v.z); if (this.tip === 'kutu' && this._3) this.w = v.mag || V(v).mag; }
  get size() { return new Vec(this.w ?? 2 * this.radius, this.h ?? 2 * this.radius, this.d ?? 2 * this.radius); } set size(v) { v = V(v); if (this.tip === 'kutu') { this.w = v.x; this.h = v.y; this.d = v.z; } else this.radius = v.x / 2; }
  clear_trail() { this._iz.length = 0; return null; }
  rotate(kw) { this.angle += kw?.angle ?? (sayi(kw) ? kw : 0); return null; }
}
for (const [a, e] of [['x', 'x'], ['y', 'y'], ['z', 'z']]) { Object.defineProperty(Obj.prototype, a, { get() { return this._pos[e]; }, set(v) { if (!sayi(v)) kiz(`${a} must be a number`); this._pos[e] = +v; if (e === 'z' && v) this._3 = true; } }); Object.defineProperty(Obj.prototype, a + '2', { get() { return this._pos[e] + this.axis[e]; }, set(v) { this.axis[e] = v - this._pos[e]; } }); }
for (const a in KWAD) Object.defineProperty(Obj.prototype, a, { get() { return this[KWAD[a]]; }, set(v) { this[KWAD[a]] = v; } });
const adsiz = s => s.replace(/^\s*([\p{L}_]+)\d+\s*$/u, '$1').trim();

/* ---- grafikler ---- */
const SINIR = 20000;
class Egri {
  constructor(g, ad, renk, nokta) { this.g = g; this.ad = ad || ''; this.renk = renk ?? null; this.nokta = nokta; this.sira = g ? g.egriler.length : 0; this.x = []; this.y = []; this.adimlar = 1; this.say = 0; if (g) g.egriler.push(this); }
  _koy(x, y) { if (this.say++ % this.adimlar) return; this.x.push(x); this.y.push(y); if (this.x.length > SINIR) { this.x = this.x.filter((_, i) => i % 2 === 0); this.y = this.y.filter((_, i) => i % 2 === 0); this.adimlar *= 2; } }
  plot(...a) {
    let kw = {}; if (a.at(-1) instanceof KW) kw = a.pop(); if (kw.pos) a = [kw.pos]; if (a.length === 1 && (Array.isArray(a[0]) || a[0] instanceof Vec)) { const p = a[0]; if (Array.isArray(p) && Array.isArray(p[0])) { p.forEach(q => this.plot(q)); return null; } a = p instanceof Vec ? [p.x, p.y] : p; }
    if (kw._src && kw._src.length === 2) { this.g.xAd ??= adsiz(kw._src[0]); this.g.yAd ??= adsiz(kw._src[1]); }
    const [x, y] = a; if (!sayi(x) || !sayi(y)) kiz('plot(x, y) needs two numbers'); sonlu(x, y); this._koy(+x, +y); return null;
  }
  delete() { this.x = []; this.y = []; return null; }
}
const sonlu = (...a) => { for (const v of a) if (!Number.isFinite(+v)) kiz('Values went to infinity. Try a smaller time step (dt)'); };

/* ---- renkler ---- */
const RENK = { kırmızı: '#c93350', turuncu: '#c4733a', sarı: '#d1ab2e', yeşil: '#6f7d3c', turkuaz: '#4a828c', mavi: '#4f6bcb', mor: '#7d68a8', pembe: '#d4788a', siyah: '#262931', beyaz: '#f1ead6', gri: '#85827c', kahverengi: '#867b53' };
const RENKEN = { red: 'kırmızı', orange: 'turuncu', yellow: 'sarı', green: 'yeşil', cyan: 'turkuaz', blue: 'mavi', purple: 'mor', magenta: 'pembe', black: 'siyah', white: 'beyaz' };
const color = { ...RENK }; for (const a in RENKEN) color[a] = RENK[RENKEN[a]]; color.teal = RENK.turkuaz; color.pink = RENK.pembe; color.brown = RENK.kahverengi; color.grey = RENK.gri; color.gray = x => rgb(x, x, x);
const rgb = (r, g, b) => '#' + [r, g, b].map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');
const renkCoz = c => c == null ? null : typeof c === 'function' ? RENK.gri : c instanceof Vec ? rgb(c.x, c.y, c.z) : Array.isArray(c) ? rgb(...c) : typeof c === 'string' ? (/^#[0-9a-f]{6}$/i.test(c) ? c : color[c] && typeof color[c] === 'string' ? color[c] : kiz(`There is no color “${c}”`)) : kiz('Give a color such as color.blue');

/* ---- matematik ---- */
const say1 = (f, ad) => x => { if (!sayi(x)) kiz(`${ad}() needs a number, got a ${tur(x)}`); return f(+x); };
const math = Object.create(null); for (const a of ['sin', 'cos', 'tan', 'atan', 'exp', 'floor', 'ceil', 'tanh', 'sinh', 'cosh']) math[a] = say1(Math[a], a);
for (const a of ['asin', 'acos']) math[a] = say1(x => Math.abs(x) > 1 ? kiz(`${a}() is only defined from -1 to 1`) : Math[a](x), a);
math.sqrt = say1(x => x < 0 ? kiz('Cannot take the square root of a negative number') : Math.sqrt(x), 'sqrt');
const ln = x => x <= 0 ? kiz('Logarithms need a positive number') : Math.log(x);
math.log = (x, t) => { if (!sayi(x)) kiz('log() needs a number'); return t === undefined ? ln(x) : ln(x) / ln(t); }; math.log10 = say1(x => ln(x) / Math.LN10, 'log10');
math.atan2 = Math.atan2; math.hypot = Math.hypot; math.pi = Math.PI; math.e = Math.E; math.inf = Infinity; math.radians = say1(x => x * Math.PI / 180, 'radians'); math.degrees = say1(x => x * 180 / Math.PI, 'degrees'); math.factorial = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
const duz = a => a.length === 1 && Array.isArray(a[0]) ? a[0] : a;
const enler = (ad, k) => (...a) => { const l = duz(a); if (!l.length) kiz(`${ad}() needs at least one value`); if (!l.every(sayi)) kiz(`${ad}() needs numbers`); let r = +l[0]; for (const x of l) if (k * x > k * r) r = +x; return r; };

/* bir satirin gecmisi: sayi cizgi, kosul isaret, liste son hali. Uzarsa seyreltilir. */
const IZ = 480;
class Iz {
  constructor() { this.t = []; this.i = []; this.v = []; this.n = 0; this.adim = 1; this.tur = null; this.son = undefined; this.a = Infinity; this.b = -Infinity; this.t0 = null; this.t1 = 0; this.say = 0; this.k = []; this.kw = 1; this.p = null; this.kollar = null; this.adimNo = -1; this.sira = 0; this.renk = null; }
  /* ayni satir bir adimda birkac kez calisiyorsa (cisimler uzerinde for) her biri ayri kol: sahibine, yoksa kacinci olduguna gore */
  kol(anahtar, z, v) { const M = this.kollar ||= new Map(); let q = M.get(anahtar); if (!q) { if (M.size >= 8) return; M.set(anahtar, q = new Iz()); if (anahtar instanceof Obj) q.renk = anahtar; } q.koy(z, v); }
  /* kosul: esit sayida olcumluk kutular [baslangic, evet, toplam]; dolunca ikiser ikiser birlesir, sayim hep tam kalir */
  kosul(z, v) { const s = this.k.at(-1); if (v) this.say++; if (s && s[2] < this.kw) { s[1] += v; s[2]++; return; } if (this.k.length >= 256) { const y = []; for (let j = 0; j < 256; j += 2) { const [a, b] = [this.k[j], this.k[j + 1]]; y.push([a[0], a[1] + b[1], a[2] + b[2]]); } this.k = y; this.kw *= 2; } this.k.push([z, +v, 1]); }
  koy(z, v) {
    const n = this.n++; this.son = v; this.t0 ??= z; this.t1 = z; let x = v;
    if (typeof v === 'boolean') { this.tur = 'kosul'; this.kosul(z, v); return; }
    else { if (v instanceof Vec) { this.tur = 'vektor'; x = v.mag; } else if (typeof v === 'number') this.tur = 'sayi'; else { this.tur = Array.isArray(v) ? 'liste' : null; return; } if (!Number.isFinite(x)) return; if (x < this.a) this.a = x; if (x > this.b) this.b = x; if (n % this.adim) return; }
    this.t.push(z); this.i.push(n); this.v.push(x); if (v instanceof Vec) (this.p ||= []).push([v.x, v.y, v.z]); if (this.v.length >= IZ) { for (const k of this.p ? ['t', 'i', 'v', 'p'] : ['t', 'i', 'v']) this[k] = this[k].filter((_, j) => j % 2 === 0); this.adim *= 2; }
  }
}
/* tohumlu rastgele: on calistirma ile gercek calistirma ayni zarlari atar */
const zar = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function kur(ayar = {}) {
  const R = Object.assign(Object.create(Y), { cisimler: [], grafikler: [], cikti: [], kaydiricilar: [], adim: 0, sonGrafik: null, dokunma: { x: 0, y: 0, down: false, get basılı() { return this.down; } }, basili: new Set(), basildi: new Set(), sahne: { range: 0, autoscale: true, title: '', background: null }, dilimBasi: 0, dilim: 10, bekciMs: 4000 });
  const simdi = () => performance.now(), zarim = zar(ayar.tohum ?? Math.random() * 2 ** 31 | 0), rast = () => R.sustur ? Math.random() : zarim(); R.izler = {}; R.sure = 0;
  const yollar = [];
  const yolAc = (o, c) => { if (o.kollar?.has(c) || (o.kollar?.size || 0) >= 8) return; const q = new Iz(); q.renk = c; (o.kollar ||= new Map()).set(c, q); q.koy(R.sure, c._pos); yollar.push([c, q]); };
  R._iz = (id, v, sahip) => {
    if (R.sustur) return; const o = R.izler[id] ??= new Iz(); if (v instanceof Obj || (Array.isArray(v) && v[0] instanceof Obj)) { o.tur = 'cisim'; o.n++; for (const c of Array.isArray(v) ? v : [v]) if (c instanceof Obj) yolAc(o, c); return; }
    o.koy(R.sure, v); if (!R.adimli || !(typeof v === 'number' || v instanceof Vec)) return; if (o.adimNo !== R.adim) { o.adimNo = R.adim; o.sira = 0; } else o.sira++; o.kol(sahip && typeof sahip === 'object' ? sahip : o.sira, R.sure, v);
  }; R._izk = (id, v) => { R._iz(id, v); return v; };
  /* igneler: ayar.gor = [{e: [ad], x: ad?} | {f: [fonksiyon]}]; koddaki plot grafiklerinden once gelir */
  const renkler = R.renkler = {}; let rs = 0; const adSon = {}; R.gorT = null;
  for (const [i, p] of (ayar.gor || []).entries()) { const g = { an: 'igne' + i, igne: i, egriler: [], xAd: p.f ? 'x' : p.x || null, yAd: '', ad: '' }; for (const n of p.f || p.e) { renkler[n] ??= ayar.renk?.[n] ?? rs++; const e = new Egri(g, n, null, false); e.sira = renkler[n]; e.fonk = !!p.f; } R.grafikler.push(g); }
  const sayiya = v => v instanceof Vec ? v.mag : typeof v === 'number' || typeof v === 'boolean' ? +v : NaN;
  const al = n => { const f = R.gorOku?.[n]; if (f) try { const v = sayiya(f()); if (v === v) return v; } catch { } return sayiya(adSon[n]); };
  const koy = (g, e, x, y) => { if (y !== y || x !== x) return; sonlu(x, y); e._koy(x, y); };
  const igneli = () => R.grafikler.filter(g => g.igne !== undefined && !ayar.gor[g.igne].f);
  R._gor = t => { if (R.sustur) return; R.gorT = t; for (const g of igneli()) { const p = ayar.gor[g.igne], x = p.x ? al(p.x) : t; g.xAd ??= 't'; for (const e of g.egriler) koy(g, e, x, al(e.ad)); } };
  R._ad = (n, v) => { if (R.sustur) return; adSon[n] = v; if (R.adimli) return; for (const g of igneli()) for (const e of g.egriler) if (e.ad === n) { const p = ayar.gor[g.igne]; g.xAd ??= 'step'; koy(g, e, p.x ? al(p.x) : e.say, sayiya(v)); } };
  R._gorI = () => { if (R.sustur) return; for (const g of igneli()) for (const e of g.egriler) if (/[^\p{L}\p{N}_.]/u.test(e.ad)) { const p = ayar.gor[g.igne]; g.xAd ??= 'step'; koy(g, e, p.x ? al(p.x) : e.say, al(e.ad)); } };
  Object.assign(R, {
    _dolu: () => simdi() - R.dilimBasi > R.dilim, _bekci() { if (simdi() - R.dilimBasi > R.bekciMs) kiz('This loop does not seem to end'); },
    _rate: n => { if (!sayi(n) || n <= 0) kiz('rate() needs a positive number'); return 1 / n; }, _bekle: s => Math.max(0, s) || 1e-9,
    _adim: dt => { if (!sayi(dt)) kiz('dt must be a number'); sonlu(dt); return Math.min(.05, Math.max(5e-5, Math.abs(dt))); },
    _kay(ad, d, lo, hi, bas, canli, yaz, poz) {
      if (![d, lo, hi].every(sayi)) kiz('Sliders need numbers: w = 5 ~ 1..50'); if (hi <= lo) kiz('The end of a slider range must be larger than its start');
      let adim = bas === null ? (hi - lo) / 200 : 10 ** -bas; if ((hi - lo) / adim < 40) adim /= 10; const imza = [d, lo, hi].join(); const e = ayar.degerler?.[ad]; const v = e && e.imza === imza ? e.v : +d;
      const k = { ad, d: +d, lo: +lo, hi: +hi, adim, canli, yaz, imza, v, poz }; const i = R.kaydiricilar.findIndex(x => x.ad === ad); if (i < 0) R.kaydiricilar.push(k); else R.kaydiricilar[i] = k; return v;
    },
    _fciz(f, a, b, ad, kw) {
      if (!sayi(a) || !sayi(b) || b <= a) kiz('The range must go from small to large: x = 0..10'); const et = f.filter(x => typeof x === 'string'); f = f.filter(x => typeof x !== 'string');
      const g = grafikBul((kw.graph ?? kw.grafik) ?? 'f:' + ad); g.xAd ??= ad;
      f.forEach((h, i) => { const e = egriBul(kw, i, g, et[i] ?? kw.label ?? kw._src[i], kw); e.fonk = true; e.x = []; e.y = []; const N = 800; let iyi = 0, ilk; for (let n = 0; n <= N; n++) { const x = +(a + (b - a) * n / N).toPrecision(12); let y = NaN; try { y = +h(x); } catch (q) { ilk ??= q; } if (Number.isFinite(y)) iyi++; else y = NaN; e.x.push(x); e.y.push(y); } if (!iyi) throw ilk ?? new Hata('The function has no values in this range', null); });
      if (f.length > 1) g.yAd ??= ''; else g.yAd ??= ''; return null;
    },
  });
  const yerler = new Map();
  const grafikBul = an => { let g = R.grafikler.find(x => x.an === an); if (!g) { g = { an, egriler: [], xAd: null, yAd: null, ad: '' }; R.grafikler.push(g); } return g; };
  const egriBul = (kw, i, g, ad) => { const y = kw._yer; let l = yerler.get(y); if (!l) yerler.set(y, l = []); if (!l[i]) { l[i] = g.egriler.find(e => e.ad === ad && e.oto) || new Egri(g, ad, renkCoz(kw.renk ?? kw.color)); l[i].oto = true; } return l[i]; };
  const ciz = (...a) => {
    const kw = a.pop(), et = []; let src = kw._src; if (a.some(x => typeof x === 'string')) { src = src.filter((_, i) => typeof a[i] !== 'string'); a = a.filter(x => typeof x === 'string' ? (et.push(x), false) : true); }
    const x = a[0] === null ? kw._yer.n = (kw._yer.n ?? -1) + 1 : a[0]; if (a.length < 2) kiz('plot(x, y) needs at least two values'); const xAd = adsiz(src[0]);
    const g = kw._yer.g && (kw.graph ?? kw.grafik) === undefined ? kw._yer.R === R ? kw._yer.g : null : null; const G = g || grafikBul((kw.graph ?? kw.grafik) ?? xAd); kw._yer.g = G; kw._yer.R = R; G.xAd ??= xAd; G.yAd ??= a.length === 2 && adsiz(src[1]).length < 12 ? adsiz(src[1]) : '';
    for (let i = 1; i < a.length; i++) { if (!sayi(x) || !sayi(a[i])) kiz(`plot() needs numbers, got a ${tur(sayi(x) ? a[i] : x)}`); sonlu(x, a[i]); egriBul(kw, i, G, et[i - 1] ?? kw.label ?? kw.etiket ?? src[i])._koy(+x, +a[i]); } return null;
  };
  const cisim = tip => (...a) => new Obj(tip, a, R);
  const graf = (...a) => { const kw = a.at(-1) instanceof KW ? a.pop() : {}; const g = { an: Symbol(), egriler: [], xAd: kw.xtitle ?? null, yAd: kw.ytitle ?? null, ad: kw.title ?? (typeof a[0] === 'string' ? a[0] : '') }; R.grafikler.push(g); R.sonGrafik = g; return g; };
  const egri = nokta => (...a) => { const kw = a.at(-1) instanceof KW ? a.pop() : {}; const g = kw.graph ?? kw.gdisplay ?? R.sonGrafik ?? graf(); return new Egri(g, kw.label ?? kw.etiket ?? '', renkCoz(kw.color ?? kw.renk), nokta); };
  const yaz = (...a) => { const kw = a.at(-1) instanceof KW ? a.pop() : {}; if (a.includes(undefined)) kiz('A variable on this line has no value yet'); R.cikti.push(a.map(metin).join(kw.sep ?? ' ')); if (R.cikti.length > 500) R.cikti.splice(0, 100); return null; };
  const rnd = (a = 0, b) => { if (b === undefined) { b = a || 1; a = 0; } return a + rast() * (b - a); };
  const randint = (a, b) => a + Math.floor(rast() * (b - a + 1));
  const random = Object.assign((...a) => rnd(...a), { random: () => rast(), uniform: rnd, randint, choice: l => l[randint(0, l.length - 1)], gauss: (m = 0, s = 1) => m + s * Math.sqrt(-2 * Math.log(1 - rast())) * Math.cos(2 * Math.PI * rast()) });
  const vek = (...a) => { if (!a.every(sayi)) kiz('vec(x, y, z) needs numbers'); return new Vec(...a.map(Number)); };
  const cisimMi = (...a) => a.forEach(x => { if (!(x instanceof Obj)) kiz('collide(a, b) needs two objects'); });
  const carp = (a, b) => { cisimMi(a, b); const yar = o => o.tip === 'kutu' ? null : o.radius || 0; const ra = yar(a), rb = yar(b), p = a._pos, q = b._pos; if (ra !== null && rb !== null) return Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) <= ra + rb; if (ra === null && rb === null) return Math.abs(p.x - q.x) <= (a.w + b.w) / 2 && Math.abs(p.y - q.y) <= (a.h + b.h) / 2 && (!(a._3 && b._3) || Math.abs(p.z - q.z) <= (a.d + b.d) / 2); if (ra === null) return carp(b, a); const s = (v, m, w) => Math.max(m - w / 2, Math.min(v, m + w / 2)); return Math.hypot(p.x - s(p.x, q.x, b.w), p.y - s(p.y, q.y, b.h), b._3 ? p.z - s(p.z, q.z, b.d) : 0) <= ra; };
  const range = (a, b, c = 1) => { if (b === undefined) { b = a; a = 0; } if (![a, b, c].every(x => sayi(x) && Number.isInteger(+x))) kiz('range() needs whole numbers'); if (!c) kiz('The range() step cannot be zero'); const n = Math.max(0, Math.ceil((b - a) / c)); if (n > 1e5) return (function* () { for (let i = 0; i < n; i++) yield a + i * c; })(); return Array.from({ length: n }, (_, i) => a + i * c); };
  const topla = l => { let s = 0; for (const x of Y._it(l)) s = Y._add(s === 0 && x instanceof Vec ? new Vec() : s, x); return s; };
  const float = x => { const v = typeof x === 'string' ? (x.trim() === '' ? NaN : Number(x.replace(',', '.'))) : +x; return v !== v ? kiz(`Cannot turn “${metin(x)}” into a number`) : v; };
  const boy = x => typeof x === 'string' || Array.isArray(x) ? x.length : x instanceof Map ? x.size : kiz(`A ${tur(x)} has no length`);
  const mutlak = x => x instanceof Vec ? x.mag : say1(Math.abs, 'abs')(x);
  const yuvarla = (x, n = 0) => { if (!sayi(x)) kiz('round() needs a number'); return +(+x).toFixed(Math.max(0, n)); };
  const B = Object.assign(Object.create(null), math, {
    π: Math.PI, ln: math.log, karekök: math.sqrt, mutlak, abs: mutlak, derece: math.degrees, radyan: math.radians, math, round: yuvarla, yuvarla, min: enler('min', -1), max: enler('max', 1), pow: Y._pow, sum: topla, topla, len: boy, uzunluk: boy, range, float, int: x => Math.trunc(float(x)), str: metin, sign: say1(Math.sign, 'sign'), işaret: say1(Math.sign, 'işaret'), bool: Y._t,
    list: x => x === undefined ? [] : [...Y._it(x)], sorted: l => [...Y._it(l)].sort((a, b) => a < b ? -1 : a > b ? 1 : 0), reversed: l => [...Y._it(l)].reverse(), enumerate: l => [...Y._it(l)].map((x, i) => [i, x]), zip: (...l) => { const d = l.map(x => [...Y._it(x)]); return Array.from({ length: Math.min(...d.map(x => x.length)) }, (_, i) => d.map(x => x[i])); }, map: (f, l) => [...Y._it(l)].map(x => f(x)),
    print: yaz, yazdır: yaz, random, rastgele: random, randint, rastgele_tam: randint,
    vector: vek, vec: vek, vektör: vek, mag: v => V(v).mag, büyüklük: v => V(v).mag, mag2: v => V(v).mag2, hat: v => V(v).hat, norm: v => V(v).hat, birim: v => V(v).hat, dot: (a, b) => V(a).dot(V(b)), cross: (a, b) => V(a).cross(V(b)),
    color, renk: color, rgb, ...RENK,
    daire: cisim('daire'), circle: cisim('daire'), küre: cisim('küre'), sphere: cisim('küre'), kutu: cisim('kutu'), box: cisim('kutu'), ok: cisim('ok'), arrow: cisim('ok'), yay: cisim('yay'), spring: cisim('yay'), helix: cisim('yay'), çizgi: cisim('çizgi'), line: cisim('çizgi'), silindir: cisim('silindir'), cylinder: cisim('silindir'), yazı: cisim('yazı'), label: cisim('yazı'), nokta: cisim('nokta'), dot2d: cisim('nokta'),
    çiz: ciz, plot: ciz, grafik: ciz, graph: graf, gdisplay: graf, gcurve: egri(false), gdots: egri(true), scene: R.sahne, sahne: R.sahne, rate: null, sleep: null, bekle: null,
    collide: carp, held: a => R.basili.has(a), pressed: a => R.basildi.has(a), touch: R.dokunma, circle: cisim('daire'), point: cisim('nokta'), text: cisim('yazı'),
    // eski Turkce adlar: calisir, onerilmez
    çarpışıyor: carp, basılı: a => R.basili.has(a), basıldı: a => R.basildi.has(a), dokunma: R.dokunma,
  });
  delete B.dot2d; R.B = B; R.adimBitti = () => { R.adim++; for (const [c, q] of yollar) q.koy(R.sure, c._pos); R.basildi.clear(); for (const o of R.cisimler) if (o.trail) { const p = o._pos, s = o._iz.at(-1); if (!s || s.x !== p.x || s.y !== p.y || s.z !== p.z) { o._iz.push(new Vec(p.x, p.y, p.z)); if (o._iz.length > 6000) o._iz.splice(0, 1000); } } };
  return R;
}

/* new Function yasaksa satir ici script ile dene (CSP) */
function calistirilabilir(js) { try { return new Function('_R', '_B', js); } catch (e) { if (!(typeof document !== 'undefined') || e instanceof SyntaxError) throw e; const s = document.createElement('script'); s.textContent = `window.__sim=function(_R,_B){${js}\n}`; document.head.append(s); s.remove(); const f = window.__sim; delete window.__sim; if (!f) throw new Hata('This browser does not allow running code', null); return f; } }

const ESKI = new Set(('karekök mutlak derece radyan yuvarla topla uzunluk işaret yazdır rastgele rastgele_tam vektör büyüklük birim renk daire küre kutu ok yay çizgi silindir yazı nokta çiz grafik sahne bekle çarpışıyor basılı basıldı dokunma ' + Object.keys(RENK).join(' ')).split(' '));
const ESKIOZ = new Set('konum renk yarıçap iz boyut eksen en boy derinlik yazı açı saydamlık görünür iz_rengi tip büyüklük birim basılı ekle'.split(' ').concat(Object.keys(RENK)));
class Kosu {
  constructor(kaynak, ayar = {}) { this.R = kur(ayar); const d = Dil.derle(kaynak, this.R.B, ESKI, ayar); Object.assign(this, { tuslar: d.tuslar, dokunma: d.dokunma, fonklar: d.fonklar, olu: d.olu, kayip: d.kayip, adimVar: d.adimVar }); this.R.adimli = d.adimli; this.p = calistirilabilir(d.js)(this.R, this.R.B); this.R.gorOku = this.p.gor; this.gorVar = !!ayar.gor?.some(g => !g.f); for (const g of this.R.grafikler) if (g.igne !== undefined && ayar.gor[g.igne].f) g.getir = (a, b) => g.egriler.forEach(e => this.ornekle(e, a, b)); this.u = this.p.ana(); this.bitti = false; this.kredi = 0; this.sure = 0; }
  _sonraki() {
    let r; try { r = this.u.next(); for (const o of this.R.cisimler) if (!Number.isFinite(o._pos.x + o._pos.y + o._pos.z)) kiz('A position went to infinity. Try a smaller time step (dt)'); }
    catch (e) { this.bitti = true; if (e instanceof Hata) { e.satir ??= this.p.satir(); throw e; } const m = e instanceof RangeError ? 'The function keeps calling itself' : /not a function/.test(e.message) ? 'Something on this line is called but is not a function' : /undefined|null/.test(e.message) ? 'A variable on this line has no value yet' : 'Unexpected error: ' + e.message; throw new Hata(m, this.p.satir()); }
    if (this.gorVar && this.R.adimli && (r.done || (r.value && !this.adimVar))) { const t = this.p.bak().t; const z = typeof t === 'number' ? t : this.sure; if (!r.done || z !== this.R.gorT) this.R._gor(z); }
    if (r.done) { this.bitti = true; return null; } if (r.value) { this.R.sure = this.sure += r.value; this.R.adimBitti(); } return r.value;
  }
  ilerle(sn, dilim = 10) { const R = this.R; R.dilimBasi = performance.now(); R.dilim = dilim; this.kredi += sn; while (this.kredi > 0 && !this.bitti) { const v = this._sonraki(); if (v) this.kredi -= v; if (performance.now() - R.dilimBasi > dilim) { this.kredi = Math.min(this.kredi, 0); break; } } }
  tek() { const R = this.R; for (let i = 0; i < 1000 && !this.bitti; i++) { R.dilimBasi = performance.now(); if (this._sonraki()) return; } }
  /* hedef simulasyon saniyesine ekrana cizmeden git; sure yetmezse false */
  ileriSar(hedef, butce = 150, her) { const R = this.R, t0 = performance.now(); R.dilimBasi = t0; R.dilim = butce; while (this.sure < hedef && !this.bitti) { const v = this._sonraki(); if (v !== 0 && her) her(); if (performance.now() - t0 > butce) return false; } return true; }
  /* tek degiskenli fonksiyonu a..b araliginda ornekler; programin durumuna ve zarlarina dokunmaz */
  ornekle(e, a, b, n = 400) { const R = this.R, f = this.p.bak()[e.ad]; e.x = []; e.y = []; if (typeof f !== 'function') return; const ms = R.bekciMs; R.sustur = true; R.bekciMs = 60; R.dilimBasi = performance.now(); try { for (let i = 0; i <= n; i++) { const x = +(a + (b - a) * i / n).toPrecision(12); let y = NaN; try { y = f(x); if (typeof y === 'boolean') y = +y; } catch (q) { if (/seem to end/.test(q.message)) break; } e.x.push(x); e.y.push(Number.isFinite(y) ? y : NaN); } } finally { R.sustur = false; R.bekciMs = ms; } }
  bak() { return this.p.bak(); }
}
const yaricap = o => ['daire', 'küre'].includes(o.tip) ? o.radius : o.tip === 'kutu' ? Math.hypot(o.w, o.h, o._3 ? o.d : 0) / 2 : 0;
/* cisimlerin kapladigi alani s'ye ekler: [x0,x1,y0,y1,z0,z1] */
function sinir(R, s) {
  const k = (x, y, z, r) => { if (x - r < s[0]) s[0] = x - r; if (x + r > s[1]) s[1] = x + r; if (y - r < s[2]) s[2] = y - r; if (y + r > s[3]) s[3] = y + r; if (z - r < s[4]) s[4] = z - r; if (z + r > s[5]) s[5] = z + r; };
  for (const o of R.cisimler) { if (!o.görünür) continue; const p = o._pos; if (o.tip === 'kutu' && !o._3) { const c = Math.abs(Math.cos(o.angle)), q = Math.abs(Math.sin(o.angle)), a = (o.w * c + o.h * q) / 2, b = (o.w * q + o.h * c) / 2; k(p.x - a, p.y - b, p.z, 0); k(p.x + a, p.y + b, p.z, 0); } else k(p.x, p.y, p.z, yaricap(o)); if (['ok', 'yay', 'çizgi', 'silindir'].includes(o.tip)) { const a = o.axis; k(p.x + a.x, p.y + a.y, p.z + a.z, 0); } }
  return s;
}
const bosSinir = () => [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
function egriSinir(g) { const s = [Infinity, -Infinity, Infinity, -Infinity]; for (const e of g.egriler) for (let i = 0; i < e.x.length; i++) { const x = e.x[i], y = e.y[i]; if (x < s[0]) s[0] = x; if (x > s[1]) s[1] = x; if (y < s[2]) s[2] = y; if (y > s[3]) s[3] = y; } return s; }
/* Programi gorunmeden bir kez onden calistirir; eksenler ve kamera bastan dogru olcege oturur.
   Sonuc patliyorsa (kararsiz yontem) patlamadan onceki olcegi secer. */
function olc(kaynak, ayar, ufuk = 10, butce = 120) {
  let o; try { o = new Kosu(kaynak, ayar); } catch { return null; } o.R.bekciMs = 300; let hata = null; const S = bosSinir(), kare = []; const t0 = performance.now();
  const al = () => { sinir(o.R, S); kare.push({ s: S.slice(), g: o.R.grafikler.map(egriSinir) }); };
  try { for (const h of [ufuk / 16, ufuk / 8, ufuk / 4, ufuk / 2, ufuk]) { const tam = o.ileriSar(h, Math.max(5, butce - (performance.now() - t0)), () => sinir(o.R, S)); al(); if (!tam || o.bitti) break; } } catch (e) { hata = e; al(); }
  const en = a => a[1] - a[0], sec = (al2, eks) => { let r = al2(kare[0]); for (const q of kare.slice(1)) { const y = al2(q); if (!r || !Number.isFinite(en(r))) { r = y; continue; } if (eks.some(i => y[i + 1] - y[i] > 6 * Math.max(r[i + 1] - r[i], 1e-12) && r[i + 1] - r[i] > 1e-9)) break; r = y; } return r; };
  if (!kare.length) return null; return { hata, izler: o.R.izler, sure: o.sure, bitti: o.bitti, sahne: o.R.cisimler.length ? sec(q => q.s, [0, 2, 4]) : null, grafikler: o.R.grafikler.map((_, i) => sec(q => q.g[i], [2])) };
}
return { olc, sinir, bosSinir, yaricap, Kosu, Vec, Obj, renkCoz, metin, tur, kur };
})();
