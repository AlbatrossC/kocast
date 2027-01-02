(()=>{
const E=id=>document.getElementById(id);
const PRICE=399;

const meta={
  'Classic oval pendant':{cat:'oval',style:'Smooth oval bezel',note:'Plum stone · Smooth oval',desc:'A deep plum cabochon in a clean antique-bronze bezel.'},
  'Ornate thorn pendant':{cat:'ornate',style:'Thorn branch frame',note:'Plum stone · Thorn bezel',desc:'A deep plum cabochon cradled in sculpted bronze thorn branches.'},
  'Rose swirl pendant':{cat:'oval',style:'Scalloped oval bezel',note:'Rose swirl · Engraved oval',desc:'A marbled rose cabochon in an engraved scalloped bronze oval.'},
  'Black oval pendant':{cat:'oval',style:'Scalloped oval bezel',note:'Obsidian black · Engraved oval',desc:'A glossy black cabochon in an engraved scalloped bronze frame.'},
  'Red rose-frame pendant':{cat:'ornate',style:'Rosette frame',note:'Crimson stone · Rose frame',desc:'A crimson cabochon framed by sculpted antique-bronze rosettes.'},
  'Violet blossom pendant':{cat:'ornate',style:'Blossom frame',note:'Violet stone · Blossom frame',desc:'A shimmering violet cabochon in a bronze blossom-lace frame.'}
};

const items=[1,0].map(i=>({
  name:['Ornate thorn pendant','Classic oval pendant'][i],
  flat:E('n'+(i+1)).getAttribute('href'),
  bit:bits[i],
  col:['#e8d0b0','#c3ccd6'][i]
}));
[{"name": "Rose swirl pendant", "col": "#eccfd6", "flat": "images/pendant-rose.jpg"}, {"name": "Black oval pendant", "col": "#cfcbc6", "flat": "images/pendant-black.jpg"}, {"name": "Red rose-frame pendant", "col": "#e6c3bb", "flat": "images/pendant-red.jpg"}, {"name": "Violet blossom pendant", "col": "#d3cbe3", "flat": "images/pendant-violet.jpg"}].forEach(p=>items.push({name:p.name,col:p.col,flat:p.flat,bit:{}}));
[{"W": "images/worn-0.png", "wbox": [0, 0, 90, 170], "wa": [46, 11]}, {"W": "images/worn-1.png", "wbox": [0, 0, 117, 170], "wa": [57, 9]}, {"W": "images/worn-2.png", "wbox": [0, 0, 104, 170], "wa": [52, 9]}, {"W": "images/worn-3.png", "wbox": [0, 0, 101, 170], "wa": [50, 10]}, {"W": "images/worn-4.png", "wbox": [0, 0, 112, 170], "wa": [56, 11]}, {"W": "images/worn-5.png", "wbox": [0, 0, 109, 170], "wa": [54, 7]}].forEach((c,i)=>{items[i].bit={W:{src:c.W},wbox:c.wbox,wa:c.wa}});
items.forEach(p=>Object.assign(p,meta[p.name]||{cat:'oval',style:'Pendant',note:'',desc:''}));

// Toggle header background cleanly once scrolled past #story
const topnav=E('topnav');
function syncNav(){
  const past=E('try').getBoundingClientRect().top <= 70;
  topnav.classList.toggle('solid',past);
}
addEventListener('scroll',syncNav,{passive:true});
syncNav();

const n=items.length,orbit=E('orbit'),fly=E('fly'),sec=E('try');
const neck=[[100,370],[130,520],[232,682],[300,705],[368,682],[470,520],[508,370]];
const loop=[[.2,.36],[.2,.55],[.35,.73],[.5,.73],[.65,.73],[.8,.55],[.8,.36]];
let cur=0,old=null,t=0,to=0,drag=null,seen=false,moving=false,movedDuringDrag=false;

let bagged={},orders=[],count=0;
try{bagged=JSON.parse(localStorage.getItem('kocast-bag'))||{}}catch(e){}
try{orders=JSON.parse(localStorage.getItem('kocast-orders'))||[]}catch(e){}
const saveOrders=()=>{try{localStorage.setItem('kocast-orders',JSON.stringify(orders))}catch(e){}};
function refresh(){
  count=Object.values(bagged).reduce((a,b)=>a+b,0);
  document.querySelectorAll('.count').forEach(e=>e.textContent=count||'');
  try{localStorage.setItem('kocast-bag',JSON.stringify(bagged))}catch(e){}
}

let toastTimer=0;
function say(msg,actionLabel,actionFn){
  const el=E('toast'),act=E('toast-act');
  E('toast-msg').textContent=msg;
  if(actionLabel&&actionFn){
    act.textContent=actionLabel;act.hidden=false;
    act.onclick=()=>{el.hidden=true;actionFn()};
  }else{act.hidden=true;act.onclick=null}
  el.hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.hidden=true,2800);
}

// Direct Stationary Circular Loop Try-On (Woman in center, 3 fixed left + 3 fixed right on desktop, roomy 3x2 grid below on mobile)
function updateTryInfo(){
  const p=items[cur];
  E('try-name').textContent=p.name;
  E('try-sub').textContent=`₹${PRICE} · ${p.style} · Adjustable black cord`;
}
function cards(){
  orbit.innerHTML=items.map((p,i)=>`
    <button type="button" class="ocard${i===cur?' active':''}" data-pick-card="${i}" role="listitem"
      aria-label="Try ${p.name}">
      <div class="ph"><img src="${p.flat}" alt="${p.name}"></div>
      <p style="background:${p.col}">${p.name.replace(' pendant','')}</p>
    </button>
  `).join('');
  updateTryInfo();
}
function positionOrbit(){
  const R=E('row').getBoundingClientRect();
  const A=E('arch').getBoundingClientRect();
  const cardEl=orbit.children[0];
  if(!R.width||!R.height||!cardEl)return;
  const cw=cardEl.offsetWidth||72,ch=cardEl.offsetHeight||92;
  const maxRx=R.width/2-cw/2-4;
  const rx=R.width<760?maxRx:Math.min(maxRx,Math.max(A.width/2+cw/2+14,R.width*.41));
  const ry=R.width<760?Math.max(105,(R.height-ch)/2-4):Math.max(76,(R.height-ch)/2+4);
  const kCorner=R.width<760?.86:.68;
  // Fixed 6 symmetric slots around the woman on both desktop and mobile
  const slots=[
    [-kCorner*rx,-0.86*ry],
    [-1.00*rx, 0],
    [-kCorner*rx, 0.86*ry],
    [ kCorner*rx,-0.86*ry],
    [ 1.00*rx, 0],
    [ kCorner*rx, 0.86*ry]
  ];
  for(let i=0;i<n;i++){
    const el=orbit.children[i];
    const [x,y]=slots[i];
    const sc=i===cur?1.08:1;
    el.style.transform=`translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${sc})`;
    el.classList.toggle('active',i===cur);
  }
}
const SVG_NS='http://www.w3.org/2000/svg';
function makeLayer(id){
  const g=document.createElementNS(SVG_NS,'g');
  const lg=document.createElementNS(SVG_NS,'linearGradient');
  lg.id=id;lg.setAttribute('gradientUnits','userSpaceOnUse');lg.setAttribute('x1','0');lg.setAttribute('x2','0');
  lg.innerHTML='<stop stop-color="#151214" stop-opacity="0"/><stop offset="1" stop-color="#151214"/>';
  const pShadow=document.createElementNS(SVG_NS,'path');
  pShadow.setAttribute('fill','none');pShadow.setAttribute('stroke','#4a1f12');
  const pCord=document.createElementNS(SVG_NS,'path');
  pCord.setAttribute('fill','none');pCord.setAttribute('stroke',`url(#${id})`);pCord.setAttribute('stroke-linecap','round');
  const pHi=document.createElementNS(SVG_NS,'path');
  pHi.setAttribute('fill','none');pHi.setAttribute('stroke','#fff');pHi.setAttribute('stroke-opacity','.16');
  const im=document.createElementNS(SVG_NS,'image');
  im.style.filter='brightness(.94) saturate(.9) drop-shadow(1px 3px 2px #3a140a80)';
  g.append(lg,pShadow,pCord,pHi,im);
  fly.appendChild(g);
  return {g,lg,pShadow,pCord,pHi,im,lastHref:''};
}
const layerA=makeLayer('ga'), layerB=makeLayer('gb');
function updateLayer(L,cardIdx,m,alpha){
  if(alpha<=.005||cardIdx===null||cardIdx===undefined){L.g.style.display='none';return}
  const p=items[cardIdx];
  const R=E('row').getBoundingClientRect(),A=E('arch').querySelector('img').getBoundingClientRect();
  const cardEl=orbit.children[cardIdx]?.querySelector('.ph');
  if(!cardEl||!A.width){L.g.style.display='none';return}
  const C=cardEl.getBoundingClientRect();
  const k=A.width/606;
  const arcLift=Math.sin(Math.PI*m)*22;
  const pts=neck.map(([x,y],i)=>[
    mix(C.left+loop[i][0]*C.width,A.left+x*k,m)-R.left,
    mix(C.top+loop[i][1]*C.height,A.top+y*k,m)-R.top-arcLift
  ]);
  const d='M'+pts[0][0].toFixed(1)+','+pts[0][1].toFixed(1)+'C'+pts.slice(1,4).map(v=>v[0].toFixed(1)+','+v[1].toFixed(1)).join(' ')+'C'+pts.slice(4).map(v=>v[0].toFixed(1)+','+v[1].toFixed(1)).join(' ');
  const b=p.bit,w=b.wbox[2]-b.wbox[0],h=b.wbox[3]-b.wbox[1],s=mix(C.height*.15/h,.69*k,m),[x,y]=pts[3];
  const href=b.W.src||b.W;
  L.g.style.display='';
  L.g.setAttribute('opacity',alpha.toFixed(3));
  L.lg.setAttribute('y1',pts[0][1].toFixed(1));
  L.lg.setAttribute('y2',(pts[0][1]+45*k).toFixed(1));
  L.pShadow.setAttribute('d',d);
  L.pShadow.setAttribute('stroke-width',(6*k).toFixed(2));
  L.pShadow.setAttribute('opacity',(.28*m).toFixed(3));
  L.pShadow.setAttribute('transform',`translate(${(2*k).toFixed(1)} ${(5*k).toFixed(1)})`);
  L.pShadow.style.filter=`blur(${(3*k).toFixed(1)}px)`;
  L.pCord.setAttribute('d',d);
  L.pCord.setAttribute('stroke-width',Math.max(1.5,4.6*k).toFixed(2));
  L.pHi.setAttribute('d',d);
  L.pHi.setAttribute('stroke-width',k.toFixed(2));
  L.pHi.setAttribute('transform',`translate(0 ${(-k).toFixed(1)})`);
  L.pHi.setAttribute('stroke-dasharray',`${(40*k).toFixed(1)} ${(9*k).toFixed(1)}`);
  if(L.lastHref!==href){L.im.setAttribute('href',href);L.lastHref=href}
  L.im.setAttribute('x',(x-(b.wa[0]-b.wbox[0])*s).toFixed(1));
  L.im.setAttribute('y',(y-(b.wa[1]-b.wbox[1])*s).toFixed(1));
  L.im.setAttribute('width',(w*s).toFixed(1));
  L.im.setAttribute('height',(h*s).toFixed(1));
}
function render(){
  positionOrbit();
  const m=0.5-0.5*Math.cos(Math.PI*t);
  if(old===null){
    updateLayer(layerB,null,1,0);
    updateLayer(layerA,cur,m,seen?Math.min(1,t*4.5):0);
  }else{
    const mOut=1-m*.25;
    updateLayer(layerB,old,mOut,Math.max(0,1-m*2.4));
    updateLayer(layerA,cur,m,Math.min(1,t*4.5));
  }
}
function selectPendant(idx){
  const nextIdx=((idx%n)+n)%n;
  if(nextIdx===cur){seen=true;t=0;to=1;return}
  old=cur;
  cur=nextIdx;
  updateTryInfo();
  seen=true;
  t=0;
  to=1;
  moving=true;
}
function nextStep(d=1){selectPendant(cur+d)}
function jumpToPendant(idx,shouldScroll=true){
  if(shouldScroll)E('try').scrollIntoView({behavior:calm?'auto':'smooth'});
  selectPendant(idx);
}
E('try-prev').onclick=()=>nextStep(-1);
E('try-next').onclick=()=>nextStep(1);
orbit.onclick=e=>{
  if(movedDuringDrag)return;
  const c=e.target.closest('[data-pick-card]');
  if(c)selectPendant(+c.dataset.pickCard);
};
sec.onpointerdown=e=>{
  if(e.target.closest('button'))return;
  movedDuringDrag=false;
  drag={x:e.clientX};
};
sec.onpointermove=e=>{
  if(!drag)return;
  if(Math.abs(e.clientX-drag.x)>18)movedDuringDrag=true;
};
sec.onpointerup=sec.onpointercancel=e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x;
  drag=null;
  if(Math.abs(dx)>45)nextStep(dx<0?1:-1);
};
E('go').onclick=()=>{seen=true;t=0;to=1};
sec.tabIndex=0;
sec.onkeydown=e=>{if(e.key==='ArrowLeft')nextStep(-1);if(e.key==='ArrowRight')nextStep(1)};
new IntersectionObserver(([e])=>{if(e.isIntersecting&&!seen){seen=true;to=1}},{threshold:.35}).observe(E('row'));

