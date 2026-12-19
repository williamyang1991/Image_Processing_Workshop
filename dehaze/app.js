"use strict"
const init=[]
init.push(function(root){
const textures=['flowers','village','mountains','sky'].map(key=>{const path='sample/01-fog/'+key+'.webp';return window.OFFLINE?.[path]||path})
'use strict'
const el=id=>root.getElementById(id)
const world=el('world'),ctx=world.getContext('2d'),slider=el('beta'),toggle=el('fog')
const distances=[.12,.50,1.04,1.78], air='#eaf4fc', W=1200,H=800
const panels=['J','A','T','I'].map(id=>{
 const c=el(id);c.width=W;c.height=H;return c.getContext('2d')
})
const [clear,light,trans,photo]=panels
let layers=[], yaw=55,pitch=12, drag=null, frame=0, pending=0
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
function paint(c,color,alpha=1){
 c.globalAlpha=alpha;c.fillStyle=color;c.fillRect(0,0,W,H);c.globalAlpha=1
}
const beta=()=>toggle.checked?Number(slider.value):0
const opacity=k=>1-Math.exp(-beta()*(distances[k]-(distances[k-1]||0)))
// Far-to-near compositing: an air segment precedes each surface.
function update(){
 pending=0
 if(!layers.length)return
 el('value').textContent=beta().toFixed(2)
 trans.clearRect(0,0,W,H); photo.clearRect(0,0,W,H)
 for(let k=3;k>=0;k--){
  photo.drawImage(layers[k],0,0,W,H)
  paint(photo,air,opacity(k))
  let v=Math.round(255*Math.exp(-beta()*distances[k]))
  const mask=layers[k].mask
  mask.globalCompositeOperation='source-in'
  paint(mask,'rgb('+[v,v,v].join(',')+')')
  trans.drawImage(mask.canvas,0,0)
 }
 render()
}
function schedule(){if(!pending)pending=requestAnimationFrame(update)}
function size(){
 const ratio=Math.min(2,devicePixelRatio||1)
 world.width=Math.round(world.clientWidth*ratio);world.height=Math.round(world.clientHeight*ratio)
 render()
}
function render(){
 if(!layers.length||!world.clientWidth)return
 const w=world.width,h=world.height, ratio=w/world.clientWidth
 ctx.resetTransform();ctx.clearRect(0,0,w,h)
 const rad=Math.PI/180, a=yaw*rad,b=pitch*rad, C=Math.cos(a), S=Math.sin(a),P=Math.sin(b),Q=Math.cos(b)
 const show=Math.min(1,Math.hypot(a,b)*4)
 for(let [id,y,p] of [['front',0,0],['side',55,12]])el(id).setAttribute('aria-pressed',Math.abs(yaw-y)+Math.abs(pitch-p)<.1)
 if(show===0){
  let z=Math.min(w/W,h/H)
  ctx.drawImage(photo.canvas,(w-W*z)/2,(h-H*z)/2,W*z,H*z);return
 }
 // Orthographic projection. Display spacing is expanded for legibility.
 const span=clamp(w/h*.83,1.45,2.65), E=span/2
 const mag=Math.min(w*(.95-.14*show)/(C+Math.abs(S)*span),h*.88/(Q*H/W+Math.abs(P)*(Math.abs(S)+C*span)))
 function project(x,y,z){return [w*(.5+.046*clamp(a*1.1,-1,1))+mag*(x*C+z*S),h/2+mag*(P*(x*S-z*C)+y*Q)]}
 function plane(z){
  let xy=project(-.5,-1/3,z)
  ctx.setTransform(mag*C/W,mag*P*S/W,0,mag*Q/W,...xy)
 }
 function path(points){
  ctx.beginPath();points.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...p));ctx.stroke()
 }
 const pos=k=>-E+(k*2+1)*span/7
 ctx.save();ctx.globalAlpha=show
 ctx.strokeStyle='rgba(57,108,140,.36)';ctx.lineWidth=ratio;ctx.setLineDash([5*ratio,5*ratio])
 for(let x of [-.5,.5])for(let y of [-1/3,1/3])path([project(x,y,-E),project(x,y,E)])
 ctx.setLineDash([])
 for(let k=0;k<4;k++){
  ctx.strokeStyle='#42657d47';ctx.shadowColor='#12345266';ctx.shadowBlur=10*ratio;ctx.lineWidth=3*ratio
  path([project(-.5,1/3,pos(k)),project(.5,1/3,pos(k))])
 }
 ctx.restore()
 // A camera marker and viewing rays appear only in the oblique view.
 const reveal=clamp((Math.abs(yaw)-26)/24,0,1)
 if(reveal>0){
  const sign=Math.sign(yaw),k=Math.min(w*.105,h*.22)*reveal
  let [x,y]=project(0,.11,-E)
  x-=sign*mag*C*.53
  y+=mag*.055
  ctx.save();ctx.globalAlpha=reveal
  ctx.strokeStyle='#458697aa';ctx.lineWidth=ratio;ctx.setLineDash([5*ratio,4*ratio])
  for(let corner of [-.5,.5])for(let height of [-1/3,1/3])path([[x,y],project(corner,height,-E)])
  ctx.setLineDash([]);ctx.translate(x,y);ctx.scale(k*sign,k);ctx.rotate(-.15)
  function box(x,y,w,h,r,col){ctx.fillStyle=col;ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h);ctx.fill()}
  let g=ctx.createLinearGradient(0,-.22,0,.22)
  ;['#182e3d','#7990a1','#253d50','#0b1e2b'].forEach((c,i)=>g.addColorStop(i/3,c))
  box(-.51,-.20,.50,.40,.05,g)
  for(let j=0;j<6;j++)box(-.33+j*.04,-.20,.012,.4,.005,'#0a1a295c')
  box(-.06,-.22,.065,.44,.02,'#152f43')
  box(-.9,-.33,.6,.65,.07,g);box(-.92,-.27,.52,.57,.05,'#142c40')
  box(-.83,-.36,.26,.13,.03,'#234255');box(-.87,-.17,.34,.37,.02,'#65859a');box(-.85,-.15,.30,.33,.01,'#1d4962')
  box(-.5,-.34,.11,.05,.02,'#0b8496');ctx.restore()
 }
 for(let k=3;k>=0;k--){
  plane(pos(k));ctx.drawImage(layers[k],0,0,W,H)
  if(beta()>0){
   plane(pos(k)-span/7);paint(ctx,air,opacity(k))
   ctx.globalAlpha=show*Math.min(1,4*beta())
   ctx.strokeStyle='rgba(71,142,173,.65)';ctx.lineWidth=1.3*ratio*W/mag;ctx.strokeRect(0,0,W,H)
   ctx.strokeStyle='rgba(255,255,255,.88)';ctx.strokeRect(4,4,W-8,H-8)
   ctx.globalAlpha=1
  }
 }
 ctx.resetTransform()
}
function snap(y,p){
 cancelAnimationFrame(frame)
 const t0=performance.now(),u=yaw,v=pitch
 function step(t){
  const f=matchMedia('(prefers-reduced-motion: reduce)').matches?1:clamp((t-t0)/650,0,1),s=f*f*(3-2*f)
  yaw=f===1?y:u+(y-u)*s;pitch=f===1?p:v+(p-v)*s;render()
  if(f<1)frame=requestAnimationFrame(step)
 }
 frame=requestAnimationFrame(step)
}
el('front').onclick=()=>snap(0,0)
el('side').onclick=()=>snap(55,12)
slider.oninput=()=>{toggle.checked=true;schedule()}
toggle.onchange=()=>{
 if(toggle.checked)slider.value=slider.dataset.last||'1'
 else {slider.dataset.last=slider.value;slider.value=0}
 schedule()
}
world.onpointerdown=e=>{
 if(drag)return
 cancelAnimationFrame(frame);world.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,u:yaw,v:pitch,id:e.pointerId}
}
world.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return
 yaw=clamp(drag.u+(e.clientX-drag.x)*155/world.clientWidth,-80,80)
 pitch=clamp(drag.v-(e.clientY-drag.y)*55/world.clientHeight,-22,32)
 render()
}
world.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
world.onkeydown=e=>{
 const delta={ArrowRight:[5,0],ArrowLeft:[-5,0],ArrowUp:[0,3],ArrowDown:[0,-3]}[e.key]
 if(!delta)return
 e.preventDefault();cancelAnimationFrame(frame)
 yaw=clamp(yaw+delta[0],-80,80);pitch=clamp(pitch+delta[1],-22,32);render()
}
new ResizeObserver(size).observe(world)
Promise.all(textures.map(async src=>{
 const im=new Image();im.src=src;await im.decode()
 const c=document.createElement('canvas');c.width=W;c.height=H
 im.mask=c.getContext('2d');im.mask.drawImage(im,0,0,W,H);return im
})).then(images=>{
 layers=images
 for(let i=3;i>=0;i--)clear.drawImage(layers[i],0,0,W,H)
 paint(light,air);size();update()
}).catch(()=>root.querySelector('.note').textContent='图层加载失败，请检查样例文件和离线资源。')

})
init.push(function(root){
function filter(a,r,mean=false){
for(let d of [0,1]){
let b=new Float32Array(w*h),len=d?h:w,count=d?w:h,stride=d?w:1,q=new Int32Array(len)
for(let l=0;l<count;l++){
let off=d?l:l*w,start=0,end=0,sum=0,j=0
for(let i=0;i<len;i++){
while(j<len&&j<=i+r){let v=a[off+j*stride];if(mean)sum+=v;else{while(end>start&&a[off+q[end-1]*stride]>=v)end--;q[end++]=j}j++}
if(mean){if(i>r)sum-=a[off+(i-r-1)*stride];b[off+i*stride]=sum/(j-Math.max(0,i-r))}
else{while(q[start]<i-r)start++;b[off+i*stride]=a[off+q[start]*stride]}}
}a=b}return a}
const $=id=>root.getElementById(id),c=$('scene'),ctx=c.getContext('2d'),win=$('win'),buttons=[...root.querySelectorAll('nav button')]
let w,h,x,y,src,min,dark,pic,mode=0,seq=0,title
function calculate(){
 if(!src)return
 const k=+win.value
 $('size').textContent=k+' × '+k
 dark=filter(min,k>>1)
 const hist=new Uint32Array(256)
 let count=0
 for(const v of dark){hist[v]++;if(v<=16)count++}
 const p=count/(w*h)
 $('pct').textContent=(100*p).toFixed(2)+'%'
 $('bar').value=p
 $('count').textContent=count.toLocaleString()+' / '+(w*h).toLocaleString()+' 像素'
 const pen=$('hist').getContext('2d'),peak=Math.log1p(Math.max(...hist))
 pen.clearRect(0,0,768,148)
 hist.forEach((v,i)=>{pen.fillStyle=i<=16?'#008797':'#9cb4c5';pen.fillRect(3*i,148,2.8,-144*Math.log1p(v)/peak)})
 view(mode)
}
function view(n){
 mode=n
 buttons.forEach((b,i)=>{b.classList.toggle('active',i===n);b.setAttribute('aria-pressed',i===n)})
 if(!src)return
 $('status').textContent=title+' · '+w+' × '+h+'　'+['点击或拖动取样','每个像素取 RGB 最小值','在局部窗口内再取最小值','湖蓝色表示暗通道值 ≤ 16'][n]
 pic=ctx.createImageData(w,h)
 pic.data.set(src)
 if(n)for(let i=0;i<dark.length;i++){
 let j=i*4
 if(n===3){if(dark[i]<=16){pic.data[j]=src[j]*.2;pic.data[j+1]=src[j+1]*.2+136;pic.data[j+2]=src[j+2]*.2+153}}
 else pic.data[j]=pic.data[j+1]=pic.data[j+2]=n===1?min[i]:dark[i]
 }
 draw()
}
function draw(){
 let r=win.value>>1,l=Math.max(x-r,0),u=Math.max(y-r,0),a=Math.min(x+r+1,w),b=Math.min(y+r+1,h),vals=[255,255,255]
 for(let j=u;j<b;j++)for(let i=l;i<a;i++)for(let k=0;k<3;k++)vals[k]=Math.min(vals[k],src[(j*w+i)*4+k])
 vals.forEach((v,i)=>$('rgb'[i]).textContent=v)
 $('local').textContent=dark[y*w+x]
 ctx.putImageData(pic,0,0)
 for(let width of [5,2]){ctx.lineWidth=width;ctx.strokeStyle=width===5?'#11334a':'#fff';ctx.strokeRect(l,u,a-l,b-u)}
}
function reset(){win.value=29;mode=0;x=w>>1;y=h>>1;calculate()}
async function openPhoto(url,name,button){
 const id=++seq,im=new Image();$('err').textContent=''
 try{im.src=url;await im.decode();if(id!==seq)return
 const scale=Math.min(1,800/Math.max(im.width,im.height))
 w=c.width=Math.max(1,Math.round(im.width*scale));h=c.height=Math.max(1,Math.round(im.height*scale));c.style.setProperty('--ratio',w/h)
 ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,w,h)
 src=ctx.getImageData(0,0,w,h).data
 min=new Uint8Array(w*h)
 for(let i=0,j=0;i<min.length;i++,j+=4)min[i]=Math.min(src[j],src[j+1],src[j+2])
 title=name
 for(let b of $('gallery').children)b.setAttribute('aria-pressed',b===button)
 x=w>>1;y=h>>1;calculate()
 }catch(e){if(id===seq)$('err').textContent='图片读取失败，请检查样例文件或选择其他照片。'}
 finally{if(url.startsWith('blob:'))URL.revokeObjectURL(url)}
}
for(let [key,label] of Object.entries({garden:'花园',forest:'林间绿意',coast:'海港街景',campus:'秋日校园',food:'美食'})){
 let b=document.createElement('button'),im=new Image(),path='sample/02-dark/'+key+'.jpg',url=window.OFFLINE?.[path]||path
 im.alt='';im.src=url;b.append(im,label);$('gallery').append(b);b.onclick=()=>openPhoto(url,label,b)
}
buttons.forEach((b,i)=>b.onclick=()=>view(i))
function move(a,b){if(!src)return;x=Math.max(0,Math.min(w-1,a));y=Math.max(0,Math.min(h-1,b));draw()}
function sample(e){let rect=c.getBoundingClientRect();move(Math.floor((e.clientX-rect.left)*w/rect.width),Math.floor((e.clientY-rect.top)*h/rect.height))}
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);sample(e)}
c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))sample(e)}
c.onkeydown=e=>{let d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){e.preventDefault();move(x+d[0],y+d[1])}}
win.oninput=calculate;$('reset').onclick=reset;
$('file').onchange=e=>{let f=e.target.files[0];if(f)openPhoto(URL.createObjectURL(f),'我的照片');e.target.value=''}
$('gallery').firstChild.click()

})
init.push(function(root){
function filter(a,r,mean=false){
for(let d of [0,1]){
let b=new Float32Array(w*h),len=d?h:w,count=d?w:h,stride=d?w:1,q=new Int32Array(len)
for(let l=0;l<count;l++){
let off=d?l:l*w,start=0,end=0,sum=0,j=0
for(let i=0;i<len;i++){
while(j<len&&j<=i+r){let v=a[off+j*stride];if(mean)sum+=v;else{while(end>start&&a[off+q[end-1]*stride]>=v)end--;q[end++]=j}j++}
if(mean){if(i>r)sum-=a[off+(i-r-1)*stride];b[off+i*stride]=sum/(j-Math.max(0,i-r))}
else{while(q[start]<i-r)start++;b[off+i*stride]=a[off+q[start]*stride]}}
}a=b}return a}
function rgbGuide(ch,p,r,eps){
 const avg=x=>filter(x,r,true),mu=ch.map(avg),m=avg(p)
 const cov=(a,b,u,v)=>{let f=avg(a.map((x,i)=>x*b[i]));for(let i=0;i<f.length;i++)f[i]-=u[i]*v[i];return f}
 const v=ch.map((a,k)=>cov(a,p,mu[k],m)),S=[]
 for(let i=0;i<3;i++)for(let j=i;j<3;j++)S.push(cov(ch[i],ch[j],mu[i],mu[j]))
 for(let i=0;i<p.length;i++){
  let a=S[0][i]+eps,b=S[1][i],c=S[2][i],d=S[3][i]+eps,e=S[4][i],f=S[5][i]+eps
  let A=d*f-e*e,B=c*e-b*f,C=b*e-c*d,D=a*f-c*c,E=b*c-a*e,F=a*d-b*b,det=a*A+b*B+c*C
  let x=v[0][i],y=v[1][i],z=v[2][i]
  v[0][i]=(A*x+B*y+C*z)/det;v[1][i]=(B*x+D*y+E*z)/det;v[2][i]=(C*x+E*y+F*z)/det
  m[i]-=v[0][i]*mu[0][i]+v[1][i]*mu[1][i]+v[2][i]*mu[2][i]
 }
 let out=avg(m)
 for(let j=0;j<3;j++){let a=avg(v[j]);for(let i=0;i<out.length;i++)out[i]+=a[i]*ch[j][i]}
 return out
}
let w,h,src,cache={}
function estimate(k){
 if(cache.k===k)return
 const base=new Float32Array(w*h)
 for(let i=0;i<base.length;i++)base[i]=Math.min(src[4*i],src[4*i+1],src[4*i+2])
 const dark=filter(base,k>>1),hist=new Uint32Array(256)
 for(let v of dark)hist[v]++
 let lim=255,n=0;while(lim>0&&(n+=hist[lim])<dark.length*.001)lim--
 const candidates=[[],[],[]]
 for(let i=0;i<dark.length;i++)if(dark[i]>=lim)for(let c=0;c<3;c++)candidates[c].push(src[4*i+c])
 const A=candidates.map(v=>v.sort((a,b)=>a-b)[v.length>>1])
 let norm=base.map((_,i)=>Math.min(src[4*i]/Math.max(A[0],1),src[4*i+1]/Math.max(A[1],1),src[4*i+2]/Math.max(A[2],1)))
 cache={k,dark,A,raw:filter(norm,k>>1)}
}
function refine(r,eps){
 if(cache.r===r&&cache.eps===eps)return
 const ch=[0,1,2].map(c=>cache.raw.map((_,i)=>src[4*i+c]/255))
 cache.fine=rgbGuide(ch,cache.raw,r,eps);cache.r=r;cache.eps=eps
}
function result(D,omega,floor,mode=0){
 const out=new Uint8ClampedArray(src.length),A=cache.A
 for(let i=0;i<D.length;i++){
 let t=Math.min(1,Math.max(0,1-omega*D[i]))
 for(let c=0;c<3;c++){let j=4*i+c;out[j]=mode===2?cache.dark[i]:mode===3?255*t:((src[j]-A[c])/Math.max(floor,t)+A[c])}
 out[4*i+3]=255
 }
 return out
}
// Compare the original and the displayed, clamped 8-bit restoration on the same grid.
function countDark(channel){
 let count=0
 for(let i=0;i<channel.length;i++)if(channel[i]<=16)count++
 return count
}
function countRestored(out,k){
 const min=new Uint8Array(w*h)
 for(let i=0,j=0;i<min.length;i++,j+=4)min[i]=Math.min(out[j],out[j+1],out[j+2])
 return countDark(filter(min,k>>1))
}

const $=id=>root.getElementById(id),cv=$('scene'),ctx=cv.getContext('2d'),tabs=[...root.querySelectorAll('nav button')],off=document.createElement('canvas'),pen=off.getContext('2d')
let worker,mode=0,ticket=0,version=0,delay,ready=false
const code='let w,h,src,cache={};'+[filter,rgbGuide,estimate,refine].map(f=>f.toString()).join('\n')+
`\nonmessage=e=>{let p=e.data;if(p.src){w=p.w;h=p.h;src=p.src;cache={}}estimate(p.k);if(p.guide)refine(p.r,p.eps);postMessage({id:p.id,k:p.k,A:cache.A,dark:cache.dark,D:p.guide?cache.fine:cache.raw})}`
const workerURL=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
function settings(){
 for(let e of root.querySelectorAll('input[type=range]'))e.previousElementSibling.querySelector('output').value=e.id==='k'?e.value+' × '+e.value:(e.value/100).toFixed(2)

}
function apply(p){if(p.id!==version)return
 cache=p;ready=true;$('busy').hidden=true;$('rgb').textContent=p.A.join(' · ');$('swatch').style.background='rgb('+p.A.join(',')+')';show()}
function compute(first=false){
 if(!src)return
 let p={k:+$('k').value,r:60,eps:.0004,guide:$('guide').checked,id:++version}
 $('busy').hidden=false
 if(first){worker?.terminate();worker=null
 try{worker=new Worker(workerURL);worker.onmessage=e=>apply(e.data);worker.onerror=()=>{worker.terminate();worker=null;compute()}}catch{}
 Object.assign(p,{w,h,src})}
 if(worker)worker.postMessage(p)
 else {cache={};estimate(p.k);if(p.guide)refine(p.r,p.eps);apply({id:p.id,k:p.k,A:cache.A,dark:cache.dark,D:p.guide?cache.fine:cache.raw})}
}
function displayRate(id,n){
 const value=n===null?0:n*100/(w*h)
 $(id).textContent=n===null?'—':value.toFixed(2)+'%'
 $(id+'Bar').style.width=value+'%'
}
function show(){
 tabs.forEach((b,i)=>b.classList.toggle('active',i===mode))
 if(!src)return
 let pixels=src
 if(ready){
  const args=[cache.D,$('omega').value/100,$('floor').value/100]
  const key=args.slice(1).join('/')
  if(cache.key!==key){
   cache.key=key
   cache.out=result(...args)
   displayRate('before',countDark(cache.dark))
   displayRate('after',countRestored(cache.out,cache.k))
  }
  pixels=mode===0?cache.out:mode===1?src:result(...args,mode)
 }else{displayRate('before',null);displayRate('after',null)}
 pen.putImageData(new ImageData(pixels,w,h),0,0);ctx.drawImage(off,0,0)
}
function update(e){
 settings()
 if(['omega','floor'].includes(e.target.id)){show();return}
 clearTimeout(delay);version++;delay=setTimeout(()=>compute(),100)
}
$('settings').oninput=update
$('reset').onclick=()=>{$('settings').reset();mode=0;settings();clearTimeout(delay);compute();show()}
tabs.forEach((b,i)=>b.onclick=()=>{mode=i;show()})
$('save').onclick=()=>{if(!ready||!$('busy').hidden)return;let a=document.createElement('a');a.href=off.toDataURL();a.download=tabs[mode].textContent+'.png';a.click()}
async function loadPhoto(url,name,b){
 const id=++ticket,im=new Image();$('err').textContent=''
 try{im.src=url;await im.decode();if(id!==ticket)return
 const scale=Math.min(1,800/Math.max(im.width,im.height))
 w=cv.width=off.width=Math.max(1,Math.round(im.width*scale));h=cv.height=off.height=Math.max(1,Math.round(im.height*scale))
 cv.style.setProperty('--ratio',w/h);ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,w,h);src=ctx.getImageData(0,0,w,h).data
 $('status').textContent=name+' · '+w+' × '+h
 for(let el of $('gallery').children)el.setAttribute('aria-pressed',el===b)
 ready=false;cache={};$('rgb').textContent='—';$('swatch').style.background='transparent';clearTimeout(delay);compute(true);show()
 }catch(e){$('err').textContent='图片读取失败，请检查文件格式。';console.error(e)}
 finally{if(url.startsWith('blob:'))URL.revokeObjectURL(url)}
}
for(let [file,label] of Object.entries({'tiananmen1.png':'天安门','forest1.jpg':'雾中林道','canon3.bmp':'城市远景','mountain.jpg':'秋日远山','maple.jpg':'枫林荷塘'})){
 let b=document.createElement('button'),im=new Image(),path='sample/03-dehaze/'+file,url=window.OFFLINE?.[path]||path
 im.alt='';im.src=url;b.append(im,label);$('gallery').append(b);b.onclick=()=>loadPhoto(url,label,b)
}

$('file').onchange=e=>{let f=e.target.files[0];if(f)loadPhoto(URL.createObjectURL(f),'我的照片');e.target.value=''}
settings();$('gallery').firstChild.click()

})
init.push(function(root){
function filter(a,r,mean=false){
for(let d of [0,1]){
let b=new Float32Array(w*h),len=d?h:w,count=d?w:h,stride=d?w:1,q=new Int32Array(len)
for(let l=0;l<count;l++){
let off=d?l:l*w,start=0,end=0,sum=0,j=0
for(let i=0;i<len;i++){
while(j<len&&j<=i+r){let v=a[off+j*stride];if(mean)sum+=v;else{while(end>start&&a[off+q[end-1]*stride]>=v)end--;q[end++]=j}j++}
if(mean){if(i>r)sum-=a[off+(i-r-1)*stride];b[off+i*stride]=sum/(j-Math.max(0,i-r))}
else{while(q[start]<i-r)start++;b[off+i*stride]=a[off+q[start]*stride]}}
}a=b}return a}
function rgbGuide(ch,p,r,eps){
 const avg=x=>filter(x,r,true),mu=ch.map(avg),m=avg(p)
 const cov=(a,b,u,v)=>{let f=avg(a.map((x,i)=>x*b[i]));for(let i=0;i<f.length;i++)f[i]-=u[i]*v[i];return f}
 const v=ch.map((a,k)=>cov(a,p,mu[k],m)),S=[]
 for(let i=0;i<3;i++)for(let j=i;j<3;j++)S.push(cov(ch[i],ch[j],mu[i],mu[j]))
 for(let i=0;i<p.length;i++){
  let a=S[0][i]+eps,b=S[1][i],c=S[2][i],d=S[3][i]+eps,e=S[4][i],f=S[5][i]+eps
  let A=d*f-e*e,B=c*e-b*f,C=b*e-c*d,D=a*f-c*c,E=b*c-a*e,F=a*d-b*b,det=a*A+b*B+c*C
  let x=v[0][i],y=v[1][i],z=v[2][i]
  v[0][i]=(A*x+B*y+C*z)/det;v[1][i]=(B*x+D*y+E*z)/det;v[2][i]=(C*x+E*y+F*z)/det
  m[i]-=v[0][i]*mu[0][i]+v[1][i]*mu[1][i]+v[2][i]*mu[2][i]
 }
 let out=avg(m)
 for(let j=0;j<3;j++){let a=avg(v[j]);for(let i=0;i<out.length;i++)out[i]+=a[i]*ch[j][i]}
 return out
}
let w,h,src,cache={}
function estimate(k){
 if(cache.k===k)return
 const base=new Float32Array(w*h)
 for(let i=0;i<base.length;i++)base[i]=Math.min(src[4*i],src[4*i+1],src[4*i+2])
 const dark=filter(base,k>>1);cache={k,raw:dark.map(v=>v/255)}
}
function refine(r,eps){
 if(cache.r===r&&cache.eps===eps)return
 const ch=[0,1,2].map(c=>cache.raw.map((_,i)=>src[4*i+c]/255))
 cache.fine=rgbGuide(ch,cache.raw,r,eps);cache.r=r;cache.eps=eps
}
function invert(p){
 const q=new Uint8ClampedArray(p.length)
 for(let i=0;i<p.length;i++)q[i]=i%4===3?255:255-p[i]
 return q
}
function result(D,omega,floor){
 const out=new Uint8ClampedArray(src.length)
 for(let i=0;i<D.length;i++){
  const j=4*i,t=Math.min(1,Math.max(floor,1-omega*D[i]))
  for(let c=0;c<3;c++)out[j+c]=255-(255-src[j+c])/t
  out[j+3]=255
 }
 return out
}
function luminance(p){
 let v=0
 for(let i=0;i<p.length;i+=4)v+=.299*p[i]+.587*p[i+1]+.114*p[i+2]
 return v/(p.length/4)
}

const $=id=>root.getElementById(id),cv=$('scene'),ctx=cv.getContext('2d'),tabs=[...root.querySelectorAll('nav button')],off=document.createElement('canvas'),pen=off.getContext('2d')
let original,worker,mode=0,ticket=0,version=0,delay,ready=false
const code='let w,h,src,cache={};'+[filter,rgbGuide,estimate,refine].map(f=>f.toString()).join('\n')+
`\nonmessage=e=>{let p=e.data;if(p.src){w=p.w;h=p.h;src=p.src;cache={}}estimate(p.k);if(p.guide)refine(p.r,p.eps);postMessage({id:p.id,k:p.k,D:p.guide?cache.fine:cache.raw})}`
const workerURL=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
function settings(){
 for(let e of root.querySelectorAll('input[type=range]'))e.previousElementSibling.querySelector('output').value=e.id==='k'?e.value+' × '+e.value:(e.value/100).toFixed(2)

}
function apply(p){if(p.id!==version)return
 cache=p;ready=true;$('busy').hidden=true;show()}
function compute(first=false){
 if(!src)return
 let p={k:+$('k').value,r:45,eps:.003,guide:$('guide').checked,id:++version}
 $('busy').hidden=false
 if(first){worker?.terminate();worker=null
 try{worker=new Worker(workerURL);worker.onmessage=e=>apply(e.data);worker.onerror=()=>{worker.terminate();worker=null;compute()}}catch{}
 Object.assign(p,{w,h,src})}
 if(worker)worker.postMessage(p)
 else {cache={};estimate(p.k);if(p.guide)refine(p.r,p.eps);apply({id:p.id,k:p.k,D:p.guide?cache.fine:cache.raw})}
}
function displayRate(id,n){
 $(id).textContent=n===null?'—':n.toFixed(1)
 $(id+'Bar').style.width=(n===null?0:n*100/255)+'%'
}
function show(){
 tabs.forEach((b,i)=>{b.classList.toggle('active',i===mode);b.setAttribute('aria-pressed',i===mode)})
 if(!src)return
 let pixels=mode===0?original:src
 if(ready){
  const args=[cache.D,$('omega').value/100,$('floor').value/100]
  const key=args.slice(1).join('/')
  if(cache.key!==key){
   cache.key=key
   cache.dehazed=result(...args)
   cache.out=invert(cache.dehazed)
   displayRate('before',luminance(original))
   displayRate('after',luminance(cache.out))
  }
  pixels=[original,src,cache.dehazed,cache.out][mode]
 }else{displayRate('before',null);displayRate('after',null)}
 pen.putImageData(new ImageData(pixels,w,h),0,0);ctx.drawImage(off,0,0)
}
function update(e){
 settings()
 if(mode<2)mode=3
 if(['omega','floor'].includes(e.target.id)){show();return}
 clearTimeout(delay);version++;delay=setTimeout(()=>compute(),100)
}
$('settings').oninput=update
$('reset').onclick=()=>{$('settings').reset();mode=0;settings();clearTimeout(delay);compute();show()}
tabs.forEach((b,i)=>b.onclick=()=>{mode=i;show()})
$('save').onclick=()=>{if(!ready||!$('busy').hidden)return;let a=document.createElement('a');a.href=off.toDataURL();a.download=['原图','反相图','反相去雾','增强结果'][mode]+'.png';a.click()}
async function loadPhoto(url,name,b){
 const id=++ticket,im=new Image();$('err').textContent=''
 try{im.src=url;await im.decode();if(id!==ticket)return
 const scale=Math.min(1,800/Math.max(im.width,im.height))
 w=cv.width=off.width=Math.max(1,Math.round(im.width*scale));h=cv.height=off.height=Math.max(1,Math.round(im.height*scale))
 cv.style.setProperty('--ratio',w/h);ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,w,h);original=ctx.getImageData(0,0,w,h).data;src=invert(original)
 $('status').textContent=name+' · '+w+' × '+h
 for(let el of $('gallery').children)el.setAttribute('aria-pressed',el===b)
 ready=false;cache={};clearTimeout(delay);compute(true);show()
 }catch(e){$('err').textContent='图片读取失败，请检查文件格式。';console.error(e)}
 finally{if(url.startsWith('blob:'))URL.revokeObjectURL(url)}
}
for(let [file,label] of Object.entries({'2064.jpg':'摩托车','2045.jpg':'暗室沙发','3013.jpg':'建筑连廊','2066.jpg':'树下车影','hall.jpg':'殿内灯影'})){
 let b=document.createElement('button'),im=new Image(),path='sample/04-night/'+file,url=window.OFFLINE?.[path]||path
 im.alt='';im.src=url;b.append(im,label);$('gallery').append(b);b.onclick=()=>loadPhoto(url,label,b)
}

$('file').onchange=e=>{let f=e.target.files[0];if(f)loadPhoto(URL.createObjectURL(f),'我的照片');e.target.value=''}
settings();$('gallery').firstChild.click()

})

const links=[...document.querySelectorAll('nav a')],views=[],pick=document.getElementById('pick')
let current
function change(){
 current=/^#[1-4]$/.test(location.hash)?Number(location.hash[1])-1:0
 links.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 views.forEach((el,i)=>el.style.display=i===current?'block':'none')
 pick.hidden=current===0
 if(!views[current]){
  const host=document.createElement('div')
  document.getElementById('experiment').append(host)
  views[current]=host
  const root=host.attachShadow({mode:'open'})
  root.append(document.getElementById('module'+current).content.cloneNode(true))
  init[current](root)
 }
 document.title=links[current].lastChild.textContent+' · 图像处理互动工作坊：暗通道去雾'
 window.scrollTo(0,0)
}
pick.onclick=()=>views[current].shadowRoot.getElementById('file')?.click()
window.addEventListener('hashchange',change)
change()
