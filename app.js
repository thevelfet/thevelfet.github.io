'use strict';
const $ = (s, scope=document) => scope.querySelector(s);
const $$ = (s, scope=document) => [...scope.querySelectorAll(s)];
// Music catalog: independent of merchandise saves and the rest of the site.
(function setupDiscography(){
 const albums = Array.isArray(window.LNBE_DISCOGRAPHY) ? window.LNBE_DISCOGRAPHY : [];
 const list = $('#track-list'), search = $('#track-search'), chooser = $('#album-chooser'), select = $('#album-select');
 if (!albums.length) {
  list.textContent = 'The music catalog is temporarily unavailable.';
  $$('.music-filters button').forEach(button => button.disabled = true);
  search.disabled = true;
  return;
 }
 let album = albums.find(a=>a.id===new URLSearchParams(location.search).get('album')) || albums[0], selected = album.tracks[0]?.id || null, mode = 'all';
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
  $('#album-cover').src = album.coverPreview || album.cover;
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
  $$('.album-catalog-card').forEach(card=>card.setAttribute('aria-pressed',String(card.dataset.albumId===album.id)));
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
 // Released albums are generated from the same data as the track list.
 function changeAlbum(id, updateUrl=true){
  album=albums.find(release=>release.id===id)||albums[0];
  select.value=album.id;selected=album.tracks[0]?.id||null;mode='all';search.value='';
  fillAlbum();renderTracks();
  if(updateUrl){
   try{const url=new URL(location.href);url.searchParams.set('album',album.id);history.replaceState(null,'',url)}catch{}
  }
 }
 const catalog=$('#album-catalog');
 for(const release of albums){
  const option=element('option','',release.title);
  option.value=release.id;select.append(option);
  const card=element('button','album-catalog-card');card.type='button';card.dataset.albumId=release.id;
  const img=element('img');img.src=release.coverPreview||release.cover;img.alt='';img.loading='lazy';
  const body=element('span','album-catalog-copy');body.append(element('strong','',release.title),element('span','',releaseLabel(release.releaseDate)+' · '+release.tracks.length+' tracks'));
  card.append(img,body);card.addEventListener('click',()=>changeAlbum(release.id));catalog.append(card);
 }
 select.value=album.id;chooser.hidden=albums.length<2;
 select.addEventListener('change',()=>changeAlbum(select.value));
 const roadmap=$('#release-roadmap');
 for(const plan of window.LNBE_RELEASE_PLAN||[]){
  const card=element('article','roadmap-card');
  card.append(element('strong','',String(plan.year)),element('span','',plan.plannedTracks?plan.plannedTracks+' tracks planned':'Record planned'),element('small','','Not released'));
  roadmap.append(card);
 }
 search.addEventListener('input',()=>{if(!selected) selected=visibleTracks()[0]?.id||null;renderTracks()});
 $$('.music-filters button').forEach(button=>button.addEventListener('click',()=>{mode=button.dataset.musicFilter;selected=visibleTracks()[0]?.id||null;renderTracks()}));
 fillAlbum();renderTracks();
})();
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
$$('.gallery-item').forEach(b=>b.addEventListener('click',()=>{let img=document.createElement('img');img.className='dialog-img';img.src=b.dataset.image;img.alt=b.dataset.title;let link=document.createElement('a');link.className='button outline';link.href=b.dataset.image;link.download=b.dataset.title+'.'+(b.dataset.image.split('?')[0].split('.').pop()||'webp');link.textContent='Download artwork';openDialog(b.dataset.title,'MEDIA GALLERY',[img,link])}));

const memberDetails={
 Riven:'The rhythmic engine of the six, bringing dynamic drum patterns, expressive fills and double-kick energy to the heavier passages.',
 Zarek:'Melodic solos and technical lead passages bring contrast to the heavy guitar arrangements, from expressive melodies to progressive instrumental sections.',
 Veyron:'Clean melodies, powerful belts and moments of intensity carry the vocal arrangements. The signature white formal stage outfit distinguishes the vocal role, not creative authority.',
 Kairo:'Driving riffs, powerful chord progressions and rhythm-guitar foundations shape the weight and momentum of the band’s arrangements.',
 Drax:'Bass anchors the guitar and drum interplay, adding low-end weight, groove and rhythmic movement to the music.',
 Kaizen:'Keyboard textures, atmospheric layers and multi-instrumental arrangements help bring the progressive sound together.'
};
$$('.member-profile-open').forEach(button=>{
 const card=button.closest('.band-member-card'),name=$('h3',card).textContent;
 const role=$('.band-member-role',card).textContent;
 button.setAttribute('aria-label','View profile of '+name);
 function show(){
  const portrait=$('.band-member-portrait',card).cloneNode();portrait.className='dialog-img member-dialog-portrait';portrait.removeAttribute('loading');
  const heading=document.createElement('h3');heading.textContent=role+' · Co-founder';
  const link=document.createElement('a');link.className='button outline';link.href='gallery/index.html?filter=portraits#'+name.toLowerCase();link.textContent='View portrait gallery';
  const image=document.createElement('img');image.className='dialog-img member-dialog-group';image.src='assets/band-cathedral.webp';image.alt='All six founding members together';
  const statement='One of six equal founders. Every member participates in the project’s creative direction.';
  openDialog(name,'THE SIX FOUNDERS',[portrait,heading,memberDetails[name],statement,image,link]);
 }
 button.addEventListener('click',show);
});

const menu=$('.menu-toggle'),nav=$('#nav');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation')}
menu.addEventListener('click',()=>{const isOpen=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(isOpen));menu.setAttribute('aria-label',isOpen?'Close navigation':'Open navigation')});
$$('#nav a').forEach(a=>a.addEventListener('click',()=>closeMenu()));window.addEventListener('resize',()=>{if(innerWidth>960)closeMenu()});
const navLinks=$$('#nav a');let current='';
const sections=navLinks.map(a=>a.hash&&$(a.hash)).filter(Boolean);
function updateNavigation(){let currentId='home';for(const section of sections){if(section.getBoundingClientRect().top<=160)currentId=section.id;}
 if(current!==currentId){current=currentId;navLinks.forEach(a=>{const active=a.hash==='#'+currentId;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}}
window.addEventListener('scroll',updateNavigation,{passive:true});updateNavigation();
