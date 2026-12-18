/** The four approved Asta animations. Browser Canvas implementation. */
export function mountAstaAnimation(canvas, {type = 'loading', reducedMotion} = {}) {
 if (!['welcome','paw','success','loading'].includes(type)) throw new Error('Unknown Asta animation: '+type);
 const ctx=canvas.getContext('2d');
 if (!ctx) throw new Error('Canvas 2D unavailable');
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 let paused=false, destroyed=false, time=0, last=performance.now(), winStart=0, logoStart=0, raf=0;
 const dogImage=new Image();
 const reduce=()=>reducedMotion === undefined ? media.matches : reducedMotion;
function ellipse(c,x,y,rx,ry,color,rotation=0){c.beginPath();c.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);c.fillStyle=color;c.fill();}
function stroke(c,points,color,width){c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
function start(c){const cv=c.canvas;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);const s=Math.min(cv.width/330,cv.height/205);c.translate(cv.width/2,cv.height/2);c.scale(s,s);c.translate(-165,-102.5);}
function paw(c,t){
const cycle=t%2.6;ellipse(c,165,168,32+Math.sin(t*2)*3,5,'#d6e0fa');
c.save();c.translate(165,112+Math.sin(t*2.4)*3);c.rotate(Math.sin(t*2.4)*.055);
c.fillStyle='#3158e8';c.beginPath();c.moveTo(-27,14);c.bezierCurveTo(-41,38,-16,45,0,35);c.bezierCurveTo(16,45,41,38,27,14);c.bezierCurveTo(15,-10,-15,-10,-27,14);c.fill();
const toes=[[-39,-12,11,16,-.5],[-15,-34,12,17,-.16],[15,-34,12,17,.16],[39,-12,11,16,.5]];
toes.forEach((p,i)=>{const phase=cycle-i*.14;const lift=phase>=0&&phase<.7?Math.sin(phase/.7*Math.PI)*12:0;ellipse(c,p[0],p[1]-lift,p[2],p[3],'#3158e8',p[4]);});c.restore();
}
function win(c,t){const a=Math.max(0,t-winStart),p=Math.min(a/0.65,1);const s=p===1?1:1+2.70158*Math.pow(p-1,3)+1.70158*Math.pow(p-1,2);
ellipse(c,165,171,45,6,'#e7dfd2');
c.save();c.translate(165,104);c.scale(Math.max(.01,s),Math.max(.01,s));
c.fillStyle='#2547c1';c.beginPath();c.moveTo(-29,19);c.lineTo(-37,65);c.lineTo(-18,55);c.lineTo(-5,67);c.lineTo(4,28);c.fill();c.beginPath();c.moveTo(29,19);c.lineTo(37,65);c.lineTo(18,55);c.lineTo(5,67);c.lineTo(-4,28);c.fill();
c.beginPath();for(let i=0;i<40;i++){const ang=i*Math.PI/20,r=i%2?44:49;const x=Math.cos(ang)*r,y=Math.sin(ang)*r;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fillStyle='#3158e8';c.fill();ellipse(c,0,0,35,35,'#5678f3');
const check=Math.min(1,Math.max(0,(a-.35)/.35));c.save();c.beginPath();c.rect(-26,-24,52*check,52);c.clip();stroke(c,[[-17,1],[-5,13],[20,-13]],'#fffdf7',7);c.restore();c.restore();
if(a<2){for(let i=0;i<18;i++){const ang=(i/18)*Math.PI*2,travel=(1-Math.exp(-a*3))*90;const x=165+Math.cos(ang)*travel,y=97+Math.sin(ang)*travel+a*a*18;c.save();c.globalAlpha=Math.max(0,1-a/2);c.translate(x,y);c.rotate(ang+a*3);c.fillStyle=['#3158e8','#d5a54a','#8ba5f5'][i%3];c.fillRect(-3,-5,6,10);c.restore();}}
}
function butterflyPath(c){c.moveTo(185,45);c.lineTo(402,45);c.lineTo(401,195);c.lineTo(363,247);c.lineTo(271,278);c.lineTo(185,275);c.closePath();}
function dog(c,t){if(!dogImage.complete||!dogImage.naturalWidth)return;
const cv=c.canvas;c.setTransform(1,0,0,1,0,0);const scale=Math.min(cv.width/1440,cv.height/1370);c.translate(cv.width/2-665*scale,cv.height/2-620*scale);c.scale(scale,scale);
c.save();c.beginPath();c.rect(0,0,1312,1199);butterflyPath(c);c.clip('evenodd');
const breath=Math.sin(t*2)*.004;c.translate(0,1120);c.scale(1,1+breath);c.translate(0,-1120);c.drawImage(dogImage,0,0,1312,1199);c.restore();
c.save();c.translate(296+Math.sin(t*1.5)*35,161+Math.sin(t*2.5)*20);c.rotate(Math.sin(t*2.3)*.12);c.scale(.78+.22*Math.cos(t*14),1);c.translate(-296,-161);c.beginPath();butterflyPath(c);c.clip();c.drawImage(dogImage,0,0,1312,1199);c.restore();
}
// The lettering is constructed entirely from cubic curves, without a raster mask.
const letterStrokes=[
 {width:63,start:[46,324],curves:[[122,198,218,65,296,40],[357,18,309,126,282,218],[243,321,320,288,359,227]]},
 {width:45,start:[39,216],curves:[[111,198,195,181,279,170]]},
 {width:56,start:[447,147],curves:[[405,129,367,153,388,179],[403,199,446,215,431,248],[417,281,367,298,349,260]]},
 {width:60,start:[555,52],curves:[[539,106,511,183,495,235],[476,301,537,289,580,231]]},
 {width:43,start:[488,139],curves:[[519,133,558,130,593,125]]},
 {width:56,start:[708,151],curves:[[679,116,627,156,607,204],[578,276,625,292,663,257],[690,233,710,177,720,143]]},
 {width:59,start:[752,139],curves:[[737,185,716,224,720,252],[725,293,777,264,812,223]]}
];
let totalLength=0;
const vectorStrokes=letterStrokes.map(stroke=>{
 const points=[stroke.start];let last=stroke.start;
 for(const curve of stroke.curves){const [x1,y1,x2,y2,x3,y3]=curve;for(let i=1;i<=60;i++){const t=i/60,u=1-t;points.push([u*u*u*last[0]+3*u*u*t*x1+3*u*t*t*x2+t*t*t*x3,u*u*u*last[1]+3*u*u*t*y1+3*u*t*t*y2+t*t*t*y3]);}last=[x3,y3];}
 const start=totalLength;const lengths=[0];let length=0;
 for(let i=1;i<points.length;i++){length+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);lengths.push(length);}totalLength+=length;
 return {...stroke,points,lengths,length,start};
});
function logo(c,t){
 c.save();c.translate(27,23);c.scale(276/850,276/850);
 c.strokeStyle='#fff';c.lineJoin='round';c.lineCap='butt';
 for(const stroke of vectorStrokes){c.lineWidth=stroke.width;c.beginPath();c.moveTo(...stroke.points[0]);for(let i=1;i<stroke.points.length;i++)c.lineTo(...stroke.points[i]);c.stroke();}
 c.restore();
 for(let i=0;i<3;i++){
  const phase=((t-logoStart-i*.16)%1.25+1.25)%1.25;
  const lift=phase<.5?Math.sin(phase/.5*Math.PI):0;
  c.save();c.globalAlpha=.42+.58*lift;
  ellipse(c,151+i*14,169-lift*5,3,3,'#fff');c.restore();
 }
}

 const renderers={welcome:dog,paw,success:win,loading:logo};
 function draw(){
  if(destroyed)return;
  start(ctx);
  const savedTime=time, savedPaused=paused;
  if(reduce()){time=0;paused=true;}
  renderers[type](ctx,reduce()?(type==='success'?3:0):time);
  time=savedTime;paused=savedPaused;
 }
 function fit(){
  const r=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,3);
  canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));draw();
 }
 const observer=new ResizeObserver(fit);observer.observe(canvas);
 function tick(now){
  if(destroyed)return;
  if(!paused&&!reduce()&&!document.hidden)time+=Math.min((now-last)/1000,.05);
  last=now;draw();
  const finished=type==='success'&&time-winStart>=2.1;
  if(!paused&&!reduce()&&!finished&&!document.hidden)raf=requestAnimationFrame(tick);else raf=0;
 }
 function schedule(){if(!destroyed&&!raf){last=performance.now();raf=requestAnimationFrame(tick);}}
 function preferences(){draw();schedule();}
 function visibility(){if(!document.hidden)schedule();}
 media.addEventListener('change',preferences);document.addEventListener('visibilitychange',visibility);
 dogImage.onload=()=>{draw();schedule();};
 if(type==='welcome')dogImage.src=new URL('./assets/asta-dog.webp',import.meta.url).href;
 fit();schedule();
 return {
  pause(){paused=true;cancelAnimationFrame(raf);raf=0;},
  play(){paused=false;schedule();},
  replay(){time=0;winStart=0;logoStart=0;paused=false;draw();schedule();},
  destroy(){destroyed=true;cancelAnimationFrame(raf);observer.disconnect();media.removeEventListener('change',preferences);document.removeEventListener('visibilitychange',visibility);dogImage.onload=null;}
 };
}
