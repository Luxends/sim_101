const fs = require('fs'), path = require('path'), assert = require('assert');
const Bulut = new Function(fs.readFileSync(path.join(__dirname, '../js/bulut.js'), 'utf8') + ';return Bulut')();
/* Telegram'in belgedeki sinirlarini uygulayan sahte depo */
function sahte() { const d = new Map(), a = f => setTimeout(f, 0); return { d, boz: false,
  getKeys(c) { a(() => c(null, [...d.keys()])); }, getItems(k, c) { a(() => c(null, Object.fromEntries(k.map(x => [x, d.get(x) ?? ''])))); },
  setItem(k, v, c) { a(() => { if (this.boz) return c('HATA'); if (!/^[A-Za-z0-9_-]{1,128}$/.test(k)) return c('KEY_INVALID'); if (v.length > 4096 || Buffer.byteLength(v) > 4096) return c('VALUE_INVALID'); if (!d.has(k) && d.size >= 1024) return c('QUOTA'); d.set(k, v); c(null, true); }); },
  removeItems(k, c) { a(() => { k.forEach(x => d.delete(x)); c(null, true); }); } }; }
const B = (id, kod, zaman) => ({ id, ad: 'Ad ğüş', kod, gor: [{ e: ['x'] }], renk: { x: 0 }, goc: true, zaman });
(async () => {
  let n = 0; const t = async (ad, f) => { try { await f(); n++; } catch (e) { console.error('KALDI', ad, e.message); process.exitCode = 1; } };
  await t('uzun ve Turkce kayit iki cihaz arasinda aynen gider', async () => { const cs = sahte(), b = B('a1', 'ışık = 1 # ğüşiöç 😀\n'.repeat(900), 1000); await Bulut.kur(cs).esitle({ liste: [b] }); const y = await Bulut.kur(cs).esitle({ liste: [] }); assert.deepEqual(y.gelen, [b]); });
  await t('yeni olan kazanir, eski parcalar temizlenir', async () => { const cs = sahte(), u = Bulut.kur(cs); await u.yaz(B('a', 'x'.repeat(9000), 10)); await u.yaz(B('a', 'kisa', 20)); assert.equal([...cs.d.keys()].length, 2); let y = await u.esitle({ liste: [B('a', 'eski', 5)] }); assert.equal(y.gelen[0].kod, 'kisa'); y = await u.esitle({ liste: [B('a', 'en yeni', 30)] }); assert.equal(y.gelen.length, 0); y = await u.esitle({ liste: [] }); assert.equal(y.gelen[0].kod, 'en yeni'); });
  await t('silme obur cihaza gecer, geri gelmez', async () => { const cs = sahte(), u = Bulut.kur(cs); await u.yaz(B('a', 'k', 10)); await u.sil('a', 20); const y = await u.esitle({ liste: [B('a', 'k', 10)] }); assert.deepEqual(y, { gelen: [], silinen: ['a'] }); });
  await t('cevrimdisi silinen, sonradan bulutta silinir', async () => { const cs = sahte(), u = Bulut.kur(cs); await u.yaz(B('a', 'k', 10)); await u.esitle({ liste: [], silinen: { a: 20 } }); assert.deepEqual((await u.esitle({ liste: [] })).gelen, []); });
  await t('silindikten sonra obur cihazda degisen kayit yasar', async () => { const cs = sahte(), u = Bulut.kur(cs); await u.yaz(B('a', 'k', 10)); await u.sil('a', 20); await u.esitle({ liste: [B('a', 'yeni', 30)] }); assert.equal((await u.esitle({ liste: [] })).gelen[0].kod, 'yeni'); });
  await t('yarim yazma eski kaydi bozmaz', async () => { const cs = sahte(), u = Bulut.kur(cs); await u.yaz(B('a', 'saglam', 10)); let s = 0; const g = cs.setItem; cs.setItem = function (k, v, c) { if (++s > 1) return c('KOPTU'); g.call(cs, k, v, c); }; await assert.rejects(u.yaz(B('a', 'y'.repeat(9000), 20))); cs.setItem = g; assert.equal((await u.esitle({ liste: [] })).gelen[0].kod, 'saglam'); });
  console.log(n, 'bulut testi geçti');
})();
