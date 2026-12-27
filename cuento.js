/* =====================================================================
   EL CUENTO: todo lo que se toca.  Los datos estan en datos.js
   ===================================================================== */
(async function(){
'use strict';
const D=window.DATOS,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],B=document.body,QUIETO=matchMedia('(prefers-reduced-motion:reduce)').matches;
const guarda=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}},lee=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const Q=new URLSearchParams(location.search),texto=(s,t)=>{const e=$(s);if(e)e.textContent=t};
/* ?ahora=2027-03-20T19:00 deja ver como se vera la invitacion ese dia */
const brinco=Q.get('ahora')?new Date(Q.get('ahora')+'-07:00')-Date.now():0,ahora=()=>Date.now()+(brinco||0);
const INI=+new Date(D.fecha),FIN=+new Date(D.fin),TZ='America/Mazatlan';
const fmt=(o,d)=>new Intl.DateTimeFormat('es-MX',{timeZone:TZ,...o}).format(d),may=s=>s[0].toUpperCase()+s.slice(1);
const fechaLarga=(()=>{const p={};new Intl.DateTimeFormat('es-MX',{timeZone:TZ,weekday:'long',day:'numeric',month:'long',year:'numeric'}).formatToParts(INI).forEach(x=>p[x.type]=x.value);return may(p.weekday)+' '+p.day+' de '+p.month+' de '+p.year})();
const diaDe=t=>fmt({year:'numeric',month:'2-digit',day:'2-digit'},t),PASO=()=>ahora()>FIN,HOY=()=>!PASO()&&(ahora()>=INI||diaDe(ahora())===diaDe(INI));

/* ---- sobre: solo la primera vez (agrega ?sobre para verlo otra vez) ---- */
const vuelve=lee('xv-abierto')&&!Q.has('sobre')&&!Q.has('i');
if(!vuelve)B.classList.add('cerrado');
const cuento=$('#cuento'),sobre=$('#sobre');cuento.inert=!vuelve;