E('try-add').onclick=()=>{
  const p=items[cur];
  bagged[p.name]=Math.min(10,(bagged[p.name]||0)+1);
  refresh();
  say(`Added ${p.name}`,'View bag',()=>openCart('bag'));
};
E('buy').onclick=()=>{
  if(moving||old!==null)return;
  const p=items[cur];
  bagged[p.name]=Math.min(10,(bagged[p.name]||0)+1);
  refresh();
  openCart('checkout');
};

// Collection Grid
let activeFilter='all';
function renderCollection(){
  const list=items.map((p,i)=>({p,i})).filter(({p})=>activeFilter==='all'||p.cat===activeFilter);
  E('prod-grid').innerHTML=list.map(({p,i})=>`
    <article class="pcard">
      <div class="pcard-media">
        <span class="pcard-tint" style="background:${p.col}"></span>
        <button type="button" class="pcard-quick" data-open-pd="${i}">Zoom</button>
        <img src="${p.flat}" alt="${p.name}" loading="lazy">
      </div>
      <div class="pcard-body">
        <div class="pcard-top"><h3>${p.name}</h3><span class="pcard-price">₹${PRICE}</span></div>
        <p class="pcard-note">${p.note}</p>
        <div class="pcard-actions">
          <button type="button" class="btn-add" data-add-idx="${i}">+ Bag</button>
          <button type="button" class="btn-buy" data-buy-idx="${i}">Buy now</button>
        </div>
      </div>
    </article>
  `).join('');
}
document.querySelectorAll('.filter-btn').forEach(btn=>{
  btn.onclick=()=>{
    activeFilter=btn.dataset.filter;
    document.querySelectorAll('.filter-btn').forEach(b=>b.setAttribute('aria-pressed',b===btn));
    renderCollection();
  };
});
E('prod-grid').onclick=e=>{
  const b=e.target.closest('[data-open-pd],[data-add-idx],[data-buy-idx]');
  if(!b)return;
  if(b.dataset.openPd!==undefined){openProduct(+b.dataset.openPd);return}
  if(b.dataset.addIdx!==undefined){
    const p=items[+b.dataset.addIdx];
    bagged[p.name]=Math.min(10,(bagged[p.name]||0)+1);
    refresh();
    say(`Added ${p.name}`,'View bag',()=>openCart('bag'));
    return;
  }
  if(b.dataset.buyIdx!==undefined){
    const p=items[+b.dataset.buyIdx];
    bagged[p.name]=Math.min(10,(bagged[p.name]||0)+1);
    refresh();
    openCart('checkout');
  }
};
renderCollection();

