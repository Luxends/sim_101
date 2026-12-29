/* sim_101 dili: Python benzeri kaynak -> JavaScript. DOM kullanmaz, node'da test edilir. */
const Dil = (() => {
class Hata extends Error { constructor(m, satir, ek = {}) { super(m); this.satir = satir; Object.assign(this, ek); } }

/* ---------- sozcukleyici ---------- */
const OPS = ['**=', '//=', '**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '..'];
const TEK = { '−': '-', '–': '-', '×': '*', '·': '*', '÷': '/', '^': '**' };
const TIRNAK = { '"': '"', "'": "'", '“': '”', '‘': '’', '”': '”', '’': '’' };
function sozcukle(kaynak, satir0 = 1, konum0 = 0) {
  const T = [], girinti = [0]; let i = 0, satir = satir0, derin = 0, basta = true;
  const s = kaynak; const ekle = (t, v, a, b) => T.push({ t, v, satir, a: a + konum0, b: b + konum0 });
  while (i < s.length) {
    if (basta && !derin) {
      let g = 0, j = i; while (s[j] === ' ' || s[j] === '\t' || s[j] === '\u00a0') { g += s[j] === '\t' ? 4 : 1; j++; }
      if (j >= s.length) break;
      if (s[j] === '\n' || s[j] === '\r') { i = j + 1; if (s[j] === '\n') satir++; continue; }
      if (s[j] === '#') { while (j < s.length && s[j] !== '\n') j++; i = j; if (s[i] === '\n') { i++; satir++; } continue; }
      i = j; basta = false;
      if (g > girinti.at(-1)) { girinti.push(g); ekle('gir', '', i, i); }
      else while (g < girinti.at(-1)) { girinti.pop(); if (g > girinti.at(-1)) throw new Hata('Indentation does not line up with the lines above', satir); ekle('cik', '', i, i); }
    }
    const c = s[i];
    if (c === '\n') { if (!derin) { ekle('nl', '', i, i); basta = true; } satir++; i++; continue; }
    if (/[\s\\]/.test(c)) { i++; continue; }
    if (c === '#') { while (i < s.length && s[i] !== '\n') i++; continue; }
    let on = ''; if (/[fFrR]/.test(c) && TIRNAK[s[i + 1]]) on = c.toLowerCase();
    const q = s[i + on.length];
    if (TIRNAK[q]) {
      const a = i; i += on.length; const uc = s.substr(i, 3) === q + q + q, son = uc ? q + q + q : TIRNAK[q]; i += uc ? 3 : 1;
      const ilk = satir; let v = ''; const bas = i;
      while (i < s.length && !s.startsWith(son, i) && !(son.length === 1 && (son === '”' && s[i] === '“'))) {
        if (s[i] === '\n') { if (!uc) break; satir++; }
        if (s[i] === '\\' && on !== 'r') { const n = s[++i]; v += { n: '\n', t: '\t' }[n] ?? n; i++; } else v += s[i++];
      }
      if (i >= s.length || s[i] === '\n') throw new Hata('Unclosed quote', ilk);
      i += son.length; ekle(on === 'f' ? 'fstr' : 'str', v, a, i); T.at(-1).ic = bas + konum0; continue;
    }
    let m;
    if (s.startsWith('..', i)) { ekle('op', '..', i, i + 2); i += 2; continue; }
    if ((m = /^(\d+(?:\.(?!\.)\d*)?|\.\d+)(?:[eE][+-]?\d+)?/.exec(s.slice(i, i + 40)))) {
      const son = i + m[0].length;
      if (/[\p{L}_]/u.test(s[son] || '')) throw new Hata(`Missing multiplication sign: ${m[0]}*${/^[\p{L}\p{N}_]+/u.exec(s.slice(son))[0]}`, satir);
      ekle('say', m[0], i, son); i = son; continue;
    }
    if ((m = /^[\p{L}_][\p{L}\p{N}_]*/u.exec(s.slice(i, i + 80)))) {
      let ad = m[0], us = ''; const u = /[²³]+$/.exec(ad); if (u) { us = u[0]; ad = ad.slice(0, -us.length); }
      ekle('ad', ad.normalize('NFC'), i, i + ad.length); i += ad.length; continue;
    }
    if (c === '²' || c === '³') { ekle('op', '**', i, i + 1); ekle('say', c === '²' ? '2' : '3', i, i + 1); i++; continue; }
    const op = OPS.find(o => s.startsWith(o, i)) || c;
    const v = TEK[op] || op;
    if (!OPS.includes(v) && !'+-*/%()[]{},:.=<>~;@'.includes(v)) throw new Hata(`Unknown character: ${c}`, satir);
    if ('([{'.includes(v)) derin++; if (')]}'.includes(v)) derin = Math.max(0, derin - 1);
    ekle('op', v, i, i + op.length); i += op.length;
  }
  if (T.length && T.at(-1).t !== 'nl') ekle('nl', '', s.length, s.length);
  while (girinti.length > 1) { girinti.pop(); ekle('cik', '', s.length, s.length); }
  ekle('son', '', s.length, s.length); return T;
}

/* ---------- ayristirici ---------- */
const ANAHTAR = new Set('if elif else while for in def return break continue pass global and or not True False None lambda is import from class try except with del yield'.split(' '));
const SABIT = { True: 'true', False: 'false', None: 'null', 'evet': 'true', 'hayır': 'false' };
class Ayristirici {
  constructor(T) { this.T = T; this.i = 0; }
  get s() { return this.T[this.i]; }
  op(v) { return this.s.t === 'op' && this.s.v === v; }
  ad(v) { return this.s.t === 'ad' && this.s.v === v; }
  al(v) { if ((this.s.t === 'op' || this.s.t === 'ad') && this.s.v === v) { this.i++; return true; } return false; }
  bekle(v, neden) { if (!this.al(v)) this.kiz(neden || `Expected “${v}” here`); }
  kiz(m) { const s = this.s.t === 'nl' || this.s.t === 'son' || this.s.t === 'cik' || this.s.t === 'gir' ? this.T[Math.max(0, this.i - 1)] : this.s; throw new Hata(m, s.satir); }
  program() { const b = []; while (this.s.t !== 'son') { if (this.s.t === 'gir') throw new Hata('This line is indented too far', this.s.satir); if (this.s.t === 'nl') { this.i++; continue; } b.push(...this.deyim()); } return b; }
  blok() {
    this.bekle(':', 'Missing “:” at the end of the line');
    if (this.s.t !== 'nl') return this.basitler();
    this.i++; if (this.s.t !== 'gir') throw new Hata('Nothing inside this block; add an indented line below', this.T[this.i - 1].satir);
    this.i++; const b = []; while (this.s.t !== 'cik' && this.s.t !== 'son') { if (this.s.t === 'nl') { this.i++; continue; } if (this.s.t === 'gir') throw new Hata('This line is indented too far', this.s.satir); b.push(...this.deyim()); }
    if (this.s.t === 'cik') this.i++; return b;
  }
  deyim() {
    const { satir, v, t } = this.s, n = this.T[this.i + 1] || {};
    if (t === 'ad') {
      if ((v === 'GlowScript' || v === 'Web' || v === 'VPython') && n.t !== 'op') { while (this.s.t !== 'nl') this.i++; this.i++; return []; }
      if (v === 'from' || v === 'import') { while (this.s.t !== 'nl') this.i++; this.i++; return []; }
      if (v === 'her' && /^ad[ıi]m$/.test(n.v)) { this.i += 2; return [{ k: 'adim', satir, g: this.blok() }]; }
      if ((v === 'döngü' || v === 'loop') && n.v === ':') { this.i++; return [{ k: 'adim', satir, g: this.blok() }]; }
      if ((v === 'repeat' || v === 'tekrar') && (n.t === 'say' || n.t === 'ad' || (n.t === 'op' && n.v === '('))) { this.i++; const s = this.ifade(); return [{ k: 'for', satir, h: null, s: { k: 'cagri', satir, f: { k: 'ad', v: 'range', satir }, a: [s], kw: [] }, g: this.blok() }]; }
      if (v === 'if') { this.i++; const d = { k: 'if', satir, kol: [], yoksa: null }; d.kol.push([this.ifade(), this.blok()]); for (;;) { if (this.ad('elif')) { this.i++; d.kol.push([this.ifade(), this.blok()]); } else if (this.ad('else')) { this.i++; if (this.al('if')) { d.kol.push([this.ifade(), this.blok()]); continue; } d.yoksa = this.blok(); break; } else break; } return [d]; }
      if (v === 'elif' || v === 'else') this.kiz(`“${v}” has no matching “if” above`);
      if (v === 'while') { this.i++; return [{ k: 'while', satir, s: this.ifade(), g: this.blok() }]; }
      if (v === 'for') { this.i++; const h = this.hedefler(); this.bekle('in', 'Write it as “for i in ...”'); return [{ k: 'for', satir, h, s: this.liste(), g: this.blok() }]; }
      if (v === 'def') { this.i++; const ad = this.isim(), p = this.parametreler(')', '('); return [{ k: 'def', satir, ad, p, g: this.blok() }]; }
      if (['class', 'try', 'with', 'except', 'yield', 'del'].includes(v)) this.kiz(`“${v}” is not supported in sim_101`);
    }
    return this.basitler();
  }
  isim() { if (this.s.t !== 'ad' || ANAHTAR.has(this.s.v)) this.kiz('Expected a name here'); return this.T[this.i++].v; }
  parametreler(son, bas) { if (bas) this.bekle(bas); const p = []; while (!this.op(son)) { const ad = this.isim(); p.push([ad, this.al('=') ? this.ifade() : null]); if (!this.al(',')) break; } if (bas) this.bekle(son); return p; }
  hedefler() { const h = []; do { if (this.op('(')) { this.i++; h.push(this.hedefler()); this.bekle(')'); } else h.push(this.ustek()); } while (this.al(',') && !this.op('=') && !this.ad('in')); return h.length > 1 ? { k: 'demet', e: h } : h[0]; }
  basitler() { const b = [this.basit()]; while (this.al(';')) if (this.s.t !== 'nl') b.push(this.basit()); if (this.s.t !== 'nl') this.kiz(this.op('=') ? '“=” cannot go here; use “==” to compare' : `Unexpected “${this.s.v}”`); this.i++; return b.filter(Boolean); }
  basit() {
    const { satir, v, t } = this.s;
    if (t === 'ad') {
      if (v === 'pass') { this.i++; return null; }
      if (v === 'break' || v === 'continue') { this.i++; return { k: v, satir }; }
      if (v === 'return') { this.i++; return { k: 'return', satir, e: this.s.t === 'nl' || this.op(';') ? null : this.liste() }; }
      if (v === 'global') { this.i++; const a = [this.isim()]; while (this.al(',')) a.push(this.isim()); return { k: 'global', satir, a }; }
    }
    const e = this.liste();
    for (const o of ['+=', '-=', '*=', '/=', '%=', '**=', '//=']) if (this.al(o)) { this.hedefMi(e); return { k: 'artir', satir, h: e, o: o.slice(0, -1), e: this.liste() }; }
    if (this.op('=')) {
      const h = [e]; let d; while (this.al('=')) { d = this.liste(); h.push(d); } h.pop(); h.forEach(x => this.hedefMi(x));
      if (this.op('~')) { this.i++; if (h.some(x => x.k !== 'ad')) this.kiz('A slider belongs to one variable: w = 5 ~ 1..50'); const a = this.ifade(); this.bekle('..', 'Write the range like this: w = 5 ~ 1..50'); const b = this.ifade(); return { k: 'kay', satir, h, d, a, b }; }
      return { k: 'ata', satir, h, e: d };
    }
    return { k: 'ifade', satir, e };
  }
  hedefMi(e) { if (e.k === 'demet' || e.k === 'liste') return e.e.forEach(x => this.hedefMi(x)); if (!['ad', 'oz', 'ind'].includes(e.k)) throw new Hata('The left side of “=” must be a variable', e.satir); }
  liste() { const e = this.ifade(); if (!this.op(',')) return e; const a = [e]; while (this.al(',')) { if (this.s.t === 'nl' || this.op('=') || this.op(')') || this.op(':')) break; a.push(this.ifade()); } return { k: 'demet', satir: e.satir, e: a }; }
  ifade() {
    if (this.ad('lambda')) { const { satir } = this.s; this.i++; const p = this.parametreler(':'); this.bekle(':'); return { k: 'lambda', satir, p, e: this.ifade() }; }
    const a = this.veya(); if (this.ad('if')) { this.i++; const s = this.veya(); this.bekle('else', 'Write it as “a if condition else b”'); return { k: 'uclu', satir: a.satir, s, a, b: this.ifade() }; } return a;
  }
  veya() { let a = this.ve_(); while (this.al('or')) a = { k: 'or', satir: a.satir, a, b: this.ve_() }; return a; }
  ve_() { let a = this.degil(); while (this.al('and')) a = { k: 'and', satir: a.satir, a, b: this.degil() }; return a; }
  degil() { if (this.ad('not')) { const { satir } = this.s; this.i++; return { k: 'not', satir, a: this.degil() }; } return this.kars(); }
  kars() {
    const a = this.top(); const z = [];
    for (;;) { let o; if (this.s.t === 'op' && ['<', '>', '<=', '>=', '==', '!='].includes(this.s.v)) o = this.T[this.i++].v; else if (this.ad('in')) { this.i++; o = 'in'; } else if (this.ad('not') && this.T[this.i + 1].v === 'in') { this.i += 2; o = 'notin'; } else if (this.ad('is')) { this.i++; o = this.al('not') ? '!=' : '=='; } else break; z.push([o, this.top()]); }
    return z.length ? { k: 'kars', satir: a.satir, a, z } : a;
  }
  top() { let a = this.carp(); while (this.op('+') || this.op('-')) { const o = this.T[this.i++]; a = { k: 'iki', satir: o.satir, o: o.v, a, b: this.carp() }; } return a; }
  carp() { let a = this.isaret(); while (this.op('*') || this.op('/') || this.op('//') || this.op('%')) { const o = this.T[this.i++]; a = { k: 'iki', satir: o.satir, o: o.v, a, b: this.isaret() }; } return a; }
  isaret() { if (this.op('-') || this.op('+')) { const o = this.T[this.i++]; const a = this.isaret(); return o.v === '-' ? { k: 'eksi', satir: o.satir, a, bas: o.a } : a; } return this.us(); }
  us() { const a = this.ustek(); if (this.op('**')) { const o = this.T[this.i++]; return { k: 'iki', satir: o.satir, o: '**', a, b: this.isaret() }; } return a; }
  ustek() {
    let e = this.atom();
    for (;;) {
      const { satir } = this.s;
      if (this.op('.')) { this.i++; if (this.s.t !== 'ad') this.kiz('Expected a name after the dot'); const ad = this.T[this.i++].v; if (/^(__.*|constructor|prototype|call|apply|bind|caller|arguments)$/.test(ad)) throw new Hata(`“${ad}” is not allowed`, satir); e = { k: 'oz', satir, o: e, ad }; }
      else if (this.op('(')) { const pa = this.T[this.i++].b; const a = [], kw = [], src = []; while (!this.op(')')) { if (this.s.t === 'son') throw new Hata('Unclosed bracket', satir); const b = this.s.a; if (this.s.t === 'ad' && this.T[this.i + 1].v === '=' && this.T[this.i + 1].t === 'op') { const ad = this.T[this.i].v; this.i += 2; const x = this.ifade(); kw.push([ad, this.al('..') ? { k: 'aralik', a: x, b: this.ifade(), satir } : x]); } else { a.push(this.ifade()); src.push([b, this.T[this.i - 1].b]); } if (!this.al(',')) break; } this.kapat(')', satir); e = { k: 'cagri', satir, f: e, a, kw, src }; }
      else if (this.op('[')) { this.i++; let a = null, b = null, dilim = false; if (!this.op(':')) a = this.liste(); if (this.al(':')) { dilim = true; if (!this.op(']')) b = this.ifade(); } this.kapat(']', satir); e = dilim ? { k: 'dilim', satir, o: e, a, b } : { k: 'ind', satir, o: e, i: a }; }
      else return e;
    }
  }
  kapat(v, satir) { if (!this.al(v)) { if (this.s.satir !== satir || this.s.t === 'nl' || this.s.t === 'son') throw new Hata('Unclosed bracket', satir); this.kiz(`Missing a comma or “${v}”`); } }
  atom() {
    const s = this.s, { satir } = s;
    if (s.t === 'say') { this.i++; return { k: 'say', satir, v: s.v, a: s.a, b: s.b }; }
    if (s.t === 'str') { this.i++; let v = s.v; while (this.s.t === 'str') v += this.T[this.i++].v; return { k: 'str', satir, v }; }
    if (s.t === 'fstr') { this.i++; return this.fmetin(s); }
    if (s.t === 'ad') { if (Object.hasOwn(SABIT, s.v)) { this.i++; return { k: 'sabit', satir, v: SABIT[s.v] }; } if (ANAHTAR.has(s.v)) this.kiz(`“${s.v}” cannot go here`); this.i++; return { k: 'ad', satir, v: s.v, a: s.a, b: s.b }; }
    if (this.al('(')) { if (this.al(')')) return { k: 'demet', satir, e: [] }; const e = this.liste(); this.kapat(')', satir); return e; }
    if (this.al('[')) {
      if (this.al(']')) return { k: 'liste', satir, e: [] }; const e = this.ifade();
      if (this.al('for')) { const h = this.hedefler(); this.bekle('in'); const x = this.veya(); const c = this.al('if') ? this.veya() : null; this.kapat(']', satir); return { k: 'uret', satir, e, h, s: x, c }; }
      const a = [e]; while (this.al(',')) { if (this.op(']')) break; a.push(this.ifade()); } this.kapat(']', satir); return { k: 'liste', satir, e: a };
    }
    if (this.al('{')) { const e = []; while (!this.op('}')) { const a = this.ifade(); this.bekle(':'); e.push([a, this.ifade()]); if (!this.al(',')) break; } this.kapat('}', satir); return { k: 'sozluk', satir, e }; }
    this.kiz(s.t === 'nl' || s.t === 'son' ? 'This line is incomplete' : `Unexpected “${s.v}”`);
  }
  fmetin(s) {
    const p = []; let m = '', i = 0; const v = s.v;
    while (i < v.length) {
      if (v[i] === '{' && v[i + 1] === '{') { m += '{'; i += 2; continue; } if (v[i] === '}' && v[i + 1] === '}') { m += '}'; i += 2; continue; }
      if (v[i] !== '{') { m += v[i++]; continue; }
      let j = i + 1, d = 0, b = -1; for (; j < v.length && (d || v[j] !== '}'); j++) { if ('([{'.includes(v[j])) d++; else if (')]}'.includes(v[j])) d--; else if (v[j] === ':' && !d && b < 0) b = j; }
      if (j >= v.length) throw new Hata('Unclosed { in the text', s.satir);
      if (m) p.push({ k: 'str', v: m, satir: s.satir }); m = '';
      const x = new Ayristirici(sozcukle(v.slice(i + 1, b < 0 ? j : b), s.satir, s.ic + i + 1)); p.push({ k: 'bicim', satir: s.satir, e: x.ifade(), f: b < 0 ? '' : v.slice(b + 1, j) }); i = j + 1;
    }
    if (m) p.push({ k: 'str', v: m, satir: s.satir }); return { k: 'fmetin', satir: s.satir, p };
  }
}

/* ---------- oneri ---------- */
const sade = s => s.toLocaleLowerCase('tr').replace(/[ıi̇]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
function uzaklik(a, b) { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; }
function oner(ad, adlar) {
  const A = sade(ad); let en = null, eu = 99;
  for (const x of adlar) {
    if (x === ad) continue; const X = sade(x); if (X === A) return x;
    const n = Math.max(A.length, X.length), u = uzaklik(A, X);
    if (n <= 1 || (n === 2 ? !(A.includes(X) || X.includes(A)) : u > Math.max(1, Math.floor(n / 3)))) continue;
    if (u < eu) { eu = u; en = x; }
  }
  return en;
}

/* ---------- kod uretici ---------- */
const j = ad => '$' + ad.replace(/[^\p{ID_Continue}]/gu, c => '_u' + c.codePointAt(0).toString(16));
const CIZ = new Set(['çiz', 'plot', 'grafik']), HIZ = new Set(['rate', 'sleep', 'bekle']), TUS = new Set(['pressed', 'held', 'basıldı', 'basılı']);
/* iz.izle: her satirin degerini _iz(satir, deger) ile olcer; iz.secim {satir, ifade}: secili parcayi 's' adiyla olcer */
const DEGISTIREN = new Set(['append', 'ekle', 'pop', 'insert', 'remove', 'sort', 'reverse', 'extend', 'clear']);
function derle(kaynak, yerlesik, eskiAdlar = new Set(), iz = {}) {
  const agac = new Ayristirici(sozcukle(kaynak)).program();
  const tuslar = [], dongude = new Set(), sabitler = []; let adimVar = false, sayac = 0;
  const hedefAd = (h, S) => { if (!h) return; if (h.k === 'ad') S.add(h.v); else if (h.k === 'demet' || h.k === 'liste') h.e.forEach(x => hedefAd(x, S)); };
  const gez = (b, f) => { for (const d of b) { f(d); if (d.k === 'if') { d.kol.forEach(k => gez(k[1], f)); if (d.yoksa) gez(d.yoksa, f); } else if (d.g && d.k !== 'def') gez(d.g, f); } };
  const atanan = (b, G) => { const S = new Set(), g = new Set(); gez(b, d => { if (d.k === 'ata' || d.k === 'kay') d.h.forEach(h => hedefAd(h, S)); else if (d.k === 'artir' || d.k === 'for') hedefAd(d.h, S); else if (d.k === 'def') S.add(d.ad); else if (d.k === 'global') d.a.forEach(a => g.add(a)); }); g.forEach(a => { S.delete(a); G && G.add(a); }); return S; };
  const her = (x, f) => { if (Array.isArray(x)) x.forEach(y => her(y, f)); else if (x && typeof x === 'object') { if (x.k) f(x); for (const a in x) if (a !== 'src' && typeof x[a] === 'object') her(x[a], f); } };
  const kuresel = atanan(agac); const defler = []; her(agac, d => { if (d.k === 'def') { defler.push(d); atanan(d.g, kuresel); } if (d.k === 'adim') adimVar = true; });
  her(agac, d => { if (d.k === 'adim' || d.k === 'while' || d.k === 'def') her([d.g, d.s], x => x.k === 'ad' && dongude.add(x.v)); if (d.k === 'cagri' && d.f.k === 'ad' && TUS.has(d.f.v) && d.a[0]?.k === 'str' && !tuslar.includes(d.a[0].v)) tuslar.push(d.a[0].v); });
  // rate/her adim iceren fonksiyonlar uretec olur
  const ureten = new Set(); for (let d = true; d;) { d = false; for (const f of defler) if (!ureten.has(f.ad)) { let v = false; her(f.g, x => { if (x.k === 'adim' || (x.k === 'cagri' && x.f.k === 'ad' && ((HIZ.has(x.f.v) && !kuresel.has(x.f.v)) || ureten.has(x.f.v)))) v = true; }); if (v) { ureten.add(f.ad); d = true; } } }
  if (adimVar) { kuresel.add('dt'); kuresel.add('t'); }
  const kul = new Set();
  const coz = (ad, c, d) => { for (let k = c; k; k = k.ust) if (k.adlar.has(ad)) return j(ad); if (Object.prototype.hasOwnProperty.call(yerlesik, ad)) { kul.add(ad); return j(ad); } const hepsi = []; for (let k = c; k; k = k.ust) hepsi.push(...k.adlar); const o = oner(ad, [...hepsi, ...Object.keys(yerlesik).filter(a => !eskiAdlar.has(a))]); throw new Hata(`${ad} is not defined`, d.satir, { a: d.a, b: d.b, oneri: o, ad }); };
  const golge = (ad, c) => { for (let k = c; k; k = k.ust) if (k.adlar.has(ad)) return true; return false; };
  const S = JSON.stringify;
  const I2 = { '+': '_add', '-': '_sub', '*': '_mul', '/': '_div', '%': '_mod', '**': '_pow', '//': '_fdiv' };
  const kosul = (e, c) => { const s = E(e, c); return e.k === 'kars' || e.k === 'not' || e.k === 'sabit' ? s : `_t(${s})`; };
  const cocuk = (c, adlar, ek) => ({ ...c, adlar: new Set(adlar), ust: c, ...ek });
  const kwNesne = (kw, c, src) => { const p = kw.map(([a, e]) => { if (e.k === 'aralik') throw new Hata('Ranges only work inside plot(): plot(sin(x), x = 0..10)', e.satir); return `${S(a)}:${E(e, c)}`; }); if (src) { sabitler.push(`const _k${sabitler.length}=new _KW({_src:${S(src)},_yer:{}});`); const ad = `_k${sabitler.length - 1}`; return kw.length ? `new _KW({_src:${ad}._src,_yer:${ad}._yer,${p.join(',')}})` : ad; } return kw.length ? `new _KW({${p.join(',')}})` : null; };
  function cagri(e, c) {
    const f = e.f, src = () => e.src.map(([a, b]) => kaynak.slice(a, b));
    if (f.k === 'ad' && !golge(f.v, c)) {
      if (HIZ.has(f.v)) { if (!c.uret) throw new Hata(`${f.v}() cannot be used here`, e.satir); return `(yield ${f.v === 'rate' ? '_rate' : '_bekle'}(${e.a.map(x => E(x, c))}))`; }
      if (CIZ.has(f.v)) {
        coz(f.v, c, f); const ar = e.kw.find(k => k[1].k === 'aralik');
        if (ar) { const [ad, r] = ar, c2 = cocuk(c, [ad], { uret: false }), kw = e.kw.filter(k => k !== ar); return `_fciz([${e.a.map(x => x.k === 'str' ? S(x.v) : `(${j(ad)})=>${E(x, c2)}`)}],${E(r.a, c)},${E(r.b, c)},${S(ad)},${kwNesne(kw, c, src())})`; }
        const a = e.a.map(x => E(x, c)), s = src(); if (e.a.filter(x => x.k !== 'str').length === 1) { if (golge('t', c)) { a.unshift('$t'); s.unshift('t'); } else { a.unshift('null'); s.unshift('step'); } }
        return `${j(f.v)}(${[...a, kwNesne(e.kw, c, s)].join(',')})`;
      }
    }
    const a = e.a.map(x => E(x, c));
    if (f.k === 'oz') { const kw = kwNesne(e.kw, c, f.ad === 'plot' ? src() : null); return `_m(${E(f.o, c)},${S(f.ad)},[${[...a, ...(kw ? [kw] : [])]}])`; }
    const fn = E(f, c);
    if (f.k === 'ad' && ureten.has(f.v)) { if (!c.uret) throw new Hata(`${f.v}() waits inside, so it cannot be called here`, e.satir); return `(yield* ${e.kw.length ? `_ckw(${fn},[${a}],${kwNesne(e.kw, c)})` : `${fn}(${a})`})`; }
    return e.kw.length ? `_ckw(${fn},[${a}],${kwNesne(e.kw, c)})` : `${fn}(${a})`;
  }
  function E(e, c) {
    switch (e.k) {
      case 'say': return String(Number(e.v));
      case 'str': return S(e.v);
      case 'sabit': return e.v;
      case 'ad': return coz(e.v, c, e);
      case 'eksi': return e.a.k === 'say' ? `(-${Number(e.a.v)})` : `_neg(${E(e.a, c)})`;
      case 'iki': return `${I2[e.o]}(${E(e.a, c)},${E(e.b, c)})`;
      case 'and': return `(_o=${E(e.a, c)},_t(_o)?${E(e.b, c)}:_o)`;
      case 'or': return `(_o=${E(e.a, c)},_t(_o)?_o:${E(e.b, c)})`;
      case 'not': return `!${kosul(e.a, c)}`;
      case 'uclu': return `(${kosul(e.s, c)}?${E(e.a, c)}:${E(e.b, c)})`;
      case 'kars': { if (e.z.length === 1) return `_kr(${S(e.z[0][0])},${E(e.a, c)},${E(e.z[0][1], c)})`; return `_zin([${E(e.a, c)},${e.z.map(z => E(z[1], c))}],${S(e.z.map(z => z[0]))})`; }
      case 'demet': case 'liste': return `[${e.e.map(x => E(x, c))}]`;
      case 'sozluk': return `new Map([${e.e.map(([a, b]) => `[${E(a, c)},${E(b, c)}]`)}])`;
      case 'oz': return `_g(${E(e.o, c)},${S(e.ad)})`;
      case 'ind': return `_gi(${E(e.o, c)},${E(e.i, c)})`;
      case 'dilim': return `_dl(${E(e.o, c)},${e.a ? E(e.a, c) : 'null'},${e.b ? E(e.b, c) : 'null'})`;
      case 'lambda': { const c2 = cocuk(c, e.p.map(p => p[0]), { uret: false }); return `((${e.p.map(([a, d]) => j(a) + (d ? '=' + E(d, c) : ''))})=>${E(e.e, c2)})`; }
      case 'uret': { const A = new Set(); hedefAd(e.h, A); const c2 = cocuk(c, A, { uret: false }); return `(()=>{const r=[];for(const u of _it(${E(e.s, { ...c, uret: false })})){let ${[...A].map(j)};${ata(e.h, 'u', c2)}${e.c ? `if(${kosul(e.c, c2)})` : ''}r.push(${E(e.e, c2)})}return r})()`; }
      case 'fmetin': return `(${['""', ...e.p.map(p => p.k === 'str' ? S(p.v) : `_bic(${E(p.e, c)},${S(p.f)})`)].join('+')})`;
      case 'cagri': return cagri(e, c);
    } throw new Hata('Cannot understand this expression', e.satir);
  }
  function ata(h, v, c) {
    if (h.k === 'ad') return `${coz(h.v, c, h)}=${v};`;
    if (h.k === 'oz') return `_s(${E(h.o, c)},${S(h.ad)},${v});`;
    if (h.k === 'ind') return `_si(${E(h.o, c)},${E(h.i, c)},${v});`;
    const w = '_w' + sayac++; return `{const ${w}=_ac(${v},${h.e.length});${h.e.map((x, i) => ata(x, `${w}[${i}]`, c)).join('')}}`;
  }
  const bekci = c => c.uret ? 'if((_n=_n+1&255)===0&&_dolu())yield 0;' + turSonu : 'if((_n=_n+1&255)===0)_bekci();' + turSonu;
  // gorunume ignelenen adlar: genel ifadeyse adim sonunda okunur; degilse (fonksiyon ici) atandikca yakalanir
  const N = new Set((iz.gor || []).flatMap(g => [...(g.e || []), ...(g.x ? [g.x] : [])])), bulunan = new Set(), YOL = /^[\p{L}_][\p{L}\p{N}_]*(\.[\p{L}_][\p{L}\p{N}_]*)*$/u;
  let adimli = adimVar; her(agac, d => { if (d.k === 'cagri' && d.f.k === 'ad' && HIZ.has(d.f.v) && !kuresel.has(d.f.v)) adimli = true; });
  const yol = h => h.k === 'ad' ? h.v : h.k === 'oz' ? (y => y && y + '.' + h.ad)(yol(h.o)) : null;
  const adlar = (h, c) => h.k === 'demet' || h.k === 'liste' ? h.e.map(x => adlar(x, c)).join('') : N.has(yol(h)) ? (bulunan.add(yol(h)), `_ad(${S(yol(h))},${E(h, c)});`) : '';
  const turSonu = !adimli && [...N].some(n => !YOL.test(n)) ? '_gorI();' : '';
  const izli = new Set(); let secim = null; if (iz.secim) try { const a = new Ayristirici(sozcukle(iz.secim.ifade)); secim = a.ifade(); if (a.s.t !== 'nl' && a.s.t !== 'son') secim = null; } catch { }
  const olc = satir => iz.izle && !izli.has(satir) && izli.add(satir);
  const secKod = (satir, c) => { if (!secim || satir !== iz.secim.satir) return ''; try { return `try{_iz("s",${E(secim, { ...c, uret: false })})}catch(e){}`; } catch { return ''; } };
  const izHedef = (h, c) => h.k === 'ind' ? E(h.o, c) : h.k === 'demet' || h.k === 'liste' ? (h.e[0].k === 'ind' ? E(h.e[0].o, c) : null) : E(h, c);
  const B = (b, c) => b.map(d => { const s = secKod(d.satir, c), k = D(d, c); return s + k; }).join('\n');
  function D(d, c) {
    const o = ['ifade', 'ata', 'artir', 'if', 'while', 'for', 'return'].includes(d.k) && olc(d.satir); let k = D0(d, c, o); if (N.size) k += d.k === 'ata' || d.k === 'kay' ? d.h.map(h => adlar(h, c)).join('') : d.k === 'artir' ? adlar(d.h, c) : ''; if (!o) return k;
    let h = null, sahip = ''; { const q = d.k === 'ata' ? d.h[0] : d.k === 'artir' ? d.h : null; if (q?.k === 'oz') sahip = ',' + E(q.o, c); } if (d.k === 'ata' || d.k === 'artir') h = izHedef(d.k === 'ata' ? d.h[0] : d.h, c); else if (d.k === 'ifade' && d.e.k === 'cagri' && d.e.f.k === 'oz' && DEGISTIREN.has(d.e.f.ad)) h = E(d.e.f.o, c);
    return h ? `${k}_iz(${d.satir},${h}${sahip});` : k;
  }
  const kosulIz = (s, c, o) => o ? `_izk(${o === true ? s.satir : o},${kosul(s, c)})` : kosul(s, c);
  function D0(d, c, o) {
    const L = `_l=${d.satir};`;
    switch (d.k) {
      case 'ifade': return o && d.e.k !== 'cagri' && d.e.k !== 'str' ? `${L}_iz(${d.satir},${E(d.e, c)});` : `${L}${E(d.e, c)};`;
      case 'ata': if (d.h.length === 1) return L + ata(d.h[0], E(d.e, c), c); return `${L}{const v=${E(d.e, c)};${d.h.map(h => ata(h, 'v', c)).join('')}}`;
      case 'kay': { const lit = [d.d, d.a, d.b].map(e => e.k === 'say' ? e.v : e.k === 'eksi' && e.a.k === 'say' ? e.a.v : null); const bas = lit.every(x => x !== null && !/e/i.test(x)) ? Math.max(...lit.map(x => (x.split('.')[1] || '').length)) : null; const poz = lit[0] === null ? null : d.d.k === 'say' ? [d.d.a, d.d.b] : [d.d.bas, d.d.a.b]; return L + d.h.map(h => `${coz(h.v, c, h)}=_kay(${S(h.v)},${E(d.d, c)},${E(d.a, c)},${E(d.b, c)},${bas},${dongude.has(h.v)},v=>{${j(h.v)}=v},${S(poz)});`).join(''); }
      case 'artir': return L + ata(d.h, `${I2[d.o]}(${E(d.h, c)},${E(d.e, c)})`, c);
      case 'if': return d.kol.map(([s, g], i) => `${i ? 'else ' : L}if(${kosulIz(s, c, i ? olc(s.satir) && true : o && d.satir)}){${B(g, c)}}`).join('') + (d.yoksa ? `else{${B(d.yoksa, c)}}` : '');
      case 'while': return `${L}while(${kosulIz(d.s, c, o && d.satir)}){${secKod(d.satir, c)}${B(d.g, cocuk(c, [], { dongu: true }))}\n${bekci(c)}${L}}`;
      case 'for': return `${L}for(const u of _it(${E(d.s, c)})){${d.h ? ata(d.h, 'u', c) + adlar(d.h, c) + (o && d.h.k === 'ad' ? `_iz(${d.satir},${E(d.h, c)});` : '') : ''}${B(d.g, cocuk(c, [], { dongu: true }))}\n${bekci(c)}}`;
      case 'adim': { if (!c.uret) throw new Hata('“loop” cannot be used here', d.satir); let tVar = false; gez(d.g, x => { const T = new Set(); if (x.k === 'ata') x.h.forEach(h => hedefAd(h, T)); if (x.k === 'artir') hedefAd(x.h, T); if (T.has('t')) tVar = true; }); return `${L}for(;;(_gor($t),${tVar ? '' : '$t=_add($t,$dt),'}yield _adim($dt))){${B(d.g, cocuk(c, [], { dongu: true }))}}`; }
      case 'break': case 'continue': if (!c.dongu) throw new Hata(`“${d.k}” only works inside a loop`, d.satir); return `${d.k};`;
      case 'return': if (!c.fonk) throw new Hata('“return” only works inside a def', d.satir); return `${L}return ${d.e ? (o ? `_izk(${d.satir},${E(d.e, c)})` : E(d.e, c)) : 'null'};`;
      case 'global': return '';
      case 'def': { const p = d.p.map(x => x[0]), yer = atanan(d.g); p.forEach(x => yer.delete(x)); const c2 = { adlar: new Set([...p, ...yer]), ust: c, fonk: true, uret: ureten.has(d.ad), dongu: false }; return `${L}${coz(d.ad, c, d)}=_def(function${c2.uret ? '*' : ''}(${d.p.map(([a, x]) => j(a) + (x ? '=' + E(x, c) : ''))}){${yer.size ? `let ${[...yer].map(j)};` : ''}${B(d.g, c2)}\nreturn null;},${S(d.ad)},${S(p)},${d.p.filter(x => !x[1]).length});`; }
    }
  }
  const c0 = { adlar: kuresel, ust: null, uret: true, dongu: false };
  const govde = B(agac, c0);
  const ilk = a => a === 'dt' && adimVar ? '1/60' : a === 't' && adimVar ? '0' : Object.prototype.hasOwnProperty.call(yerlesik, a) ? `_B[${S(a)}]` : 'undefined';
  const oku = [...N].map(n => { try { const a = new Ayristirici(sozcukle(n)), e = a.ifade(); if (a.s.t !== 'nl') return ''; const k = E(e, { ...c0, uret: false }); bulunan.add(n); return `${S(n)}:()=>${k}`; } catch { return ''; } }).filter(Boolean).join(',');
  // bitmeyen dongunun altinda kalan satirlar hic calismaz
  const kirar = b => b.some(d => d.k === 'break' || d.k === 'return' || (d.k === 'if' && (d.kol.some(k => kirar(k[1])) || (d.yoksa && kirar(d.yoksa))))), sonsuz = d => (d.k === 'adim' || (d.k === 'while' && (d.s.k === 'sabit' && d.s.v === 'true' || d.s.k === 'say' && +d.s.v))) && !kirar(d.g);
  const olu = []; { const i = agac.findIndex(sonsuz); if (i >= 0) agac.slice(i + 1).forEach(d => her(d, x => { if (x.satir && !olu.includes(x.satir)) olu.push(x.satir); })); }
  const fonklar = agac.filter(d => d.k === 'def' && d.p.length >= 1 && d.p.slice(1).every(q => q[1]) && !ureten.has(d.ad)).filter(d => { let r = false, g = false; her(d.g, x => { if (x.k === 'return' && x.e) r = true; if (x.k === 'global') g = true; }); return r && !g; }).map(d => ({ ad: d.ad, satir: d.satir }));
  const js = `"use strict";const {${YARDIM.join(',')}}=_R;let _n=0,_o,_l=0;
${[...kul].filter(a => !kuresel.has(a)).map(a => `const ${j(a)}=_B[${S(a)}];`).join('')}
${[...kuresel].map(a => `let ${j(a)}=${ilk(a)};`).join('')}
${sabitler.join('')}
return {ana:function*(){${govde}
},satir:()=>_l,gor:{${oku}},bak:()=>({${[...kuresel].map(a => `${S(a)}:${j(a)}`)}})};`;
  return { js, tuslar, adimVar, adimli, fonklar, olu, kayip: [...N].filter(n => !bulunan.has(n)), dokunma: /\b(touch|dokunma)\b/.test(kaynak) };
}
const YARDIM = '_KW _add _sub _mul _div _mod _pow _fdiv _neg _t _kr _zin _g _s _gi _si _dl _it _ac _m _ckw _def _bic _rate _bekle _adim _dolu _bekci _kay _fciz _iz _izk _ad _gor _gorI'.split(' ');

return { Hata, sozcukle, derle, oner };
})();
