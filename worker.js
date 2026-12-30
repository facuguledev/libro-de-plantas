// La IA corre acá, dentro del teléfono: las fotos nunca salen del aparato.
importScripts('vendor/ort.wasm.min.js');
ort.env.wasm.wasmPaths=new URL('vendor/',self.location.href).href;
ort.env.wasm.numThreads=1;
let lista;
async function cargar(){
  const [enc,cfg,bin]=await Promise.all([
    traer('modelo/encoder.onnx').then(r=>r.arrayBuffer()),
    traer('modelo/capa.json').then(r=>r.json()),
    traer('modelo/capa.bin').then(r=>r.arrayBuffer())]);
  const ses=await ort.InferenceSession.create(enc,{executionProviders:['wasm']});
  return {ses,cfg,W:new Float32Array(bin)};
}
async function traer(u){const r=await fetch(u);if(!r.ok)throw new Error('No se pudo cargar '+u);return r}
const listo=()=>lista||(lista=cargar().catch(e=>{lista=null;throw e}));
async function clasificar(vistas){
  const {ses,cfg,W}=await listo(),C=cfg.clases.length,D=cfg.dim;
  const log=new Float64Array(C);
  for(const px of vistas){
    const n=512*512,x=new Float32Array(3*n),m=[.485,.456,.406],s=[.229,.224,.225];
    for(let i=0;i<n;i++)for(let c=0;c<3;c++)x[c*n+i]=(px[i*4+c]/255-m[c])/s[c];
    const f=(await ses.run({x:new ort.Tensor('float32',x,[1,3,512,512])})).f.data;
    let z=0;for(let j=0;j<D;j++)z+=f[j]*f[j];z=Math.sqrt(z)||1;
    for(let k=0;k<C;k++){let a=W[C*D+k];for(let j=0;j<D;j++)a+=W[k*D+j]*f[j]/z;log[k]+=a/vistas.length}
  }
  let mx=-1/0;for(const v of log)mx=Math.max(mx,v*cfg.escala);
  let t=0;const p=Array.from(log,v=>{const e=Math.exp(v*cfg.escala-mx);t+=e;return e});
  return p.map((v,i)=>({id:cfg.clases[i],p:v/t})).sort((a,b)=>b.p-a.p).slice(0,8);
}
onmessage=async({data})=>{
  try{postMessage({n:data.n,ok:data.vistas?await clasificar(data.vistas):(await listo(),true)})}
  catch(e){postMessage({n:data.n,error:String(e&&e.message||e)})}
};
