/* Luces y estrellas 3D para el momento de pegar una figurita. Todo se dibuja en un lienzo que se saca al terminar. */
const Magia=(()=>{
  let caja=null,x,W=0,H=0,cosas=[],raf=0,antes=0,som=0,somA=0,rayos=0,rayosA=0,foco=()=>[W/2,H/2],alTocar=null,giroR=0,cada=null;
  const az=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
  /* mancha de luz ya dibujada: es mucho más liviana que un degradado por chispa */
  const mancha=(c1,c2)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),d=g.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,c1);d.addColorStop(.25,c2);d.addColorStop(1,'rgba(255,190,40,0)');g.fillStyle=d;g.fillRect(0,0,64,64);return c};
  let LUZ,HALO;
  /* estrella de cinco puntas con relieve: 10 puntos de borde y un vértice adelante y otro atrás */
  const V=[...Array(10).keys()].map(i=>{const r=i%2?.46:1,a=i*TAU/10-Math.PI/2;return[Math.cos(a)*r,Math.sin(a)*r,0]}).concat([[0,0,.4],[0,0,-.4]]);
  const C=[...Array(10).keys()].flatMap(i=>[[i,(i+1)%10,10],[(i+1)%10,i,11]]);
  const ORO=[[122,74,10],[214,150,28],[250,208,74],[255,250,214]];
  const tono=k=>{k=Math.max(0,Math.min(.999,k))*3;const i=k|0,f=k-i,a=ORO[i],b=ORO[i+1];return`rgb(${a.map((v,j)=>Math.round(v+(b[j]-v)*f)).join()})`};
  function estrella(px,py,r,a,b,c,alfa){
    const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cc=Math.cos(c),sc=Math.sin(c);
    const P=V.map(([X,Y,Z])=>{let u=X*cc-Y*sc,v=X*sc+Y*cc,w=Z;[v,w]=[v*ca-w*sa,v*sa+w*ca];[u,w]=[u*cb+w*sb,w*cb-u*sb];return[u,v,w]});
    x.globalAlpha=alfa*.55;x.globalCompositeOperation='lighter';x.drawImage(LUZ,px-r*2.3,py-r*2.3,r*4.6,r*4.6);
    x.globalAlpha=alfa;x.globalCompositeOperation='source-over';x.lineWidth=.7;x.lineJoin='round';
    for(const[i,j,k]of C){const A=P[i],B=P[j],D=P[k],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=D[0]-A[0],vy=D[1]-A[1],vz=D[2]-A[2];
      let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nz<=0)continue;const m=Math.hypot(nx,ny,nz)||1,l=(-nx*.5-ny*.62+nz*.6)/m;
      x.fillStyle=x.strokeStyle=tono(.3+l*.72);x.beginPath();x.moveTo(px+A[0]*r,py+A[1]*r);x.lineTo(px+B[0]*r,py+B[1]*r);x.lineTo(px+D[0]*r,py+D[1]*r);x.closePath();x.fill();x.stroke()}
  }
  const F=700; // distancia de la cámara
  const tipos={
    /* t: edad, v: vida, posición y velocidad en tres ejes */
    estrella(o,dt,k){o.vy+=o.g*dt;const f=Math.pow(.42,dt);o.vx*=f;o.vz*=f;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.a+=o.ga*dt;o.b+=o.gb*dt;o.c+=o.gc*dt;
      const e=F/Math.max(120,F-o.z),r=o.r*e*Math.min(1,k*9)*(k>.7?1-(k-.7)/.3:1);if(r>.6)estrella(o.x0+o.x*e,o.y0+o.y*e,r,o.a,o.b,o.c,1)},
    chispa(o,dt,k){o.vy+=o.g*dt;const f=Math.pow(.25,dt);o.vx*=f;o.vy*=f;o.x+=o.vx*dt;o.y+=o.vy*dt;x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,k*8)*(1-k)*(.65+.35*Math.sin(o.t*16+o.s));const r=o.r*(1-.4*k);x.drawImage(LUZ,o.x-r,o.y-r,r*2,r*2)},
    onda(o,dt,k){const e=1-Math.pow(1-k,3);x.globalCompositeOperation='lighter';x.globalAlpha=(1-k)*.9;x.strokeStyle='#ffd95e';x.lineWidth=o.g*(1-k)+.5;x.beginPath();x.arc(o.x,o.y,o.r*e,0,TAU);x.stroke()},
    fogonazo(o,dt,k){x.globalCompositeOperation='source-over';x.globalAlpha=Math.pow(1-k,1.6)*o.g;const r=o.r*(.7+.5*k);x.drawImage(HALO,o.x-r,o.y-r,r*2,r*2)},
    /* sube en espiral alrededor del libro; detrás del libro no se ve */
    espiral(o,dt,k){const a=o.a+o.t*o.gb,z=Math.sin(a),X=W/2+Math.cos(a)*o.r0,Y=o.y0-o.vy*o.t,al=Math.min(1,k*6,(1-k)*4)*Math.max(0,Math.min(1,.35+z*1.6));if(al>.02)estrella(X,Y,o.r*(1+z*.45),Math.sin(o.t*o.ga)*.4,Math.sin(o.t*o.gc+o.a)*1.05,o.a+o.t,al)}
  };
  const poner=(tipo,o)=>{if(caja&&cosas.length<260)cosas.push({tipo:tipos[tipo],t:0,...o})};
  function haces(X,Y,n,largo,ang,alfa){
    x.globalCompositeOperation='lighter';x.globalAlpha=alfa;const g=x.createRadialGradient(X,Y,0,X,Y,largo);g.addColorStop(0,'rgba(255,214,90,.85)');g.addColorStop(.45,'rgba(255,180,40,.28)');g.addColorStop(1,'rgba(255,170,30,0)');x.fillStyle=g;x.beginPath();
    for(let i=0;i<n;i++){const a=ang+i*TAU/n,d=TAU/n*(i%2?.17:.28);x.moveTo(X,Y);x.lineTo(X+Math.cos(a-d)*largo,Y+Math.sin(a-d)*largo);x.lineTo(X+Math.cos(a+d)*largo,Y+Math.sin(a+d)*largo);x.closePath()}x.fill();
  }
  function cuadro(t){
    raf=requestAnimationFrame(cuadro);const dt=Math.min(.05,(t-antes)/1000||.016);antes=t;x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);
    const s=1-Math.pow(.004,dt);som+=(somA-som)*s;rayos+=(rayosA-rayos)*s;giroR+=dt*.35;const[X,Y]=foco(),L=Math.hypot(W,H);
    if(som>.01){const g=x.createRadialGradient(X,Y,W*.12,X,Y,L*.75);g.addColorStop(0,`rgba(58,44,8,${.42*som})`);g.addColorStop(.5,`rgba(20,34,18,${.8*som})`);g.addColorStop(1,`rgba(8,18,10,${.93*som})`);x.fillStyle=g;x.fillRect(0,0,W,H)}
    if(rayos>.01){haces(X,Y,12,L*.62,giroR,rayos*.8);haces(X,Y,9,L*.42,-giroR*1.4,rayos*.6)}
    cada?.(dt,X,Y);
    cosas=cosas.filter(o=>{o.t+=dt;if(o.t<0)return true;if(o.t>=o.v)return false;o.tipo(o,dt,o.t/o.v);return true});
  }
  return{
    abrir(){if(caja)return caja;LUZ??=mancha('rgba(255,252,225,1)','rgba(255,214,92,.62)');HALO??=mancha('rgba(255,253,236,1)','rgba(255,226,130,.85)');
      caja=document.createElement('div');caja.id='magia';caja.setAttribute('aria-hidden','true');const c=document.createElement('canvas');caja.append(c);document.body.append(caja);
      W=caja.clientWidth;H=caja.clientHeight;const k=Math.min(2,devicePixelRatio||1);c.width=W*k;c.height=H*k;x=c.getContext('2d');x.scale(k,k);
      caja.addEventListener('click',()=>alTocar?.());cosas=[];som=somA=rayos=rayosA=0;cada=null;foco=()=>[W/2,H/2];antes=performance.now();raf=requestAnimationFrame(cuadro);return caja},
    cerrar(){cancelAnimationFrame(raf);caja?.remove();caja=null;cosas=[];alTocar=cada=null},
    /** Se resuelve cuando termina p o cuando tocan la pantalla. */
    hasta(p){return Promise.race([p,new Promise(r=>alTocar=()=>r('salto'))])},
    luz(s,r){somA=s;rayosA=r},seguir(f){foco=f},emitir(f){cada=f},poner,az,
    polvo(X,Y,n,v=60,r=9){for(let i=0;i<n;i++){const a=az(0,TAU),q=az(.2,1)*v;poner('chispa',{x:X,y:Y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,g:-20,r:az(.35,1)*r,s:az(0,9),v:az(.6,1.5)})}},
    espiral(n){for(let i=0;i<n;i++)poner('espiral',{t:-i*.075,v:az(1.7,2.3),a:i*.83,gb:2.6,r0:W*az(.36,.5),y0:H*az(.86,1.02),vy:H*az(.36,.5),r:az(8,17),ga:az(1.5,4),gc:az(2,5)})},
    estallar(X,Y,n=30,fuerza=1){
      poner('fogonazo',{x:X,y:Y,r:W*.62*fuerza,g:1,v:.55});poner('onda',{x:X,y:Y,r:W*.75,g:16,v:.8});poner('onda',{t:-.12,x:X,y:Y,r:W*.55,g:8,v:.8});
      for(let i=0;i<n;i++){const a=i*TAU/n+az(-.15,.15),q=az(170,470)*fuerza;poner('estrella',{t:-az(0,.07),x0:X,y0:Y,x:0,y:0,z:0,vx:Math.cos(a)*q,vy:Math.sin(a)*q-150,vz:az(-120,520),g:430,r:az(13,29),a:az(-.5,.5),b:az(-1,1),c:az(0,6),ga:az(-.5,.5),gb:az(3,7)*(i%2?1:-1),gc:az(-2.5,2.5),v:az(1.3,2.2)})}
      this.polvo(X,Y,70,520,13)}
  };
})();

