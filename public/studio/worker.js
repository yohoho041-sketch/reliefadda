// The image and all generated mesh buffers live in this dedicated worker.
let source, result;
const clip=x=>Math.min(1,Math.max(0,x));
function tiff(buf){
 const v=new DataView(buf), le=v.getUint16(0)===0x4949;
 const u=i=>v.getUint16(i,le), d=i=>v.getUint32(i,le);
 if(u(2)!==42)throw Error('Choose a classic grayscale TIFF.');
 const tags={}, start=d(4);
 for(let i=0;i<u(start);i++){
  const p=start+2+12*i, t=u(p), n=d(p+4), type=u(p+2);
  if(![3,4].includes(type)||n>100000)continue;
  const stride=type===3?2:4, base=n*stride<=4?p+8:d(p+8);
  tags[t]=Array.from({length:n},(_,j)=>(stride===2?u:d)(base+j*stride));
 }
 const get=(t,val)=>tags[t]?.[0]??val,w=get(256),h=get(257);
 if(!w||!h||w*h>33554432||Math.min(w,h)<8||Math.max(w,h)>16384)throw Error('Use a TIFF up to 32 megapixels.');
 if(get(258)!==16||get(259,1)!==1||get(277,1)!==1||get(262)!==1||get(339,1)!==1||get(274,1)!==1||!tags[273])throw Error('Use a 16-bit uncompressed grayscale TIFF, black at zero, top left orientation.');
 const a=new Uint16Array(w*h);let k=0;
 for(const p of tags[273]){
  const n=Math.min(a.length-k,get(278,h)*w);
  for(let i=0;i<n;i++)a[k++]=u(p+2*i);
 }
 if(k!==a.length)throw Error('Incomplete TIFF.');
 return {w,h,a,map:true};
}
function encode({w,h,a},o={}){
 // Resolution tags so CAM imports at physical size: DPI from panel width mm.
 const dpi=o.width>0?w/(o.width/25.4):300,rat=Math.round(dpi*100);
 const head=8+2+14*12+4+16; // header+IFD+2 rationals
 const tags=[[256,4,w],[257,4,h],[258,3,16],[259,3,1],[262,3,1],[273,4,head],[277,3,1],[278,4,h],[279,4,2*w*h],[282,5,head-16],[283,5,head-8],[284,3,1],[296,3,2],[339,3,1]];
 const b=new ArrayBuffer(head+2*a.length),v=new DataView(b);
 v.setUint16(0,0x4949,true);v.setUint16(2,42,true);v.setUint32(4,8,true);v.setUint16(8,tags.length,true);
 tags.forEach(([id,type,val],i)=>{let p=10+i*12;v.setUint16(p,id,true);v.setUint16(p+2,type,true);v.setUint32(p+4,1,true);v.setUint32(p+8,val,true)});
 v.setUint32(head-16,rat,true);v.setUint32(head-12,100,true);
 v.setUint32(head-8,rat,true);v.setUint32(head-4,100,true);
 for(let i=0;i<a.length;i++)v.setUint16(head+2*i,a[i],true);
 return b;
}
function resize(a,w,h,W,H){
 if(W===w&&H===h)return a;
 const out=new a.constructor(W*H);
 for(let y=0;y<H;y++){
  const py=y*(h-1)/(H-1),j=Math.floor(py),f=py-j,b=j*w,c=Math.min(h-1,j+1)*w;
  for(let x=0;x<W;x++){
   const px=x*(w-1)/(W-1),i=Math.floor(px),k=Math.min(w-1,i+1),g=px-i;
   out[y*W+x]=(1-f)*(a[b+i]*(1-g)+a[b+k]*g)+f*(a[c+i]*(1-g)+a[c+k]*g);
  }
 }
 return out;
}
function smooth(a,w,h,n){
 let b=new Float32Array(a.length);
 for(let j=0;j<n;j++){
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x;
   b[i]=.5*a[i]+.125*(a[x?i-1:i]+a[x<w-1?i+1:i]+a[y?i-w:i]+a[y<h-1?i+w:i]);
  }
  [a,b]=[b,a];
 }
 return a;
}
// Multigrid approximation of a screened Poisson dome inside the artwork.
// Dark seams and manually drawn guides constrain the surface at every scale.
function domes(mask,w,h,scale,top=true,quality=1){
 let a;
 if(Math.min(w,h)>30){
  let W=Math.ceil(w/2),H=Math.ceil(h/2),m=new Float32Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=y*2*w+x*2,l=x*2+1<w?1:0,t=y*2+1<h?w:0;
   m[y*W+x]=Math.min(mask[i],mask[i+l],mask[i+t],mask[i+t+l]);
  }
  a=resize(domes(m,W,H,scale/2,false,quality),W,H,w,h);
 }else a=new Float32Array(w*h);
 const q=1/(scale*scale),n=Math.max(6,Math.round((w*h>1000000?16:w*h>90000?36:120)*quality));
 for(let j=0;j<n;j++)for(let y=1;y<h-1;y++){
  for(let i=y*w+1,end=i+w-2;i<end;i++){
   const z=mask[i]*(a[i-1]+a[i+1]+a[i-w]+a[i+w]+q)/(4+q);
   a[i]=clip(z+.52*mask[i]*(z-a[i]));
  }
 }
 if(!top)return a;
 let peak=.00001;
 for(let v of a)peak=Math.max(peak,v);
 if(w*h>0&&peak>0) for(let i=0;i<a.length;i++)a[i]/=peak;
 return a;
}

