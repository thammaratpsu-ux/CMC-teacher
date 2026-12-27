{
const P='cmc-teach-v1:';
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
imr:{ui:()=>sel('ln','ไลน์',[S,T],S)+sel('v','ตัวชี้วัด',[['y','% Yield'],['n','% NCP'],['ot','ชั่วโมงล่วงเวลา'],['dt','เวลาหยุดเครื่อง (นาที)']],'y'),run(o,p){const r=S1.filter(x=>x.ln===p.ln),x=r.map(q=>q[p.v]),mr=x.slice(1).map((v,i)=>Math.abs(v-x[i])),m=mean(x),M=mean(mr),u=m+2.66*M,l=m-2.66*M,bad=x.map(v=>v>u||v<l),lab=r.map(q=>+q.d.slice(8)+'/'+ +q.d.slice(5,7)),tip=r.map(q=>thd(q.d)+' '+q.sh),k=v=>x.map(()=>v);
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
function cell(el){const c=CELLS[el.dataset.cell],st=document.createElement('div');el.className='rcell';
 el.innerHTML=`<div class="bar"><span class="ttl">${esc(el.dataset.title)}</span><button class="run">▶ ${c.btn||'คำนวณ'}</button><button class="rs">↺ คืนค่าเดิม</button></div><div class="params ${c.wide?'wide':''}">${c.ui(el)}</div><div class="out" aria-live="polite"></div>`;
 const box=$('.params',el),o=$('.out',el),init=box.innerHTML,vals=()=>{const p={};$$('[data-p]',el).forEach(i=>p[i.dataset.p]=i.value);return p};
 const lazy=['hist','pareto','imr','scatter','compare'].includes(el.dataset.cell);let open=!lazy;
 const go=first=>{const p=vals();if(c.pre)c.pre(el,p);if(!open){o.innerHTML='<p class="hint">คำนวณใน Excel ก่อน แล้วกด ▶ คำนวณ เพื่อตรวจผล</p>';return}c.run(o,p,first,el)};
 box.addEventListener('input',e=>{const u=e.target.parentElement.querySelector('output');if(u)u.textContent=e.target.value;if(!c.btn)go()});
 $('.run',el).onclick=()=>{open=true;go()};$('.rs',el).onclick=()=>{box.innerHTML=init;open=!lazy;go(true)};go(true)}
/* ---------- ช่องกรอกที่บันทึกอัตโนมัติ ---------- */
const fit=t=>{t.style.height='auto';t.style.height=Math.max(t.scrollHeight+2,t.classList.contains('cellin')?38:44)+'px'};
function bind(root){$$('[data-k]',root).forEach(e=>{const v=store.get(e.dataset.k);if(v!==null){if(e.type==='checkbox')e.checked=v==='1';else e.value=v}if(e.tagName==='TEXTAREA')fit(e)});prog()}
document.addEventListener('input',e=>{const t=e.target,k=t.dataset&&t.dataset.k;if(!k)return;const v=t.type==='checkbox'?(t.checked?'1':''):t.value;store.set(k,v);$$(`[data-k="${CSS.escape(k)}"]`).forEach(x=>{if(x!==t){if(x.type==='checkbox')x.checked=v==='1';else x.value=v}});if(t.tagName==='TEXTAREA')fit(t);prog();if(t.closest('#dashboard,#report'))window.dispatchEvent(new Event('dash'))});
function prog(){$$('details.ws').forEach(d=>{const a=$$('[data-k]',d).filter(x=>!/^g:/.test(x.dataset.k)),n=a.filter(x=>x.type==='checkbox'?x.checked:x.value.trim()).length;$('.pg',d).textContent=`กรอกแล้ว ${n}/${a.length}`})}
function say(btn,m){const o=btn.dataset.o||(btn.dataset.o=btn.textContent);btn.textContent=m;setTimeout(()=>btn.textContent=o,1800)}
async function copy(t,btn){try{await navigator.clipboard.writeText(t);say(btn,'คัดลอกแล้ว')}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}a.remove();say(btn,ok?'คัดลอกแล้ว':'คัดลอกไม่ได้')}}
function plain(n){ // ใบงาน -> ข้อความ
 const L=[];const val=e=>e.type==='checkbox'?(e.checked?'[x]':'[ ]'):(e.value.trim()||'—');
 const walk=x=>{let s='';x.childNodes.forEach(c=>{if(c.nodeType===3)s+=c.textContent;else if(c.matches?.('[data-k]'))s+=val(c);else if(c.matches?.('button,select:not([data-k])'))s+='';else s+=walk(c)});return s};
 $$('h2,h3,p,li,tr',n).forEach(e=>{if(e.closest('tr')&&e.tagName!=='TR')return;if(e.closest('li')&&e.tagName==='P')return;L.push(e.tagName==='TR'?[...e.cells].map(c=>walk(c).trim()).join(' | '):(/^H/.test(e.tagName)?'\n':'')+walk(e).trim())});return L.join('\n').trim()}
async function save(name,data){const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data])),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),9e3)}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='copyprompt')copy(b.closest('blockquote').querySelector('p').textContent.replace(/^คำสั่ง:\s*/,'').replace(/^[“"]|[”"]$/g,''),b);
 if(a==='copyws')copy(plain(b.closest('details').querySelector('.wsb')),b);
 if(a==='clearws'){if(b.dataset.sure){$$('[data-k]',b.closest('details')).forEach(x=>{if(/^g:/.test(x.dataset.k))return;store.set(x.dataset.k,null);if(x.type==='checkbox')x.checked=false;else x.value='';if(x.tagName==='TEXTAREA')fit(x)});delete b.dataset.sure;b.textContent='ล้างคำตอบ';prog()}else{b.dataset.sure=1;b.textContent='กดอีกครั้งเพื่อล้าง';setTimeout(()=>{if(b.dataset.sure){delete b.dataset.sure;b.textContent='ล้างคำตอบ'}},3500)}}
 if(a==='print')window.print();
 if(a==='exp')save('คำตอบใบงาน.json',new Blob([JSON.stringify(store.all(),null,1)],{type:'application/json'}),b);
 if(a==='copyrep')copy(plain($('#reppv')),b);
 if(a==='file'){e.preventDefault();const o=b.textContent;b.textContent='กำลังเตรียมไฟล์…';try{const r=await fetch(b.dataset.u);if(!r.ok)throw 0;const bl=await r.blob();b.textContent=o;await save(b.dataset.n,bl,b)}catch(x){b.textContent=o;say(b,'ดาวน์โหลดไม่ได้')}}});