/* Sonidos hechos por el teléfono en el momento: no hay archivos que bajar. Si algo falla, la escena sigue muda. */
const Sonido=(()=>{
  let ctx=null;
  const seguro=f=>(...a)=>{try{return f(...a)}catch(e){console.warn(e)}};
  const ruido=c=>{const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b};
  const nodo=(c,a,...r)=>{r.reduce((x,y)=>(x.connect(y),y),a)};
  /* campanita: una nota con dos armónicos que se apagan antes */
  function campana(c,sal,t,f,v,dur){for(const[m,p,q]of[[1,1,1],[2.76,.34,.5],[5.4,.13,.25]]){const o=c.createOscillator(),g=c.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*p,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur*q);nodo(c,o,g,sal);o.start(t);o.stop(t+dur*q+.02)}}
  function salida(c){const m=c.createGain(),comp=c.createDynamicsCompressor(),eco=c.createDelay(1),re=c.createGain(),tono=c.createBiquadFilter();m.gain.value=.8;comp.threshold.value=-14;eco.delayTime.value=.17;re.gain.value=.34;tono.type='lowpass';tono.frequency.value=4200;nodo(c,m,comp,c.destination);nodo(c,m,eco,tono,re,eco);re.connect(comp);return m}
  function soplido(c,sal,t){const n=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();n.buffer=ruido(c);b.type='bandpass';b.Q.value=1.1;b.frequency.setValueAtTime(500,t);b.frequency.exponentialRampToValueAtTime(2600,t+.36);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.34,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+.42);nodo(c,n,b,g,sal);n.start(t);n.stop(t+.45)}
  function golpe(c,sal,t){
    const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(52,t+.2);g.gain.setValueAtTime(.95,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);nodo(c,o,g,sal);o.start(t);o.stop(t+.32);
    const n=c.createBufferSource(),b=c.createBiquadFilter(),h=c.createGain();n.buffer=ruido(c);b.type='lowpass';b.frequency.value=2400;h.gain.setValueAtTime(.5,t);h.gain.exponentialRampToValueAtTime(.0001,t+.07);nodo(c,n,b,h,sal);n.start(t);n.stop(t+.09);
    [1046.5,1318.5,1568,2093,2637].forEach((f,i)=>campana(c,sal,t+.05+i*.075,f,.2,1.3));
    for(let i=0;i<12;i++)campana(c,sal,t+.5+i*.085+Math.random()*.05,[2093,2349,2637,3136,3520,4186][Math.random()*6|0],.055*(1-i/15),.6);
  }
  let sal=null;
  return{golpe,soplido,salida,
    /** Los teléfonos solo dejan sonar si se prepara dentro de un toque. */
    preparar:seguro(()=>{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!ctx){ctx=new C();sal=salida(ctx)}if(ctx.state!=='running')ctx.resume?.()?.catch?.(()=>{})}),
    caer:seguro(()=>{if(ctx?.state==='running')soplido(ctx,sal,ctx.currentTime+.01)}),
    pegar:seguro(()=>{if(ctx?.state==='running')golpe(ctx,sal,ctx.currentTime+.005)})};
})();
