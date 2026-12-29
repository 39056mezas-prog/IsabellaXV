/* =====================================================================
   LA INVITACION: todo lo que se toca.  Los datos (CFG) estan en index.html
   ===================================================================== */
(function(){
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],B=document.body,R=document.documentElement;
const TZ='America/Mazatlan',nb=s=>s.replace(/ /g,'\u00a0'),cap=s=>s.charAt(0).toUpperCase()+s.slice(1),icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const lee=k=>{try{return localStorage.getItem(k)}catch(e){return null}},guarda=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const Q=new URLSearchParams(location.search);
/* ?ahora=2027-03-20T19:00 deja ver como se vera ese dia */
const brinco=Q.get('ahora')?new Date(Q.get('ahora')+'-07:00')-Date.now():0,ahora=()=>Date.now()+(brinco||0);
$$('[data-cfg]').forEach(e=>e.textContent=CFG[e.dataset.cfg]);

/* ===== movimiento: respeta el ajuste del telefono y el boton de pausa ===== */
const pide=matchMedia('(prefers-reduced-motion:reduce)');let quieto=pide.matches||lee('xv-quieto')==='1';
function movUI(){R.classList.toggle('quieto',quieto);if(window.Escena)Escena.mover(!quieto);const b=$('#mov');b.setAttribute('aria-pressed',quieto)}
$('#mov').onclick=()=>{quieto=!quieto;guarda('xv-quieto',quieto?'1':'0');movUI()};
pide.addEventListener&&pide.addEventListener('change',e=>{quieto=e.matches;movUI()});movUI();
const modo=()=>quieto?'auto':'smooth';

/* ===== portada y cuenta regresiva ===== */
let fechaTxt='';const parts=(d,o)=>{const p={};new Intl.DateTimeFormat('es-MX',Object.assign({timeZone:TZ},o)).formatToParts(d).forEach(x=>p[x.type]=x.value);return p};
const INI=+new Date(CFG.fecha),FIN=CFG.fin?+new Date(CFG.fin):INI+9*36e5,PAST=ahora()>FIN;
{const p=parts(new Date(INI),{weekday:'long',day:'numeric',month:'long',year:'numeric'}),f=p.day+' de '+p.month+' de '+p.year;fechaTxt=cap(p.weekday)+' '+f;$('#fDia').textContent=cap(p.weekday);$('#fFecha').textContent=f;
 $('#fHoras').replaceChildren(...[CFG.misa,CFG.recepcion].map(o=>{const s=document.createElement('span');s.textContent=o.tipo+' · '+nb(o.hora);return s}));
 const c=$('#count'),UN=[[864e5,'días','día'],[36e5,'horas','hora'],[6e4,'minutos','minuto']];c.hidden=false;c.innerHTML=UN.map(()=>'<div><b><i></i></b><span></span></div>').join('');
 const bs=[...c.querySelectorAll('i')],ls=[...c.querySelectorAll('span')];let tid=0;
 const tick=()=>{let ms=INI-ahora();if(ms<=0){const q=document.createElement('p');q.className='thanks';q.textContent=PAST?'¡Gracias por acompañarnos en este día tan especial!':'¡Hoy es el gran día!';c.replaceWith(q);$('#faltan').hidden=$('#faltanTxt').hidden=true;if(PAST)$('#cal').hidden=true;clearInterval(tid);return}
  const lab=[];UN.forEach(([u,pl,sg],k)=>{const n=Math.floor(ms/u);ms-=n*u;const t=String(n);if(bs[k].textContent!==t){const antes=bs[k].textContent;bs[k].textContent=t;if(antes){bs[k].classList.remove('cae');void bs[k].offsetWidth;bs[k].classList.add('cae')}}ls[k].textContent=n===1?sg:pl;lab.push(n+' '+(n===1?sg:pl))});
  $('#faltanTxt').textContent='Faltan '+lab[0]+', '+lab[1]+' y '+lab[2]+'.'};
 tick();if(INI>ahora())tid=setInterval(tick,5000)}

/* ===== agregar al calendario: iPhone y Mac usan el archivo .ics; los demas, Google Calendar ===== */
{const b=$('#cal'),d0=new Date(INI),d1=new Date(FIN),z=x=>x.toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),tit='XV años de '+CFG.nombre,loc=CFG.misa.lugar+', '+CFG.misa.dir,det='Misa '+CFG.misa.hora+': '+CFG.misa.lugar+'. Recepción '+CFG.recepcion.hora+': '+CFG.recepcion.lugar+', '+CFG.recepcion.dir+'.';
 b.onclick=()=>{if(/iPhone|iPad|Macintosh/.test(navigator.userAgent)){const e=t=>t.replace(/([,;\\])/g,'\\$1');
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//XV Isabella//ES','BEGIN:VEVENT','UID:xv-'+z(d0)+'@invitacion','DTSTAMP:'+z(new Date()),'DTSTART:'+z(d0),'DTEND:'+z(d1),'SUMMARY:'+e(tit),'LOCATION:'+e(loc),'DESCRIPTION:'+e(det),'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:'+e(tit),'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download='XV-'+CFG.corto+'.ics';B.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
  else window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(tit)+'&dates='+z(d0)+'/'+z(d1)+'&details='+encodeURIComponent(det)+'&location='+encodeURIComponent(loc),'_blank','noopener')}}

