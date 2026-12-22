(() => {
  const el=id=>document.getElementById(id), canvas=el('locationLand');
  if(!canvas)return;
  const ctx=canvas.getContext('2d'), status=el('locationStatus');
  const N=36, zoom=13, world=256*2**zoom, R=6378137;
  let mesh=null, request=0, drag=null, frame=0;
  const cache=new Map();
  function tile(x,y){
    const key=x+'/'+y;
    if(!cache.has(key)){
      const promise=(async()=>{
        const r=await fetch('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+zoom+'/'+x+'/'+y+'.png');
        if(!r.ok)throw Error('Terrain tile unavailable');
        const bitmap=await createImageBitmap(await r.blob());
        const surface=document.createElement('canvas');surface.width=surface.height=256;
        const c=surface.getContext('2d',{willReadFrequently:true});c.drawImage(bitmap,0,0);bitmap.close();
        return c.getImageData(0,0,256,256).data;
      })();
      cache.set(key,promise);promise.catch(()=>cache.delete(key));
      if(cache.size>32)cache.delete(cache.keys().next().value);
    }
    return cache.get(key);
  }
  function mercator(lat,lon){
    const rad=lat*Math.PI/180;
    return [(lon+180)/360*world,(1-Math.asinh(Math.tan(rad))/Math.PI)/2*world];
  }
  async function load(){
    const lat=Number(el('terrainLat').value),lon=Number(el('terrainLon').value);
    if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>85||Math.abs(lon)>180)return;
    const token=++request;status.textContent='Loading elevation tiles…';
    const [cx,cy]=mercator(lat,lon), span=170;
    const points=[];
    for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
      const px=cx+(i/N-.5)*span,py=cy+(j/N-.5)*span;
      const tx=Math.floor(px/256),ty=Math.floor(py/256);
      const wrapped=((tx%2**zoom)+2**zoom)%2**zoom;
      if(ty<0||ty>=2**zoom){status.textContent='Location is outside tile coverage.';return}
      points.push({i,j,x:wrapped,y:ty,px:Math.floor(px-tx*256),py:Math.floor(py-ty*256)});
    }
    try{
      const tiles=new Map();
      await Promise.all(points.map(p=>{
        const key=p.x+'/'+p.y;if(!tiles.has(key))tiles.set(key,tile(p.x,p.y));return tiles.get(key);
      }));
      const data=await Promise.all(points.map(async p=>{
        const pixels=await tiles.get(p.x+'/'+p.y), k=(p.py*256+p.px)*4;
        const z=pixels[k]*256+pixels[k+1]+pixels[k+2]/256-32768;
        if(z< -12000||z>9000)throw Error('Elevation unavailable');
        return z;
      }));
      if(token!==request)return;
      const meters=span*2*Math.PI*R*Math.cos(lat*Math.PI/180)/world;
      mesh={z:data,min:Math.min(...data),max:Math.max(...data),meters,lat,lon};
      status.textContent=lat.toFixed(4)+', '+lon.toFixed(4)+' · '+Math.round(mesh.min)+'–'+Math.round(mesh.max)+' m elevation · approximate '+(meters/1000).toFixed(1)+' km square';
      update();
    }catch{
      if(token!==request)return;
      mesh=null;update();status.textContent='Unable to load elevation data. Check your connection and try another location.';
    }
  }
  const colors=[[62,116,90],[97,151,100],[151,173,111],[190,179,126],[224,211,178]];
  function paint(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const dpr=Math.min(devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);
    if(!mesh)return;
    const az=+el('locationAz').value*Math.PI/180,tilt=+el('locationTilt').value*Math.PI/180;
    const c=Math.cos(az),s=Math.sin(az),t=Math.sin(tilt),u=Math.cos(tilt);
    const relief=+el('locationScale').value, range=mesh.max-mesh.min;
    const center=(mesh.min+mesh.max)/2;
    const point=(i,j,z)=>[(i/N-.5)*mesh.meters,(j/N-.5)*mesh.meters,z];
    const raw=([x,y,z])=>[x*c-y*s,(x*s+y*c)*t-(z-center)*u*relief];
    const bounds=mesh.z.map((z,k)=>raw(point(k%(N+1),Math.floor(k/(N+1)),z)));
    const base=mesh.min-Math.max(15,range*.09);
    for(const i of [0,N])for(const j of [0,N])bounds.push(raw(point(i,j,base)));
    const xs=bounds.map(p=>p[0]),ys=bounds.map(p=>p[1]);
    const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
    const scale=Math.min((w-40)/(xmax-xmin),(h-40)/(ymax-ymin))*(+el('locationZoom').value/100);
    const project=p=>{const [x,y]=raw(p);return [w/2+(x-(xmin+xmax)/2)*scale,h/2+(y-(ymin+ymax)/2)*scale]};
    document.querySelector('.terrain-compass').style.transform='rotate('+Math.atan2(s,c*t)*180/Math.PI+'deg)';
    const depth=([x,y])=>x*s+y*c;
    function polygon(points,color){
      ctx.beginPath();points.forEach((p,i)=>{const v=project(p);i?ctx.lineTo(...v):ctx.moveTo(...v)});
      ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=.7;ctx.stroke();
    }
    const cells=[];
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([x,y])=>point(x,y,mesh.z[y*(N+1)+x]));
      cells.push(q);
    }
    cells.sort((a,b)=>depth(a[0])-depth(b[0]));
    for(const q of cells){
      for(let k=0;k<4;k++){
        const a=q[k],b=q[(k+1)%4],edge=(Math.abs(a[0]+mesh.meters/2)<.01&&Math.abs(b[0]+mesh.meters/2)<.01)||
          (Math.abs(a[0]-mesh.meters/2)<.01&&Math.abs(b[0]-mesh.meters/2)<.01)||
          (Math.abs(a[1]+mesh.meters/2)<.01&&Math.abs(b[1]+mesh.meters/2)<.01)||
          (Math.abs(a[1]-mesh.meters/2)<.01&&Math.abs(b[1]-mesh.meters/2)<.01);
        if(edge&&depth(a)+depth(b)>0)polygon([a,b,[b[0],b[1],base],[a[0],a[1],base]],'#536f62');
      }
      for(const tri of [[q[0],q[1],q[2]],[q[0],q[2],q[3]]]){
        const [a,b,d]=tri, z=(a[2]+b[2]+d[2])/3;
        const v=Math.max(0,Math.min(3.999,(z-mesh.min)/(range||1)*4)), k=Math.floor(v);
        const ax=b[0]-a[0],ay=b[1]-a[1],az1=(b[2]-a[2])*relief;
        const bx=d[0]-a[0],by=d[1]-a[1],bz=(d[2]-a[2])*relief;
        let nx=ay*bz-az1*by,ny=az1*bx-ax*bz,nz=ax*by-ay*bx;
        if(nz<0){nx=-nx;ny=-ny;nz=-nz}
        const length=Math.hypot(nx,ny,nz)||1;
        const light=Math.max(.48,Math.min(1.18,.58+.6*(-.45*nx-.35*ny+.82*nz)/length));
        const rgb=colors[k].map((n,i)=>Math.round(Math.min(255,(n+(colors[k+1][i]-n)*(v-k))*light)));
        polygon(tri,'rgb('+rgb.join(',')+')');
      }
    }
  }
  function update(){cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)}
  new ResizeObserver(update).observe(canvas);
  el('terrainLocationForm').addEventListener('submit',e=>{e.preventDefault();load()});
  el('terrainPreset').onchange=e=>{
    if(!e.target.value)return;const [lat,lon]=e.target.value.split(',');
    el('terrainLat').value=lat;el('terrainLon').value=lon;load();
  };
  for(const id of ['locationAz','locationTilt','locationZoom','locationScale'])el(id).oninput=update;
  el('locationReset').onclick=()=>{
    for(const [id,v] of Object.entries({locationAz:-32,locationTilt:40,locationZoom:100,locationScale:1}))el(id).value=v;
    update();
  };
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,+el('locationAz').value,+el('locationTilt').value]};
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    el('locationAz').value=Math.max(-180,Math.min(180,drag[2]+(e.clientX-drag[0])*.6));
    el('locationTilt').value=Math.max(20,Math.min(80,drag[3]+(e.clientY-drag[1])*.3));update();
  };
  canvas.onlostpointercapture=()=>drag=null;
  load();
})();