const TIERS={lite:{stl:256,tiff:2048,quality:.55},medium:{stl:320,tiff:4096,quality:1},best:{stl:448,tiff:6144,quality:1.8}};
const tierOf=o=>TIERS[o?.tier]||TIERS.medium;
function detectLineArt(p,w,h){
 if(!p)return false;
 let bw=0,dark=0,n=0;
 const step=Math.max(1,Math.floor(w*h/20000));
 for(let i=0;i<w*h;i+=step){
  const r=p[4*i],g=p[4*i+1],b=p[4*i+2],lum=.2126*r+.7152*g+.0722*b;
  if(Math.max(r,g,b)-Math.min(r,g,b)<24&&(lum<48||lum>207))bw++;
  if(lum<128)dark++;n++;
 }
 return n>0&&bw/n>.82&&dark/n>.015&&dark/n<.65;
}
// Clip the foreground field to its 2-98 percentile range so a bright/dark
// background or a few outlier pixels cannot flatten the subject (faces/photos).
function percentileNormalize(field,mask){
 const hist=new Uint32Array(256);let total=0;
 for(let i=0;i<field.length;i++)if(mask[i]>.5){hist[Math.min(255,Math.max(0,Math.round(field[i]*255)))]++;total++}
 if(total<100)return field;
 const at=q=>{let c=0;for(let i=0;i<256;i++){c+=hist[i];if(c>=total*q)return i/255}return 1};
 const lo=at(.02),hi=at(.98);
 if(hi-lo<.05)return field;
 const out=new Float32Array(field.length);
 for(let i=0;i<field.length;i++)out[i]=clip((field[i]-lo)/(hi-lo));
 return out;
}
function stlBytes(w,h,cap){
 const r=Math.min(1,cap/Math.max(w,h)),W=Math.max(2,Math.round(w*r)),H=Math.max(2,Math.round(h*r));
 return 84+50*(4*(W-1)*(H-1)+4*(W+H-2));
}
async function load(file){
 if(/\.tiff?$/i.test(file.name))return tiff(await file.arrayBuffer());
 if(!/\.(png|jpe?g|webp)$/i.test(file.name))throw Error('Choose a PNG, JPEG, WebP or 16-bit TIFF.');
 const bmp=await createImageBitmap(file),factor=Math.min(1,2048/Math.max(bmp.width,bmp.height));
 const w=Math.round(bmp.width*factor),h=Math.round(bmp.height*factor);
 if(Math.min(w,h)<16)throw Error('Image too narrow. Choose a larger design.');
 const ctx=new OffscreenCanvas(w,h).getContext('2d');ctx.drawImage(bmp,0,0,w,h);bmp.close();
 const p=ctx.getImageData(0,0,w,h).data, a=new Uint16Array(w*h),alpha=new Uint8Array(w*h);
 let transparent=false;
 for(let i=0;i<a.length;i++){
  a[i]=Math.round(257*(.2126*p[i*4]+.7152*p[i*4+1]+.0722*p[i*4+2]));
  alpha[i]=p[4*i+3];if(alpha[i]===0)transparent=true;
 }
 return {a,w,h,p,alpha,transparent};
}
function produce(o){
 const {a,w,h,p,alpha,transparent}=source;
 const direct=o.mode==='map',z=new Float32Array(a.length),m=new Float32Array(a.length);
 if(direct&&!o.invert&&!o.smooth&&!o.sharp&&!o.mirror&&!o.lines&&o.gain===100&&o.size===0)return {a,w,h};
 let grooves;
 if(o.lines){
  const ctx=new OffscreenCanvas(w,h).getContext('2d');ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(2,Math.max(w,h)*.004);ctx.lineCap='round';ctx.lineJoin='round';
  for(let path of o.paths){ctx.beginPath();path.forEach(([x,y])=>ctx.lineTo(x*w,y*h));ctx.stroke()}
  grooves=ctx.getImageData(0,0,w,h).data;
 }
 const corners=[0,w-1,w*(h-1),w*h-1];
 const bg=!p?null:[0,1,2].map(j=>corners.reduce((v,i)=>v+p[4*i+j],0)/4);
 let count=0;
 for(let i=0;i<a.length;i++){
  let f=o.invert?1-a[i]/65535:a[i]/65535;
  let fg=1;
  if(transparent)fg=alpha[i]/255;
  else if(!direct&&o.bg>0)fg=clip((Math.hypot(p[i*4]-bg[0],p[i*4+1]-bg[1],p[i*4+2]-bg[2])-o.bg)/16);
  const seam=grooves?grooves[4*i+3]/255:0;
  z[i]=fg*f*(1-seam);
  m[i]=fg*(1-seam)*(1-(o.groove/100)*Math.pow(clip((.53-f)/.33),2));
  if(fg>.5)count++;
 }
 if(!count)throw Error('No foreground detected. Lower the background threshold.');
 let field=z;
 const lineArt=!direct&&(o.lineart==='on'||(o.lineart!=='off'&&detectLineArt(p,w,h)));
 if(lineArt){
  // Raise the strokes themselves: mask = distance from the corner background
  // luminance, domed at a stroke-scale so thin lines get a rounded profile
  // instead of the near-flat result a luminance/depth read gives line art.
  const bgLum=bg?(.2126*bg[0]+.7152*bg[1]+.0722*bg[2])/255:(transparent?0:1);
  const stroke=new Float32Array(a.length);
  for(let i=0;i<a.length;i++){
   const lum=a[i]/65535,seam=grooves?grooves[4*i+3]/255:0;
   stroke[i]=clip(Math.abs(lum-bgLum)*1.6)*(transparent?alpha[i]/255:1)*(1-seam);
   m[i]=Math.max(m[i],stroke[i]);
  }
  const d=domes(stroke,w,h,Math.max(6,Math.max(w,h)*.018),true,tierOf(o).quality);
  field=new Float32Array(a.length);
  for(let i=0;i<a.length;i++)field[i]=Math.pow(d[i],.62)*stroke[i];
 }else if(!direct){
  const d=domes(m,w,h,Math.max(w,h)*.052,true,tierOf(o).quality);
  field=new Float32Array(a.length);
  for(let i=0;i<a.length;i++)field[i]=(.91*Math.pow(d[i],.71)+.09*z[i])*m[i];
 }
 if(!direct)field=percentileNormalize(field,m);
 if(o.flatten!==false&&!direct)for(let i=0;i<a.length;i++)if(m[i]<=.5)field[i]=0;
 let base=smooth(field.slice(),w,h,o.smooth),low=o.sharp?smooth(base.slice(),w,h,14):base;
 const out=new Uint16Array(a.length);
 for(let i=0;i<a.length;i++){
  let v=clip(base[i]+(base[i]-low[i])*o.sharp*.016);
  if(o.gain!==100)v=clip(v+(o.gain/100-1)*v*(1-v)*4*(v-.45));
  out[i]=Math.round(65535*v);
 }
 if(o.mirror)for(let y=0;y<h;y++)for(let x=0;x<w/2;x++)out[y*w+w-1-x]=out[y*w+x];
 let ratio=o.size?o.size/Math.max(w,h):1;
 let W=Math.max(2,Math.round(w*ratio)),H=Math.max(2,Math.round(h*ratio));
 if(W*H>33554432)throw Error('Choose a smaller resolution.');
 return {a:resize(out,w,h,W,H),w:W,h:H};
}
// Closed relief block. Matching top and bottom grids keep side vertices welded.
function stl({w,h,a},o){
 const r=Math.min(1,tierOf(o).stl/Math.max(w,h)),W=Math.max(2,Math.round(w*r)),H=Math.max(2,Math.round(h*r));
 const z=resize(a,w,h,W,H),width=o.width,height=width*h/w;
 const n=4*(W-1)*(H-1)+4*(W+H-2),buf=new ArrayBuffer(84+n*50),v=new DataView(buf);
 v.setUint32(80,n,true);let pos=84;
 function triangle(a,b,c){
  const u=b[0]-a[0],s=b[1]-a[1],t=b[2]-a[2],l=c[0]-a[0],m=c[1]-a[1],k=c[2]-a[2];
  const x=s*k-t*m,y=t*l-u*k,z=u*m-s*l,len=Math.hypot(x,y,z)||1;
  for(const val of [x/len,y/len,z/len,...a,...b,...c]){v.setFloat32(pos,val,true);pos+=4}pos+=2;
 }
 function pt(x,y,top){return [x*width/(W-1),(H-1-y)*height/(H-1),top?o.base+o.height*z[y*W+x]/65535:0]}
 function side(a,b,A,B){triangle(a,A,B);triangle(a,B,b)}
 for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){
  const a=pt(x,y,1),b=pt(x,y+1,1),c=pt(x+1,y+1,1),d=pt(x+1,y,1);
  const A=pt(x,y,0),B=pt(x,y+1,0),C=pt(x+1,y+1,0),D=pt(x+1,y,0);
  triangle(a,b,c);triangle(a,c,d);triangle(A,C,B);triangle(A,D,C);
  if(!x)side(a,b,A,B);if(!y)side(d,a,D,A);
  if(x===W-2)side(c,d,C,D);if(y===H-2)side(b,c,B,C);
 }
 return buf;
}