// Craft Zoom Tabs
E('craft-img').src=items[1].flat;
document.querySelectorAll('.craft-tabs button').forEach(btn=>{
  btn.onclick=()=>{
    E('craft-view').dataset.focus=btn.dataset.focus;
    document.querySelectorAll('.craft-tabs button').forEach(b=>b.setAttribute('aria-pressed',b===btn));
  };
});

// Story UI Buy Button (Thorn Frame = items[1], Oval = items[0])
E('story-buy').onclick=()=>{
  const idx=sel===0?1:0;
  openProduct(idx);
};

// Product Detail Modal
const pd=E('pd'),pics=E('pdpics');
let pdQty=1,pick=0;
const shutPd=()=>{pd.hidden=true;document.body.style.overflow=''};
function openProduct(idx){
  pick=idx;const p=items[pick];
  E('pdimg').src=E('pdzoom').src=p.flat;
  E('pdimg').alt=p.name;E('pdzoom').alt=p.name+' zoom';
  E('pdname').textContent=p.name;
  E('pdedition').textContent=`${p.style} · Pendant necklace`;
  E('pddesc').textContent=p.desc;
  pdQty=1;E('pdnum').textContent=1;
  pd.hidden=false;document.body.style.overflow='hidden';
  pd.scrollTop=0;pics.scrollLeft=0;updatePdDots(0);
}
function updatePdDots(active){[...E('pddots').children].forEach((b,k)=>b.className=k===active?'on':'')}
E('pddots').onclick=e=>{const b=e.target.closest('[data-slide]');if(!b)return;const i=+b.dataset.slide;pics.scrollTo({left:i*pics.clientWidth,behavior:calm?'auto':'smooth'});updatePdDots(i)};
pics.onscroll=()=>updatePdDots(Math.round(pics.scrollLeft/(pics.clientWidth||1)));
E('pdx').onclick=shutPd;
pd.onclick=e=>{if(e.target===pd)shutPd()};
E('pdless').onclick=()=>E('pdnum').textContent=pdQty=Math.max(1,pdQty-1);
E('pdmore').onclick=()=>E('pdnum').textContent=pdQty=Math.min(10,pdQty+1);
E('pdadd').onclick=()=>{const nm=items[pick].name;bagged[nm]=Math.min(10,(bagged[nm]||0)+pdQty);refresh();shutPd();say(`Added ${pdQty} × ${nm}`,'View bag',()=>openCart('bag'))};
E('pdbuy').onclick=()=>{const nm=items[pick].name;bagged[nm]=Math.min(10,(bagged[nm]||0)+pdQty);refresh();shutPd();openCart('checkout')};
E('pdtry').onclick=()=>{shutPd();jumpToPendant(pick,true)};

