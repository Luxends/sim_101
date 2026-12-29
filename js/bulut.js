/* Kayitlari Telegram CloudStorage ile esitler. Telegram'a bagimli degil: {getKeys,getItems,setItem,removeItems} veren her sey olur.
   i_<id>          = "<zaman>.<parca>"   (parca 0 ise silinmis)
   s_<id>_<zaman>_<n> = kaydin n. parcasi
   Once parcalar, en son i_ yazilir; yarim kalan yazma eski kaydi bozmaz. Cakismada son degistiren kazanir. */
const Bulut = (() => {
const PARCA = 4000, TOPLU = 50;
const soz = (cs, ad, ...a) => new Promise((ok, no) => cs[ad](...a, (e, v) => e ? no(new Error(String(e))) : ok(v)));
const ascii = s => s.replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
const b36 = z => z.toString(36);
function kur(cs) {
  let sira = Promise.resolve(); const sirala = f => sira = sira.then(f, f);
  async function al(anahtarlar) { const y = {}; for (let i = 0; i < anahtarlar.length; i += TOPLU) Object.assign(y, await soz(cs, 'getItems', anahtarlar.slice(i, i + TOPLU))); return y; }
  async function eskiSil(id, haric) { const k = (await soz(cs, 'getKeys')).filter(a => a.startsWith(`s_${id}_`) && (!haric || !a.startsWith(`s_${id}_${haric}_`))); for (let i = 0; i < k.length; i += TOPLU) await soz(cs, 'removeItems', k.slice(i, i + TOPLU)); }
  async function yazB(b) { const m = ascii(JSON.stringify({ id: b.id, ad: b.ad, kod: b.kod, gor: b.gor || [], renk: b.renk || {}, goc: !!b.goc, zaman: b.zaman })), z = b36(b.zaman), n = Math.ceil(m.length / PARCA); for (let i = 0; i < n; i++) await soz(cs, 'setItem', `s_${b.id}_${z}_${i}`, m.slice(i * PARCA, (i + 1) * PARCA)); await soz(cs, 'setItem', `i_${b.id}`, `${z}.${n}`); await eskiSil(b.id, z); }
  async function silB(id, zaman) { await soz(cs, 'setItem', `i_${id}`, `${b36(zaman)}.0`); await eskiSil(id); }
  /* yerel: {liste, silinen:{id:zaman}}; donen: uygulanacak degisiklik {gelen:[kayit], silinen:[id]} */
  async function esitleB(yerel) {
    const ia = (await soz(cs, 'getKeys')).filter(a => a.startsWith('i_')), ham = await al(ia), uzak = {}; for (const a of ia) { const m = /^([0-9a-z]+)\.(\d+)$/.exec(ham[a] || ''); if (m) uzak[a.slice(2)] = { z: parseInt(m[1], 36), n: +m[2], k: m[1] }; }
    const gelen = [], silinen = [], sil = yerel.silinen || {}, yer = new Map(yerel.liste.map(b => [b.id, b]));
    for (const id in uzak) { const u = uzak[id], b = yer.get(id); if ((sil[id] || 0) >= u.z) continue; if (b && b.zaman >= u.z) continue; if (!u.n) { if (b) silinen.push(id); continue; } const k = Array.from({ length: u.n }, (_, i) => `s_${id}_${u.k}_${i}`), p = await al(k); try { const r = JSON.parse(k.map(a => p[a] || '').join('')); if (r.id === id && typeof r.kod === 'string') gelen.push(r); } catch { /* baska cihaz o an yaziyor; sonraki esitlemede gelir */ } }
    for (const b of yerel.liste) { const u = uzak[b.id]; if (!u || b.zaman > u.z) await yazB(b); }
    for (const id in sil) { const u = uzak[id]; if (u && u.n && sil[id] >= u.z) await silB(id, sil[id]); }
    return { gelen, silinen };
  }
  return { yaz: b => { const k = JSON.parse(JSON.stringify(b)); return sirala(() => yazB(k)); }, sil: (id, z) => sirala(() => silB(id, z)), esitle: y => sirala(() => esitleB(y)) };
}
return { kur };
})();
