(()=>{
if(customElements.get('relief-studio'))return;
class ReliefStudio extends HTMLElement{
 connectedCallback(){
 if(this.shadowRoot){this.resume?.();return}
 const root=this.attachShadow({mode:'open'});
 const local=this.hasAttribute('desktop');
 const slider=(key,title,min,max,val,unit='')=>`<label class="range">${title}<output id="${key}Val">${val}${unit}</output><input type="range" min="${min}" max="${max}" value="${val}" id="${key}" data-unit="${unit}"></label>`;
 root.innerHTML=`<link rel="stylesheet" href="/studio/studio.css">
 <div class="mast"><div><small>RELIEFADDA &nbsp; / &nbsp; WORKSHOP</small><h1>Image to relief</h1></div><div class="badge">● &nbsp; On this device</div></div>
 ${local?'':'<div class="more"><div><span class="more-tag">WINDOWS · V3 ENGINE</span><b>Need the original V3 engine?</b><p>Browser AI depth runs on this device (Best downloads ~413 MB once, then cached). The Windows edition includes the original DA3 Mono Large Python workflow (one-time 672 MB) for maximum quality.</p></div><a href="/studio/ReliefAdda-Local.zip" download>Download local edition ↓</a></div>'}
 <div class="desk"><section>
 <div class="bar"><div id="tabs"><button data-tab="source">Source</button><button data-tab="relief" class="on">3D relief</button><button data-tab="map">Heightmap</button></div><button id="fit">Reset view</button></div>
 <div class="stage" id="stage">
 <canvas id="art" aria-label="Design preview"></canvas><canvas id="marks"></canvas>
 <div id="waiting" hidden>Calculating…</div>
 <div id="legend">Drag to tilt and relight</div></div>
 <div class="tools"><button id="draw">Draw groove</button><button id="undo">Undo</button><button id="clear">Clear</button><label>Zoom <input type="range" id="zoom" min="1" max="3" step=".1" value="1"></label></div>
 <p id="status" role="status">Loading the example…</p>
 <div class="examples"><b>Try a design</b><button data-demo="0">Rosette</button><button data-demo="1">Fluted arch</button><button data-demo="2">Wave panel</button>${local&&this.hasAttribute('reference')?'<button id="ref">Original headboard</button>':''}</div>
 <div class="downloads"><button id="tif">Download 16-bit TIFF (default)</button><button id="stl">Download STL</button><button id="png">Preview PNG</button></div>
 <p class="note">AI models: Depth Anything V2 Small / V3 Base (Apache-2.0). <a href="/studio/NOTICE.txt" target="_blank" rel="noopener">Model attribution &amp; licence</a></p>
 <div id="bestconfirm" hidden><p><b>Best downloads ~413 MB once</b>, then caches it in this browser. On phones this needs ~1 GB free memory and may fail on low-RAM devices — Medium (50 MB) is safer there. Continue?</p><button id="bestyes">Download Best model</button> <button id="bestno">Use Medium instead</button></div>
 <p class="note">TIFF stores relative heights. Set the relief height in ArtCAM. STL uses millimetres and includes a rectangular base. Its mesh grid is capped by quality tier (Lite 256 / Medium 320 / Best 448 points on the long side) and the estimated file size is shown after generating. Browser mode runs on this device; your image is not uploaded. You keep rights in your source image — check the output before commercial carving.</p>
 </section>
 <aside>
 <div class="row"><b>Design</b><button id="reset">Reset settings</button></div>
 <label id="drop"><strong id="filename">Choose an image</strong><span>Drop PNG, JPG, WebP or 16-bit TIFF</span><input type="file" accept=".png,.jpg,.jpeg,.webp,.tif,.tiff" id="pick"></label>
 <label>Conversion<select id="mode"><option value="dome">Rounded carving</option><option value="ai">AI depth (browser)</option><option value="map">Grayscale heightmap</option>${local?'<option value="deep">V3 · Deepen TIFF</option>':''}</select></label>
 <label>Quality tier<select id="tier"><option value="lite">Lite · AI 27 MB / fast</option><option value="medium" selected>Medium · AI 50 MB balanced</option><option value="best">Best · DA3 Base AI ~413 MB once, cached</option></select></label>
 <label>Line art<select id="lineart"><option value="auto" selected>Auto-detect</option><option value="on">On · dome the strokes</option><option value="off">Off</option></select></label>
 <p id="hint" class="note"></p>
 <div id="controls">
 <div id="auto">${slider('bg','Remove background',0,180,36)}${slider('groove','Dark seam depth',0,100,92,'%')}</div>
 ${slider('gain','Depth contrast',50,180,100,'%')}${slider('sharp','Sharpness',0,100,24)}${slider('smooth','Smoothing',0,24,4)}
 <div class="checks"><label><input id="invert" type="checkbox"> Invert</label><label><input id="mirror" type="checkbox"> Mirror left half</label><label><input id="flatten" type="checkbox" checked> Flatten background</label></div></div>
 <div id="aiopts" hidden><label><input type="checkbox" id="flowers"> Symmetric rosette fitting</label></div>
 <label id="ringbox" hidden>Optional circular band in pixels<input id="rings" type="text" placeholder="Centre X, centre Y, inner R, outer R"></label>
 <label>TIFF long side<select id="size"><option value="0">Source pixels</option><option value="2048">2,048 px</option><option value="4096">4,096 px</option><option value="4608">4,608 px</option><option value="6144">6,144 px</option></select></label>
 <div class="dims"><label>Width<input id="width" type="number" min="1" max="10000" value="1000" step="any"></label><label>Relief<input id="height" type="number" min=".1" max="500" value="20" step="any"></label><label>Base<input id="base" type="number" min=".1" max="500" value="3" step="any"></label></div>
 <p class="note">Millimetres · width and relief affect the preview and STL. Base affects STL only.</p>
 <button id="make">Generate relief</button>
 </aside></div>
 <details><summary>How to get clean cuts</summary>
 <p>Use front-facing artwork on a solid or transparent background. Rounded carving estimates a raised surface inside the silhouette. Use dark lines for seams or draw them in Source. Set background removal to zero for a full panel. For a dark subject on white, try Invert. Keep mirroring off for lettering.</p>
 <p>Grayscale heightmap reads light pixels as raised. For a 16-bit TIFF use single-channel, uncompressed strips, black at zero. TIFF defaults preserve source samples. Other pictures are read at up to 2,048 pixels. Larger exports interpolate. Preview measurements are illustrative. Check dimensions, tooling and material in CAM.</p></details>
 ${local?'<p class="note">Local edition · V3 AI needs a one-time model download. Keep this window and the launcher running.</p>':''}`;
 const $=id=>root.getElementById(id),canvas=$('art'),marks=$('marks'),ctx=canvas.getContext('2d');
 let src,res,tab='relief',busy=false,bestOk=false,worker,input,name='Relief',paths=[],pen=false,drag,tilt=.31,light=-1.96,frame;
 const val=id=>Number($(id).value),mode=()=>$('mode').value;
 const options=()=>Object.assign(Object.fromEntries(['width','height','base','gain','smooth','sharp','groove','bg','size'].map(k=>[k,val(k)])),{mode:mode(),tier:$('tier').value,lineart:$('lineart').value,flatten:$('flatten').checked,mirror:$('mirror').checked,invert:$('invert').checked,flowers:$('flowers').checked,paths,lines:paths.length>0});
 function setBusy(v,title='Calculating relief…'){
 busy=v;$('waiting').hidden=!v;$('waiting').textContent=title;
 root.querySelectorAll('button,input,select').forEach(b=>b.disabled=v);
 if(!v){
 for(let id of ['draw','undo','clear','reset','fit','zoom','mode'])$(id).disabled=!src;
 const fixed=['deep'].includes(mode());
 $('mode').querySelector('[value=dome]').disabled=!!src?.map;
 $('mode').querySelector('[value=ai]').disabled=!!src?.map;if(local)$('mode').querySelector('[value=deep]').disabled=!src?.map
 $('size').disabled=fixed;$('draw').disabled=fixed||!src;
 $('make').disabled=!src;
 for(let id of ['tif','stl','png'])$(id).disabled=!res;
 }
 }
 function say(s,err=false){$('status').textContent=s;$('status').classList.toggle('err',err)}
 function fail(s){setBusy(false);say(s,true);if(!src){ctx.clearRect(0,0,canvas.width,canvas.height);marks.width=1}}
 function save(blob,ext){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
 function start(){
 worker?.terminate();worker=new Worker('/studio/worker.js');thisWorker(worker);
 }
 function thisWorker(w){
 w.onerror=()=>fail('Worker stopped. Try a smaller image or reload this page.');
 w.onmessage=({data:d})=>{
 if(w!==worker)return;
 if(d.type==='error')return fail(d.message);
 if(d.type==='export'){save(new Blob([d.bytes],{type:d.ext==='tif'?'image/tiff':'model/stl'}),d.ext);setBusy(false);return}
 if(d.type==='source'){
 src=d;$('mode').value=d.map?'map':'dome';reset();setBusy(false);select('source');generate();return
 }
 res=d;setBusy(false);select('relief');const cap=({lite:256,medium:320,best:448})[$('tier').value],r=Math.min(1,cap/Math.max(d.w,d.h)),W=Math.max(2,Math.round(d.w*r)),H=Math.max(2,Math.round(d.h*r)),mb=((84+50*(4*(W-1)*(H-1)+4*(W+H-2)))/1048576).toFixed(1);say(d.w+' × '+d.h+' px · 16-bit TIFF · STL ≈ '+mb+' MB ('+W+'×'+H+' grid) · '+(val('width')*d.h/d.w).toFixed(1)+' mm panel height');
 };
 }
 function select(t){
 if(!src)return;
 tab=t;pen=false;$('draw').classList.remove('on');marks.style.pointerEvents='none';
 root.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));paint();
 }
 function invalidate(){
 res=null;setBusy(false);say('Settings changed. Generate to update the relief.');
 if(!pen)select('source');
 }
 function changeMode(){
 $('ringbox').hidden=mode()!=='deep';
 const basic=mode()==='dome',mapped=mode()==='map',aiMode=mode()==='ai';
 $('auto').hidden=!basic&&!aiMode;$('controls').hidden=!basic&&!mapped&&!aiMode;$('aiopts').hidden=true;
 $('size').value=(basic||aiMode)?({lite:'2048',medium:'4096',best:'6144'})[$('tier').value]:'0';
 $('smooth').value=basic?'4':'0';$('sharp').value=basic?'24':'0';$('gain').value='100';
 $('hint').textContent=({dome:'For isolated shapes, floral panels and line art (auto-detected, strokes domed). Dark lines form grooves. For faces/photos check the preview — if raised areas look sunken, tick Invert; complex photos suit AI depth mode.',map:'White is high. Black is zero. Choose this for existing maps.',ai:'AI depth on this device; image is not uploaded. Lite/Medium download 27/50 MB once. Best downloads DA3 Base ~413 MB once then caches it (falls back to 99 MB model if needed). Faces/photos: check preview, tick Invert if sunken.',deep:'Use once on a finished V2 heightmap. Preserves zero pixels.'})[mode()];
 for(let k of ['smooth','gain','sharp','bg','groove'])$(k+'Val').textContent=$(k).value+$(k).dataset.unit;
 }
 function reset(){
 for(let k of ['bg','groove','width','height','base','zoom'])$(k).value=$(k).defaultValue;
 for(let k of ['mirror','invert','flowers'])$(k).checked=false;
 $('rings').value='';tilt=.31;light=-1.96;paths=[];changeMode();
 }
 function open(file){
 if(!file||busy)return;
 if(file.size>100*1024*1024)return fail('Choose a file under 100 MB.');
 input=file;src=res=null;start();name=file.name.replace(/\.[^.]+$/,'')+'_relief';
 $('filename').textContent=file.name;setBusy(true,'Opening design…');worker.postMessage({cmd:'open',file});
 }
 function dimensions(){return ['width','height','base'].every(id=>$(id).value&&$(id).reportValidity())}
 async function generate(){
 if(!src||!dimensions()||busy)return;
 const o=options();setBusy(true);res=null;select('source');
 if(o.mode==='ai'&&!local){
  try{
   if(o.tier==='best'&&!bestOk){
    setBusy(false);$('bestconfirm').hidden=false;$('bestyes').disabled=false;$('bestno').disabled=false;
    const ok=await new Promise(r=>{$('bestyes').onclick=()=>r(true);$('bestno').onclick=()=>r(false)});
    $('bestconfirm').hidden=true;
    if(!ok){$('tier').value='medium';o.tier='medium';changeMode()}
    else bestOk=true;
    setBusy(true);
   }
   setBusy(true,'Starting AI depth…');
   const aw=new Worker('/studio/ai-worker.js',{type:'module'});
   aw.onmessage=({data:d})=>{
    if(d.type==='ai-progress')setBusy(true,d.stage+(d.pct!=null?' '+d.pct+'%':''));
    else if(d.type==='ai-depth'){aw.terminate();say('Depth from '+d.model+'. Building relief…');worker.postMessage({cmd:'depth',o,dw:d.w,dh:d.h,depth:d.depth,nearHigh:d.nearHigh},[d.depth.buffer])}
    else if(d.type==='ai-error'){aw.terminate();fail('AI depth failed: '+d.message)}
   };
   aw.onerror=()=>{aw.terminate();fail('AI worker stopped. Try Medium tier or reload.')};
   aw.postMessage({file:input,tier:o.tier});
  }catch(e){fail(e.message)}
 }else if(local&&o.mode==='deep'){
 try{
 setBusy(true,'Running V3 on this PC…');
 const response=await fetch('/convert?mode='+o.mode+'&flowers='+Number(o.flowers)+'&rings='+encodeURIComponent($('rings').value),{method:'POST',body:input,headers:{'X-Local-Studio':'1'}});
 if(!response.ok)throw Error(await response.text());
 worker.postMessage({cmd:'local',file:await response.arrayBuffer()})
 }catch(e){fail(e.message)}
 }else worker.postMessage({cmd:'make',o})
 }
 function paint(){cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}
 function render(){
 const d=tab==='source'?src:res||src;if(!d)return;
 const {W:w,H:h,pixels:p}=d,show3=tab==='relief'&&!!res;
 const ratio=Math.min(.6,(val('height')||20)/Math.max(1,val('width')||1000)),unit=w*ratio/65535;
 const sn=show3?Math.sin(tilt):0,cs=Math.cos(show3?tilt:0),top=Math.ceil(sn*w*ratio);
 const H=Math.max(2,Math.ceil(h*cs)+top);
 canvas.width=w;canvas.height=H;
 const img=ctx.createImageData(w,H),buf=img.data;
 const lx=Math.cos(light)*.74,ly=Math.sin(light)*.74;
 for(let x=0;x<w;x++){
 let prev=-1;
 for(let y=0;y<h;y++){
 const i=y*w+x,v=p[i],row=Math.round(top+y*cs-sn*v*unit);
 let r,g,b;
 if(show3){
 const gx=(p[i+(x<w-1?1:0)]-p[i-(x?1:0)])*unit*.5,gy=(p[i+(y<h-1?w:0)]-p[i-(y?w:0)])*unit*.5;
 let lum=.47+.68*(.67-gx*lx-gy*ly)/Math.sqrt(1+gx*gx+gy*gy);
 r=232*lum;g=181*lum;b=123*lum;
 }else r=g=b=v/257;
 for(let j=Math.min(prev+1,row);j<=Math.max(prev,row);j++){
 let k=4*(j*w+x);buf[k]=r;buf[k+1]=g;buf[k+2]=b;buf[k+3]=show3&&!v?0:255;
 }prev=row;
 }
 }
 ctx.putImageData(img,0,0);
 const zoom=val('zoom'),stage=$('stage');
 const fit=Math.min((stage.clientWidth-32)/w,(stage.clientHeight-32)/H)*zoom;
 for(let c of [canvas,marks]){c.style.width=w*fit+'px';c.style.height=H*fit+'px'}
 marks.width=w;marks.height=H;drawMarks();
 $('legend').textContent=pen?'Trace a groove, then generate':show3?'Drag to tilt and relight':tab==='source'?'Source · grayscale':'Heightmap · white is high';
 }
 function drawMarks(){
 const c=marks.getContext('2d');c.clearRect(0,0,marks.width,marks.height);
 if(tab!=='source')return;
 c.lineWidth=Math.max(2,marks.width*.004);c.lineCap='round';c.strokeStyle='#fa8348';
 for(const path of paths){c.beginPath();for(const [x,y] of path)c.lineTo(x*marks.width,y*marks.height);c.stroke()}
 }
 function point(e){const r=marks.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
 marks.onpointerdown=e=>{if(!pen||busy)return;marks.setPointerCapture(e.pointerId);paths.push([point(e)]);invalidate()};
 marks.onpointermove=e=>{if(marks.hasPointerCapture(e.pointerId)){paths.at(-1).push(point(e));drawMarks()}};
 canvas.onpointerdown=e=>{if(tab==='relief'&&!busy){drag=[e.clientX,e.clientY,light,tilt];canvas.setPointerCapture(e.pointerId)}};
 canvas.onpointermove=e=>{if(drag&&canvas.hasPointerCapture(e.pointerId)){light=drag[2]+(e.clientX-drag[0])*.014;tilt=Math.max(0,Math.min(1.35,drag[3]+(e.clientY-drag[1])*.008));paint()}};
 $('draw').onclick=()=>{if(pen)return select('source');$('zoom').value='1';select('source');pen=true;marks.style.pointerEvents='auto';$('draw').classList.add('on')};
 $('undo').onclick=()=>{if(paths.length){paths.pop();invalidate();drawMarks()}};
 $('clear').onclick=()=>{if(paths.length){paths=[];invalidate();drawMarks()}};
 $('fit').onclick=()=>{tilt=.31;light=-1.96;$('zoom').value='1';paint()};
 $('tabs').onclick=e=>{if(e.target.dataset.tab){if(!res&&e.target.dataset.tab!=='source')return say('Generate the relief first.');select(e.target.dataset.tab)}};
 $('zoom').oninput=paint;
 $('pick').onchange=e=>{open(e.target.files[0]);e.target.value=''};
 $('drop').ondragover=e=>e.preventDefault();$('drop').ondrop=e=>{e.preventDefault();open(e.dataTransfer.files[0])};
 $('tier').onchange=()=>{changeMode();invalidate()};
 $('mode').onchange=()=>{paths=[];changeMode();select('source');invalidate()};
 $('reset').onclick=()=>{reset();select('source');invalidate()};
 $('make').onclick=generate;
 for(let id of ['width','height','base'])$(id).oninput=()=>{paint();if(res)say(res.w+' × '+res.h+' px · '+(val('width')*res.h/res.w).toFixed(1)+' mm panel height')};
 for(let id of ['gain','sharp','smooth','bg','groove','size','invert','mirror','flatten','tier','lineart','flowers','rings'])$(id).oninput=()=>{if($(id+'Val'))$(id+'Val').textContent=$(id).value+$(id).dataset.unit;invalidate()};
 for(let cmd of ['tif','stl'])$(cmd).onclick=()=>{if(!res||!dimensions())return;setBusy(true,'Preparing '+cmd.toUpperCase()+'…');worker.postMessage({cmd,o:options()})};
 $('png').onclick=()=>{select('relief');render();canvas.toBlob(b=>save(b,'png'))};
 async function demo(k){
 const cv=document.createElement('canvas');cv.width=1000;cv.height=700;
 const c=cv.getContext('2d');c.fillStyle='black';c.fillRect(0,0,1000,700);c.translate(500,350);c.fillStyle='#fff';
 const ellipse=(x,y,a,b)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()};
 if(k===0){
 const band=(r,width)=>{c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=width;c.strokeStyle='white';c.stroke()};
 for(let j=0;j<12;j++){ellipse(0,-174,35,96);c.rotate(Math.PI/6)}
 ellipse(0,0,52,52);band(65,15);band(286,18);band(326,9);
 for(let j=0;j<60;j++){ellipse(0,-308,9,9);c.rotate(Math.PI/30)}
 for(let i of [-1,1])for(let j of [-1,1]){
  c.save();c.translate(i*399,j*243);
  for(let n=0;n<8;n++){ellipse(0,-52,13,30);c.rotate(Math.PI/4)}
  ellipse(0,0,16,16);c.restore()
 }
 }else if(k===1){
 c.translate(0,244);c.rotate(-Math.PI*.45);
 for(let i=0;i<11;i++){ellipse(0,-303,37,151);c.rotate(Math.PI*.09)}
 c.resetTransform();c.fillRect(348,576,304,20);c.beginPath();c.arc(500,562,133,Math.PI,2*Math.PI);c.fill()
 }else{
 for(let k=-3;k<=3;k++){c.beginPath();for(let x=-445;x<=445;x++)c.lineTo(x,k*76+Math.sin(x/94)*61-31);for(let x=445;x>=-445;x--)c.lineTo(x,k*76+Math.sin(x/94)*61+31);c.fill()}
 }
 cv.toBlob(b=>open(new File([b],['Rosette','Arch','Waves'][k]+'.png',{type:'image/png'})));
 }
 root.querySelectorAll('[data-demo]').forEach(b=>b.onclick=()=>demo(+b.dataset.demo));
 if(local&&$('ref'))$('ref').onclick=async()=>{const r=await fetch('/reference');if(!r.ok)return fail('Reference unavailable');open(new File([await r.blob()],'Approved_Headboard.tif'))};
 const resize=new ResizeObserver(paint);resize.observe($('stage'));this.resume=()=>{resize.observe($('stage'));busy=false;if(input)open(input);else demo(0)};this.clean=()=>{worker?.terminate();resize.disconnect();cancelAnimationFrame(frame)};
 demo(0);
 }
 disconnectedCallback(){this.clean?.()}
}
customElements.define('relief-studio',ReliefStudio);
})();