// Search & Menu Drawer
const panel=E('panel'),pbody=E('pbody');
const closePanel=()=>{panel.hidden=true;document.body.style.overflow=''};
function openPanel(title,html){
  E('ptitle').textContent=title;pbody.innerHTML=html;
  panel.hidden=false;panel.querySelector('.drawer').scrollTop=0;
  document.body.style.overflow='hidden';
}
panel.onclick=e=>{if(e.target===panel)closePanel()};
E('px').onclick=closePanel;

function openSearch(){
  openPanel('Search','<input id="q" type="search" placeholder="Search pendants (plum, rose, black...)" aria-label="Search pendants"><div id="res"></div>');
  const drawRes=()=>{
    const k=E('q').value.trim().toLowerCase();
    const m=items.map((p,i)=>({p,i})).filter(({p})=>p.name.toLowerCase().includes(k)||p.note.toLowerCase().includes(k));
    E('res').innerHTML=m.length?m.map(({p,i})=>`
      <div class="row">
        <img src="${p.flat}" alt="">
        <div class="rmain">
          <span class="rtitle">${p.name}</span>
          <small>₹${PRICE} · ${p.note}</small>
          <div class="row-actions">
            <button type="button" data-search-try="${i}">Try on</button>
            <button type="button" data-search-pd="${i}">Zoom</button>
            <button type="button" class="buy-mini" data-search-buy="${i}">Buy now</button>
          </div>
        </div>
      </div>
    `).join(''):'<p>No match. Try “plum”, “rose”, “black”, “red”, or “violet”.</p>';
  };
  E('q').oninput=drawRes;drawRes();E('q').focus();
}
function openMenu(){
  openPanel('kōcast',
    [['story','Unwind logo'],['try','Try on pendants'],['collection','Six editions'],['tale','Our story']]
      .map(([id,label])=>`<button class="link" data-go="${id}">${label}</button>`).join('')
    +[['orders','Your orders'],['track','Track your order'],['returns','Returns & refunds'],['contact','Contact us']]
      .map(([k,label])=>`<button class="link" data-p="${k}">${label}</button>`).join('')
    +'<a class="link" href="https://instagram.com/kocast.in" target="_blank" rel="noopener">Instagram</a>'
  );
}
pbody.onclick=e=>{
  const b=e.target.closest('[data-search-try],[data-search-pd],[data-search-buy],[data-go],[data-p]');
  if(!b)return;const d=b.dataset;
  if(d.searchTry!==undefined){closePanel();jumpToPendant(+d.searchTry,true)}
  else if(d.searchPd!==undefined){closePanel();openProduct(+d.searchPd)}
  else if(d.searchBuy!==undefined){const p=items[+d.searchBuy];bagged[p.name]=Math.min(10,(bagged[p.name]||0)+1);refresh();closePanel();openCart('checkout')}
  else if(d.p){closePanel();page(d.p)}
  else if(d.go){closePanel();E(d.go).scrollIntoView({behavior:calm?'auto':'smooth'})}
};

