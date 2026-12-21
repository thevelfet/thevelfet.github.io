(function(){
'use strict';
const S=window.LNBE_SHOP,{el,button,link,frame,stampHeart}=window.LNBE_UI;
const catalog=document.getElementById('catalog'),savedCount=document.getElementById('saved-count'),savedToggle=document.getElementById('saved-toggle'),filterButtons=[...document.querySelectorAll('#merch .filters button')];
let filter='all',savedOnly=false,saved=S.savedIds(),toastTimer;
const featured=['tee','deathwing-tee','brotherhood-hoodie','ascension-tee'];
function toast(message){const t=document.getElementById('toast');t.textContent=message;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),3000);}
function render(){savedCount.textContent=saved.length;savedToggle.setAttribute('aria-pressed',String(savedOnly));document.getElementById('main-bag-count').textContent=S.count(S.cart());filterButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
const products=S.products.filter(p=>(filter==='all'||p.category.toLowerCase()===filter)&&(!savedOnly||saved.includes(p.id))&&(savedOnly||filter!=='all'||featured.includes(p.id)));
catalog.replaceChildren();if(!products.length){const p=el('p','empty','No matching items. Try another category or turn off Saved.');p.style.gridColumn='1/-1';catalog.append(p);return;}
for(const p of products){const a=el('article','product'),img=link('','product-visual main-product-image','shop/index.html?product='+encodeURIComponent(p.id));img.setAttribute('aria-label','View '+p.name);img.append(frame(p,p.variants[0],'front','assets/'));
 const heart=button('','heart',()=>{const old=saved.includes(p.id);saved=old?saved.filter(x=>x!==p.id):[...saved,p.id];const ok=S.write(S.KEYS.saved,saved);toast(ok?(old?'Removed from wishlist.':'Saved to wishlist.'):'Browser storage unavailable; saved this visit only.');render();catalog.querySelector('[data-save-id="'+p.id+'"]')?.focus({preventScroll:true});});heart.dataset.saveId=p.id;stampHeart(heart,p,saved);heart.classList.toggle('saved',saved.includes(p.id));
 const meta=el('div','product-meta');meta.append(el('span','',p.collection),el('h3','',p.name),el('p','store-price',S.money(p.price)),link('View product','main-product-link','shop/index.html?product='+encodeURIComponent(p.id)));a.append(img,heart,meta);catalog.append(a);}
}
filterButtons.forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;render();}));savedToggle.addEventListener('click',()=>{savedOnly=!savedOnly;render();});window.addEventListener('storage',e=>{if([S.KEYS.saved,S.KEYS.cart].includes(e.key)){saved=S.savedIds();render();}});window.addEventListener('pageshow',()=>{saved=S.savedIds();render();});render();
})();
