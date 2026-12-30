'use strict';
const $=s=>document.querySelector(s);
/** Crea elementos; los textos siempre van como texto, nunca como HTML. */
function h(tag,at={},...hijos){
  const e=document.createElement(tag);
  for(const[k,v]of Object.entries(at)){
    if(v==null||v===false)continue;
    if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='class')e.className=v;
    else if(k==='css')for(const[a,b]of Object.entries(v))e.style.setProperty(a,b);else e.setAttribute(k,v===true?'':v);
  }
  e.append(...hijos.flat().filter(x=>x!=null&&x!==false));return e;
}
const DIB={
  hoja:'M5 19C4 9 10 4 20 4c0 10-5 16-15 15zM5 19l8-8',flor:'M12 9a3 3 0 100 6 3 3 0 000-6zM12 9c-3-6 3-6 0 0zM12 15c-3 6 3 6 0 0zM9 12c-6-3-6 3 0 0zM15 12c6-3 6 3 0 0z',
  fruto:'M12 8c-9-4-9 12 0 12s9-16 0-12zM12 8c0-3 1-4 3-5',lugar:'M12 21c-9-9-7-17 0-17s9 8 0 17zM12 8.5a2 2 0 100 4 2 2 0 000-4z',alto:'M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4',
  ojo:'M12 3L2 20h20zM12 10v4M12 17v.2',camara:'M3 8.5h4L9 5.5h6l2 3h4v11H3zM12 10a3.6 3.6 0 100 7.2 3.6 3.6 0 000-7.2z',x:'M6 6l12 12M18 6L6 18',galeria:'M4 4h16v16H4zM4 16l5-5 4 4 2-2 5 5'};
