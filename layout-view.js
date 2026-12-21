(() => {
  const get = id => document.getElementById(id);
  const canvas = get('layoutCanvas');
  const az = get('layoutAz'), tilt = get('layoutTilt'), zoom = get('layoutZoom');
  let frame;
  function draw() {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if (!w || !h) return;
    const dpr=Math.min(2,window.devicePixelRatio || 1);
    canvas.width=w*dpr; canvas.height=h*dpr;
    const ctx=canvas.getContext('2d');
    ctx.scale(dpr,dpr);
    const angle=Number(az.value)*Math.PI/180, pitch=Number(tilt.value)*Math.PI/180;
    const c=Math.cos(angle), s=Math.sin(angle), t=Math.sin(pitch), u=Math.cos(pitch);
    const raw=([x,y,z=0])=>[x*c-y*s,(x*s+y*c)*t-z*u];
    const corners=pvLayoutSample.site.map(raw);
    const xs=corners.map(p=>p[0]), ys=corners.map(p=>p[1]);
    const minX=Math.min(...xs), maxX=Math.max(...xs), minY=Math.min(...ys), maxY=Math.max(...ys);
    const scale=Math.min(w*.86/(maxX-minX),h*.78/(maxY-minY))*Number(zoom.value)/100;
    const project=p=>{const [x,y]=raw(p);return [w/2+(x-(minX+maxX)/2)*scale,h/2+(y-(minY+maxY)/2)*scale]};
    function path(points,fill,stroke,width=1) {
      ctx.beginPath();
      points.map(project).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
    }
    path(pvLayoutSample.site,'#a9cbb0','#386b57',1.5);
    for(let x=0;x<=300;x+=20) {
      const top=x<=240?190:190-(x-240)*55/60;
      path([[x,0],[x,top]],null,'#82ac8d',.65);
    }
    for(let y=0;y<=190;y+=20) {
      const right=y<=135?300:300-(y-135)*60/55;
      path([[0,y],[right,y]],null,'#82ac8d',.65);
    }
    const height=Math.tan(pvLayoutSample.tilt*Math.PI/180);
    const tables=pvLayoutSample.tables.map(table=>{
      const bottom=Math.min(...table.map(p=>p[1]));
      const points=table.map(([x,y])=>[x,y,1+(y-bottom)*height]);
      const depth=table.reduce((n,[x,y])=>n+x*s+y*c,0)/table.length;
      return {points,depth};
    }).sort((a,b)=>a.depth-b.depth);
    for(const {points} of tables) {
      const base=points.map(([x,y])=>[x,y,0]);
      path([base[0],base[1],points[1],points[0]],'#68818a','#48636b',.4);
      path(points,'#19466b','#76acc1',.55);
      const [a,b,d,e]=points;
      const mix=(p,q,f)=>p.map((v,i)=>v+(q[i]-v)*f);
      for(let n=1;n<14;n++)path([mix(a,e,n/14),mix(b,d,n/14)],null,'#71a2bd',.4);
      path([mix(a,b,.5),mix(e,d,.5)],null,'#71a2bd',.4);
    }
  }
  function update(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
  get('layout3d').addEventListener('input',update);
  get('layoutReset').onclick=()=>{az.value=-32;tilt.value=42;zoom.value=100;update()};
  let start;
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,+az.value,+tilt.value]};
  canvas.onpointermove=e=>{
    if(!start||!canvas.hasPointerCapture(e.pointerId))return;
    az.value=((start[2]+(e.clientX-start[0])*.6+900)%360)-180;
    tilt.value=Math.max(15,Math.min(85,start[3]+(e.clientY-start[1])*.3));
    update();
  };
  canvas.onlostpointercapture=()=>start=null;
  new ResizeObserver(update).observe(canvas);
  window.addEventListener('layout-view-show',update);
})();