/* ===== lugares ===== */
const mapUrl=o=>o.mapa||('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(o.lugar+', '+o.dir.replace('#','')));
[CFG.misa,CFG.recepcion].forEach(o=>{const d=document.createElement('div');d.className='ticket';const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
 const row=el('div','btns'),a=el('a','btn main'),c=el('button','btn soft');a.href=mapUrl(o);a.target='_blank';a.rel='noopener';a.innerHTML=icon('i-pin')+'<span>Abrir mapa<span class="sr"> de '+o.lugar+' (se abre aparte)</span></span>';
 c.type='button';c.innerHTML=icon('i-copy')+'<span aria-live="polite">Copiar dirección</span><span class="sr"> de '+o.lugar+'</span>';const s=c.querySelector('span');
 c.onclick=async()=>{const txt=o.lugar+', '+o.dir;let ok=true;try{await navigator.clipboard.writeText(txt)}catch(e){const x=el('textarea');x.value=txt;x.style.cssText='position:fixed;opacity:0';B.append(x);x.select();try{ok=document.execCommand('copy')}catch(_){ok=false}x.remove();c.focus()}
  s.textContent=ok?'¡Dirección copiada!':'No se pudo copiar';c.classList.toggle('copied',ok);clearTimeout(c._t);c._t=setTimeout(()=>{s.textContent='Copiar dirección';c.classList.remove('copied')},2400)};
 row.append(a,c);d.append(el('h3','tag',o.tipo+' · '+nb(o.hora)),el('b','place',o.lugar),el('span','addr',o.dir),row);$('#dests').append(d)});

/* ===== familia ===== */
const names=(id,arr)=>$(id).replaceChildren(...[].concat(arr).map(n=>{const i=document.createElement('span');i.textContent=n;return i}));names('#fPadres',CFG.padres);names('#fPadrinos',CFG.padrinos);names('#fCham',CFG.chambelan);

/* ===== opciones que se eligen una sola (con flechas del teclado tambien) ===== */
function radios(g,elige){const ops=()=>[...g.querySelectorAll('.opt')],pinta=b=>ops().forEach((x,i)=>{const s=x===b;x.setAttribute('aria-checked',s);x.tabIndex=s||(!b&&!i)?0:-1});
 g.onclick=e=>{const b=e.target.closest('.opt');if(b){pinta(b);elige(b)}};
 g.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const o=ops(),n=o[(o.indexOf(document.activeElement)+d+o.length)%o.length];n.focus();pinta(n);elige(n)};pinta(null);return pinta}

