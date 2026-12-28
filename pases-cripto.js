/* Cifrado de la lista de familias. El codigo del enlace es la llave:
   sin el codigo de una familia nadie puede leer su nombre ni sus pases. */
window.Pases=(()=>{
 const te=new TextEncoder(),td=new TextDecoder(),VUELTAS=120000;
 const b64=u=>btoa(String.fromCharCode(...u)),des=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),hex=u=>[...u].map(b=>b.toString(16).padStart(2,'0')).join('');
 const limpio=c=>String(c||'').toLowerCase().trim();
 async function llave(cod,sal){const m=await crypto.subtle.importKey('raw',te.encode(limpio(cod)),'PBKDF2',false,['deriveBits']);
  const b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode(sal),iterations:VUELTAS},m,384));
  return{id:hex(b.slice(0,16)),k:await crypto.subtle.importKey('raw',b.slice(16),'AES-GCM',false,['encrypt','decrypt'])}}
 return{limpio,
  nuevoCodigo(nombre){const A='abcdefghjkmnpqrstuvwxyz23456789',r=crypto.getRandomValues(new Uint8Array(6));
   const s=limpio(nombre).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(familia|fam\.?)\s+/,'').split(/[^a-z0-9]+/)[0]||'invitado';
   return s.slice(0,14)+'-'+[...r].map(x=>A[x%A.length]).join('')},
  async cifrar(familias,sal){sal=sal||b64(crypto.getRandomValues(new Uint8Array(12)));const lista=[];
   for(const f of familias){const{id,k}=await llave(f.c,sal),iv=crypto.getRandomValues(new Uint8Array(12));
    const plano=JSON.stringify({n:f.n,p:+f.p}).padEnd(96);            /* mismo largo: no delata el nombre */
    const x=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,te.encode(plano)));lista.push([id,b64(iv),b64(x)])}
   lista.sort((a,b)=>a[0]<b[0]?-1:1);return{v:1,sal,lista}},
  async abrir(cod,S){if(!limpio(cod)||!S||!S.lista||!crypto.subtle)return null;const{id,k}=await llave(cod,S.sal),e=S.lista.find(x=>x[0]===id);if(!e)return null;
   try{return JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:des(e[1])},k,des(e[2]))))}catch(_){return null}}}
})();
