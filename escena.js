/* =====================================================================
   LA ESCENA: cielo, mar, castillo y carroza, con los colores de siempre
   (azul suave, marfil y oro).
   - Lo de atras (cielo, nubes, castillo, reflejo) lo pinta WebGL.
   - Lo de encima (banderas, anillo de estrellas, polvo de hada) va en un
     lienzo normal.
   Si el telefono no puede con WebGL queda el mismo castillo sin mar vivo.
   Escena.avance(0..1) mueve la carroza por el puente.
   Escena.mover(false) deja todo quieto.
   ===================================================================== */
(function(){
'use strict';
const caja=document.getElementById('escena'),lienzo=document.getElementById('cielo'),magia=document.getElementById('magia'),coche=document.getElementById('coche'),mc=magia.getContext('2d');
const mezcla=(a,b,t)=>a+(b-a)*t,tope=(x,a,b)=>Math.min(b,Math.max(a,x)),suave=(a,b,x)=>{const t=tope((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
const COL={cz:rgb('#7DB6E6'),cm:rgb('#BBDAF1'),ch:rgb('#F6F7F4'),cn:rgb('#FFFFFF')};

/* ===== medidas ===== */
let W=1,H=1,hor=1,agua=1,LH=1,cw=1,cx=1,u=1,esc=1,lente=1,ancho=false,banderas=[];
function medir(){W=caja.clientWidth;H=caja.clientHeight;ancho=W>H;
 /* vertical: el castillo arriba, para que se vea sobre el sobre y sobre la carta. Horizontal: a la derecha, como siempre */
 hor=Math.round(ancho?H*.79:H*.285);agua=hor+Math.round(ancho?H*.02:7);
 cw=ancho?Math.min(W*.29,H*.56,560,(hor-66)/1.31):Math.min(W*.5,H*.205);cx=ancho?W*.83:W*.52;u=cw/100;LH=Math.ceil(u*142);
 document.documentElement.style.setProperty('--orilla',agua+'px')}

/* ===== dibujo del castillo, el puente y los cerros ===== */
const lz=(w,h,k)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const g=c.getContext('2d');g.scale(k,k);return[c,g]};
function pintar(k){
 const[A,g]=lz(W,LH,k),X=x=>cx+(x-50)*u,Y=y=>LH-y*u;banderas=[];
 let sem=11;const az=()=>(sem=(sem*16807)%2147483647)/2147483647;
 const grad=(x0,x1,ps)=>{const q=g.createLinearGradient(x0,0,x1,0);ps.forEach(([a,c])=>q.addColorStop(a,c));return q};
 const ORO=(x,w)=>grad(X(x-w/2),X(x+w/2),[[0,'#B98F45'],[.25,'#F3E2B0'],[.6,'#CFAA63'],[1,'#94702F']]);
 /* cerros, muy claros */
 [[15,'rgba(214,230,243,.75)',.9],[9,'rgba(190,214,234,.8)',1.7]].forEach(([alto,col,q],n)=>{g.beginPath();g.moveTo(0,LH);
  for(let x=0;x<=W+6;x+=6){const s=x/u/60*q+n*4.1,y=(.5+.28*Math.sin(s*1.1)+.16*Math.sin(s*2.7+1)+.07*Math.sin(s*6.1+2)+.04*Math.sin(s*13))*alto*u;g.lineTo(x,LH-Math.max(1,y))}
  g.lineTo(W,LH);g.closePath();g.fillStyle=col;g.fill()});
 const pared=(x,w,l=0)=>{const c=(a,b,d)=>`rgb(${a-l*18},${b-l*11},${d-l*3})`;return grad(X(x-w/2),X(x+w/2),[[0,c(240,244,250)],[.2,c(255,255,255)],[.58,c(230,238,248)],[1,c(178,200,228)]])};
 const techo=(x,w,l=0)=>{const c=(a,b,d)=>`rgb(${a+l*22},${b+l*16},${d+l*8})`;return grad(X(x-w/2),X(x+w/2),[[0,c(147,190,232)],[.28,c(212,232,250)],[.62,c(127,174,223)],[1,c(84,132,186)]])};
 const vent=(x,y,s=1)=>{const f=(a,h)=>{g.beginPath();g.moveTo(X(x-a),Y(y));g.lineTo(X(x-a),Y(y+h*.6));g.quadraticCurveTo(X(x-a),Y(y+h),X(x),Y(y+h*1.12));g.quadraticCurveTo(X(x+a),Y(y+h),X(x+a),Y(y+h*.6));g.lineTo(X(x+a),Y(y));g.closePath()};
  f(1.45*s,3.9*s);g.fillStyle='#C29B52';g.fill();const q=g.createLinearGradient(0,Y(y+3.4*s),0,Y(y));q.addColorStop(0,'#FFF7DD');q.addColorStop(1,'#E9C77F');f(1*s,3.4*s);g.fillStyle=q;g.fill()};
 const hilo=(x0,x1,y,h=.9)=>{g.fillStyle=ORO((x0+x1)/2,x1-x0);g.fillRect(X(x0),Y(y),(x1-x0)*u,h*u)};
 const torre=(x,w,h,t,l,vs,ban)=>{const r=w/2;g.fillStyle=pared(x,w,l);g.fillRect(X(x-r),Y(h),w*u,h*u);
  g.fillStyle=pared(x,w*1.24,l);g.beginPath();g.moveTo(X(x-r),Y(h-3.4));g.lineTo(X(x-r*1.22),Y(h-.8));g.lineTo(X(x-r*1.22),Y(h+1.2));g.lineTo(X(x+r*1.22),Y(h+1.2));g.lineTo(X(x+r*1.22),Y(h-.8));g.lineTo(X(x+r),Y(h-3.4));g.closePath();g.fill();
  g.fillStyle='rgba(96,132,178,.28)';g.fillRect(X(x-r),Y(h-3.4),w*u,.9*u);hilo(x-r*1.26,x+r*1.26,h+1.9,1.1);
  g.fillStyle=techo(x,w*1.34,l);g.beginPath();g.moveTo(X(x-r*1.34),Y(h+1.6));g.quadraticCurveTo(X(x-r*.5),Y(h+t*.36),X(x),Y(h+t));g.quadraticCurveTo(X(x+r*.5),Y(h+t*.36),X(x+r*1.34),Y(h+1.6));g.quadraticCurveTo(X(x),Y(h-.2),X(x-r*1.34),Y(h+1.6));g.fill();
  g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=.32*u;for(const q of[-.66,-.24,.2,.62]){g.beginPath();g.moveTo(X(x+r*q*1.2),Y(h+1.3));g.quadraticCurveTo(X(x+r*q*.45),Y(h+t*.4),X(x),Y(h+t));g.stroke()}
  if(ban){g.strokeStyle='#B08A44';g.lineWidth=.5*u;g.beginPath();g.moveTo(X(x),Y(h+t-1));g.lineTo(X(x),Y(h+t+8*ban));g.stroke();g.fillStyle='#E2CE98';g.beginPath();g.arc(X(x),Y(h+t+.2),1*u*ban,0,7);g.arc(X(x),Y(h+t+8.2*ban),.7*u,0,7);g.fill();banderas.push([X(x),h+t+7.6*ban,ban])}
  (vs||[]).forEach(v=>vent(x+(v[1]||0),v[0],v[2]||1))};
 const almena=(x0,x1,h,l)=>{g.fillStyle=pared((x0+x1)/2,(x1-x0)*1.5,l);g.fillRect(X(x0),Y(h),(x1-x0)*u,h*u);for(let x=x0;x<x1-1;x+=3.2)g.fillRect(X(x),Y(h+2),1.9*u,2.2*u);hilo(x0,x1,h-1.2,.7)};
 const palma=(x,y,s,d)=>{g.strokeStyle='#9DB4C6';g.lineWidth=1.1*s*u;g.lineCap='round';g.beginPath();g.moveTo(X(x),Y(y));g.quadraticCurveTo(X(x+d*.4),Y(y+8*s),X(x+d*2),Y(y+15*s));g.stroke();
  const a=X(x+d*2),b=Y(y+15*s);g.fillStyle='#86AEC9';for(let i=0;i<8;i++){const t=Math.PI*(1.08+i*.121)+(i%2?.05:-.05),L=(7.2+(i%3))*s*u,ex=a+Math.cos(t)*L,ey=b+Math.sin(t)*L*.62+Math.abs(Math.cos(t))*L*.55;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+Math.cos(t)*L*.6,b+Math.sin(t)*L*.75,ex,ey);g.quadraticCurveTo(a+Math.cos(t)*L*.45,b+Math.sin(t)*L*.45,a,b);g.fill()}};
 torre(64,8,78,25,.9,[[66],[54]],.8);torre(43,8,70,23,.9,[[58],[47]],.8);torre(79,7,58,20,1,[[47]],.7);
 torre(54,12,90,32,.2,[[76],[63,0,1.15],[50]],1.1);
 almena(30,88,36,.5);
 torre(70,11,56,25,.25,[[44],[33]],.9);torre(35,10,52,23,.2,[[41],[31]],.9);torre(86,10,44,21,.45,[[33]],.8);
 /* gran salon con roseton */
 g.fillStyle=pared(53,30,0);g.beginPath();g.moveTo(X(42),Y(0));g.lineTo(X(42),Y(40));g.lineTo(X(53),Y(56));g.lineTo(X(64),Y(40));g.lineTo(X(64),Y(0));g.fill();
 g.fillStyle=techo(53,26,0);g.beginPath();g.moveTo(X(40.4),Y(38.6));g.lineTo(X(53),Y(58.5));g.lineTo(X(65.6),Y(38.6));g.lineTo(X(64),Y(39.2));g.lineTo(X(53),Y(55));g.lineTo(X(42),Y(39.2));g.fill();
 {const a=X(53),b=Y(43),R=3.7*u;g.fillStyle='#C29B52';g.beginPath();g.arc(a,b,R*1.22,0,7);g.fill();const q=g.createRadialGradient(a,b,0,a,b,R);q.addColorStop(0,'#FFF9E6');q.addColorStop(1,'#E6C278');g.fillStyle=q;g.beginPath();g.arc(a,b,R,0,7);g.fill();
  g.strokeStyle='#B08A44';g.lineWidth=.42*u;for(let i=0;i<6;i++){const t=i*Math.PI/6;g.beginPath();g.moveTo(a+Math.cos(t)*R,b+Math.sin(t)*R);g.lineTo(a-Math.cos(t)*R,b-Math.sin(t)*R);g.stroke()}g.beginPath();g.arc(a,b,R*.4,0,7);g.stroke()}
 [46.6,53,59.4].forEach(x=>vent(x,26,1.5));
 almena(18,92,22,.12);[28,41,47,59,65,78].forEach(x=>vent(x,12.5,.95));
 torre(94,9,30,17,.35,[[19]],.7);torre(20,12,34,20,0,[[25]],.95);
 /* la puerta, al final del puente */
 [[4.4,'#C29B52',1],[3.5,'#8A6A2F',0]].forEach(([r,c,o])=>{g.fillStyle=c;g.beginPath();g.moveTo(X(20-r),Y(9));g.lineTo(X(20-r),Y(15));g.quadraticCurveTo(X(20-r),Y(19.6+o),X(20),Y(20.4+o));g.quadraticCurveTo(X(20+r),Y(19.6+o),X(20+r),Y(15));g.lineTo(X(20+r),Y(9));g.fill()});
 g.strokeStyle='#E2CE98';g.lineWidth=.35*u;for(const d of[-1.6,0,1.6]){g.beginPath();g.moveTo(X(20+d),Y(9));g.lineTo(X(20+d),Y(19.4-Math.abs(d)*.5));g.stroke()}
 /* el puente */
 const P=10,paso=10;{const q=g.createLinearGradient(0,Y(P+1),0,Y(0));q.addColorStop(0,'#fff');q.addColorStop(.35,'#E6EFF8');q.addColorStop(1,'#B4CCE4');g.fillStyle=q}
 g.beginPath();g.rect(-5,Y(P),X(14.4)+5,P*u);for(let x=12-paso;X(x+paso)>-20;x-=paso){const a=X(x+1.3),b=X(x+paso-1.3),t=Y(P-.9);g.moveTo(a,Y(-1));g.lineTo(a,Y(3.6));g.bezierCurveTo(a,t,b,t,b,Y(3.6));g.lineTo(b,Y(-1));g.closePath()}g.fill('evenodd');
 g.fillStyle='#D9BE82';g.fillRect(-5,Y(P+.5),X(14.4)+5,.8*u);
 for(let x=13,i=0;X(x)>-20;x-=paso/5,i++){g.fillStyle='#fff';g.beginPath();g.arc(X(x),Y(P+1.5),.62*u,0,7);g.fill();
  if(i%5===2){g.fillStyle='#B08A44';g.fillRect(X(x)-.22*u,Y(P+6.4),.44*u,5.6*u);g.fillStyle='#FFF3D0';g.beginPath();g.arc(X(x),Y(P+7),1.05*u,0,7);g.fill()}}
 /* la roca */
 const ro=g.createLinearGradient(0,Y(13),0,Y(0));ro.addColorStop(0,'#E4EEF6');ro.addColorStop(1,'#A9C4DC');g.fillStyle=ro;g.beginPath();g.moveTo(X(7),Y(0));g.lineTo(X(10),Y(3.5));
 [[13,6],[16,8.6],[24,9],[30,11.5],[38,9.5],[47,12],[56,10],[66,12.4],[76,10],[85,12],[94,10.5],[101,11],[108,7],[114,5],[121,0]].forEach(p=>g.lineTo(X(p[0]),Y(p[1])));g.fill();
 g.fillStyle='rgba(255,255,255,.13)';for(let i=0;i<26;i++){const x=16+az()*94,y=1+az()*6.5,w=2+az()*5;g.beginPath();g.moveTo(X(x),Y(y));g.lineTo(X(x+w),Y(y+1+az()));g.lineTo(X(x+w*.8),Y(y-.8));g.fill()}
 palma(104,9,1.05,2.4);palma(109,6,.8,-1.6);
 return A}

/* ===== WebGL ===== */
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;
uniform vec2 R,sun;uniform float S,T,hor,agua,LH,V,oro;uniform vec3 cz,cm,ch,cn;uniform sampler2D tL;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*ns(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return v;}
const vec3 cS=vec3(1.,.86,.58);
vec3 cielo(vec2 p){float y=clamp(1.-p.y/hor,0.,1.);vec3 c=mix(ch,cm,smoothstep(0.,.5,y));c=mix(c,cz,smoothstep(.3,1.,y));
 float d=distance(p,sun)/V;c=mix(c,vec3(1.,.97,.88),exp(-d*3.4)*.75);c+=cS*oro*exp(-d*2.4)*.1;return c;}
vec4 capa(vec2 p){vec2 q=vec2(p.x/R.x,(agua-p.y)/LH);if(q.y<0.||q.y>1.)return vec4(0.);return texture2D(tL,q);}
void main(){vec2 p=vec2(gl_FragCoord.x/S,R.y-gl_FragCoord.y/S);vec3 c;
 if(p.y<hor){c=cielo(p);float yy=1.-p.y/hor;
  vec2 q=vec2(p.x/V*2.2+T*.006,p.y/V*5.6);float f=fb(q+fb(q*1.7)*.55);
  float ban=smoothstep(0.,.1,yy)*(1.-smoothstep(.5,1.,yy)*.75),den=smoothstep(.46,.78,f)*ban;
  float lu=smoothstep(.4,.85,f-fb(q+vec2(.05,-.12))*.25+.12);
  c=mix(c,mix(cm*.35+cn*.63,cn,lu),den*.9);c=mix(c,ch,(1.-smoothstep(0.,.07,yy))*.5);
 }else{float prof=(p.y-hor)/V,d=clamp(prof/.3,0.,1.),pr=1./(d+.045);
  float w1=ns(vec2(p.x*.016*pr*.55+T*.12,pr*9.+T*.5)),w2=ns(vec2(p.x*.05*pr*.4-T*.18,pr*21.-T*.7)),w=w1*.62+w2*.38;
  vec2 m=vec2(p.x+(w-.5)*(14.+d*60.),hor-(p.y-hor)*1.2-(w-.5)*(14.+d*40.));
  c=cielo(m);c=mix(c,vec3(.55,.75,.91),.28+.3*d);c+=(w-.5)*.13*(1.-d*.4);
  float ch1=smoothstep(.6,.86,w2*.6+w1*.5),a=abs(p.x-sun.x+(w1-.5)*40.);c+=cS*(exp(-a/(26.+d*80.))*(.08+ch1*.5));
  if(p.y>agua){vec2 rf=vec2(p.x+(w-.5)*(4.+d*22.),2.*agua-p.y+(w1-.5)*3.);vec4 L=capa(rf);float k=.55*(1.-smoothstep(0.,1.,(p.y-agua)/(LH*.7)));
   c=mix(c,L.rgb/max(L.a,.001),L.a*k);c+=(1.-smoothstep(0.,2.4,abs(p.y-agua-1.-w*3.)))*.2;}
  /* el mar se vuelve nube, como en el fondo de siempre */
  vec2 q=vec2(p.x/V*2.4-T*.005,p.y/V*4.2+3.);float f=fb(q+fb(q*1.6)*.6),mm=smoothstep(.0,.2,prof-.10+(f-.5)*.3);
  vec3 nube=mix(cm*.45+cn*.55,cn,smoothstep(.3,.72,f));nube=mix(nube,vec3(.96,.98,1.),smoothstep(.25,.9,prof)*.55);c=mix(c,nube,mm);
 }
 if(p.y<=agua){vec4 L=capa(p);vec3 l=L.rgb/max(L.a,.001);float al=(agua-p.y)/LH;l=mix(l,ch,.2*(1.-al));l+=cS*oro*.05;c=mix(c,l,L.a);
  float f=fb(vec2(p.x/V*4.+T*.012,p.y/V*9.));c=mix(c,vec3(1.),smoothstep(.42,.8,f)*(1.-smoothstep(0.,.13,al))*.75);}
 c+=(h2(gl_FragCoord.xy)-.5)/170.;gl_FragColor=vec4(c,1.);}`;
let gl=null,U={},pr=null,tx=null;
function iniciarGL(){gl=lienzo.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return false;
 const f=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);if(!f||!f.precision)return false;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
 pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error('programa');gl.useProgram(pr);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 'R sun S T hor agua LH V oro cz cm ch cn tL'.split(' ').forEach(n=>U[n]=gl.getUniformLocation(pr,n));return true}
function textura(c){const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);if(c.width>max||c.height>max){const k=Math.min(max/c.width,max/c.height),d=document.createElement('canvas');d.width=c.width*k|0;d.height=c.height*k|0;d.getContext('2d').drawImage(c,0,0,d.width,d.height);c=d}
 const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
 for(const[p,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);gl.uniform1i(U.tL,0);return t}
function nitidez(dpr){lente=Math.min(dpr,1.5)*esc;lienzo.width=Math.round(W*lente);lienzo.height=Math.round(H*lente);gl.viewport(0,0,lienzo.width,lienzo.height)}
function preparar(){medir();const dpr=Math.min(devicePixelRatio||1,2),A=pintar(dpr);
 magia.width=Math.round(W*dpr);magia.height=Math.round(H*dpr);mc.setTransform(dpr,0,0,dpr,0,0);sembrar();
 const v=document.getElementById('plan-b');if(v)v.remove();
 if(gl){nitidez(dpr);if(tx)gl.deleteTexture(tx);tx=textura(A)}
 else{lienzo.hidden=true;A.id='plan-b';A.style.cssText='position:absolute;left:0;top:'+(agua-LH)+'px;width:'+W+'px;height:'+LH+'px';caja.insertBefore(A,magia);caja.classList.add('sin-gl')}
 coche.style.width=(u*24).toFixed(1)+'px';coche.style.top=(agua-10*u-u*24*.86).toFixed(1)+'px';sucio=true}

/* ===== lienzo de encima: banderas, anillo de estrellas, polvo de hada, estrella fugaz ===== */
const sprite=(c,star)=>{const S=64,h=32,k=document.createElement('canvas');k.width=k.height=S;const g=k.getContext('2d'),r=g.createRadialGradient(h,h,0,h,h,h);r.addColorStop(0,`rgba(${c},1)`);r.addColorStop(.16,`rgba(${c},.75)`);r.addColorStop(.42,`rgba(${c},.16)`);r.addColorStop(1,`rgba(${c},0)`);g.fillStyle=r;g.fillRect(0,0,S,S);
 if(star){g.fillStyle=`rgba(${c},1)`;g.beginPath();g.moveTo(h,1);g.quadraticCurveTo(h+2.6,h-2.6,S-1,h);g.quadraticCurveTo(h+2.6,h+2.6,h,S-1);g.quadraticCurveTo(h-2.6,h+2.6,1,h);g.quadraticCurveTo(h-2.6,h-2.6,h,1);g.fill()}return k};
const EB=sprite('255,255,255',1),EO=sprite('206,172,98',1),PB=sprite('255,255,255'),PO=sprite('226,206,152');
let est=[],mot=[],ani=[],estela=[],fugaz=null,sigFugaz=5;
function sembrar(){const A=Math.random,n=Math.round(tope(W*H/17000,16,52)),alto=ancho?hor*.9:hor*.8;
 est=Array.from({length:n},()=>({x:A()*W,y:ancho||A()<.4?A()*alto:hor+(H-hor)*A(),r:2+A()*3.6,p:A()*6.28,s:.5+A()*1.2,o:A()<.4}));
 mot=Array.from({length:Math.round(n*.6)},()=>({x:A()*W,y:A()*H,r:1.2+A()*2.2,vy:4+A()*10,vx:(A()-.5)*8,p:A()*6.28,o:A()<.5}));
 ani=Array.from({length:46},(_,i)=>({a:i/46*6.283+A()*.1,d:(A()-.5)*.16,z:3+A()*A()*9,p:A()*6.28,v:.9+A()*.2,o:A()<.32}));estela=[]}
const punto=(im,x,y,z,a)=>{if(a<=0)return;mc.globalAlpha=a;mc.drawImage(im,x-z/2,y-z/2,z,z)};
function dibujarMagia(t,dt){mc.clearRect(0,0,W,H);const sec=t;
 for(const s of est){const k=Math.pow((Math.sin(sec*s.s+s.p)+1)/2,3);punto(s.o?EO:EB,s.x,s.y,s.r*7*(.6+.4*k),.15+.8*k)}
 for(const m of mot){m.y-=m.vy*dt;m.x+=m.vx*dt+Math.sin(sec*.8+m.p)*12*dt;if(m.y<-12){m.y=H+12;m.x=Math.random()*W}punto(m.o?PO:PB,m.x,m.y,m.r*6,.3+.4*(Math.sin(sec*2+m.p)+1)/2)}
 /* anillo de estrellas alrededor de la torre mayor */
 const ax=cx+3*u,ay=agua-84*u,rx=46*u,ry=13*u;
 for(const e of ani){const a=e.a+sec*.16*e.v,s=Math.sin(a),x=ax+Math.cos(a)*rx*(1+e.d),y=ay+s*ry*(1+e.d)-Math.cos(a)*7*u;const f=(s+1)/2,tw=.55+.45*Math.sin(sec*2.2+e.p);
  if(s<0&&Math.abs(x-ax)<13*u)continue;punto(e.o?EO:EB,x,y,e.z*tope(u/1.9,.8,2)*(1.1+f*.9),(.28+.72*f)*tw)}
 /* banderas al viento */
 for(let i=0;i<banderas.length;i++){const[x,y0,s]=banderas[i],y=agua-y0*u,L=8.4*s*u,A=3.6*s*u;mc.globalAlpha=1;const o=j=>Math.sin(sec*3.1+i*1.7-j*3.4)*j*.9*s*u;
  const q=mc.createLinearGradient(x,0,x+L,0);q.addColorStop(0,'#E9D49A');q.addColorStop(.5+.2*Math.sin(sec*3.1+i),'#C9A45A');q.addColorStop(1,'#E2CE98');mc.fillStyle=q;mc.beginPath();mc.moveTo(x,y);
  for(let j=0;j<=1.001;j+=.2)mc.lineTo(x+L*j,y+A*.32*j+o(j));for(let j=1;j>=-.001;j-=.2)mc.lineTo(x+L*(j===1?.8:j*.97),y+A*(1-.32*j)+o(j)*1);mc.closePath();mc.fill()}
 /* chispas que deja la carroza al avanzar */
 if(rapidez>.02&&estela.length<60&&Math.random()<.7){const r=u*24;estela.push({x:posX+r*(.1+Math.random()*.4),y:agua-10*u-Math.random()*r*.5,vx:-(8+Math.random()*24),vy:-6+Math.random()*16,l:0,L:.9+Math.random(),z:5+Math.random()*9,o:Math.random()<.5})}
 estela=estela.filter(p=>(p.l+=dt)<p.L);for(const p of estela){p.x+=p.vx*dt;p.y+=p.vy*dt;const k=1-p.l/p.L;punto(p.o?EO:EB,p.x,p.y,p.z*(.5+.5*k)*1.6,k)}
 if(!fugaz&&sec>sigFugaz)fugaz={x:W*(.02+Math.random()*.4),y:hor*(.06+Math.random()*.2),l:0};
 if(fugaz){fugaz.l+=dt;const k=fugaz.l/1.1,x=fugaz.x+k*W*.5,y=fugaz.y+k*hor*.2,tx=x-W*.13,ty=y-hor*.052,a=Math.sin(Math.PI*Math.min(1,k)),q=mc.createLinearGradient(tx,ty,x,y);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(1,`rgba(255,255,255,${.95*a})`);mc.globalAlpha=1;mc.strokeStyle=q;mc.lineWidth=2;mc.lineCap='round';mc.beginPath();mc.moveTo(tx,ty);mc.lineTo(x,y);mc.stroke();punto(EB,x,y,20,a);if(k>=1){fugaz=null;sigFugaz=sec+9+Math.random()*10}}
 mc.globalAlpha=1}

/* ===== ciclo: magia a toda velocidad, el cielo a ~20 cuadros ===== */
let lista=false,dormida=false,acum=0,av=0,avv=0,sucio=true,T=20,ult=0,ultGL=0,vivo=true,quieto=false,posX=0,rapidez=0,lentos=0,marcado=0;
function cocheEn(){let fin=cx-31*u-u*20;if(W>=1100)fin=Math.max(fin,W/2+298);posX=mezcla(-u*7,fin,avv);coche.style.transform='translate3d('+posX.toFixed(1)+'px,0,0)';coche.style.setProperty('--g',(posX/(u*24)*300).toFixed(1)+'deg')}
function pintarGL(){if(!gl)return;gl.uniform2f(U.R,W,H);gl.uniform1f(U.S,lente);gl.uniform1f(U.T,T);gl.uniform1f(U.hor,hor);gl.uniform1f(U.agua,agua);gl.uniform1f(U.LH,LH);gl.uniform1f(U.V,ancho?H:H*.62);gl.uniform1f(U.oro,avv);gl.uniform2f(U.sun,W*(ancho?.3:.16),hor*(ancho?.34:.42));
 for(const n of['cz','cm','ch','cn'])gl.uniform3f(U[n],...COL[n]);gl.drawArrays(gl.TRIANGLES,0,3)}
function ciclo(t){marcado=0;if(!vivo)return;const dt=Math.min(.05,ult?(t-ult)/1000:.016),paso=ult?t-ult:16;ult=t;
 const antes=avv;if(quieto)avv=av;else avv+=(av-avv)*(1-Math.exp(-dt*4.2));if(Math.abs(av-avv)<.0004)avv=av;rapidez=Math.abs(avv-antes)/dt;
 if(!quieto)T+=dt;
 if(avv!==antes||sucio)cocheEn();
 acum+=dt;if(sucio||(!quieto&&acum>=.03)){dibujarMagia(T,quieto?0:Math.min(.08,acum));acum=0}
 if(sucio||(!quieto&&t-ultGL>47)){pintarGL();ultGL=t;}
 if(gl&&!quieto&&!sucio&&paso<300){lentos=lentos*.95+paso*.05;if(lentos>42&&esc>.45){esc*=.75;lentos=16;nitidez(Math.min(devicePixelRatio||1,2));pintarGL()}}
 sucio=false;if(!quieto||avv!==av)pedir()}
function pedir(){if(!marcado&&vivo&&!dormida&&lista)marcado=requestAnimationFrame(ciclo)}
lienzo.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;preparar();pedir()});
lienzo.addEventListener('webglcontextrestored',()=>{tx=null;try{if(!iniciarGL())gl=null}catch(e){gl=null}if(gl){lienzo.hidden=false;caja.classList.remove('sin-gl')}preparar();pedir()});
quieto=document.documentElement.classList.contains('quieto');medir();
/* primero se ve la pagina, luego se pinta el cielo */
lista=false;requestAnimationFrame(()=>setTimeout(()=>{try{if(!iniciarGL())gl=null}catch(e){console.warn('Sin WebGL:',e.message);gl=null}lista=true;preparar();caja.classList.add('lista');pedir()},0));
let an=W,al=H,tr;addEventListener('resize',()=>{clearTimeout(tr);tr=setTimeout(()=>{if(caja.clientWidth!==an||Math.abs(caja.clientHeight-al)>90){an=caja.clientWidth;al=caja.clientHeight;if(lista){preparar();pedir()}else medir()}},160)});
document.addEventListener('visibilitychange',()=>{vivo=!document.hidden;ult=0;if(vivo)pedir();else if(marcado){cancelAnimationFrame(marcado);marcado=0}});
window.Escena={avance(p){p=tope(p,0,1);if(quieto)p=p>0?.12:0;if(p===av)return;av=p;pedir()},mover(si){quieto=!si;if(quieto){estela=[];fugaz=null;av=av>0?.12:0}ult=0;sucio=true;pedir()},dormir(si){dormida=si;ult=0;if(!si)pedir()}};
})();
