'use strict';
const $=s=>document.querySelector(s);
/** Crea elementos; los textos siempre van como texto, nunca como HTML. */
function h(tag,at={},...hijos){
  const e=document.createElement(tag);
  for(const[k,v]of Object.entries(at)){if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='class')e.className=v;else e.setAttribute(k,v===true?'':v)}
  e.append(...hijos.flat().filter(x=>x!=null&&x!==false&&x!==''));return e;
}
const DIB={camara:'M3 8.5h4L9 5.5h6l2 3h4v11H3zM12 10a3.6 3.6 0 100 7.2 3.6 3.6 0 000-7.2z',album:'M5 3h14v18H5zM9 3v18M12 8h4v5h-4z',enci:'M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM15.5 15.5L21 21M10.5 14c-3-2-3-5 0-7 3 2 3 5 0 7z',ojo:'M12 3L2 20h20zM12 10v4M12 17v.2',x:'M6 6l12 12M18 6L6 18',galeria:'M4 4h16v16H4zM4 16l5-5 4 4 2-2 5 5'};
function dib(n){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',DIB[n]);s.append(p);return s}
/** Silueta de cada grupo de plantas (dibujos.js). */
function sil(c){const s=dib('x');s.setAttribute('viewBox','0 0 64 64');s.setAttribute('class','sil');s.replaceChildren(...SIL[c].map((d,i)=>{const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',d);p.setAttribute('class',i?'t':'r');return p}));return s}
const CAPS={flor:'Flores y hierbas',trepadora:'Trepadoras y epífitas',arbusto:'Arbustos',arbol:'Árboles',agua:'Acuáticas, pastos y helechos'};
const AMBIENTES=['Jardín','Vereda o plaza','Huerta','Campo o pastizal','Bosque o monte','Sierra','Orilla de río o laguna','Playa o médano','Adentro de una casa'];
const POR=Object.fromEntries(PLANTAS.map(p=>[p.id,p]));
const RANGOS=[[0,'Aspirante'],[1,'Ayudante de campo'],[8,'Rastreador'],[20,'Explorador'],[45,'Naturalista'],[80,'Botánico de campo'],[120,'Jefe de expedición'],[200,'Maestro naturalista'],[PLANTAS.length,'Flora completa']];
const guardado={leer(k,d=''){try{return localStorage.getItem(k)??d}catch{return d}},poner(k,v){try{localStorage.setItem(k,v)}catch{}}};

/* ---------- fotos guardadas en el teléfono ---------- */
let bd,fotos=[];const urls=new Map();
const pedir=r=>new Promise((ok,mal)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>mal(r.error)});
async function abrirBD(){
  const r=indexedDB.open('libro-plantas',1);r.onupgradeneeded=()=>r.result.createObjectStore('fotos',{keyPath:'id'});
  bd=await pedir(r);fotos=(await pedir(bd.transaction('fotos').objectStore('fotos').getAll())).sort((a,b)=>b.fecha-a.fecha);
}
function escribir(fn){return new Promise((ok,mal)=>{const t=bd.transaction('fotos','readwrite');fn(t.objectStore('fotos'));t.oncomplete=()=>ok();t.onerror=t.onabort=()=>mal(t.error)})}
async function guardarFoto(f){await escribir(s=>s.put(f));fotos=[f,...fotos.filter(x=>x.id!==f.id)].sort((a,b)=>b.fecha-a.fecha);navigator.storage?.persist?.().catch(()=>{})}
async function borrarFoto(f){await escribir(s=>s.delete(f.id));fotos=fotos.filter(x=>x.id!==f.id);URL.revokeObjectURL(urls.get(f.id));urls.delete(f.id)}
const urlDe=f=>{if(!urls.has(f.id))urls.set(f.id,URL.createObjectURL(new Blob([f.datos],{type:'image/jpeg'})));return urls.get(f.id)};
const mias=id=>fotos.filter(f=>f.planta===id);
const encontradas=()=>new Set(fotos.filter(f=>f.planta).map(f=>f.planta)).size;
const fecha=t=>new Date(t).toLocaleDateString('es-AR',{day:'numeric',month:'long',year:'numeric'});
const hallazgos=()=>[...fotos].reverse(); // del primero al último
const especies=t=>new Set(fotos.filter(f=>POR[f.planta]&&t(POR[f.planta])).map(f=>f.planta)).size;
/** Insignias: [título, color del borde, dibujo (iconos/insignia-*.svg), cuántas hacen falta, qué hay que hacer, cuántas lleva] */
const INSIGNIAS=[
  ['Primera salida','flor','primera',1,'Registrar un hallazgo',()=>fotos.length],
  ['Ojo de flor','flor','flor',10,'10 flores o hierbas',()=>especies(p=>p.cap==='flor')],
  ['Trepadoras','trepadora','trepadora',3,'3 trepadoras',()=>especies(p=>p.cap==='trepadora')],
  ['Matorral','arbusto','arbusto',5,'5 arbustos',()=>especies(p=>p.cap==='arbusto')],
  ['Copas altas','arbol','arbol',8,'8 árboles',()=>especies(p=>p.cap==='arbol')],
  ['Orilla','agua','agua',3,'3 acuáticas, pastos o helechos',()=>especies(p=>p.cap==='agua')],
  ['Flora nativa','trepadora','nativa',10,'10 nativas de Buenos Aires',()=>especies(p=>p.ori==='N')],
  ['Etiqueta completa','arbusto','etiqueta',5,'5 hojas de herbario completas',()=>fotos.filter(f=>f.nota&&f.amb&&f.obs).length],
  ['Cinco ambientes','arbol','ambientes',5,'5 ambientes distintos',()=>new Set(fotos.map(f=>f.amb).filter(Boolean)).size]];
/* Insignias que tiene ahora: se ganan y se pierden según las plantas que haya. avisada: ya bajó la barra; vista: ya la miró en su pantalla */
let logros={};try{const x=JSON.parse(guardado.leer('insignias','{}'));if(x&&typeof x==='object')logros=x}catch{}
const ganadas=()=>INSIGNIAS.filter(i=>logros[i[0]]).map(i=>i[0]);
const anotarLogros=()=>guardado.poner('insignias',JSON.stringify(logros));
/** Pone al día las insignias y devuelve las que cambiaron: [insignia, perdida]. */
function revisarInsignias(callada=false){
  const cambios=[];for(const i of INSIGNIAS){const t=i[0],ok=i[5]()>=i[3];
    if(ok&&!logros[t]){logros[t]={fecha:Date.now(),vista:+callada,avisada:+callada};cambios.push([i,false])}else if(!ok&&logros[t]){delete logros[t];cambios.push([i,true])}}
  if(cambios.length)anotarLogros();return callada?[]:cambios;
}
/** Fecha como en las etiquetas de herbario: 30 DIC 2026 */
const fechaH=t=>{const d=new Date(t);return `${d.getDate()} ${'ENE FEB MAR ABR MAY JUN JUL AGO SEP OCT NOV DIC'.split(' ')[d.getMonth()]} ${d.getFullYear()}`};
const nro=(n,c=3)=>String(n).padStart(c,'0');
const nroH=f=>nro(hallazgos().findIndex(x=>x.id===f.id)+1,2);

/* ---------- moverse: cada lugar tiene su dirección, así funciona el botón «atrás» del teléfono ---------- */
const vista=$('#vista');let pasos=0,PAGS=[],pos=0,act=null,ocupado=false,alPasar=()=>{};
function ir(a){pasos++;if(location.hash==='#'+a)pintar();else location.hash=a}
$('#volver').onclick=()=>{if(pasos>0){pasos-=2;history.back()}else location.replace(location.hash.startsWith('#ficha/')?'#enciclopedia':'#')};
addEventListener('hashchange',()=>{if(hoja.open){alCerrar=null;hoja.close()}pintar()});
function pintar(){
  Magia.cerrar();Sonido.callar();giro=null;ocupado=false;toque=null;pasos=Math.max(0,pasos);
  const[q,a]=decodeURIComponent(location.hash.slice(1)).split('/');
  vista.className='';vista.scrollTop=0;act=null;$('#tope').hidden=!q;$('#donde').textContent='';
  if(q==='album')verAlbum(a);else if(q==='enciclopedia')verEnci();else if(q==='ficha'&&POR[a])verFicha(a);else if(q==='glosario')verGlosario();else if(q==='insignias')verInsignias();else if(q==='guia')verGuia();else verPortada();
}
function verPortada(){
  $('#tope').hidden=true;const n=encontradas(),r=RANGOS.filter(x=>n>=x[0]).pop()[1];
  const acceso=(ic,t,s,fn,cl='')=>h('button',{class:'acceso '+cl,onclick:fn},dib(ic),h('span',{},h('b',{},t),s));
  vista.replaceChildren(h('div',{class:'portada'},
    h('div',{class:'tapa'},h('img',{src:'iconos/emblema.svg',alt:'',width:150,height:150}),h('h1',{},'Explorador botánico'),h('p',{},'Flora de la Argentina')),
    h('div',{class:'credencial'},h('p',{class:'cinta'},'Credencial junior'),
      h('label',{},'Nombre',h('input',{value:guardado.leer('nombre'),maxlength:30,autocomplete:'off',oninput:e=>guardado.poner('nombre',e.target.value)})),
      h('p',{},h('b',{},r),n===1?', 1 especie registrada':`, ${n} especies registradas`),
      h('button',{class:'enlace',onclick:()=>ir('insignias')},`Mis insignias: ${ganadas().length} de ${INSIGNIAS.length}`)),
    h('div',{class:'accesos'},
      acceso('camara','Registrar una planta','Sacale una foto y averiguá qué es',pedirFoto,'principal'),
      acceso('album','Mi álbum',`${n} de ${PLANTAS.length} figuritas`,()=>ir('album')),
      acceso('enci','Enciclopedia',`${PLANTAS.length} especies`,()=>ir('enciclopedia'))),
    h('button',{class:'enlace'+(sinCopia()>=CADA_COPIA?' pendiente':''),onclick:adultos},sinCopia()>=CADA_COPIA?`${sinCopia()} plantas sin copia de seguridad`:'Copias de seguridad y ayuda')));
  setTimeout(recordarCopia,700);
}
function verInsignias(){
  $('#donde').textContent=`Insignias: ${ganadas().length} de ${INSIGNIAS.length}`;
  vista.replaceChildren(h('div',{class:'enci medallero'},h('h1',{},'Insignias'),
    h('ul',{class:'insignias'},INSIGNIAS.map(([t,c,d,meta,que,va])=>{const l=logros[t],nueva=l&&!l.vista;return h('li',{class:l?'ok c-'+c+(nueva?' nueva':''):''},nueva?parcheNuevo(d):parche(d),h('b',{},t),h('small',{},que),h('small',{class:'va'},nueva?'¡Nueva!':l?'Conseguida':`${Math.min(meta,va())} de ${meta}`))}))));
  for(const l of Object.values(logros))l.vista=1;anotarLogros();
}

/* ---------- libro: páginas que se dan vuelta ---------- */
function abrirLibro(pags,i,cambio){PAGS=pags;pos=Math.max(0,Math.min(pags.length-1,i));alPasar=cambio;vista.className='libro';vista.replaceChildren(act=armar(pos));cambio()}
function armar(i){
  const cont=PAGS[i]();
  if(!cont.classList.contains('cubierta'))cont.append(h('div',{class:'pie'},i>0&&h('button',{onclick:()=>hojear(-1)},'← Anterior'),PAGS[1]===indice&&i>2&&h('button',{class:'al-indice',onclick:()=>hojearHasta(1)},'Índice'),i<PAGS.length-1&&h('button',{onclick:()=>hojear(1)},'Siguiente →')));
  return h('section',{class:'pag'},cont,h('div',{class:'velo'}));
}
const calmo=matchMedia('(prefers-reduced-motion:reduce)');
let giro=null;
function preparar(d){const otra=armar(pos+d);giro={d,otra,arriba:d>0?act:otra,de:d>0?0:-180,a:d>0?-180:0};if(d>0)vista.prepend(otra);else{vista.append(otra);poner(0)}}
function poner(f){const g=giro.de+(giro.a-giro.de)*f;giro.f=f;giro.arriba.style.transform=`rotateY(${g}deg)`;giro.arriba.lastChild.style.opacity=Math.min(1,-g/90)}
function terminar(completo){
  const g=giro;if(!g)return Promise.resolve();ocupado=true;const f0=g.f||0,f1=completo?1:0,t0=performance.now(),dur=calmo.matches?0:Math.max(120,680*Math.abs(f1-f0));
  return new Promise(ok=>{let hecho=false;const fin=()=>{if(hecho)return;hecho=true;
      if(completo){pos+=g.d;act.remove();act=g.otra}else g.otra.remove();
      act.style.transform='';act.lastChild.style.opacity=0;giro=null;ocupado=false;alPasar();ok()};
    setTimeout(fin,dur+150);
    const paso=t=>{if(hecho)return;const k=dur?Math.min(1,(t-t0)/dur):1,e=1-Math.pow(1-k,2.4);poner(f0+(f1-f0)*Math.max(0,e));k<1?requestAnimationFrame(paso):fin()};requestAnimationFrame(paso)});
}
function hojear(d){if(ocupado||giro||!PAGS[pos+d])return;preparar(d);poner(0);return terminar(true)}
let toque=null,arrastro=false;
vista.addEventListener('pointerdown',e=>{arrastro=false;if(!act||!e.isPrimary||ocupado||e.target.closest('input,textarea'))return;toque={x:e.clientX,y:e.clientY,t:e.timeStamp}});
addEventListener('pointermove',e=>{
  if(!toque||!e.isPrimary)return;const dx=e.clientX-toque.x,dy=e.clientY-toque.y;
  if(!giro){if(Math.abs(dx)<12||Math.abs(dx)<Math.abs(dy)*1.3)return;const d=dx<0?1:-1;if(!PAGS[pos+d])return;arrastro=true;getSelection()?.removeAllRanges();preparar(d)}
  poner(Math.max(0,Math.min(1,-dx*giro.d/vista.clientWidth)));
});
function soltar(e){if(!toque)return;const v=Math.abs(e.clientX-toque.x)/Math.max(1,e.timeStamp-toque.t);toque=null;if(giro&&!ocupado)terminar(e.type==='pointerup'&&(giro.f>.3||(v>.45&&giro.f>.04)))}
addEventListener('pointerup',soltar);addEventListener('pointercancel',soltar);
vista.addEventListener('click',e=>{if(arrastro){e.stopPropagation();e.preventDefault();arrastro=false}},true);
vista.addEventListener('dragstart',e=>e.preventDefault());

/* ---------- álbum de figuritas: tapa, índice y un recuadro para cada especie ---------- */
const POR_PAGINA=9;
let INICIO={},LUGAR={},recien=null,porPegar=null,noticia=null;
const contar=()=>{const n=noticia;noticia=null;n?.()},termina=()=>{contar();return celebrar()};
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
const completa=f=>!!(f.nota&&f.amb&&f.obs);
const paginaDe=f=>LUGAR[f.planta||f.id];
function paginasAlbum(){
  const pags=[tapaAlbum,indice];INICIO={};LUGAR={};
  const grupo=(c,lista,fn)=>{INICIO[c]=pags.length;for(let i=0;i<lista.length;i+=POR_PAGINA){const l=lista.slice(i,i+POR_PAGINA);l.forEach(x=>LUGAR[x.id]=pags.length);pags.push(()=>fn(c,l))}};
  for(const c of Object.keys(CAPS))grupo(c,PLANTAS.filter(p=>p.cap===c),paginaFiguritas);
  const sin=hallazgos().filter(f=>!POR[f.planta]);if(sin.length)grupo('nada',sin,paginaSueltas);
  return pags;
}
function verAlbum(a){
  const pags=paginasAlbum(),f=fotos.find(x=>x.id===a),cambio=()=>{$('#donde').textContent=pos>1?`Página ${pos}`:'Mi álbum';history.replaceState(null,'','#album/p'+pos)};
  if(!a&&!calmo.matches)return entrada(pags,cambio);
  if(f&&recien===f.id&&!calmo.matches)return entradaMagica(pags,cambio,f);
  abrirLibro(pags,/^p\d+$/.test(a||'')?+a.slice(1):1,cambio);
  if(f)llegar(f,300);
}
/** El libro visto de lejos y en diagonal: se acerca girando y se abre en el índice. Un toque lo saltea. */
function entrada(pags,cambio){
  PAGS=pags;pos=1;alPasar=cambio;ocupado=true;vista.className='libro';$('#donde').textContent='Mi álbum';
  const ind=armar(1),cub=h('div',{class:'cub'},h('div',{},tapaAlbum()),h('div',{class:'guarda'})),
    libro=h('div',{class:'libro3d'},['sombra','contratapa','lomo','canto der','canto inf'].map(c=>h('div',{class:c})),ind,cub),
    escena=h('div',{class:'escena'},libro);
  let hecho=false;const fin=()=>{if(hecho)return;hecho=true;if(escena.parentNode!==vista)return;ind.classList.add('asoma');vista.replaceChildren(act=ind);ocupado=false;cambio()};
  escena.addEventListener('click',fin);vista.replaceChildren(escena);
  const z=libro.animate([{transform:'translateZ(-1500px) rotateX(50deg) rotateZ(46deg)',easing:'linear'},{offset:.26,transform:'translateZ(-1400px) rotateX(48deg) rotateZ(39deg)',easing:'cubic-bezier(.6,0,.25,1)'},{transform:'translateZ(0px) rotateX(0deg) rotateZ(0deg)'}],{duration:2200,fill:'both'}),
    t=cub.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(-180deg)'}],{duration:1250,delay:1450,easing:'cubic-bezier(.45,0,.3,1)',fill:'both'});
  Promise.all([z.finished,t.finished]).then(fin,()=>{});setTimeout(fin,3600);
}
/** Al pegar una figurita: el álbum llega volando de noche, se abre y sale luz de adentro. Un toque lo saltea. */
async function entradaMagica(pags,cambio,f){
  PAGS=pags;pos=1;alPasar=cambio;ocupado=true;vista.className='libro';$('#donde').textContent='Mi álbum';
  const ind=armar(1),luz=h('div',{class:'luz'}),cub=h('div',{class:'cub'},h('div',{},tapaAlbum()),h('div',{class:'guarda'})),
    libro=h('div',{class:'libro3d'},['sombra','contratapa','lomo','canto der','canto inf'].map(c=>h('div',{class:c})),ind,luz,cub),
    escena=h('div',{class:'escena magica'},Magia.rayos('rayos'),Magia.rayos('rayos dos'),libro);
  const lista=new Image();lista.src=urlDe(f);lista.decode?.().catch(()=>{});vista.replaceChildren(escena);Magia.abrir();
  const W=vista.clientWidth,H=vista.clientHeight,yc=vista.offsetTop+H/2,o={duration:2600,fill:'both'};let t=0;
  const an=[libro.animate([{transform:`translate3d(0px,${H*1.5}px,-1900px) rotateX(72deg) rotateY(-50deg) rotateZ(-210deg)`,easing:'cubic-bezier(.15,.75,.35,1)'},
      {offset:.42,transform:'translate3d(0px,0px,-1150px) rotateX(36deg) rotateY(0deg) rotateZ(-13deg)',easing:'ease-in-out'},
      {offset:.68,transform:'translate3d(0px,-30px,-1000px) rotateX(27deg) rotateY(0deg) rotateZ(5deg)',easing:'cubic-bezier(.6,0,.3,1)'},
      {transform:'translate3d(0px,0px,0px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)'}],o),
    cub.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(-180deg)'}],{duration:1000,delay:1250,easing:'cubic-bezier(.45,0,.3,1)',fill:'both'}),
    luz.animate([{opacity:0},{offset:.45,opacity:0},{offset:.66,opacity:1},{opacity:0}],o)];
  Magia.espiral(18);Sonido.apertura();
  let fuente=false;Magia.emitir(dt=>{t+=dt;if(Math.random()<dt*22)Magia.poner('chispa',{x:Magia.az(0,W),y:H*Magia.az(.3,1.1),vx:Magia.az(-14,14),vy:Magia.az(-130,-40),g:-30,r:Magia.az(3,10),s:Magia.az(0,9),v:Magia.az(1,2)});
    if(!fuente&&t>1.5){fuente=true;Magia.estallar(W/2,yc,14,.75)}});
  await Magia.hasta(Promise.race([Promise.all(an.map(x=>x.finished)).catch(()=>{}),pausa(3200)]));
  if(escena.parentNode!==vista)return termina();
  Magia.emitir(null);Magia.poner('fogonazo',{x:W/2,y:yc,r:Math.max(W,H),g:.85,v:.5});
  ind.classList.add('asoma');vista.replaceChildren(act=ind);an.forEach(x=>x.cancel());luz.remove();ocupado=false;cambio();llegar(f,60);
}
/** Todo el viaje de la foto en una sola curva: aparece en el centro, levita inclinándose, viaja y se apoya. u va de 0 a 1. */
function vueloDe(u,dx,dy,chica,g,alto,punto){
  const lim=x=>Math.max(0,Math.min(1,x)),suave=x=>(x=lim(x),x*x*x*(x*(6*x-15)+10)),S=Math.sin,
    entra=1-Math.pow(1-lim(u/.3),3),va=suave((u-.34)/.56),posa=Math.pow(lim((u-.88)/.12),2),vivo=entra*(1-suave((u-.72)/.28)),
    q=1-va,lomo=2*q*va,x=va*va*dx+lomo*(dx*.35),y=va*va*dy+lomo*(dy*.3-alto*.13)-vivo*9*S(u*15),
    e=(.12+.88*entra)*((1-va)+va*chica*1.16)*(1+.05*S(Math.PI*lim((u-.2)/.35)))*(1-posa*(1-1/1.16)),
    ry=-95*(1-entra)+vivo*27*S(u*10.5+.5),rx=vivo*17*S(u*8.4+1.2),rz=-10*(1-entra)+vivo*4*S(u*7)+g*va;
  if(punto)return[x,y];
  return`perspective(${900*e}px) translate(${x}px,${y}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${e})`;
}
/** La foto aparece en el centro exacto de la pantalla, donde está la luz, y de ahí va levitando hasta su recuadro. */
async function pegarConMagia(s){
  const caja=Magia.abrir(),yo=act,m=s.parentNode.getBoundingClientRect(),c=caja.getBoundingClientRect(),w=m.width+6,al=m.height+6,
    k=Math.min(c.width*.66/w,c.height*.46/al),G=w*k,A=al*k,cx=c.width/2,cy=c.height/2,px=m.left-c.left+m.width/2,py=m.top-c.top+m.height/2,
    fig=s.cloneNode(true),vuelo=h('div',{class:'vuelo',style:`left:${cx-G/2}px;top:${cy-A/2}px;width:${G}px;height:${A}px`},h('div',{class:'halo'}),fig,h('div',{class:'brillo'})),
    g=[...s.closest('ul').children].indexOf(s.closest('li'))%2?1.4:-1.2,
    N=90,dura=2700,donde=u=>{const[X,Y]=vueloDe(u,px-cx,py-cy,1/k,g,c.height,1);return[cx+X,cy+Y]},cuadros=[...Array(N+1).keys()].map(n=>({transform:vueloDe(n/N,px-cx,py-cy,1/k,g,c.height),opacity:Math.min(1,n/N/.08)})),fin=cuadros[N].transform;
  fig.classList.remove('por-pegar');fig.tabIndex=-1;fig.style.borderWidth=5*k+'px';fig.style.borderRadius=3*k+'px';vuelo.style.setProperty('--k',k);caja.append(vuelo);
  Magia.enfocar(cx,cy);Magia.luz(1,.9);Magia.poner('fogonazo',{x:cx,y:cy,r:G*1.1,g:.9,v:.6});
  Magia.emitir((dt,X,Y)=>{if(Math.random()<dt*36)Magia.polvo(X+Magia.az(-G/2,G/2),Y+Magia.az(-A/2,A/2),1,110,11)});
  const an=vuelo.animate(cuadros,{duration:dura,fill:'both'}),t0=performance.now();Sonido.vuelo();Magia.acompanar(cuadros.map((_,n)=>donde(n/N)),dura,()=>donde(Math.min(1,(performance.now()-t0)/dura)));
  let salto=await Magia.hasta(Promise.race([an.finished.catch(()=>{}),pausa(dura+600)]));if(act!==yo)return;
  vuelo.getAnimations().forEach(a=>a.cancel());vuelo.style.transform=fin;Sonido.pegar();contar();
  if(salto!=='salto'){
    Magia.emitir(null);Magia.enfocar(px,py);Magia.luz(.8,1);Magia.estallar(px,py,24);navigator.vibrate?.([35,40,20]);vuelo.classList.add('pegada');
    vuelo.animate([{transform:fin+' scale(1)'},{offset:.22,transform:fin+' scale(.94)'},{offset:.55,transform:fin+' scale(1.05)'},{transform:fin+' scale(1)'}],{duration:460,easing:'ease-out'});
    act.animate([{transform:'none'},{transform:'translate(0,7px) rotate(.5deg)'},{transform:'translate(-4px,-4px) rotate(-.35deg)'},{transform:'translate(2px,2px)'},{transform:'none'}],{duration:380,easing:'ease-out'});
    salto=await Magia.hasta(pausa(1400));if(act!==yo)return;
    if(salto!=='salto'){Magia.luz(0,0);vuelo.classList.add('quieta');await Magia.hasta(pausa(550));if(act!==yo)return}
  }
  s.classList.remove('por-pegar');Magia.cerrar();
}
/** Pasa varias hojas seguidas hasta la página pedida, como al buscar algo en un libro. */
async function hojearHasta(dest,max=4,dur=380,cada=70){
  const n=Math.abs(dest-pos),d=dest>pos?1:-1;
  if(ocupado||giro||!n||!PAGS[dest])return pos===dest;
  if(n===1){await hojear(d);return pos===dest}
  const k=calmo.matches?1:Math.min(n,max),yo=act,nuevas=[...Array(k-1).keys()].map(i=>armar(pos+d*(i+1)));nuevas.push(armar(dest));
  ocupado=true;for(const p of nuevas)d>0?vista.prepend(p):vista.append(p);
  const mueven=calmo.matches?[]:d>0?[yo,...nuevas.slice(0,-1)]:nuevas,de=d>0?0:-180,a=d>0?-180:0;
  const an=mueven.flatMap((p,i)=>{const o={duration:dur,delay:i*cada,easing:'cubic-bezier(.4,0,.35,1)',fill:'both'};
    return[p.animate([{transform:`rotateY(${de}deg)`},{transform:`rotateY(${a}deg)`}],o),p.lastChild.animate([{opacity:de?1:0},{opacity:a?1:0}],o)]});
  await Promise.race([Promise.all(an.map(x=>x.finished)).catch(()=>{}),pausa(dur+cada*k+400)]);
  if(act!==yo)return false;
  act=nuevas.pop();[yo,...nuevas].forEach(p=>p.remove());an.forEach(x=>x.cancel());pos=dest;ocupado=false;alPasar();return true;
}
/** Va hasta la figurita, la pega si es nueva y levanta su herbario. */
async function llegar(f,antes=0){
  const nueva=recien===f.id;recien=null;porPegar=nueva?f.id:null;const yo=act;
  await pausa(antes);if(act!==yo){porPegar=null;return termina()}
  if(nueva&&!calmo.matches)Sonido.hojas();
  const ok=await(nueva?hojearHasta(paginaDe(f),2,280,70):hojearHasta(paginaDe(f)));porPegar=null;if(!ok){Magia.cerrar();return termina()}
  const mia=act,s=[...act.querySelectorAll('.figu')].find(x=>x.dataset.f===f.id);s?.scrollIntoView({block:'nearest'});
  if(nueva&&s&&!calmo.matches)await pegarConMagia(s);else s?.classList.remove('por-pegar');
  await termina();
  if(act===mia&&!hoja.open)herbario(f);
}
function tapaAlbum(){
  const n=guardado.leer('nombre').trim();
  return h('div',{class:'cubierta',onclick:()=>hojear(1)},['a','b','c','d'].map(x=>h('span',{class:'esquina '+x})),
    h('p',{class:'sello'},'Explorador botánico'),h('img',{src:'iconos/emblema.svg',alt:'',width:200,height:200}),
    h('h2',{},'Álbum de plantas'),h('p',{},'Flora de la Argentina'),h('p',{class:'chapa'},n||`${PLANTAS.length} figuritas`));
}
function indice(){
  const n=encontradas(),sin=fotos.filter(f=>!POR[f.planta]).length,vistos=new Set(),ult=fotos.filter(f=>f.id!==recien&&POR[f.planta]&&!vistos.has(f.planta)&&vistos.add(f.planta)).slice(0,4);
  const fila=(c,t,s,v,m)=>h('button',{class:'capitulo c-'+c,onclick:()=>hojearHasta(INICIO[c])},c==='nada'?dib('enci'):sil(c),h('span',{},h('b',{},t),h('small',{},s),m&&h('span',{class:'barra'},h('span',{style:`width:${v?Math.max(3,100*v/m):0}%`}))),h('span',{class:'pagina'},INICIO[c]));
  return h('div',{class:'hoja indice'},h('div',{class:'titulo'},h('h2',{},'Índice'),h('p',{},`${n} de ${PLANTAS.length} figuritas pegadas`)),
    h('nav',{class:'capitulos'},Object.entries(CAPS).map(([c,t])=>{const m=PLANTAS.filter(p=>p.cap===c).length,v=especies(p=>p.cap===c);return fila(c,t,`${v} de ${m}`,v,m)}),
      !!sin&&fila('nada','Sin identificar',sin===1?'1 foto':`${sin} fotos`)),
    ult.length?h('section',{},h('h3',{},'Últimas figuritas'),h('div',{class:'ultimas'},ult.map(f=>h('button',{'aria-label':POR[f.planta].nom,onclick:()=>llegar(f)},h('img',{src:urlDe(f),alt:''})))))
      :!recien&&h('button',{class:'boton si',onclick:pedirFoto},dib('camara'),'Conseguir la primera'));
}
const cabecera=(c,t,s)=>h('div',{class:'banda baja c-'+c},c!=='nada'&&sil(c),h('h2',{},t),h('p',{},s));
function figurita(f,nom,n){return h('button',{class:'figu'+(completa(f)?' dorada':'')+(porPegar===f.id?' por-pegar':''),'data-f':f.id,'aria-label':`${nom}: abrir su herbario`,onclick:()=>herbario(f)},h('img',{src:urlDe(f),alt:'',decoding:'async'}),n>1&&h('span',{class:'veces'},`×${n}`))}
function paginaFiguritas(c,l){
  return h('div',{class:'hoja figuritas'},cabecera(c,CAPS[c],`De ${l[0].nom.toLowerCase()} a ${l[l.length-1].nom.toLowerCase()}`),
    h('ul',{class:'grilla c-'+c},l.map(p=>{const m=mias(p.id);return h('li',{class:m.length?'pegada':''},
      h('div',{class:'marco'},h('button',{class:'hueco','aria-label':`${p.nom}: falta. Abrir su hoja de herbario`,tabindex:m.length?-1:null,onclick:()=>hojaVacia(p)},sil(c),h('span',{},nro(p.n))),m.length>0&&figurita(m[0],p.nom,m.length)),
      h('b',{},p.nom))})));
}
function paginaSueltas(c,l){
  return h('div',{class:'hoja figuritas'},cabecera(c,'Sin identificar','Fotos que todavía no tienen su lugar'),
    h('ul',{class:'grilla c-nada'},l.map(f=>h('li',{class:'pegada'},h('div',{class:'marco'},figurita(f,'Sin identificar',1)),h('b',{},f.nota||fechaH(f.fecha))))));
}
function refrescar(){if(!act||ocupado||giro||!location.hash.startsWith('#album'))return;const y=act.scrollTop,n=armar(pos);act.replaceWith(n);act=n;n.scrollTop=y}
function banda(c,num,t,cien,mas){return h('div',{class:'banda c-'+c},c!=='nada'&&sil(c),h('p',{class:'num'},num),h('h2',{},t),cien&&h('p',{class:'cient',lang:'la'},cien),mas)}
/** El parche gris, como estaba en la pantalla de insignias, y encima el de color que lo va cubriendo. */
const parche=(d,x='')=>h('span',{class:'parche'+x},h('img',{src:`iconos/insignia-${d}.svg`,alt:'',width:100,height:100}));
const parcheNuevo=d=>h('span',{class:'doble'},parche(d),parche(d,' pinta'),h('span',{class:'aro'}),[...Array(8).keys()].map(i=>h('i',{style:`--a:${i*45}deg`})));
/* insignias que esperan su momento: la barra baja de a una, cuando terminó la escena del álbum */
let porCelebrar=[],celebrando=null;
function celebrarLuego(){
  for(const[i,perdida]of revisarInsignias()){const n=porCelebrar.findIndex(x=>x[0]===i);if(n>=0){porCelebrar.splice(n,1);continue}porCelebrar.push([i,perdida]);new Image().src=`iconos/insignia-${i[2]}.svg`}
}
/** Al abrir: avisa lo que cambió y lo que quedó sin anunciar, por ejemplo si se cerró la app en plena escena. */
function insigniasAlAbrir(){celebrarLuego();for(const i of INSIGNIAS)if(logros[i[0]]&&!logros[i[0]].avisada&&!porCelebrar.some(x=>x[0]===i))porCelebrar.push([i,false]);setTimeout(celebrar,1200)}
const celebrar=()=>celebrando??=(async()=>{while(porCelebrar.length)await mostrarInsignia(...porCelebrar.shift())})().finally(()=>celebrando=null);
function mostrarInsignia([t,c,d,meta,que,va],perdida=false){
  if(!perdida&&logros[t]){logros[t].avisada=1;anotarLogros()}
  return new Promise(ok=>{
    const barra=h('div',{class:'logro c-'+c+(perdida?' perdida':''),role:'status',popover:'manual'},parcheNuevo(d),h('div',{},h('p',{},perdida?'Insignia perdida':'¡Insignia conseguida!'),h('b',{},t),h('small',{},perdida?`${que}: ahora llevás ${va()}`:que)));
    let listo=false;const fin=()=>{if(listo)return;listo=true;barra.classList.add('sale');setTimeout(()=>{barra.remove();ok()},calmo.matches?0:280)};
    barra.addEventListener('click',fin);(hoja.open?hoja:document.body).append(barra);try{barra.showPopover?.()}catch{}
    Sonido.preparar();Sonido[perdida?'pierde':'insignia']();navigator.vibrate?.(perdida?[0,900,60]:[0,750,30,60,30]);setTimeout(fin,4200);
  });
}
/** El álbum solo muestra sus fotos; a la información se va por este enlace. */
const aEnci=(p,t='Buscarla en la enciclopedia')=>h('button',{class:'enlace',onclick:()=>ir('ficha/'+p.id)},t);
const tituloH=()=>{const n=guardado.leer('nombre').trim();return n?`Herbario de ${n}`:'Mi herbario'};
/** Hoja en blanco de una especie que todavía falta. */
function hojaVacia(p){
  panel(p.nom,h('p',{class:'cient',lang:'la'},p.cien),
    h('div',{class:'foto vacia'},h('div',{},sil(p.cap),h('p',{},'Acá va tu foto'))),
    h('div',{class:'etiqueta enblanco'},h('h3',{},tituloH()),h('dl',{},h('div',{},h('dt',{},'Familia'),h('dd',{},p.fam))),
      ['Fecha','Lugar','Ambiente','Observaciones'].map(t=>h('p',{},h('b',{},t)))),
    aEnci(p));
}
/** La hoja de herbario: sube desde abajo al tocar la figurita. */
function herbario(f){
  const p=POR[f.planta],estado=h('p',{class:'estado'}),pintarEstado=()=>{const x=[['nota','el lugar'],['amb','el ambiente'],['obs','las observaciones']].filter(([k])=>!f[k]).map(x=>x[1]);
    estado.classList.toggle('lista',!x.length);estado.textContent=x.length?`Para completarla: ${x.join(', ').replace(/, ([^,]*)$/,' y $1')}.`:'Hoja de herbario completa.'};
  const guarda=k=>async e=>{if((f[k]||'')!==e.target.value){f[k]=e.target.value;pintarEstado();if(await guardarSeguro(f)){celebrarLuego();celebrar()}}};
  const area=h('textarea',{maxlength:600,rows:2,placeholder:'Altura, aroma, insectos que la visitan…',onchange:guarda('obs')});area.value=f.obs||'';
  const amb=h('select',{onchange:guarda('amb')},h('option',{value:''},'Elegir'),AMBIENTES.map(a=>h('option',{value:a,selected:f.amb===a},a))),otras=p?mias(p.id):[];
  pintarEstado();
  panel(p?p.nom:'Sin identificar',p&&h('p',{class:'cient',lang:'la'},p.cien),
    h('button',{class:'foto','aria-label':'Ver la foto entera','aria-expanded':'false',onclick:e=>{const b=e.currentTarget;b.setAttribute('aria-expanded',String(b.parentNode.classList.toggle('ampliada')))}},h('img',{src:urlDe(f),alt:p?`Tu foto de ${p.nom}`:'Tu foto'})),
    otras.length>1&&h('div',{class:'ultimas tira'},otras.map(o=>h('button',{'aria-label':'Foto del '+fecha(o.fecha),'aria-pressed':String(o===f),onclick:()=>herbario(o)},h('img',{src:urlDe(o),alt:''})))),
    h('div',{class:'etiqueta'},h('h3',{},tituloH()),
      h('dl',{},[['N.º',nroH(f)],['Fecha',fechaH(f.fecha)],['Familia',p?p.fam:'Sin determinar']].map(([a,v])=>h('div',{},h('dt',{},a),h('dd',{},v)))),
      h('label',{class:'campo'},'Lugar',h('input',{value:f.nota||'',maxlength:60,autocomplete:'off',placeholder:'Dónde la encontraste',onchange:guarda('nota')})),
      h('label',{class:'campo'},'Ambiente',amb),h('label',{class:'campo'},'Observaciones',area),estado),
    !p&&boton('Volver a analizar',()=>analizar(f)),
    h('div',{class:'dos'},p&&aEnci(p,'Enciclopedia'),h('button',{class:'enlace',onclick:()=>opciones(f)},p?'Corregir o borrar':'Identificar a mano o borrar'),h('button',{class:'enlace',onclick:()=>ir('guia')},'Ayuda')));
  alCerrar=refrescar;
}

/* ---------- guía: qué es un herbario; aparece antes del primer registro ---------- */
let guiaVista=false;
function verGuia(){
  guiaVista=true;guardado.poner('guia','1');
  const pag=(c,n,t,...x)=>()=>h('div',{class:'hoja guia'},banda(c,`${n} de 5`,t),...x),P=t=>h('p',{},t),L=l=>h('dl',{class:'pasos'},l.flatMap(([a,b])=>[h('dt',{},a),h('dd',{},b)]));
  abrirLibro([
    pag('arbol',1,'¿Qué es un herbario?',P('Es una colección de plantas ordenadas e identificadas. Cada una lleva una etiqueta que cuenta qué es, dónde se la encontró y cuándo.'),
      P('Con los herbarios, los botánicos averiguan qué plantas crecen en cada lugar y cómo cambian con los años. El Instituto Darwinion, en San Isidro, guarda cientos de miles.'),
      P('En los herbarios clásicos las plantas se secan y se prensan. En el tuyo, cada muestra es una foto y la planta sigue viva en su lugar.')),
    pag('flor',2,'La foto',P('La foto es tu muestra. Cuanto más muestre, más fácil es saber qué planta es.'),
      L([['La flor o el fruto','Si tiene, es lo que mejor la distingue.'],['Las hojas','Que se vean la forma y el borde.'],['Una sola planta','De cerca, con buena luz y sin que se mueva el teléfono.']])),
    pag('trepadora',3,'La identificación',P('La app compara tu foto con 450 especies y te propone un nombre, con un porcentaje de certeza.'),
      L([['Comparala','Mirá si las hojas, la flor y el fruto coinciden con la descripción.'],['¿No coincide?','Elegí otra de las opciones.'],['¿Ninguna?','Guardala sin identificar. En los herbarios de verdad también hay plantas que esperan años hasta tener nombre.']])),
    pag('arbusto',4,'La etiqueta',P('El número, la fecha y la familia se completan solos. Lo demás lo sabés vos.'),
      h('div',{class:'etiqueta'},h('h3',{},'Ejemplo'),h('dl',{},[['N.º','07'],['Fecha','12 OCT 2026'],['Familia','Bignoniáceas']].map(([a,v])=>h('div',{},h('dt',{},a),h('dd',{},v)))),
        [['Lugar','Plaza del barrio, junto a la fuente'],['Ambiente','Vereda o plaza'],['Observaciones','Unos 8 m de alto. Casi sin hojas. Conté 4 abejorros.']].map(([a,v])=>h('p',{},h('b',{},a),h('span',{class:'mano'},v)))),
      P('En las observaciones va lo que la foto no muestra: la altura, el aroma, los insectos.')),
    pag('flor',5,'El álbum',P('Cada especie tiene su recuadro. Al registrarla, tu foto se pega ahí como una figurita.'),
      h('ul',{class:'grilla muestra c-flor','aria-hidden':'true'},['Falta','Pegada','Completa'].map((t,i)=>h('li',{class:i?'pegada':''},h('div',{class:'marco'},h('span',{class:'hueco'},sil('flor')),i>0&&h('span',{class:'figu'+(i>1?' dorada':'')},sil('flor'))),h('b',{},t)))),
      P('Tocá un recuadro para ver su hoja de herbario. Cuando la etiqueta tiene lugar, ambiente y observaciones, la figurita se vuelve dorada.'),
      h('button',{class:'boton si',onclick:pedirFoto},dib('camara'),'Registrar una planta'))
  ],0,()=>{$('#donde').textContent='El herbario'});
}
function opciones(f){
  const p=POR[f.planta];
  panel('Hallazgo '+nroH(f),boton(p?'Es otra planta: elegirla':'Elegir la planta en la lista',()=>elegir(f)),
    boton('Borrar este hallazgo',()=>panel('¿Borrar el hallazgo?',h('img',{class:'grande',src:urlDe(f),alt:''}),h('p',{},'Se pierden la foto y las notas. No se puede deshacer.'),boton('Conservarlo',()=>hoja.close()),boton('Borrar definitivamente',async()=>{await borrarFoto(f);alCerrar=null;hoja.close();history.replaceState(null,'','#album/p'+pos);pintar();avisar('Hallazgo borrado');celebrarLuego();celebrar()},'no')),'no'));
}
function elegir(f){
  const l=h('div'),b=q=>l.replaceChildren(...buscarPlantas(q).slice(0,60).map(p=>h('button',{class:'fila',onclick:()=>pegar(f,p)},h('span',{class:'numero c-'+p.cap},nro(p.n)),h('span',{},h('b',{},p.nom),h('small',{},h('i',{},p.cien)),porOtro(p,q)&&h('small',{class:'otro'},`También se llama ${porOtro(p,q)}`)))));b('');
  panel('¿Qué planta es?',h('input',{class:'buscar',type:'search','aria-label':'Buscar',placeholder:'Nombre común o científico',oninput:e=>b(e.target.value)}),l);
}

/* ---------- enciclopedia: base de datos con buscador ---------- */
const llano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
for(const p of PLANTAS){const pl=t=>' '+llano(t).replace(/[^a-z0-9]+/g,' ');p.b0=pl(p.nom);p.b1=pl(`${p.nom}, ${p.otros}, ${p.cien}, ${p.mas}`);p.b2=pl([p.fam,p.de,p.lugar,p.epoca,p.hoja,p.flor,p.fruto,p.nombre,p.ciencia,p.aviso,p.pel===2?'venenosa veneno':p.pel?'tóxica irritante':''].join(' '))}
/** Todas las palabras deben aparecer; primero las que coinciden en el nombre. */
function buscarPlantas(q,lista=PLANTAS){
  const ws=llano(q).split(/[^a-z0-9]+/).filter(Boolean);if(!ws.length)return lista;const n=/^\d+$/.test(q.trim())?+q:0;
  const en=(t,w)=>t.includes(' '+w),pts=p=>p.n===n?4:ws.every(w=>en(p.b0,w))?3:ws.every(w=>en(p.b1,w))?2:ws.every(w=>en(p.b1,w)||en(p.b2,w))?1:0;
  return lista.map(p=>[pts(p),p]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]||a[1].n-b[1].n).map(x=>x[1]);
}
/** Si se encontró por otro nombre, dice cuál. */
function porOtro(p,q){const ws=llano(q).split(/[^a-z0-9]+/).filter(Boolean);if(!ws.length||ws.every(w=>p.b0.includes(' '+w)))return'';return`${p.otros}, ${p.mas}`.split(', ').find(n=>n&&ws.every(w=>(' '+llano(n).replace(/[^a-z0-9]+/g,' ')).includes(' '+w)))||''}
const est={q:'',cap:'',solo:'',y:0};
const SOLO={nativas:['Nativas',p=>p.ori==='N'],peligro:['Venenosas',p=>p.pel===2],mias:['Ya registradas',p=>mias(p.id).length]};
function verEnci(){
  $('#donde').textContent=`${PLANTAS.length} especies`;const lista=h('div'),grupos=h('div',{class:'grupos',role:'group','aria-label':'Grupos'}),fil=h('div',{class:'filtros',role:'group','aria-label':'Filtros'}),cuenta=h('p',{class:'cuenta',role:'status'});
  const fila=p=>{const m=mias(p.id);return h('button',{class:'fila',onclick:()=>{est.y=vista.scrollTop;ir('ficha/'+p.id)}},h('span',{class:'numero c-'+p.cap},nro(p.n)),h('span',{},h('b',{},p.nom),h('small',{},h('i',{lang:'la'},p.cien),` · ${p.fam}`),porOtro(p,est.q)&&h('small',{class:'otro'},`También se llama ${porOtro(p,est.q)}`),m.length>0&&h('small',{class:'otro'},'Está en tu álbum')),h('img',{src:fotoDe(p),alt:'',loading:'lazy',decoding:'async'}))};
  const pintarLista=()=>{
    const base=PLANTAS.filter(p=>(!est.cap||p.cap===est.cap)&&(!est.solo||SOLO[est.solo][1](p))),r=buscarPlantas(est.q,base);
    const chip=(t,on,fn)=>h('button',{'aria-pressed':String(on),onclick:()=>{fn();pintarLista()}},t);
    grupos.replaceChildren(...Object.entries(CAPS).map(([c,t])=>h('button',{class:'c-'+c,'aria-pressed':String(est.cap===c),onclick:()=>{est.cap=est.cap===c?'':c;pintarLista()}},sil(c),t)));
    fil.replaceChildren(...Object.entries(SOLO).map(([k,[t]])=>chip(t,est.solo===k,()=>est.solo=est.solo===k?'':k)));
    cuenta.textContent=r.length?(r.length===1?'1 especie':`${r.length} especies`):'Sin resultados. Probá con otra palabra o quitá un filtro.';
    lista.replaceChildren(...(est.q.trim()?r.map(fila):Object.entries(CAPS).flatMap(([c,t])=>{const ps=r.filter(p=>p.cap===c);return ps.length?[h('h2',{class:'c-'+c},t),...ps.map(fila)]:[]})));
  };
  vista.replaceChildren(h('div',{class:'enci'},h('h1',{},'Enciclopedia'),
    h('input',{class:'buscar',type:'search',value:est.q,'aria-label':'Buscar en la enciclopedia',placeholder:'Nombre, familia, abejorro, veneno…',oninput:e=>{est.q=e.target.value;pintarLista()}}),
    grupos,fil,cuenta,lista,h('button',{class:'enlace',onclick:()=>{est.y=vista.scrollTop;ir('glosario')}},'Glosario de botánica')));
  pintarLista();vista.scrollTop=est.y;
}
const GLOS=Object.entries(GLOSARIO).map(([t,d])=>({t,d,raiz:llano(t).replace(/s$/,'').replace(/(ad|os|ace|or|brid)[ao]$/,'$1[ao]')}));
const defs=l=>h('dl',{class:'glos'},l.flatMap(g=>[h('dt',{'data-t':g.t},g.t[0].toUpperCase()+g.t.slice(1)),h('dd',{},g.d)]));
function verGlosario(){$('#donde').textContent='Glosario';vista.replaceChildren(h('div',{class:'enci'},h('h1',{},'Glosario'),h('br'),defs(GLOS)))}
function verFicha(id){
  abrirLibro(PLANTAS.map(p=>()=>ficha(p)),PLANTAS.indexOf(POR[id]),()=>{const p=PLANTAS[pos];$('#donde').textContent='Enciclopedia';history.replaceState(null,'','#ficha/'+p.id)});
}
function ojo(p,marcar){return p.pel?h('div',{class:'ojo'+(p.pel===2?' fuerte':'')},dib('ojo'),h('span',{},marcar(p.aviso))):null}
/** Subraya los términos del glosario y los anota en usados; al tocarlos baja a su definición. */
const TERMINO=new RegExp('(?<![a-z0-9])(?:'+GLOS.map(g=>g.raiz).sort((a,b)=>b.length-a.length).join('|')+')(?:es|s)?(?![a-z0-9])','g');
function subrayar(t,usados){
  const l=llano(t),r=[];let i=0;
  for(const m of l.matchAll(TERMINO)){const g=GLOS.find(g=>new RegExp('^'+g.raiz+'(es|s)?$').test(m[0])),f=m.index+m[0].length;usados.add(g);
    r.push(t.slice(i,m.index),h('button',{class:'termino',onclick:e=>{const d=[...e.target.closest('.ficha').querySelectorAll('.glos dt')].find(x=>x.dataset.t===g.t);d.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});d.classList.add('visto');setTimeout(()=>d.classList.remove('visto'),2500)}},t.slice(m.index,f)));i=f}
  return[...r,t.slice(i)];
}
const fotoDe=p=>`fotos/${p.id}.webp`;
const ORI={N:'Nativa de Buenos Aires',A:'Nativa de otra región argentina',E:'Exótica'};
function ficha(p){
  const m=mias(p.id),usados=new Set(),marcar=t=>subrayar(t,usados),sec=(t,x)=>h('section',{},h('h3',{},t),h('p',{},marcar(x)));
  return h('article',{class:'hoja ficha'},
    banda(p.cap,`N.º ${nro(p.n)}`,p.nom,p.cien,h('p',{},`También se llama: ${p.otros}.`)),
    h('figure',{class:'refe'},h('img',{src:fotoDe(p),alt:`Foto de ${p.nom}`,decoding:'async'}),h('figcaption',{},`Foto: ${p.foto}`)),
    !!m.length&&h('button',{class:'fila',onclick:()=>ir('album/'+m[0].id)},h('span',{class:'numero c-'+p.cap},nroH(m[0])),h('span',{},h('b',{},'Está en tu álbum'),h('small',{},m[0].nota||fecha(m[0].fecha)))),
    p.pel===2&&ojo(p,marcar),
    h('dl',{class:'tabla'},[['Familia',p.fam],['Origen',`${ORI[p.ori]} (${p.de})`],['Altura',p.alto],['Floración',p.epoca],['Dónde buscarla',p.lugar]].flatMap(([a,v])=>[h('dt',{},a),h('dd',{},marcar(v))])),
    h('section',{class:'ciencia'},h('h3',{},'Lo que se sabe'),h('p',{},marcar(p.ciencia))),
    sec('Hojas',p.hoja+'.'),sec('Flor',p.flor+'.'),sec('Fruto',p.fruto+'.'),sec('El nombre',p.nombre),
    p.pel===1&&ojo(p,marcar),
    !!usados.size&&h('section',{},h('h3',{},'Términos de esta ficha'),defs(GLOS.filter(g=>usados.has(g)))));
}

/* ---------- paneles ---------- */
const hoja=$('#hoja');let alCerrar=null;
function panel(titulo,...cont){
  hoja.setAttribute('aria-label',titulo);
  hoja.replaceChildren(h('div',{class:'panel'+(cont.flat().some(x=>x?.matches?.('.foto,.grande,.mirando'))?' justa':'')},h('div',{class:'cab'},h('h2',{},titulo),h('button',{class:'cerrar','aria-label':'Cerrar',onclick:()=>hoja.close()},dib('x'))),...cont.flat().filter(Boolean)));
  if(!hoja.open)hoja.showModal();hoja.scrollTop=0;
}
hoja.addEventListener('click',e=>{if(e.target===hoja)hoja.close()});
hoja.addEventListener('close',()=>{const f=alCerrar;alCerrar=null;f?.()});
let tAviso;function avisar(t){const a=$('#aviso');a.textContent=t;a.classList.add('ver');clearTimeout(tAviso);tAviso=setTimeout(()=>a.classList.remove('ver'),2800)}
const boton=(t,fn,cl='',ic)=>h('button',{class:'boton '+cl,onclick:fn},ic&&dib(ic),t);

/* ---------- registrar: foto e identificación ---------- */
let w,nMsg=0;const espera=new Map();
function ia(vistas){
  if(!w){w=new Worker('worker.js');w.onmessage=({data})=>{const e=espera.get(data.n);espera.delete(data.n);data.error?e.mal(new Error(data.error)):e.ok(data.ok)};
    w.onerror=e=>{e.preventDefault?.();espera.forEach(x=>x.mal(new Error('La IA no pudo arrancar')));espera.clear();w.terminate();w=null}}
  return new Promise((ok,mal)=>{const n=++nMsg;espera.set(n,{ok,mal});w.postMessage({n,vistas},vistas?vistas.map(v=>v.buffer):[])});
}
function pedirFoto(){
  Sonido.armar();
  if(!guiaVista&&!guardado.leer('guia'))return ir('guia');
  alCerrar=null;
  panel('Registrar una planta',h('ul',{},['Acercate a una hoja, una flor o un fruto.','Buscá luz pareja y mantené firme el teléfono.','Encuadrá una sola especie.'].map(t=>h('li',{},t))),
    boton('Abrir la cámara',()=>$('#camara').click(),'si','camara'),boton('Usar una foto guardada',()=>$('#galeria').click(),'claro','galeria'),
    location.hash!=='#guia'&&h('button',{class:'enlace',onclick:()=>ir('guia')},'Qué es un herbario y cómo se completa'));
}
const lienzo=(im,W,H,sx=0,sy=0,sw=im.width,sh=im.height)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,sx,sy,sw,sh,0,0,W,H);return c};
const achicar=(im,m)=>{const k=Math.min(1,m/Math.max(im.width,im.height));return lienzo(im,Math.round(im.width*k),Math.round(im.height*k))};
async function leer(b){const u=URL.createObjectURL(b);try{const i=new Image();i.src=u;await i.decode();return achicar(i,1280)}finally{setTimeout(()=>URL.revokeObjectURL(u),1000)}}
function vistas(c){const s=achicar(c,500),m=Math.min(s.width,s.height)*.75,px=k=>k.getContext('2d').getImageData(0,0,512,512).data;
  return[px(lienzo(s,512,512)),px(lienzo(s,512,512,(s.width-m)/2,(s.height-m)/2,m,m))]}
