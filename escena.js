/* =====================================================================
   LA ESCENA: cielo, mar, castillo y carroza.
   La hora del cuento (15.5 = 3:30 pm ... 31.5 = 7:30 am) la manda el dedo
   desde cuento.js con Escena.hora(h). Si el telefono no puede con WebGL,
   queda un cielo en degradado y todo lo demas funciona igual.
   ===================================================================== */
(function(){
'use strict';
const caja=document.getElementById('escena'),lienzo=document.getElementById('cielo'),coche=document.getElementById('coche'),mapa=document.getElementById('constel');
const QUIETO=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* hora | cenit | medio | horizonte | luz sobre el castillo | nube | noche(0-1) */
const K=[
 [15.5,'#6aa6dd','#a6cdee','#e9f4fc','#ffffff','#ffffff',0],
 [17.0,'#6b9dd6','#b2cdea','#fdf0e2','#fff4e6','#fffaf3',0],
 [18.0,'#5a80c4','#c0abd0','#ffd3a8','#ffdfc4','#ffe0cf',.12],
 [18.6,'#4a63ab','#c987ad','#ffb98c','#efb3aa','#f6a7a4',.42],
 [19.3,'#26376f','#75609f','#dd93a0','#8f7cb0','#8f6c9e',.8],
 [20.2,'#141f4f','#2c3a76','#5a65a2','#5f6eaa','#39457c',1],
 [22.5,'#080f2f','#12204f','#2c417e','#4e60a0','#1b2a5c',1],
 [26.0,'#080e2c','#111d4a','#283a74','#4a5b9a','#1a2858',1],
 [28.6,'#1a2a62','#4d5796','#b58db2','#7f82b8','#7f78ac',.72],
 [30.2,'#7499d4','#cbbbe0','#ffd6c2','#f4d9da','#ffe3dc',.08],
 [31.5,'#84b4e4','#c6def4','#fff1e2','#fffaf4','#ffffff',0]
].map(r=>[r[0],...r.slice(1,6).map(c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)/255)),r[6]]);
const mezcla=(a,b,t)=>a+(b-a)*t,tope=(x,a,b)=>Math.min(b,Math.max(a,x)),suave=(a,b,x)=>{const t=tope((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function clave(h){let i=0;while(i<K.length-2&&h>K[i+1][0])i++;const a=K[i],b=K[i+1],t=tope((h-a[0])/(b[0]-a[0]),0,1);
 return [1,2,3,4,5].map(j=>a[j].map((v,k)=>mezcla(v,b[j][k],t))).concat(mezcla(a[6],b[6],t))}
const css=c=>'rgb('+c.map(v=>Math.round(v*255)).join(',')+')';

/* ===== medidas ===== */
let W=1,H=1,hor=1,agua=1,LH=1,cw=1,cx=1,u=1,esc=1,lente=1;
function medir(){W=caja.clientWidth;H=caja.clientHeight;const ancho=W>H;
 hor=Math.round(H*(ancho?.77:.755));agua=hor+Math.round(H*.022);
 cw=ancho?Math.min(W*.31,H*.52,520):Math.min(W*.46,H*.24);cx=ancho?W*.79:W*.74;u=cw/100;LH=Math.ceil(u*150)}

/* ===== dibujo del castillo, el puente y los cerros ===== */
const lz=(w,h,k)=>{const c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);const g=c.getContext('2d');g.scale(k,k);return[c,g]};
function pintar(k){
 const[A,g]=lz(W,LH,k),[E,e]=lz(W,LH,k);e.fillStyle='#000';e.fillRect(0,0,W,LH);
 const X=x=>cx+(x-50)*u,Y=y=>LH-y*u;
 let sem=7;const az=()=>(sem=(sem*16807)%2147483647)/2147483647;
 /* cerros al otro lado de la bahia */
 [[.12,15,'rgba(168,190,224,.55)',.9],[.4,9,'rgba(140,168,210,.7)',1.7]].forEach(([f,alto,col,q],n)=>{g.beginPath();g.moveTo(0,LH);
  for(let x=0;x<=W+6;x+=6){const s=x/u/60*q+n*4.1;const y=(.5+.28*Math.sin(s*1.1)+.16*Math.sin(s*2.7+1)+.07*Math.sin(s*6.1+2)+.04*Math.sin(s*13))*alto*u;g.lineTo(x,LH-Math.max(1,y))}
  g.lineTo(W,LH);g.closePath();g.fillStyle=col;g.fill()});
 /* el gris azulado de la pared, con luz desde la izquierda */
 const pared=(x,w,l=0)=>{const q=g.createLinearGradient(X(x-w/2),0,X(x+w/2),0);const c=(a,b,d)=>`rgb(${a-l*26},${b-l*20},${d-l*8})`;
  q.addColorStop(0,c(236,241,250));q.addColorStop(.22,c(255,255,255));q.addColorStop(.6,c(222,231,245));q.addColorStop(1,c(166,185,218));return q};
 const techo=(x,w,l=0)=>{const q=g.createLinearGradient(X(x-w/2),0,X(x+w/2),0);const c=(a,b,d)=>`rgb(${a+l*26},${b+l*22},${d+l*10})`;
  q.addColorStop(0,c(122,168,216));q.addColorStop(.3,c(163,203,240));q.addColorStop(.62,c(98,146,203));q.addColorStop(1,c(62,102,164));return q};
 const vent=(x,y,s=1,luz=1)=>{const a=1.05*s,h=3.4*s;for(const c of[g,e]){c.beginPath();c.moveTo(X(x-a),Y(y));c.lineTo(X(x-a),Y(y+h*.6));c.quadraticCurveTo(X(x-a),Y(y+h),X(x),Y(y+h*1.12));c.quadraticCurveTo(X(x+a),Y(y+h),X(x+a),Y(y+h*.6));c.lineTo(X(x+a),Y(y));c.closePath()}
  g.fillStyle='#5f78a8';g.fill();e.fillStyle=`rgb(${255*luz|0},${255*luz|0},${255*luz|0})`;e.fill()};
 const pendon=(x,y,s=1)=>{g.strokeStyle='#8ea2c4';g.lineWidth=.45*u;g.beginPath();g.moveTo(X(x),Y(y));g.lineTo(X(x),Y(y+8*s));g.stroke();
  g.fillStyle='#fff';g.beginPath();g.moveTo(X(x),Y(y+8*s));g.bezierCurveTo(X(x+3*s),Y(y+9.2*s),X(x+4*s),Y(y+6*s),X(x+8*s),Y(y+7*s));g.lineTo(X(x+6*s),Y(y+5.6*s));g.bezierCurveTo(X(x+3.6*s),Y(y+4.6*s),X(x+2.6*s),Y(y+5.8*s),X(x),Y(y+4.6*s));g.closePath();g.fill();
  g.beginPath();g.arc(X(x),Y(y+8.3*s),.75*u,0,7);g.fill()};
 const torre=(x,w,h,t,l,vs,ban)=>{const r=w/2;
  g.fillStyle=pared(x,w,l);g.fillRect(X(x-r),Y(h),w*u,h*u);
  /* corona almenada */
  g.fillStyle=pared(x,w*1.24,l);g.beginPath();g.moveTo(X(x-r),Y(h-3.2));g.lineTo(X(x-r*1.22),Y(h-.8));g.lineTo(X(x-r*1.22),Y(h+1.2));g.lineTo(X(x+r*1.22),Y(h+1.2));g.lineTo(X(x+r*1.22),Y(h-.8));g.lineTo(X(x+r),Y(h-3.2));g.closePath();g.fill();
  g.fillStyle='rgba(74,100,150,.3)';g.fillRect(X(x-r),Y(h-3.2),w*u,.9*u);
  g.fillStyle='#fff';const pn=Math.max(5,Math.round(w*.75));for(let i=0;i<=pn;i++){g.beginPath();g.arc(X(x-r*1.2+i*w*1.2/pn),Y(h+1.2),.62*u,0,7);g.fill()}
  /* cono con falda curva */
  g.fillStyle=techo(x,w*1.34,l);g.beginPath();g.moveTo(X(x-r*1.34),Y(h+1.6));g.quadraticCurveTo(X(x-r*.5),Y(h+t*.36),X(x),Y(h+t));g.quadraticCurveTo(X(x+r*.5),Y(h+t*.36),X(x+r*1.34),Y(h+1.6));g.quadraticCurveTo(X(x),Y(h-.4),X(x-r*1.34),Y(h+1.6));g.fill();
  g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=.35*u;for(const q of[-.62,-.2]){g.beginPath();g.moveTo(X(x+r*q*1.2),Y(h+1.4));g.quadraticCurveTo(X(x+r*q*.45),Y(h+t*.4),X(x),Y(h+t));g.stroke()}
  if(ban)pendon(x,h+t-1,ban);(vs||[]).forEach(v=>vent(x+(v[1]||0),v[0],v[2]||1,.55+az()*.45))};
 const almena=(x0,x1,h,l)=>{g.fillStyle=pared((x0+x1)/2,(x1-x0)*1.5,l);g.fillRect(X(x0),Y(h),(x1-x0)*u,h*u);for(let x=x0;x<x1-1;x+=3.2)g.fillRect(X(x),Y(h+2),1.9*u,2.2*u);g.fillStyle='rgba(74,100,150,.18)';g.fillRect(X(x0),Y(h-1.4),(x1-x0)*u,.7*u)};
 const palma=(x,y,s,d)=>{g.strokeStyle='#5e7192';g.lineWidth=1.1*s*u;g.lineCap='round';g.beginPath();g.moveTo(X(x),Y(y));g.quadraticCurveTo(X(x+d*.4),Y(y+8*s),X(x+d*2),Y(y+15*s));g.stroke();
  const a=X(x+d*2),b=Y(y+15*s);g.fillStyle='#53749a';for(let i=0;i<8;i++){const t=Math.PI*(1.08+i*.121)+(i%2?.05:-.05),L=(7.2+(i%3))*s*u,ex=a+Math.cos(t)*L*(t<4.71?1:1),ey=b+Math.sin(t)*L*.62+Math.abs(Math.cos(t))*L*.55;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+Math.cos(t)*L*.6,b+Math.sin(t)*L*.75,ex,ey);g.quadraticCurveTo(a+Math.cos(t)*L*.45,b+Math.sin(t)*L*.45,a,b);g.fill()}};
 const cardon=(x,y,s)=>{g.strokeStyle='#5f8399';g.lineCap='round';g.lineJoin='round';g.lineWidth=1.7*s*u;const l=(...p)=>{g.beginPath();g.moveTo(X(x+p[0]*s),Y(y+p[1]*s));for(let i=2;i<p.length;i+=2)g.lineTo(X(x+p[i]*s),Y(y+p[i+1]*s));g.stroke()};l(0,0,0,13);l(0,4,-3,5.2,-3,10.5);l(0,5.5,2.8,6.6,2.8,12)};
 /* torres del fondo */
 torre(64,8,78,25,.9,[[66],[54]],.8);torre(43,8,70,23,.9,[[58],[47]],.8);torre(79,7,58,20,1,[[47]],.7);
 torre(54,12,90,34,.2,[[76],[63,0,1.15],[50]],1.15);
 /* cuerpo principal */
 almena(30,88,36,.5);
 torre(70,11,56,25,.25,[[44],[33]],.9);torre(35,10,52,23,.2,[[41],[31]],.9);torre(86,10,44,21,.45,[[33]],.8);
 /* gran salon con rosetón encendido */
 g.fillStyle=pared(53,30,0);g.beginPath();g.moveTo(X(42),Y(0));g.lineTo(X(42),Y(40));g.lineTo(X(53),Y(56));g.lineTo(X(64),Y(40));g.lineTo(X(64),Y(0));g.fill();
 g.fillStyle=techo(53,26,0);g.beginPath();g.moveTo(X(40.4),Y(38.6));g.lineTo(X(53),Y(58.5));g.lineTo(X(65.6),Y(38.6));g.lineTo(X(64),Y(39.2));g.lineTo(X(53),Y(55));g.lineTo(X(42),Y(39.2));g.fill();
 for(const c of[g,e]){c.fillStyle=c===g?'#7f98c6':'#fff';c.beginPath();c.arc(X(53),Y(43),3.5*u,0,7);c.fill()}
 for(const c of[g,e]){c.strokeStyle=c===g?'#fff':'#555';c.lineWidth=.5*u;for(let i=0;i<6;i++){const t=i*Math.PI/6;c.beginPath();c.moveTo(X(53)+Math.cos(t)*3.5*u,Y(43)+Math.sin(t)*3.5*u);c.lineTo(X(53)-Math.cos(t)*3.5*u,Y(43)-Math.sin(t)*3.5*u);c.stroke()}c.beginPath();c.arc(X(53),Y(43),1.4*u,0,7);c.stroke()}
 [46.6,53,59.4].forEach(x=>vent(x,26,1.5,1));
 almena(18,92,22,.12);[27,41,47,59,65,78].forEach((x,i)=>vent(x,12.5,.95,.5+az()*.5));
 torre(94,9,30,17,.35,[[19]],.7);torre(20,12,34,20,0,[[25]],.95);
 /* la puerta, al final del puente */
 for(const c of[g,e]){c.fillStyle=c===g?'#58709f':'#fff';c.beginPath();c.moveTo(X(16.6),Y(9));c.lineTo(X(16.6),Y(15));c.quadraticCurveTo(X(16.8),Y(19.6),X(20),Y(20.4));c.quadraticCurveTo(X(23.2),Y(19.6),X(23.4),Y(15));c.lineTo(X(23.4),Y(9));c.fill()}
 /* la roca */
 const ro=g.createLinearGradient(0,Y(15),0,Y(0));ro.addColorStop(0,'#b9c7de');ro.addColorStop(1,'#7f93b8');g.fillStyle=ro;g.beginPath();g.moveTo(X(12),Y(0));
 [[13,6],[16,8.6],[24,9],[30,11.5],[38,9.5],[47,12],[56,10],[66,12.4],[76,10],[85,12],[94,10.5],[101,11],[108,7],[114,5],[121,0]].forEach(p=>g.lineTo(X(p[0]),Y(p[1])));g.fill();
 g.fillStyle='rgba(255,255,255,.17)';for(let i=0;i<26;i++){const x=16+az()*96,y=1+az()*6.5,w=2+az()*5;g.beginPath();g.moveTo(X(x),Y(y));g.lineTo(X(x+w),Y(y+1+az()));g.lineTo(X(x+w*.8),Y(y-.8));g.fill()}
 palma(104,9,1.05,2.4);palma(109,6,.8,-1.6);cardon(101,10,.62);cardon(33,10,.5);
 /* el puente, desde la orilla izquierda hasta la puerta */
 const P=10,paso=10;g.fillStyle=(()=>{const q=g.createLinearGradient(0,Y(P+1),0,Y(0));q.addColorStop(0,'#fdfeff');q.addColorStop(.35,'#dbe5f4');q.addColorStop(1,'#a3b6d6');return q})();
 g.beginPath();g.rect(-5,Y(P),X(18)+5,P*u);for(let x=12-paso;X(x+paso)>-20;x-=paso){const a=X(x+1.3),b=X(x+paso-1.3),t=Y(P-.9);g.moveTo(a,Y(-1));g.lineTo(a,Y(3.6));g.bezierCurveTo(a,t,b,t,b,Y(3.6));g.lineTo(b,Y(-1));g.closePath()}g.fill('evenodd');
 g.fillStyle='#fff';g.fillRect(-5,Y(P+.5),X(18)+5,.8*u);
 /* barandal de perlas y faroles */
 for(let x=17,i=0;X(x)>-20;x-=paso/5,i++){g.fillStyle='#eef4fc';g.beginPath();g.arc(X(x),Y(P+1.5),.62*u,0,7);g.fill();
  if(i%5===2){g.fillStyle='#8ea2c6';g.fillRect(X(x)-.22*u,Y(P+6.4),.44*u,5.6*u);for(const c of[g,e]){c.fillStyle=c===g?'#fff6e2':'#fff';c.beginPath();c.arc(X(x),Y(P+7),1.05*u,0,7);c.fill()}}}
 return[A,E]}
function pintarEstrellas(k){const[c,g]=lz(W,hor,k),D=window.CIELO;g.fillStyle='#000';g.fillRect(0,0,W,hor);if(!D)return c;const z=hor/1850;
 const col=['#c4d8ff','#ffffff','#ffd9b0'];
 for(let i=0;i<D.S.length;i+=4){const x=W/2+D.S[i]*z,y=hor-D.S[i+1]*z,m=D.S[i+2]/10;if(x<-9||x>W+9)continue;const r=Math.max(.42,2.25-m*.36),a=tope(1.15-m*.15,.28,1);
  g.globalAlpha=a;g.fillStyle=col[D.S[i+3]];g.beginPath();g.arc(x,y,r,0,7);g.fill();
  if(m<2.2){const q=g.createRadialGradient(x,y,0,x,y,r*5);q.addColorStop(0,'rgba(190,212,255,.55)');q.addColorStop(1,'rgba(190,212,255,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r*5,0,7);g.fill()}}
 /* los planetas de esa noche */
 [['Júpiter',3.1,'#fff3dc'],['Marte',2.3,'#ffb48c']].forEach(([n,r,f])=>{const p=D.P[n],x=W/2+p[0]*z,y=hor-p[1]*z;g.globalAlpha=1;const q=g.createRadialGradient(x,y,0,x,y,r*5);q.addColorStop(0,f);q.addColorStop(.22,f);q.addColorStop(.3,'rgba(255,230,200,.35)');q.addColorStop(1,'rgba(255,230,200,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r*5,0,7);g.fill()});
 return c}
function constelaciones(){const D=window.CIELO;if(!D||!mapa)return;const z=hor/1850,x=v=>(W/2+v*z).toFixed(1),y=v=>(hor-v*z).toFixed(1);let s='';
 for(const id in D.C)D.C[id].forEach(l=>{let d='';for(let i=0;i<l.length;i+=2)d+=(i?'L':'M')+x(l[i])+' '+y(l[i+1]);s+='<path pathLength="1" d="'+d+'"/>'});
 const cen=id=>{let a=0,b=0,n=0;D.C[id].forEach(l=>{for(let i=0;i<l.length;i+=2){a+=l[i];b+=l[i+1];n++}});return[a/n,b/n]};
 const et=(t,p,dx,dy,c)=>{let px=W/2+p[0]*z+dx,py=hor-p[1]*z+dy;if(px<34||px>W-34||py<58)return;s+='<text class="'+(c||'')+'" x="'+px.toFixed(1)+'" y="'+py.toFixed(1)+'">'+t+'</text>'};
 et('Leo',cen('Leo'),-6,-4,'g');et('Virgo',cen('Vir'),16,4,'g');et('Cuervo',cen('Crv'),4,30,'g');et('Luna',D.P.Luna,54,5);et('Júpiter',D.P['Júpiter'],0,24);et('Régulo',D.P.Regulus,32,5);et('Espiga',D.P.Spica,30,5);
 mapa.setAttribute('viewBox','0 0 '+W+' '+H);mapa.innerHTML=s}

/* ===== WebGL ===== */
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;
uniform vec2 R;uniform float bruma,S,T,hor,agua,LH,N,sunI,moonR,moonI,cx;uniform vec3 cz,cm,ch,amb,cn;uniform vec2 sun,moon;uniform sampler2D tL,tE,tS;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*ns(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return v;}
const vec3 cS=vec3(1.,.78,.55);
vec3 cielo(vec2 p){float y=clamp(1.-p.y/hor,0.,1.);
 vec3 c=mix(ch,cm,smoothstep(0.,.44,y));c=mix(c,cz,smoothstep(.28,1.,y));
 float d=distance(p,sun)/R.y;c+=cS*sunI*(exp(-d*8.)*.5+exp(-d*2.6)*.2);
 float m=distance(p,moon)/R.y;c+=vec3(.55,.66,.95)*moonI*N*(exp(-m*16.)*.42+exp(-m*4.)*.15);
 return c;}
vec4 capa(vec2 p){vec2 q=vec2(p.x/R.x,(agua-p.y)/LH);if(q.y<0.||q.y>1.)return vec4(0.);return texture2D(tL,q);}
float luces(vec2 p){vec2 q=vec2(p.x/R.x,(agua-p.y)/LH);if(q.y<0.||q.y>1.)return 0.;return texture2D(tE,q).r;}
void main(){vec2 p=vec2(gl_FragCoord.x/S,R.y-gl_FragCoord.y/S);vec3 c;
 vec3 calida=vec3(1.,.8,.48);
 if(p.y<hor){c=cielo(p);
  vec4 st=texture2D(tS,vec2(p.x/R.x,1.-p.y/hor));float tw=.72+.28*sin(T*1.7+h2(floor(p/9.))*40.);c+=st.rgb*tw*smoothstep(.55,1.,N)*(1.-smoothstep(0.,.06,moonI*(1.-smoothstep(0.,moonR*3.2,distance(p,moon))))*.8);
  float ds=distance(p,sun),rs=R.y*.034;c=mix(c,vec3(1.,.95,.84),sunI*(1.-smoothstep(rs-1.,rs+1.5,ds)));
  float dm=distance(p,moon);if(dm<moonR+2.){vec2 k=(p-moon)/moonR;float r=length(k);
   vec3 perla=mix(vec3(1.,.985,.96),vec3(.78,.83,.95),smoothstep(-.2,1.15,dot(k,vec2(.55,.62))+.35*r));
   perla+=.07*vec3(sin(r*7.+k.x*3.),sin(r*7.+2.1+k.y*2.),sin(r*7.+4.2))*smoothstep(.2,1.,r);
   perla+=.35*exp(-dot(k-vec2(-.36,-.4),k-vec2(-.36,-.4))*16.);
   perla-=.07*smoothstep(.45,.7,fb(k*2.4+4.));
   float hu=(1.-smoothstep(moonR-1.2,moonR+.8,dm))*moonI;c=mix(c,mix(mix(c,vec3(1.),.62),perla,N),hu);}
  float yy=1.-p.y/hor;vec2 q=vec2(p.x/R.y*2.1+T*.0045,p.y/R.y*6.4);float f=fb(q+fb(q*1.7)*.55);
  float ban=smoothstep(.0,.12,yy)*(1.-smoothstep(.34,.82,yy));float den=smoothstep(.47,.8,f)*ban;
  float lu=smoothstep(.4,.85,f-fb(q+vec2(.05,-.12))*.25+.12);
  vec3 cc=mix(cn*.86+cm*.14,cn,lu);cc+=cS*sunI*.35*exp(-ds/R.y*3.4);c=mix(c,cc,den*mix(.86,.5,N));
  c=mix(c,ch,(1.-smoothstep(0.,.05,yy))*.35);
 }else{float d=clamp((p.y-hor)/(R.y-hor),0.,1.);float pr=1./(d+.045);
  float w1=ns(vec2(p.x*.016*pr*.55+T*.12,pr*9.+T*.55)),w2=ns(vec2(p.x*.05*pr*.4-T*.2,pr*21.-T*.8));float w=w1*.62+w2*.38;
  vec2 m=vec2(p.x+(w-.5)*(14.+d*70.),hor-(p.y-hor)*1.45-(w-.5)*(16.+d*60.));
  c=cielo(m);vec3 hondo=mix(cz,vec3(.05,.2,.42),.3)*mix(.86,.8,N);c=mix(c,hondo,.2+.5*d);
  c+=(w-.5)*mix(.12,.05,N)*(1.-d*.4);
  float ch1=smoothstep(.6,.86,w2*.6+w1*.5);
  float a=abs(p.x-sun.x+(w1-.5)*40.);c+=cS*sunI*(exp(-a/(16.+d*70.))*(.2+ch1*.95))*(1.-d*.35);
  a=abs(p.x-moon.x+(w1-.5)*46.);c+=vec3(.78,.86,1.)*moonI*N*(exp(-a/(13.+d*60.))*(.1+ch1*.8))*(1.-d*.3);
  if(p.y>agua){vec2 rf=vec2(p.x+(w-.5)*(5.+d*26.),2.*agua-p.y+(w1-.5)*3.);vec4 L=capa(rf);float k=.62*(1.-smoothstep(0.,1.,(p.y-agua)/(LH*.8)));
   c=mix(c,L.rgb/max(L.a,.001)*amb*.9+ch*.06,L.a*k);float lu=luces(rf);c+=calida*lu*N*k*1.1;
   a=0.;c+=vec3(1.)*(1.-smoothstep(0.,2.4,abs(p.y-agua-1.-w*3.)))*.16*(1.-N*.6);}
 }
 if(p.y<=agua){vec4 L=capa(p);vec3 l=L.rgb/max(L.a,.001);float al=(agua-p.y)/LH;
  l*=amb;l=mix(l,ch,.16*(1.-al)*(1.-N*.5));l=mix(l,mix(ch,vec3(1.),.35),bruma*(1.-N)*(1.-sunI*.0));l+=cS*sunI*.12*exp(-distance(p,sun)/R.y*2.2);
  float e=luces(p);l=mix(l,calida*1.08,e*smoothstep(.1,.75,N));c=mix(c,l,L.a);
  if(N>.05){float gl=0.;for(int i=0;i<6;i++){float t=float(i)*1.047;gl+=luces(p+vec2(cos(t),sin(t))*R.y*.007);}c+=calida*gl/6.*.42*N;}}
 c+=(h2(gl_FragCoord.xy+fract(T)*7.)-.5)/160.;
 gl_FragColor=vec4(c,1.);}`;
let gl=null,U={},pr=null,vivo=true;
function iniciarGL(){gl=lienzo.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:false});if(!gl)return false;
 const f=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);if(!f||!f.precision)return false;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
 pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error('programa');gl.useProgram(pr);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 'bruma R S T hor agua LH N sunI moonR moonI cx cz cm ch amb cn sun moon tL tE tS'.split(' ').forEach(n=>U[n]=gl.getUniformLocation(pr,n));return true}
function textura(n,c,nombre){const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);if(c.width>max||c.height>max){const k=Math.min(max/c.width,max/c.height),d=document.createElement('canvas');d.width=c.width*k|0;d.height=c.height*k|0;d.getContext('2d').drawImage(c,0,0,d.width,d.height);c=d}
 gl.activeTexture(gl.TEXTURE0+n);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
 for(const[p,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);gl.uniform1i(U[nombre],n);return t}
let tx=[];
function preparar(){medir();const dpr=Math.min(devicePixelRatio||1,2);
 if(gl){lente=Math.min(dpr,1.5)*esc;lienzo.width=Math.round(W*lente);lienzo.height=Math.round(H*lente);gl.viewport(0,0,lienzo.width,lienzo.height);
  tx.forEach(t=>gl.deleteTexture(t));const[A,E]=pintar(dpr),St=pintarEstrellas(dpr);tx=[textura(0,A,'tL'),textura(1,E,'tE'),textura(2,St,'tS')]}
 else{lienzo.hidden=true;let f=document.getElementById('plan-b');if(f)f.remove();const[A]=pintar(dpr);A.id='plan-b';A.style.cssText='position:absolute;opacity:'+(W>H?1:.5)+';left:0;top:'+(agua-LH)+'px;width:'+W+'px;height:'+LH+'px';caja.insertBefore(A,coche)}
 constelaciones();
 if(coche){coche.style.width=(u*24).toFixed(1)+'px';coche.style.top=(agua-10*u-u*24*.86).toFixed(1)+'px'}
 sucio=true}
function poner(n,v){if(v.length===2)gl.uniform2f(U[n],v[0],v[1]);else gl.uniform3f(U[n],v[0],v[1],v[2])}

/* ===== estado y ciclo ===== */
let h=15.5,hv=15.5,av=0,avv=0,sucio=true,t0=0,ult=0,cuadros=0,suma=0;
function astros(h){const ancho=W>H,D=window.CIELO,z=hor/1850;
 let sol,sI; if(h<24){const t=(18.62-h)/3.2;sol=[W*(ancho?.42:.26)+t*W*.16,hor-t*hor*.86+H*.034*.2];sI=suave(19.5,18.3,h)*mezcla(.62,1,suave(16.5,18.2,h))}
 else{const t=(h-30.25)/2.4;sol=[W*(ancho?.36:.3),hor-t*hor*.5];sI=suave(29.1,30.6,h)*.85}
 const L=D?D.P.Luna:[0,1200],cen=[W/2+L[0]*z,hor-L[1]*z];let lu;
 if(h<=22.5){const t=suave(17.1,22.7,h)/suave(17.1,22.7,22.5);lu=[mezcla(W*(ancho?.7:.87),cen[0],suave(21.6,22.45,h)),mezcla(hor+22,cen[1],Math.pow(t,.8))]}
 else{const t=tope((h-22.5)/7,0,1);lu=[cen[0]+t*W*.34,cen[1]+t*t*hor*.62]}
 return{sol,sI,lu,lI:suave(17.05,17.5,h)*(1-suave(29,30.1,h))}}
function dibujar(t){const k=clave(hv),a=astros(hv);
 caja.style.backgroundImage='linear-gradient('+css(k[0])+','+css(k[1])+' 45%,'+css(k[2])+' 74%,'+css(k[1])+' 75%,'+css(k[0])+')';
 if(gl){gl.uniform2f(U.R,W,H);gl.uniform1f(U.S,lente);gl.uniform1f(U.bruma,W>H?.08:.4*(1-suave(16.9,18,hv)*(1-suave(29,31,hv)*.5)));gl.uniform1f(U.T,QUIETO?12:(t/1000)%4000);gl.uniform1f(U.hor,hor);gl.uniform1f(U.agua,agua);gl.uniform1f(U.LH,LH);gl.uniform1f(U.N,k[5]);gl.uniform1f(U.sunI,a.sI);gl.uniform1f(U.moonI,a.lI);gl.uniform1f(U.moonR,tope(Math.min(W,H)*.052,19,34));
  poner('cz',k[0]);poner('cm',k[1]);poner('ch',k[2]);poner('amb',k[3]);poner('cn',k[4]);poner('sun',a.sol);poner('moon',a.lu);gl.drawArrays(gl.TRIANGLES,0,3)}
 if(coche){const fin=cx-30*u-u*20,x=mezcla(-u*6,fin,avv);coche.style.transform='translate3d('+x.toFixed(1)+'px,0,0)';coche.style.setProperty('--g',(x/(u*24)*300).toFixed(1)+'deg');coche.style.setProperty('--n',k[5].toFixed(2));coche.style.setProperty('--luz',css(k[3]))}}
function ciclo(t){if(!vivo)return;requestAnimationFrame(ciclo);
 const dh=h-hv,da=av-avv,mov=Math.abs(dh)>.002||Math.abs(da)>.0004;
 if(!mov&&!sucio&&(QUIETO||t-ult<48))return;           /* quieto: unos 20 cuadros por segundo bastan */
 const dt=Math.min(.08,(t-ult)/1000||.016);
 if(QUIETO){hv=h;avv=av}else{const q=1-Math.exp(-dt*6);hv+=dh*q;avv+=da*q}
 if(gl&&mov&&t-ult<400){suma+=t-ult;if(++cuadros===40){const m=suma/40;cuadros=suma=0;if(m>36&&esc>.5){esc*=.78;preparar()}}}   /* telefono lento: baja la nitidez, no la fluidez */
 ult=t;sucio=false;dibujar(t)}
try{if(!iniciarGL())gl=null}catch(e){console.warn('Sin WebGL:',e.message);gl=null}
if(gl)lienzo.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;preparar()});
preparar();requestAnimationFrame(ciclo);
let an=W,al=H,tr;addEventListener('resize',()=>{clearTimeout(tr);tr=setTimeout(()=>{if(caja.clientWidth!==an||Math.abs(caja.clientHeight-al)>90){an=caja.clientWidth;al=caja.clientHeight;preparar()}},180)});
document.addEventListener('visibilitychange',()=>{const v=!document.hidden;if(v&&!vivo){vivo=true;ult=0;requestAnimationFrame(ciclo)}else vivo=v});
window.Escena={hora(x,p){h=x;if(p!=null)av=p},saltar(x,p){h=hv=x;if(p!=null)av=avv=p;sucio=true},noche:()=>clave(h)[5],
 castillo:()=>({x:cx,y:agua-cw*1.05,r:cw})};
})();