/* ---- datos en la pagina ---- */
$$('[data-d]').forEach(e=>{e.textContent=e.dataset.d==='fechaLarga'?fechaLarga:D[e.dataset.d]});
const mapaDe=o=>o.mapa||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(o.lugar+', '+o.dir.replace('#',''))+(o.lugarId?'&query_place_id='+o.lugarId:'');
const icono=i=>'<svg aria-hidden="true"><use href="#'+i+'"/></svg>';
async function copiar(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';B.append(x);x.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}x.remove();return ok}}
$$('[data-lugar]').forEach(c=>{const o=D[c.dataset.lugar];c.querySelector('h3').textContent=o.tipo;c.querySelector('.lugar').textContent=o.lugar;c.querySelector('.dir').textContent=o.dir;
 const f=document.createElement('div');f.className='fila';f.innerHTML='<a class="btn azul" target="_blank" rel="noopener">'+icono('i-mapa')+'Abrir mapa</a><button type="button" class="btn claro">'+icono('i-copia')+'<span aria-live="polite">Copiar dirección</span></button>';
 const a=f.firstChild,b=f.lastChild,s=b.querySelector('span');a.href=mapaDe(o);a.setAttribute('aria-label','Abrir mapa: '+o.lugar);
 b.onclick=async()=>{s.textContent=await copiar(o.lugar+', '+o.dir)?'Copiada':'No se pudo copiar';clearTimeout(b.t);b.t=setTimeout(()=>s.textContent='Copiar dirección',2200)};c.append(f)});
$$('[data-m]').forEach(a=>{const o=D[a.dataset.m];if(!o){a.hidden=true;return}a.href=mapaDe(o);a.querySelector('span').textContent=(o.hora?o.hora+', ':'')+o.lugar});
$('#ruta').href='https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(D.misa.lugar+', '+D.misa.dir.replace('#',''))+(D.misa.lugarId?'&origin_place_id='+D.misa.lugarId:'')+'&destination='+encodeURIComponent(D.recepcion.lugar+', '+D.recepcion.dir)+(D.recepcion.lugarId?'&destination_place_id='+D.recepcion.lugarId:'');
const nombres=(s,a)=>$(s).replaceChildren(...[].concat(a).flatMap((n,i)=>i?[document.createElement('br'),n]:[n]));nombres('#fPadres',D.padres);nombres('#fPadrinos',D.padrinos);nombres('#fCham',D.chambelan);

/* ---- marco de perlas de la portada ---- */
{const m=$('#marco'),NS='http://www.w3.org/2000/svg',p=document.createElementNS(NS,'path');p.setAttribute('d','M8 382V150A142 142 0 0 1 292 150V382Q292 392 282 392H18Q8 392 8 382Z');m.append(p);const L=p.getTotalLength(),n=Math.round(L/14.2);p.remove();
 for(let i=0;i<n;i++){const q=p.getPointAtLength(L*i/n),c=document.createElementNS(NS,'circle');c.setAttribute('cx',q.x.toFixed(1));c.setAttribute('cy',q.y.toFixed(1));c.setAttribute('r','7');c.setAttribute('fill','url(#gPerla)');m.append(c)}}

/* ---- cuenta regresiva ---- */
function faltan(){const f=$('#faltan'),ms=INI-ahora();
 if(PASO()){f.textContent='Gracias por acompañarnos en este día tan especial.';texto('#h-fecha','Fue una noche de cuento');$('.prima').hidden=$('#calFila').hidden=true;return}
 if(ms<=0){f.textContent='El cuento ya empezó. La recepción es a las '+D.recepcion.hora+'.';texto('#h-fecha','Hoy es el gran día');$('#calFila').hidden=true;return}
 const d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60,u=(n,s)=>n+' '+s+(n===1?'':'s');
 const g=d?[u(d,'día'),u(h,'hora')+' y '+u(m,'minuto')]:[u(h,'hora'),u(m,'minuto')];
 f.replaceChildren(d===1||(!d&&h===1)?'Falta':'Faltan',Object.assign(document.createElement('b'),{textContent:g[0]}),(d?'con ':'y ')+g[1]+' para que empiece el cuento.');
 if(HOY()){texto('#h-fecha','Hoy es el gran día')}}
faltan();setInterval(faltan,2e4);
{const z=t=>new Date(t).toISOString().replace(/[-:]|\.\d+/g,'');$('#calG').href='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('XV años de '+D.nombre)+'&dates='+z(INI)+'/'+z(FIN)+'&location='+encodeURIComponent(D.misa.lugar+', '+D.misa.dir)+'&details='+encodeURIComponent('Misa '+D.misa.hora+': '+D.misa.lugar+', '+D.misa.dir+'\nRecepción '+D.recepcion.hora+': '+D.recepcion.lugar+', '+D.recepcion.dir+'\nVestimenta: coctel formal')}

/* ---- album y fotos en grande ---- */
const FOTOS=[D.portada,...D.album.filter(n=>n!==D.portada)],ALT={0:'Isabella sentada en un pastel gigante, con la mano al pecho',1:'Isabella sobre un pastel gigante de perlas y moños azules',2:'Isabella con globos plateados de 15, sobre el pastel',3:'Isabella de pie con globos plateados que forman un 15',4:'Isabella en un trono plateado con un pastelito en la mano',5:'Isabella en el trono, soplando las velas',6:'Isabella en el trono, sonriendo con su pastelito',7:'Isabella sobre el pastel gigante, con la mano en la cintura',8:'Isabella mirando su pastelito',9:'Retrato de Isabella con su corona',10:'Isabella sobre el pastel, con la mano en la corona',11:'Isabella con su pastelito y las velas encendidas'};
const img=(n,perezosa)=>{const i=new Image(600,800);i.alt=ALT[n]||'Isabella en su sesión de fotos';i.decoding='async';if(perezosa)i.loading='lazy';i.src='fotos/'+n+'.jpg';return i};
if(D.portada!==9){$('#fotoPortada').src='fotos/'+D.portada+'.jpg'}
const AL=$('#album'),GR=$('#grande'),GL=$('#gLista'),modo=QUIETO?'auto':'smooth';
FOTOS.slice(1).forEach((n,k)=>{const l=document.createElement('li'),b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Ver en grande: '+(ALT[n]||'foto '+(k+1)));b.onclick=()=>ver(k+1);b.append(img(n,true));l.append(b);AL.append(l)});
{const paso=d=>AL.scrollBy({left:d*Math.min(AL.clientWidth*.7,420),behavior:modo}),est=()=>{$('#aP').disabled=AL.scrollLeft<8;$('#aN').disabled=AL.scrollLeft>AL.scrollWidth-AL.clientWidth-8};$('#aP').onclick=()=>paso(-1);$('#aN').onclick=()=>paso(1);AL.addEventListener('scroll',est,{passive:true});AL.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();paso(d)}});est()}
let gi=0;const gir=(k,b=modo)=>{gi=(k+FOTOS.length)%FOTOS.length;GL.scrollTo({left:gi*GL.clientWidth,behavior:b});texto('#gC',(gi+1)+' de '+FOTOS.length)};
function ver(k){if(!GL.children.length)FOTOS.forEach(n=>{const l=document.createElement('li');l.append(img(n));GL.append(l)});GR.showModal();gir(k,'auto')}
$('#verPortada').onclick=()=>ver(0);$('#gX').onclick=()=>GR.close();$('#gP').onclick=()=>gir(gi-1);$('#gN').onclick=()=>gir(gi+1);
GL.addEventListener('scroll',()=>{const k=Math.round(GL.scrollLeft/GL.clientWidth);clearTimeout(GL.t);GL.t=setTimeout(()=>{gi=k;texto('#gC',(k+1)+' de '+FOTOS.length)},90)},{passive:true});
GR.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();gir(gi+1)}if(e.key==='ArrowLeft'){e.preventDefault();gir(gi-1)}});GL.addEventListener('click',e=>{if(e.target.tagName!=='IMG')GR.close()});

