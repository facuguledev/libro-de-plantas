/* Luces y estrellas 3D para el momento de pegar una figurita. Todo se dibuja en un lienzo que se saca al terminar. */
const Magia=(()=>{
  let caja=null,x,lienzo,W=0,H=0,cosas=[],raf=0,antes=0,sombra,haz,foco=()=>[W/2,H/2],alTocar=null,cada=null,sucio=false,liviano=false,lentos=0,vistos=0;
  const az=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
  /* mancha de luz ya dibujada: es mucho más liviana que un degradado por chispa */
  const mancha=(c1,c2)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),d=g.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,c1);d.addColorStop(.25,c2);d.addColorStop(1,'rgba(255,190,40,0)');g.fillStyle=d;g.fillRect(0,0,64,64);return c};
  let LUZ,HALO,NOCHE,RAYOS,ESTRELLAS;
  /* estrella de cinco puntas con relieve: 10 puntos de borde y un vértice adelante y otro atrás */
  const V=[...Array(10).keys()].map(i=>{const r=i%2?.46:1,a=i*TAU/10-Math.PI/2;return[Math.cos(a)*r,Math.sin(a)*r,0]}).concat([[0,0,.4],[0,0,-.4]]);
  const C=[...Array(10).keys()].flatMap(i=>[[i,(i+1)%10,10],[(i+1)%10,i,11]]);
  const ORO=[[122,74,10],[214,150,28],[250,208,74],[255,250,214]];
  const tono=k=>{k=Math.max(0,Math.min(.999,k))*3;const i=k|0,f=k-i,a=ORO[i],b=ORO[i+1];return`rgb(${a.map((v,j)=>Math.round(v+(b[j]-v)*f)).join()})`};
  /* La estrella se dibuja una sola vez, en 32 posiciones de un giro completo; después cada una es una sola imagen. */
  const N=32,Q=96,R=34;
  function dibujarEstrellas(){
    const c=document.createElement('canvas');c.width=Q*N;c.height=Q;const g=c.getContext('2d');g.lineWidth=.7;g.lineJoin='round';
    for(let n=0;n<N;n++){
      const a=.32,b=n*TAU/N,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),px=Q*n+Q/2,py=Q/2;
      const P=V.map(([X,Y,Z])=>{const v=Y*ca-Z*sa,w=Y*sa+Z*ca;return[X*cb+w*sb,v,w*cb-X*sb]});
      g.globalAlpha=.5;g.drawImage(LUZ,px-Q/2,0,Q,Q);g.globalAlpha=1;
      for(const[i,j,k]of C){const A=P[i],B=P[j],D=P[k],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=D[0]-A[0],vy=D[1]-A[1],vz=D[2]-A[2];
        const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nz<=0)continue;const m=Math.hypot(nx,ny,nz)||1,l=(-nx*.5-ny*.62+nz*.6)/m;
        g.fillStyle=g.strokeStyle=tono(.3+l*.72);g.beginPath();g.moveTo(px+A[0]*R,py+A[1]*R);g.lineTo(px+B[0]*R,py+B[1]*R);g.lineTo(px+D[0]*R,py+D[1]*R);g.closePath();g.fill();g.stroke()}
    }
    return c;
  }
  function estrella(px,py,r,b,c,alfa){
    const n=((Math.round(b/TAU*N)%N)+N)%N,e=r/R,k=lienzo.k,co=Math.cos(c)*e*k,si=Math.sin(c)*e*k;
    x.globalAlpha=alfa;x.globalCompositeOperation='source-over';x.setTransform(co,si,-si,co,px*k,py*k);x.drawImage(ESTRELLAS,Q*n,0,Q,Q,-Q/2,-Q/2,Q,Q);x.setTransform(k,0,0,k,0,0);
  }
  /* rayos y fondo oscuro: imágenes chicas que se estiran; el teléfono solo las gira y las mueve */
  function dibujarRayos(){
    const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.translate(256,256);g.fillStyle='#ffd257';
    for(let i=0;i<12;i++)for(let s=1;s<=5;s++){const a=i*TAU/12,d=TAU/12*(i%2?.19:.3)*s/5;g.globalAlpha=.24;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a-d)*256,Math.sin(a-d)*256);g.lineTo(Math.cos(a+d)*256,Math.sin(a+d)*256);g.fill()}
    const m=g.createRadialGradient(0,0,0,0,0,256);m.addColorStop(0,'#000');m.addColorStop(.45,'rgba(0,0,0,.5)');m.addColorStop(1,'transparent');g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.fillStyle=m;g.fillRect(-256,-256,512,512);return c;
  }
  function dibujarNoche(){
    const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d'),d=g.createRadialGradient(80,80,6,80,80,60);d.addColorStop(0,'rgba(58,44,8,.42)');d.addColorStop(.5,'rgba(20,34,18,.8)');d.addColorStop(1,'rgba(8,18,10,.93)');g.fillStyle=d;g.fillRect(0,0,160,160);return c;
  }
  const copia=(o,clase)=>{const c=document.createElement('canvas');c.width=o.width;c.height=o.height;c.className=clase;c.getContext('2d').drawImage(o,0,0);return c};
  const preparar=()=>{LUZ??=mancha('rgba(255,252,225,1)','rgba(255,214,92,.62)');HALO??=mancha('rgba(255,253,236,1)','rgba(255,226,130,.85)');NOCHE??=dibujarNoche();RAYOS??=dibujarRayos();ESTRELLAS??=dibujarEstrellas()};
  const medida=()=>{const k=liviano?1:Math.min(1.5,devicePixelRatio||1);lienzo.width=W*k;lienzo.height=H*k;lienzo.k=k;x.setTransform(k,0,0,k,0,0)};
  const F=700; // distancia de la cámara
  const tipos={
    /* t: edad, v: vida, posición y velocidad en tres ejes */
    estrella(o,dt,k){o.vy+=o.g*dt;const f=Math.pow(.42,dt);o.vx*=f;o.vz*=f;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.a+=o.ga*dt;o.b+=o.gb*dt;o.c+=o.gc*dt;
      const e=F/Math.max(120,F-o.z),r=o.r*e*Math.min(1,k*9)*(k>.7?1-(k-.7)/.3:1);if(r>.6)estrella(o.x0+o.x*e,o.y0+o.y*e,r,o.b,o.c,1)},
    chispa(o,dt,k){o.vy+=o.g*dt;const f=Math.pow(.25,dt);o.vx*=f;o.vy*=f;o.x+=o.vx*dt;o.y+=o.vy*dt;x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,k*8)*(1-k)*(.65+.35*Math.sin(o.t*16+o.s));const r=o.r*(1-.4*k);x.drawImage(LUZ,o.x-r,o.y-r,r*2,r*2)},
    onda(o,dt,k){const e=1-Math.pow(1-k,3);x.globalCompositeOperation='lighter';x.globalAlpha=(1-k)*.9;x.strokeStyle='#ffd95e';x.lineWidth=o.g*(1-k)+.5;x.beginPath();x.arc(o.x,o.y,o.r*e,0,TAU);x.stroke()},
    fogonazo(o,dt,k){x.globalCompositeOperation='source-over';x.globalAlpha=Math.pow(1-k,1.6)*o.g;const r=o.r*(.7+.5*k);x.drawImage(HALO,o.x-r,o.y-r,r*2,r*2)},
    /* sube en espiral alrededor del libro; detrás del libro no se ve */
    espiral(o,dt,k){const a=o.a+o.t*o.gb,z=Math.sin(a),X=W/2+Math.cos(a)*o.r0,Y=o.y0-o.vy*o.t,al=Math.min(1,k*6,(1-k)*4)*Math.max(0,Math.min(1,.35+z*1.6));if(al>.02)estrella(X,Y,o.r*(1+z*.45),Math.sin(o.t*o.gc+o.a)*1.05,o.a+o.t,al)}
  };
  const poner=(tipo,o)=>{if(caja&&cosas.length<(liviano?70:150))cosas.push({tipo:tipos[tipo],t:0,...o})};
  function cuadro(t){
    raf=requestAnimationFrame(cuadro);const real=t-antes,dt=Math.min(.05,real/1000||.016);antes=t;
    /* si el teléfono no llega, se dibuja con menos detalle desde ese momento */
    if(!liviano&&++vistos>8){lentos=lentos*.9+(real>24?.1:0);if(lentos>.4){liviano=true;medida()}}
    if(sucio){x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);sucio=false}
    if(cada){const[X,Y]=foco();cada(dt,X,Y)}
    if(cosas.length){sucio=true;cosas=cosas.filter(o=>{o.t+=dt;if(o.t<0)return true;if(o.t>=o.v)return false;o.tipo(o,dt,o.t/o.v);return true})}
  }
  const lugar=(X,Y)=>`translate(${X}px,${Y}px)`;
  return{
    preparar,rayos:clase=>{preparar();return copia(RAYOS,clase)},
    abrir(){if(caja)return caja;preparar();
      caja=document.createElement('div');caja.id='magia';caja.setAttribute('aria-hidden','true');lienzo=document.createElement('canvas');lienzo.className='polvo';
      sombra=copia(NOCHE,'noche');haz=document.createElement('div');haz.className='haz';haz.append(copia(RAYOS,'giro'),copia(RAYOS,'giro dos'));
      caja.append(sombra,haz,lienzo);document.body.append(caja);W=caja.clientWidth;H=caja.clientHeight;
      const L=Math.hypot(W,H);caja.style.setProperty('--largo',L+'px');x=lienzo.getContext('2d');medida();this.enfocar(W/2,H/2);
      caja.addEventListener('click',()=>alTocar?.());cosas=[];cada=null;sucio=false;lentos=vistos=0;foco=()=>[W/2,H/2];antes=performance.now();raf=requestAnimationFrame(cuadro);return caja},
    /** Centra la luz en un punto; con acompanar() viaja sola junto a la foto. */
    enfocar(X,Y){foco=()=>[X,Y];for(const e of[sombra,haz]){e.getAnimations().forEach(a=>a instanceof CSSTransition||a.cancel());e.style.transform=lugar(X,Y)}},
    acompanar(puntos,duration,f){foco=f;for(const e of[sombra,haz])e.animate(puntos.map(([X,Y])=>({transform:lugar(X,Y)})),{duration,fill:'both'})},
    cerrar(){cancelAnimationFrame(raf);caja?.remove();caja=null;cosas=[];alTocar=cada=null},
    /** Se resuelve cuando termina p o cuando tocan la pantalla. */
    hasta(p){return Promise.race([p,new Promise(r=>alTocar=()=>r('salto'))])},
    luz(s,r){getComputedStyle(haz).opacity;sombra.style.opacity=s;haz.style.opacity=r},emitir(f){cada=f},poner,az,
    polvo(X,Y,n,v=60,r=9){for(let i=0;i<n;i++){const a=az(0,TAU),q=az(.2,1)*v;poner('chispa',{x:X,y:Y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,g:-20,r:az(.35,1)*r,s:az(0,9),v:az(.6,1.5)})}},
    espiral(n){for(let i=0;i<n;i++)poner('espiral',{t:-i*.075,v:az(1.7,2.3),a:i*.83,gb:2.6,r0:W*az(.36,.5),y0:H*az(.86,1.02),vy:H*az(.36,.5),r:az(8,17),ga:az(1.5,4),gc:az(2,5)})},
    estallar(X,Y,n=30,fuerza=1){
      poner('fogonazo',{x:X,y:Y,r:W*.62*fuerza,g:1,v:.55});poner('onda',{x:X,y:Y,r:W*.75,g:16,v:.8});poner('onda',{t:-.12,x:X,y:Y,r:W*.55,g:8,v:.8});
      for(let i=0;i<n;i++){const a=i*TAU/n+az(-.15,.15),q=az(170,470)*fuerza;poner('estrella',{t:-az(0,.07),x0:X,y0:Y,x:0,y:0,z:0,vx:Math.cos(a)*q,vy:Math.sin(a)*q-150,vz:az(-120,520),g:430,r:az(13,29),a:az(-.5,.5),b:az(-1,1),c:az(0,6),ga:az(-.5,.5),gb:az(3,7)*(i%2?1:-1),gc:az(-2.5,2.5),v:az(1.3,2.2)})}
      this.polvo(X,Y,liviano?18:42,520,14)}
  };
})();