// Cart & Checkout Drawer
const cart=E('cart-drawer'),cbody=E('cbody'),ctitle=E('ctitle');
const closeCart=()=>{cart.hidden=true;document.body.style.overflow=''};
cart.onclick=e=>{if(e.target===cart)closeCart()};
E('cx').onclick=closeCart;

const bagList=()=>items.filter(p=>bagged[p.name]);
const bagSubtotal=list=>list.reduce((a,p)=>a+bagged[p.name]*PRICE,0);
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function formatOrderText(list,total,info){
  const out=[
    info?`Hi KŌCAST, order request ${info.id}:`:'Hi KŌCAST, I would like to order:',
    ...list.map(it=>`- ${it.name} × ${it.qty||bagged[it.name]} (₹${(it.qty||bagged[it.name])*PRICE})`),
    `Subtotal: ₹${total}`
  ];
  if(info){
    out.push(`Name: ${info.customer}`);
    out.push(`Contact: ${info.contact}`);
    out.push(`Address: ${info.address}, ${info.city} - ${info.pin}`);
    out.push(`Payment: ${info.payment}`);
    if(info.note)out.push(`Note: ${info.note}`);
  }
  return out.join('\n');
}
function sendToInstagram(text){
  try{navigator.clipboard.writeText(text).then(()=>say('Order copied — paste in Instagram DM'),()=>say('Opening Instagram DM'))}
  catch(_){say('Opening Instagram DM')}
  window.open('https://ig.me/m/kocast.in','_blank','noopener');
}

