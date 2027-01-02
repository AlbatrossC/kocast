const $=id=>document.getElementById(id);
// logo wire, traced from the inner tip
const logo=[[418,588],[419,610],[400,655],[355,674],[318,652],[295,605],[284,555],[290,522],[312,492],[345,468],[368,455],[383,430],[379,408],[366,401],[352,410],[350,430],[360,450],[375,462],[398,476],[412,500],[422,530],[445,558],[459,595],[455,630],[432,672],[392,702],[350,713],[312,700],[287,665],[265,620],[262,590],[272,562],[298,538],[340,517],[372,502],[382,485],[378,470],[368,458]].reverse();
const trail=[[414,560],[435,535],[480,558],[512,630],[500,725],[420,800],[280,850],[140,945],[130,1065],[260,1150],[500,1220],[590,1350],[510,1480],[385,1580],[354,1670]];
// necklace cord, in photo pixels
const cord=[[590,243],[540,240],[470,262],[380,320],[300,420],[255,510],[240,600],[245,700],[270,820],[320,940],[390,1050],[470,1125],[540,1160],[598,1168],[660,1160],[730,1125],[810,1050],[880,940],[935,820],[960,700],[962,600],[945,510],[900,420],[820,320],[730,262],[660,242],[600,243]].map(([x,y])=>[x*.6,1600+y*.6]);
const P=[...logo,...trail,...cord], S=[];
let len=0;const at=[0];
for(let i=0;i<P.length-1;i++){
 const a=P[i-1]||P[i],b=P[i],c=P[i+1],d=P[i+2]||c;
 for(let j=i?1:0;j<=14;j++){
  const t=j/14,[x,y]=[0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t));
  const q=S[S.length-1];if(q)len+=Math.hypot(x-q.x,y-q.y);
  S.push({x,y,s:len});
 }
 at.push(len);
}
const L0=at[logo.length-1], L1=at[logo.length+trail.length], L2=len;
const clamp=v=>Math.max(0,Math.min(1,v));
const ramp=(p,a,b)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
const op=(id,v)=>$(id).style.opacity=v;
function draw(p){
 const L=p<.6?mix(L0,L1,clamp((p-.08)/.52)):mix(L1,L2,clamp((p-.6)/.2));
 let d='',h=S[0],q=S[0];
 for(const pt of S){
  if(pt.s>L)break;
  let {x,y,s}=pt;const back=L-s;
  if(s>L0&&s<L1-150&&back<380){ // slither
   const w=17*Math.sin(back/34)*(1-back/380)*clamp(back/40)*clamp((s-L0)/120);
   x+=w*.8;y+=w*.5;
  }
  q=h;h={x,y};d+=(d?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);
 }
 $('a').setAttribute('d',d);$('b').setAttribute('d',d);
 const toNeck=ramp(p,.56,.74);
 const cy=mix(Math.max(640,p<.6?h.y:S.find(v=>v.s>=L1).y),2100,toNeck);
 const W=$('stage').clientWidth,H=$('stage').clientHeight,k=Math.min(W/720,H/1050),vw=W/k,vh=H/k;
 $('s').setAttribute('viewBox',`${360-vw/2} ${cy-vh/2} ${vw} ${vh}`);
 const trace=ramp(p,.04,.08), out=ramp(p,.8,.86);
 op('mark',1-trace);op('word',1-ramp(p,.06,.14));
 op('wire',trace*(1-out));
 // seed: logo centre -> snake head -> gemstone
 const ride=ramp(p,.08,.16), drop=ramp(p,.6,.8);
 let x=mix(361,h.x,ride), y=mix(590,h.y,ride), sc=mix(1,.38,ride), r=ride*(Math.atan2(h.y-q.y,h.x-q.x)*180/Math.PI+90);
 r=((r%360)+540)%360-180;
 x=mix(x,359,drop);y=mix(y,1600+1270*.6,drop);sc=mix(sc,.66,drop);
 $('seed').setAttribute('transform',`translate(${x} ${y}) rotate(${r*(1-drop)}) scale(${sc})`);
 op('seed',1-out);
 const cap=ramp(p,.84,.88)*(1-ramp(q,0,.25));
 op('n1',sel?0:out);op('n2',sel?out:0);
 op('hint',1-ramp(p,.01,.05));op('c1',sel?0:cap);op('c2',sel?cap:0);
}
let sel=0,next=null,q=0,qT=0,drag=null;
const img=src=>Object.assign(new Image(),{src});
const prods=[img($('n1').getAttribute('href')),img($('n2').getAttribute('href'))];
const models=[img('images/story-model-0.jpg'),img('images/story-model-1.jpg')];
const worn=[[[262,934],[275,980],[300,1025],[350,1090],[400,1145],[450,1178],[495,1194],[514,1196],[535,1192],[580,1170],[640,1120],[695,1050],[730,995],[746,950],[747,930]],[[256,955],[262,995],[285,1037],[325,1090],[375,1145],[425,1195],[465,1225],[505,1240],[515,1241],[530,1237],[565,1217],[615,1170],[665,1110],[710,1050],[742,990],[754,955],[751,928]]], flat=[[[515,243],[420,270],[340,330],[280,420],[245,520],[238,600],[248,700],[275,820],[330,950],[400,1050],[480,1125],[540,1155],[597,1167],[660,1155],[730,1110],[810,1030],[880,930],[930,820],[955,700],[962,590],[945,480],[910,390],[850,310],[780,265],[705,248]],[[525,243],[430,272],[350,330],[290,420],[252,520],[244,600],[254,700],[282,820],[335,950],[410,1055],[485,1125],[550,1163],[615,1175],[680,1163],[745,1125],[830,1040],[900,940],[950,830],[978,700],[985,590],[970,480],[930,390],[870,310],[800,268],[720,252]]];
const bits=[{P:'images/story-bit-0-p.png',W:'images/story-bit-0-w.png',B:'images/story-bit-0-b.jpg',pbox:[510, 1150, 688, 1394],wbox:[450, 1182, 582, 1377],pa:[597, 1167],wa:[514, 1196]},{P:'images/story-bit-1-p.png',W:'images/story-bit-1-w.png',B:'images/story-bit-1-b.jpg',pbox:[550, 1155, 678, 1368],wbox:[482, 1228, 556, 1362],pa:[615, 1175],wa:[515, 1241]}].map(o=>({...o,P:img(o.P),W:img(o.W),B:img(o.B)}));
const off=document.createElement('canvas');
// n evenly spaced points along a polyline
function even(a,n){const d=[0];for(let i=1;i<a.length;i++)d.push(d[i-1]+Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]));
 return Array.from({length:n},(_,j)=>{const t=d[d.length-1]*j/(n-1);let i=1;while(i<a.length-1&&d[i]<t)i++;const u=(t-d[i-1])/(d[i]-d[i-1]);return[mix(a[i-1][0],a[i][0],u),mix(a[i-1][1],a[i][1],u)]})}