/* ---- el dedo mueve la hora ---- */
const paradas=$$('[data-h]'),pasos=$$('.paso'),reloj={h:$('#mH'),m:$('#mM'),t:$('#rT')};let P=[],alto=1,pend=false,brotan=()=>{};
function medir(){const y=scrollY,v=innerHeight;alto=Math.max(1,document.documentElement.scrollHeight-v);
 P=paradas.flatMap(e=>{const r=e.getBoundingClientRect(),a=r.top+y;const y0=e.id==='inicio'?0:Math.max(0,Math.min(a+Math.min(r.height,v*.9)/2-v*.5,alto)),h=+e.dataset.h;return e.id==='firmamento'?[[a-v*.15,h],[a+r.height-v,h]]:[[y0,h]]});mover()}
function hora(){const y=scrollY;let i=0;while(i<P.length-1&&y>=P[i+1][0])i++;const a=P[i],b=P[i+1];if(!b||y<=a[0])return a[1];return a[1]+(b[1]-a[1])*(y-a[0])/Math.max(1,b[0]-a[0])}
function mover(){pend=false;if(!P.length)return;if(!B.classList.contains('cerrado'))brotan();const y=scrollY,v=innerHeight,h=hora();window.Escena&&Escena.hora(h,Math.min(1,y/(alto*.93)));
 const n=$('#noche').getBoundingClientRect();B.classList.toggle('ve-reloj',n.top<v*.45&&n.bottom>v*.4);
 const c=$('#firmamento').getBoundingClientRect();B.classList.toggle('ve-cielo',c.top<v*.3&&c.bottom>v*.8);
 const q=Math.round(h*12)/12,hh=Math.floor(q+1e-6)%24,mm=Math.round((q-Math.floor(q+1e-6))*60)%60;reloj.h.style.transform='rotate('+q*30+'deg)';reloj.m.style.transform='rotate('+q*360+'deg)';reloj.t.textContent=(hh%12||12)+':'+String(mm).padStart(2,'0')+(hh<12?' am':' pm');
 pasos.forEach(p=>p.classList.toggle('ya',p.getBoundingClientRect().top<v*.55))}
