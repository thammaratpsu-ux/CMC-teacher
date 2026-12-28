{
const EP='https://script.google.com/macros/s/AKfycbwEij14DKA8QCIsk-Kr1NAIMFMpzcUqn2VVCgGdDStZzfrFzt_s9SDot1wdYWBfh--FkQ/exec',P='cmc-teach-v1:',REL={};
const store={get(k){try{return localStorage.getItem(P+k)}catch(e){return null}},set(k,v){try{v===null||v===''?localStorage.removeItem(P+k):localStorage.setItem(P+k,v)}catch(e){}},
 all(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(P))o[k.slice(P.length)]=localStorage.getItem(k)}}catch(e){}return o}};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T='ทูน่ากระป๋อง',S='กุ้งแช่แข็ง',DAY='กลางวัน',NIGHT='กลางคืน';
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const sd=a=>{const m=mean(a);return Math.sqrt(a.reduce((x,y)=>x+(y-m)*(y-m),0)/(a.length-1))};
const med=a=>{const b=[...a].sort((x,y)=>x-y),n=b.length;return n%2?b[(n-1)/2]:(b[n/2-1]+b[n/2])/2};
const corr=(x,y)=>{const a=mean(x),b=mean(y);let p=0,q=0,r=0;x.forEach((v,i)=>{p+=(v-a)*(y[i]-b);q+=(v-a)**2;r+=(y[i]-b)**2});return p/Math.sqrt(q*r)};
const f=(v,d=1)=>Number.isFinite(v)?v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):'–';
const thd=s=>{const[y,m,d]=s.split('-');return `${+d}/${+m}/${+y+543}`};
const D=window.TRAIN_DATA;                       // raw, clean, nov
const TB=Object.keys(D.head);
const all=k=>D.clean[k].concat(D.nov[k]);
const COST=Object.fromEntries(D.cost.map(r=>[r[0],r[3]]));
/* รวมรายกะ: 1 แถวต่อล็อต */
function shifts(src){
 const key=r=>r[0]+r[1]+r[2],hr={},ch={},nc={};
 src.hr.forEach(r=>hr[key(r)]=r);src.plan.forEach(r=>{const k=key(r);ch[k]=(ch[k]||0)+1});src.ncp.forEach(r=>nc[r[3]]=(nc[r[3]]||0)+r[5]);
 return src.prod.map(r=>{const h=hr[key(r)];return{d:r[0],sh:r[1],ln:r[2],lot:r[3],inp:r[7],out:r[8],dt:r[9],plan:r[10]==='ครบ'?1:0,ncp:nc[r[3]]||0,neu:h[4]*100,ot:h[5],ch:ch[key(r)]||0,y:r[8]/r[7]*100,n:(nc[r[3]]||0)/r[8]*100}});
}
const S1=shifts(D.clean),S2=shifts(D.nov);
/* กติกาตรวจตาราง 2 */
function badRow(r,i,rows){
 if(!/^\d{4}-\d\d-\d\d$/.test(r[0]))return'วันที่ไม่ใช่ชนิดวันที่';
 if(typeof r[7]!=='number')return'หน่วยปนกับตัวเลข';
 if(r[8]===null)return'ค่าว่าง';
 if(![T,S].includes(r[2]))return'ชื่อไลน์ไม่ตรงรายการ';
 if(r[8]>r[7])return'ผลผลิตสูงกว่าวัตถุดิบ';
 if(rows.findIndex(x=>x[3]===r[3])!==i)return'แถวซ้ำ';
 return'';
}
/* ---------- กราฟ SVG ---------- */
const ro=new ResizeObserver(es=>es.forEach(e=>{const w=Math.round(e.contentRect.width);if(e.target._w!==w&&e.target._draw&&w>0){e.target._w=w;e.target.innerHTML=e.target._draw(w)}}));
function plot(el,draw){el._draw=draw;el._w=Math.round(el.clientWidth)||680;el.innerHTML=draw(el._w);ro.observe(el)}
function ticks(a,b,n=5){const s0=(b-a)/n||1,p=10**Math.floor(Math.log10(s0)),m=s0/p,s=(m<1.5?1:m<3?2:m<7?5:10)*p,o=[];for(let v=Math.ceil(a/s-1e-9)*s;v<=b+s*1e-6;v+=s)o.push(+v.toFixed(8));return o}
const tk=v=>v.toLocaleString('en-US',{maximumFractionDigits:3});
function frame(w,h,y0,y1,o={}){const l=o.l||52,r=o.r||24,t=o.t||14,b=o.b||42,Y=v=>t+(h-t-b)*(1-(v-y0)/(y1-y0));
 return{l,r,t,b,Y,pw:w-l-r,open:`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(o.label||'กราฟ')}">`+ticks(y0,y1).map(v=>`<line x1="${l}" x2="${w-r}" y1="${Y(v)}" y2="${Y(v)}" class="g"/><text x="${l-7}" y="${Y(v)+4}" text-anchor="end">${tk(v)}</text>`).join('')+(o.yt?`<text x="${l}" y="${t-3}" class="ax">${esc(o.yt)}</text>`:'')}}
function lines(series,labels,o={}){return w=>{const h=o.h||270,v=series.flatMap(s=>s.v).filter(Number.isFinite);let a=o.min??Math.min(...v),b=o.max??Math.max(...v);const p=(b-a)*.1||1;if(o.min===undefined)a-=p;if(o.max===undefined)b+=p;
 const F=frame(w,h,a,b,{...o,t:26}),n=labels.length,X=i=>F.l+F.pw*(n<2?.5:i/(n-1)),step=Math.max(1,Math.ceil(n/(F.pw/62)));let s=F.open;
 labels.forEach((t,i)=>{if(i%step===0&&(i===0||n-1-i>=step*.6||i===n-1))s+=`<text x="${X(i)}" y="${h-F.b+18}" text-anchor="middle">${esc(t)}</text>`});
 series.forEach(q=>{let d='',pen=false;q.v.forEach((y,i)=>{if(!Number.isFinite(y)){pen=false;return}d+=(pen?'L':'M')+X(i).toFixed(1)+' '+F.Y(y).toFixed(1);pen=true});
  s+=`<path d="${d}" fill="none" stroke="${q.c}" stroke-width="${q.w||2}" ${q.dash?'stroke-dasharray="6 4"':''}/>`;
  if(q.dots)q.v.forEach((y,i)=>{if(Number.isFinite(y)){const bad=q.bad&&q.bad[i];s+=`<circle cx="${X(i)}" cy="${F.Y(y)}" r="${bad?6:2.6}" fill="${bad?'var(--err)':q.c}"><title>${esc((q.tip?q.tip[i]:labels[i])+': '+f(y,2))}</title></circle>`}})});
 return s+'</svg>'+leg(series.map(q=>[q.name,q.c,q.dash]))}}
const leg=a=>`<div class="leg">${a.filter(x=>x[0]).map(([n,c,d])=>`<span><i style="border-top:3px ${d?'dashed':'solid'} ${c}"></i>${esc(n)}</span>`).join('')}</div>`;
function hbars(rows,o={}){ // rows [ชื่อ, ค่า]
 const tot=rows.reduce((a,r)=>a+r[1],0);let c=0;
 if(!rows.length||!tot)return'<p class="hint">ไม่มีข้อมูลในช่วงที่เลือก</p>';
 return`<div class="hb"><div class="hbh"><span>${esc(o.name||'สาเหตุ')}</span><span></span><span>${esc(o.unit||'ค่า')}</span><span>สะสม</span></div>`+rows.map(r=>{c+=r[1];return`<div><span>${esc(r[0])}</span><span class="tr"><i style="width:${r[1]/rows[0][1]*100}%"></i></span><b>${f(r[1],0)}</b><em>${f(c/tot*100,0)}%</em></div>`}).join('')+'</div>'}
function gbars(cats,series,o={}){return w=>{const h=o.h||240,b=Math.max(...series.flatMap(s=>s.v).filter(Number.isFinite))*1.12||1,F=frame(w,h,0,b,{...o,t:26}),cw=F.pw/cats.length,bw=Math.min(54,cw/(series.length+1));let s=F.open;
 cats.forEach((c,i)=>{s+=`<text x="${F.l+cw*(i+.5)}" y="${h-F.b+18}" text-anchor="middle">${esc(c)}</text>`;series.forEach((q,j)=>{const v=q.v[i];if(!Number.isFinite(v))return;const x=F.l+cw*(i+.5)+(j-series.length/2)*bw;s+=`<rect x="${x+2}" y="${F.Y(v)}" width="${bw-4}" height="${Math.max(0,F.Y(0)-F.Y(v))}" fill="${q.c}"/><text x="${x+bw/2}" y="${F.Y(v)-5}" text-anchor="middle" class="v">${f(v,1)}</text>`})});
 return s+'</svg>'+leg(series.map(q=>[q.name,q.c]))}}