function openCart(mode='bag',lastOrder=null){
  const list=bagList();
  cart.hidden=false;cart.querySelector('.drawer').scrollTop=0;document.body.style.overflow='hidden';

  if(mode==='confirmed'&&lastOrder){
    ctitle.textContent='Order saved';
    const summaryText=formatOrderText(lastOrder.items,lastOrder.total,lastOrder);
    cbody.innerHTML=`
      <div class="co-receipt">
        <span class="co-id">${lastOrder.id}</span>
        <h3>Thank you, ${escapeHtml(lastOrder.customer)}</h3>
        <p style="margin:0 0 10px;font-size:.88rem;color:var(--muted)">Saved on this device. Send the summary to <b>@kocast.in</b> to confirm shipping and payment.</p>
        <div class="co-summary">
          <ul>${lastOrder.items.map(i=>`<li>${escapeHtml(i.name)} × ${i.qty} — ₹${i.qty*PRICE}</li>`).join('')}</ul>
          <div><strong>Subtotal:</strong> ₹${lastOrder.total}</div>
          <div>${escapeHtml(lastOrder.address)}, ${escapeHtml(lastOrder.city)} - ${escapeHtml(lastOrder.pin)}</div>
        </div>
        <button type="button" class="main" id="co-ig">Send on Instagram DM</button>
        <button type="button" class="main-alt" id="co-copy">Copy order summary</button>
        <button type="button" class="main-alt" id="co-view-orders">Your orders</button>
      </div>
    `;
    E('co-ig').onclick=()=>sendToInstagram(summaryText);
    E('co-copy').onclick=()=>{try{navigator.clipboard.writeText(summaryText).then(()=>say('Order copied'),()=>say('Copy failed'))}catch(_){say('Copy unavailable')}};
    E('co-view-orders').onclick=()=>{closeCart();page('orders')};
    return;
  }

  if(!list.length){
    ctitle.textContent='Your bag';
    cbody.innerHTML=`
      <p style="color:var(--muted)">Your bag is empty.</p>
      <button type="button" class="main" id="cart-browse">View six editions</button>
      <button type="button" class="main-alt" id="cart-try">Try on pendants</button>
    `;
    E('cart-browse').onclick=()=>{closeCart();E('collection').scrollIntoView({behavior:calm?'auto':'smooth'})};
    E('cart-try').onclick=()=>{closeCart();E('try').scrollIntoView({behavior:calm?'auto':'smooth'})};
    return;
  }

  const total=bagSubtotal(list);
  if(mode==='checkout'){
    ctitle.textContent='Checkout';
    cbody.innerHTML=`
      <button type="button" style="background:none;border:0;padding:0 0 10px;text-decoration:underline;font-size:.9rem" id="co-back">← Back to bag (${count})</button>
      <div class="co-summary">
        <ul>${list.map(p=>`<li>${p.name} × ${bagged[p.name]} — ₹${bagged[p.name]*PRICE}</li>`).join('')}</ul>
        <div style="display:flex;justify-content:space-between;font-weight:500"><span>Subtotal</span><span>₹${total}</span></div>
      </div>
      <form id="co-form" novalidate>
        <div class="co-field"><label for="co-name">Full name *</label><input id="co-name" required placeholder="Your name"></div>
        <div class="co-field"><label for="co-contact">Phone or Instagram @handle *</label><input id="co-contact" required placeholder="+91 98... or @handle"></div>
        <div class="co-field"><label for="co-addr">Delivery address *</label><textarea id="co-addr" required placeholder="Flat, street, landmark"></textarea></div>
        <div class="co-row2">
          <div class="co-field"><label for="co-city">City &amp; State *</label><input id="co-city" required placeholder="City, State"></div>
          <div class="co-field"><label for="co-pin">PIN code *</label><input id="co-pin" required inputmode="numeric" maxlength="10" placeholder="6-digit PIN"></div>
        </div>
        <div class="co-field">
          <label>Payment</label>
          <div class="co-pay">
            <label><input type="radio" name="pay" value="UPI on confirmation" checked> UPI</label>
            <label><input type="radio" name="pay" value="Bank transfer"> Bank transfer</label>
            <label><input type="radio" name="pay" value="Instagram DM"> Instagram DM</label>
          </div>
        </div>
        <div class="co-field"><label for="co-note">Note (optional)</label><input id="co-note" placeholder="Gift note or preference"></div>
        <p class="co-err" id="co-err" role="alert"></p>
        <button type="submit" class="main">Place Order Request — ₹${total}</button>
      </form>
    `;
    E('co-back').onclick=()=>openCart('bag');
    E('co-form').onsubmit=ev=>{
      ev.preventDefault();
      const customer=E('co-name').value.trim(),contact=E('co-contact').value.trim(),address=E('co-addr').value.trim(),city=E('co-city').value.trim(),pin=E('co-pin').value.trim(),note=E('co-note').value.trim();
      const payment=E('co-form').querySelector('input[name="pay"]:checked')?.value||'UPI on confirmation';
      if(!customer||!contact||!address||!city||!pin){E('co-err').textContent='Fill in all required fields (*).';return}
      if(!/^[a-z0-9\-\s]{4,10}$/i.test(pin)){E('co-err').textContent='Enter a valid PIN code.';return}
      const orderObj={
        id:'KOC-'+Math.floor(100000+Math.random()*900000),
        date:new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}),
        status:'Pending confirmation via @kocast.in',
        customer,contact,address,city,pin,payment,note,
        items:list.map(p=>({name:p.name,qty:bagged[p.name],price:PRICE})),
        total
      };
      orders.unshift(orderObj);saveOrders();bagged={};refresh();openCart('confirmed',orderObj);
    };
    return;
  }

  ctitle.textContent=`Your bag (${count})`;
  cbody.innerHTML=list.map(p=>{
    const i=items.indexOf(p),qty=bagged[p.name];
    return `<div class="row">
      <img src="${p.flat}" alt="">
      <div class="rmain">
        <span class="rtitle">${p.name}</span>
        <small>₹${PRICE} × ${qty} = ₹${qty*PRICE}</small>
        <div class="step">
          <button type="button" data-d="-1" data-i="${i}" aria-label="Fewer">−</button>
          <span>${qty}</span>
          <button type="button" data-d="1" data-i="${i}" aria-label="More">+</button>
          <button type="button" class="rm" data-d="0" data-i="${i}">Remove</button>
        </div>
      </div>
    </div>`;
  }).join('')
  +`<div class="total"><span>Subtotal</span><span>₹${total}</span></div>
    <small style="color:var(--muted)">Shipping confirmed with order.</small>
    <button type="button" class="main" id="go-checkout">Checkout</button>
    <button type="button" class="main-alt" id="order-ig">Order on Instagram DM</button>`;
  E('go-checkout').onclick=()=>openCart('checkout');
  E('order-ig').onclick=()=>sendToInstagram(formatOrderText(list,total,null));
}

