/* Olcu sistemi denetimi: yuvarlama, bosluk, yazi boyutu */
const c = require('fs').readFileSync(require('path').join(__dirname, '../stil.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), kotu = [];
const bak = (re, izin, ad) => { for (const m of c.matchAll(re)) for (const v of m[1].replace(/(env|calc|max|min)\(.*\)/g, '').match(/-?[\d.]+(px|%)?/g) || []) if (parseFloat(v) && !izin.includes(v)) kotu.push(`${ad}: ${m[0]}`); };
bak(/border-radius:([^;}]+)/g, ['8px', '16px', '50%'], 'yuvarlama'); bak(/(?:[{;])(?:gap|padding(?:-\w+)?|margin(?:-\w+)?):([^;}]+)/g, ['4px', '8px', '12px', '16px', '24px', '-7px'/* kaydirici topuzunu ortalar */, '50vh', '50', '72px'/* satir resimlerinin oluğu */], 'boşluk');
for (const m of c.matchAll(/font(?:-size)?:(?:\d{3} )?([\d.]+px)/g)) if (!['13px', '16px', '20px'].includes(m[1])) kotu.push('yazı: ' + m[0]);
if (kotu.length) { console.error(kotu.join('\n')); process.exitCode = 1; } else console.log('ölçü denetimi temiz');