/* ---------- เซลล์โต้ตอบ ---------- */
const sel=(k,lab,opts,v)=>`<label>${lab} <select data-p="${k}">${opts.map(o=>{const[a,b]=Array.isArray(o)?o:[o,o];return`<option value="${esc(a)}" ${String(a)===String(v)?'selected':''}>${esc(b)}</option>`}).join('')}</select></label>`;
const num=(k,lab,v,a='')=>`<label>${lab} <input type="number" data-p="${k}" value="${v}" ${a}></label>`;
const rng=(k,lab,v,a,b,s)=>`<label>${lab} <input type="range" data-p="${k}" min="${a}" max="${b}" step="${s}" value="${v}"><output>${v}</output></label>`;
const LINES=[['','ทั้งสองไลน์'],T,S],SH=[['','ทั้งสองกะ'],DAY,NIGHT];
const tbl=(h,rows)=>`<table class="t"><thead><tr>${h.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const VARS={neu:'พนักงานใหม่ (%)',y:'% Yield',n:'% NCP',ot:'ชั่วโมงล่วงเวลา',dt:'เวลาหยุดเครื่อง (นาที)',ch:'ครั้งที่เปลี่ยนแผน'};
const wk=(d)=>Math.floor((Date.UTC(...d.split('-').map((x,i)=>i===1?x-1:+x))-Date.UTC(2026,8,1))/6048e5);
const WL=[...Array(13)].map((_,i)=>{const d=new Date(Date.UTC(2026,8,1+7*i));return d.getUTCDate()+'/'+(d.getUTCMonth()+1)});
const hourEnd=t=>{const h=+t.slice(0,2);return[17,18,5,6].includes(h)};
/* ตัวชี้วัดกลาง: แถว {d,sh,ln,a,b} */
const KPI={
 plan:{t:'A: % ผลิตตามแผน',m:100,u:'%',up:1,rows:()=>S1.concat(S2).map(r=>({...r,a:r.plan,b:1})),cause:p=>grp(all('plan').filter(p),r=>r[5],()=>1),cu:'ครั้ง',cn:'เหตุผลที่เปลี่ยนแผน'},
 chg:{t:'A: ครั้งที่เปลี่ยนแผนต่อกะต่อไลน์',m:1,u:'ครั้ง',up:0,rows:()=>S1.concat(S2).map(r=>({...r,a:r.ch,b:1})),cause:p=>grp(all('plan').filter(p),r=>r[5],r=>r[8]),cu:'นาที',cn:'เวลาเปลี่ยนไลน์ตามเหตุผล'},
 loc:{t:'B: % ตำแหน่งถูกต้อง',m:100,u:'%',up:1,rows:()=>all('wh').map(r=>({d:r[0],sh:r[1],ln:r[4],a:r[5]===r[6]?1:0,b:1,h:r[2]})),cause:(p,x)=>grp(all('wh').filter(r=>r[5]!==r[6]&&x(r[0],r[1],r[4])),r=>`${r[1]} ${hourEnd(r[2])?'ช่วงท้ายกะ':'ช่วงอื่น'}`,()=>1),cu:'พาเลท',cn:'ตำแหน่งผิดตามช่วงเวลา'},
 comp:{t:'C: % แถวสมบูรณ์ของตาราง 2',m:100,u:'%',up:1,rows:()=>{const o=D.raw.prod.map((r,i,a)=>{const c=D.clean.prod.find(x=>x[3]===r[3]);return{d:c[0],sh:c[1],ln:c[2],a:badRow(r,i,a)?0:1,b:1}});return o.concat(D.nov.prod.map(r=>({d:r[0],sh:r[1],ln:r[2],a:1,b:1})))},cause:(p,x)=>grp(D.raw.prod.map((r,i,a)=>({k:badRow(r,i,a),c:D.clean.prod.find(z=>z[3]===r[3])})).filter(r=>r.k&&x(r.c[0],r.c[1],r.c[2])),r=>r.k,()=>1),cu:'แถว',cn:'ประเภทข้อผิดพลาด'},
 yield:{t:'D: % Yield',m:100,u:'%',up:1,rows:()=>S1.concat(S2).map(r=>({...r,a:r.out,b:r.inp})),cause:p=>grp(all('ncp').filter(p),r=>r[4],r=>r[5]),cu:'กก.',cn:'สาเหตุ NCP ตามน้ำหนัก'},
 ncp:{t:'D: % NCP',m:100,u:'%',up:0,rows:()=>S1.concat(S2).map(r=>({...r,a:r.ncp,b:r.out})),cause:p=>grp(all('ncp').filter(p),r=>r[4],r=>r[5]*COST[r[4]]),cu:'บาท',cn:'สาเหตุ NCP ตามมูลค่า'},
 ot:{t:'ชั่วโมงล่วงเวลาต่อกะต่อไลน์',m:1,u:'ชม.',up:0,rows:()=>S1.concat(S2).map(r=>({...r,a:r.ot,b:1})),cause:()=>[],cu:'',cn:''}
};
function grp(rows,k,v){const o={};rows.forEach(r=>{const q=k(r);o[q]=(o[q]||0)+v(r)});return Object.entries(o).sort((a,b)=>b[1]-a[1])}
const rate=(K,rows)=>{const b=rows.reduce((x,r)=>x+r.b,0);return b?rows.reduce((x,r)=>x+r.a,0)/b*K.m:NaN};
const C1='var(--accent)',C2='var(--c2)',CG='var(--muted)';
const CELLS={
kpi:{ui:()=>num('a','ตัวตั้ง',188)+num('b','ตัวหาร',200),run(o,p){const a=+p.a,b=+p.b;o.innerHTML=!(b>0)?'<p class="err">ตัวหารต้องมากกว่า 0</p>':a<0?'<p class="err">ตัวตั้งต้องไม่ติดลบ</p>':`<p class="big">${f(a/b*100,1)}%</p>`+(a>b?'<p class="err">ผลเกิน 100% ให้ตรวจว่าตัวตั้งอยู่ในขอบเขตเดียวกับตัวหารหรือไม่</p>':`<p>จาก ${f(b,0)} รายการ มีรายการที่เข้าเงื่อนไข ${f(a,0)} และไม่เข้าเงื่อนไข ${f(b-a,0)}</p>`)}},
types:{btn:'ตรวจคำตอบ',q:[['น้ำหนักสุทธิต่อกระป๋อง','ต่อเนื่อง'],['จำนวนครั้งที่เปลี่ยนแผน','นับจำนวน'],['กะการทำงาน','กลุ่ม'],['รหัสพาเลท P1042','กลุ่ม'],['เวลาที่สแกนพาเลท','วันที่และเวลา'],['เวลาหยุดเครื่อง (นาที)','ต่อเนื่อง'],['จำนวนคนขาดงาน','นับจำนวน'],['สาเหตุ NCP','กลุ่ม']],
 ui(){return this.q.map((x,i)=>sel('q'+i,`<b>${x[0]}</b>`,[['','เลือก'],'ต่อเนื่อง','นับจำนวน','กลุ่ม','วันที่และเวลา'],'')).join('')},wide:1,run(o,p,first){if(first){o.innerHTML='';return}const r=this.q.map((x,i)=>p['q'+i]===x[1]);o.innerHTML=`<p class="big">ถูก ${r.filter(Boolean).length} จาก ${r.length} ข้อ</p>`+(r.every(Boolean)?'':`<ul>${this.q.map((x,i)=>r[i]?'':`<li>${x[0]}: ${p['q'+i]?'ยังไม่ถูก ลองพิจารณาว่าหาค่าเฉลี่ยแล้วมีความหมายหรือไม่':'ยังไม่ได้เลือก'}</li>`).join('')}</ul>`)}},
valid:{ui:()=>`<label>กะ <input data-p="s" value="กลางวัน"></label><label>วัตถุดิบเข้า (กก.) <input data-p="i" value="8,200 กก."></label><label>ผลผลิตสุทธิ (กก.) <input data-p="o" value="4100"></label>`,run(o,p){const n=v=>/^\s*-?\d+(\.\d+)?\s*$/.test(v)?+v:NaN,i=n(p.i),q=n(p.o),R=[['กะอยู่ในรายการ',[DAY,NIGHT].includes(p.s),'List: กลางวัน,กลางคืน'],['วัตถุดิบเข้าเป็นตัวเลขมากกว่า 0',i>0,'=AND(ISNUMBER(H2),H2>0)'],['ผลผลิตสุทธิเป็นตัวเลขมากกว่า 0',q>0,'=AND(ISNUMBER(I2),I2>0)'],['ผลผลิตไม่เกินวัตถุดิบเข้า',q<=i,'=I2<=H2']];
  o.innerHTML=tbl(['กติกา','ผล','สูตรหรือวิธีใน Excel'],R.map(r=>[esc(r[0]),r[1]?'<b class="ok">ผ่าน</b>':'<b class="err">ปฏิเสธ</b>',`<code>${esc(r[2])}</code>`]))+'<p class="hint">ลองครบ 5 กรณี: ค่าปกติ ค่าที่ขอบเขต ค่าเกินขอบเขต ข้อความ และค่าว่าง</p>'}},
hunt:{ui(el){const set=el.dataset.set;return(set?'':sel('set','ชุดข้อมูล',[['raw','ชุดที่ 1 ฉบับเดิม'],['clean','ชุดที่ 1 ฉบับสะอาด'],['nov','ชุดที่ 2 พฤศจิกายน']],'raw'))+sel('t','ตาราง',TB.map(k=>[k,D.name[k]]),'prod')+'<label>คอลัมน์ <select data-p="c"></select></label>'+sel('r','ตัวกรอง',[['all','แสดงทุกแถว'],['uniq','นับค่าที่ไม่ซ้ำ'],['empty','ค่าว่าง'],['text','ไม่ใช่ตัวเลข'],['range','ค่าต่ำสุดและสูงสุด 5 แถว'],['space','มีช่องว่างหน้าหรือท้าย'],['dup','ค่าซ้ำในคอลัมน์'],['find','มีข้อความที่ระบุ']],'uniq')+'<label>ข้อความ <input data-p="x" placeholder="ใช้กับตัวกรองสุดท้าย"></label>'},
 pre(el,p){const s=$('[data-p=c]',el),h=D.head[p.t];if(s.dataset.t!==p.t){s.dataset.t=p.t;s.innerHTML=h.map((x,i)=>`<option value="${i}">${String.fromCharCode(65+i)}: ${esc(x)}</option>`).join('');s.value=p.t==='prod'?2:0}p.c=s.value},
 run(o,p,_,el){const src=D[el.dataset.set||p.set][p.t],h=D.head[p.t],c=+p.c,A=String.fromCharCode(65+c),show=v=>v===null?'(ว่าง)':/^\d{4}-\d\d-\d\d$/.test(v)?v.split('-').reverse().join('/'):typeof v==='number'?String(+v.toFixed(4)):v;
  let R=src.map((r,i)=>({r,n:i+2}));
  if(p.r==='uniq'){const g=grp(src,r=>show(r[c]),()=>1);o.innerHTML=`<p>คอลัมน์ ${A} มี ${g.length} ค่าที่ไม่ซ้ำ${g.length>60?' แสดง 60 ค่าแรก':''}</p>`+tbl(['ค่า (แสดงช่องว่างเป็น ·)','จำนวนแถว'],g.slice(0,60).map(x=>[`<code>${esc(x[0]).replace(/^ | $/g,'·')}</code>`,x[1]]));return}
  if(p.r==='empty')R=R.filter(x=>x.r[c]===null||x.r[c]==='');if(p.r==='text')R=R.filter(x=>typeof x.r[c]!=='number');if(p.r==='space')R=R.filter(x=>typeof x.r[c]==='string'&&x.r[c]!==x.r[c].trim());
  if(p.r==='dup'){const n={};src.forEach(r=>n[r[c]]=(n[r[c]]||0)+1);R=R.filter(x=>n[x.r[c]]>1)}if(p.r==='find')R=R.filter(x=>p.x&&String(show(x.r[c])).includes(p.x));
  if(p.r==='range'){R=R.filter(x=>typeof x.r[c]==='number'||/^\d{4}-/.test(x.r[c]||'')).sort((a,b)=>a.r[c]<b.r[c]?-1:a.r[c]>b.r[c]?1:0);R=R.length>10?R.slice(0,5).concat(R.slice(-5)):R}
  o.innerHTML=`<p>พบ ${R.length} แถว${R.length>40?' แสดง 40 แถวแรก':''}</p>`+(R.length?tbl(['แถว Excel',...h],R.slice(0,40).map(x=>[x.n,...x.r.map((v,j)=>j===c?`<mark>${esc(show(v))}</mark>`:esc(show(v)))])):'')}},
hist:{ui:()=>sel('ln','ไลน์',[T,S],T)+rng('w','ความกว้างชั้น (กรัม)',1,.5,3,.5),run(o,p){const lab=p.ln===T?170:500,g=[DAY,NIGHT].map(s=>D.clean.wt.filter(r=>r[2]===p.ln&&r[1]===s).map(r=>r[5])),w=+p.w,A=g.flat(),a=Math.floor(Math.min(...A)/w)*w,n=Math.ceil((Math.max(...A)-a)/w)+1,bin=x=>{const b=Array(n).fill(0);x.forEach(v=>b[Math.floor((v-a)/w+1e-9)]++);return b},B=g.map(bin);
  o.innerHTML=tbl(['ค่า',DAY,NIGHT],[['จำนวน',...g.map(x=>x.length)],['ค่าเฉลี่ย (กรัม)',...g.map(x=>f(mean(x),1))],['มัธยฐาน (กรัม)',...g.map(x=>f(med(x),1))],['ส่วนเบี่ยงเบนมาตรฐาน (กรัม)',...g.map(x=>f(sd(x),2))],[`ต่ำกว่าฉลาก ${lab} กรัม (ชิ้น)`,...g.map(x=>x.filter(v=>v<lab).length)]])+'<div class="plot"></div>';
  plot($('.plot',o),W=>{const h=290,m=Math.max(...B.flat())*1.1,F=frame(W,h,0,m,{t:26,yt:'จำนวนชิ้น',label:'ฮิสโทแกรมน้ำหนักบรรจุสองกะ'}),X=v=>F.l+F.pw*(v-a)/(n*w);let s=F.open;B.forEach((b,j)=>b.forEach((v,i)=>{if(v)s+=`<rect x="${X(a+i*w)+1}" y="${F.Y(v)}" width="${F.pw/n-2}" height="${F.Y(0)-F.Y(v)}" fill="${j?C2:C1}" fill-opacity=".55"/>`}));ticks(a,a+n*w,Math.min(9,W/70)).forEach(v=>s+=`<text x="${X(v)}" y="${h-24}" text-anchor="middle">${tk(v)}</text>`);s+=`<line x1="${X(lab)}" x2="${X(lab)}" y1="${F.t}" y2="${F.Y(0)}" stroke="var(--err)" stroke-width="2" stroke-dasharray="5 4"/><text x="${X(lab)+5}" y="${F.t+10}" class="ax">ฉลาก ${lab} กรัม</text>`;return s+'</svg>'+leg([[DAY,C1],[NIGHT,C2]])})}},
pareto:{ui:()=>sel('by','เรียงตาม',[['w','น้ำหนัก (กก.)'],['v','มูลค่า (บาท)']],'w')+sel('ln','ไลน์',LINES,'')+sel('sh','กะ',SH,''),run(o,p){const r=D.clean.ncp.filter(x=>(!p.ln||x[2]===p.ln)&&(!p.sh||x[1]===p.sh));o.innerHTML=hbars(grp(r,x=>x[4],x=>p.by==='w'?x[5]:x[5]*COST[x[4]]),{unit:p.by==='w'?'กก.':'บาท'})+'<p class="hint">ข้อมูลกันยายน–ตุลาคม 2569 ต้นทุนต่อ กก. เป็นค่าสมมติจากตาราง 8</p>'}},
imr:{ui:()=>sel('ln','ไลน์',[S,T],S)+sel('v','ตัวชี้วัด',[['y','% Yield'],['n','% NCP'],['ot','ชั่วโมงล่วงเวลา'],['dt','เวลาหยุดเครื่อง (นาที)']],'y'),run(o,p){const r=S1.filter(x=>x.ln===p.ln),x=r.map(q=>q[p.v]),mr=x.slice(1).map((v,i)=>Math.abs(v-x[i])),m=mean(x),M=mean(mr),u=m+2.66*M,l=Math.max(0,m-2.66*M),bad=x.map(v=>v>u||v<l),lab=r.map(q=>+q.d.slice(8)+'/'+ +q.d.slice(5,7)),tip=r.map(q=>thd(q.d)+' '+q.sh),k=v=>x.map(()=>v);
  o.innerHTML=tbl(['CL','ค่าเฉลี่ย MR','UCL','LCL','UCL ของ MR'],[[f(m,2),f(M,2),f(u,2),f(l,2),f(3.267*M,2)]])+'<div class="plot"></div><div class="plot"></div>'+(bad.some(Boolean)?`<p><b>จุดนอกขีดจำกัด ${bad.filter(Boolean).length} จุด:</b> ${tip.filter((_,i)=>bad[i]).join(', ')}</p>`:'<p>ไม่มีจุดนอกขีดจำกัด</p>');
  const[a,b]=$$('.plot',o);plot(a,lines([{name:VARS[p.v],v:x,c:C1,w:1.4,dots:1,bad,tip},{name:'CL',v:k(m),c:CG,dash:1},{name:'UCL และ LCL',v:k(u),c:'var(--err)',dash:1},{v:k(l),c:'var(--err)',dash:1}],lab,{yt:'I: '+VARS[p.v],label:'แผนภูมิค่ารายกะ'}));
  plot(b,lines([{name:'MR',v:mr,c:C1,w:1.4,dots:1,bad:mr.map(v=>v>3.267*M),tip:tip.slice(1)},{name:'UCL ของ MR',v:mr.map(()=>3.267*M),c:'var(--err)',dash:1}],lab.slice(1),{h:210,min:0,yt:'MR',label:'แผนภูมิพิสัยเคลื่อนที่'}))}},
scatter:{ui:()=>sel('x','แกนนอน',Object.entries(VARS),'neu')+sel('y','แกนตั้ง',Object.entries(VARS),'y')+sel('g','แยกกลุ่ม',[['0','รวมสองไลน์'],['1','แยกตามไลน์']],'0'),run(o,p){const X=S1.map(r=>r[p.x]),Y=S1.map(r=>r[p.y]),R=l=>{const q=S1.filter(r=>r.ln===l);return corr(q.map(r=>r[p.x]),q.map(r=>r[p.y]))};
  o.innerHTML=(p.g==='1'?tbl(['กลุ่ม','r','จำนวนกะ'],[T,S].map(l=>[l,f(R(l),2),S1.filter(r=>r.ln===l).length])):tbl(['กลุ่ม','r','จำนวนกะ'],[['รวมสองไลน์',f(corr(X,Y),2),X.length]]))+'<div class="plot"></div>';
  plot($('.plot',o),W=>{const h=330,pa=(a)=>{const l=Math.min(...a),u=Math.max(...a),q=(u-l)*.06||1;return[l-q,u+q]},[a,b]=pa(X),[c,d]=pa(Y),F=frame(W,h,c,d,{t:26,b:50,yt:VARS[p.y],label:'แผนภาพการกระจาย'}),px=v=>F.l+F.pw*(v-a)/(b-a);let s=F.open;ticks(a,b,Math.min(8,W/80)).forEach(v=>s+=`<text x="${px(v)}" y="${h-32}" text-anchor="middle">${tk(v)}</text>`);s+=`<text x="${F.l+F.pw/2}" y="${h-10}" text-anchor="middle" class="ax">${VARS[p.x]}</text>`;S1.forEach((r,i)=>s+=`<circle cx="${px(X[i]).toFixed(1)}" cy="${F.Y(Y[i]).toFixed(1)}" r="4" fill="${p.g==='1'&&r.ln===S?C2:C1}" fill-opacity=".55"><title>${esc(thd(r.d)+' '+r.sh+' '+r.ln)}</title></circle>`);return s+'</svg>'+(p.g==='1'?leg([[T,C1],[S,C2]]):'')})}},
compare:{ui:()=>sel('k','ตัวชี้วัด',Object.entries(KPI).map(([k,v])=>[k,v.t]),'plan')+`<label>ช่วงใหม่เริ่ม <input type="date" data-p="d" min="2026-11-01" max="2026-11-28" value="2026-11-09"></label>`+sel('ln','ไลน์',LINES,'')+sel('sh','กะ',SH,''),run(o,p){const K=KPI[p.k],R=K.rows().filter(r=>(!p.ln||r.ln===p.ln)&&(!p.sh||r.sh===p.sh)),a=R.filter(r=>r.d<'2026-11-01'),d0=p.d||'2026-11-09',b=R.filter(r=>r.d>=d0),x=rate(K,a),y=rate(K,b),dg=K.u==='%'?1:2;
  o.innerHTML=tbl(['ช่วง',K.t],[['ค่าฐาน 1 ก.ย.–31 ต.ค.',f(x,dg)],[`ช่วงใหม่ตั้งแต่ ${thd(d0)}`,f(y,dg)],['ส่วนต่าง',(y>x?'+':'')+f(y-x,dg)]])+'<div class="plot"></div>'+(p.k==='comp'?'<p class="err">ชุดที่ 2 ผ่านการทำความสะอาดมาแล้ว ผลนี้จึงไม่แสดงว่าการป้องกันที่ต้นทางได้ผล</p>':'');
  plot($('.plot',o),lines([{name:'รายสัปดาห์',v:WL.map((_,i)=>rate(K,R.filter(r=>wk(r.d)===i))),c:C1,dots:1},{name:'ค่าฐาน',v:WL.map(()=>x),c:CG,dash:1}],WL,{yt:K.t,label:'แนวโน้มรายสัปดาห์'}))}},
benefit:{ui:()=>num('l','ความสูญเสียต่อเดือน (บาท)',470000,'step="10000"')+num('a','ลดได้ กรณีต่ำ (%)',5)+num('b','กรณีกลาง (%)',10)+num('c','กรณีสูง (%)',20)+num('e','ค่าใช้จ่ายต่อเดือน (บาท)',30000,'step="1000"'),run(o,p){const L=+p.l,E=+p.e;o.innerHTML=tbl(['รายการ','ต่ำ','กลาง','สูง'],[['มูลค่าที่ลดได้ (บาท)',...['a','b','c'].map(k=>f(L*p[k]/100,0))],['ผลสุทธิต่อเดือน (บาท)',...['a','b','c'].map(k=>{const v=L*p[k]/100-E;return`<b class="${v<0?'err':'ok'}">${f(v,0)}</b>`})]])+(L>0?`<p>ต้องลดความสูญเสียอย่างน้อย ${f(E/L*100,1)}% จึงคุ้มค่าใช้จ่าย</p>`:'')+'<p class="hint">ตัวเลขเริ่มต้นเป็นตัวอย่าง ห้ามอ้างเป็นผลประหยัดของบริษัท</p>'}}
};
/* ---------- เครื่องมือประกอบเนื้อหาเสริม ---------- */
const ncdf=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.3989422804*Math.exp(-z*z/2),p=d*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-p:p};
const qt=(a,p)=>{const b=[...a].sort((x,y)=>x-y),i=(b.length-1)*p,k=Math.floor(i);return b[k]+(i-k)*((b[k+1]??b[k])-b[k])};
const need=(o,ok,m)=>{if(!ok)o.innerHTML=`<p class="err">${m}</p>`;return ok};
const CAUSE_LN=Object.fromEntries(D.cost.map(r=>[r[0],r[1]]));
Object.assign(CELLS,{
se:{ui:()=>num('s','ส่วนเบี่ยงเบนมาตรฐาน',4,'step="0.5" min="0"')+rng('n','จำนวนตัวอย่าง',30,5,200,5),
 run(o,p){const s=+p.s,n=+p.n;if(!need(o,s>=0,'ค่าต้องไม่ติดลบ'))return;const e=k=>s/Math.sqrt(k);
  o.innerHTML=tbl(['จำนวนตัวอย่าง','ความคลาดเคลื่อนมาตรฐาน','ช่วงโดยประมาณ 95% ของค่าเฉลี่ย'],[[n,f(e(n),2),'± '+f(1.96*e(n),2)],[n*4+' (4 เท่า)',f(e(n*4),2),'± '+f(1.96*e(n*4),2)]])+'<p class="hint">ใช้เมื่อสุ่มอย่างอิสระ หากตัวอย่างน้อยกว่า 30 ช่วงจริงจะกว้างกว่านี้</p>'}},
norm:{ui:()=>num('m','ค่าเฉลี่ย (กรัม)',505,'step="0.5"')+rng('s','ส่วนเบี่ยงเบนมาตรฐาน',5,1,10,.5)+num('l','ค่าฉลาก (กรัม)',500),
 run(o,p){const m=+p.m,s=+p.s,l=+p.l,q=ncdf((l-m)/s)*100;
  o.innerHTML=`<p class="big">ต่ำกว่าฉลากประมาณ ${f(q,1)}%</p><p>z = ${f((l-m)/s,2)} คิดเป็นประมาณ ${f(q*10,0)} ชิ้นใน 1,000 ชิ้น ค่าเฉลี่ยสูงกว่าฉลาก ${f(m-l,1)} กรัมต่อชิ้น</p><div class="plot"></div>`;
  plot($('.plot',o),W=>{const h=230,a=Math.min(m-4*s,l-s),b=Math.max(m+4*s,l+s),F=frame(W,h,0,1.08,{t:20}),X=v=>F.l+F.pw*(v-a)/(b-a),y=v=>Math.exp(-(((v-m)/s)**2)/2);
   const path=(u,v)=>{let d='';for(let i=0;i<=80;i++){const t=u+(v-u)*i/80;d+=(i?'L':'M')+X(t).toFixed(1)+' '+F.Y(y(t)).toFixed(1)}return d};
   let g=`<svg viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-label="การกระจายของน้ำหนักเทียบกับค่าฉลาก"><path d="${path(a,l)}L${X(l)} ${F.Y(0)}L${X(a)} ${F.Y(0)}Z" fill="var(--err)" fill-opacity=".35"/><path d="${path(a,b)}" fill="none" stroke="${C1}" stroke-width="2.4"/><line x1="${X(l)}" x2="${X(l)}" y1="${F.t}" y2="${F.Y(0)}" stroke="var(--err)" stroke-width="2" stroke-dasharray="5 4"/><line x1="${F.l}" x2="${W-F.r}" y1="${F.Y(0)}" y2="${F.Y(0)}" class="g"/>`;
   ticks(a,b,Math.min(8,W/80)).forEach(v=>g+=`<text x="${X(v)}" y="${h-22}" text-anchor="middle">${tk(v)}</text>`);return g+'</svg>'+leg([['ค่าฉลาก','var(--err)',1],['การกระจายของน้ำหนัก',C1]])})}},
box:{lazy:1,ui:()=>sel('v','ตัวแปร',[['wt','น้ำหนักบรรจุ (กรัม)'],['y','% Yield'],['n','% NCP'],['ot','ชั่วโมงล่วงเวลา'],['dt','เวลาหยุดเครื่อง (นาที)']],'dt')+sel('ln','ไลน์',[T,S],T),
 run(o,p){const G=[DAY,NIGHT].map(s=>p.v==='wt'?D.clean.wt.filter(r=>r[1]===s&&r[2]===p.ln).map(r=>r[5]):S1.filter(r=>r.sh===s&&r.ln===p.ln).map(r=>r[p.v]));
  const B=G.map(a=>{const q1=qt(a,.25),q3=qt(a,.75),i=q3-q1,inn=a.filter(v=>v>=q1-1.5*i&&v<=q3+1.5*i);return{q1,m:med(a),q3,i,lo:Math.min(...inn),hi:Math.max(...inn),out:a.filter(v=>v<q1-1.5*i||v>q3+1.5*i),n:a.length}});
  o.innerHTML=tbl(['ค่า',DAY,NIGHT],[['จำนวน',...B.map(b=>b.n)],['Q1',...B.map(b=>f(b.q1,2))],['มัธยฐาน',...B.map(b=>f(b.m,2))],['Q3',...B.map(b=>f(b.q3,2))],['IQR',...B.map(b=>f(b.i,2))],['จุดนอกหนวด',...B.map(b=>b.out.length)]])+'<div class="plot"></div>';
  plot($('.plot',o),W=>{const A=G.flat(),a=Math.min(...A),b=Math.max(...A),d=(b-a)*.06||1,h=290,F=frame(W,h,a-d,b+d,{t:20,label:'แผนภาพกล่องแยกตามกะ'}),w=Math.min(110,F.pw/4),Y=F.Y;let s=F.open;
   B.forEach((q,i)=>{const x=F.l+F.pw*(i+.5)/2,c=i?C2:C1;s+=`<line x1="${x}" x2="${x}" y1="${Y(q.lo)}" y2="${Y(q.hi)}" stroke="var(--ink)"/>`+[q.lo,q.hi].map(v=>`<line x1="${x-w/4}" x2="${x+w/4}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--ink)"/>`).join('')+['var(--panel)" stroke="none',c+'" fill-opacity=".45" stroke="'+c].map(z=>`<rect x="${x-w/2}" y="${Y(q.q3)}" width="${w}" height="${Y(q.q1)-Y(q.q3)}" fill="${z}"/>`).join('')+`<line x1="${x-w/2}" x2="${x+w/2}" y1="${Y(q.m)}" y2="${Y(q.m)}" stroke="var(--ink)" stroke-width="2.5"/>`+q.out.map(v=>`<circle cx="${x}" cy="${Y(v)}" r="3.5" fill="none" stroke="var(--err)" stroke-width="1.6"><title>${f(v,2)}</title></circle>`).join('')+`<text x="${x}" y="${h-22}" text-anchor="middle">${i?NIGHT:DAY}</text>`});return s+'</svg>'})}},
drill:{lazy:1,ui:()=>sel('c','สาเหตุ',D.cost.map(r=>r[0]).filter(c=>D.clean.ncp.some(x=>x[4]===c)))+sel('g','แยกตาม',[['sh','กะ'],['mo','เดือน'],['wd','วันในสัปดาห์']],'sh'),
 run(o,p){const ln=CAUSE_LN[p.c],WD=['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'],k=(d,s)=>p.g==='sh'?s:p.g==='mo'?(d.slice(5,7)==='09'?'กันยายน':'ตุลาคม'):WD[new Date(d+'T00:00:00Z').getUTCDay()],a={},b={};
  S1.filter(r=>r.ln===ln).forEach(r=>{const q=k(r.d,r.sh);b[q]=(b[q]||0)+r.out});D.clean.ncp.filter(r=>r[4]===p.c).forEach(r=>{const q=k(r[0],r[1]);a[q]=(a[q]||0)+r[5]});
  const K=p.g==='wd'?WD.filter(x=>b[x]):Object.keys(b),R=K.map(x=>(a[x]||0)/b[x]*1000);
  o.innerHTML=`<p>ไลน์ที่เกี่ยวข้อง: ${ln}</p>`+tbl(['กลุ่ม','NCP (กก.)','ผลผลิต (กก.)','อัตราต่อ 1,000 กก.'],K.map((x,i)=>[x,f(a[x]||0,0),f(b[x],0),`<b>${f(R[i],2)}</b>`]))+'<div class="plot"></div>';
  plot($('.plot',o),gbars(K,[{name:'กก. NCP ต่อผลผลิต 1,000 กก.',c:C1,v:R}],{label:'อัตรา NCP แยกตามกลุ่ม'}))}},
rules:{lazy:1,ui:()=>sel('ln','ไลน์',[T,S],T)+sel('v','ตัวชี้วัด',[['y','% Yield'],['n','% NCP'],['ot','ชั่วโมงล่วงเวลา'],['dt','เวลาหยุดเครื่อง (นาที)']],'n')+sel('r','กฎ',[['1','กฎ 1: นอก 3 ซิกมา'],['2','กฎ 2: 2 ใน 3 จุดเกิน 2 ซิกมา'],['3','กฎ 3: 8 จุดฝั่งเดียว'],['4','กฎ 4: 6 จุดเพิ่มหรือลดต่อเนื่อง'],['a','ใช้ทั้ง 4 กฎ']],'a'),
 run(o,p){const R=S1.filter(x=>x.ln===p.ln),x=R.map(q=>q[p.v]),m=mean(x),g=mean(x.slice(1).map((v,i)=>Math.abs(v-x[i])))/1.128,z=x.map(v=>(v-m)/g),D2=[1,-1];
  const hit={1:z.map(v=>Math.abs(v)>3),2:z.map((_,i)=>i>1&&D2.some(s=>z[i]*s>2&&z.slice(i-2,i+1).filter(v=>v*s>2).length>1)),3:z.map((_,i)=>i>6&&D2.some(s=>z.slice(i-7,i+1).every(v=>v*s>0))),4:x.map((_,i)=>i>4&&D2.some(s=>[0,1,2,3,4].every(j=>(x[i-j]-x[i-j-1])*s>0)))};
  const U=p.r==='a'?[1,2,3,4]:[+p.r],bad=x.map((_,i)=>U.some(r=>hit[r][i])),tip=R.map(q=>thd(q.d)+' '+q.sh),k=v=>x.map(()=>v);
  o.innerHTML=tbl(['กฎ','จำนวนจุด','จุดที่ครบเงื่อนไข (แสดงไม่เกิน 6 จุด)'],U.map(r=>[r,hit[r].filter(Boolean).length,tip.filter((_,i)=>hit[r][i]).slice(0,6).join(', ')||'ไม่พบ']))+'<div class="plot"></div><p class="hint">จุดสีแดงคือจุดที่กฎครบเงื่อนไข ความผิดปกติอาจเริ่มก่อนจุดนั้น ขีดจำกัดล่างที่ติดลบแสดงเป็น 0</p>';
  plot($('.plot',o),lines([{name:VARS[p.v],v:x,c:C1,w:1.4,dots:1,bad,tip},{name:'CL',v:k(m),c:CG,dash:1},{name:'3 ซิกมา',v:k(m+3*g),c:'var(--err)',dash:1},{v:k(Math.max(0,m-3*g)),c:'var(--err)',dash:1},{name:'2 ซิกมา',v:k(m+2*g),c:C2,w:1.2},{v:k(Math.max(0,m-2*g)),c:C2,w:1.2}],R.map(q=>+q.d.slice(8)+'/'+ +q.d.slice(5,7)),{yt:VARS[p.v],label:'แผนภูมิควบคุมพร้อมกฎอ่านสัญญาณ'}))}},
pchart:{ui:()=>num('p','สัดส่วนไม่ผ่านเฉลี่ย (%)',4,'step="0.5" min="0" max="100"')+rng('n','จำนวนที่ตรวจต่อกะ',200,20,1000,20)+num('x','จำนวนที่ไม่ผ่านในกะนี้',14,'min="0"'),
 run(o,p){const q=+p.p/100,n=+p.n,x=+p.x;if(!need(o,q>=0&&q<=1&&x>=0&&x<=n,'สัดส่วนต้องอยู่ระหว่าง 0–100% และจำนวนที่ไม่ผ่านต้องไม่เกินจำนวนที่ตรวจ'))return;const w=3*Math.sqrt(q*(1-q)/n),u=Math.min(1,q+w),l=Math.max(0,q-w),v=x/n,b=v>u||v<l,pc=t=>f(t*100,1)+'%';
  o.innerHTML=tbl(['LCL','CL','UCL','กะนี้'],[[pc(l),pc(q),pc(u),`<b class="${b?'err':'ok'}">${pc(v)}</b>`]])+`<p>${b?'อยู่นอกขีดจำกัด ควรตรวจสาเหตุเฉพาะครั้ง':'อยู่ในขีดจำกัด ยังไม่มีสัญญาณผิดปกติ'}</p>`+(n*q<5?'<p class="err">จำนวนที่คาดว่าจะไม่ผ่านน้อยกว่า 5 ชิ้น ขีดจำกัดแบบประมาณนี้อาจไม่แม่นยำ</p>':'')}},
cap:{ui:()=>num('m','ค่าเฉลี่ย',505,'step="0.1"')+num('s','ซิกมา',1.25,'step="0.05" min="0"')+num('l','ข้อกำหนดล่าง',500,'step="0.5"')+num('u','ข้อกำหนดบน (เว้นว่างได้)',512,'step="0.5"'),
 run(o,p){const m=+p.m,s=+p.s,l=+p.l,u=p.u===''?null:+p.u;if(!need(o,s>0&&(u===null||u>l),'ซิกมาต้องมากกว่า 0 และข้อกำหนดบนต้องสูงกว่าข้อกำหนดล่าง'))return;const a=(m-l)/3/s,b=u===null?null:(u-m)/3/s;
  o.innerHTML=tbl(['Cp','ด้านล่าง','ด้านบน','Cpk'],[[u===null?'–':f((u-l)/6/s,2),f(a,2),b===null?'–':f(b,2),`<b>${f(b===null?a:Math.min(a,b),2)}</b>`]])+'<p class="hint">ใช้เมื่อกระบวนการนิ่งและข้อมูลใกล้เคียงการแจกแจงปกติ</p>'}},
conf:{ui:()=>rng('dx','ความต่างของ x ระหว่างกลุ่ม',10,0,15,1)+rng('dy','ความต่างของ y ระหว่างกลุ่ม',-12,-15,15,1)+rng('b','ความชันจริงในแต่ละกลุ่ม',0,-1,1,.1),
 run(o,p){let q=29;const u=()=>(q=(q*16807)%2147483647)/2147483647,g=()=>Math.sqrt(-2*Math.log(u()))*Math.cos(2*Math.PI*u()),X=[],Y=[];for(let i=0;i<80;i++){const k=i<40?0:1,a=g()*2.5;X.push(12+k*+p.dx+a);Y.push(60+k*+p.dy+a*+p.b+g()*2)}
  o.innerHTML=tbl(['ค่า','กลุ่ม 1','กลุ่ม 2','รวมสองกลุ่ม'],[['r',f(corr(X.slice(0,40),Y.slice(0,40)),2),f(corr(X.slice(40),Y.slice(40)),2),`<b>${f(corr(X,Y),2)}</b>`]])+'<div class="plot"></div><p class="hint">ข้อมูลสร้างขึ้นเพื่อสาธิต ลองตั้งความชันเป็น 0 แล้วเพิ่มความต่างระหว่างกลุ่ม</p>';
  plot($('.plot',o),W=>{const h=290,pa=a=>{const l=Math.min(...a),t=Math.max(...a),d=(t-l)*.06;return[l-d,t+d]},[a,b]=pa(X),[c,d]=pa(Y),F=frame(W,h,c,d,{t:26,yt:'y',label:'ข้อมูลสองกลุ่มและเส้นแนวโน้มรวม'}),px=v=>F.l+F.pw*(v-a)/(b-a),mx=mean(X),my=mean(Y),sl=corr(X,Y)*sd(Y)/sd(X),e=[a,b].map(v=>[px(v),F.Y(Math.max(c,Math.min(d,my+sl*(v-mx))))]);let s=F.open;
   ticks(a,b,Math.min(8,W/80)).forEach(v=>s+=`<text x="${px(v)}" y="${h-24}" text-anchor="middle">${tk(v)}</text>`);X.forEach((v,i)=>s+=`<circle cx="${px(v).toFixed(1)}" cy="${F.Y(Y[i]).toFixed(1)}" r="4" fill="${i<40?C1:C2}" fill-opacity=".7"/>`);
   return s+`<line x1="${e[0][0]}" y1="${e[0][1]}" x2="${e[1][0]}" y2="${e[1][1]}" stroke="var(--err)" stroke-width="2" stroke-dasharray="6 4"/></svg>`+leg([['กลุ่ม 1',C1],['กลุ่ม 2',C2],['เส้นแนวโน้มรวม','var(--err)',1]])})}},
diff:{ui:()=>num('a','ก่อน: สำเร็จ',72)+num('m','ก่อน: ทั้งหมด',100)+num('b','หลัง: สำเร็จ',86)+num('n','หลัง: ทั้งหมด',100),
 run(o,p){const a=+p.a,b=+p.b,m=+p.m,n=+p.n;if(!need(o,m>0&&n>0&&a>=0&&b>=0&&a<=m&&b<=n,'จำนวนที่สำเร็จต้องอยู่ระหว่าง 0 ถึงจำนวนทั้งหมด'))return;const x=a/m,y=b/n,d=(y-x)*100,e=196*Math.sqrt(x*(1-x)/m+y*(1-y)/n);
  o.innerHTML=tbl(['ก่อน','หลัง','ความต่าง (จุดร้อยละ)','ช่วงความเชื่อมั่น 95%'],[[f(x*100,1)+'%',f(y*100,1)+'%',(d>0?'+':'')+f(d,1),`${f(d-e,1)} ถึง ${f(d+e,1)}`]])+`<p>${d-e>0||d+e<0?'ช่วงไม่รวม 0 มีหลักฐานทางสถิติว่าสัดส่วนต่างกัน':'ช่วงรวม 0 ข้อมูลยังไม่พอสรุปว่าสัดส่วนต่างกัน'}</p>`+(Math.min(a,m-a,b,n-b)<5?'<p class="err">มีกลุ่มที่จำนวนน้อยกว่า 5 ช่วงแบบประมาณนี้อาจไม่แม่นยำ</p>':'')+'<p class="hint">ใช้เมื่อข้อมูลแต่ละรายการเป็นอิสระ ผลนี้ไม่พิสูจน์สาเหตุ</p>'}},
matrix:{wide:1,ui(){const N=['ลดปัญหาได้','ค่าใช้จ่ายต่ำ','ทำได้เร็ว','ผลเสียต่อฝ่ายอื่นต่ำ'],W=[40,20,15,25],V=[[4,2,2,4],[3,4,4,3],[2,5,5,5]];return N.map((c,i)=>`<div class="mx"><b>${c}</b><label>น้ำหนัก <input type="number" min="0" data-p="w${i}" value="${W[i]}"></label>${[0,1,2].map(j=>`<label>${'กขค'[j]} <input class="sc" type="number" min="1" max="5" data-p="v${j}${i}" value="${V[j][i]}"></label>`).join('')}</div>`).join('')},
 run(o,p){const I=[0,1,2,3],w=I.map(i=>+p['w'+i]),t=w.reduce((a,b)=>a+b,0),v=[0,1,2].map(j=>I.map(i=>+p[`v${j}${i}`]));if(!need(o,t>0&&w.every(x=>x>=0)&&v.flat().every(x=>x>=1&&x<=5),'น้ำหนักต้องไม่ติดลบ และคะแนนต้องอยู่ระหว่าง 1–5'))return;const s=v.map(r=>r.reduce((a,x,i)=>a+x*w[i],0)/t),b=Math.max(...s);
  o.innerHTML=tbl(['ทางเลือก','คะแนนถ่วงน้ำหนัก (เต็ม 5)'],s.map((x,j)=>['กขค'[j],b-x<1e-9?`<b class="ok">${f(x,2)}</b>`:f(x,2)]))+(t!==100?`<p class="hint">น้ำหนักรวม ${f(t,0)} ระบบปรับเป็นสัดส่วนให้แล้ว</p>`:'')+'<p>ลองเปลี่ยนน้ำหนัก หากอันดับเปลี่ยนง่าย ทีมควรอภิปรายเพิ่มก่อนเลือก</p>'}},
quiz:{btn:'ตรวจคำตอบ',qz:1,ui:el=>QUIZ[el.dataset.q].map((q,i)=>`<fieldset><legend>${i+1}. ${q[0]}</legend>${q[1].map((a,j)=>`<label><input type="radio" name="${el.dataset.q}-${i}" value="${j}"> ${a}</label>`).join('')}</fieldset>`).join(''),
 run(o,p,first,el){if(first){o.innerHTML='';return}const Z=QUIZ[el.dataset.q],A=Z.map((q,i)=>{const c=$(`input[name="${el.dataset.q}-${i}"]:checked`,el);return c?+c.value:null}),n=A.filter((a,i)=>a===Z[i][2]).length;
  o.innerHTML=`<p class="big">ถูก ${n} จาก ${Z.length} ข้อ</p><ol>${Z.map((q,i)=>`<li>${A[i]===null?'<b>ยังไม่ได้ตอบ</b>':A[i]===q[2]?`<b class="ok">ถูก</b> ${q[3]}`:`<b class="err">ยังไม่ถูก</b> ${q[3]}`}</li>`).join('')}</ol>`}}
});
const QUIZ={"1-1": [["ข้อใดเป็นโจทย์ที่วัดได้", ["พนักงานควรละเอียดกว่านี้", "ใบสั่งผลิตที่ปิดไม่ทันเวลามี 18% ในไลน์ 2 เดือนกันยายน", "ควรซื้อระบบวางแผนใหม่"]], ["สุ่มตรวจ 200 ชิ้นจาก 5,000 ชิ้น พบผิด 10 ชิ้น สัดส่วนที่พบผิดคือเท่าใด", ["0.2%", "5%", "20%"]], ["ข้อใดเป็นตัวชี้วัดผลข้างเคียงของการเร่งความเร็วสายผลิต", ["จำนวนชิ้นต่อชั่วโมง", "เป้าหมายการผลิต", "% ของเสีย"]]], "1-2": [["เลขล็อต 250914 เป็นข้อมูลชนิดใด", ["ต่อเนื่อง", "นับจำนวน", "กลุ่ม"]], ["ต้องการเทียบสองกะ ควรสุ่มแบบใด", ["แบ่งตามกะแล้วสุ่มในแต่ละกะ", "หยิบชิ้นที่อยู่ใกล้", "สุ่มเฉพาะกะกลางวัน"]], ["เพิ่มตัวอย่างจาก 25 เป็น 100 ความคลาดเคลื่อนมาตรฐานเปลี่ยนอย่างไร", ["ลดเหลือหนึ่งในสี่", "ลดเหลือครึ่งหนึ่ง", "ไม่เปลี่ยน"]]], "1-3": [["เซลล์ “45 นาที” มีปัญหาใด", ["ไม่มีปัญหา", "ตัวเลขน้อยเกินไป", "หน่วยปนกับตัวเลข"]], ["เครื่องมือใดปฏิเสธค่าที่พิมพ์ผิดได้", ["Data Validation แบบ Stop", "Conditional Formatting", "Sort"]], ["ข้อใดทดสอบค่าที่ขอบเขต เมื่อกติกาคือไม่เกิน 100", ["50", "100 และ 101", "คำว่า “ร้อย”"]]], "1-4": [["ควรทำสิ่งใดก่อน", ["เก็บสำเนาต้นฉบับ", "ลบแถวซ้ำ", "เติมค่าว่างด้วย 0"]], ["พบค่าว่างและไม่มีเอกสารต้นทาง ควรทำอย่างไร", ["ใส่ค่าเฉลี่ยโดยไม่แจ้ง", "ใส่ 0", "เว้นว่าง บันทึก และรายงานจำนวนที่ขาด"]], ["เหตุใดจึงแก้การสะกดก่อนหาแถวซ้ำ", ["เพื่อให้ไฟล์เล็กลง", "เพราะแถวเดียวกันที่สะกดต่างกันจะไม่ถูกนับว่าซ้ำ", "เพราะ Excel บังคับ"]]], "2-1": [["เวลาหยุดเครื่อง 5 กะ: 4, 5, 5, 6, 80 นาที ค่าใดแทนกะทั่วไปได้ดีกว่า", ["ค่าเฉลี่ย 20 นาที", "มัธยฐาน 5 นาที", "ค่าสูงสุด 80 นาที"]], ["สองเครื่องมีค่าเฉลี่ยเท่ากันและสูงกว่าฉลาก เครื่องที่ s มากกว่ามีผลอย่างไร", ["มีชิ้นต่ำกว่าฉลากมากกว่า", "มีชิ้นต่ำกว่าฉลากเท่ากัน", "ไม่มีชิ้นต่ำกว่าฉลาก"]], ["ล็อต 100 กก. ได้ 80 กก. และล็อต 900 กก. ได้ 450 กก. % Yield รวมคือเท่าใด", ["65%", "50%", "53%"]], ["ฮิสโทแกรมมีสองยอด ควรทำอะไรก่อน", ["ลบยอดที่เล็กกว่า", "แยกตามไลน์ เครื่อง หรือกะ", "เพิ่มค่าเฉลี่ย"]], ["ข้อมูลน้ำหนักเป็นตัวอย่างจากการผลิต ควรใช้ฟังก์ชันใด", ["STDEV.S", "STDEV.P", "SUM"]]], "2-2": [["กะ ก มีของเสีย 60 กก. จาก 6,000 กก. กะ ข 45 กก. จาก 3,000 กก. กะใดมีอัตราสูงกว่า", ["กะ ก", "กะ ข", "เท่ากัน"]], ["พบโลหะปนเปื้อน 1 ครั้ง ซึ่งอยู่อันดับสุดท้ายของพาเรโต ควรทำอย่างไร", ["จัดการทันทีตามแผน HACCP", "รอแก้ตามลำดับ", "ตัดออกจากกราฟ"]], ["ลำดับตามน้ำหนักกับมูลค่าต่างกันเพราะเหตุใด", ["คำนวณผิดเสมอ", "จำนวนกะต่างกัน", "ต้นทุนต่อ กก. ต่างกัน"]], ["หลังแก้สาเหตุอันดับ 1 ร้อยละของสาเหตุอื่นเพิ่มขึ้น แปลว่าอะไร", ["สาเหตุอื่นแย่ลงแน่นอน", "อาจเกิดจากผลรวมลดลง ต้องดูค่าจริง", "มาตรการล้มเหลว"]], ["กลุ่ม “อื่น ๆ” สูงเป็นอันดับ 1 ควรทำอะไร", ["แยกรหัสสาเหตุให้ละเอียดขึ้น", "แก้ “อื่น ๆ” ก่อน", "ลบกลุ่มนี้"]]], "2-3": [["MR ของข้อมูล 20, 23, 21 คือข้อใด", ["3 และ 2", "3 และ −2", "43 และ 44"]], ["ค่าเฉลี่ย 50 และ <span class=\"ov\">MR</span> 2 ค่า UCL ของแผนภูมิ I คือเท่าใด", ["52.00", "55.32", "56.53"]], ["ทุกจุดอยู่ในขีดจำกัด แต่ค่าเฉลี่ยต่ำกว่าข้อกำหนดล่าง หมายความว่าอย่างไร", ["กระบวนการดีแล้ว", "ข้อมูลผิด", "กระบวนการนิ่งแต่ทำไม่ได้ตามข้อกำหนด"]], ["ค่าหนึ่งต่ำกว่าเมื่อวาน แต่อยู่ในขีดจำกัดและไม่เข้ากฎใด ควรทำอย่างไร", ["ปรับเครื่องทันที", "เฝ้าดูต่อ ไม่ปรับรายจุด", "คำนวณขีดจำกัดใหม่"]], ["เมื่อใดจึงตัดจุดผิดปกติออกแล้วคำนวณขีดจำกัดใหม่ได้", ["เมื่อพบสาเหตุและแก้ไขแล้ว", "เมื่อต้องการให้กราฟสวย", "ทุกครั้งที่พบ"]]], "2-4": [["r = −0.8 หมายความว่าอย่างไร", ["ความสัมพันธ์อ่อน", "เมื่อ x สูง y มีแนวโน้มต่ำ", "x ทำให้ y ลด"]], ["จุดเรียงเป็นรูปตัว U และ r ใกล้ 0 สรุปได้อย่างไร", ["ไม่มีความสัมพันธ์", "ข้อมูลผิด", "อาจมีความสัมพันธ์แบบโค้ง"]], ["ข้อมูลรวมมี r = 0.7 แต่แยกกลุ่มแล้ว r ใกล้ 0 ทุกกลุ่ม ควรสรุปอย่างไร", ["ความต่างระหว่างกลุ่มอาจสร้างความสัมพันธ์", "x มีผลต่อ y", "ใช้ r รวมเพราะข้อมูลมากกว่า"]], ["ข้อความใดเขียนได้จากข้อมูลย้อนหลังเพียงอย่างเดียว", ["ลด x แล้ว y จะลดแน่นอน", "x สัมพันธ์กับ y ในข้อมูลชุดนี้", "x เป็นสาเหตุหลัก"]], ["ลองจับคู่ตัวแปร 40 คู่ แล้วพบ 2 คู่ที่มีนัยสำคัญที่ระดับ 0.05 ควรคิดอย่างไร", ["พบสาเหตุแล้ว 2 เรื่อง", "อาจเกิดโดยบังเอิญ", "ต้องใช้ทั้งสองคู่"]]], "3-1": [["ค่าฐาน 2 เดือนมี 50 ครั้ง เดือนใหม่มี 20 ครั้ง ควรเทียบอย่างไร", ["50 กับ 20", "ค่าต่อวันหรือต่อกะ", "ใช้เฉพาะเดือนใหม่"]], ["ช่วงความเชื่อมั่นของความต่างคือ −2 ถึง 9 จุดร้อยละ สรุปอย่างไร", ["ดีขึ้นแน่นอน", "แย่ลง", "ข้อมูลยังไม่พอสรุปว่าต่างกัน"]], ["เริ่มมาตรการในเดือนที่แย่ที่สุดของปี เดือนถัดไปดีขึ้น ควรระวังเรื่องใด", ["ค่าถอยกลับสู่ค่าเฉลี่ย", "ตัวหารเป็น 0", "ข้อมูลซ้ำ"]]], "3-2": [["มาตรการใดพึ่งความจำของคนน้อยที่สุด", ["ป้ายเตือน", "เครื่องหยุดเองเมื่อรหัสไม่ตรง", "อบรมซ้ำทุกเดือน"]], ["ลงทุน 90,000 บาท ผลสุทธิเดือนละ 15,000 บาท คืนทุนกี่เดือน", ["6", "5", "7.5"]], ["พนักงานประหยัดเวลาได้ 10 ชั่วโมงต่อเดือน แต่บริษัทจ่ายค่าแรงเท่าเดิม ควรรายงานอย่างไร", ["เป็นเงินที่ลดได้ทันที", "ไม่ต้องรายงาน", "เป็นเวลาที่ว่างขึ้น แยกจากเงินที่ลดจริง"]]], "3-3": [["หัวเรื่องใดเหมาะกับผู้บริหาร", ["สรุปผลไตรมาส 3", "เวลารอลดจาก 45 เหลือ 30 นาที แต่คลังทำงานเพิ่มกะละ 1 ชั่วโมง", "กราฟเวลารอ"]], ["ค่าเปลี่ยนจาก 10% เป็น 8% ข้อใดถูก", ["ลดลง 2 จุดร้อยละ", "ลดลง 2% ของค่าเดิม", "ลดลง 80%"]], ["กราฟแท่งควรเริ่มแกนที่ใด", ["ค่าต่ำสุดของข้อมูล", "ค่าเฉลี่ย", "0"]]], "3-4": [["ข้อใดเป็นเงื่อนไขหยุดที่ชัดเจน", ["หยุดเมื่อไม่ดี", "หยุดเมื่อของเสียเกิน 5% ติดกัน 2 กะ", "หยุดเมื่อทีมเห็นควร"]], ["ไม่ทราบคำตอบของผู้บริหาร ควรทำอย่างไร", ["บอกว่าไม่ทราบ และระบุว่าจะตรวจจากที่ใด", "ประมาณตัวเลขให้", "เปลี่ยนเรื่อง"]], ["ขั้น Check ของ PDCA ทำอะไร", ["เลือกหัวข้อ", "ประกาศมาตรฐาน", "เทียบผลกับค่าฐานและดูผลข้างเคียง"]]]};

function cell(el){const c=CELLS[el.dataset.cell],st=document.createElement('div');el.className='rcell';
 el.innerHTML=`<div class="bar"><span class="ttl">${esc(el.dataset.title)}</span><button class="run">▶ ${c.btn||'คำนวณ'}</button><button class="rs">↺ คืนค่าเดิม</button></div><div class="params ${c.wide?'wide':c.qz?'qz':''}">${c.ui(el)}</div><div class="out" aria-live="polite"></div>`;
 const box=$('.params',el),o=$('.out',el),init=box.innerHTML,vals=()=>{const p={};$$('[data-p]',el).forEach(i=>p[i.dataset.p]=i.value);return p};
 const lazy=c.lazy||['hist','pareto','imr','scatter','compare'].includes(el.dataset.cell);let open=!lazy;
 const go=first=>{const p=vals();if(c.pre)c.pre(el,p);if(!open){o.innerHTML='<p class="hint">คำนวณใน Excel ก่อน แล้วกด ▶ คำนวณ เพื่อตรวจผล</p>';return}c.run(o,p,first,el)};
 box.addEventListener('input',e=>{const u=e.target.parentElement.querySelector('output');if(u)u.textContent=e.target.value;if(!c.btn)go()});
 $('.run',el).onclick=()=>{open=true;go()};$('.rs',el).onclick=()=>{box.innerHTML=init;release();open=!lazy;go(true)};go(true)}
/* ---------- ช่องกรอกที่บันทึกอัตโนมัติ ---------- */
const fit=t=>{t.style.height='auto';t.style.height=Math.max(t.scrollHeight+2,t.classList.contains('cellin')?38:44)+'px'};
function bind(root){$$('[data-k]',root).forEach(e=>{const v=store.get(e.dataset.k);if(v!==null){if(e.type==='checkbox')e.checked=v==='1';else e.value=v}if(e.tagName==='TEXTAREA')fit(e)});prog()}
document.addEventListener('input',e=>{const t=e.target,k=t.dataset&&t.dataset.k;if(!k)return;const v=t.type==='checkbox'?(t.checked?'1':''):t.value;store.set(k,v);$$(`[data-k="${CSS.escape(k)}"]`).forEach(x=>{if(x!==t){if(x.type==='checkbox')x.checked=v==='1';else x.value=v}});if(t.tagName==='TEXTAREA')fit(t);prog();if(t.closest('#dashboard,#report'))window.dispatchEvent(new Event('dash'))});
function prog(){$$('details.ws').forEach(d=>{const a=$$('[data-k]',d).filter(x=>!/^g:/.test(x.dataset.k)),n=a.filter(x=>x.type==='checkbox'?x.checked:x.value.trim()).length;$('.pg',d).textContent=`กรอกแล้ว ${n}/${a.length}`})}
function say(btn,m){const o=btn.dataset.o||(btn.dataset.o=btn.textContent);btn.textContent=m;setTimeout(()=>btn.textContent=o,1800)}
async function copy(t,btn){try{await navigator.clipboard.writeText(t);say(btn,'คัดลอกแล้ว')}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}a.remove();say(btn,ok?'คัดลอกแล้ว':'คัดลอกไม่ได้')}}
function plain(n){ // ใบงาน -> ข้อความ
 const L=[];const val=e=>e.type==='checkbox'?(e.checked?'[x]':'[ ]'):(e.value.trim()||'—');
 const walk=x=>{let s='';x.childNodes.forEach(c=>{if(c.nodeType===3)s+=c.textContent;else if(c.matches?.('[data-k]'))s+=val(c);else if(c.matches?.('button,.aib,select:not([data-k])'))s+='';else s+=walk(c)});return s};
 $$('h2,h3,p,li,tr',n).forEach(e=>{if(e.closest('tr')&&e.tagName!=='TR')return;if(e.closest('li')&&e.tagName==='P')return;L.push(e.tagName==='TR'?[...e.cells].map(c=>walk(c).trim()).join(' | '):(/^H/.test(e.tagName)?'\n':'')+walk(e).trim())});return L.join('\n').trim()}
async function save(name,data){const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data])),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),9e3)}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='copyws')copy(plain(b.closest('details').querySelector('.wsb')),b);
 if(a==='clearws'){if(b.dataset.sure){$$('[data-k]',b.closest('details')).forEach(x=>{if(/^g:/.test(x.dataset.k))return;store.set(x.dataset.k,null);if(x.type==='checkbox')x.checked=false;else x.value='';if(x.tagName==='TEXTAREA')fit(x)});delete b.dataset.sure;b.textContent='ล้างคำตอบ';prog()}else{b.dataset.sure=1;b.textContent='กดอีกครั้งเพื่อล้าง';setTimeout(()=>{if(b.dataset.sure){delete b.dataset.sure;b.textContent='ล้างคำตอบ'}},3500)}}
 if(a==='print')window.print();
 if(a==='exp')save('คำตอบใบงาน.json',new Blob([JSON.stringify(store.all(),null,1)],{type:'application/json'}),b);
 if(a==='copyrep')copy(plain($('#reppv')),b);
 if(a==='file'){e.preventDefault();const o=b.textContent;b.textContent='กำลังเตรียมไฟล์…';try{const r=await fetch(b.dataset.u);if(!r.ok)throw 0;const bl=await r.blob();b.textContent=o;await save(b.dataset.n,bl,b)}catch(x){b.textContent=o;say(b,'ดาวน์โหลดไม่ได้')}}});
document.addEventListener('change',e=>{if(e.target.id!=='impf'||!e.target.files[0])return;const r=new FileReader();r.onload=()=>{const m=$('#impm');try{const o=JSON.parse(r.result);if(!o||typeof o!=='object'||Array.isArray(o))throw 0;let n=0;Object.entries(o).forEach(([k,v])=>{if(typeof v==='string'){store.set(k,v);n++}});m.textContent=`นำเข้าแล้ว ${n} ช่อง`;bind(document)}catch(x){m.textContent='ไฟล์นี้ไม่ใช่ไฟล์คำตอบของเว็บนี้'}};r.readAsText(e.target.files[0])});
/* ---------- เปิดไฟล์ตามเวลาอบรม (ใช้เวลาของเซิร์ฟเวอร์ ถ้าอ่านไม่ได้ใช้เวลาเครื่อง) ---------- */
let skew=null;
const opened=f=>!REL[f]||skew!==null&&Date.now()+skew>=Date.parse(REL[f]);
function release(){$$('.rel').forEach(s=>{if(!opened(s.dataset.f))return;const a=document.createElement('a'),u='files/'+s.dataset.f+'.xlsx';a.href=u;a.download=s.dataset.n;a.dataset.act='file';a.dataset.u=u;a.dataset.n=s.dataset.n;a.textContent=s.dataset.n;s.replaceWith(a)});
 $$('[data-cell=hunt] [data-p=set] option').forEach(o=>{const f={clean:'set1_clean',nov:'set2_student'}[o.value],k=f&&!opened(f);o.disabled=!!k;o.hidden=!!k})}
if(Object.keys(REL).length){fetch('favicon.svg',{method:'HEAD',cache:'no-store'}).then(r=>{const d=Date.parse(r.headers.get('date'));skew=d?d-Date.now():0;release()}).catch(()=>{skew=0;release()});setInterval(release,2e4)}
/* ---------- ผู้ช่วย AI ---------- */
const TEACH=P.includes('teach');
function fillAI(){$$('mark[data-from]').forEach(m=>{const v=(store.get(m.dataset.from)||'').trim();m.textContent=v||'[คำตอบของฉัน]'});const d=store.get('g:dept');$$('mark[data-dept]').forEach(m=>m.textContent=d?'แผนก'+d+'ในโรงงานอาหาร':'โรงงานอาหารทั่วไป');const o=$('#pbo');if(o)o.innerText=$('#pbk').value+'\nเรื่อง: '+($('#pbt').value.trim()||'[เรื่อง]')+($('#pbd').value.trim()?'\nข้อมูลสมมติ: '+$('#pbd').value.trim():'')+'\nตอบเป็นภาษาไทยให้กระชับและเข้าใจง่าย'}
function wsText(box){const w=box.closest('.wsb');if(!w)return'';const b4=x=>box.compareDocumentPosition(x)&2,L=[];let n=0;
 [...w.children].forEach(c=>{if(!b4(c)||c.matches('.ai'))return;if(c.matches('table')){const r=[...c.rows].filter(t=>$$('[data-k]',t).some(x=>x.value.trim()));if(r.length){n+=r.length;L.push([...c.rows[0].cells].map(t=>t.textContent.trim()).join(' | '));r.forEach(t=>L.push([...t.cells].map(q=>{const i=$('[data-k]',q);return i?i.value.trim()||'—':q.textContent.trim()}).join(' | ')))}}
  else $$('p,li',c).concat(c.matches('p')?[c]:[]).forEach(q=>{const i=$$('input[data-k]:not([type=checkbox])',q);if(!i.length||/^(ชื่อ|ทีม|คู่ที่|กลุ่ม|บริษัท):/.test(q.textContent.trim()))return;if(i.some(x=>x.value.trim())){n++;L.push(q.textContent.replace(/\s+/g,' ').trim()+' '+i.map(x=>x.value.trim()).join(' / '))}})});return n?L.join('\n'):''}
function aiPrompt(box){const s=$('.pr',box),c=s.cloneNode(true);let need=null;
 const w=$$('mark',c);for(const m of w){if(m.dataset.from&&!(store.get(m.dataset.from)||'').trim())need=need||$(`textarea[data-k="${CSS.escape(m.dataset.from)}"]`);if(m.dataset.ws){const t=wsText(box);if(t)m.textContent='\n'+t;else need=need||$('[data-k]',box.closest('.wsb').querySelector('table.wt,ol')||box.closest('.wsb'))}}
 if(s.id==='pbo'&&!$('#pbt').value.trim())need=$('#pbt');
 $$('br',c).forEach(x=>x.replaceWith('\n'));return{t:c.textContent.replace(/ +\n/g,'\n').trim(),need:TEACH?null:need}}
function copySync(t){const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;opacity:0';document.body.append(a);a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy')}catch(_){}a.remove();return ok}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ai]');if(!b)return;const box=b.closest('.ai,.aix'),m=$('.aim',box),{t,need}=aiPrompt(box),tell=(x,bad)=>{m.textContent=x;m.className='aim'+(bad?' err':' ok')};
 if(need){e.preventDefault();tell('เขียนคำตอบของตนเองก่อน แล้วจึงถาม AI',1);need.focus();return}
 if(/\S+@\S+\.\S+|\d{9,}|0\d{1,2}[- ]\d{3}[- ]\d{3,4}|\d-\d{4}-\d{5}/.test(t)){e.preventDefault();tell('พบอีเมลหรือเลขยาวคล้ายข้อมูลส่วนบุคคล ลบออกก่อน',1);return}
 const ok=copySync(t);if(!ok&&navigator.clipboard)navigator.clipboard.writeText(t).catch(()=>{});tell(b.dataset.ai==='1'?'คัดลอกแล้ว วางในช่องแชต (Ctrl+V)':'คัดลอกแล้ว')});
document.addEventListener('input',fillAI);document.addEventListener('change',e=>{if(e.target.id==='impf')setTimeout(fillAI,400)});
/* ---------- Dashboard ---------- */
function dash(){const E=$('#dashboard');if(!E)return;const v=k=>($(`[data-k="d:${k}"]`)||{}).value||'',K=KPI[v('k')||'plan'],ln=v('ln'),sh=v('sh'),d0=v('from')||'2026-11-01',ok=(d,s,l)=>(!ln||l===ln)&&(!sh||s===sh),R=K.rows().filter(r=>ok(r.d,r.sh,r.ln)),A=R.filter(r=>r.d<'2026-11-01'),B=R.filter(r=>r.d>=d0),x=rate(K,A),y=rate(K,B),tg=v('t')===''?NaN:+v('t'),dg=K.u==='%'?1:2,hit=Number.isFinite(tg)?(K.up?y>=tg:y<=tg):null;
 $('#dh').textContent=v('h')||'เขียนหัวเรื่องที่บอกข้อสรุปในช่องด้านบน';$('#ds').textContent=[v('team'),K.t,ln||'ทั้งสองไลน์',sh||'ทั้งสองกะ','ข้อมูลจำลอง'].filter(Boolean).join(' · ');
 $('#dc').innerHTML=[['ค่าฐาน ก.ย.–ต.ค.',f(x,dg)],[`ตั้งแต่ ${thd(d0)}`,f(y,dg)],['ส่วนต่าง',(y>x?'+':'')+f(y-x,dg)],[Number.isFinite(tg)?`เป้าหมาย ${tg}`:'เป้าหมาย',hit===null?'ยังไม่ระบุ':`<span class="${hit?'ok':'err'}">${hit?'ถึงเป้า':'ยังไม่ถึงเป้า'}</span>`]].map(c=>`<div><small>${c[0]}</small><b>${c[1]}</b></div>`).join('');
 const s=[{name:'ค่าจริง',v:WL.map((_,i)=>rate(K,R.filter(r=>wk(r.d)===i))),c:C1,dots:1,w:2.4},{name:'ค่าฐาน',v:WL.map(()=>x),c:CG,dash:1}];if(Number.isFinite(tg))s.push({name:'เป้าหมาย',v:WL.map(()=>tg),c:'var(--err)',dash:1});
 plot($('#d1'),lines(s,WL,{yt:'แนวโน้มรายสัปดาห์ ('+K.u+')',label:'แนวโน้มรายสัปดาห์'}));
 const q=sh?[sh]:[DAY,NIGHT];plot($('#d2'),gbars(q,[{name:'ค่าฐาน',c:'var(--muted)',v:q.map(z=>rate(K,A.filter(r=>r.sh===z)))},{name:'ช่วงใหม่',c:C1,v:q.map(z=>rate(K,B.filter(r=>r.sh===z)))}],{yt:'เปรียบเทียบตามกะ ('+K.u+')',h:270,label:'เปรียบเทียบตามกะ'}));
 const ca=K.cause(r=>ok(r[0],r[1],r[2]),ok);$('#d3').innerHTML=K.cn?`<h3>${K.cn}</h3><p class="hint">รวมกันยายน–พฤศจิกายน 2569${v('k')==='comp'?' (พบเฉพาะชุดที่ 1)':''}</p>`+hbars(ca,{unit:K.cu,name:'รายการ'}):'<h3>สาเหตุ</h3><p class="hint">ตัวชี้วัดนี้ไม่มีข้อมูลสาเหตุ</p>';
 $('#d4').innerHTML=[['ข้อค้นพบ',v('f')],['ผลต่อฝ่ายอื่น',v('e')],['ข้อเสนอ',v('r')],['ข้อจำกัด',v('l')]].map(z=>`<h3>${z[0]}</h3><p>${esc(z[1])||'<span class="hint">ยังไม่กรอก</span>'}</p>`).join('');rep()}
function rep(){const E=$('#reppv');if(!E)return;const v=(k,p)=>{const x=($(`[data-k="r:${k}"]`)||{}).value;return x&&x.trim()?esc(x):`<span class="ph">[${p}]</span>`};
 E.innerHTML=`<h2>${v('h','หัวเรื่องที่บอกข้อสรุป พร้อมตัวเลขหลัก 1 ตัว')}</h2><p>เสนอ: ${v('to','ผู้บริหารหรือหน่วยงาน')} · จัดทำโดย: ${v('by','ทีม')} · วันที่: 13 มกราคม 2570 · ที่มา: ข้อมูลจำลองของหลักสูตร</p><p><b>เรื่องที่ขอให้ตัดสินใจ:</b> ${v('ask','มาตรการ ขอบเขต และวันที่เริ่ม')}</p><h3>สถานการณ์</h3><p>${v('sit','ตัวชี้วัด ค่าปัจจุบัน และเป้าหมาย')}</p><h3>ข้อค้นพบ</h3><ol><li>${v('f1','ข้อเท็จจริงพร้อมตัวเลข')}</li><li>${v('f2','ข้อเท็จจริงพร้อมตัวเลข')}</li><li>${v('f3','ผลกระทบต่อฝ่ายอื่น')}</li></ol><h3>ข้อเสนอและผลที่คาด</h3><p>${v('rec','มาตรการและผู้รับผิดชอบ')}</p><p><b>ผลที่คาด (ต่ำ / กลาง / สูง):</b> ${v('ben','ตัวเลข 3 กรณี')}</p><p><b>ค่าใช้จ่าย:</b> ${v('cost','บาท')}</p><p><b>ความเสี่ยงและเงื่อนไขที่ต้องหยุด:</b> ${v('risk','ความเสี่ยงและเงื่อนไข')}</p><p><b>ข้อจำกัด:</b> ${v('lim','สิ่งที่ข้อมูลยังตอบไม่ได้')}</p>`}
window.addEventListener('dash',dash);
/* ---------- ตารางคะแนน ---------- */
function score(){const t=$('#sc');if(!t)return;$$('tbody tr',t).forEach(r=>{const i=$$('input',r),v=i.map(x=>x.value===''?null:+x.value),bad=i.some((x,k)=>v[k]!==null&&(v[k]<0||v[k]>+x.max)),full=v.every(x=>x!==null),s=v.reduce((a,b)=>a+(b||0),0);$('.sum',r).textContent=v.some(x=>x!==null)?f(s,0):'';const e=$('.res',r);e.textContent=bad?'คะแนนเกินช่วง':!full?(v.some(x=>x!==null)?'ยังไม่ครบ':''):s>=60?'ผ่าน':'ไม่ผ่าน';e.className='res '+(bad||(full&&s<60)?'err':full?'ok':'')})}
document.addEventListener('input',e=>{if(e.target.closest('#sc'))score()});
document.addEventListener('click',e=>{if(e.target.id==='sccopy')copy([...$('#sc').rows].map(r=>[...r.cells].map(c=>c.querySelector('input')?c.querySelector('input').value:c.textContent).join('\t')).join('\n'),e.target)});
document.addEventListener('input',e=>{if(e.target.id!=='mf')return;const q=e.target.value.trim();$$('#mt tbody tr').forEach(r=>r.hidden=q&&!r.textContent.includes(q))});
/* ---------- ส่งคำตอบ ---------- */
const COL=!!EP&&!TEACH,CP='cmc-col:';
const cs={get(k,d){try{const v=localStorage.getItem(CP+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{v===null?localStorage.removeItem(CP+k):localStorage.setItem(CP+k,JSON.stringify(v))}catch(e){}}};
const PERS=k=>/^(m:|af:|ai:|wb21:)/.test(k),TEAMW=i=>i[0]==='w'&&i!=='w:2.1';
const unit=(i,c=cs.get('code',''))=>TEAMW(i)?c.slice(0,2):c,rkey=(i,c)=>'r:'+unit(i,c)+':'+i;
let busy=false,fails=0,timer=0;
async function post(o,ms=45000){const a=new AbortController(),t=setTimeout(()=>a.abort(),ms);try{const r=await fetch(EP,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o),signal:a.signal,redirect:'follow'});return JSON.parse(await r.text())}finally{clearTimeout(t)}}
function resHTML(x){
 const mk=o=>o?'<b class="ok">ถูก</b>':'<b class="err">ยังไม่ถูก</b>',o=[];
 if(x.m){o.push(`<p><b>ถูก ${x.n} จาก ${x.m} ช่อง</b> ส่งครั้งที่ ${x.t}${x.show?'':` แก้แล้วส่งใหม่ได้อีก ${x.left} ครั้ง`}</p>`);
  o.push(`<ul>${x.r.map(r=>`<li>${esc(r[2])}: ${mk(r[1])}${r[3]?` (${esc(r[3])})`:''}${x.show&&r[4]!==undefined&&r[4]!==''&&(!r[1]||x.item[0]==='q')?` <span>คำตอบที่ถูก: ${esc(r[4])}</span>`:''}</li>`).join('')}</ul>`)}
 else o.push('<p><b class="ok">บันทึกแล้ว</b> ผู้สอนเป็นผู้ตรวจข้อนี้</p>');
 if(x.m&&x.item[0]==='w')o.push('<p class="hint">ช่องข้อความอื่น ผู้สอนเป็นผู้ตรวจ</p>');
 if(x.empty&&x.item[0]==='w')o.push(`<p class="hint">ยังมีช่องข้อความว่าง ${x.empty} ช่อง</p>`);
 return o.join('')}
function paint(){if(!COL)return;const c=cs.get('code',''),Q=cs.get('q',[]);
 $$('.snd').forEach(s=>{const i=s.dataset.item,x=c&&cs.get(rkey(i),null),q=Q.find(y=>y.item===i&&y.code===c),m=$('.sm',s);
  if(!m.dataset.hold)m.textContent=q?'รอส่ง ระบบจะส่งให้อัตโนมัติ':x&&x.at?'ส่งล่าสุด '+x.at:'';$('.sr',s).innerHTML=x?resHTML(x):'';
  const box=s.closest('.try,.ws,.rcell');if(box&&i[0]!=='q')$$('[data-k]',box).forEach(e=>{const r=x&&x.r&&x.r.find(z=>z[0]===e.dataset.k);e.classList.toggle('good',!!r&&!!r[1]);e.classList.toggle('bad',!!r&&!r[1])})});
 const b=$('#colbox');if(b){$('b',b).textContent=c?'รหัส '+c:'ยังไม่ได้ใส่รหัส';$('span',b).textContent=Q.length?`รอส่ง ${Q.length} รายการ`:c?'ส่งครบแล้ว':'ใส่รหัสก่อนส่งคำตอบ';$('button',b).textContent=c?'เปลี่ยนรหัส':'ใส่รหัส'}}
function hold(item,t,bad){const s=$(`.snd[data-item="${CSS.escape(item)}"] .sm`);if(!s)return;s.textContent=t;s.className='sm'+(bad?' err':'');s.dataset.hold=1;clearTimeout(s._t);s._t=setTimeout(()=>{delete s.dataset.hold;s.className='sm';paint()},6000)}
async function pump(){clearTimeout(timer);if(busy||!COL)return;const Q=cs.get('q',[]);if(!Q.length){paint();return}busy=true;const j=Q[0];let x=null;
 try{x=await post({a:'send',...j})}catch(e){}
 busy=false;
 if(x&&(x.ok||!x.retry)){fails=0;cs.set('q',cs.get('q',[]).filter(y=>y.sid!==j.sid));
  if(x.ok){x.at=new Date().toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'})+' น.';cs.set(rkey(j.item,j.code),x)}
  paint();if(!x.ok)hold(j.item,x.err||'ส่งไม่ได้',1);timer=setTimeout(pump,50)}
 else{fails++;const q=cs.get('q',[]);if(q.length>1)cs.set('q',q.slice(1).concat(q[0]));paint();timer=setTimeout(pump,Math.min(60000,1500*2**Math.min(fails,5))*(.5+Math.random()))}}
function send(item,v,n0,btn){
 if(!cs.get('code','')){ask(()=>send(item,v,n0,btn));return}
 if(!Object.values(v).some(x=>String(x).trim())){hold(item,'เขียนคำตอบก่อน',1);return}
 if(/\S+@\S+\.\S+|\d{9,}|0\d{1,2}[- ]\d{3}[- ]\d{3,4}|\d-\d{4}-\d{5}/.test(Object.values(v).join('\n'))){hold(item,'พบอีเมลหรือเลขยาวคล้ายข้อมูลส่วนบุคคล ลบออกก่อน',1);return}
 if(n0&&!btn.dataset.sure){btn.dataset.sure=1;hold(item,`ยังไม่ได้ตอบ ${n0} ช่อง กด “ส่งคำตอบ” อีกครั้งถ้าต้องการส่ง`,1);setTimeout(()=>delete btn.dataset.sure,6000);return}
 delete btn.dataset.sure;const c=cs.get('code',''),q=cs.get('q',[]);
 if(q.some(y=>y.item===item&&y.code===c)){hold(item,'รายการก่อนหน้ากำลังส่ง รอสักครู่',1);return}
 q.push({sid:'s'+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12)),code:c,item,v,topic:store.get('g:topic')||''});cs.set('q',q);
 if(!cs.get('q',[]).length){hold(item,'เบราว์เซอร์นี้บันทึกคิวไม่ได้ ใช้เบราว์เซอร์อื่น',1);return}
 const s=btn.closest('.snd');if(s){const m=$('.sm',s);delete m.dataset.hold;m.className='sm'}paint();fails=0;pump()}
function setCode(c){const o=cs.get('code','');if(o===c)return;const a=store.all(),S={};
 if(o){Object.keys(a).filter(PERS).forEach(k=>{S[k]=a[k];store.set(k,null)});cs.set('snap:'+o,S);Object.entries(cs.get('snap:'+c,{})).forEach(([k,v])=>store.set(k,v))}
 cs.set('code',c);if(!store.get('g:team')||(o&&o[1]!==c[1]))store.set('g:team',c[1]);cur='';const y=scrollY,open=$$('details.mod[open]',main).map(d=>d.id);route();open.forEach(i=>{const d=document.getElementById(i);if(d)d.open=true});scrollTo(0,y);pump()}
function ask(then){let d=$('#coldlg');if(!d){d=document.createElement('dialog');d.id='coldlg';document.body.append(d)}const c=cs.get('code',''),op=(n,p,v)=>'<option value="">เลือก</option>'+Array.from({length:n},(_,i)=>{const x=p(i+1);return`<option value="${x}" ${x===v?'selected':''}>${i+1}</option>`}).join('');
 d.innerHTML=`<form method="dialog"><h2>รหัสผู้เรียน</h2><div class="form two"><label>ทีม<select id="ct" required>${op(8,i=>'T'+i,c.slice(0,2))}</select></label><label>คนที่<select id="cn" required>${op(12,i=>String(i).padStart(2,'0'),c.slice(3))}</select></label></div><p class="hint">ใช้เลขที่ผู้สอนแจ้ง ใช้รหัสของตนเองทุกครั้ง ใบงานนับเป็นงานทีม ยกเว้นใบงาน 2.1</p><div class="callout"><b>ข้อมูลที่เก็บ</b><br>เมื่อกด “ส่งคำตอบ” ระบบเก็บรหัส คำตอบ ผลตรวจ และเวลาไว้ใน Google Sheets ของผู้สอน ใช้ติดตามการเรียนเท่านั้น และจะลบภายใน 28 กุมภาพันธ์ 2570 ถ้าไม่กดส่ง คำตอบจะอยู่ในเครื่องนี้เท่านั้น<br>ห้ามใส่ชื่อคน ชื่อลูกค้า หรือข้อมูลจริงของบริษัท</div><div class="act"><button value="ok" id="cok">บันทึกรหัส</button><button value="no" formnovalidate>ยกเลิก</button></div></form>`;
 d.onclose=()=>{if(d.returnValue!=='ok')return;const t=$('#ct').value,n=$('#cn').value;if(!t||!n)return;setCode(t+'-'+n);if(then)setTimeout(then,60)};d.returnValue='';d.showModal()}
async function mine(btn){const c=cs.get('code','');if(!c){ask(()=>mine(btn));return}const o=$('#myout');o.innerHTML='<p>กำลังอ่านผล…</p>';let x=null;for(let i=0;i<4&&!(x&&x.ok);i++){try{x=await post({a:'my',code:c},20000)}catch(e){}if(!(x&&x.ok))await new Promise(r=>setTimeout(r,1500))}
 if(!x||!x.ok){o.innerHTML='<p class="err">อ่านผลไม่ได้ ลองใหม่อีกครั้ง</p>';return}const E=Object.values(x.marks),S=['ต้องแก้ไข','ผ่านบางส่วน','ผ่าน'];
 o.innerHTML=E.length?tbl(['ข้อ','ผล','ความเห็นผู้สอน'],E.sort((a,b)=>a[0]<b[0]?-1:1).map(r=>[esc(r[0]),S[+r[1]]||'',esc(r[2])])):'<p>ยังไม่มีผลตรวจจากผู้สอน</p>'}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=send],[data-act=code],[data-act=mine]');if(!b||!COL)return;if(b.dataset.act==='code'){ask();return}if(b.dataset.act==='mine'){mine(b);return}
 const s=b.closest('.snd'),item=s.dataset.item,v={};let n0=0;
 if(item[0]==='q'){const el=s.closest('.rcell'),k=item.slice(2).replace('.','-');QUIZ[k].forEach((_,i)=>{const c=$(`input[name="${k}-${i}"]:checked`,el);if(c)v['q'+(i+1)]=c.value;else n0++})}
 else{const box=s.closest('.try')||s.closest('.ws'),P0=item[0]==='m'?/^(m|af):/:/^wb/;$$('[data-k]',box).forEach(x=>{const k=x.dataset.k;if(!P0.test(k)||k==='wb21:1')return;const y=x.type==='checkbox'?(x.checked?'1':''):x.value;if(y.trim())v[k]=y;else if(k.startsWith('af:')||k.startsWith('wb')&&!k.includes(':ai')&&x.type!=='checkbox')n0++});}
 send(item,v,n0,b)});
if(COL){
 CELLS.quiz.ui=el=>QUIZ[el.dataset.q].map((q,i)=>`<fieldset><legend>${i+1}. ${q[0]}</legend>${q[1].map((a,j)=>`<label><input type="radio" name="${el.dataset.q}-${i}" value="${j}"> ${a}</label>`).join('')}</fieldset>`).join('');
 CELLS.quiz.run=(o,p,first,el)=>{if(first){$('.run',el).hidden=true;o.innerHTML=`<div class="snd" data-item="q:${el.dataset.q.replace('-','.')}"><button data-act="send">ส่งคำตอบ</button><span class="sm" role="status"></span><div class="sr"></div></div>`;paint()}};
 const en=$('#engine'),bx=document.createElement('div');bx.id='colbox';bx.innerHTML='<b></b><span></span><button data-act="code"></button>';en?en.after(bx):$('.side').append(bx);
 addEventListener('online',()=>{fails=0;pump()});addEventListener('storage',paint);setTimeout(pump,800)}

/* ---------- เส้นทาง ---------- */
const SITE=document.title,main=$('#main'),pages=$$('template[data-page]').map(t=>t.dataset.page);let cur='';
function route(){const h=(location.hash||'#home').slice(1),m=h.match(/^s([123])-\d[A-E]?$/),p=m?'day'+m[1]:pages.includes(h)?h:'home';
 if(p!==cur){cur=p;main.innerHTML='';main.append($(`template[data-page="${p}"]`).content.cloneNode(true));$$('.cell',main).forEach(cell);if(window.top!==window.self)$$('[data-act=print]',main).forEach(x=>x.remove());bind(main);release();fillAI();dash();paint();if(TEACH&&p==='res')resLoad();$$('#nav a').forEach(a=>{const on=a.getAttribute('href')==='#'+p;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')})}
 document.title=p==='home'?SITE:$('h1',main).textContent+' — '+SITE;
 const t=m&&document.getElementById(h);if(t&&t.tagName==='DETAILS')t.open=true;t?t.scrollIntoView():window.scrollTo(0,0)}
/* ---------- หน้าผลผู้เรียน ---------- */
let RS=null;
async function ask1(o){const k=$('#res').dataset.t;let x=null;for(let i=0;i<5;i++){try{x=await post({...o,key:k},45000);if(x.ok||!x.retry)return x}catch(e){}await new Promise(r=>setTimeout(r,1200*(i+1)))}return x||{ok:false,err:'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'}}
const pct=(a,b)=>b?f(a/b*100,0)+'%':'–',unitSort=(a,b)=>a<b?-1:1;
async function resLoad(){const o=$('#rsout');if(!o)return;$('#rsat').textContent='กำลังอ่าน…';const x=await ask1({a:'sum'});if(!$('#rsout'))return;if(!x.ok){$('#rsat').textContent=x.err||'อ่านไม่ได้';return}RS=x;$('#rsat').textContent='ข้อมูล ณ '+new Date().toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'})+' น.';resDraw()}
function resDraw(){const x=RS,o=$('#rsout');if(!x||!o)return;const U=Object.keys(x.units).sort(unitSort),I=Object.keys(x.items),agg=(u,p)=>{let a=0,b=0,m=0,n=0;Object.entries(x.units[u]||{}).forEach(([i,c])=>{if(i[0]!==p)return;a+=c[0];b+=c[1];m+=c[2];n++});return[a,b,m,n]};
 const ppl=U.filter(u=>u.length>2),W=I.filter(i=>i[0]==='w'),mk=(u,i)=>{const m=x.marks[u+'|'+i];return m?` <small>ให้ ${esc(m[0])}/2</small>`:''};
 const cell=(u,i)=>{const c=(x.units[u]||{})[i];return c?`<button class="lk" data-res="${i}">${c[2]?c[1]+'/'+c[2]:'ส่งแล้ว'}</button>${mk(u,i)}`:'–'},T=[1,2,3,4,5,6,7,8].map(t=>'T'+t),TW=W.filter(i=>x.items[i][2]==='t');
 o.innerHTML=`<p class="big">${ppl.length} คน ส่งคำตอบแล้ว</p><h2>ใบงานรายทีม</h2><p class="hint">ตัวเลขคือช่องที่ถูกจากช่องที่ตรวจอัตโนมัติ กดเพื่ออ่านคำตอบและให้คะแนน</p><div class="sx">${tbl(['ทีม',...TW.map(i=>i.slice(2))],T.map(t=>[t.slice(1),...TW.map(i=>cell(t,i))]))}</div>