addEventListener('scroll',()=>{if(!pend){pend=true;requestAnimationFrame(mover)}},{passive:true});new ResizeObserver(medir).observe(cuento);addEventListener('resize',medir);
{let f=$$('#fecha>*,.entrada>*,.ocaso>*,.paso.noche>time,.paso.noche>h3,#familia>h2,#familia dl>div,#final>*,.susurro');f.forEach(e=>e.classList.add('flota'));
 brotan=()=>{const v=innerHeight,fin=scrollY>alto-4;f=f.filter(e=>{if(fin||e.getBoundingClientRect().top<v*.84){e.classList.add('vis');return false}return true})};brotan();cuento.addEventListener('focusin',e=>{const x=e.target.closest('.flota');if(x)x.classList.add('vis')})}

/* ---- perlas y luces de fiesta ---- */
const Fx=(()=>{const c=$('#fiesta'),g=c.getContext('2d');let p=[],on=false,u=0;
 const talla=()=>{const k=Math.min(devicePixelRatio||1,2);c.width=innerWidth*k;c.height=innerHeight*k;g.setTransform(k,0,0,k,0,0)};
 const bola=(()=>{const b=document.createElement('canvas');b.width=b.height=48;const q=b.getContext('2d'),r=q.createRadialGradient(17,14,1,24,24,23);r.addColorStop(0,'#fff');r.addColorStop(.4,'#f5f3f4');r.addColorStop(.75,'#cfdaee');r.addColorStop(1,'#8ea7d2');q.fillStyle=r;q.beginPath();q.arc(24,24,23,0,7);q.fill();return b})();
 const ciclo=t=>{const dt=Math.min(.04,(t-u)/1000||.016);u=t;g.clearRect(0,0,innerWidth,innerHeight);p=p.filter(a=>(a.e+=dt)<a.v&&a.y<innerHeight+30);
  for(const a of p){if(a.e<0)continue;a.vx*=1-a.f*dt;a.vy=a.vy*(1-a.f*dt)+a.g*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;const k=1-a.e/a.v;
   if(a.c){g.globalAlpha=k;g.strokeStyle=a.c;g.lineWidth=2.2*k+.4;g.lineCap='round';g.beginPath();g.moveTo(a.x,a.y);g.lineTo(a.x-a.vx*.07,a.y-a.vy*.07);g.stroke()}else{g.globalAlpha=Math.min(1,k*3);g.drawImage(bola,a.x-a.r,a.y-a.r,a.r*2,a.r*2)}}
  g.globalAlpha=1;if(p.length)requestAnimationFrame(ciclo);else{on=false;g.clearRect(0,0,innerWidth,innerHeight)}};
 const ya=()=>{if(!on){on=true;talla();u=performance.now();requestAnimationFrame(ciclo)}},A=Math.random;
 return{perlas(x,y,n){if(QUIETO)return;for(let i=0;i<n;i++){const t=A()*6.28,s=120+A()*330;p.push({x,y,vx:Math.cos(t)*s,vy:Math.sin(t)*s-190,g:900,f:.9,r:3+A()*6,e:0,v:1.8})}ya()},
  fuegos(){if(QUIETO)return;const C=['#ffffff','#a3cff3','#ffe3b0','#ffc9d6','#6fb2ea'];for(let k=0;k<7;k++){const x=innerWidth*(.12+A()*.76),y=innerHeight*(.1+A()*.32),d=-k*.42,col=C[k%5];for(let i=0;i<64;i++){const t=i/64*6.283,s=(i%2?230:150)*(.86+A()*.28);p.push({x,y,vx:Math.cos(t)*s,vy:Math.sin(t)*s,g:70,f:1.5,c:i%5?col:'#fff',e:d,v:1.5+A()*.5})}}ya()}}})();

