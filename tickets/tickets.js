/* LEAVE NOTHING BUT ECHOES — local, non-transactional ticketing demonstration. */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const main=$('ticket-main'), emblem='../assets/echo-sigil.png';
const E=(tag,cls,content)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=content;return n;};
const A=(label,href,cls='btn btn-outline')=>{const n=E('a',cls,label);n.href=href;return n;};
const B=(label,fn,cls='btn')=>{const n=E('button',cls,label);n.type='button';n.addEventListener('click',fn);return n;};
const I=(src,alt='')=>{const i=E('img');i.src=src;i.alt=alt;return i;};
const append=(node,...children)=>{node.append(...children);return node;};
const eventURL=id=>'index.html?event='+encodeURIComponent(id);
const orderURL=id=>'index.html?view=order&id='+encodeURIComponent(id);
const date=(d,opts)=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',...opts}).format(new Date(d+'T12:00:00Z'));
const fullDate=d=>date(d,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
const place=e=>e.city+', '+e.regionCode;
const country=e=>e.country==='CA'?'Canada':'United States';
const festival=e=>e.type==='festival';
const status=e=>({'on-sale':'AVAILABLE','sold-out':'SOLD OUT','coming-soon':'COMING SOON','no-listing':'FESTIVAL ARCHIVE','cancelled':'CANCELLED'})[e.ticketStatus]||'NOT AVAILABLE';
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d));
const validLink=s=>{try{return new URL(s).protocol==='https:';}catch{return false;}};
const KEY='tvt-demo-ticket-orders-v1';
let events=[],config,orders=[],storageOK=true;
const find=id=>events.find(x=>x.id===id);
const blankQty=()=>Object.fromEntries(config.categories.map(c=>[c.id,0]));
const totalQty=q=>config.categories.reduce((n,c)=>n+(q[c.id]||0),0);
const sampleTotal=q=>config.categories.reduce((n,c)=>n+(q[c.id]||0)*c.unitPriceCents,0);
const remaining=(event,c)=>Math.max(0,c.sampleCapacity-orders.filter(o=>o.eventId===event.id).reduce((n,o)=>n+(o.qty[c.id]||0),0));
const validQty=q=>q&&typeof q==='object'&&config.categories.every(c=>Number.isInteger(q[c.id])&&q[c.id]>=0&&q[c.id]<=config.maxTicketsPerOrder)&&totalQty(q)>0&&totalQty(q)<=config.maxTicketsPerOrder;
function validOrder(o){return o&&typeof o.id==='string'&&/^DEMO-(?:LNBE|TVT)-[A-F0-9]{12}$/.test(o.id)&&find(o.eventId)&&!festival(find(o.eventId))&&validQty(o.qty)&&Number.isInteger(o.total)&&o.total>=0;}
function readOrders(){try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v.filter(validOrder):[];}catch{storageOK=false;return [];}}
function saveOrders(){try{localStorage.setItem(KEY,JSON.stringify(orders));}catch{storageOK=false;}}
function nav(view){const ordersTab=view==='orders'||view==='order';for(const [id,on] of [['nav-events',!ordersTab],['nav-orders',ordersTab]]){const n=$(id);if(on)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current');}const count=$('order-count');count.textContent=orders.length;count.hidden=!orders.length;}
function display(node,view='events',focus=false){main.replaceChildren(node);nav(view);if(focus){main.focus({preventScroll:true});window.scrollTo(0,0);}}
function metaItem(value,label){return append(E('div'),E('strong','',value),E('span','',label));}
function crumb(label){return append(E('div','crumb'),A('ALL EVENTS','index.html','subtle-link'),E('span','',' / '+label));}
function empty(title,message,link=A('Explore events','index.html')){return append(E('div','empty'),E('h3','',title),E('p','',message),link);}
function unavailable(title,message){const root=append(E('div','shell section'),empty(title,message));display(root);}
function selectLabel(label,opts){const l=E('label','',label),s=E('select');for(const [v,t] of opts){const o=E('option','',t);o.value=v;s.append(o);}l.append(s);return [l,s];}
function eventRow(e){
 const row=E('article','event-row'+(festival(e)?' festival':''));
 const d=append(E('div','date-block'),E('strong','',date(e.date,{day:'2-digit'})),E('span','',date(e.date,{month:'short',year:'numeric'}).toUpperCase()));
 const info=append(E('div','event-info'),E('h3','',festival(e)?e.title:place(e)),E('p','',e.venue+' · '+country(e)));
 const st=append(E('div','event-status'),E('span','',status(e)),E('small','',festival(e)?place(e):'Headline show'));
 const action=A(festival(e)?'EVENT INFO':'GET TICKETS',eventURL(e.id),'btn btn-small');action.setAttribute('aria-label',(festival(e)?'Event information: ':'Open Ticketing Preview: ')+place(e));
 return append(row,d,info,st,action);
}
function home(){
 const root=E('div');
 const hero=E('section','hero'),grid=E('div','shell hero-grid'),copy=E('div','hero-copy');
 const title=append(E('h1','','THE ASCENSION'),E('span','','NORTH AMERICAN TOUR 2017'));
 const meta=append(E('div','hero-meta'),metaItem(events.length,'TOUR DATES'),metaItem(new Set(events.map(e=>e.country)).size,'COUNTRIES'),metaItem(events.filter(festival).length,'FESTIVAL'));
 append(copy,E('p','eyebrow','LEAVE NOTHING BUT ECHOES / TICKETING'),title,E('p','','Explore the North American tour itinerary, select a ticket category and review your order.'),meta,A('EXPLORE EVENTS ↓','#events','btn'));
 append(grid,copy,append(E('div','hero-art'),I(emblem,'Turquoise Echo Sigil on white')));hero.append(grid);
 const section=E('section','shell section');section.id='events';
 append(section,append(E('div','section-head'),append(E('div'),E('p','eyebrow','APRIL — JUNE 2017'),E('h2','','TOUR DATES')),E('p','','North America · Spring 2017')));
 const toolbar=E('div','toolbar'),sl=E('label','','SEARCH EVENTS'),search=E('input');search.type='search';search.placeholder='City or venue';sl.append(search);
 const [cl,cs]=selectLabel('COUNTRY',[['','All countries'],['US','United States'],['CA','Canada']]);
 const [tl,ts]=selectLabel('EVENT TYPE',[['','All events'],['headline','Headline'],['festival','Festival']]);
 const results=E('p','results');results.setAttribute('aria-live','polite');
 const listing=E('div');
 function refresh(){
  const q=search.value.trim().toLowerCase();let previous='';
  const filtered=events.filter(e=>(!q||[e.city,e.region,e.regionCode,e.venue,e.title].join(' ').toLowerCase().includes(q))&&(!cs.value||e.country===cs.value)&&(!ts.value||e.type===ts.value));
  results.textContent=filtered.length+' OF '+events.length+' EVENTS';
  listing.replaceChildren();
  if(!filtered.length){listing.append(empty('No matching events','Try another city or change your filters.',B('RESET FILTERS',reset,'btn btn-outline')));return;}
  for(const e of filtered){const month=e.date.slice(0,7);if(month!==previous){listing.append(E('h3','month-head',date(e.date,{month:'long',year:'numeric'}).toUpperCase()));previous=month;}listing.append(eventRow(e));}
 }
 function reset(){search.value='';cs.value='';ts.value='';refresh();}
 search.addEventListener('input',refresh);cs.addEventListener('change',refresh);ts.addEventListener('change',refresh);
 append(toolbar,sl,cl,tl,B('RESET',reset,'btn btn-outline'));append(section,toolbar,results,listing);append(root,hero,section);refresh();display(root);
}
function steps(active){const n=E('div','steps');['SELECT','REVIEW','CONFIRMATION'].forEach((label,i)=>{const step=append(E('div','step'+(i===active?' active':i<active?' done':'')),E('b','','0'+(i+1)),E('span','',label));if(i===active)step.setAttribute('aria-current','step');n.append(step);});return n;}
function eventHead(e){const body=append(E('div'),E('p','eyebrow',festival(e)?'FESTIVAL / HISTORICAL ARCHIVE':'THE ASCENSION TOUR'),E('h1','',festival(e)?e.title:place(e)),append(E('div','details'),E('span','',fullDate(e.date)),E('span','',e.venue),E('span','',country(e))),E('p','status',status(e)));return append(E('div','event-heading'),body,I(emblem));}
function venueNote(e){
 const box=E('div','detail-notes');const text=festival(e)?'Carolina Rebellion festival archive.':'Venue information and official website.';
 box.append(E('p','',text+(e.venueNote?' '+e.venueNote:'')));
 if(validLink(e.venueUrl)){const a=A(festival(e)?'FESTIVAL ARCHIVE':'VENUE WEBSITE',e.venueUrl,'btn btn-outline btn-small');a.target='_blank';a.rel='noopener noreferrer';box.append(a);}return box;
}
function summary(q,next,label){
 const box=E('aside','summary'),lines=E('div');
 function update(){
  lines.replaceChildren();
  const line=(name,value,cls='')=>append(E('div','summary-line '+cls),E('span','',name),E('strong','',value));
  config.categories.forEach(c=>lines.append(line(c.title+' × '+q[c.id],money(q[c.id]*c.unitPriceCents))));
  lines.append(line('Ticket total',money(sampleTotal(q)),'total'),line('Actual charge','$0.00','charge'));
 }
 append(box,E('h3','','ORDER SUMMARY'),lines);update();
 let cta=null;if(next){cta=B(label,next);box.append(cta);}
 box.append(E('p','hint','Maximum '+config.maxTicketsPerOrder+' tickets per order.'));
 return {box,update,cta};
}
function renderEvent(e,q=blankQty(),review=false,focus=false){
 if(!e){unavailable('Event not found','The event link may be outdated.');return;}
 const page=append(E('div','shell event-page section'),crumb(festival(e)?'FESTIVAL':place(e).toUpperCase()),eventHead(e));
 if(festival(e)||e.ticketStatus!=='on-sale'){
  page.append(empty(festival(e)?'Festival organizer information':'Tickets unavailable',festival(e)?'Visit the official festival archive for event information.':'Ticket selection is currently unavailable for this event.'),venueNote(e));display(page,'events',focus);return;
 }
 page.append(steps(review?1:0));const purchase=E('div','purchase-grid');const left=E('div');
 if(!review){
  const catList=E('div','category-list'),controls=[];
  const sum=summary(q,()=>{if(validQty(q))renderEvent(e,q,true,true);},'REVIEW ORDER');
  function update(){
   for(const item of controls){const {c,minus,plus,out,quota}=item;const left=remaining(e,c);
    out.textContent=q[c.id];minus.disabled=q[c.id]===0;plus.disabled=totalQty(q)>=config.maxTicketsPerOrder||q[c.id]>=left;
    quota.textContent=left+' preview slots';
   }
   sum.update();sum.cta.disabled=!validQty(q);
  }
  for(const c of config.categories){
   const price=append(E('strong','cat-price',money(c.unitPriceCents)+' '),E('small','','USD'));
   const detail=append(E('div'),E('h3','',c.title),E('p','',c.description),price);
   const out=E('output','',0);out.setAttribute('aria-live','polite');out.setAttribute('aria-label',c.title+' quantity');
   const minus=B('−',()=>{if(q[c.id]>0){q[c.id]--;update();}},''),plus=B('+',()=>{if(totalQty(q)<config.maxTicketsPerOrder&&q[c.id]<remaining(e,c)){q[c.id]++;update();}},'');
   minus.setAttribute('aria-label','Remove '+c.title);plus.setAttribute('aria-label','Add '+c.title);
   const quota=E('span','quota');
   catList.append(append(E('article','category'),detail,append(E('div','category-right'),append(E('div','counter'),minus,out,plus),quota)));controls.push({c,minus,plus,out,quota});
  }
  append(left,append(E('div','purchase-title'),E('h2','','SELECT TICKETS'),E('p','','Choose example categories. Displayed capacities apply only to orders on this browser.')),catList);
  append(purchase,left,sum.box);update();
 }else{
  const sum=summary(q),panel=E('section','checkout-panel');
  const cb=E('input');cb.type='checkbox';const ack=append(E('label','check-ack'),cb,E('span','','I understand: Ticketing Preview · No payment or reservation.'));
  const error=E('p','msg-error');error.hidden=true;error.setAttribute('role','alert');
  const confirm=B('CREATE ORDER',()=>{
   if(!cb.checked)return;
   if(storageOK)orders=readOrders(); // refresh local sample quota
   if(!validQty(q)||config.categories.some(c=>q[c.id]>remaining(e,c))){error.textContent='Available preview capacity changed. Return to selection and adjust the quantities.';error.hidden=false;return;}
   const bytes=new Uint8Array(6);crypto.getRandomValues(bytes);
   let id='DEMO-LNBE-'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
   if(orders.some(o=>o.id===id)){error.textContent='Please try again.';error.hidden=false;return;}
   const order={id,eventId:e.id,qty:{...q},total:sampleTotal(q)};orders.unshift(order);saveOrders();
   history.replaceState(null,'',orderURL(id));renderOrder(order,true,true);
  });confirm.disabled=true;cb.addEventListener('change',()=>{confirm.disabled=!cb.checked;});
  append(panel,E('h3','','NO-PAYMENT CHECKOUT'),E('p','','Review your selection. No personal information is required.'),ack,error,confirm,B('← CHANGE SELECTION',()=>renderEvent(e,q,false,true),'btn btn-outline'));
  append(left,append(E('div','purchase-title'),E('h2','','REVIEW ORDER'),E('p','','Your actual charge is $0.00.')),panel);
  append(purchase,left,sum.box);
 }
 page.append(purchase,venueNote(e));display(page,'events',focus);
}
function ticketField(label,value){return append(E('div'),E('span','',label),E('strong','',value));}
function renderOrder(o,fresh=false,focus=false){
 if(!o){unavailable('Order not found','Orders are saved in the browser where they were created.');return;}
 const e=find(o.eventId);const page=append(E('div','shell event-page section'),crumb('TICKET PREVIEW'),steps(2));
 const block=E('div','confirmation');const title=append(E('div','confirm-title'),E('h1','',fresh?'ORDER CREATED':'YOUR TICKET'),E('p','',storageOK?'Your order is saved in this browser.':'Local storage is unavailable. This order may disappear when you reload.'));
 const ticket=E('article','ticket-paper'),body=E('div','ticket-paper-main');const fields=E('div','ticket-info-grid');
 append(fields,ticketField('SCHEDULE',fullDate(e.date)),ticketField('VENUE',e.venue),ticketField('LOCATION',place(e)+', '+country(e)),ticketField('TICKETS',config.categories.filter(c=>o.qty[c.id]).map(c=>c.title+' × '+o.qty[c.id]).join(' / ')),ticketField('TICKET TOTAL',money(o.total)),ticketField('ACTUAL CHARGE','$0.00'));
 append(body,E('span','ticket-mark','TICKETING PREVIEW'),E('h2','','THE ASCENSION TOUR'),E('h3','',place(e)),E('p','','LEAVE NOTHING BUT ECHOES · North American Tour 2017'),fields);
 const stub=append(E('div','ticket-paper-stub'),I('demo-qr.png','Ticketing Preview QR code'),E('strong','','QR PREVIEW'),E('span','serial',o.id.replace(/^DEMO-(?:LNBE|TVT)-/,'LNBE-PREVIEW-')),E('p','','Preview code'));
 append(ticket,body,stub,E('div','ticket-watermark','TICKETING PREVIEW — NOT VALID FOR ADMISSION'));
 append(block,title,ticket,append(E('div','ticket-actions'),B('PRINT TICKET',()=>window.print()),A('MY TICKETS','index.html?view=orders'),A('ALL EVENTS','index.html')));page.append(block);display(page,'order',focus);
}
function showOrders(){
 const page=append(E('div','shell section'),append(E('div','section-head'),append(E('div'),E('p','eyebrow','ORDER HISTORY'),E('h2','','MY TICKETS')),E('p','','Orders created in this browser appear here.')));
 if(!storageOK)page.append(E('p','msg-error','Local storage is unavailable; previous orders may be missing.'));
 if(!orders.length)page.append(empty('No tickets yet','Choose an available headline event to get started.'));
 else{
  const list=E('div','order-list');for(const o of orders){const e=find(o.eventId);list.append(append(E('article','order-row'),append(E('div'),E('span','order-id',o.id.replace(/^DEMO-(?:LNBE|TVT)-/,'LNBE-PREVIEW-')),E('h3','',place(e)),E('p','',fullDate(e.date)+' · '+totalQty(o.qty)+' ticket(s) · '+money(o.total)+' total'),E('p','','Actual charge: $0.00')),append(E('div','order-actions'),A('VIEW TICKET',orderURL(o.id),'btn btn-small'))));}page.append(list);
 }
 display(page,'orders');
}
function route(){
 const p=new URLSearchParams(location.search);
 if(p.get('view')==='orders')showOrders();else if(p.get('view')==='order')renderOrder(orders.find(o=>o.id===p.get('id')));else if(p.has('event'))renderEvent(find(p.get('event')));else home();
}
async function boot(){
 try{
  const [r,c]=await Promise.all([fetch('../tour-data.json'),fetch('ticket-config.json')]);
  if(!r.ok||!c.ok)throw Error('Data unavailable');
  const data=await r.json();config=await c.json();
  if(!data.tour?.fictional||!Array.isArray(data.events)||config.mode!=='demo'||config.currency!=='USD'||!Number.isInteger(config.maxTicketsPerOrder)||config.maxTicketsPerOrder<1||config.maxTicketsPerOrder>30||!Array.isArray(config.categories)||!config.categories.length||new Set(config.categories.map(c=>c.id)).size!==config.categories.length||!config.categories.every(c=>/^[a-z]+$/.test(c.id)&&Number.isSafeInteger(c.unitPriceCents)&&c.unitPriceCents>=0&&c.unitPriceCents<=1000000&&Number.isInteger(c.sampleCapacity)&&c.sampleCapacity>=0))throw Error('Invalid demonstration data');
  events=data.events.filter(e=>e.fictional===true&&/^[a-z0-9-]+$/.test(e.id)&&validDate(e.date)&&['headline','festival'].includes(e.type)).sort((a,b)=>a.date.localeCompare(b.date));
  orders=readOrders();route();window.addEventListener('popstate',route);
 }catch(err){console.error(err);unavailable('Ticketing unavailable','Open this page from the website hosting address. Check that the tour data and ticket configuration files were uploaded.');}
}
boot();
})();