async function llego(e){
  const a=e.target.files[0];e.target.value='';if(!a)return;
  try{const c=await leer(a),b=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));
    const f={id:crypto.randomUUID?.()||String(Date.now()+Math.random()),planta:null,fecha:Date.now(),nota:'',obs:'',amb:'',datos:await b.arrayBuffer()};
    await analizar(f)}
  catch(err){console.error(err);panel('No pude abrir la foto',h('p',{},'Probá sacarla de nuevo o elegir otra.'),boton('Probar otra vez',pedirFoto))}
}
$('#camara').addEventListener('change',llego);$('#galeria').addEventListener('change',llego);
let turno=0;
const enAlbum=f=>fotos.some(x=>x.id===f.id);
async function analizar(f){
  const yo=++turno;alCerrar=()=>{turno++;if(!enAlbum(f))misterio(f)};
  panel('Analizando la muestra',h('div',{class:'mirando'},h('img',{class:'grande',src:urlDe(f),alt:'Tu foto'})),h('p',{},`Comparando la imagen con ${PLANTAS.length} especies. La primera vez demora un poco más.`));
  let r;try{const c=await leer(new Blob([f.datos],{type:'image/jpeg'}));r=await ia(vistas(c))}
  catch(err){console.error(err);if(yo!==turno)return;
    return panel('El análisis falló',h('p',{},'La primera vez hace falta internet para descargar el identificador. Podés guardar la foto y analizarla más tarde.'),boton('Intentar otra vez',()=>analizar(f)),boton('Guardar sin identificar',()=>misterio(f),'claro'))}
  if(yo===turno)resultado(f,r);
}
const pc=x=>x>.99?'99 %':x<.01?'menos de 1 %':Math.round(x*100)+' %';
function resultado(f,r){
  const no=r.find(x=>x.id==='_no')?.p||0,otra=r.find(x=>x.id==='_otras')?.p||0;
  const cs=r.filter(x=>POR[x.id]),a=cs[0];
  const foto=h('img',{class:'grande',src:urlDe(f),alt:'Tu foto'});
  const ninguna=()=>boton('Ninguna: guardar sin identificar',()=>misterio(f),'claro');
  const lista=l=>l.map(x=>{const p=POR[x.id];return h('button',{class:'cand',onclick:()=>pegar(f,p)},h('b',{},p.nom),h('span',{class:'porc'},pc(x.p)),h('span',{},`Hojas: ${p.hoja.toLowerCase()}. Flor: ${p.flor.toLowerCase()}.`))});
  if(no>.5){if(!enAlbum(f))alCerrar=null;return panel('No detecto una planta',foto,h('p',{},'Puede estar muy lejos o fuera de foco. Acercate a una hoja o a una flor.'),boton('Sacar otra foto',pedirFoto,'si','camara'),boton('Es una planta: ver opciones',()=>{alCerrar=()=>{if(!enAlbum(f))misterio(f)};resultado(f,cs)},'claro'))}
  if(a.p>=UMBRAL&&a.p>otra){
    const p=POR[a.id];
    return panel(p.nom,foto,h('p',{},h('i',{lang:'la'},p.cien),`, familia ${p.fam}. Certeza estimada: `,h('span',{class:'porc'},pc(a.p))),
      h('dl',{class:'tabla'},[['Hojas',p.hoja],['Flor',p.flor],['Fruto',p.fruto]].flatMap(([t,v])=>[h('dt',{},t),h('dd',{},v)])),
      h('p',{class:'chico'},'Compará con tu foto: el identificador puede equivocarse.'),
      boton('Coincide: agregar a mi álbum',()=>pegar(f,p),'si'),boton('No coincide: ver otras',()=>panel('Otras posibilidades',h('img',{class:'grande',src:urlDe(f),alt:'Tu foto'}),lista(cs.slice(1,4)),boton('Volver a la primera',()=>resultado(f,r),'claro'),ninguna()),'claro'));
  }
  panel('Identificación dudosa',foto,h('p',{},otra>.4?'Quizá no figure en la enciclopedia. Las más parecidas:':'Compará tu foto con estas descripciones.'),lista(cs.slice(0,4)),h('div',{class:'par'},boton('Otra foto',pedirFoto,'','camara'),boton('Ninguna coincide',()=>misterio(f),'claro')));
}
async function guardarSeguro(f){try{await guardarFoto(f);return true}catch(e){console.error(e);avisar('No hay espacio para guardar. Pedile ayuda a un adulto.');return false}}
async function pegar(f,p){Sonido.preparar();const nueva=!mias(p.id).length;f.planta=p.id;if(!await guardarSeguro(f))return;celebrarLuego();alCerrar=null;turno++;recien=f.id;noticia=()=>avisar(nueva?`Especie nueva. Llevás ${encontradas()}.`:'Hallazgo agregado');hoja.close();ir('album/'+f.id)}
async function misterio(f){Sonido.preparar();f.planta=null;if(!await guardarSeguro(f))return;celebrarLuego();alCerrar=null;turno++;recien=f.id;noticia=()=>avisar('Guardada sin identificar');if(hoja.open)hoja.close();ir('album/'+f.id)}
$('#camara').addEventListener('change',llego);$('#galeria').addEventListener('change',llego);