/* ---- musica: entra con fundido al abrir; nunca sola ---- */
const Mus=(()=>{let a=null,ac=null,gan=null,quiere=false;const VOL=.5,b=$('#bMus'),ui=()=>{const s=!!a&&!a.paused&&quiere;B.classList.toggle('suena',s);b.setAttribute('aria-pressed',s)};
 function arma(){a=new Audio(D.musica);a.loop=true;a.preload='auto';try{ac=new(window.AudioContext||window.webkitAudioContext)();const n=ac.createMediaElementSource(a);gan=ac.createGain();gan.gain.value=0;n.connect(gan).connect(ac.destination)}catch(e){gan=null;a.volume=VOL}['play','pause','playing'].forEach(e=>a.addEventListener(e,ui))}
 async function toca(){quiere=true;if(!a)arma();if(ac&&ac.state==='suspended')ac.resume().catch(()=>{});try{await a.play();if(gan){const t=ac.currentTime;gan.gain.cancelScheduledValues(t);gan.gain.setValueAtTime(gan.gain.value,t);gan.gain.linearRampToValueAtTime(VOL,t+5)}}catch(e){quiere=false}ui()}
 const calla=()=>{quiere=false;if(a)a.pause();ui()};
 b.onclick=()=>a&&!a.paused?calla():toca();
 document.addEventListener('visibilitychange',()=>{if(!a)return;if(document.hidden)a.pause();else if(quiere)a.play().catch(()=>{})});
 function papel(){if(!ac)return;const t=ac.currentTime+.85,n=ac.sampleRate*.5|0,f=ac.createBuffer(1,n,ac.sampleRate),x=f.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);const s=ac.createBufferSource(),q=ac.createBiquadFilter(),v=ac.createGain();s.buffer=f;q.type='bandpass';q.frequency.setValueAtTime(800,t);q.frequency.exponentialRampToValueAtTime(3200,t+.5);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(.12,t+.1);v.gain.exponentialRampToValueAtTime(.0001,t+.5);s.connect(q).connect(v).connect(ac.destination);s.start(t);
  [84,88,91,96,100].forEach((m,i)=>{const o=ac.createOscillator(),g=ac.createGain(),k=t+.1+i*.08;o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(.0001,k);g.gain.linearRampToValueAtTime(.05,k+.01);g.gain.exponentialRampToValueAtTime(.0001,k+1.3);o.connect(g).connect(ac.destination);o.start(k);o.stop(k+1.4)})}
 return{toca,papel}})();

/* ---- abrir y guardar el sobre ---- */
$('#abrir').onclick=()=>{if(B.classList.contains('abriendo'))return;scrollTo(0,0);Mus.toca();try{Mus.papel()}catch(e){}guarda('xv-abierto','1');B.classList.add('abriendo');const s=$('.env').getBoundingClientRect();setTimeout(()=>Fx.perlas(s.left+s.width/2,s.top+s.height*.55,34),QUIETO?0:1180);
 setTimeout(()=>{B.classList.remove('cerrado');cuento.inert=false;cuento.focus({preventScroll:true});medir()},QUIETO?50:2900);setTimeout(()=>B.classList.remove('abriendo'),QUIETO?80:4200)};
$('#guardar').onclick=()=>{scrollTo({top:0,behavior:'auto'});B.classList.add('cerrado');cuento.inert=true;$('#abrir').focus()};
if(vuelve)medir();

/* ---- muelle ---- */
const M=$('#mapas'),bM=$('#bMapas'),cierraM=()=>{M.hidden=true;bM.setAttribute('aria-expanded','false')};bM.onclick=()=>{M.hidden=!M.hidden;bM.setAttribute('aria-expanded',String(!M.hidden))};
document.addEventListener('click',e=>{if(!e.target.closest('#mapas,#bMapas'))cierraM()});addEventListener('keydown',e=>{if(e.key==='Escape'&&!M.hidden){cierraM();bM.focus()}});
new IntersectionObserver(e=>{B.classList.toggle('escribe',e[0].isIntersecting);cierraM()},{rootMargin:'-35% 0px -35% 0px'}).observe($('#confirmar'));

