/* THE VELFET — data-driven, fictional tour catalog. No actual ticket transactions. */
(() => {
 'use strict';
 const $ = (selector, root=document) => root.querySelector(selector);
 const el = (tag, cls, text) => {
  const n=document.createElement(tag); if(cls)n.className=cls;
  if(text!==undefined)n.textContent=text; return n;
 };
 const root=$('#tour');
 if(!root)return;
 const list=$('#tour-list'), pinLayer=$('#tour-map-pins'), selection=$('#tour-map-selection');
 const filterInputs=['search','country','month','type'].map(key=>$('#tour-'+key));
 const [search,country,month,type]=filterInputs;
 const dialog=$('#tour-dialog'), dialogContent=$('#tour-dialog-content');
 const fmt=(date,options)=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',...options}).format(new Date(date+'T12:00:00Z'));
 const dateValid=date=>typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&!isNaN(Date.parse(date));
 const countryName=e=>e.country==='CA'?'Canada':'USA';
 const location=e=>e.city+', '+e.regionCode;
 const typeLabel=e=>e.type==='festival'?'Festival appearance':'Headline show';
 const statusLabel=e=>({'no-listing':'Festival organizer','coming-soon':'COMING SOON','on-sale':'AVAILABLE','sold-out':'SOLD OUT','cancelled':'Cancelled'})[e.ticketStatus]||'To be announced';
 const asDate=e=>fmt(e.date,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
 let events=[], filtered=[], chosen=null, history=[], lastFocus=null;
 const getLink=e=>{const u=new URL(window.location.href);u.searchParams.set('event',e.id);u.hash='tour';return u.href;};
 const ticketPath=e=>'tickets/index.html?event='+encodeURIComponent(e.id);
 const bindTicket=(b,e)=>{
  b.href=ticketPath(e);
  b.textContent=e.type==='festival'?'EVENT INFO':'GET TICKETS';
  b.setAttribute('aria-label',(e.type==='festival'?'FESTIVAL INFORMATION — ':'GET DEMO TICKETS — ')+location(e));
  return b;
 };
 const button=(e,cls='button outline tour-ticket')=>bindTicket(el('a',cls,'GET TICKETS'),e);
 const validVenueLink=value=>{try{return new URL(value).protocol==='https:';}catch{return false;}};

 const pair=(label,value)=>{const group=el('div','tour-detail-pair');group.append(el('dt','',label),el('dd','',value));return group;};
 function openDetails(e){
  lastFocus=document.activeElement; dialogContent.replaceChildren();
  const heading=el('h2','tour-dialog-title',location(e));heading.id='tour-dialog-title';
  const meta=el('p','eyebrow',e.title.toUpperCase());
  const warning=el('p','tour-ticket-notice','2016–2017 story timeline · No actual THE VELFET tickets are offered.');
  const details=el('dl','tour-detail-grid');
  details.append(pair('Date',asDate(e)),pair('Country',countryName(e)),pair('Venue',e.venue||'To be announced'),pair('Performance',e.stageRole||typeLabel(e)),pair('Event type',typeLabel(e)),pair('Timeline ticket status',statusLabel(e)));
  const ticketBox=el('div','tour-ticket-box');
  ticketBox.append(el('h3','','Ticket information'),el('p','',e.type==='festival'?'View the historical festival archive for information about Carolina Rebellion. The archive does not list a real THE VELFET appearance.':'Visit the venue’s official website or current event calendar for information about the location. There is no listing for this THE VELFET date.'));
  if(e.venueNote)ticketBox.append(el('p','micro',e.venueNote));
  if(validVenueLink(e.venueUrl)){
   const venueLink=el('a','button outline tour-venue-link',e.venueLinkLabel||'Venue information');
   venueLink.href=e.venueUrl;venueLink.target='_blank';venueLink.rel='noopener noreferrer';
   ticketBox.append(venueLink);
  }
  const actions=el('div','tour-dialog-actions');
  const copy=el('button','button outline','Copy event link');copy.type='button';
  const back=el('button','button primary','Back to tour');back.type='button';back.addEventListener('click',()=>dialog.close());
  const message=el('p','micro tour-copy-status');message.setAttribute('role','status');
  copy.addEventListener('click',async()=>{
   try{await navigator.clipboard.writeText(getLink(e));message.textContent='Event link copied.';}
   catch{
    message.textContent='Copy this event link:';
    let field=$('.tour-copy-field',dialogContent);
    if(!field){field=el('input','tour-copy-field');field.readOnly=true;field.setAttribute('aria-label','Event link');message.after(field);}
    field.value=getLink(e);field.focus();field.select();
   }
  });
  actions.append(button(e,'button primary tour-ticket'),copy,back);
  dialogContent.append(meta,heading,warning,details,ticketBox,actions,message);
  if(!dialog.open)dialog.showModal();
  $('.tour-dialog-close').focus();
 }
 $('.tour-dialog-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>{if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});});
 function card(e){
  const row=el('article','tour-date-row'+(e.type==='festival'?' tour-date-festival':''));
  const date=el('time','tour-date-block');date.dateTime=e.date;
  date.append(el('span','tour-date-month',fmt(e.date,{month:'short'}).toUpperCase()),el('strong','tour-date-day',fmt(e.date,{day:'2-digit'})),el('span','tour-date-weekday',fmt(e.date,{weekday:'short'}).toUpperCase()));
  const info=el('div','tour-date-info');
  info.append(el('h4','',location(e)),el('p','tour-date-sub',e.type==='festival'?e.title:e.region+', '+countryName(e)),el('p','micro',e.venue||'Venue TBA'));
  const tag=el('div','tour-date-type');
  tag.append(el('span','tour-type-label',typeLabel(e)),el('span','tour-ticket-status status-'+e.ticketStatus,statusLabel(e)));
  row.append(date,info,tag,button(e)); return row;
 }
 function drawList(){
  list.replaceChildren();
  if(!filtered.length){const msg=el('div','tour-empty');msg.append(el('h4','','No matching shows'),el('p','','Try a different city or reset the filters.'));const reset=el('button','button outline','Clear filters');reset.type='button';reset.onclick=resetFilters;msg.append(reset);list.append(msg);return;}
  let prev='';
  for(const e of filtered){
   const m=e.date.slice(0,7);
   if(m!==prev){list.append(el('h4','tour-month-heading',fmt(e.date,{month:'long',year:'numeric'})));prev=m;}
   list.append(card(e));
  }
 }
 // Schematic map, using longitude/latitude projection; coastlines are intentionally simplified.
 const canvas=$('#tour-map-canvas'),ctx=canvas.getContext('2d');
 const W=900,H=470;
 const project=(lon,lat)=>[(lon+130)/66*W,(53-lat)/28*H];
 const outline=[[-130,53],[-130,49],[-125,48],[-124.1,41.8],[-122.5,38],[-120.2,34.6],[-117.1,32.6],[-114.7,32.7],[-111,31.3],[-108.2,31.3],[-106.5,31.8],[-104.5,29.4],[-100,28.2],[-97.1,25.9],[-97.4,27.9],[-95.4,29.4],[-92.4,29.5],[-89.2,29],[-88.5,30.2],[-85.3,29.8],[-83.2,28.9],[-82.5,26],[-80,25.5],[-80.1,28.8],[-81.1,31],[-80.5,32.2],[-78.6,33.9],[-76.3,35.4],[-75.7,37.3],[-75,39],[-74,40.6],[-71.4,41.5],[-70.4,43],[-67,44.8],[-66,46],[-64,47],[-64,53]];
 const greatLakes=[
  [[-93,48.9],[-89,48.5],[-86,47.5],[-86.7,46.5],[-90,46.6],[-92.7,47.7]],
  [[-87.7,45.9],[-86,45.7],[-86.1,43],[-87.1,41.7],[-87.9,42.6]],
  [[-84.8,46.2],[-82,45.8],[-81.7,44.7],[-82.6,43.3],[-84,43.8]],
  [[-83.4,42.2],[-81,42.6],[-78.4,42.8],[-79.1,41.9],[-81.8,41.4]],
  [[-79.8,43.7],[-76.2,44.2],[-76,43.4],[-78.2,43.1]]
 ];
 function path(coords,close=false){ctx.beginPath();coords.forEach(([lon,lat],i)=>{const [x,y]=project(lon,lat);i?ctx.lineTo(x,y):ctx.moveTo(x,y);});if(close)ctx.closePath();}
 function mapText(label,lon,lat){const [x,y]=project(lon,lat); ctx.fillText(label,x,y);}
 // Slight pin offsets keep dense Northeast and California stops tappable. Leader lines show exact locations.
 const offsets={'san-francisco':[-17,0],'sacramento':[14,-17],'los-angeles':[-13,-8],'san-diego':[10,11],'washington-dc':[-18,14],'philadelphia':[0,-3],'new-york':[19,1],'boston':[10,-14],'montreal':[8,-13],'toronto':[4,-13],'detroit':[-10,3]};
 function mapPinPosition(e){const [x,y]=project(e.lon,e.lat);const [dx,dy]=offsets[e.id]||[0,0];return [x+dx,y+dy];}
 function drawMap(){
  ctx.clearRect(0,0,W,H);ctx.fillStyle='#171014';ctx.fillRect(0,0,W,H);
  path(outline,true);ctx.fillStyle='#30272c';ctx.fill();ctx.strokeStyle='#5c4e55';ctx.lineWidth=1.2;ctx.stroke();
  for(const lake of greatLakes){path(lake,true);ctx.fillStyle='#171014';ctx.fill();ctx.strokeStyle='#62545a';ctx.stroke();}
  ctx.setLineDash([4,5]);ctx.strokeStyle='#79646d';ctx.lineWidth=1;
  path([[-124,49],[-95,49],[-89,48],[-84.8,46],[-82.5,43.3],[-79,43.5],[-75,45],[-67,45]]);ctx.stroke();
  ctx.setLineDash([]);ctx.fillStyle='#b7a8af';ctx.font='600 13px system-ui';ctx.textAlign='center';
  mapText('CANADA',-104,51);mapText('UNITED STATES',-102,43.5);
  ctx.font='italic 12px system-ui';ctx.fillStyle='#9d8792';
  mapText('Pacific Ocean',-125,29);mapText('Atlantic Ocean',-69,34);mapText('Gulf of Mexico',-88.5,26.7);
  if(events.length){
   path(events.map(e=>[e.lon,e.lat]));ctx.strokeStyle='#a65f78';ctx.lineWidth=2;ctx.setLineDash([7,5]);ctx.stroke();ctx.setLineDash([]);
  }
  const allowed=new Set(filtered.map(e=>e.id));pinLayer.replaceChildren();
  for(const e of events){
   if(!allowed.has(e.id))continue;
   const [x,y]=project(e.lon,e.lat),[px,py]=mapPinPosition(e);
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(px,py);ctx.strokeStyle='#ce95a7';ctx.lineWidth=1;ctx.stroke();
   ctx.beginPath();ctx.arc(x,y,2.2,0,Math.PI*2);ctx.fillStyle='#e3bac8';ctx.fill();
   const b=el('button','tour-map-pin'+(e.type==='festival'?' festival-pin':'')+(chosen?.id===e.id?' selected':''),String(e.order));b.type='button';
   b.style.left=(px/W*100)+'%';b.style.top=(py/H*100)+'%';
   b.setAttribute('aria-label','Stop '+e.order+': '+location(e)+', '+asDate(e));
   b.setAttribute('aria-pressed',String(chosen?.id===e.id));b.title=location(e)+' · '+fmt(e.date,{month:'short',day:'numeric'});
   b.onclick=()=>{chosen=e;drawSelection();for(const pin of pinLayer.querySelectorAll('button')){const active=pin===b;pin.classList.toggle('selected',active);pin.setAttribute('aria-pressed',String(active));}};
   pinLayer.append(b);
  }
 }
 function drawSelection(){
  selection.replaceChildren();
  if(!chosen){selection.append(el('p','micro','No stops match the current filters.'));return;}
  const info=el('div','tour-map-stop');
  info.append(el('strong','',chosen.order+'. '+location(chosen)),el('p','micro',asDate(chosen)+' · '+typeLabel(chosen)));
  selection.append(info,button(chosen));
 }
 function applyFilters(){
  const q=search.value.trim().toLowerCase();
  filtered=events.filter(e=>(country.value==='all'||country.value===e.country)&&(month.value==='all'||e.date.slice(5,7)===month.value)&&(type.value==='all'||type.value===e.type)&&(!q||[e.title,e.city,e.region,e.regionCode,countryName(e),e.venue].filter(Boolean).join(' ').toLowerCase().includes(q)));
  if(!filtered.some(e=>e.id===chosen?.id))chosen=filtered[0]||null;
  $('#tour-results').textContent=filtered.length+' of '+events.length+' dates';
  drawList();drawMap();drawSelection();
 }
 function resetFilters(){search.value='';country.value=month.value=type.value='all';applyFilters();}
 function drawHistory(){
  const archive=$('#tour-history-list');archive.replaceChildren();
  for(const e of history){
   const item=el('article','tour-history-item');const info=el('div');
   info.append(el('h4','',e.title),el('p','',e.description));
   item.append(el('span','tour-history-year',String(e.year)),info);archive.append(item);
  }
  if(!history.length)archive.append(el('p','','No archived performances yet.'));
 }
 async function init(){
  try{
   const response=await fetch('tour-data.json',{cache:'no-cache'});if(!response.ok)throw new Error('Unavailable');
   const data=await response.json();
   if(!Array.isArray(data.events)||!Array.isArray(data.history))throw new Error('Invalid data');
   const ids=new Set();events=data.events.filter(e=>{
    if(!e||typeof e.venue!=='string'||!validVenueLink(e.venueUrl)||typeof e.id!=='string'||!/^[a-z0-9-]+$/.test(e.id)||ids.has(e.id)||!dateValid(e.date)||typeof e.city!=='string'||typeof e.title!=='string'||!['US','CA'].includes(e.country)||!['headline','festival'].includes(e.type)||!Number.isFinite(e.lat)||!Number.isFinite(e.lon)||e.fictional!==true)return false;
    ids.add(e.id);return true;
   }).sort((a,b)=>a.date.localeCompare(b.date));
   history=data.history.filter(e=>e&&Number.isInteger(e.year)&&typeof e.title==='string'&&typeof e.description==='string');
   if(!events.length)throw new Error('No events');
   filterInputs.forEach((n,i)=>n.addEventListener(i===0?'input':'change',applyFilters));
   $('#tour-reset').addEventListener('click',resetFilters);
   const festival=events.find(e=>e.type==='festival');
   if(festival){bindTicket($('#tour-festival-ticket'),festival);}
   applyFilters();drawHistory();
   const eventId=new URLSearchParams(window.location.search).get('event');
   const linked=events.find(e=>e.id===eventId);if(linked)window.location.replace(ticketPath(linked));
  }catch(error){
   console.warn('Tour catalog:',error);
   $('#tour-results').textContent='Tour dates are temporarily unavailable.';
   list.replaceChildren(el('p','tour-empty','Please reload the page to try again.'));
   filterInputs.forEach(n=>n.disabled=true);$('#tour-reset').disabled=true;
   $('#tour-history-list').textContent='Archive temporarily unavailable.';
  }
 }
 init();
})();