function dib(n){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',DIB[n]);s.append(p);return s}

const CAPS={
  arbol:['Árboles','#1f7a3d','Los gigantes. Mirá la forma de la copa, mirá la corteza y buscá hojas en el piso.'],
  arbusto:['Arbustos','#b3246b','Más bajos que un árbol y con muchas ramas desde el suelo.'],
  trepadora:['Trepadoras','#6b3fa0','Escalan paredes, alambrados y árboles. ¡Fijate cómo se agarran!'],
  flor:['Flores y hierbas','#b84a00','Están por todos lados: en la plaza, en la vereda y en el campo.'],
  agua:['Agua, pastos y cultivos','#0b6f8f','Lagunas, pastizales y sembrados de la provincia.']};
const POR=Object.fromEntries(PLANTAS.map(p=>[p.id,p]));
const RANGOS=[[0,'Semilla'],[1,'Brote'],[8,'Plantín'],[20,'Arbolito'],[45,'Árbol grande'],[80,'Árbol gigante'],[PLANTAS.length,'¡Bosque completo!']];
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
const ref=p=>`fotos/${p.id}.jpg`;

/* ---------- páginas ---------- */
const PAGS=[{t:'tapa'}];
for(const c in CAPS){PAGS.push({t:'cap',c});PLANTAS.filter(p=>p.cap===c).forEach(p=>PAGS.push({t:'planta',p}))}
PLANTAS.forEach(p=>p.n=0);PAGS.filter(x=>x.p).forEach((x,i)=>x.p.n=i+1);
const pagDe=id=>PAGS.findIndex(x=>x.p&&x.p.id===id);

function chicos(alt){ // cuántos chicos de 1,35 m entran, uno arriba del otro
  if(/cm/.test(alt))return'';const n=Math.max(...alt.replace(/,/g,'.').match(/[\d.]+/g).map(Number));
  return n>=3?` ¡Como ${Math.round(n/1.35)} chicos parados uno arriba del otro!`:'';
}
function ojo(p){return p.pel?h('div',{class:'ojo'+(p.pel===2?' fuerte':'')},dib('ojo'),h('span',{},p.aviso)):null}
function armar(i){
  const x=PAGS[i],pag=h('section',{class:'pag'});if(!x)return pag;
  if(x.t==='tapa'){
    const campo=(k,l,m)=>h('label',{},l,h('input',{value:guardado.leer(k),maxlength:m,autocomplete:'off',oninput:e=>guardado.poner(k,e.target.value)}));
    pag.append(h('div',{class:'tapa'},h('h1',{},'Mi libro de plantas'),
      h('div',{class:'etiqueta'},campo('nombre','Este libro es de',30),campo('grado','Grado',20)),
      h('p',{},`${PLANTAS.length} plantas de Buenos Aires para salir a buscar. Sacales una foto y pegalas acá.`),
      h('button',{class:'empezar',onclick:()=>ir(1)},'Abrir el libro')));
  }else if(x.t==='cap'){
    const[n,col,txt]=CAPS[x.c],ps=PLANTAS.filter(p=>p.cap===x.c),ya=ps.filter(p=>mias(p.id).length).length;
    pag.append(h('div',{class:'cap',css:{'--cap':col}},h('h2',{},n),h('p',{},txt),h('p',{},ya?`Ya encontraste ${ya} de ${ps.length}.`:`Hay ${ps.length} para encontrar.`),
      h('div',{class:'mosaico'},ps.filter((_,k)=>k%Math.floor(ps.length/6)===0).slice(0,6).map(p=>h('img',{src:ref(p),alt:p.nom})))));
  }else{
    const p=x.p,m=mias(p.id),[cn,col]=CAPS[p.cap];
    const refe=h('button',{class:'polaroid ref',onclick:()=>verRef(p)},h('img',{src:ref(p),alt:`${p.nom}: foto de ejemplo`}),h('span',{},'Así se ve'));
    const dato=(ic,t,v)=>h('div',{},dib(ic),h('dl',{},h('dt',{},t),h('dd',{},v)));
    pag.append(h('article',{class:'hoja ficha',css:{'--cap':col}},
      h('div',{class:'arriba'},h('span',{class:'num'},`N.º ${p.n}`),h('span',{class:'lengua'},cn)),
      h('h2',{},p.nom),h('p',{class:'cient'},h('i',{lang:'la'},p.cien),` · También: ${p.otros}`),
      m.length?h('div',{class:'fotos con'},h('div',{class:'cinta'}),h('button',{class:'polaroid mia',onclick:()=>verFoto(m[0])},h('img',{src:urlDe(m[0]),alt:`Tu foto de ${p.nom}`}),h('span',{},m[0].nota||fecha(m[0].fecha))),h('div',{class:'sello'},'¡La encontraste!'),refe)
        :h('div',{class:'fotos'},refe,h('button',{class:'hueco',onclick:()=>pedirFoto()},dib('camara'),h('span',{},'Pegá tu'),h('span',{},'foto acá'))),
      m.length>1&&h('button',{class:'otra',onclick:()=>album(p.id)},`Ver mis ${m.length} fotos`),
      p.pel===2&&ojo(p),
      h('div',{class:'datos'},dato('hoja','Hojas',p.hoja),dato('flor','Flor',p.flor),dato('fruto','Fruto',p.fruto),dato('lugar','Dónde buscarla',p.lugar),dato('alto','Altura',p.alto+'.'+chicos(p.alto))),
      h('div',{class:'sabias'},h('h3',{},'¿Sabías que…?'),h('p',{},p.dato)),
      p.pel===1&&ojo(p),
      h('p',{class:'origen'},p.ori==='N'?`Es nativa de Buenos Aires. Vive en: ${p.de}.`:p.ori==='A'?`Es de Argentina, pero de otra zona: ${p.de}.`:`Vino de otro lado: ${p.de}.`)));
  }
  return pag;
}
let pos=0,act,ocupado=false;const libro=$('#libro');
function mostrar(i){pos=Math.max(0,Math.min(PAGS.length-1,i));guardado.poner('pag',pos);libro.replaceChildren(act=armar(pos));botones();[1,-1].forEach(d=>{const p=PAGS[pos+d]?.p;if(p)new Image().src=ref(p)})}
function botones(){$('#b-atras').disabled=pos===0;$('#b-sig').disabled=pos===PAGS.length-1}
const calmo=matchMedia('(prefers-reduced-motion:reduce)');
/* Dar vuelta la hoja: la de arriba gira sobre el lomo, a la izquierda. */
let giro=null;
function preparar(d){const otra=armar(pos+d);giro={d,otra,arriba:d>0?act:otra,de:d>0?0:-180,a:d>0?-180:0};if(d>0)libro.prepend(otra);else{libro.append(otra);poner(0)}}
function poner(f){const g=giro.de+(giro.a-giro.de)*f;giro.f=f;giro.arriba.style.transform=`rotateY(${g}deg)`;giro.arriba.style.setProperty('--sombra',Math.min(1,-g/90))}
function terminar(completo){
  const g=giro;if(!g)return Promise.resolve();ocupado=true;const f0=g.f||0,f1=completo?1:0,t0=performance.now(),dur=calmo.matches?0:Math.max(120,480*Math.abs(f1-f0));
  return new Promise(ok=>{let hecho=false;const fin=()=>{if(hecho)return;hecho=true;
      if(completo){pos+=g.d;guardado.poner('pag',pos);act.remove();act=g.otra}else g.otra.remove();
      act.style.transform='';act.style.removeProperty('--sombra');giro=null;ocupado=false;botones();const p=PAGS[pos+g.d]?.p;if(p)new Image().src=ref(p);ok()};
    setTimeout(fin,dur+150);
    const paso=t=>{if(hecho)return;const k=dur?Math.min(1,(t-t0)/dur):1,e=1-Math.pow(1-k,2.4);poner(f0+(f1-f0)*Math.max(0,e));k<1?requestAnimationFrame(paso):fin()};requestAnimationFrame(paso)});
}
function hojear(d){if(ocupado||giro||!PAGS[pos+d])return;preparar(d);poner(0);return terminar(true)}
function ir(i){if(i===pos)return mostrar(i);if(Math.abs(i-pos)===1)return hojear(i-pos);mostrar(i)}
let toque=null,arrastro=false;
libro.addEventListener('pointerdown',e=>{if(!e.isPrimary||ocupado||e.target.closest('input'))return;toque={x:e.clientX,y:e.clientY,t:e.timeStamp};arrastro=false});
addEventListener('pointermove',e=>{
  if(!toque||!e.isPrimary)return;const dx=e.clientX-toque.x,dy=e.clientY-toque.y;
  if(!giro){if(Math.abs(dx)<10||Math.abs(dx)<Math.abs(dy)*1.2)return;const d=dx<0?1:-1;if(!PAGS[pos+d])return;arrastro=true;preparar(d)}
  poner(Math.max(0,Math.min(1,-dx*giro.d/libro.clientWidth)));
});
function soltar(e){if(!toque)return;const v=Math.abs(e.clientX-toque.x)/Math.max(1,e.timeStamp-toque.t);toque=null;if(giro&&!ocupado)terminar(e.type==='pointerup'&&(giro.f>.3||(v>.45&&giro.f>.04)))}
addEventListener('pointerup',soltar);addEventListener('pointercancel',soltar);
libro.addEventListener('click',e=>{if(arrastro){e.stopPropagation();e.preventDefault();arrastro=false}},true);
libro.addEventListener('dragstart',e=>e.preventDefault());

/* ---------- paneles ---------- */
const hoja=$('#hoja');let alCerrar=null;
function panel(titulo,...cont){
  hoja.setAttribute('aria-label',titulo);
  hoja.replaceChildren(h('div',{class:'panel'},h('div',{class:'cab'},h('h2',{},titulo),h('button',{class:'cerrar','aria-label':'Cerrar',onclick:()=>hoja.close()},dib('x'))),...cont.flat().filter(Boolean)));
  if(!hoja.open)hoja.showModal();hoja.scrollTop=0;
}
hoja.addEventListener('click',e=>{if(e.target===hoja)hoja.close()});
hoja.addEventListener('close',()=>{const f=alCerrar;alCerrar=null;f?.()});
let tAviso;function avisar(t){const a=$('#aviso');a.textContent=t;a.classList.add('ver');clearTimeout(tAviso);tAviso=setTimeout(()=>a.classList.remove('ver'),2800)}
const llano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const boton=(t,fn,cl='',ic)=>h('button',{class:'boton '+cl,onclick:fn},ic&&dib(ic),t);
const mini=(p,fn)=>{const m=mias(p.id);return h('button',{class:m.length?'tiene':'',onclick:()=>fn(p)},h('img',{src:m.length?urlDe(m[0]):ref(p),alt:'',loading:'lazy'}),p.nom)};

function indice(elegir){
  const n=encontradas(),r=RANGOS.filter(x=>n>=x[0]).pop()[1],lista=h('div',{class:'lista'});
  const fn=elegir||(p=>{hoja.close();mostrar(pagDe(p.id))});
  const pintar=q=>{q=llano(q.trim());lista.replaceChildren(...Object.entries(CAPS).map(([c,[t,col]])=>{const ps=PLANTAS.filter(p=>p.cap===c&&(!q||llano(p.nom+' '+p.otros+' '+p.cien).includes(q)));return ps.length&&h('section',{css:{'--cap':col}},h('h3',{id:'i-'+c},t),h('div',{class:'grilla'},ps.map(p=>mini(p,fn))))}).filter(Boolean));if(!lista.children.length)lista.append(h('p',{},'No hay ninguna planta con ese nombre. Probá con otra palabra.'))};
  pintar('');
  panel(elegir?'¿Cuál es?':'Índice',
    !elegir&&h('div',{class:'avance'},h('span',{},'Encontraste ',h('b',{},`${n} de ${PLANTAS.length}`),'. Sos: ',h('b',{},r)),h('progress',{max:PLANTAS.length,value:n,'aria-label':'Plantas encontradas'})),
    h('input',{class:'buscar',type:'search',placeholder:'Buscar una planta','aria-label':'Buscar una planta',oninput:e=>pintar(e.target.value)}),
    h('div',{class:'saltos'},Object.entries(CAPS).map(([c,[t,col]])=>h('button',{css:{'--cap':col},onclick:()=>$('#i-'+c)?.scrollIntoView({behavior:calmo.matches?'auto':'smooth'})},t))),
    lista,!elegir&&boton('Para los grandes',adultos,'claro'));
}
function album(solo){
  const fs=solo?mias(solo):fotos,con=fs.filter(f=>f.planta),mis=fs.filter(f=>!f.planta);
  const g=l=>h('div',{class:'grilla'},l.map(f=>h('button',{onclick:()=>verFoto(f)},h('img',{src:urlDe(f),alt:''}),f.planta?POR[f.planta].nom:'¿Qué será?')));
  panel(solo?POR[solo].nom:'Mis fotos',!fs.length&&[h('p',{},'Todavía no pegaste ninguna foto. ¡Salí a buscar tu primera planta!'),boton('Sacar una foto',()=>pedirFoto(),'','camara')],
    con.length&&g(con),mis.length&&[h('h3',{},'Plantas misterio'),h('p',{class:'chico'},'Todavía no sabemos qué son. Tocá una para investigarla.'),g(mis)]);
}
function verRef(p){const c=CREDITOS[p.id];panel(p.nom,h('img',{class:'foto-grande',src:ref(p),alt:p.nom,css:{'max-height':'none'}}),h('p',{class:'chico'},`Foto: ${c.att}`))}
function verFoto(f){
  const p=POR[f.planta];
  const nota=h('input',{class:'nota',id:'nota',value:f.nota||'',maxlength:40,placeholder:'¿Dónde la encontraste?',autocomplete:'off'});
  const guardaNota=async()=>{if((f.nota||'')!==nota.value){f.nota=nota.value;await guardarFoto(f)}};
  nota.addEventListener('change',guardaNota);alCerrar=async()=>{await guardaNota();mostrar(pos)};
  panel(p?p.nom:'Planta misterio',h('img',{class:'foto-grande',src:urlDe(f),alt:'Tu foto',css:{'max-height':'56dvh'}}),h('p',{class:'chico'},`Sacada el ${fecha(f.fecha)}`),
    h('label',{for:'nota',class:'chico'},'Tu nota'),nota,
    p?boton('Ir a su página',()=>{hoja.close();mostrar(pagDe(p.id))}):boton('Investigar otra vez',()=>analizar(f)),
    boton(p?'Me equivoqué, es otra planta':'Ya sé cuál es',()=>indice(q=>pegar(f,q)),'claro'),
    boton('Borrar esta foto',()=>panel('¿Borrar la foto?',h('img',{class:'foto-grande',src:urlDe(f),alt:''}),h('p',{},'Si la borrás, no se puede recuperar.'),boton('No, dejarla',()=>verFoto(f)),boton('Sí, borrar',async()=>{await borrarFoto(f);alCerrar=()=>mostrar(pos);hoja.close();avisar('Foto borrada')},'no')),'no'));
}

/* ---------- sacar foto y reconocer ---------- */
let w,nMsg=0;const espera=new Map();
function ia(vistas){
  if(!w){w=new Worker('worker.js');w.onmessage=({data})=>{const e=espera.get(data.n);espera.delete(data.n);data.error?e.mal(new Error(data.error)):e.ok(data.ok)};
    w.onerror=e=>{e.preventDefault?.();espera.forEach(x=>x.mal(new Error('La IA no pudo arrancar')));espera.clear();w.terminate();w=null}}
  return new Promise((ok,mal)=>{const n=++nMsg;espera.set(n,{ok,mal});w.postMessage({n,vistas},vistas?vistas.map(v=>v.buffer):[])});
}
function pedirFoto(){
  alCerrar=()=>mostrar(pos);
  panel('Sacá una foto',h('p',{},'Para que salga bien:'),
    h('ul',{css:{'padding-left':'20px','margin':'6px 0 10px'}},['Acercate a una hoja, una flor o un fruto.','Que haya buena luz y que no salga movida.','Una sola planta por foto.'].map(t=>h('li',{},t))),
    h('div',{class:'ojo'},dib('ojo'),h('span',{},'No arranques, no toques y no pruebes plantas que no conocés. ¡Alcanza con la foto!')),
    boton('Abrir la cámara',()=>$('#camara').click(),'si','camara'),boton('Elegir una foto que ya tengo',()=>$('#galeria').click(),'claro','galeria'));
}
const lienzo=(im,W,H,sx=0,sy=0,sw=im.width,sh=im.height)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,sx,sy,sw,sh,0,0,W,H);return c};
const achicar=(im,m)=>{const k=Math.min(1,m/Math.max(im.width,im.height));return lienzo(im,Math.round(im.width*k),Math.round(im.height*k))};
async function leer(b){const u=URL.createObjectURL(b);try{const i=new Image();i.src=u;await i.decode();return achicar(i,1280)}finally{setTimeout(()=>URL.revokeObjectURL(u),1000)}}
function vistas(c){const s=achicar(c,500),m=Math.min(s.width,s.height)*.75,px=k=>k.getContext('2d').getImageData(0,0,512,512).data;
  return[px(lienzo(s,512,512)),px(lienzo(s,512,512,(s.width-m)/2,(s.height-m)/2,m,m))]}