cbody.onclick=e=>{
  const b=e.target.closest('[data-d]');if(!b)return;
  const nm=items[+b.dataset.i].name,d=+b.dataset.d;
  bagged[nm]=d?Math.min(10,(bagged[nm]||0)+d):0;
  if(bagged[nm]<1)delete bagged[nm];
  refresh();openCart('bag');
};

// Info & Orders Sheet
const ig='<a href="https://instagram.com/kocast.in" target="_blank" rel="noopener">@kocast.in on Instagram</a>';
const pages={
  track:['Track your order',()=>`<p>Enter your order ID or message ${ig} with your name and order date.</p><form class="track-form" id="track-form"><input id="track-id" placeholder="e.g. KOC-123456" aria-label="Order ID"><button type="submit">Check</button></form><div id="track-res"></div>`],
  contact:['Contact us','<p>Message '+ig+'. Email and address coming soon.</p>'],
  orders:['Your orders',()=>{
    let h=orders.length?orders.map(o=>`<div class="order-card"><header><span>${escapeHtml(o.id)}</span><span>₹${o.total}</span></header><div style="font-size:.84rem;color:var(--muted)">${escapeHtml(o.date)} · ${escapeHtml(o.status)}</div><ul style="margin:6px 0;padding-left:18px;font-size:.9rem">${o.items.map(i=>`<li>${escapeHtml(i.name)} × ${i.qty}</li>`).join('')}</ul><button type="button" class="btn-secondary" style="min-height:34px;padding:4px 12px;font-size:.82rem" data-resend-order="${escapeHtml(o.id)}">Send via Instagram</button></div>`).join(''):'<p>No placed orders on this device yet.</p>';
    const list=bagList();
    if(list.length)h+=`<p><strong>In your bag:</strong></p><ul>${list.map(p=>`<li>${p.name} × ${bagged[p.name]}, ₹${bagged[p.name]*PRICE}</li>`).join('')}</ul><button type="button" class="main" id="sheet-open-bag">Open bag</button>`;
    return h;
  }],
  ship:['Shipping','<p>Delivery times and charges are shared when your order is confirmed.</p>'],
  returns:['Returns and refunds','<p><b>All sales are final. We do not accept returns or exchanges.</b></p><p>If damaged or wrong, send one unedited unboxing video starting from the sealed parcel to '+ig+' within 48 hours of delivery.</p>'],
  privacy:['Privacy policy','<p>We collect only what is needed to fulfil your order and never sell your information.</p>'],
  terms:['Terms of service','<p>Prices are in Indian rupees (₹399). Colours and patterns may differ slightly from photos. Orders are confirmed upon acceptance.</p>']
};
const sheet=E('sheet');
function page(k){
  const [h,c]=pages[k];E('sh').textContent=h;E('sb').innerHTML=typeof c==='function'?c():c;sheet.hidden=false;
  const tf=E('track-form');
  if(tf)tf.onsubmit=ev=>{
    ev.preventDefault();
    const qid=E('track-id').value.trim().toUpperCase();
    const f=orders.find(o=>o.id.toUpperCase()===qid);
    E('track-res').innerHTML=f?`<div class="order-card"><header><span>${escapeHtml(f.id)}</span><span>₹${f.total}</span></header><div>${escapeHtml(f.status)}</div></div>`:`<p>No local order matched. Message ${ig} for updates.</p>`;
  };
  const sob=E('sheet-open-bag');if(sob)sob.onclick=()=>{sheet.hidden=true;openCart('bag')};
}
E('sb').onclick=e=>{const b=e.target.closest('[data-resend-order]');if(!b)return;const o=orders.find(x=>x.id===b.dataset.resendOrder);if(o)sendToInstagram(formatOrderText(o.items,o.total,o))};

