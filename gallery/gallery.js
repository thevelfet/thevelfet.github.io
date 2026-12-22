'use strict';
(()=>{
const records=[
 ['cathedral','group','Cathedral session','band-cathedral.webp'],
 ['corridor','group','Brick corridor','band-corridor.webp'],
 ['lobby','group','Lobby session','band-lobby.webp'],
 ['backstage','group','Backstage','band-backstage.webp'],
 ['riven','portraits','Riven · Drums','member-riven.webp'],
 ['zarek','portraits','Zarek · Lead guitar','member-zarek.webp'],
 ['veyron','portraits','Veyron · Lead vocals','member-veyron.webp'],
 ['kairo','portraits','Kairo · Rhythm guitar','member-kairo.webp'],
 ['drax','portraits','Drax · Bass','member-drax.webp'],
 ['kaizen','portraits','Kaizen · Keys / Multi-instrumentalist','member-kaizen.webp'],
 ['beautiful-chaos','artwork','Beautiful Chaos','beautiful-chaos.webp','beautiful-chaos.png'],
 ['echo-sigil','artwork','Echo Sigil','echo-sigil.png'],
 ['fallen-angel','artwork','The Fallen Angel','fallen-angel.webp'],
 ['lookbook','merchandise','Collection lookbook','echo-lookbook.webp'],
 ['apparel','merchandise','Apparel designs','products/collections.webp'],
 ['accessories','merchandise','Accessories & collectibles','products/accessories.webp'],
 ['crest','merchandise','Crest designs','products/crest.webp'],
].map(([id,category,title,src,download])=>({id,category,title,src:'../assets/'+src,download:'../assets/'+(download||src)}));
const $=s=>document.querySelector(s), filters=[...document.querySelectorAll('[data-category]')];
const categories={group:'Band artwork',portraits:'Character portrait',artwork:'Artwork',merchandise:'Merchandise design'};
const grid=$('#full-gallery-grid'),dialog=$('#gallery-dialog');
let filter=new URLSearchParams(location.search).get('filter')||'all', active=null,lastFocus;
if(!filters.some(b=>b.dataset.category===filter))filter='all';
function visible(){return records.filter(r=>filter==='all'||r.category===filter)}
function render(){
 const items=visible();
 filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===filter)));
 $('#gallery-count').textContent=items.length+' images';
 grid.replaceChildren(...items.map(r=>{
  const button=document.createElement('button');button.type='button';button.className='gallery-tile tile-'+r.category;button.id=r.id;
  const img=document.createElement('img');img.src=r.src;img.alt=r.title;img.loading='lazy';
  const title=document.createElement('strong');title.textContent=r.title;
  const category=document.createElement('small');category.textContent=categories[r.category];
  button.append(img,title,category);button.addEventListener('click',()=>open(r));return button;
 }));
}
function open(record){
 active=record;
 if(!dialog.open){lastFocus=document.activeElement;dialog.showModal();document.body.style.overflow='hidden'}
 $('#gallery-dialog-title').textContent=record.title;
 const img=$('#gallery-dialog-image');img.src=record.download;img.alt=record.title;
 const download=$('#gallery-download');download.href=record.download;download.download='LnBe-'+record.id+'.'+record.download.split('.').pop();
 const items=visible();$('#gallery-dialog-count').textContent=(items.indexOf(record)+1)+' / '+items.length;
 $('#gallery-prev').disabled=items.length<2;$('#gallery-next').disabled=items.length<2;
}
function step(delta){const items=visible();if(active&&items.length>1)open(items[(items.indexOf(active)+delta+items.length)%items.length])}
filters.forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.category;render();try{const u=new URL(location.href);u.searchParams.set('filter',filter);u.hash='';history.replaceState(null,'',u)}catch{}}));
$('#gallery-prev').addEventListener('click',()=>step(-1));$('#gallery-next').addEventListener('click',()=>step(1));
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{document.body.style.overflow='';lastFocus?.focus({preventScroll:true})});
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}else if(e.key==='ArrowRight'){e.preventDefault();step(1)}});
dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()});
render();
const target=records.find(r=>'#'+r.id===location.hash);
if(target&&visible().includes(target)){requestAnimationFrame(()=>document.getElementById(target.id)?.scrollIntoView({block:'center'}))}
})();
