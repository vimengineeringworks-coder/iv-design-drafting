(() => {
  const canvas = document.getElementById('windTerrain');
  if (!canvas || typeof study === 'undefined') return;
  const ctx = canvas.getContext('2d');
  const cables = document.getElementById('windCables');
  const orbit = document.getElementById('windOrbit');
  const plan = document.getElementById('windPlan');
  const turbines = [[15,7],[13,8],[11,10],[9,12],[8,15],[8,17]];
  const spine = [[16,6],[15,7],[13,8],[11,10],[9,12],[8,15],[8,17]];
  let az = -0.65, tilt = .60, isPlan = false, drag = null;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  function elevation(x,y) {
    x=clamp(x,0,23.999); y=clamp(y,0,23.999);
    const i=Math.floor(x), j=Math.floor(y), u=x-i, v=y-j, z=study.z;
    return (z[j][i]*(1-u)+z[j][i+1]*u)*(1-v)+(z[j+1][i]*(1-u)+z[j+1][i+1]*u)*v;
  }
  function draw() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if (!w || !h) return;
    const dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=w*dpr; canvas.height=h*dpr; ctx.scale(dpr,dpr);
    const grad=ctx.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#e7f2f3'); grad.addColorStop(1,'#c8ded7');
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    const s=Math.sin(az),c=Math.cos(az),t=Math.sin(tilt),u=Math.cos(tilt);
    const scale=Math.min(w/1080,h/800);
    const world=(x,y,z)=>[(x-12)*29,(y-12)*31,(z-350)*2.1];
    function project(x,y,z) {
      const [a,b,k]=world(x,y,z);
      return [w/2+scale*(a*c-b*s),h*.51+scale*((a*s+b*c)*t-k*u)];
    }
    function depth(x,y) {const [a,b]=world(x,y,350);return a*s+b*c}
    function path(points,fill,stroke,width=1) {
      ctx.beginPath();
      points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));
      if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
    }
    function color(z) {
      const q=clamp((z-327)/66,0,1);
      const stops=[[34,126,142],[70,164,140],[151,190,123],[225,190,126],[245,223,176]];
      const p=q*(stops.length-1),i=Math.min(stops.length-2,Math.floor(p)),f=p-i;
      return 'rgb('+stops[i].map((v,k)=>Math.round(v+(stops[i+1][k]-v)*f)).join(',')+')';
    }
    const cells=[];
    for(let y=0;y<24;y++) for(let x=0;x<24;x++) cells.push([x,y]);
    cells.sort((a,b)=>depth(...a)-depth(...b));
    for(const [x,y] of cells) {
      for(const tri of [[[x,y],[x+1,y],[x+1,y+1]],[[x,y],[x+1,y+1],[x,y+1]]]) {
        const pts=tri.map(([i,j])=>project(i,j,study.z[j][i]));
        const z=tri.reduce((sum,[i,j])=>sum+study.z[j][i],0)/3;
        path(pts,color(z),color(z),.7);
      }
    }
    if(cables.checked) {
      const route=[];
      for(let i=1;i<spine.length;i++) {
        const [a,b]=[spine[i-1],spine[i]];
        for(let k=0;k<=12;k++) {
          const x=a[0]+(b[0]-a[0])*k/12,y=a[1]+(b[1]-a[1])*k/12;
          route.push(project(x,y,elevation(x,y)+1.1));
        }
      }
      path(route,null,'#614013',5);path(route,null,'#ffd34d',2.5);
    }
    const markers=[...turbines.map(([x,y],i)=>({x,y,label:'WTG '+String(i+1).padStart(2,'0')})),
      {x:16,y:6,label:'Substation',station:true}].sort((a,b)=>depth(a.x,a.y)-depth(b.x,b.y));
    for(const {x,y,label,station} of markers) {
      const z=elevation(x,y)+1, p=project(x,y,z);
      if(isPlan) {
        ctx.beginPath();ctx.arc(...p,station?6:5,0,Math.PI*2);
        ctx.fillStyle=station?'#283c55':'#fff';ctx.fill();
        ctx.strokeStyle='#183d42';ctx.lineWidth=1.5;ctx.stroke();
      } else if(station) {
        const q=project(x,y,z+8);
        path([[p[0]-9,p[1]],[p[0]+9,p[1]-3],[q[0]+9,q[1]-3],[q[0]-9,q[1]]],'#456174','#243c50');
        path([[q[0]-9,q[1]],[q[0]+9,q[1]-3],[q[0]+15,q[1]+1],[q[0]-3,q[1]+5]],'#90a9b5','#243c50');
      } else {
        const q=project(x,y,z+27);
        path([[p[0]-2,p[1]],[p[0]+2,p[1]],[q[0]+1,q[1]],[q[0]-1,q[1]]],'#f6faf7','#456069',1);
        for(let k=0;k<3;k++){
          const a=k*Math.PI*2/3+.25, r=clamp(scale*22,8,22);
          const tip=[q[0]+Math.sin(a)*r,q[1]+Math.cos(a)*r];
          path([[q[0]-1,q[1]],[q[0]+Math.sin(a+.45)*r*.3,q[1]+Math.cos(a+.45)*r*.3],tip], '#f7faf8','#526d71',.8);
        }
      }
      ctx.font='600 11px system-ui';ctx.textAlign='left';ctx.fillStyle='#17383d';
      ctx.fillText(label,p[0]+7,p[1]+13);
    }
  }
  function mode(value) {
    isPlan=value;tilt=value?Math.PI/2:.60;
    orbit.setAttribute('aria-pressed',String(!value));plan.setAttribute('aria-pressed',String(value));draw();
  }
  orbit.onclick=()=>mode(false);plan.onclick=()=>mode(true);
  cables.onchange=draw;
  document.getElementById('windReset').onclick=()=>{az=-.65;mode(false)};
  document.getElementById('windExport').onclick=()=>{
    canvas.toBlob(blob=>{
      if(!blob)return;
      const url=URL.createObjectURL(blob), link=document.createElement('a');
      link.href=url;link.download='wind-terrain-cable-routing.png';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    },'image/png');
  };
  canvas.addEventListener('pointerdown',e=>{
    if(isPlan)return;drag={x:e.clientX,y:e.clientY,az,tilt};canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag)return;
    az=drag.az+(e.clientX-drag.x)*.009;
    tilt=clamp(drag.tilt+(e.clientY-drag.y)*.005,.25,1.35);draw();
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(type,()=>drag=null);
  new ResizeObserver(draw).observe(canvas);
  draw();
})();
