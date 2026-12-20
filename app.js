'use strict';
const $ = (s, scope=document) => scope.querySelector(s);
const $$ = (s, scope=document) => [...scope.querySelectorAll(s)];
// Music catalog: independent of merchandise saves and the rest of the site.
(function setupDiscography(){
 const albums = Array.isArray(window.TVT_DISCOGRAPHY) ? window.TVT_DISCOGRAPHY : [];
 const list = $('#track-list'), search = $('#track-search'), chooser = $('#album-chooser'), select = $('#album-select');
 if (!albums.length) {
  list.textContent = 'The music catalog is temporarily unavailable.';
  $$('.music-filters button').forEach(button => button.disabled = true);
  search.disabled = true;
  return;
 }
 let album = albums[0], selected = album.tracks[0]?.id || null, mode = 'all';
 let favorites = new Set();
 const storageKey = 'tvt-music-favorites-v1';
 try {
  const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if(Array.isArray(data)) favorites = new Set(data.filter(value => typeof value === 'string'));
 } catch {}
 const trackKey = track => album.id + ':' + track.id;
 const element = (tag, className, text) => {
  const node = document.createElement(tag);
  if(className) node.className = className;
  if(text !== undefined) node.textContent = text;
  return node;
 };
 const releaseLabel = date => {
  const parsed = new Date(date + 'T12:00:00Z');
  return Number.isNaN(parsed.getTime()) ? 'Release date TBA' : new Intl.DateTimeFormat('en-GB', {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(parsed);
 };
 function fillAlbum(){
  $('#album-cover').src = album.cover;
  $('#album-cover').alt = album.coverAlt || album.title + ' cover artwork';
  $('#album-title').textContent = album.title;
  $('#album-type').textContent = album.type;
  $('#album-meta').textContent = releaseLabel(album.releaseDate) + ' · ' + album.tracks.length + (album.tracks.length===1?' track':' tracks');
  $('#album-description').textContent = album.description;
  $('#album-download').href = album.cover;
  $('#album-download').download = album.title + ' - cover.' + (album.cover.split('.').pop() || 'webp');
  $('#album-genres').replaceChildren(...(album.genres || []).map(genre => element('span','album-genre',genre)));
  $('#track-count').textContent = album.tracks.length + (album.tracks.length===1?' track':' tracks') + (album.tracks.some(t=>t.bonus)?' · includes bonus track':'');
  renderFeatured();
 }
 function renderFeatured(){
  const featured = album.tracks.filter(track => track.featured);
  const container = $('#featured-tracks');
  $('#featured-section').hidden = !featured.length;
  container.replaceChildren();
  for(const track of featured){
   const button = element('button','featured-track');
   button.type='button';
   button.append(element('span','featured-track-title',track.title), element('span','featured-track-theme',track.theme || 'Featured track'));
   button.addEventListener('click',()=>{
    selected=track.id; mode='all'; search.value=''; renderTracks();
    const target = [...list.querySelectorAll('[data-track-id]')].find(node=>node.dataset.trackId===track.id);
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
   });
   container.append(button);
  }
 }
 function visibleTracks(){
  const query = search.value.trim().toLowerCase();
  return album.tracks.filter(track => {
   const searchable = [track.title,track.theme,track.description].filter(Boolean).join(' ').toLowerCase();
   return (!query || searchable.includes(query)) && (mode==='all' || (mode==='featured' && track.featured) || (mode==='favorites' && favorites.has(trackKey(track))));
  });
 }
 function updateFilterUI(count){
  $$('.music-filters button').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.musicFilter===mode)));
  $('#music-favorite-count').textContent = String(album.tracks.filter(t=>favorites.has(trackKey(t))).length);
  $('#music-results').textContent = count === album.tracks.length ? '' : count + ' of ' + album.tracks.length + ' tracks';
 }
 function renderTracks(){
  const visible = visibleTracks();
  if(selected && !visible.some(t=>t.id===selected)) selected = visible[0]?.id || null;
  updateFilterUI(visible.length);
  list.replaceChildren();
  if(!visible.length){
   list.append(element('p','empty',mode==='favorites' && !search.value.trim() ? 'No favorites yet. Save a track using the heart button.' : 'No matching tracks. Try another search or filter.'));
   return;
  }
  for(const track of visible){
   const i=album.tracks.indexOf(track), expanded=selected===track.id, isFavorite=favorites.has(trackKey(track));
   const item=element('article','music-track-item'+(expanded?' is-expanded':''));
   const row=element('div','music-track-row');
   const main=element('button','music-track-main');
   main.type='button'; main.dataset.trackId=track.id;
   main.setAttribute('aria-expanded',String(expanded));
   const detailsId='music-detail-'+album.id+'-'+track.id;
   main.setAttribute('aria-controls',detailsId);
   const num=element('span','music-track-number',String(i+1).padStart(2,'0'));
   const info=element('span','music-track-info');
   info.append(element('span','music-track-title',track.title));
   const note=[track.bonus?'Bonus version':'', track.duration||''].filter(Boolean).join(' · ');
   if(note) info.append(element('span','music-track-caption',note));
   const chevron=element('span','music-track-chevron',expanded?'−':'+');
   chevron.setAttribute('aria-hidden','true');
   main.append(num,info,chevron);
   main.addEventListener('click',()=>{
    selected=expanded?null:track.id;
    renderTracks();
    [...list.querySelectorAll('[data-track-id]')].find(b=>b.dataset.trackId===track.id)?.focus({preventScroll:true});
   });
   const favorite=element('button','music-favorite'+(isFavorite?' is-favorite':''),isFavorite?'♥':'♡');
   favorite.type='button';favorite.dataset.favoriteId=track.id;
   favorite.setAttribute('aria-label',(isFavorite?'Remove from favorites: ':'Add to favorites: ')+track.title);
   favorite.setAttribute('aria-pressed',String(isFavorite));
   favorite.addEventListener('click',()=>{
    const key=trackKey(track);
    if(favorites.has(key)) favorites.delete(key); else favorites.add(key);
    try{localStorage.setItem(storageKey,JSON.stringify([...favorites]))}catch{}
    renderTracks();
    const next=[...list.querySelectorAll('[data-favorite-id]')].find(b=>b.dataset.favoriteId===track.id);
    if(next)next.focus({preventScroll:true});
    else $('.music-filters [data-music-filter="favorites"]').focus({preventScroll:true});
   });
   row.append(main,favorite); item.append(row);
   const details=element('div','music-track-details');
   details.id=detailsId;details.hidden=!expanded;
   if(track.theme) details.append(element('span','music-theme',track.theme));
   details.append(element('p','',track.description || 'Track details are not available yet.'));
   item.append(details);list.append(item);
  }
 }
 // The selector is displayed only when the catalog has more than one release.
 for(const release of albums){
  const option=element('option','',release.title);
  option.value=release.id;select.append(option);
 }
 chooser.hidden=albums.length<2;
 select.addEventListener('change',()=>{
  album=albums.find(release=>release.id===select.value)||albums[0];
  selected=album.tracks[0]?.id||null;mode='all';search.value='';
  fillAlbum();renderTracks();
 });
 search.addEventListener('input',()=>{if(!selected) selected=visibleTracks()[0]?.id||null;renderTracks()});
 $$('.music-filters button').forEach(button=>button.addEventListener('click',()=>{mode=button.dataset.musicFilter;selected=visibleTracks()[0]?.id||null;renderTracks()}));
 fillAlbum();renderTracks();
})();
const members = [
 ['Zarek','Lead Guitar','Melodic solos and technical lead passages.'],
 ['Kairo','Rhythm Guitar','Riffs, chord progressions and the foundation of the guitar sound.'],
 ['Drax','Bass','Low-end weight, groove and rhythmic support.'],
 ['Riven','Drums','Dynamic live drums, fills and driving rhythms.'],
 ['Kaizen','Keys / Multi-instrumentalist','Atmosphere, keyboard textures and arrangement support.']
];
for(const [name,role,bio] of members){
 const a=document.createElement('article');a.className='member';const mon=document.createElement('div');mon.className='member-monogram';mon.setAttribute('aria-hidden','true');mon.textContent=name[0];const body=document.createElement('div');const r=document.createElement('div');r.className='role';r.textContent=role;const h=document.createElement('h3');h.textContent=name;const p=document.createElement('p');p.textContent=bio;body.append(r,h,p);a.append(mon,body);$('#member-list').append(a);
}
const dialog=$('#dialog'), dialogContent=$('#dialog-content');
let lastFocus;
function openDialog(title,category,content){
 lastFocus=document.activeElement;dialogContent.replaceChildren();const label=document.createElement('p');label.className='eyebrow';label.textContent=category;const h=document.createElement('h2');h.id='dialog-title';h.textContent=title;dialogContent.append(label,h);
 for (const item of content){if (typeof item==='string'){let p=document.createElement('p');p.textContent=item;dialogContent.append(p)} else dialogContent.append(item);}
 if(!dialog.open)dialog.showModal();document.body.style.overflow='hidden';
}
$('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{document.body.style.overflow='';lastFocus?.focus({preventScroll:true});});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
const news={
 album:['Beautiful Chaos is here.','MUSIC · ALBUM',['The first THE VELFET album brings 11 tracks together, including a bonus alternate version of TiMe. The record moves between powerful hard rock, expressive melodies and progressive instrumental elements.','The album release belongs to the fictional band timeline of 18 December 2012. The project artwork and full tracklist are available in the Music section. Visit the official Suno artist profile in the Music section to listen to the releases.']],
 community:['Welcome to TvT Brotherhood.','COMMUNITY',['TvT Brotherhood is our global fan community. It brings together music discussion, fan art, official announcements, and regional spaces such as Brotherhood Indonesia.','Join the community using the official Discord link in the Brotherhood section.']],
 identity:['The silver wings of TvT.','IDENTITY',['Burgundy red and silver define the visual identity of THE VELFET. The emblem brings together a winged shield, the TvT monogram and a knot that represents the bond of the Brotherhood.','The floral symbol and crossed-fingers greeting represent beauty and connection. The signature stage look is formal clothing in white for the vocalist and black for the other members.']]
};
$$('[data-news]').forEach(b=>b.addEventListener('click',()=>{const [t,c,p]=news[b.dataset.news];openDialog(t,c,p)}));

const products=[
 {id:'tee',name:'Silver Wings T-shirt',category:'apparel',label:'Apparel',visual:'tee',description:'A proposed black T-shirt featuring the silver TvT winged emblem. The design follows the formal, monochrome side of the band’s identity.'},
 {id:'poster',name:'Beautiful Chaos Art Print',category:'collectibles',label:'Collectibles',visual:'poster',description:'A proposed album-art print with the debut era’s stone statue, red roses and moonlit ruins.'},
 {id:'pick',name:'Burgundy Guitar Pick',category:'accessories',label:'Accessories',visual:'pick',description:'A concept guitar pick in deep burgundy with a silver TvT monogram.'},
 {id:'patch',name:'Brotherhood Crest Patch',category:'accessories',label:'Accessories',visual:'patch',description:'A proposed circular patch featuring the official burgundy and silver crest.'}
];
let saved = new Set();try{const data=JSON.parse(localStorage.getItem('tvt-saved')||'[]');if(Array.isArray(data))saved=new Set(data.filter(id=>products.some(p=>p.id===id)))}catch{}
let filter='all',savedOnly=false;
let toastTimer;function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),2500)}
function productVisual(product){
 const box=document.createElement('div');box.className='product-visual';box.setAttribute('aria-hidden','true');
 if(product.visual==='tee'){const v=document.createElement('div');v.className='product-tee';const i=document.createElement('img');i.src='assets/tvt-crest.webp';i.alt='';v.append(i);box.append(v)}
 if(product.visual==='poster'){const i=document.createElement('img');i.className='product-print';i.src='assets/beautiful-chaos.webp';i.alt='';box.append(i)}
 if(product.visual==='pick'){const v=document.createElement('div');v.className='product-pick';v.textContent='TvT';box.append(v)}
 if(product.visual==='patch'){const v=document.createElement('div');v.className='product-patch';const i=document.createElement('img');i.src='assets/tvt-identity.webp';i.alt='';v.append(i);box.append(v)}
 return box;
}
function toggleSave(id){if(saved.has(id)){saved.delete(id);toast('Removed from saved items')}else{saved.add(id);toast('Saved to your favorites')}try{localStorage.setItem('tvt-saved',JSON.stringify([...saved]))}catch{}renderCatalog();const target=$('[data-save="'+id+'"]');target?.focus({preventScroll:true});}
function renderCatalog(){
 const catalog=$('#catalog');catalog.replaceChildren();$('#saved-count').textContent=saved.size;$('#saved-toggle').setAttribute('aria-pressed',String(savedOnly));
 $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
 const visible=products.filter(p=>(filter==='all'||p.category===filter)&&(!savedOnly||saved.has(p.id)));
 if(!visible.length){const p=document.createElement('p');p.className='empty';p.style.gridColumn='1 / -1';p.textContent='No matching items. Try another category or turn off Saved.';catalog.append(p);return}
 for(const p of visible){
  const a=document.createElement('article');a.className='product';a.append(productVisual(p));
  const heart=document.createElement('button');heart.className='heart'+(saved.has(p.id)?' saved':'');heart.type='button';heart.dataset.save=p.id;heart.textContent=saved.has(p.id)?'♥':'♡';heart.setAttribute('aria-label',(saved.has(p.id)?'Remove from saved: ':'Save ')+p.name);heart.setAttribute('aria-pressed',String(saved.has(p.id)));heart.addEventListener('click',()=>toggleSave(p.id));a.append(heart);
  const meta=document.createElement('div');meta.className='product-meta';const label=document.createElement('span');label.textContent=p.label+' · Concept';const title=document.createElement('h3');title.textContent=p.name;const button=document.createElement('button');button.type='button';button.textContent='View concept';button.addEventListener('click',()=>openDialog(p.name,'MERCHANDISE CONCEPT',[productVisual(p),p.description,'This is a design preview only. The item is not currently available for purchase.']));meta.append(label,title,button);a.append(meta);catalog.append(a);
 }
}
$$('.filters button').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;renderCatalog()}));$('#saved-toggle').addEventListener('click',()=>{savedOnly=!savedOnly;renderCatalog()});renderCatalog();
$$('.gallery-item').forEach(b=>b.addEventListener('click',()=>{let img=document.createElement('img');img.className='dialog-img';img.src=b.dataset.image;img.alt=b.dataset.title;let link=document.createElement('a');link.className='button outline';link.href=b.dataset.image;link.download=b.dataset.title+'.webp';link.textContent='Download artwork';openDialog(b.dataset.title,'MEDIA GALLERY',[img,link])}));
const menu=$('.menu-toggle'),nav=$('#nav');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation')}
menu.addEventListener('click',()=>{const isOpen=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(isOpen));menu.setAttribute('aria-label',isOpen?'Close navigation':'Open navigation')});
$$('#nav a').forEach(a=>a.addEventListener('click',()=>closeMenu()));window.addEventListener('resize',()=>{if(innerWidth>800)closeMenu()});
const navLinks=$$('#nav a');let current='';
const sections=navLinks.map(a=>$(a.hash));
function updateNavigation(){let currentId='home';for(const section of sections){if(section.getBoundingClientRect().top<=160)currentId=section.id;}
 if(current!==currentId){current=currentId;navLinks.forEach(a=>{const active=a.hash==='#'+currentId;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}}
window.addEventListener('scroll',updateNavigation,{passive:true});updateNavigation();