const halves=(a,m)=>[...even(a.slice(0,m+1),40),...even(a.slice(m),40).slice(1)];
const CF=flat.map(c=>halves(c,12)), CW=worn.map((c,k)=>halves(c,k?8:7));
function paint(){
 const c=$('w'),pr=prods[sel],mo=models[sel],it=bits[sel];
 if(q<.001||![pr,mo,it.P,it.W,it.B].every(i=>i.complete&&i.naturalWidth)){c.style.visibility='hidden';return}
 const W=$('stage').clientWidth,H=$('stage').clientHeight,D=Math.min(devicePixelRatio||1,2);
 for(const cv of [c,off])if(cv.width!==Math.round(W*D)||cv.height!==Math.round(H*D)){cv.width=Math.round(W*D);cv.height=Math.round(H*D)}
 c.style.visibility='visible';
 const g=c.getContext('2d'),o=off.getContext('2d');
 g.setTransform(D,0,0,D,0,0);o.setTransform(D,0,0,D,0,0);
 g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle='#e4dfd2';g.fillRect(0,0,W,H);
 // product photo exactly where the page shows it
 const k=Math.min(W/720,H/1050),pw=pr.naturalWidth,ph=pr.naturalHeight,u=Math.min(720/pw,960/ph),ps=u*k;
 const px=(W-720*k)/2+(720-pw*u)/2*k, py=H/2-500*k+(960-ph*u)/2*k;
 // model placement, leaving room for the buttons
 const ms=Math.min(W*1.15/1025,(H-70)/1535),mw=1025*ms,mh=1535*ms,mx=(W-mw)/2,my=(H-70-mh)/2;
 // photo layer with soft edges
 const photo=(im,a)=>{if(a<=0)return;
  o.globalCompositeOperation='source-over';o.clearRect(0,0,W,H);o.drawImage(im,mx,my,mw,mh);
  o.globalCompositeOperation='destination-out';const e=mw*.09;
  for(const [x0,y0,x1,y1] of [[mx,0,mx+e,0],[mx+mw,0,mx+mw-e,0],[0,my,0,my+e],[0,my+mh,0,my+mh-e]]){
   const G=o.createLinearGradient(x0,y0,x1,y1);G.addColorStop(0,'#000');G.addColorStop(1,'#0000');o.fillStyle=G;o.fillRect(0,0,W,H)}
  g.globalAlpha=a;g.drawImage(off,0,0,W,H);g.globalAlpha=1};
 const lift=ramp(q,0,.12);
 g.globalCompositeOperation='multiply';g.globalAlpha=1-lift;g.drawImage(pr,px,py,pw*ps,ph*ps);
 g.globalCompositeOperation='source-over';g.globalAlpha=1;
 photo(it.B,ramp(q,.12,.55));
 const done=ramp(q,.84,1), t=ramp(q,.14,.84);
 // the one necklace: cord and pendant travel from flat lay to neck
 const F=p=>[px+p[0]*ps,py+p[1]*ps], N=p=>[mx+p[0]*ms,my+p[1]*ms];
 const path=CF[sel].map((p,i)=>{const a=F(p),b=N(CW[sel][i]);return[mix(a[0],b[0],t),mix(a[1],b[1],t)]});
 const A=F(it.pa),B=N(it.wa),ax=mix(A[0],B[0],t),ay=mix(A[1],B[1],t);
 g.save();g.globalAlpha=lift;g.lineCap=g.lineJoin='round';
 g.shadowColor=`rgba(45,20,10,${.45*t})`;g.shadowBlur=5*D;g.shadowOffsetY=3*D;
 const soft=path.map((p,i)=>{const a=path[i-2]||p,b=path[i-1]||p,c=path[i+1]||p,d=path[i+2]||p;return[0,1].map(j=>(a[j]+2*b[j]+3*p[j]+2*c[j]+d[j])/9)});
 const fade=Math.sin(Math.PI*t), n=soft.length-1;
 const line=(col,wd)=>{const m=Math.round(14*Math.min(1,fade*1.4)),y0=Math.min(soft[m][1],soft[n-m][1]),y1=ay;
  const G=g.createLinearGradient(0,y0,0,y1);G.addColorStop(0,col+Math.round(255*(1-fade)).toString(16).padStart(2,'0'));G.addColorStop(Math.max(.01,.55*fade),col+'ff');
  g.strokeStyle=G;g.lineWidth=wd;g.beginPath();g.moveTo(...soft[m]);
  for(let i=m+1;i<n-m;i++)g.quadraticCurveTo(...soft[i],(soft[i][0]+soft[i+1][0])/2,(soft[i][1]+soft[i+1][1])/2);
  g.lineTo(...soft[n-m]);g.stroke()};
 line('#161418',mix(10*ps,8*ms,t));g.shadowColor='transparent';g.globalAlpha=lift*.14;line('#ffffff',mix(2*ps,1.6*ms,t));
 
 const pend=(im,box,an,a)=>{if(a<=0)return;
  const s=mix((it.pbox[3]-it.pbox[1])*ps,(it.wbox[3]-it.wbox[1])*ms,t)/(box[3]-box[1]);
  g.globalAlpha=a;g.drawImage(im,ax-(an[0]-box[0])*s,ay-(an[1]-box[1])*s,(box[2]-box[0])*s,(box[3]-box[1])*s)};
 g.shadowColor=`rgba(45,20,10,${.4*t})`;
 const swap=ramp(t,.35,.75);
 pend(it.P,it.pbox,it.pa,lift*Math.min(1,2-2*swap));pend(it.W,it.wbox,it.wa,lift*Math.min(1,2*swap));
 g.restore();
 // settle into the real photograph
 photo(mo,done);
}
const stage=$('stage');
stage.onpointerdown=e=>{if(cur<.9||e.target.closest('button'))return;drag={x:e.clientX,q};stage.setPointerCapture(e.pointerId)};
stage.onpointermove=e=>{if(drag)q=clamp(drag.q+(e.clientX-drag.x)/(stage.clientWidth*.75))};
stage.onpointerup=stage.onpointercancel=()=>{if(!drag)return;const d=q-drag.q;qT=d>.12?1:d<-.12?0:Math.round(drag.q);drag=null};
$('wear').onclick=()=>qT=qT?0:1;
[0,1].forEach(i=>$('k'+i).onclick=()=>{if(i!==sel){next=i;qT=0}});
addEventListener('keydown',e=>{if(cur>.9){if(e.key==='ArrowRight')qT=1;if(e.key==='ArrowLeft')qT=0}});
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur=0,last='';
(function loop(){
 const st=$('story'),target=clamp(-st.getBoundingClientRect().top/(st.offsetHeight-$('stage').clientHeight));
 cur=calm?target:cur+(target-cur)*.09;
 if(next!==null&&q<.002){sel=next;next=null;[0,1].forEach(i=>$('k'+i).setAttribute('aria-pressed',i===sel))}
 if(cur<.9){qT=0;drag=null}
 if(!drag){q+=(qT-q)*(calm?1:.06);if(Math.abs(qT-q)<.002)q=qT}
 $('ui').classList.toggle('on',cur>.9);
 const want=qT?'See the necklace':'See it worn';if($('wear').textContent!==want)$('wear').textContent=want;
 const key=[cur.toFixed(4),q.toFixed(4),sel,stage.clientWidth,stage.clientHeight,models[sel].complete,prods[sel].complete].join();
 if(key!==last){last=key;draw(cur);paint()}
 requestAnimationFrame(loop);
})();
