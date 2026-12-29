// Mask and effect coordinates are in the uncropped 1536 × 1024 artwork.
async function animateIsland(img) {
  await img.decode();
  const host = img.parentElement;
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('2d');
  if (!g || !window.IntersectionObserver) return;
  canvas.width = 1536;
  canvas.height = 1024;
  canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  host.append(canvas);
  const still = document.createElement('canvas');
  still.width=1536; still.height=1024;
  const b=still.getContext('2d');
  b.drawImage(img,0,0,1536,1024);
  const parts=[];
  function detach(points,x,y,w,h) {
    const path=new Path2D('M'+points+'Z');
    const piece=document.createElement('canvas');
    piece.width=w; piece.height=h;
    const c=piece.getContext('2d');
    c.translate(-x,-y); c.clip(path); c.drawImage(still,0,0);
    b.save(); b.clip(path); b.clearRect(x,y,w,h); b.restore();
    parts.push({piece,x,y,w,h});
  }
  detach('251 777 L290 747 330 773 327 817 290 842 251 817',248,744,86,102);
  detach('1073 787 L1115 764 1155 791 1153 848 1111 873 1071 843',1068,760,92,118);
  detach('1259 278 L1316 289 1319 389 1287 361 1258 387',1256,277,66,114);
  detach('1013 160 L1012 149 1000 137 999 116 1004 106 1002 92 1012 80 1026 71 1043 71 1053 76 1052 58 1064 39 1084 30 1101 30 1115 34 1126 21 1144 17 1164 22 1178 34 1184 52 1182 70 1172 86 1158 91 1146 90 1138 103 1122 108 1105 108 1092 122 1074 127 1062 124 1052 138 1036 146 1032 160',960,0,250,205);
  const sin=Math.sin;
  function rows(part,shift) {
    const {piece,x,y,w,h}=part;
    for(let i=0;i<h;i++) g.drawImage(piece,0,i,w,1,x+shift(i/h),y+i,w,1);
  }
  function glow(x,y,r,a,rgb='255,201,97') {
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,'rgba('+rgb+','+a+')');
    grad.addColorStop(1,'rgba('+rgb+',0)');
    g.fillStyle=grad; g.fillRect(x-r,y-r,2*r,2*r);
  }
  function draw(t) {
    g.clearRect(0,0,1536,1024);
    g.drawImage(still,0,0);
    parts.slice(0,2).forEach(({piece,x,y},i)=>{
      const p=t*(i?1.09:0.87)+i*2.6;
      g.drawImage(piece,x+1.4*sin(p*.7),y+7*sin(p));
    });
    rows(parts[2],u=>u*(4*sin(2.4*t-u*5)+1.2*sin(4*t-u*6)));
    rows(parts[3],u=>Math.max(0,1-u*205/158)*9*sin(1.05*t+u*5));
    g.save();
    g.globalCompositeOperation='screen';
    for(let i=0;i<5;i++){
      const u=(t/6+i/5)%1;
      g.save();
      g.globalAlpha=.13*sin(Math.PI*u);
      const size=19+62*u;
      g.drawImage(parts[3].piece,155,25,72,72,1022+135*u+8*sin(t+u*5)*u-size/2,150-100*u-size/2,size,size);
      g.restore();
    }
    [[841,368],[913,313],[950,399],[1025,395],[1070,377]].forEach(([x,y],i)=>{
      glow(x,y,38,.16+.035*sin(2.1*t+i*.35)+.017*sin(4.7*t+i));
    });
    g.lineCap='round';
    g.strokeStyle='#e7f2dc';
    g.save();
    g.clip(new Path2D('M458 678 Q470 662 498 655 L545 634 592 642 590 690 Q562 702 558 730 L558 870 451 870Z'));
    for(let i=0;i<27;i++){
      const u=(t*(.55+.04*(i%5))+i*.618)%1;
      const x=456+(i*37)%96+34*(1-u)**6;
      const y=658+205*u*u;
      g.globalAlpha=.3*sin(Math.PI*u);
      g.lineWidth=1+i%3; g.beginPath(); g.moveTo(x,y);
      g.lineTo(x-1,y+9+37*u); g.stroke();
    }
    g.restore();
    g.save();
    g.clip(new Path2D('M548 600 L625 565 700 535 714 550 692 580 735 622 700 642 625 645 590 655 560 668 500 668 540 645 548 625Z'));
    for(let i=0;i<13;i++){
      const u=(t*.21+i*.618)%1, v=1-u, lane=(i*7)%36-18;
      const x=v*v*712+2*v*u*610+u*u*505+lane*.5;
      const y=v*v*552+2*v*u*590+u*u*668+lane;
      g.globalAlpha=.32*sin(Math.PI*u);
      g.lineWidth=2; g.beginPath(); g.moveTo(x,y);
      g.quadraticCurveTo(x+9,y-7,x+19,y-9); g.stroke();
    }
    g.restore();
    for(let i=0;i<16;i++){
      const u=(t*.83+i*.618)%1;
      glow(455+i*6.5+6*sin(i+u),868-30*u+6*sin(i),4+u*8,.3*sin(Math.PI*u),'231,242,220');
    }
    g.restore();
  }
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false, frame=0, last=-100, time=0;
  function tick(now){
    if(now-last>=1000/30-1){
      time+=Math.min(now-last,60)/1000; last=now; draw(time);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    const run=visible && !media.matches && !document.hidden;
    canvas.hidden=!run;
    img.style.opacity=run?'0':'';
    if(run){draw(time);frame=requestAnimationFrame(tick);}
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(host);
  media.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
}
document.querySelectorAll('[data-island] > img').forEach(img=>animateIsland(img).catch(console.warn));