<h2>รายบุคคล</h2>${ppl.length?`<div class="sx">${tbl(['รหัส','แบบทดสอบ ครั้งแรก','แบบทดสอบ หลังแก้','โมดูลที่ส่ง','โมดูล ครั้งแรก','โมดูล หลังแก้','ใบงาน 2.1'],ppl.map(u=>{const q=agg(u,'q'),m=agg(u,'m');return[u,pct(q[0],q[2]),pct(q[1],q[2]),m[3],pct(m[0],m[2]),pct(m[1],m[2]),cell(u,'w:2.1')]}))}</div>`:'<p>ยังไม่มีข้อมูล</p>'}
<h2>ข้อที่ผิดบ่อยในครั้งแรก</h2>${x.miss.length?`<div class="sx">${tbl(['ข้อ','ช่อง','ผิด','ส่ง','% ผิด'],x.miss.map(r=>[esc(r[0]),esc(r[1]),r[2],r[3],pct(r[2],r[3])]))}</div>`:'<p>ยังไม่มีข้อมูล</p>'}`;
 const s=$('#rsi');if(s&&s.options.length<2)s.innerHTML='<option value="">เลือกข้อ</option>'+I.map(i=>`<option value="${i}">${esc(x.items[i][0])}</option>`).join('')}
async function resItem(i){const o=$('#rsans');$('#rsi').value=i;if(!i){o.innerHTML='';return}o.innerHTML='<p>กำลังอ่าน…</p>';const x=await ask1({a:'ans',item:i});if(!x.ok){o.innerHTML=`<p class="err">${esc(x.err)}</p>`;return}
 o.innerHTML=`<h3>${esc(x.t)}</h3>`+(x.rows.length?x.rows.map(r=>{const R=Object.fromEntries(r.r),lab=[...x.f.map(a=>[a[0],a[1],a[2]]),...x.o.map(a=>[a[0],a[1]])],L=lab.filter(a=>r.v[a[0]]||a[0]in R);
  return`<details class="mod" open data-u="${esc(r.u)}" data-i="${esc(i)}"><summary><b>${esc(r.u)}</b><span>ส่งโดย ${esc(r.by)} ครั้งที่ ${r.t}${r.v.topic?' โจทย์ '+esc(r.v.topic):''}</span></summary><div class="mb"><table class="t"><tbody>${L.map(a=>`<tr><th>${esc(a[1])}</th><td>${esc(i[0]==='q'?'ตัวเลือกที่ '+(+r.v[a[0]]+1):r.v[a[0]]==='1'&&a[1][0]==='☐'?'ทำแล้ว':r.v[a[0]]||'—')}</td><td>${a[0]in R?(R[a[0]]?'<b class="ok">ถูก</b>':`<b class="err">ผิด</b> ${esc(a[2]||'')}`):''}</td></tr>`).join('')}</tbody></table><div class="act"><label>คะแนน <select class="ms"><option value="">เลือก</option>${['0 ต้องแก้ไข','1 ผ่านบางส่วน','2 ผ่าน'].map((t,k)=>`<option value="${k}" ${r.m&&+r.m[0]===k?'selected':''}>${t}</option>`).join('')}</select></label><input class="mc" maxlength="500" placeholder="ความเห็นถึงผู้เรียน" value="${esc(r.m?r.m[1]:'')}"><button data-res-save="1">บันทึกคะแนน</button><span class="sm" role="status"></span></div></div></details>`}).join(''):'<p>ยังไม่มีคำตอบ</p>')}
document.addEventListener('click',async e=>{if(!$('#res'))return;const l=e.target.closest('[data-res]');if(l){resItem(l.dataset.res);$('#rsi').scrollIntoView();return}if(e.target.id==='rsgo'){resLoad();return}
 const b=e.target.closest('[data-res-save]');if(!b)return;const d=b.closest('details'),m=$('.sm',d),s=$('.ms',d).value;if(s===''){m.textContent='เลือกคะแนนก่อน';return}b.disabled=true;m.textContent='กำลังบันทึก…';const x=await ask1({a:'mark',u:d.dataset.u,item:d.dataset.i,s,c:$('.mc',d).value});b.disabled=false;m.textContent=x.ok?'บันทึกแล้ว':x.err||'บันทึกไม่ได้';if(x.ok&&RS){RS.marks[d.dataset.u+'|'+d.dataset.i]=[s,$('.mc',d).value];resDraw()}});
document.addEventListener('change',e=>{if(e.target.id==='rsi')resItem(e.target.value)});
setInterval(()=>{if($('#res')&&$('#rsauto')&&$('#rsauto').checked&&!document.hidden)resLoad()},60000);
window.addEventListener('hashchange',route);route();
/* สถานะการบันทึกคำตอบ */
{const e=$('#engine'),x=$('#engineText');let ok=false;try{localStorage.setItem(P+'_t','1');ok=localStorage.getItem(P+'_t')==='1';localStorage.removeItem(P+'_t')}catch(_){}
 e.classList.add(ok?'ready':'fail');x.textContent=ok?'พร้อมใช้งาน บันทึกคำตอบอัตโนมัติ':'เบราว์เซอร์นี้บันทึกคำตอบไม่ได้'}
}