async function llego(e){
  const a=e.target.files[0];e.target.value='';if(!a)return;
  try{const c=await leer(a),b=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));
    const f={id:crypto.randomUUID?.()||String(Date.now()+Math.random()),planta:null,fecha:Date.now(),nota:'',datos:await b.arrayBuffer()};
    await analizar(f)}
  catch(err){console.error(err);panel('No pude abrir la foto',h('p',{},'Probá sacarla de nuevo o elegir otra.'),boton('Probar otra vez',pedirFoto))}
}
$('#camara').addEventListener('change',llego);$('#galeria').addEventListener('change',llego);
let turno=0;
async function analizar(f){
  const yo=++turno;alCerrar=()=>{turno++;return fotos.some(x=>x.id===f.id)?mostrar(pos):misterio(f)};
  panel('Mirando tu planta…',h('div',{class:'mirando'},h('img',{class:'foto-grande',src:urlDe(f),alt:'Tu foto'})),h('p',{},'Estoy comparando hojas, flores y colores. La primera vez tarda un poquito más.'));
  let r;try{const c=await leer(new Blob([f.datos],{type:'image/jpeg'}));r=await ia(vistas(c))}
  catch(err){console.error(err);if(yo!==turno)return;
    return panel('No pude reconocerla',h('p',{},'La primera vez hace falta internet para bajar el reconocedor. Si querés, guardá la foto y la investigamos después.'),boton('Probar otra vez',()=>analizar(f)),boton('Guardar como misterio',()=>misterio(f),'claro'))}
  if(yo===turno)resultado(f,r);
}
function resultado(f,r){
  const no=r.filter(x=>x.id.startsWith('_no')).reduce((a,x)=>a+x.p,0),otra=r.find(x=>x.id==='_otras')?.p||0;
  const cs=r.filter(x=>POR[x.id]),a=cs[0],riesgo=cs.find(x=>POR[x.id].pel===2&&x.p>=.08);
  const cartel=riesgo&&h('div',{class:'ojo fuerte'},dib('ojo'),h('span',{},`Podría ser ${POR[riesgo.id].nom.toLowerCase()}. ${POR[riesgo.id].aviso}`));
  const fin=[boton('No es ninguna de estas',()=>misterio(f),'claro'),h('p',{class:'chico',css:{'margin-top':'12px'}},'La IA se puede equivocar. Nunca comas una planta porque lo diga el libro: preguntale a un adulto.')];
  const lista=l=>l.map(x=>{const p=POR[x.id];return h('button',{class:'cand',onclick:()=>pegar(f,p)},h('img',{src:ref(p),alt:''}),h('span',{},h('b',{},p.nom),p.hoja))});
  if(no>.5){if(!fotos.some(x=>x.id===f.id))alCerrar=()=>mostrar(pos);return panel('¿Es una planta?',h('img',{class:'foto-grande',src:urlDe(f),alt:'Tu foto'}),h('p',{},'Me parece que acá no hay una planta, o está muy lejos. Acercate a una hoja o una flor.'),boton('Sacar otra foto',pedirFoto,'si','camara'),boton('Sí es una planta: ver opciones',()=>{alCerrar=()=>fotos.some(x=>x.id===f.id)?mostrar(pos):misterio(f);resultado(f,cs)},'claro'))}
  if(a.p>=UMBRAL&&a.p>otra){
    const p=POR[a.id];
    return panel(a.p>.85?'¡La reconocí!':'Creo que es…',h('p',{class:'resultado',css:{color:CAPS[p.cap][1],'font-family':'Titulo'}},p.nom),
      h('div',{class:'pareja'},h('figure',{},h('img',{src:urlDe(f),alt:'Tu foto'}),'Tu foto'),h('figure',{},h('img',{src:ref(p),alt:'Foto de ejemplo'}),'La del libro')),
      cartel||ojo(p),h('p',{},'Compará bien las hojas. ¿Son iguales?'),boton('¡Sí! Pegarla en mi libro',()=>pegar(f,p),'si'),
      h('h3',{},'¿No se parece? También podría ser:'),lista(cs.slice(1,4)),fin);
  }
  panel('No estoy seguro',h('img',{class:'foto-grande',src:urlDe(f),alt:'Tu foto',css:{'max-height':'28dvh'}}),cartel,
    h('p',{},otra>.4?'Puede ser una planta que no está en el libro. Fijate si es alguna de estas:':'¡Ayudame, detective! ¿A cuál se parece más?'),lista(cs.slice(0,4)),boton('Sacar otra foto más de cerca',pedirFoto,'','camara'),fin);
}
async function guardarSeguro(f){try{await guardarFoto(f);return true}catch(e){console.error(e);avisar('No hay lugar para guardar la foto. Pedile ayuda a un grande.');return false}}
async function pegar(f,p){const nueva=!mias(p.id).length;f.planta=p.id;if(!await guardarSeguro(f))return;alCerrar=null;turno++;hoja.close();mostrar(pagDe(p.id));avisar(nueva?`¡Planta nueva! Ya tenés ${encontradas()}.`:'¡Foto pegada!')}
async function misterio(f){f.planta=null;if(!await guardarSeguro(f))return;alCerrar=null;turno++;hoja.close();mostrar(pos);avisar('Guardada en Mis fotos, como planta misterio')}

