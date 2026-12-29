const fs=require('fs');
/* ---- OLCU SISTEMI: baska deger yok ---- */
const B=[0,4,8,12,16,24,40/*satır no oluğu*/], R={k:8,b:16,o:'50%'}, F={s:13,m:15,l:18}, W=[500,700], C1=1, C2=2, H=44;
const UI="Figtree,sans-serif", MONO="'JetBrains Mono',monospace";
const gun={zemin:'#e3dfd3',izgara:'#cdc8b9',eksen:'#8b8776',yazi:'#262e28',soluk:'#5d6157',A:'#1d6470',B:'#a83355',cisim:'#4a5150'};
const gec={zemin:'#23292b',izgara:'#363e40',eksen:'#6f7a78',yazi:'#e8e7da',soluk:'#a9b2aa',A:'#7fc4cc',B:'#ef9db2',cisim:'#c3c9c3'};
const pg={zemin:'#26312a',ust:'#35423a',yazi:'#e8e7da',soluk:'#a9b5a4',A:'#8fced5',B:'#f2a7ba',kw:'#b4cf9c',num:'#e6cf8f',hata:'#ffab91'};
const pn={...pg,zemin:'#171e1a',ust:'#27312b'};
const f=n=>+n.toFixed(1), L=a=>'M'+a.map(p=>f(p[0])+' '+f(p[1])).join('L');
const btn='border:0;padding:0;margin:0;background:none;border-radius:8px;font:inherit;color:inherit;cursor:pointer;display:grid;place-items:center;';
const ic={menu:'<path d="M3 6h14M3 10h14M3 14h14"/>',pay:'<path d="M10 12V3M6.5 6.5 10 3l3.5 3.5M4 11v6h12v-6"/>',pause:'<path d="M7 4v12M13 4v12"/>',play:'<path d="M6 4v12l10-6z" fill="currentColor"/>',bas:'<path d="M4 10a6 6 0 1 0 2-4.5M4 3v4h4"/>',adim:'<path d="M5 4v12l8-6zM16 4v12"/>',arti:'<path d="M10 4v12M4 10h12"/>',eksi:'<path d="M4 10h12"/>',sil:'<path d="M7 4h10v12H7l-5-6zM10 8l4 4M14 8l-4 4"/>',shift:'<path d="M10 3 3 10h4v6h6v-6h4z"/>',enter:'<path d="M16 4v7H4M8 7l-4 4 4 4"/>'};
const I=n=>`<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="${C2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[n]}</svg>`;
const ib=(l,i,bg='none')=>`<button aria-label="${l}" style="${btn}width:${H}px;height:${H}px;border-radius:${R.k}px;background:${bg}">${I(i)}</button>`;
const baslik=(t,c)=>`<header style="height:52px;padding:4px 8px;display:flex;align-items:center;gap:8px;color:${c.yazi}">${ib('Simülasyonlarım','menu')}<h1 style="margin:0;flex:1;font-size:${F.l}px;font-weight:700">${t}</h1>${ib('Paylaş','pay')}</header>`;
const kay=(ad,v,p,c)=>`<div style="flex:1;color:${c.yazi}"><div style="display:flex;justify-content:space-between;font:700 ${F.m}px/20px ${MONO}"><span>${ad}</span><span>${v}</span></div><div style="position:relative;height:24px"><div style="position:absolute;left:0;right:0;top:11px;height:2px;background:${c.eksen}"></div><div style="position:absolute;left:0;width:${p}%;top:11px;height:2px;background:${c.yazi}"></div><div style="position:absolute;left:calc(${p}% - 10px);top:2px;width:20px;height:20px;border-radius:${R.o};background:${c.yazi}"></div></div></div>`;
const kaylar=(a,c)=>`<div style="height:60px;padding:8px 16px;display:flex;gap:24px">${a.map(k=>kay(...k,c)).join('')}</div>`;
const kontrol=(p,oynat,t)=>`<div style="height:16px;display:grid;place-items:center"><div style="width:44px;height:4px;border-radius:${R.k}px;background:${p.soluk}"></div></div><div style="display:flex;align-items:center;gap:8px;padding:0 16px">${ib('Başa al','bas',p.ust)}<button aria-label="${oynat?'Başlat':'Duraklat'}" style="${btn}width:88px;height:${H}px;border-radius:${R.k}px;background:${p.yazi};color:${p.zemin}">${I(oynat?'play':'pause')}</button>${ib('Tek adım ilerlet','adim',p.ust)}<button aria-label="Hız" style="${btn}width:${H}px;height:${H}px;border-radius:${R.k}px;font:700 ${F.m}px ${MONO}">1×</button><span style="margin-left:auto;font:500 ${F.m}px ${MONO};color:${p.soluk}">t ${t}</span></div>`;
const sekme=(p)=>`<div style="display:flex;align-items:center;gap:8px;padding:4px 16px 0"><button style="${btn}height:${H}px;font-size:${F.m}px;font-weight:700;padding:0 8px 0 0">Kod</button><button style="${btn}height:${H}px;font-size:${F.m}px;font-weight:500;color:${p.soluk};padding:0 8px">Çıktı</button><span style="margin-left:auto"></span>${ib('Nesne ekle','arti')}</div>`;
const hl=(s,p)=>s.replace(/(#.*$)|("[^"]*")|(her adım|\bif\b|\band\b)|([a-zçğıöşü_A-Z]\w*)|(\d+(?:\.\d+)?)/g,(m,y,str,k,ad,n)=>{const c=y?(/semi/.test(m)?p.A:/explicit/.test(m)?p.B:p.soluk):str?(/semi/.test(m)?p.A:/explicit/.test(m)?p.B:p.yazi):k?p.kw:n?p.num:0;return c?`<span style="color:${c}">${m}</span>`:m});
const kod=(ls,p)=>`<div style="font:500 ${F.m}px/24px ${MONO};color:${p.yazi}">${ls.map(l=>l.kart?l.kart:`<div style="display:flex;${l.on?`background:${p.ust}`:''}"><span style="width:40px;padding-right:12px;text-align:right;flex:none;color:${p.soluk}">${l.n}</span><span style="white-space:pre">${l.h||hl(l.s,p)||' '}</span></div>`).join('')}</div>`;
const num=(a,b=1)=>a.map((s,i)=>({n:i+b,s}));
const ekran=(c,h)=>`<div style="position:relative;width:390px;height:844px;overflow:hidden;background:${c.zemin};font:500 ${F.m}px/20px ${UI}">${h}</div>`;
const panel=(p,y,h)=>`<section style="position:absolute;left:0;right:0;top:${y}px;bottom:0;background:${p.zemin};color:${p.yazi};border-radius:${R.b}px ${R.b}px 0 0;overflow:hidden">${h}</section>`;
const tx=(x,y,t,c,o='')=>`<text x="${f(x)}" y="${f(y)}" fill="${c}" ${o}>${t}</text>`;
const mid='text-anchor="middle"', end='text-anchor="end"';
const sahne=(h,b,l)=>`<svg width="390" height="${h}" viewBox="0 0 390 ${h}" style="display:block" role="img" aria-label="${l}" font-family="${MONO.replace(/'/g,'')}" font-size="${F.s}" font-weight="500">${b}</svg>`;
const cisim=(x,y,r,c)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c.cisim}"/>`;

/* 1: iki Euler */
function euler(){const c=gun,p=pg,w=5,dt=.05,n=33,h=328;
 const X=x=>48+(x+4)*40.75, Y=v=>8+(20-v)*7.2;
 let b='';for(let i=-4;i<=4;i+=2)b+=`<path d="M${X(i)} ${Y(20)}V${Y(-20)}" stroke="${i?c.izgara:c.eksen}" stroke-width="${C1}"/>`+tx(X(i),h-12,i,c.soluk,mid);
 for(let v=-20;v<=20;v+=10)b+=`<path d="M${X(-4)} ${Y(v)}H${X(4)}" stroke="${v?c.izgara:c.eksen}" stroke-width="${C1}"/>`+tx(40,Y(v)+4,v,c.soluk,end);
 const s=[],e=[];let x=1.3,v=2.8;for(let i=0;i<=n;i++){s.push([x,v]);v-=w*w*x*dt;x+=v*dt}
 x=1.3;v=2.8;for(let i=0;i<=n;i++){e.push([x,v]);const a=-w*w*x;x+=v*dt;v+=a*dt}
 const k=24;b+=[[s,c.A],[e,c.B]].map(([q,r])=>`<path d="${L(q.map(p=>[X(p[0]),Y(p[1])]))}" fill="none" stroke="${r}" stroke-width="${C2}" stroke-linejoin="round"/>`+q.map(p=>`<circle cx="${f(X(p[0]))}" cy="${f(Y(p[1]))}" r="3" fill="${r}"/>`).join('')+`<circle cx="${f(X(q[k][0]))}" cy="${f(Y(q[k][1]))}" r="7" fill="${c.zemin}" stroke="${r}" stroke-width="${C2}"/>`).join('');
 b+=tx(X(4)-4,Y(0)-8,'x',c.yazi,end)+tx(X(0)+8,Y(20)+12,'v',c.yazi);
 const g=q=>q[k].map(z=>z.toFixed(2).replace('-','−').padStart(5,' '));const [sx,sv]=g(s),[ex,ev]=g(e);
 b+=tx(X(-4)+8,Y(16),'semi-implicit',c.A)+tx(X(2.4),Y(16),'explicit',c.B);
 const kart=`<div style="position:absolute;left:56px;top:284px;padding:8px 12px;border-radius:${R.k}px;background:${p.zemin};color:${p.yazi};font:500 ${F.s}px/20px ${MONO};white-space:pre"><div style="color:${p.A}">x ${sx} v ${sv}</div><div style="color:${p.B}">x ${ex} v ${ev}</div></div>`;
 return ekran(c,baslik('İki Euler',c)+sahne(h,b,'Faz grafiği: semi-implicit kapalı elips, explicit dışa açılan spiral')+kaylar([['w','5',8.2],['dt','0.05',49.5]],c)+kart+panel(p,448,kontrol(p,0,(k*dt).toFixed(2))+sekme(p)+kod(num(['w = 5 ~ 1..50','dt = 0.05 ~ 0.001..0.1','x1 = x2 = 1.3','v1 = v2 = 2.8','','her adım:','    # semi-implicit','    v1 += -w**2 * x1 * dt','    x1 += v1 * dt','    çiz(x1, v1, "semi-implicit")','    # explicit','    a = -w**2 * x2']),p)))}

/* 2: yazma modu */
function yaz(){const c=gun,p=pg,h=164,g=30,v0=12,S=40,gy=136;
 const pos=t=>[96+t*248,gy-(v0*t-g*t*t/2)*S];let b='';
 for(let i=0;i<=3;i++)b+=`<path d="M48 ${gy-i*S}H374" stroke="${i?c.izgara:c.eksen}" stroke-width="${C1}"/>`+tx(40,gy-i*S+4,i,c.soluk,end);
 const pt=Array.from({length:13},(_,i)=>pos(i/15));
 b+=`<path d="${L(Array.from({length:41},(_,i)=>pos(.8*i/40)))}" fill="none" stroke="${c.A}" stroke-width="${C2}"/>`+pt.map(q=>`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="${c.A}"/>`).join('')+cisim(...pt[5],12,c)+tx(pos(.4)[0]+40,pos(.4)[1]+8,'tepe 2.4',c.yazi);
 const ls=num(['g = 30 ~ 5..80','y = vy = 0','oyuncu = daire(0, 0)','her adım:','    if basıldı("zıpla") and y == 0:','','    vy -= g * dt','    y = max(0, y + vy * dt)']);
 ls[5]={n:6,on:1,h:`        vy = <span style="background:${p.num};color:${p.zemin};border-radius:${R.k}px;padding:0 4px;font-weight:700">12</span>`};
 let r='';for(let i=0;i<=20;i++){const x=133+(i-10)*12,m=i%5===2;r+=`<path d="M${x} 8V${m?20:14}" stroke="${i===10?p.num:p.soluk}" stroke-width="${C2}"/>`+(m&&Math.abs(i-10)>2?tx(x,36,2+i,p.soluk,mid):'')}
 r+=`<path d="M133 4V24" stroke="${p.num}" stroke-width="${C2}"/>`+tx(133,40,'12',p.num,mid+` font-size="${F.m}" font-weight="700"`);
 const cetvel=`<div style="height:52px;padding:4px 16px;display:flex;gap:4px;background:${p.ust}">${ib('Azalt','eksi')}<svg style="flex:1" height="44" viewBox="0 0 266 44" role="img" aria-label="Sayı cetveli: 12" font-family="JetBrains Mono,monospace" font-size="${F.s}">${r}</svg>${ib('Artır','arti')}</div>`;
 const sem=`<div style="height:52px;padding:4px 8px;display:flex;gap:4px">${['( )','=','+','−','*','/','.',':','~','⇥'].map(k=>`<button style="${btn}flex:1;height:${H}px;border-radius:${R.k}px;background:${p.ust};font:700 ${F.m}px ${MONO}">${k}</button>`).join('')}</div>`;
 const key=(t,fl=1,bg='#fbfaf5')=>`<span style="flex:${fl} 1 0;height:44px;border-radius:${R.k}px;background:${bg};display:grid;place-items:center">${t}</span>`,kb='#c2beb0';
 const sat=a=>`<div style="display:flex;gap:4px">${a}</div>`;
 const klavye=`<div aria-hidden="true" style="position:absolute;left:0;right:0;bottom:0;height:248px;padding:8px;background:#d3cfc2;color:${c.yazi};display:flex;flex-direction:column;gap:8px;font-size:${F.l}px">${sat([...'qwertyuıopğü'].map(k=>key(k)).join(''))+sat([...'asdfghjklşi'].map(k=>key(k)).join(''))+sat(key(I('shift'),1.5,kb)+[...'zxcvbnmöç'].map(k=>key(k)).join('')+key(I('sil'),1.5,kb))+sat(key('123',2,kb)+key('',6)+key(I('enter'),2,kb))}</div>`;
 return ekran(c,baslik('Zıplama',c)+sahne(h,b,'Küçük önizleme: zıplama eğrisi')+panel(p,216,kontrol(p,1,'0.33')+`<div style="height:8px"></div>`+kod(ls,p)+`<div style="position:absolute;left:0;right:0;top:276px">${cetvel+sem}</div>`)+klavye)}

/* 3: 3B, gece, hata */
function hata(){const c=gec,p=pn,h=328,cx=195;
 const pr=(x,y,z=0)=>{const d=4.6+y*.9,k=430/d;return[cx+x*k*.86,196-(y*.52+z*.86-.1)*k*.86]};
 let b='';for(let i=-3;i<=3;i+=.5){const st=`stroke="${i?c.izgara:c.eksen}" stroke-width="${C1}" fill="none"`;b+=`<path d="${L([pr(i,-2),pr(i,2)])}" ${st}/>`;if(Math.abs(i)<=2)b+=`<path d="${L([pr(-3,i),pr(3,i)])}" ${st}/>`}
 let x=1,y=0,vx=0,vy=1.18,dt=.02,o=[];for(let i=0;i<=664;i++){o.push([x,y]);const r=Math.hypot(x,y)**3;vx-=x/r*dt;vy-=y/r*dt;x+=vx*dt;y+=vy*dt}
 const q=o.map(a=>pr(a[0]+.65,a[1]));b+=`<path d="${L(q.filter((_,i)=>i%6==0||i==664))}" fill="none" stroke="${c.A}" stroke-width="${C2}"/>`;
 const gs=pr(.65,0),d=q[430];b+=cisim(gs[0],gs[1],20,c)+`<circle cx="${f(d[0])}" cy="${f(d[1])}" r="10" fill="${c.A}"/>`+tx(gs[0],gs[1]-28,'güneş',c.yazi,mid)+tx(d[0]+20,d[1]-4,'gezegen',c.yazi);
 b+=tx(16,24,'Son çalışan hali',c.soluk,`font-family="${UI}"`);
 const ls=num(['x, y = 1, 0','vx, vy = 0, 1.18','gezegen = küre(x, y, 0)','her adım:','    r = sqrt(x**2 + y**2)','    vx -= GM * x / r**3 * dt'],3);
 ls.push({n:9,on:1,h:`    vy -= ${hl('GM * ',p)}<span style="color:${p.hata};text-decoration:underline 2px;text-underline-offset:4px">yy</span>${hl(' / r**3 * dt',p)}`});
 ls.push({kart:`<div style="margin:0 16px 0 40px;padding:4px 4px 4px 12px;border-radius:0 0 ${R.k}px ${R.k}px;background:${p.ust};display:flex;align-items:center;gap:8px;font:500 ${F.m}px/20px ${UI}"><span style="flex:1"><b style="color:${p.hata}">yy</b> tanımlı değil</span><button style="${btn}height:${H}px;padding:0 12px;border-radius:${R.k}px;background:${p.hata};color:${p.zemin};font-weight:700">y yap</button></div>`});
 ls.push(...num(['    x += vx * dt','    y += vy * dt'],10));
 return ekran(c,baslik('Yörünge',c)+sahne(h,b,'Üç boyutlu yörünge')+kaylar([['GM','1',33.3],['dt','0.02',38.8]],c)+panel(p,448,kontrol(p,1,'0.00')+sekme(p)+kod(ls,p)))}

const A=[['Main','İki Euler',euler()],['Ziplama','Yazma modu',yaz()],['Yorunge','3B, gece, hata',hata()]];
/* ---- DENETIM ---- */
let kotu=[];for(const[n,,h]of A){
 for(const m of h.matchAll(/border-radius:([^;"]+)/g))for(const v of m[1].split(' '))if(!['0','8px','16px','50%'].includes(v))kotu.push(n+' yuvarlama '+v);
 for(const m of h.matchAll(/(?:gap|padding|margin)(?:-[a-z]+)?:([^;"]+)/g))for(const v of m[1].split(' '))if(v!=='auto'&&!B.includes(parseFloat(v)))kotu.push(n+' boşluk '+m[0]);
 for(const m of h.matchAll(/font(?:-size)?[:=]"?(?:[57]00 )?(\d+)(?:px|")/g))if(!Object.values(F).includes(+m[1]))kotu.push(n+' yazı '+m[0]);
 for(const m of h.matchAll(/stroke-width="([^"]+)"/g))if(![C1,C2].includes(+m[1]))kotu.push(n+' çizgi '+m[1]);}
console.log(kotu.length?kotu:'denetim temiz');
const lum=h=>{const a=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]},ko=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return(x+.05)/(y+.05)};
for(const[n,c,ks]of[['gün',gun,['yazi','soluk','A','B']],['gece',gec,['yazi','soluk','A','B']],['panel',pg,['yazi','soluk','A','B','kw','num','hata']],['panel gece',pn,['yazi','soluk','hata']]])console.log(n,ks.map(k=>k+' '+ko(c[k],c.zemin).toFixed(1)).join(', '));
const font='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap">';
const css='<style>body{margin:0}*{box-sizing:border-box;min-width:0}</style>';
const boards={};A.forEach(([n,t,h],i)=>{boards[n+'.dc.html']={x:i*470,y:0,w:390,h:844,title:t};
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
${css}
</helmet>
${h}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>`)});
fs.writeFileSync('onizleme.html',`<!doctype html><html lang="tr"><meta charset="utf-8"><title>sim_101</title>${font}${css}<body style="display:flex;gap:24px;padding:16px;background:#9a9a90">${A.map(a=>a[2].replace('position:relative;','position:relative;flex:none;')).join('')}</body></html>`);