/* ===== confirmar asistencia ===== */
const Pases=window.Pases||{limpio:()=>'',abrir:async()=>null},CODE=Pases.limpio(Q.get('i'));let INV=null,PASES=0,asiste='',personas=0,pintaNum=()=>{};
const per=n=>n+' persona'+(n===1?'':'s'),FAM=$('#fam'),NUM=$('#num'),note=t=>{$('#rsvpNote').textContent=t},bad=(el,on)=>on?el.setAttribute('aria-invalid','true'):el.removeAttribute('aria-invalid');
radios($('.yn'),b=>{asiste=b.dataset.v;const si=asiste.startsWith('Sí'),f=$('#numFld');if(si&&f.hidden)f.classList.add('abre');f.hidden=!si;bad($('.yn'),false);note('')});
function ponPase(){const tope=PASES||CFG.maxPersonas;NUM.replaceChildren(...Array.from({length:tope},(_,i)=>{const b=document.createElement('button');b.type='button';b.className='opt';b.textContent=i+1;b.dataset.n=i+1;b.setAttribute('role','radio');b.setAttribute('aria-label',per(i+1));return b}));
 NUM.style.gridTemplateColumns='repeat('+Math.min(tope,tope>5?4:5)+',1fr)';pintaNum=radios(NUM,b=>{personas=+b.dataset.n;bad(NUM,false);note('')});personas=0;
 if(INV){FAM.value=INV.n;FAM.readOnly=true;$('#pase').hidden=false;$('#paseFam').textContent=INV.n;$('#pasePases').textContent=PASES===1?'1 pase':PASES+' pases';$('#pasesNota').hidden=false;$('#pasesNota').textContent='Tu invitación es para '+per(PASES)+'.';if(PASES===1){personas=1;pintaNum(NUM.firstChild)}}}
ponPase();
if(CODE)Pases.abrir(CODE,window.INVITADOS_SEGUROS).then(f=>{if(!f)return;INV={c:CODE,n:f.n,p:f.p};PASES=Math.max(1,Math.min(12,parseInt(f.p,10)||1));ponPase()}).catch(()=>{});
FAM.addEventListener('input',()=>{bad(FAM,false);note('')});
if(CFG.confirmar){const dl=new Date(CFG.confirmar+'T23:59:59-07:00');$('#due').textContent=ahora()<=dl?'Por favor confirma antes del '+new Intl.DateTimeFormat('es-MX',{timeZone:TZ,day:'numeric',month:'long'}).format(dl)+'.':'Confirma lo antes posible, por favor.'}else $('#due').hidden=true;
if(PAST){$('#rs').hidden=$('#due').hidden=$('#toRsvp').hidden=true;$('#h-rsvp').textContent='¡Gracias!';const q=document.createElement('p');q.className='thanks';q.textContent='Gracias por ser parte de este cuento.';$('#rs').before(q)}
const waUrl=(fam,v,n)=>'https://wa.me/'+CFG.whatsapp+'?text='+encodeURIComponent('¡Hola! Confirmo mi respuesta para los XV años de '+CFG.corto+' ✨\n\nInvitado: '+fam+'\nRespuesta: '+v+(v.startsWith('Sí')?'\nPersonas: '+n:'')+(INV?'\nPases: '+PASES+' (código '+INV.c+')':''));
const gid=(()=>{let v=lee('xv-gid');if(!v){v=Math.random().toString(36).slice(2,10);guarda('xv-gid',v)}return v})();
function saveSheet(fam,v,n){if(!CFG.sheetUrl)return;const body=JSON.stringify({invitado:fam,asistencia:v,boletos:n,pases:PASES||'',codigo:INV?INV.c:'',id:INV?('cod-'+INV.c):(gid+'|'+fam.toLowerCase().replace(/\s+/g,' '))});
 try{if(navigator.sendBeacon&&navigator.sendBeacon(CFG.sheetUrl,body))return}catch(e){}try{fetch(CFG.sheetUrl,{method:'POST',mode:'no-cors',keepalive:true,body}).catch(()=>{})}catch(e){}}