document.querySelectorAll('#foot [data-p]').forEach(b=>b.onclick=()=>page(b.dataset.p));
E('hmenu').onclick=openMenu;E('hsearch').onclick=openSearch;E('horders').onclick=()=>page('orders');E('hbag').onclick=()=>openCart('bag');
E('shx').onclick=()=>sheet.hidden=true;sheet.onclick=e=>{if(e.target===sheet)sheet.hidden=true};
E('gotry').onclick=()=>E('try').scrollIntoView({behavior:calm?'auto':'smooth'});
E('gocol').onclick=()=>E('collection').scrollIntoView({behavior:calm?'auto':'smooth'});
E('gobuy').onclick=()=>openCart(bagList().length?'checkout':'bag');
E('gobag').onclick=()=>openCart('bag');
E('totop').onclick=()=>scrollTo({top:0,behavior:calm?'auto':'smooth'});

addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(!sheet.hidden)sheet.hidden=true;
    else if(!pd.hidden)shutPd();
    else if(!cart.hidden)closeCart();
    else if(!panel.hidden)closePanel();
  }
});

refresh();cards();positionOrbit();
let last='',lastTs=0;
(function tick(ts){
  const dt=lastTs?Math.min(.05,(ts-lastTs)/1000):.016;
  lastTs=ts;
  if(t!==to){
    t=calm?to:t+Math.sign(to-t)*Math.min(Math.abs(to-t),dt*1.25);
  }
  if(old!==null&&t===to){old=null;moving=false}
  const key=[t.toFixed(4),cur,old,seen,sec.offsetWidth,sec.offsetHeight].join();
  if(key!==last){last=key;render()}
  requestAnimationFrame(tick);
})(0);
})();