document.addEventListener('change',e=>{if(e.target.id!=='impf'||!e.target.files[0])return;const r=new FileReader();r.onload=()=>{const m=$('#impm');try{const o=JSON.parse(r.result);if(!o||typeof o!=='object'||Array.isArray(o))throw 0;let n=0;Object.entries(o).forEach(([k,v])=>{if(typeof v==='string'){store.set(k,v);n++}});m.textContent=`นำเข้าแล้ว ${n} ช่อง`;bind(document)}catch(x){m.textContent='ไฟล์นี้ไม่ใช่ไฟล์คำตอบของเว็บนี้'}};r.readAsText(e.target.files[0])});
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
/* ---------- เส้นทาง ---------- */
const SITE=document.title,main=$('#main'),pages=$$('template[data-page]').map(t=>t.dataset.page);let cur='';
function route(){const h=(location.hash||'#home').slice(1),m=h.match(/^s([123])-\d$/),p=m?'day'+m[1]:pages.includes(h)?h:'home';
 if(p!==cur){cur=p;main.innerHTML='';main.append($(`template[data-page="${p}"]`).content.cloneNode(true));$$('.cell',main).forEach(cell);if(window.top!==window.self)$$('[data-act=print]',main).forEach(x=>x.remove());bind(main);dash();score();$$('#nav a').forEach(a=>{const on=a.getAttribute('href')==='#'+p;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')})}
 document.title=p==='home'?SITE:$('h1',main).textContent+' — '+SITE;
 const t=m&&document.getElementById(h);t?t.scrollIntoView():window.scrollTo(0,0)}
window.addEventListener('hashchange',route);route();
/* สถานะการบันทึกคำตอบ */
{const e=$('#engine'),x=$('#engineText');let ok=false;try{localStorage.setItem(P+'_t','1');ok=localStorage.getItem(P+'_t')==='1';localStorage.removeItem(P+'_t')}catch(_){}
 e.classList.add(ok?'ready':'fail');x.textContent=ok?'พร้อมใช้งาน บันทึกคำตอบอัตโนมัติ':'เบราว์เซอร์นี้บันทึกคำตอบไม่ได้'}
}