$('#rs').addEventListener('submit',e=>{e.preventDefault();const fam=FAM.value.trim(),yes=asiste.startsWith('Sí'),n=yes?personas:0,falla=(el,t,f)=>{bad(el,true);[FAM,$('.yn'),NUM].forEach(x=>x.removeAttribute('aria-describedby'));el.setAttribute('aria-describedby','rsvpNote');el.closest('.fld').append($('#rsvpNote'));note(t);f.focus({preventScroll:true});f.scrollIntoView({block:'center',behavior:modo()})};
 if(!fam)return falla(FAM,'Escribe el nombre de tu familia.',FAM);if(!asiste)return falla($('.yn'),'Elige si vas a venir o no.',$('.yn .opt'));if(yes&&!n)return falla(NUM,'Elige cuántas personas vienen.',NUM.firstChild);
 note('');saveSheet(fam,asiste,n);if(CFG.whatsapp){try{window.open(waUrl(fam,asiste,n),'_blank')}catch(_){}}showDone(fam,asiste,n)});
function showDone(fam,v,n){const yes=v.startsWith('Sí'),wa=!!CFG.whatsapp;$('#dTag').textContent=wa?'¡Casi listo!':(yes?'¡Confirmado!':'Respuesta recibida');
 $('#dMsg').textContent=wa?'Falta un paso: en WhatsApp, toca «Enviar» para que tu respuesta le llegue a la familia.':(yes?'Gracias, recibimos tu respuesta. Te esperamos con mucha ilusión.':'Gracias por avisarnos. ¡Te vamos a extrañar!');
 $('#dWho').textContent=fam;$('#dWhat').textContent=yes?'Sí asistiré · '+per(n):'No podré asistir';$('#dWhen').replaceChildren(fechaTxt,document.createElement('br'),nb('Misa '+CFG.misa.hora)+' · '+nb('Recepción '+CFG.recepcion.hora));
 const w=$('#doneWa');w.hidden=!wa;if(wa)w.href=waUrl(fam,v,n);$('#rs').hidden=$('#due').hidden=$('#h-rsvp').hidden=true;$('#done').hidden=false;$('#dTag').focus({preventScroll:true});$('#confirmar').scrollIntoView({block:'start',behavior:modo()});$('#done').classList.add('festeja');if(yes){let ya=false;const f=()=>{if(!ya){ya=true;celebra()}};addEventListener('scrollend',f,{once:true});setTimeout(f,900)}else campanas()}
$('#redo').onclick=()=>{$('#done').hidden=true;$('#rs').hidden=$('#h-rsvp').hidden=false;$('#due').hidden=!CFG.confirmar;(INV?$('.yn .opt[tabindex="0"]'):FAM).focus()};

/* ===== musica y sonidos ===== */
let AC=null,master=null,muted=false,el=null,musicOn=false;const VOL=.6,FADE=1.5;
function initAudio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}master=AC.createGain();master.gain.value=.5;master.connect(AC.destination);
 const dl=AC.createDelay(1),fb=AC.createGain(),lp=AC.createBiquadFilter(),wet=AC.createGain();dl.delayTime.value=.3;fb.gain.value=.3;lp.type='lowpass';lp.frequency.value=3000;wet.gain.value=.35;master.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(wet);wet.connect(AC.destination)}
