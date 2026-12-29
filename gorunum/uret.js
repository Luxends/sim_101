const fs=require('fs');
const G={kum:'#d6d0c1',acik:'#ebe6da',oluk:'#b9b19f',tas:'#43474a',erik:'#a83253',murekkep:'#2b2f2c',yosun:'#2d3a2f',yosun2:'#3a4a3b',yazi:'#eceadb',soluk:'#b7c2ab'};
const N={kum:'#2a2f33',acik:'#3d444a',oluk:'#1d2124',tas:'#c9cdc8',erik:'#f0a3b7',murekkep:'#e8e9e2',yosun:'#1a231d',yosun2:'#28352b',yazi:'#e6e6d8',soluk:'#a5b39b'};
const f=n=>n.toFixed(1), P=(a,z)=>'M'+a.map(p=>f(p[0])+' '+f(p[1])).join('L')+(z?'Z':'');
const btn='border:0;padding:0;margin:0;font:inherit;cursor:pointer;';
const groove=(d,c,fill='none')=>`<path d="${d}" fill="${fill}" stroke="${c.oluk}" stroke-width="2.6"/><path d="${d}" fill="none" stroke="${c.acik}" stroke-width="1.5" transform="translate(0 1.9)"/>`;
const rake=(y0,y1,c,s=11)=>{let d='';for(let y=y0;y<y1;y+=s)d+=`M-5 ${y}H395`;return groove(d,c)};
let id=0;
const stone=(x,y,r,c,k=.8,rot=-8,sh=1)=>{const g='g'+(++id),dark=c===G;return `<ellipse cx="${f(x+r*.28)}" cy="${f(y+r*.42)}" rx="${f(r*1.05)}" ry="${f(r*k)}" fill="#000" opacity="${sh?(dark?.24:.45):0}"/><defs><radialGradient id="${g}" cx=".36" cy=".26" r=".85"><stop offset="0" stop-color="${dark?'#868b8b':'#f1f2ec'}"/><stop offset=".55" stop-color="${dark?'#4d5254':'#b3b9b5'}"/><stop offset="1" stop-color="${dark?'#2e3234':'#727b7b'}"/></radialGradient></defs><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r*k)}" fill="url(#${g})" transform="rotate(${rot} ${f(x)} ${f(y)})"/>`};
const petal=(x,y,a,s,c)=>`<path d="M0 ${s}C${-s*.95} ${s*.2} ${-s*.7} ${-s} ${-s*.12} ${-s*.95}L0 ${-s*.6}L${s*.12} ${-s*.95}C${s*.7} ${-s} ${s*.95} ${s*.2} 0 ${s}Z" fill="${c.erik}" transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"/>`;
const T=(x,y,t,c,o='')=>`<text x="${x}" y="${y}" fill="${c.murekkep}" font-size="14" font-weight="700" stroke="${c.kum}" stroke-width="5" paint-order="stroke" stroke-linejoin="round" ${o}>${t}</text>`;
const ic={
 menu:'<path d="M4 7h16M4 12h11M4 17h16"/>',pay:'<path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/>',
 pause:'<path d="M9 6v12M15 6v12" stroke-width="3.4"/>',play:'<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
 bas:'<path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4"/>',adim:'<path d="M6 6v12l8-6z" fill="currentColor"/><path d="M18 6v12"/>',arti:'<path d="M12 5v14M5 12h14"/>',eksi:'<path d="M5 12h14"/>'};
