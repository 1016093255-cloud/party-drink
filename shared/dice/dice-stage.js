(()=>{
 const lid='shared/dice/assets/cup-lid.webp?v=236',tray='shared/dice/assets/tray.webp?v=236';
 const cache=new Map(),escape=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
 // Six local axes: +Y, +Z, +X, -Z, -X, -Y. A pose map is shared by every roll.
 const N=288, maps=[], inks=new Map(), prepared=new Map();
 const clamp=x=>Math.max(0,Math.min(1,x));
 function texture(im){
  const c=document.createElement('canvas');c.width=c.height=N;
  const g=c.getContext('2d');g.drawImage(im,0,0,N,N);
  const data=g.getImageData(0,0,N,N).data;
  if(!/\.jpe?g(?:\?|$)/i.test(im.src))return data;
  // Estimate the paper gradient from the light pixels of each edge strip.
  function paper(row){
   const samples=[];
   for(let j=row*N*4;j<(row+12)*N*4;j+=4)samples.push(data[j+1]);
   samples.sort((a,b)=>a-b);
   return samples[Math.floor(samples.length*.8)]
  }
  const top=paper(0),bottom=paper(N-12);
  for(let p=0;p<data.length;p+=4){
   const base=top+(bottom-top)*Math.floor(p/4/N)/(N-1);
   const r=data[p],g=data[p+1],b=data[p+2];
   const contrast=base-Math.min(r,g,b),chroma=Math.max(r,g,b)-Math.min(r,g,b);
   data[p+3]=255*clamp((Math.max(contrast,chroma)-14)/26);
   for(let k=0;k<3;k++)data[p+k]=Math.max(0,(data[p+k]-base)*1.17+base+4)
  }
  return data
 }
 // Reuse the dice ink mask, restoring the original aspect ratio for flat cards.
 const prints=new Map();
 async function cardPrint(src){
  await prepared.get(src);
  if(prints.has(src))return prints.get(src);
  const data=inks.get(src),im=cache.get(src);
  if(!data||!im)return src;
  const mask=document.createElement('canvas');mask.width=mask.height=N;
  const pixels=new ImageData(new Uint8ClampedArray(data),N,N);
  const rows=new Uint16Array(N),cols=new Uint16Array(N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const p=4*(y*N+x)+3;
   pixels.data[p]=255*clamp((data[p]-55)/200);
   if(data[p]>155){rows[y]++;cols[x]++}
  }
  mask.getContext('2d').putImageData(pixels,0,0);
  // Ignore isolated pencil marks in the paper margins.
  function bounds(counts){
   let lo=0,hi=N-1;
   while(lo<hi&&counts[lo]<5)lo++;
   while(hi>lo&&counts[hi]<5)hi--;
   return [Math.max(0,lo-2),Math.min(N,hi+3)]
  }
  const [x,r]=bounds(cols),[y,b]=bounds(rows);
  const w=(r-x)*im.naturalWidth,h=(b-y)*im.naturalHeight;
  const scale=Math.min(300/w,188/h);
  const out=document.createElement('canvas');out.width=306;out.height=194;
  const ctx=out.getContext('2d');ctx.imageSmoothingQuality='high';
  ctx.drawImage(mask,x,y,r-x,b-y,(306-w*scale)/2,191-h*scale,w*scale,h*scale);
  const url=out.toDataURL();
  prints.set(src,url);return url
 }
 function pose(slot){
  if(maps[slot])return maps[slot];
  const a=[-.49,-.51,.5][slot],b=.765;
  const s=Math.sin(a),c=Math.cos(a),u=Math.sin(b),v=Math.cos(b);
  const pixels=[];
  // Orthographic rays against a cube of half-width 1 with a .38 bevel.
  const edge=t=>t-Math.max(-.62,Math.min(.62,t));
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const X=(i+.5-N/2)*3.26/N,Y=(j+.5-N/2)*3.26/N;
   let d=1.75,x,y,z,l,m,n,h;
   for(let step=0;step<22;step++){
    x=X*c+s*(Y*u+d*v);y=-Y*v+d*u;z=-s*X+c*(Y*u+d*v);
    l=edge(x);m=edge(y);n=edge(z);h=Math.sqrt(l*l+m*m+n*n);
    if(h<.3807||d<-.8)break;
    d-=h-.32
   }
   if(h>=.3807)continue;
   l/=h;m/=h;n/=h;
   let side,S,T;
   if(Math.abs(m)>=Math.max(Math.abs(l),Math.abs(n))){
    side=m>0?0:5;S=x;T=m>0?z:-z
   }else if(Math.abs(n)>Math.abs(l)){
    side=n>0?1:3;S=n>0?x:-x;T=-y
   }else{
    side=l>0?2:4;S=l>0?-z:z;T=-y
   }
   const light=.726+.213*m+.088*(n*c+l*s)-.057*(l*c-n*s)+.091*y;
   const gloss=62*Math.pow(Math.max(0,.902*m+.36*(n*c+l*s)-.235*(l*c-n*s)),24);
   const k=Math.max(Math.abs(S),Math.abs(T))<.745?
    4*(Math.floor((T/1.49+.5)*N)*N+Math.floor((S/1.49+.5)*N)):-1;
   pixels.push((j*N+i)*4,side,k,light,gloss)
  }
  return maps[slot]=new Float32Array(pixels)
 }
 function paint(canvas){
  const sources=JSON.parse(canvas.dataset.sources);
  const textures=sources.map(src=>inks.get(src));
  if(!textures.every(Boolean)){
   Promise.all(sources.map(src=>prepared.get(src))).then(()=>{
    if(canvas.isConnected&&sources.every(src=>inks.has(src)))paint(canvas)
   });
   return
  }
  const map=pose(+canvas.dataset.slot),g=canvas.getContext('2d'),img=g.createImageData(N,N),out=img.data;
  const ivory=[250,238,211];
  for(let j=0;j<map.length;j+=5){
   const p=map[j],ink=textures[map[j+1]],k=map[j+2],alpha=k<0?0:ink[k+3]/255;
   for(let ch=0;ch<3;ch++){
    const color=alpha?ivory[ch]*(1-alpha)+ink[k+ch]*alpha:ivory[ch];
    out[p+ch]=color*map[j+3]+map[j+4]
   }
   out[p+3]=255
  }
  g.putImageData(img,0,0);
  canvas.dataset.ready='true'
 }
 function cube(faces,labels,v,i,standard){
  const ring=[1,2,3,4].map((_,j)=>1+(j+i)%4);
  // +Y, +Z, +X, -Z, -X, -Y. Rotate a right-handed die about its vertical axis.
  const neighbours=[[1,2],[2,0],[0,1],[1,0],[0,2],[2,1]];
  const [front,right]=neighbours[v],belt=[front,right,5-front,5-right];
  const sides=standard?[v,...ring.map(n=>belt[n-1]),5-v]:[0,...ring,5].map(offset=>(v+offset)%6);
  const urls=escape(JSON.stringify(sides.map(k=>faces[k])));
  return `<canvas class="dsCube" role="img" aria-label="${escape(labels[v])}" data-slot="${i}" data-sources="${urls}" width="${N}" height="${N}"></canvas>`
 }
 function preload(faces){
  for(const src of [lid,tray,...faces]){
   if(cache.has(src))continue;
   const im=new Image();cache.set(src,im);im.src=src;
   const ready=im.decode?im.decode():new Promise((ok,no)=>{im.onload=ok;im.onerror=no});
   prepared.set(src,ready.then(()=>{if(faces.includes(src))inks.set(src,texture(im))}).catch(()=>cache.delete(src)))
  }
 }
 if(location.hash==='#table')for(let i=0;i<3;i++)setTimeout(()=>pose(i),120+i*90);
 // Values index the supplied textures. Never put covered results in the DOM.
 function render({faces,labels,standard=false,values,phase,matched=[],dimMiss=false,words='',repeat=false}){
  preload(faces);
  const open=phase==='open',shake=phase==='shake';
  const dice=open?values.map((v,i)=>`<div class="dsDie ${i===1?'rear':''} ${matched.includes(i)?'hit':dimMiss?'miss':''}" style="--i:${i}">
   ${cube(faces,labels,v,i,standard)}</div>`).join(''):'';
  return `<div class="ds227" data-phase="${phase}">
   <img class="dsTray" src="${tray}" alt="">
   ${repeat&&open?'<i class="dsWave"></i>':''}${dice}
   <img class="dsLid" src="${lid}" alt="骰盅">
   ${open?`<b class="giftWords225 dsWords" data-words="${escape(words)}">${escape(words)}</b>`:
    `<span class="dsHint" role="status">${shake?'摇盅中':phase==='ready'?'已摇好 · 待开盅':'等待摇盅'}</span>`}
  </div>`
 }
 function mount(el,animate,win,remaining=1110){
  const phase=el.dataset.phase;
  el.querySelectorAll('.dsCube').forEach(paint);
  if((!animate&&phase!=='shake')||window.replayingTable){el.classList.add('dsStill');return}
  if(phase==='shake'){
   if(animate)DiceAudio.play('shake');
   else el.querySelector('.dsLid').style.animationDelay=(remaining-1110)+'ms,'+(remaining-200)+'ms';
   setTimeout(()=>{
    if(!el.isConnected)return;
    el.dataset.phase='ready';el.querySelector('.dsHint').textContent='已摇好 · 待开盅';
    const button=el.parentElement.querySelector('[data-v="open"]');
    if(button)button.disabled=false
   },remaining)
  }
  if(phase==='open'){DiceAudio.play('lift');if(win)DiceAudio.play('win')}
 }
 window.DiceStage={render,mount,preload,cardPrint}
})();
