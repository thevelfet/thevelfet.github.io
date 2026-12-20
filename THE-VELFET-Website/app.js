'use strict';
const $ = (s, scope=document) => scope.querySelector(s);
const $$ = (s, scope=document) => [...scope.querySelectorAll(s)];
const tracks = [
 ['Beautiful Chaos','Title track','The central contrast of the debut era: beauty and disorder, held together by the energy of rock.'],
 ['Something About You','Track 02','Inspired by the warmth of seeing someone special even before a conversation has happened.'],
 ['IF That Were Us','Track 03','An emotional song about seeing a couple together and imagining that same closeness with someone you admire.'],
 ['Watch Me Rise','Track 04','A title that evokes determination, momentum and rising to a challenge.'],
 ['These Are the Days','Track 05','A reflective title about the moments that make up our lives.'],
 ['TiMe','Track 06','A guitar-forward track with a distinctive capitalization, and a focus on the force of the instrumentation.'],
 ['When Life Was Simple','Track 07','A nostalgic title that looks back on simpler times.'],
 ['Mr. Perfect','Track 08','A fierce, satirical song, with a heavy instrumental sound that reinforces the criticism in its theme.'],
 ['Cosmic Silence','Track 09','An atmospheric title evoking stillness and distance.'],
 ['Written in Stone','Track 10','One of the standout songs of the debut project, with its ending refined for the final release.'],
 ['TiMe (Another)','Bonus version','An alternate version of TiMe, retained as the closing track because both versions brought something different to the album.']
];
let selected=0; 
const trackList = $('#track-list'), detail=$('#track-detail');
function renderTracks(){
 const query=$('#track-search').value.trim().toLowerCase();
 const indices=tracks.map((_,i)=>i).filter(i=>tracks[i][0].toLowerCase().includes(query));
 trackList.replaceChildren();
 if (!indices.length){ const p=document.createElement('p');p.className='empty';p.textContent='No matching tracks.';trackList.append(p); }
 for(const i of indices){
  const b=document.createElement('button');b.className='track'+(i===selected?' selected':'');b.type='button';b.dataset.track=i;b.setAttribute('aria-pressed',String(i===selected));
  const num=document.createElement('span');num.className='track-num';num.textContent=String(i+1).padStart(2,'0');
  const name=document.createElement('span');name.className='track-name';name.textContent=tracks[i][0];
  const mark=document.createElement('span');mark.className='track-mark';mark.textContent=i===10?'Bonus version':i===selected?'Selected':'Details';
  b.append(num,name,mark);b.addEventListener('click',()=>{selected=i;renderTracks(); $('[data-track="'+i+'"]').focus({preventScroll:true});});trackList.append(b);
 }
 const title=document.createElement('strong');title.textContent=tracks[selected][0];const desc=document.createElement('p');desc.textContent=tracks[selected][2];detail.replaceChildren(title,desc);
}
$('#track-search').addEventListener('input',()=>{const q=$('#track-search').value.trim().toLowerCase();const first=tracks.findIndex(t=>t[0].toLowerCase().includes(q));if(first!==-1&&!tracks[selected][0].toLowerCase().includes(q))selected=first;renderTracks()});
renderTracks();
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
 album:['Beautiful Chaos is here.','MUSIC · ALBUM',['The first THE VELFET album brings 11 tracks together, including a bonus alternate version of TiMe. The record moves between powerful hard rock, expressive melodies and progressive instrumental elements.','The album release belongs to the fictional band timeline of 18 December 2012. The project artwork and full tracklist are available in the Music section. Official audio links will be added when provided.']],
 community:['Welcome to TvT Brotherhood.','COMMUNITY',['TvT Brotherhood is our global fan community. It brings together music discussion, fan art, official announcements, and regional spaces such as Brotherhood Indonesia.','The Discord community has been set up as part of the project. Its official invitation will be added here once supplied.']],
 identity:['The silver wings of TvT.','IDENTITY',['Burgundy red and silver define the visual identity of THE VELFET. The emblem brings together a winged shield, the TvT monogram and a knot that represents the bond of the Brotherhood.','The floral symbol and crossed-fingers greeting represent beauty and connection. The signature stage look is formal clothing in white for the vocalist and black for the other members.']]
};
$$('[data-news]').forEach(b=>b.addEventListener('click',()=>{const [t,c,p]=news[b.dataset.news];openDialog(t,c,p)}));
$('#discord-info').addEventListener('click',()=>openDialog('TvT Brotherhood on Discord','COMMUNITY',['The Brotherhood server is the space for news, music discussions, fan art, and global or country-specific community channels.','An official Discord invite URL has not been added to this website yet.']));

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