function bell(m,t,v=.18,d=1.5){const f=440*2**((m-69)/12),o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain(),g2=AC.createGain();o.frequency.value=f;o2.frequency.value=f*3.01;g2.gain.value=.16;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);o2.connect(g2);g2.connect(g);g.connect(master);o.start(t);o2.start(t);o.stop(t+d+.1);o2.stop(t+d+.1)}
function paper(t,d=.35,v=.25,f0=900,f1=3600){const n=Math.floor(AC.sampleRate*d),b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let k=0;k<n;k++)a[k]=(Math.random()*2-1)*(1-k/n);const s=AC.createBufferSource(),bp=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;bp.type='bandpass';bp.Q.value=.8;bp.frequency.setValueAtTime(f0,t);bp.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.25);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(bp);bp.connect(g);g.connect(master);s.start(t)}
const suena=f=>{try{if(AC&&!muted){if(AC.state==='suspended')AC.resume().catch(()=>{});f(AC.currentTime)}}catch(e){}};
const campanas=()=>suena(n=>[84,86,88,91,93,96].forEach((m,k)=>bell(m,n+k*.07,.12,1.1)));
function fadeIn(){if(musicOn)return;musicOn=true;const t0=performance.now(),f=()=>{const k=Math.min(1,(performance.now()-t0)/(FADE*1000));el.volume=VOL*(.35+.65*k);if(k<1)requestAnimationFrame(f)};f()}
/* la musica va directo por <audio>, sin AudioContext: asi suena desde el primer toque tambien en iPhone */
function setupMusic(){if(!CFG.musica||el)return;el=new Audio(CFG.musica);el.loop=true;el.preload='auto';el.volume=VOL*.35}
function musicGo(force){try{if(muted||(!force&&!B.classList.contains('open')))return;setupMusic();if(!el)return;el.muted=false;if(el.paused)el.play().then(fadeIn).catch(()=>{});else fadeIn()}catch(e){}}
setupMusic();
['pointerup','keydown'].forEach(ev=>addEventListener(ev,e=>{if((!musicOn||(el&&el.paused))&&!(e.target.closest&&e.target.closest('#snd')))musicGo()},{passive:true}));
const sndUI=()=>{const b=$('#snd');b.classList.toggle('off',muted);b.setAttribute('aria-pressed',!muted);b.setAttribute('aria-label','Música');b.querySelector('span').textContent='Música'};
$('#snd').onclick=()=>{if(!muted&&B.classList.contains('open')&&(!musicOn||(el&&el.paused))){musicGo(true);return}muted=!muted;sndUI();if(el)el.muted=muted;if(master)master.gain.setTargetAtTime(muted?0:.5,AC.currentTime,.15);if(!muted&&B.classList.contains('open'))musicGo(true)};sndUI();
{const f=()=>$('#tops').classList.toggle('mini',scrollY>40);addEventListener('scroll',f,{passive:true});f()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(el)el.pause();if(AC)AC.suspend().catch(()=>{})}else{if(AC)AC.resume().catch(()=>{});if(el&&musicOn&&!muted)el.play().catch(()=>{})}});

/* ===== destellos: un solo lienzo, para que nunca se trabe ===== */
const Fx=(()=>{const c=$('#fiesta'),g=c.getContext('2d'),COL=['#FFFFFF','#F7E7B8','#C29B52','#D3E7F6','#93BEE8','#E2C47A'];let p=[],on=false,u=0,lluvia=0,resto=0;const A=Math.random;
 const talla=()=>{const k=Math.min(devicePixelRatio||1,2);c.width=innerWidth*k;c.height=innerHeight*k;g.setTransform(k,0,0,k,0,0)};
 const estrella=(x,y,r,a)=>{g.beginPath();for(let i=0;i<8;i++){const t=a+i*Math.PI/4,q=i%2?r*.3:r;g.lineTo(x+Math.cos(t)*q,y+Math.sin(t)*q)}g.closePath();g.fill()};
 const una=(x,y,vx,vy,o)=>p.push(Object.assign({x,y,vx,vy,e:0,v:1.2+A(),r:4+A()*7,a:A()*6,w:(A()-.5)*5,g:260,f:1.8,c:COL[A()*6|0],q:A()<.3},o));
 const ciclo=t=>{const dt=Math.max(0,Math.min(.04,(t-u)/1000));u=t;g.clearRect(0,0,innerWidth,innerHeight);if(lluvia>0){lluvia-=dt;resto+=dt*26;while(resto>1){resto--;una(A()*innerWidth,-14,(A()-.5)*40,90+A()*120,{g:30,f:.25,v:3.2+A()*1.6})}}
  p=p.filter(s=>(s.e+=dt)<s.v&&s.y<innerHeight+20);for(const s of p){const d=Math.exp(-s.f*dt);s.vx*=d;s.vy=s.vy*d+s.g*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.a+=s.w*dt;const k=s.e/s.v,r=s.r*Math.min(1,k*9)*(1-k*.45);g.globalAlpha=Math.min(1,(1-k)*2.6);
   if(s.q){const q=g.createRadialGradient(s.x-r*.25,s.y-r*.3,0,s.x,s.y,r*.62);q.addColorStop(0,'#fff');q.addColorStop(.6,'#EDEBE7');q.addColorStop(1,'#A9AEB9');g.fillStyle=q;g.beginPath();g.arc(s.x,s.y,r*.6,0,7);g.fill()}else{g.fillStyle=s.c;estrella(s.x,s.y,r,s.a)}}
  g.globalAlpha=1;if(p.length||lluvia>0)requestAnimationFrame(ciclo);else{on=false;g.clearRect(0,0,innerWidth,innerHeight)}};
 const ya=()=>{if(!on){on=true;talla();u=performance.now();requestAnimationFrame(ciclo)}};addEventListener('resize',()=>on&&talla());
 return{estalla(x,y,n,R){if(quieto)return;for(let i=0;i<n;i++){const t=A()*6.283,s=R*(1+A()*2.2);una(x,y,Math.cos(t)*s,Math.sin(t)*s-R*.6)}ya()},llueve(s){if(quieto)return;lluvia=s;ya()},para(){p=[];lluvia=0}}})();