/* ---------- copias y ayuda ---------- */
const b64=buf=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.readAsDataURL(new Blob([buf]))});
/* recordatorio: aparece en la portada cada 10 especies nuevas desde la última copia (o desde el último aviso) */
const CADA_COPIA=10,sinCopia=()=>encontradas()-(+guardado.leer('copia')||0);
const copiaHecha=()=>{guardado.poner('copia',encontradas());guardado.poner('avisoCopia',encontradas())};
function recordarCopia(){
  if(location.hash||hoja.open||sinCopia()<CADA_COPIA||encontradas()-(+guardado.leer('avisoCopia')||0)<CADA_COPIA)return;
  guardado.poner('avisoCopia',encontradas());
  panel('Una copia de tu álbum',h('p',{},`Registraste ${sinCopia()} plantas desde la última copia.`),h('p',{},'El álbum está solo en este teléfono. Con una copia se puede recuperar completo, incluso en otro.'),
    boton('Guardar una copia',exportar,'si'),boton('Más tarde',()=>hoja.close(),'claro'));
}
async function exportar(){
  const partes=[`{"libro":1,"nombre":${JSON.stringify(guardado.leer('nombre'))},"fotos":[`];
  for(const[i,f]of fotos.entries())partes.push((i?',':'')+JSON.stringify({...f,datos:await b64(f.datos)}));
  partes.push(']}');const n=`expedicion-${new Date().toISOString().slice(0,10)}.json`,a=new File(partes,n,{type:'application/json'});
  if(navigator.canShare?.({files:[a]})){try{await navigator.share({files:[a]});copiaHecha();hoja.close();if(!location.hash)pintar();return avisar('Copia guardada')}catch(e){if(e.name==='AbortError')return}}
  const u=URL.createObjectURL(a);h('a',{href:u,download:n}).click();setTimeout(()=>URL.revokeObjectURL(u),6e4);
  copiaHecha();if(!location.hash)pintar();
  panel('Copia lista',h('p',{},'El archivo quedó en las descargas de este teléfono, con el nombre:'),h('p',{},h('b',{},n)),h('p',{},'Conviene mandarlo por mail o subirlo a Drive. Si el teléfono se rompe, la copia tiene que estar en otro lado.'),boton('Entendido',()=>hoja.close(),'si'));
}
$('#copia').addEventListener('change',async e=>{
  const a=e.target.files[0];e.target.value='';if(!a)return;
  try{const d=JSON.parse(await a.text());if(d.libro!==1||!Array.isArray(d.fotos))throw 0;let n=0;
    for(const f of d.fotos){if(typeof f.datos!=='string'||typeof f.id!=='string'||fotos.some(x=>x.id===f.id))continue;
      await guardarFoto({id:f.id,planta:POR[f.planta]?f.planta:null,fecha:+f.fecha||Date.now(),nota:String(f.nota||'').slice(0,60),obs:String(f.obs||'').slice(0,600),amb:AMBIENTES.includes(f.amb)?f.amb:'',datos:Uint8Array.from(atob(f.datos),c=>c.charCodeAt(0)).buffer});n++}
    for(const k of['nombre'])if(!guardado.leer(k)&&d[k])guardado.poner(k,String(d[k]).slice(0,30));
    revisarInsignias(true);copiaHecha();hoja.close();pintar();avisar(n===1?"Listo: 1 foto recuperada":`Listo: ${n} fotos recuperadas`)}
  catch(err){console.error(err);avisar('Ese archivo no es una copia del cuaderno')}
});
let bajada={hecho:0,total:0,error:false};
const textoBajada=()=>bajada.error?'Falta descargar una parte. Abrí el cuaderno con internet para completarla.':!bajada.total?'Preparando…':bajada.hecho<bajada.total?`Descargando: ${Math.round(100*bajada.hecho/bajada.total)} %. No lo cierres todavía.`:'Listo: el cuaderno funciona sin internet.';
function adultos(){
  const instalada=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
  panel('Copias y ayuda',h('h3',{},'Uso sin internet'),h('p',{id:'bajada'},textoBajada()),
    !instalada&&h('p',{},'Para instalarlo: en Android, menú de Chrome → «Agregar a la pantalla principal». En iPhone, Safari → Compartir → «Agregar a inicio».'),
    h('h3',{},'Copia del álbum'),h('p',{},'Las fotos y notas están solo en este teléfono. Si se borra la app o se rompe el teléfono, se pierden.'),
    boton('Guardar una copia',exportar),boton('Recuperar una copia',()=>$('#copia').click(),'claro'),
    h('button',{class:'enlace',onclick:creditos},'Sobre el identificador y créditos'));
}
function creditos(){
  panel('Sobre la app',h('h3',{},'El identificador'),h('p',{},`${PRECISION} No sirve para decidir si una planta es comestible, medicinal o segura.`),
    h('p',{},'Ante contacto o ingesta de una planta peligrosa, en Argentina: emergencias 107 o Centro Nacional de Intoxicaciones 0800-333-0160.'),
    h('h3',{},'Créditos'),h('p',{class:'chico'},'Identificador: MobileNetV4-Hybrid-M de Pl@ntNet (Apache 2.0), con una capa final entrenada para este cuaderno con fotos Creative Commons de la comunidad de iNaturalist. Las fotos de la enciclopedia también son de esa comunidad; cada ficha nombra a su autor y su licencia. Tipografías: National Park, Alegreya, Alegreya Sans y Playwrite Argentina (OFL).'));
}
async function sinInternet(){
  if(!('serviceWorker'in navigator)||!isSecureContext)return;
  try{
    const tenia=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(tenia&&!hoja.open&&!location.hash)location.reload()});
    await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;
    const {pesados,cache,fotos:ref,cacheFotos}=await(await fetch('archivos.json')).json(),c=await caches.open(cache),cf=await caches.open(cacheFotos);bajada.total=pesados.length+ref.length;
    const cola=[...pesados.map(u=>[u,c]),...ref.map(u=>[u,cf])];await Promise.all([1,2,3,4].map(async()=>{let x;while((x=cola.shift())){const[u,c]=x;if(!await c.match(u)){const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw new Error(u);await c.put(u,r)}bajada.hecho++;const t=$('#bajada');if(t)t.textContent=textoBajada()}}));
  }catch(e){console.warn(e);bajada.error=true}
}

addEventListener('keydown',e=>{if(hoja.open||!act||e.target.matches('input,textarea'))return;if(e.key==='ArrowRight')hojear(1);if(e.key==='ArrowLeft')hojear(-1)});
(async()=>{let bien=true;try{await abrirBD()}catch(e){bien=false;console.error(e);avisar('Este navegador no permite guardar fotos (¿modo incógnito?)')}if(bien)insigniasAlAbrir();pintar();if(fotos.length)navigator.storage?.persist?.().catch(()=>{});sinInternet()})();