/* Música de la escena, hecha por el teléfono: no hay archivos que bajar. Si algo falla, la escena sigue muda.
   Una sola melodía de cuatro notas que aparece tres veces: con misterio al llegar el álbum (la menor), en suspenso
   mientras la foto vuela (sol) y resuelta al pegarse (do mayor). Cada parte empieza junto con lo que se ve. */
const Sonido=(()=>{
  const seguro=f=>(...a)=>{try{return f(...a)}catch(e){console.warn(e)}};
  const nota=n=>440*Math.pow(2,(n-69)/12); // número de tecla del piano (69 = la) a frecuencia
  const nodo=(a,...r)=>{r.reduce((x,y)=>(x.connect(y),y),a)};
  const baja=(g,t,v,sube,dur)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+sube);g.gain.exponentialRampToValueAtTime(.0001,t+dur)};
  function onda(c,sal,t,tipo,f,v,sube,dur){const o=c.createOscillator(),g=c.createGain();o.type=tipo;o.frequency.value=f;baja(g,t,v,sube,dur);nodo(o,g,sal);o.start(t);o.stop(t+dur+.02)}
  /* campanita con cuerpo: se oye bien en un parlante chico */
  function campana(c,sal,t,n,v,dur=1.1){const f=nota(n);onda(c,sal,t,'triangle',f,v,.006,dur);onda(c,sal,t,'sine',f*2,v*.35,.004,dur*.6);onda(c,sal,t,'sine',f*4.1,v*.12,.003,dur*.25)}
  /* cuerdas: un acorde que crece y se va */
  function cuerdas(c,sal,t,notas,v,crece,queda,cae,luz0=2,luz1=4){for(const n of notas)for(const d of[-6,6]){const f=nota(n),o=c.createOscillator(),l=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;l.type='lowpass';l.frequency.setValueAtTime(f*luz0,t);l.frequency.linearRampToValueAtTime(f*luz1,t+crece+queda*.5);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+crece);g.gain.setValueAtTime(v,t+crece+queda);g.gain.linearRampToValueAtTime(0,t+crece+queda+cae);nodo(o,l,g,sal);o.start(t);o.stop(t+crece+queda+cae+.02)}}
  function aire(c,sal,t,dur,f0,f1,v,pico=.7){const N=Math.ceil(c.sampleRate*dur),b=c.createBuffer(1,N,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<N;i++)d[i]=Math.random()*2-1;const s=c.createBufferSource(),l=c.createBiquadFilter(),g=c.createGain();s.buffer=b;l.type='bandpass';l.Q.value=.9;l.frequency.setValueAtTime(f0,t);l.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+dur*pico);g.gain.exponentialRampToValueAtTime(.0001,t+dur);nodo(s,l,g,sal);s.start(t)}
  function sala(c){const m=c.createGain(),eco=c.createDelay(1),re=c.createGain(),tono=c.createBiquadFilter();eco.delayTime.value=.169;re.gain.value=.36;tono.type='lowpass';tono.frequency.value=3600;nodo(m,c.destination);nodo(m,eco,tono,re,eco);re.connect(c.destination);return m}

  const partes={
    /* 0 s llega el álbum · 1,5 s se abre y sale la luz · 2,7 s pasan las hojas */
    apertura:{dura:5,pico:.42,f(c,s){
      aire(c,s,0,1.1,300,1300,.16,.45);
      cuerdas(c,s,0,[57,64,69,72],.05,.7,.7,.5);
      [[.2,76],[.525,81],[.85,84],[1.175,88]].forEach(([t,n])=>campana(c,s,t,n,.17,1.2));
      cuerdas(c,s,1.4,[53,60,65,69,72],.055,.35,1.5,1.3,2,4.5);
      [77,81,84,89,93,96].forEach((n,i)=>campana(c,s,1.5+i*.055,n,.13,1.2));
      [[2.15,84],[2.475,81]].forEach(([t,n])=>campana(c,s,t,n,.13,1.1))}},
    /* 0 s aparece la foto en el centro · 0,9 a 2,4 s viaja · 2,7 s toca el papel */
    vuelo:{dura:3.6,pico:.55,f(c,s){
      const P=.3375;cuerdas(c,s,0,[55,62,67,72],.045,.3,.75,.3,2,3.5);cuerdas(c,s,P*4,[55,59,65,67,71],.05,.5,.75,.18,2.2,6);
      [79,84,86,91].forEach((n,i)=>campana(c,s,i*P,n,.19,1.1));
      [79,83,86,89,83,86,89,91].forEach((n,i)=>campana(c,s,(4+i/2)*P,n,.09+i*.013,.6));
      aire(c,s,1.75,.93,500,3600,.13,.93)}},
    /* 0 s golpe y melodía resuelta · desde 0,4 s el acorde dorado con las estrellas */
    pegar:{dura:4.2,pico:.88,f(c,s){
      const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(170,0);o.frequency.exponentialRampToValueAtTime(65,.16);baja(g,0,.42,.003,.24);nodo(o,g,c.destination);o.start(0);o.stop(.26);aire(c,s,0,.07,1800,900,.22,.1);
      [79,84,88].forEach((n,i)=>{campana(c,s,i*.12,n,.27,1);onda(c,s,i*.12,'triangle',nota(n-12),.12,.01,.4)});
      campana(c,s,.36,91,.34,2.2);campana(c,s,.36,84,.2,2.2);
      cuerdas(c,s,0,[60,67],.06,.05,.3,.2);cuerdas(c,s,.36,[48,60,64,67,72,76],.07,.05,.9,1.7,2.5,5);
      [96,91,88,96,100,103].forEach((n,i)=>campana(c,s,.72+i*.17,n,.12-.01*i,1.1))}},
    /* 0 s baja la barra · 0,75 s la insignia toma color: la misma melodía, más corta */
    insignia:{dura:3.2,pico:.7,f(c,s){aire(c,s,0,.5,400,1800,.12,.6);[67,72,76].forEach((n,i)=>campana(c,s,.3+i*.15,n,.14,.6));
      campana(c,s,.75,79,.3,1.8);campana(c,s,.75,84,.3,1.8);cuerdas(c,s,.75,[60,64,67,72],.06,.04,.5,1.2,2.5,5);[88,91,96,100].forEach((n,i)=>campana(c,s,.9+i*.08,n,.12,1))}},
    /* la misma melodía al revés y en menor: el color se va */
    pierde:{dura:3,pico:.5,f(c,s){aire(c,s,0,.5,400,1400,.1,.6);cuerdas(c,s,.6,[57,60,64,69],.05,.25,.5,1.2,3,1.5);[[.8,84],[1.05,81],[1.3,76],[1.6,69]].forEach(([t,n])=>campana(c,s,t,n,.2,1.2))}},
    hojas:{dura:.7,pico:.2,f(c,s){for(const t of[0,.08])aire(c,c.destination,t,.22,1400,4200,.3,.35);[72,77,81,84].forEach((n,i)=>campana(c,s,.03+i*.06,n,.12,.5))}}
  };
  /* cada parte se arma entera de antemano y con volumen parejo: durante la escena solo hay que reproducirla */
  let armadas=null,ctx=null,suenan=[];
  const grabar=({dura,pico,f})=>new Promise(ok=>{const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,o=new O(1,Math.ceil(44100*dura),44100);f(o,sala(o));o.oncomplete=e=>{const b=e.renderedBuffer,d=b.getChannelData(0),n=d.length;let m=.001;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(d[i]));for(let i=0;i<n;i++)d[i]*=pico/m*Math.min(1,(n-i)/4410);ok(b)};o.startRendering()}).catch(e=>console.warn(e));
  const armar=()=>armadas??=Object.fromEntries(Object.entries(partes).map(([k,p])=>[k,grabar(p)]));
  const callar=(en=.3)=>{for(const q of suenan){q.viva=false;if(q.g)q.g.gain.setTargetAtTime(0,ctx.currentTime,en/3)}suenan=[]};
  /* si una parte tarda en estar lista, entra por donde ya debería ir para no desfasarse de la imagen */
  function tocar(nombre,en,encima){
    if(!ctx)return;const t=performance.now(),q={viva:true,g:null};if(!encima)callar(en);suenan.push(q);
    Promise.all([armar()[nombre],ctx.state==='running'||ctx.resume()]).then(([b])=>{const tarde=(performance.now()-t)/1000;if(!b||!q.viva||tarde>b.duration-.1)return;
      const n=ctx.createBufferSource();q.g=ctx.createGain();n.buffer=b;n.connect(q.g);q.g.connect(ctx.destination);n.start(0,tarde>.04?tarde:0)}).catch(()=>{});
  }
  return{partes,
    armar:seguro(armar),
    /** Los teléfonos solo dejan sonar si se prepara dentro de un toque. */
    preparar:seguro(()=>{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx??=new C();if(ctx.state!=='running')ctx.resume()?.catch?.(()=>{});armar()}),
    apertura:seguro(()=>tocar('apertura',.1)),hojas:seguro(()=>tocar('hojas',0,true)),vuelo:seguro(()=>tocar('vuelo',.5)),pegar:seguro(()=>tocar('pegar',.12)),insignia:seguro(()=>tocar('insignia',.6)),pierde:seguro(()=>tocar('pierde',.6)),callar:seguro(callar)};
})();
