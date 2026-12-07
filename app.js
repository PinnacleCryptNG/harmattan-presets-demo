const PRESETS=[
 {id:'harmattan',name:'Harmattan',desc:'Dusty gold haze, soft shadows. The December look.',p:{ev:.08,temp:.55,tint:-.08,con:-.1,sat:-.15,fade:.08,sh:[.03,.012,-.02],hi:[.05,.03,-.035],vig:.25,grain:.025}},
 {id:'lagoon',name:'Lagoon',desc:'Cool teal water, warm skin. For evenings by the water.',p:{ev:0,temp:-.25,tint:-.1,con:.08,sat:.02,fade:.05,sh:[-.035,.02,.045],hi:[.04,.02,-.01],vig:.2,grain:.015}},
 {id:'owambe',name:'Owambe',desc:'Rich colour that keeps aso-ebi loud and skin glowing.',p:{ev:.05,temp:.18,tint:0,con:.16,sat:.28,fade:0,sh:[.01,0,.01],hi:[.03,.012,-.012],vig:.18,grain:0}},
 {id:'yaba',name:'Film 2003',desc:'Faded, green-lifted shadows, light grain. Like a 2003 disposable.',p:{ev:.02,temp:.1,tint:-.04,con:.06,sat:-.12,fade:.13,sh:[0,.03,.02],hi:[.045,.022,-.01],vig:.28,grain:.06}},
 {id:'eko',name:'Eko Night',desc:'Deep blue shadows, amber lights. For city photos after dark.',p:{ev:-.08,temp:-.35,tint:.12,con:.2,sat:.04,fade:.04,sh:[-.02,0,.065],hi:[.07,.025,-.03],vig:.35,grain:.02}},
 {id:'sunday',name:'Sunday Mono',desc:'Black and white with warm paper tones. For portraits.',p:{ev:.03,temp:0,tint:0,con:.24,sat:-1,fade:.06,sh:[0,0,0],hi:[.03,.018,0],vig:.22,grain:.04}}
];
const PHOTOS=['portrait','reddress','ankara','street','lagoon','forest'];
const $=s=>document.querySelector(s);
const after=$('#after'),orig=$('#orig'),viewer=$('#viewer');
let cur=PRESETS[0],src=null;
function grade(data,w,h,p){
 const d=data.data,ev=Math.pow(2,p.ev),cx=w/2,cy=h/2,md=cx*cx+cy*cy,f=p.fade;
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
  let r=d[i]/255*ev,g=d[i+1]/255*ev,b=d[i+2]/255*ev;
  r+=p.temp*.07;b-=p.temp*.07;g-=p.tint*.04;
  r=(r-.5)*(1+p.con)+.5;g=(g-.5)*(1+p.con)+.5;b=(b-.5)*(1+p.con)+.5;
  const l=.2126*r+.7152*g+.0722*b,s=1+p.sat;
  r=l+(r-l)*s;g=l+(g-l)*s;b=l+(b-l)*s;
  const lw=Math.min(1,Math.max(0,l)),sw=1-lw;
  r+=sw*p.sh[0]+lw*p.hi[0];g+=sw*p.sh[1]+lw*p.hi[1];b+=sw*p.sh[2]+lw*p.hi[2];
  r=f+r*(1-f);g=f+g*(1-f);b=f+b*(1-f);
  const dx=x-cx,dy=y-cy,v=1-p.vig*(dx*dx+dy*dy)/md;
  const n=p.grain?(Math.random()-.5)*p.grain:0;
  d[i]=(r*v+n)*255;d[i+1]=(g*v+n)*255;d[i+2]=(b*v+n)*255;
 }
 return data;
}
function draw(cv,img,maxW,p){
 const sc=Math.min(1,maxW/img.naturalWidth),w=Math.round(img.naturalWidth*sc),h=Math.round(img.naturalHeight*sc);
 cv.width=w;cv.height=h;const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(img,0,0,w,h);
 if(p)c.putImageData(grade(c.getImageData(0,0,w,h),w,h,p),0,0);
}
function render(){
 if(!src)return;$('#busy').classList.add('on');
 requestAnimationFrame(()=>setTimeout(()=>{const W=Math.min(1400,viewer.clientWidth*Math.min(2,devicePixelRatio||1));
  draw(orig,src,W);draw(after,src,W,cur.p);$('#tagName').textContent=cur.name;$('#busy').classList.remove('on')},20));
}
function thumbs(){
 document.querySelectorAll('canvas[data-thumb]').forEach(cv=>draw(cv,src,240,PRESETS.find(x=>x.id===cv.dataset.thumb).p));
}
function load(url){const im=new Image();im.onload=()=>{src=im;render();thumbs()};im.src=url}
$('#presets').innerHTML=PRESETS.map((x,i)=>`<button class="preset" role="radio" aria-checked="${i===0}" data-id="${x.id}" type="button"><canvas data-thumb="${x.id}"></canvas><span>${x.name}</span></button>`).join('');
$('#list').innerHTML=PRESETS.map(x=>`<li data-id="${x.id}"><h3>${x.name}</h3><p>${x.desc}</p><canvas data-thumb="${x.id}"></canvas></li>`).join('');
$('#photos').innerHTML=PHOTOS.map((n,i)=>`<button type="button" aria-pressed="${i===0}" data-src="/img/${n}.webp" aria-label="Sample photo ${i+1}"><img src="/img/${n}.webp" alt="" loading="lazy"></button>`).join('');
function pick(id){cur=PRESETS.find(x=>x.id===id);document.querySelectorAll('.preset').forEach(b=>b.setAttribute('aria-checked',b.dataset.id===id));render()}
$('#presets').addEventListener('click',e=>{const b=e.target.closest('.preset');if(b)pick(b.dataset.id)});
$('#list').addEventListener('click',e=>{const li=e.target.closest('li');if(li){pick(li.dataset.id);$('#try').scrollIntoView({behavior:'smooth'})}});
$('#photos').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;document.querySelectorAll('#photos button').forEach(x=>x.setAttribute('aria-pressed',x===b));load(b.dataset.src)});
function useFile(f){if(!f||!f.type.startsWith('image/'))return;document.querySelectorAll('#photos button').forEach(x=>x.setAttribute('aria-pressed','false'));load(URL.createObjectURL(f))}
$('#file').addEventListener('change',e=>useFile(e.target.files[0]));
const up=$('.upload');
['dragover','dragenter'].forEach(t=>viewer.addEventListener(t,e=>{e.preventDefault();up.classList.add('drag')}));
viewer.addEventListener('dragleave',()=>up.classList.remove('drag'));
viewer.addEventListener('drop',e=>{e.preventDefault();up.classList.remove('drag');useFile(e.dataTransfer.files[0])});
const range=$('#range');
function setX(v){viewer.style.setProperty('--x',v+'%')}
range.addEventListener('input',()=>setX(range.value));
viewer.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=viewer.getBoundingClientRect();const v=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100));range.value=v;setX(v)});
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(render,250)});
$('#buyBtn').addEventListener('click',()=>$('#dlg').showModal());
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){let t0;const sweep=ts=>{t0??=ts;const k=(ts-t0)/1800;if(k>1){setX(50);range.value=50;return}setX(50+Math.sin(k*Math.PI*2)*28);requestAnimationFrame(sweep)};setTimeout(()=>requestAnimationFrame(sweep),900)}
load('/img/portrait.webp');
