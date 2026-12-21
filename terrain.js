// Orthographic projection of the elevation raster in local metres.
(() => {
  const get = id => document.getElementById(id);
  const land = get('land'), mini = get('homeLand');
  const palette = [[17,102,131],[49,169,152],[162,203,131],[230,194,128],[255,244,221]];
  const cells = [];
  for(let y=0;y<24;y++) for(let x=0;x<24;x++){
    const q = [[x,y],[x+1,y],[x+1,y+1],[x,y+1]].map(([i,j])=>[(i-12)*29,(j-12)*31,study.z[j][i],study.mask[j][i]]);
    cells.push(q);
  }
  function draw(canvas){
    const small=canvas===mini, w=canvas.clientWidth, h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(2,devicePixelRatio);
    canvas.width=w*ratio;canvas.height=h*ratio;
    const ctx=canvas.getContext('2d');
    ctx.scale(ratio,ratio);
    const az=(small?-32:+get('az').value)*Math.PI/180;
    const tilt=(small?35:+get('tilt').value)*Math.PI/180;
    const s=Math.sin(az), c=Math.cos(az), t=Math.sin(tilt), u=Math.cos(tilt);
    const k=small?2:+get('relief').value;
    const scale=Math.min(w/1080,h/(1050*t+165*u))*(small?1:get('mag').value/100);
    const depth=([x,y])=>s*x+c*y;
    function project([x,y,z]){
      return [w/2+scale*(x*c-y*s),h/2+scale*((x*s+y*c)*t-(z-352)*u*k)];
    }
    function path(points,color,width,fill){
      ctx.beginPath();
      points.forEach((p,i)=>i?ctx.lineTo(...project(p)):ctx.moveTo(...project(p)));
      if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    function contour(tri,idx,level,color,width){
      const ends=[];
      tri.forEach((a,i)=>{
        const b=tri[(i+1)%3];
        if((a[idx]<level)===(b[idx]<level))return;
        const f=(level-a[idx])/(b[idx]-a[idx]);
        ends.push(a.map((v,j)=>v+f*(b[j]-v)));
      });
      if(ends.length===2)path(ends,color,width);
    }
    const sorted=cells.slice().sort((a,b)=>depth(a[0])-depth(b[0]));
    for(const q of sorted){
      for(const i of [0,1,2,3]){
        const a=q[i],b=q[(i+1)%4];
        if((i===0&&a[1]===-372&&c<0)||(i===2&&a[1]===372&&c>0)||
           (i===1&&a[0]===348&&s>0)||(i===3&&a[0]===-348&&s<0)){
          const color=i%2?'#204757':'#326071';
          path([a,b,[b[0],b[1],314],[a[0],a[1],314]],color,1,color);
        }
      }
      for(const tri of [[q[0],q[1],q[2]],[q[2],q[3],q[0]]]){
        const [a,b,d]=tri;
        const z=(a[2]+b[2]+d[2])/3;
        const v=(z-327)*4/66, j=Math.min(3,Math.floor(v));
        const light=Math.max(.62,Math.min(1.15,.96+(d[2]-a[2])*.026*(a[0]<b[0]?1:-1)));
        const rgb=palette[j].map((n,i)=>Math.round(Math.min(255,light*(n+(palette[j+1][i]-n)*(v-j)))));
        const color='rgb('+rgb.join(',')+')';
        path(tri,color,.85,color);
        if(!small&&get('iso').checked)for(let z=330;z<394;z+=10)contour(tri,2,z,'#092e4280',1);
        contour(tri,3,.5,'#493b0f',small?2.5:4);
        contour(tri,3,.5,'#ffda62',small?1.5:2.5);
      }
    }
  }
  let frame;
  function update(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{draw(land);if(mini)draw(mini)})}
  const observer=new ResizeObserver(()=>{update()});
  observer.observe(land);
  if(mini)observer.observe(mini);
  get('terrainBox').addEventListener('input',update);
  get('resetTerrain').onclick=()=>{
    for(const [id,v] of Object.entries({az:-32,tilt:39,mag:100,relief:2}))get(id).value=v;
    get('iso').checked=true;update();
  };
  let start;
  land.onpointerdown=e=>{
    land.setPointerCapture(e.pointerId);
    start=[e.clientX,e.clientY,+get('az').value,+get('tilt').value];
  };
  land.onpointermove=e=>{
    if(!start||!land.hasPointerCapture(e.pointerId))return;
    get('az').value=((start[2]+(e.clientX-start[0])*.55+900)%360)-180;
    get('tilt').value=start[3]+(e.clientY-start[1])*.3;
    update();
  };
  land.onlostpointercapture=()=>start=null;
  function plot(solar){
    const rows=solar?study.solar:study.dispatch;
    const selected=+get(solar?'month':'hour').value;
    const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
    const step=360/rows.length,x=i=>44+(i+.5)*step;
    const blue='#1067a0',amber='#b9520b';
    const label=(x,y,text,color='#34516b',align='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="'+color+'" font-size="13">'+text+'</text>';
    let svg='<svg viewBox="0 0 446 252" role="img" aria-label="'+(solar?'Monthly generation and irradiation':'Charge above zero and discharge below zero')+'">';
    svg+=label(6,16,solar?'■ Energy (MWh)':'■ Charge (MW)',blue,'start')+label(440,16,solar?'━ GHI (kWh/m²)':'■ Discharge (MW)',amber,'end');
    for(let i=0;i<=4;i++){
      const y=44+i*42;
      svg+='<path d="M44 '+y+'h360" stroke="#d4e1e8"/>'+label(36,y+4,solar?800-i*200:4-i*2,blue,'end');
      if(solar)svg+=label(413,y+4,240-i*60,amber,'start');
    }
    svg+='<rect x="'+(44+selected*step)+'" y="35" width="'+step+'" height="183" fill="#1e597e" opacity=".10"/>';
    rows.forEach(([a,b],i)=>{
      const val=solar?a*.21:(a-b)*21,zero=solar?212:128;
      svg+='<rect x="'+(x(i)-step*.34)+'" y="'+(zero-Math.max(val,0))+'" width="'+step*.68+'" height="'+Math.abs(val)+'" rx="2" fill="'+(val>=0?blue:amber)+'"/>';
      if(solar||i%3===0)svg+=label(x(i),235,solar?months[i]:String(i).padStart(2,'0'));
    });
    if(solar){
      const points=rows.map((r,i)=>[x(i),212-r[1]*.7]);
      svg+='<polyline fill="none" stroke="'+amber+'" stroke-width="3" points="'+points.join(' ')+'"/>';
      points.forEach(([a,b])=>svg+='<circle cx="'+a+'" cy="'+b+'" r="3.5" fill="'+amber+'" stroke="white"/>');
    }
    get(solar?'pvGraph':'batGraph').innerHTML=svg+'</svg>';
    const [a,b,z]=rows[selected];
    get(solar?'pvRead':'batRead').textContent=solar?months[selected]+' · '+a+' MWh · '+b+' kWh/m² · PR '+z+'%':
      String(selected).padStart(2,'0')+':00 · '+(a?'Charging '+a+' MW':b?'Discharging '+b+' MW':'Idle')+' · '+z+' MWh stored at hour end';
  }
  for(const solar of [true,false]){
    get(solar?'month':'hour').oninput=()=>plot(solar);
    plot(solar);
  }
})();