const I=(n,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[n]}</svg>`;
const top=(t,c)=>`<div style="position:absolute;left:12px;right:12px;top:12px;display:flex;align-items:center;gap:8px;color:${c.murekkep}">
<button aria-label="Simülasyonlarım" style="${btn}width:44px;height:44px;border-radius:22px;background:${c.kum};color:inherit;display:grid;place-items:center">${I('menu')}</button>
<h1 style="margin:0;flex:1;text-align:center;font-size:18px;font-weight:700"><span style="background:${c.kum};border-radius:18px;padding:7px 16px">${t}</span></h1>
<button aria-label="Paylaş" style="${btn}width:44px;height:44px;border-radius:22px;background:${c.kum};color:inherit;display:grid;place-items:center">${I('pay')}</button></div>`;
const pebbleBtn=(l,i,s,c,main)=>`<button aria-label="${l}" style="${btn}width:${s}px;height:${s-(main?6:4)}px;border-radius:50%;display:grid;place-items:center;color:${main?'#fff':c.yazi};background:${main?(c===G?G.erik:'#a83253'):c.yosun2};box-shadow:0 4px 0 rgba(0,0,0,.22)">${I(i,main?28:22)}</button>`;
const dock=(c,y,play)=>`<div style="position:absolute;left:0;right:0;top:${y}px;display:flex;justify-content:center;align-items:center;gap:14px">
${pebbleBtn('Başa al','bas',50,c)}${pebbleBtn(play?'Başlat':'Duraklat',play?'play':'pause',72,c,1)}${pebbleBtn('Tek adım ilerlet','adim',50,c)}</div>
<div style="position:absolute;right:16px;top:${y+16}px"><button aria-label="Hız" style="${btn}background:none;min-width:44px;height:44px;color:${c.yazi};font-size:16px;font-weight:700">1×</button></div>`;
const tabs=(on,c)=>`<div style="display:flex;gap:4px;padding:0 16px">${['Kod','Ayarlar','Çıktı'].map(t=>`<button style="${btn}height:44px;padding:0 16px;border-radius:22px;font-size:16px;font-weight:700;${t===on?`background:${c.yazi};color:${c.yosun}`:`background:none;color:${c.soluk}`}">${t}</button>`).join('')}<button aria-label="Nesne ekle" style="${btn}margin-left:auto;width:44px;height:44px;border-radius:22px;background:${c.yosun2};color:${c.yazi};display:grid;place-items:center">${I('arti')}</button></div>`;
// yosun yatağı: organik üst kenar
const bed=(y,c)=>`<svg width="390" height="${844-y+30}" viewBox="0 0 390 ${844-y+30}" style="position:absolute;left:0;top:${y-30}px" aria-hidden="true"><path d="M0 34C60 8 104 40 160 28S262 2 316 20S372 34 390 24V900H0Z" fill="#000" opacity=".18"/><path d="M0 42C60 16 104 48 160 36S262 10 316 28S372 42 390 32V900H0Z" fill="${c.yosun}"/></svg>`;
const K={k:'#b3d096',n:'#f5b3c3',y:'#aab69f',f:'#e8d397'};
const hl=s=>s.replace(/(#.*$)|("[^"]*")|(\bher adım\b|\bif\b|\band\b)|((?:çiz|kutu|küre|max|basıldı|daire)(?=\())|(\b\d+(?:\.\d+)?\b)/g,(m,a,b,k,fn,n)=>{if(/^[a-z]\d$/.test(m))return m;const c=a?K.y:b?K.f:k?K.k:fn?K.f:K.n;return `<span style="color:${c}">${m}</span>`});
const code=(ls,c,lh=23)=>`<div style="font:500 14.5px/${lh}px 'JetBrains Mono',monospace;color:${c.yazi};padding:12px 0 0">${ls.map((l,i)=>`<div style="display:flex;${l.on?`background:${c.yosun2}`:''}"><span style="width:44px;padding-right:12px;text-align:right;color:${c.soluk};flex:none">${i+1}</span><span style="white-space:pre">${l.on?l.s:hl(l)||' '}</span></div>`).join('')}</div>`;
const slider=(ad,v,p,c)=>`<div style="display:grid;grid-template-columns:52px 1fr 62px;align-items:center;gap:10px;height:48px;font-size:17px;font-weight:700;color:${c.yazi}"><span>${ad}</span><div style="position:relative;height:44px"><svg width="100%" height="44" viewBox="0 0 220 44" preserveAspectRatio="none" aria-hidden="true"><path d="M0 17H220M0 22H220M0 27H220" stroke="${c.yosun2}" stroke-width="2.5"/><path d="M0 17H${220*p}M0 22H${220*p}M0 27H${220*p}" stroke="${c.soluk}" stroke-width="2.5"/></svg><span style="position:absolute;left:calc(${p*100}% - 17px);top:9px;width:34px;height:26px;border-radius:50%;background:#dfe0d6;box-shadow:0 4px 0 rgba(0,0,0,.3)"></span></div><span style="text-align:right;font-family:'JetBrains Mono',monospace;font-size:16px">${v}</span></div>`;
const svg=(h,b,l)=>`<svg width="390" height="${h}" viewBox="0 0 390 ${h}" style="position:absolute;left:0;top:0" role="img" aria-label="${l}" font-family="Quicksand,sans-serif">${b}</svg>`;
const kesik=(d,c)=>`<path d="${d}" stroke="${c.murekkep}" stroke-width="1.6" opacity=".55" fill="none"/>`;

/* 1 — iki Euler */
function euler(){const c=G,cx=195,cy=246,S=52,w=5,dt=.05;
 let x=1.3,v=2.8,o=[];for(let i=0;i<500;i++){v-=w*w*x*dt;x+=v*dt;o.push([x,v/w])}
 o.sort((a,b)=>Math.atan2(a[1],a[0])-Math.atan2(b[1],b[0]));
 o=o.filter((_,i)=>i%5==0);const el=k=>P(o.map(p=>[cx+p[0]*S*k,cy-p[1]*S*k]),1);let b=`<rect width="390" height="500" fill="${c.kum}"/>`+rake(6,500,c);
 for(let k=2.42;k>.1;k-=.148)b+=groove(el(k),c,c.kum);
 b+=kesik(`M20 ${cy}H370M${cx} 78V414`,c);
 b+=`<path d="${el(1)}" fill="none" stroke="${c.tas}" stroke-width="5"/>`;
 x=1.3;v=2.8;let pts=[];for(let i=0;i<33;i++){pts.push([cx+x*S,cy-v/w*S]);const a=-w*w*x;x+=v*dt;v+=a*dt}
 b+=pts.map((p,i)=>{const q=pts[i+1]||p,r=pts[i-1]||p;return petal(...p,Math.atan2(q[1]-r[1],q[0]-r[0])*57.3+90,6+i*.09,c)}).join('');
 const e=o[Math.floor(o.length*.4)];b+=stone(cx+e[0]*S,cy-e[1]*S,17,c);
 b+=T(24,cy-9,'x',c)+T(cx+9,90,'v',c)+T(cx,cy-26,'semi-implicit',c,'text-anchor="middle"')+T(18,400,'explicit',c,`style="fill:${c.erik}"`);
 return svg(500,b,'Semi-implicit Euler kapalı elips, explicit Euler dışa açılan taç yaprakları')+top('İki Euler',c)+bed(462,c)+dock(c,436)+`<div style="position:absolute;left:0;right:0;top:522px">${tabs('Kod',c)}${code(['w = 5 ~ 1..50','dt = 0.05 ~ 0.001..0.1','','her adım:','    v1 += -w**2 * x1 * dt','    x1 += v1 * dt','    çiz(x1, v1, "semi-implicit")','','    a = -w**2 * x2','    x2 += v2 * dt','    v2 += a * dt'],c)}</div>`}

/* 2 — zıplama + sayı kaydırma */
function oyun(){const c=G,gy=318,S=66,g=30,v0=12;let b=`<rect width="390" height="430" fill="${c.kum}"/>`;
 const arc=(k)=>{const a=[];for(let i=0;i<=40;i++){const t=.8*i/40;a.push([58+t*330,gy-(v0*t-g*t*t/2)*S*k])}return a};
 b+=rake(6,gy,c);
 for(let j=0;j<5;j++){const d=P(arc(1).map(p=>[p[0],p[1]-22+j*11]));b+=groove(d,c)}
 b+=`<path d="M0 ${gy+18}C70 ${gy+6} 130 ${gy+22} 210 ${gy+14}S340 ${gy+8} 390 ${gy+18}V430H0Z" fill="#6d7f56"/><path d="M0 ${gy+40}C90 ${gy+26} 170 ${gy+46} 250 ${gy+36}S350 ${gy+30} 390 ${gy+38}V430H0Z" fill="#55683f"/>`;
 for(let i=0;i<=12;i++){if(i===5)continue;const t=.8*i/12;b+=petal(58+t*330,gy-(v0*t-g*t*t/2)*S,Math.atan2(-(v0-g*t)*S,330)*57.3+90,8,c)}
 b+=`<path d="M166 ${gy+20}L172 ${gy-54}Q190 ${gy-66} 208 ${gy-52}L216 ${gy+20}Z" fill="#6b6f6c"/><path d="M194 ${gy+20}L198 ${gy-60}Q204 ${gy-58} 208 ${gy-52}L216 ${gy+20}Z" fill="#4c504f"/>`;
 const t=.8*5/12;b+=stone(58+t*330,gy-(v0*t-g*t*t/2)*S,24,c,.82,-12,0);
 b+=kesik(`M330 ${gy}V${gy-2.4*S}M323 ${gy}h14M323 ${gy-2.4*S}h14`,c)+T(342,gy-1.2*S+5,'2.4',c);
 return svg(430,b,'Taşın engelin üstünden zıplaması')+top('Zıplama',c)+bed(392,c)+dock(c,366,1)+`<div style="position:absolute;left:0;right:0;top:450px">${tabs('Kod',c)}${code(['g = 30 ~ 5..80','y = vy = 0','oyuncu = daire(0, 0)','','her adım:','    if basıldı("zıpla") and y == 0:',{on:1,s:`        vy = <span style="background:${N.erik};color:#2b2f2c;border-radius:6px;padding:2px 5px;font-weight:700">12</span>`},'    vy -= g * dt'],c)}</div>
 <div style="position:absolute;left:0;right:0;bottom:0;background:${c.kum};color:${c.murekkep}">
 <div style="display:flex;align-items:center;gap:8px;padding:8px 12px 4px"><button aria-label="Azalt" style="${btn}width:44px;height:44px;border-radius:50%;background:${c.acik};color:inherit;display:grid;place-items:center">${I('eksi')}</button>
 <svg style="flex:1" height="54" viewBox="0 0 262 54" role="img" aria-label="Sayı cetveli, değer 12" font-family="Quicksand,sans-serif">${Array.from({length:21},(_,i)=>{const X=131+(i-10)*13,m=i%5===0;return `<path d="M${X} ${m?8:14}V28" stroke="${c.murekkep}" stroke-width="2" opacity="${m?.9:.45}"/>`+(m&&i!==10&&i>0&&i<20?`<text x="${X}" y="47" font-size="14" font-weight="700" text-anchor="middle" fill="${c.murekkep}">${2+i}</text>`:'')}).join('')}<path d="M131 3V31" stroke="${c.erik}" stroke-width="5" stroke-linecap="round"/><text x="131" y="50" font-size="18" font-weight="700" text-anchor="middle" fill="${c.erik}">12</text></svg>
 <button aria-label="Artır" style="${btn}width:44px;height:44px;border-radius:50%;background:${c.acik};color:inherit;display:grid;place-items:center">${I('arti')}</button></div>
 <div style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;padding:4px 12px 14px">${['( )','=','+','−','*','**',':','~'].map(k=>`<button style="${btn}height:44px;border-radius:14px;background:${c.acik};color:inherit;font:700 16px 'JetBrains Mono',monospace">${k}</button>`).join('')}</div></div>`}

