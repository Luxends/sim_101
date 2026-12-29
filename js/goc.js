/* Eski kayitlardaki plot(...) satirlarini koddan alip gorunum ignelerine cevirir. DOM kullanmaz. */
const Goc = (() => {
function bol(s) { const p = []; let d = 0, q = null, a = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === q) q = null; } else if (c === '"' || c === "'") q = c; else if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--; else if (c === ',' && !d) { p.push(s.slice(a, i)); a = i + 1; } } p.push(s.slice(a)); return p.map(x => x.trim()).filter(Boolean); }
function plotlar(kod) {
  if (/^\s*(GlowScript|Web VPython)\b/m.test(kod)) return null;
  const L = kod.split('\n'), gor = [], y = []; let n = 0;
  for (const l of L) {
    const m = /^\s*(?:plot|çiz)\((.*)\)\s*(?:#.*)?$/.exec(l), a = m && bol(m[1]); let kw = '';
    if (a) for (const q of a) { const k = /^(?:graph|grafik)\s*=\s*(.+)$/.exec(q); if (k) kw = k[1]; }
    const d = a && a.filter(q => !/^["']/.test(q) && !/^[\p{L}_][\p{L}\p{N}_]*\s*=(?!=)/u.test(q));
    if (!d || !d.length || a.some(q => q.includes('..')) || /\b(random|randint|rastgele\w*|pop)\b/.test(m[1])) { y.push(l); continue; }
    n++; const x = d.length > 1 && d[0] !== 't' ? d[0] : null, e = d.length > 1 ? d.slice(1) : d; let g = gor.find(g => (g.x || null) === x && g.kw === kw); if (!g) gor.push(g = { e: [], kw, ...(x ? { x } : {}) }); for (const q of e) if (!g.e.includes(q)) g.e.push(q);
    // blok bos kaldiysa pass koy
    const once = y.findLast(q => q.trim() && !q.trim().startsWith('#')), g0 = q => /^\s*/.exec(q)[0].length; if (once?.trimEnd().endsWith(':') && g0(l) > g0(once)) { const sonra = L.slice(L.indexOf(l) + 1).find(q => q.trim() && !q.trim().startsWith('#')); if (!sonra || g0(sonra) < g0(l)) y.push(' '.repeat(g0(l)) + 'pass'); }
  }
  if (!n) return null; gor.forEach(g => delete g.kw); return { kod: y.join('\n'), gor };
}
return { plotlar };
})();