function celebra(){const f=(n,R)=>{const r=$('#done .ok').getBoundingClientRect();if(r.width)Fx.estalla(r.left+r.width/2,r.top+r.height/2,n,R)};f(44,130);setTimeout(()=>f(26,190),260);Fx.llueve(2.6);campanas();suena(n=>[72,76,79,84,88].forEach((m,k)=>bell(m,n+.5+k*.1,.12,1.8)))}
$('#mov').addEventListener('click',()=>{if(quieto){Fx.para();if(fin)fin();B.classList.remove('abriendo')}});

/* ===== abrir y cerrar el sobre ===== */
const inv=$('#inv'),env=$('#env');let paso=0,reloj=0;inv.inert=true;
let fin=null;const luego=(f,ms)=>{clearTimeout(reloj);fin=()=>{clearTimeout(reloj);fin=null;f()};reloj=setTimeout(fin,quieto?20:ms)};
function openEnv(){if(paso||B.classList.contains('open'))return;paso=1;scrollTo({top:0,behavior:'instant'});B.classList.remove('cerrando');B.classList.add('open','abriendo');env.inert=true;musicGo();initAudio();suena(n=>{paper(n+.22,.5,.26,700,3000);paper(n+.75,.45,.18,900,3400)});setTimeout(campanas,quieto?0:260);
 const r=$('#seal').getBoundingClientRect();setTimeout(()=>Fx.estalla(r.left+r.width/2,r.top+r.height/2,30,100),200);
 luego(()=>{env.hidden=true;inv.inert=false;inv.focus({preventScroll:true});paso=0;ver()},2050);setTimeout(()=>B.classList.contains('open')&&B.classList.remove('abriendo'),quieto?30:3500)}
function closeEnv(){if(paso||!B.classList.contains('open'))return;paso=1;env.hidden=false;env.inert=true;inv.inert=true;B.classList.remove('open','abriendo');B.classList.add('cerrando');suena(n=>paper(n,.45,.22,2600,800));
 luego(()=>{B.classList.remove('cerrando');env.inert=false;scrollTo({top:0,behavior:'instant'});$('#open').focus({preventScroll:true});paso=0},1600)}
/* las entradas se juegan una sola vez */
addEventListener('animationend',e=>{if(/^(num|abre)$/.test(e.animationName))e.target.classList.remove('cae','abre');if(e.animationName==='pop')$('#done').classList.remove('festeja')});
$('#open').onclick=$('#seal').onclick=openEnv;$('#shut').onclick=$('#shut2').onclick=closeEnv;