/* 3 — gece, 3B yörünge */
function gece(){const c=N,cx=205,cy=250;let b=`<rect width="390" height="520" fill="${c.kum}"/>`;
 let ln='';for(let i=0;i<34;i++){const y=96+i*i*.42+i*3;ln+=`M-5 ${f(y)}H395`}b+=`<g opacity=".8">${groove(ln,c)}</g>`;
 for(let r=196;r>30;r-=11)b+=`<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${f(r*.46)}" fill="${c.kum}" stroke="${c.oluk}" stroke-width="2.6"/><ellipse cx="${cx}" cy="${cy+1.9}" rx="${r}" ry="${f(r*.46)}" fill="none" stroke="${c.acik}" stroke-width="1.5"/>`;
 // gerçek yörünge (semi-implicit), GM=1
 let x=1,y=0,vx=0,vy=1.18,dt=.004,o=[],E=[];for(let i=0;i<3360;i++){const r=Math.hypot(x,y),a=-1/r**3;vx+=a*x*dt;vy+=a*y*dt;x+=vx*dt;y+=vy*dt;if(i%20==0){o.push([x,y]);E.push((vx*vx+vy*vy)/2-1/Math.hypot(x,y))}}
 const q=o.map(p=>[cx+14+p[0]*72,cy-p[1]*72*.46]);
 b+=`<path d="${P(q)}" fill="none" stroke="${c.erik}" stroke-width="3.5" stroke-linejoin="round"/>`;
 b+=stone(cx+14,cy-14,31,c,.86);const p=q[134%q.length];b+=stone(p[0],p[1]-8,14,c,.86);
 b+=T(cx-58,cy-22,'Güneş',c)+T(f(p[0]),f(p[1]+30),'Dünya',c,'text-anchor="middle"');
 return svg(520,b,'Üç boyutlu yörünge, gece görünümü')+top('Yörünge',c)+bed(452,c)+dock(c,426)+`<div style="position:absolute;left:0;right:0;top:512px">${tabs('Ayarlar',c)}<div style="padding:12px 20px 0">${slider('M','1.00',.45,c)}${slider('v₀','1.18',.62,c)}${slider('dt','0.004',.18,c)}</div>
 <div style="margin:12px 16px 0;padding:12px 16px;border-radius:22px;background:${c.yosun2};color:${c.yazi}"><div style="display:flex;justify-content:space-between;font-size:15px;font-weight:700"><span>Enerji</span><span style="font-family:'JetBrains Mono',monospace">${(1.18**2/2-1).toFixed(3)}</span></div><svg width="100%" height="40" viewBox="0 0 320 40" preserveAspectRatio="none" role="img" aria-label="Enerji zamanla neredeyse sabit"><path d="M0 11H320M0 20H320M0 29H320" stroke="${c.yosun}" stroke-width="2.5"/><path d="${P(E.map((e,i)=>[i*320/(E.length-1),20-(e-E[0])*3000]))}" fill="none" stroke="${c.erik}" stroke-width="3"/></svg></div></div>`}