/* ---- quien entra: su pase ---- */
const COD=Pases.limpio(Q.get('i')||(location.hash.match(/^#i-(.+)/)||[])[1]);let INV=null;
if(COD){try{INV=await Pases.abrir(COD,window.INVITADOS_SEGUROS)}catch(e){}
 if(!INV&&Array.isArray(window.INVITADOS)){const f=window.INVITADOS.find(x=>Pases.limpio(x.c)===COD);if(f)INV={n:f.n,p:f.p}}}
const PASES=INV?Math.max(1,Math.min(12,parseInt(INV.p,10)||1)):0,TOPE=PASES||D.maxPersonas,personas=n=>n+(n===1?' persona':' personas'),perlas=(s,n)=>$(s).replaceChildren(...Array.from({length:n},()=>document.createElement('i')));
const FAM=$('#fam'),COL=$('#collar'),CLAVE='xv-resp'+(COD?'-'+COD:'');
if(INV){texto('#destino',INV.n);$('#destino').classList.toggle('largo',INV.n.length>20);$('#pase').hidden=false;texto('#paseN',INV.n);perlas('#pasePerlas',PASES);texto('#paseP',PASES===1?'1 pase':PASES+' pases');FAM.value=INV.n;FAM.readOnly=true;$('#notaPases').hidden=false;texto('#notaPases','Tu invitación es para '+personas(PASES)+'.')}
COL.style.setProperty('--c',TOPE);for(let n=1;n<=TOPE;n++){const l=document.createElement('label');l.innerHTML='<input type="radio" name="n" id="n-'+n+'" value="'+n+'" aria-label="'+personas(n)+'"><span>'+n+'</span>';COL.append(l)}

/* ---- confirmar ---- */
const forma=$('#forma'),va=()=>(forma.elements.va.value||''),cuantas=()=>+((COL.querySelector(':checked')||{}).value||0);
const err=(id,t,...els)=>{texto('#'+id,t);els.forEach(e=>t?e.setAttribute('aria-invalid','true'):e.removeAttribute('aria-invalid'))};
function pinta(){const n=cuantas();$('#cuantos').hidden=va()!=='si';[...COL.children].forEach((l,i)=>l.classList.toggle('puesta',i<n));texto('#cuenta',n?(n===1?'Una perla: vienes tú.':n+' perlas: vienen '+personas(n)+'.'):'Toca una perla.')}
const boceto=()=>guarda(CLAVE+'-b',JSON.stringify({f:FAM.value,v:va(),n:cuantas(),m:$('#msj').value}));
const pon=r=>{if(!r)return;if(!INV&&r.f)FAM.value=r.f;if(r.v)$('#va-'+r.v).checked=true;const x=$('#n-'+r.n);if(x)x.checked=true;$('#msj').value=r.m||''};
forma.addEventListener('input',e=>{if(e.target===FAM)err('e-fam','',FAM);if(e.target.name==='va'){err('e-va','');if(PASES===1&&va()==='si')$('#n-1').checked=true}if(e.target.name==='n')err('e-n','');pinta();boceto()});
if(D.confirmarAntes){const l=new Date(D.confirmarAntes+'T23:59:59-07:00');texto('#limite',ahora()<=l?'Por favor confirma antes del '+fmt({day:'numeric',month:'long'},l)+'.':'Confirma lo antes posible, por favor.')}else $('#limite').hidden=true;
const waDe=r=>'https://wa.me/'+D.whatsapp+'?text='+encodeURIComponent('¡Hola! Confirmo mi respuesta para los XV años de '+D.nombre+'.\n\nInvitado: '+r.f+'\nRespuesta: '+(r.v==='si'?'Sí asistiré\nPersonas: '+r.n:'No podré asistir')+(INV?'\nPases: '+PASES+' (código '+COD+')':'')+(r.m?'\n\nMensaje: '+r.m:''));
const quien=(()=>{let v=lee('xv-gid');if(!v){v=Math.random().toString(36).slice(2,10);guarda('xv-gid',v)}return v})();
/* devuelve true solo si la hoja de Google contesta que si lo guardo */
async function aLaHoja(r){if(!D.hoja)return false;try{const x=await fetch(D.hoja,{method:'POST',keepalive:true,body:JSON.stringify({invitado:r.f,asistencia:r.v==='si'?'Sí asistiré':'No podré asistir',boletos:r.v==='si'?r.n:0,pases:PASES||'',codigo:INV?COD:'',id:INV?'cod-'+COD:quien+'|'+r.f.toLowerCase().replace(/\s+/g,' '),mensaje:r.m})});if(!x.ok)return false;const t=await x.text();return !/^\s*</.test(t)&&!/error/i.test(t)}catch(e){return false}}
function muestra(r,nueva){$('#pregunta').hidden=true;$('#lista').hidden=false;const si=r.v==='si';texto('#lF',r.f);texto('#lR',si?'Sí asistiré · '+personas(r.n):'No podré asistir');perlas('#lP',si?r.n:0);texto('#lC',fechaLarga+'. Misa '+D.misa.hora+', recepción '+D.recepcion.hora+'.');$('#wa').href=waDe(r);
 texto('#lT',nueva?'Falta un toque':'Ya tenemos tu respuesta en este teléfono');texto('#lM',nueva?'En WhatsApp, toca «Enviar» para que tu respuesta le llegue a la familia.'+(si?'':' Gracias por avisarnos, te vamos a extrañar.'):'Si todavía no la mandaste por WhatsApp, hazlo aquí.')}
forma.addEventListener('submit',async e=>{e.preventDefault();const r={f:FAM.value.trim(),v:va(),n:va()==='si'?cuantas():0,m:$('#msj').value.trim()};let mal=null;
 err('e-fam',r.f?'':'Escribe el nombre de tu familia.',FAM);if(!r.f)mal=FAM;err('e-va',r.v?'':'Elige si vienes o no.');if(!r.v)mal=mal||$('#va-si');const fn=r.v==='si'&&!r.n;err('e-n',fn?'Toca una perla para decirnos cuántos vienen.':'');if(fn)mal=mal||$('#n-1');
 if(mal){mal.focus();mal.scrollIntoView({block:'center',behavior:modo});return}
 guarda(CLAVE,JSON.stringify(r));guarda(CLAVE+'-b',null);texto('#guardado','');const env=aLaHoja(r);muestra(r,true);$('#confirmar').scrollIntoView({block:'start',behavior:modo});$('#lT').focus({preventScroll:true});if(r.v==='si')Fx.fuegos();
 try{window.open(waDe(r),'_blank','noopener')}catch(_){}
 if(await env)texto('#guardado','Tu respuesta también quedó guardada en la lista de la familia.')});
$('#cambiar').onclick=()=>{$('#lista').hidden=true;$('#pregunta').hidden=false;pinta();$('#h-conf').tabIndex=-1;$('#h-conf').focus()};
try{const r=JSON.parse(lee(CLAVE)||'null');pon(r||JSON.parse(lee(CLAVE+'-b')||'null'));pinta();if(r)muestra(r,false)}catch(e){pinta()}
if(PASO()){$('#pregunta').hidden=$('#lista').hidden=true;$('#gracias').hidden=false;$('#bConf').textContent='Ver fotos';$('#bConf').href='#fotos'}
else if(HOY()){const s=ahora()<INI+36e5?'misa':'recepcion',a=$('#bConf');a.href=mapaDe(D[s]);a.target='_blank';a.rel='noopener';a.textContent='Ir a la '+(s==='misa'?'misa':'fiesta')}

/* sin internet (o con poca senal en la playa) la invitacion ya abierta sigue funcionando */
if('serviceWorker'in navigator&&/^https:$/.test(location.protocol)&&!/claude/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