/* ===== fotos ===== */
const ALT={0:'Isabella sentada en un pastel gigante, con la mano al pecho',1:'Isabella sobre un pastel gigante de perlas y moños azules',2:'Isabella con globos plateados de 15, sobre el pastel',3:'Isabella de pie con globos plateados que forman un 15',4:'Isabella en un trono plateado con un pastelito en la mano',5:'Isabella en el trono, soplando las velas',6:'Isabella en el trono, sonriendo con su pastelito',7:'Isabella sobre el pastel gigante, con la mano en la cintura',8:'Isabella mirando su pastelito',9:'Isabella con su corona y su vestido azul',10:'Isabella sobre el pastel, con la mano en la corona',11:'Isabella con su pastelito y las velas encendidas'};
const FOTOS=[HERO,...GALERIA.filter(k=>k!==HERO)],foto=(k,lazy)=>{const i=new Image(600,800);i.alt=ALT[k]||'Isabella en su sesión de fotos';i.decoding='async';if(lazy)i.loading='lazy';i.src='fotos/'+k+'.jpg';return i};
if(HERO!==9){const i=$('#heroBox img');i.src='fotos/'+HERO+'.jpg';$('#heroBox').setAttribute('aria-label','Ver en grande: '+ALT[HERO])}
FOTOS.slice(1).forEach((k,n)=>{const b=document.createElement('button');b.type='button';b.className='ph';b.setAttribute('aria-label','Ver en grande: '+(ALT[k]||'foto '+(n+1)));b.onclick=()=>lbOpen(n+1);const i=foto(k,true);i.alt='';b.append(i);$('#gal').append(b)});
const lb=$('#lb'),LW=$('#lbW');let li=0;
const cuenta=()=>{$('#lbC').textContent=(li+1)+' de '+FOTOS.length;[...LW.children].forEach((x,i)=>x.inert=i!==li)},lbGo=(k,m=modo())=>{li=(k+FOTOS.length)%FOTOS.length;LW.scrollTo({left:li*LW.clientWidth,behavior:Math.abs(li*LW.clientWidth-LW.scrollLeft)>LW.clientWidth*1.5?'instant':m});cuenta()};
function lbOpen(k){if(!LW.children.length)LW.append(...FOTOS.map(f=>{const l=document.createElement('li');l.append(foto(f));return l}));lb.showModal?lb.showModal():lb.setAttribute('open','');R.style.overflow='hidden';if(window.Escena)Escena.dormir(true);lbGo(k,'instant');$('#lbX').focus({preventScroll:true})}
const lbFin=()=>{lb.classList.remove('sale');R.style.overflow='';if(window.Escena)Escena.dormir(false)},lbCierra=()=>{if(!lb.close){lb.removeAttribute('open');lbFin();return}if(quieto){lb.close();return}lb.classList.add('sale');setTimeout(()=>lb.close(),190)};
lb.addEventListener('close',lbFin);lb.addEventListener('cancel',e=>{e.preventDefault();lbCierra()});$('#lbX').onclick=lbCierra;$('#lbP').onclick=()=>lbGo(li-1);$('#lbN').onclick=()=>lbGo(li+1);$('#heroBox').onclick=()=>lbOpen(0);
LW.addEventListener('scroll',()=>{clearTimeout(LW._t);LW._t=setTimeout(()=>{const k=Math.round(LW.scrollLeft/LW.clientWidth);if(k!==li){li=k;cuenta()}},110)},{passive:true});
lb.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();lbGo(li+d)}});LW.addEventListener('click',e=>{if(e.target.tagName!=='IMG')lbCierra()});addEventListener('resize',()=>lb.open&&lbGo(li,'instant'));

/* ===== al bajar: avanza la carroza y aparece cada parte ===== */
let partes=$$('#inv>.part,#inv>.fin'),pend=false;inv.classList.add('rev');
function ver(){pend=false;const v=innerHeight,m=R.scrollHeight-v,y=scrollY;if(window.Escena)Escena.avance(B.classList.contains('open')?.12+.88*Math.min(1,y/Math.max(1,m*.96)):0);if(y>30&&B.classList.contains('open'))$('#sigue').classList.add('ya');
 if(B.classList.contains('open'))partes=partes.filter(p=>{const r=p.getBoundingClientRect();if(r.top<v*.86||y>m-6){p.classList.add('vis');return false}return true})}
addEventListener('scroll',()=>{if(!pend){pend=true;requestAnimationFrame(ver)}},{passive:true});addEventListener('resize',ver);
inv.addEventListener('focusin',e=>{const p=e.target.closest('.part,.fin');if(p)p.classList.add('vis')});ver();
})();