const A=[['Main','İki Euler',euler()],['Ziplama','Zıplama',oyun()],['Yorunge','Yörünge, gece',gece()]];
const font='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&amp;family=Quicksand:wght@500;700&amp;display=swap">';
const root=h=>`<div style="position:relative;width:390px;height:844px;overflow:hidden;background:${G.kum};font-family:Quicksand,sans-serif">${h}</div>`;
const boards={};
A.forEach(([n,t,h],i)=>{boards[n+'.dc.html']={x:i*470,y:0,w:390,h:844,title:t};
fs.writeFileSync(`project/${n}.dc.html`,`<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<title>${t}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
${font}
<style>body{margin:0}</style>
</helmet>
${root(h)}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>`)});
fs.writeFileSync('project/canvas.json',JSON.stringify({v:3,createdOnFiles:{v:1,at:new Date().toISOString()},title:'sim_101 görünüm',launch:{view:'canvas'},pages:[],boards,order:Object.keys(boards),notes:{},designSystems:[]}));
fs.writeFileSync('onizleme.html',`<!doctype html><html lang="tr"><meta charset="utf-8"><title>sim_101 görünüm</title>${font}<body style="margin:0;display:flex;gap:30px;padding:20px;background:#8d9384">${A.map(a=>root(a[2]).replace('position:relative;','position:relative;flex:none;border-radius:28px;')).join('')}</body></html>`);
