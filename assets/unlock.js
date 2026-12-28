{
const S='cmc-teach-key',u8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),E=window.ENC,form=document.querySelector('#gate'),msg=document.querySelector('#msg'),btn=form.querySelector('button');
const ses={get(){try{return sessionStorage.getItem(S)}catch(e){return null}},set(v){try{v?sessionStorage.setItem(S,v):sessionStorage.removeItem(S)}catch(e){}}};
async function open(raw){
 const k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
 const o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u8(E.iv)},k,u8(E.ct))));
 const url=URL.createObjectURL(new Blob([u8(o.key)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
 const hb=URL.createObjectURL(new Blob([u8(o.hb)],{type:'application/pdf'}));
 document.body.innerHTML=o.html.replaceAll('files/instructor_key.xlsx',url).replaceAll('files/trainer_handbook.pdf',hb);
 const s=document.createElement('script');s.src='assets/app.js?v=3405ed2d';document.body.append(s);
 document.querySelector('#lock').onclick=()=>{ses.set(null);location.hash='';location.reload()};
}
form.addEventListener('submit',async e=>{e.preventDefault();btn.disabled=true;msg.className='hint';msg.textContent='กำลังตรวจรหัสผ่าน…';
 try{const p=document.querySelector('#pw').value.trim().toLowerCase(),m=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']),raw=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:u8(E.salt),iterations:E.n},m,256));
  await open(raw);ses.set(btoa(String.fromCharCode(...raw)))}
 catch(x){btn.disabled=false;msg.className='err';msg.textContent=window.isSecureContext?'รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่':'ต้องเปิดเว็บนี้ผ่าน https'}});
const k=ses.get();if(k)open(u8(k)).catch(()=>ses.set(null));
}