// AI depth -> relief. depth is raw model output at dw x dh; nearHigh says
// whether larger = nearer (V2 disparity) or farther (DA3 depth).
function produceDepth(o,dw,dh,depth,nearHigh){
 const {w,h,p,alpha,transparent}=source;
 let field=resize(Float32Array.from(depth),dw,dh,w,h);
 // Robust scale: clip to 1-99 percentile of all pixels, then orient.
 const sorted=Float32Array.from(field).sort();
 const lo=sorted[Math.floor(.01*(sorted.length-1))],hi=sorted[Math.ceil(.99*(sorted.length-1))];
 const span=Math.max(1e-6,hi-lo);
 const corners=[0,w-1,w*(h-1),w*h-1];
 const bg=!p?null:[0,1,2].map(j=>corners.reduce((v,i)=>v+p[4*i+j],0)/4);
 const m=new Float32Array(w*h);
 for(let i=0;i<w*h;i++){
  let v=clip((field[i]-lo)/span);
  if(!nearHigh)v=1-v;
  if(o.invert)v=1-v;
  let fg=1;
  if(transparent)fg=alpha[i]/255;
  else if(o.bg>0&&bg)fg=clip((Math.hypot(p[4*i]-bg[0],p[4*i+1]-bg[1],p[4*i+2]-bg[2])-o.bg)/16);
  m[i]=fg;field[i]=v;
 }
 field=percentileNormalize(field,m);
 if(o.flatten!==false)for(let i=0;i<w*h;i++)if(m[i]<=.5)field[i]=0;
 let base=smooth(field.slice(),w,h,o.smooth),low=o.sharp?smooth(base.slice(),w,h,14):base;
 const out=new Uint16Array(w*h);
 for(let i=0;i<w*h;i++){
  let v=clip(base[i]+(base[i]-low[i])*o.sharp*.016);
  if(o.gain!==100)v=clip(v+(o.gain/100-1)*v*(1-v)*4*(v-.45));
  out[i]=Math.round(65535*v);
 }
 if(o.mirror)for(let y=0;y<h;y++)for(let x=0;x<w/2;x++)out[y*w+w-1-x]=out[y*w+x];
 let ratio=o.size?o.size/Math.max(w,h):1;
 let W=Math.max(2,Math.round(w*ratio)),H=Math.max(2,Math.round(h*ratio));
 if(W*H>33554432)throw Error('Choose a smaller resolution.');
 return {a:resize(out,w,h,W,H),w:W,h:H};
}
function show(x,type){
 const {w,h,a}=x,k=Math.min(1,1200/Math.max(w,h)),W=Math.max(2,Math.round(w*k)),H=Math.max(2,Math.round(h*k));
 const pixels=resize(a,w,h,W,H).slice();
 postMessage({type,w,h,W,H,pixels,map:!!x.map},[pixels.buffer]);
}
onmessage=async({data:{cmd,file,o,dw,dh,depth,nearHigh}})=>{
 try{
  if(cmd==='open'){source=await load(file);result=null;show(source,'source')}
  else if(cmd==='make'){result=produce(o);show(result,'ready')}
  else if(cmd==='depth'){result=produceDepth(o,dw,dh,depth,nearHigh);show(result,'ready')}
  else if(cmd==='local'){result=tiff(file);show(result,'ready')}
  else if(cmd==='tif'||cmd==='stl'){
   const bytes=cmd==='tif'?encode(result,o):stl(result,o);
   postMessage({type:'export',ext:cmd,bytes},[bytes]);
  }
 }catch(e){postMessage({type:'error',message:e.message||'Unable to read this design.'})}
};

if(typeof module!=='undefined')module.exports={produce,produceDepth,stl,encode,percentileNormalize,detectLineArt,stlBytes,TIERS,setSource:s=>{source=s}};
