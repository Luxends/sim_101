/* Yazi ve egri renklerinin okunurlugu (WCAG): yazi 4.5, buyuk/cizgi 3 */
const c = require('fs').readFileSync(require('path').join(__dirname, '../stil.css'), 'utf8');
const oku = b => Object.fromEntries([...b.matchAll(/--([\w]+):(#[0-9a-f]{6})/g)].map(m => [m[1], m[2]]));
const gun = oku(/:root\{([^}]*)\}/.exec(c)[1]), gece = { ...gun, ...oku(/:root\.gece\{([^}]*)\}/.exec(c)[1]) };
const lum = h => { const a = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; };
const oran = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); }; let kotu = 0;
for (const [ad, t] of [['gunduz', gun], ['gece', gece]]) { const L = ['yazi', 'soluk', 'kw', 'say', 'hata', 's0', 's1', 's2', 's3'].map(k => [k, oran(t[k], t.zemin)]); L.push(['yazi/pu', oran(t.yazi, t.pu)], ['oynat', oran('#262931', t.vurgu)], ['sec', oran(t.zemin, t.say)]); console.log(ad, L.map(([k, v]) => k + ' ' + v.toFixed(1)).join(', ')); L.forEach(([k, v]) => { if (v < 4.5) { kotu++; console.error('DUSUK', ad, k, v.toFixed(2)); } }); }
if (kotu) process.exitCode = 1; else console.log('kontrast temiz');