/* ---------- para los grandes ---------- */
const b64=buf=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.readAsDataURL(new Blob([buf]))});
async function exportar(){
  const partes=[`{"libro":1,"nombre":${JSON.stringify(guardado.leer('nombre'))},"grado":${JSON.stringify(guardado.leer('grado'))},"fotos":[`];
  for(const[i,f]of fotos.entries())partes.push((i?',':'')+JSON.stringify({...f,datos:await b64(f.datos)}));
  partes.push(']}');const n=`libro-de-plantas-${new Date().toISOString().slice(0,10)}.json`,a=new File(partes,n,{type:'application/json'});
  if(navigator.canShare?.({files:[a]})){try{return await navigator.share({files:[a]})}catch(e){if(e.name==='AbortError')return}}
  const u=URL.createObjectURL(a);h('a',{href:u,download:n}).click();setTimeout(()=>URL.revokeObjectURL(u),6e4);
}
$('#copia').addEventListener('change',async e=>{
  const a=e.target.files[0];e.target.value='';if(!a)return;
  try{const d=JSON.parse(await a.text());if(d.libro!==1||!Array.isArray(d.fotos))throw 0;let n=0;
    for(const f of d.fotos){if(typeof f.datos!=='string'||typeof f.id!=='string'||fotos.some(x=>x.id===f.id))continue;
      await guardarFoto({id:f.id,planta:POR[f.planta]?f.planta:null,fecha:+f.fecha||Date.now(),nota:String(f.nota||'').slice(0,40),datos:Uint8Array.from(atob(f.datos),c=>c.charCodeAt(0)).buffer});n++}
    for(const k of['nombre','grado'])if(!guardado.leer(k)&&d[k])guardado.poner(k,String(d[k]).slice(0,30));
    hoja.close();mostrar(pos);avisar(n===1?"Listo: 1 foto recuperada":`Listo: ${n} fotos recuperadas`)}
  catch(err){console.error(err);avisar('Ese archivo no es una copia del libro')}
});
let bajada={hecho:0,total:0,error:false};
const textoBajada=()=>bajada.error?'Falta bajar una parte. Abrí el libro con internet para completarlo.':!bajada.total?'Preparando…':bajada.hecho<bajada.total?`Guardando el libro en el teléfono: ${Math.round(100*bajada.hecho/bajada.total)} %. No lo cierres todavía.`:'Listo: el libro funciona sin internet.';
function adultos(){
  const instalada=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
  panel('Para los grandes',h('h3',{},'Sin internet'),h('p',{id:'bajada'},textoBajada()),
    !instalada&&h('p',{},'Para instalarlo: en Android, menú de Chrome → «Agregar a la pantalla principal». En iPhone, Safari → Compartir → «Agregar a inicio».'),
    h('h3',{},'Copia de las fotos'),h('p',{},'Las fotos y notas viven solo en este teléfono: no se suben a ningún lado. Si se borra la app o se rompe el teléfono, se pierden. Guardá una copia cada tanto.'),
    boton('Guardar una copia',exportar),boton('Recuperar una copia',()=>$('#copia').click(),'claro'),
    h('h3',{},'Sobre el reconocimiento'),h('p',{},`${PRECISION} Puede equivocarse. No sirve para decidir si una planta es comestible, medicinal o segura.`),
    h('p',{},'Ante un contacto o ingesta de una planta peligrosa, en Argentina: SAME 107 o Centro Nacional de Intoxicaciones 0800-333-0160.'),
    h('h3',{},'Créditos'),h('p',{class:'chico'},'Encoder: MobileNetV4-Hybrid-M de Pl@ntNet (Apache 2.0), con una capa final entrenada para este libro con fotos de iNaturalist. Fotos de ejemplo, recortadas o achicadas:'),
    h('ul',{class:'creditos'},PLANTAS.map(p=>h('li',{},`${p.nom}: ${CREDITOS[p.id].att}`))));
}
async function sinInternet(){
  if(!('serviceWorker'in navigator)||!isSecureContext)return;
  try{
    await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;
    const {pesados,cache}=await(await fetch('archivos.json')).json(),c=await caches.open(cache);bajada.total=pesados.length;
    const cola=[...pesados];await Promise.all([1,2,3].map(async()=>{let u;while((u=cola.shift())){if(!await c.match(u)){const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw new Error(u);await c.put(u,r)}bajada.hecho++;const t=$('#bajada');if(t)t.textContent=textoBajada()}}));
  }catch(e){console.warn(e);bajada.error=true}
}

$('#b-atras').onclick=()=>hojear(-1);$('#b-sig').onclick=()=>hojear(1);$('#b-indice').onclick=()=>indice();$('#b-album').onclick=()=>album();$('#b-foto').onclick=pedirFoto;
addEventListener('keydown',e=>{if(hoja.open||e.target.matches('input'))return;if(e.key==='ArrowRight')hojear(1);if(e.key==='ArrowLeft')hojear(-1)});
(async()=>{try{await abrirBD()}catch(e){console.error(e);avisar('Este navegador no deja guardar fotos (¿modo incógnito?)')}mostrar(+guardado.leer('pag',0)||0);sinInternet()})();
