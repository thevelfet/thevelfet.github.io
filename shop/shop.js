(function(){
'use strict';
const S=window.LNBE_SHOP,U=window.LNBE_UI,{el,button,link,frame,empty,card,stampHeart}=U;
const $=id=>document.getElementById(id);
let saved=S.savedIds(),bag=S.cart(),history=S.orders(),view='catalog',active=null,timer,returnFocus=null;
function status(message){const node=$('store-status');node.textContent=message;node.classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>node.classList.remove('visible'),4200);}
function persist(key,value){const ok=S.write(key,value);if(!ok)status('Browser storage unavailable; changes only last during this visit.');return ok;}
function counts(){$('wish-count').textContent=saved.length;for(const id of ['bag-count','header-bag-count'])$(id).textContent=S.count(bag);}
function toggle(id,rerender=true){
 const previously=saved.includes(id);saved=previously?saved.filter(x=>x!==id):[...saved,id];
 if(persist(S.KEYS.saved,saved))status(previously?'Removed from wishlist.':'Saved to wishlist.');
 counts();
 for(const node of document.querySelectorAll('[data-save-id]'))if(node.dataset.saveId===id)stampHeart(node,S.byId(id),saved);
 if(active?.product.id===id&&$('detail-save')){$('detail-save').textContent=saved.includes(id)?'♥ Saved':'♡ Save';$('detail-save').setAttribute('aria-pressed',String(saved.includes(id)));}
 if(view==='wishlist'&&rerender&&!$('product-dialog').open){renderWishlist();document.querySelector('#wishlist-grid [data-save-id]')?.focus();}
}
for(const collection of S.collections){const o=el('option','',collection);o.value=collection;$('collection-filter').append(o);}
const query=new URLSearchParams(location.search);const requestedCollection=query.get('collection');if(S.collections.includes(requestedCollection))$('collection-filter').value=requestedCollection;
function visibleProducts(){const q=$('product-search').value.trim().toLowerCase(),c=$('collection-filter').value,k=$('category-filter').value,sort=$('sort-filter').value;
 const list=S.products.filter(p=>(!q||[p.name,p.collection,p.category,p.description].join(' ').toLowerCase().includes(q))&&(!c||p.collection===c)&&(!k||p.category===k));
 if(sort==='price-low')list.sort((a,b)=>a.price-b.price);else if(sort==='price-high')list.sort((a,b)=>b.price-a.price);else if(sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name));return list;
}
function renderCatalog(){const list=visibleProducts();$('product-results').textContent=list.length+' of '+S.products.length+' products';const grid=$('store-grid');grid.replaceChildren(...list.map(p=>card(p,saved,openProduct,toggle)));if(!list.length)grid.append(empty('No matching products','Try a different collection or search term.',button('Reset filters','button outline',resetFilters)));}
function resetFilters(){for(const id of ['product-search','collection-filter','category-filter'])$(id).value='';$('sort-filter').value='featured';renderCatalog();}
function renderWishlist(){const list=S.products.filter(p=>saved.includes(p.id));$('wishlist-grid').replaceChildren(...list.map(p=>card(p,saved,openProduct,toggle)));if(!list.length)$('wishlist-grid').append(empty('Nothing saved yet.','Save artwork and products you like.',link('Explore catalog','button primary','#catalog')));}
for(const id of ['product-search','collection-filter','category-filter','sort-filter'])$(id).addEventListener(id==='product-search'?'input':'change',renderCatalog);$('reset-filters').addEventListener('click',resetFilters);
function showView(next,scroll=false){
 view=['catalog','wishlist','bag','orders'].includes(next)?next:'catalog';
 for(const name of ['catalog','wishlist','bag','orders'])$('store-'+name).hidden=name!==view;
 document.querySelectorAll('.store-tabs [data-view]').forEach(a=>{if(a.dataset.view===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 if(view==='catalog')renderCatalog();else if(view==='wishlist')renderWishlist();else if(view==='bag')renderBag();else renderOrders();
 counts();if(scroll)document.querySelector('.store-tabs').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
function goto(next){if(location.hash==='#'+next)showView(next,true);else location.hash=next;}
window.addEventListener('hashchange',()=>showView(location.hash.slice(1),true));
function closeDialog(id){if($(id).open)$(id).close();}
for(const d of document.querySelectorAll('.store-dialog')){
 d.addEventListener('click',event=>{if(event.target!==d)return;const r=d.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)d.close();});
 d.addEventListener('close',()=>{document.body.style.overflow='';if(d.id==='product-dialog'){active=null;if(view==='wishlist')renderWishlist();}if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null;});
}
for(const b of document.querySelectorAll('[data-close]'))b.addEventListener('click',()=>closeDialog(b.dataset.close));
function openDialog(id){returnFocus=document.activeElement;$(id).showModal();document.body.style.overflow='hidden';}
function openProduct(p){
 active={product:p,variant:p.variants[0],side:'front',size:p.sizes.length===1?p.sizes[0]:null,quantity:1};
 const root=$('product-detail'),layout=el('div','product-detail-grid'),visual=el('div','detail-image'),photo=el('div');photo.id='detail-photo';visual.append(photo);
 if(!p.variants[0].image){const views=el('div','view-toggles');for(const side of ['front','back']){const b=button(side==='front'?'Front':'Back','',()=>{active.side=side;updatePhoto();});b.dataset.side=side;b.setAttribute('aria-pressed',String(side==='front'));views.append(b);}visual.append(views);}
 const copy=el('div','detail-copy');const title=el('h2','',p.name);title.id='product-title';copy.append(el('p','store-collection',p.collection),title,el('p','store-price',S.money(p.price)+' USD'),el('p','',p.description));
 function group(label,items,getLabel,select,isSelected,color){
  const fs=el('fieldset','variant-group');fs.append(el('legend','',label));const row=el('div','variant-options');
  for(const item of items){const b=button('','variant-button',()=>{select(item);for(const [i,n] of [...row.children].entries())n.setAttribute('aria-pressed',String(isSelected(items[i])));updateAdd();});
   if(color){const dot=el('i','color-dot');dot.style.backgroundColor=item.hex;b.append(dot);}b.append(document.createTextNode(getLabel(item)));b.setAttribute('aria-pressed',String(isSelected(item)));row.append(b);
  }fs.append(row);return fs;
 }
 copy.append(group('Color',p.variants,v=>v.color,v=>{active.variant=v;updatePhoto();},v=>active.variant===v,true),group('Size',p.sizes,s=>s,s=>{active.size=s;},s=>active.size===s,false));
 const qty=el('label','qty-label','Quantity');const input=el('input');input.type='number';input.min='1';input.max='9';input.step='1';input.value='1';input.addEventListener('input',()=>{active.quantity=input.valueAsNumber;updateAdd();});qty.append(input);copy.append(qty);
 const actions=el('div','detail-actions'),add=button('Add to bag','button primary',()=>{
   const result=S.add(bag,{id:p.id,color:active.variant.color,size:active.size,quantity:active.quantity});
   if(!result.ok){notice.textContent=result.message;return;}bag=result.lines;if(persist(S.KEYS.cart,bag))status('Added to your preview bag.');counts();
   notice.textContent='Added to bag. You can continue browsing or review your bag.';go.hidden=false;
 });add.id='detail-add';
 const heart=button(saved.includes(p.id)?'♥ Saved':'♡ Save','button outline',()=>toggle(p.id,false));heart.id='detail-save';heart.setAttribute('aria-pressed',String(saved.includes(p.id)));
 const go=button('View bag','button outline',()=>{closeDialog('product-dialog');goto('bag');});go.hidden=true;actions.append(add,heart,go);copy.append(actions);
 const notice=el('p','detail-notice','Design mockup · Sample price · No real purchase.');notice.setAttribute('role','status');copy.append(notice);layout.append(visual,copy);root.replaceChildren(layout);
 function updatePhoto(){photo.replaceChildren(frame(p,active.variant,active.side));visual.querySelectorAll('[data-side]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.side===active.side)));}
 function updateAdd(){const valid=active.size&&Number.isInteger(active.quantity)&&active.quantity>=1&&active.quantity<=9;add.disabled=!valid;add.textContent=!active.size?'Select a size':!valid?'Enter 1–9 items':'Add to bag · '+S.money(p.price*active.quantity);}
 updatePhoto();updateAdd();openDialog('product-dialog');
}
function setQuantity(index,value){
 if(!Number.isInteger(value)||value<1||value>9||S.count(bag)-bag[index].quantity+value>30){status('Choose 1–9 per variant, up to 30 items total.');renderBag();return;}
 bag=bag.map((l,i)=>i===index?{...l,quantity:value}:l);persist(S.KEYS.cart,bag);counts();renderBag();document.querySelectorAll('.bag-controls input')[index]?.focus({preventScroll:true});
}
function sumRow(label,value,cls=''){const row=el('div','sum-row '+cls);row.append(el('span','',label),el('strong','',value));return row;}
function renderBag(){
 const root=$('bag-content');root.replaceChildren();if(!bag.length){root.append(empty('Your bag is empty.','Explore the five merchandise collections.',link('Explore catalog','button primary','#catalog')));return;}
 const layout=el('div','bag-layout'),items=el('div','bag-items');
 bag.forEach((line,index)=>{const p=S.byId(line.id),v=p.variants.find(v=>v.color===line.color),item=el('article','bag-line');item.append(frame(p,v));const info=el('div');info.append(el('h3','',p.name),el('p','',line.color+' · '+line.size+' · '+S.money(p.price)+' each'));const controls=el('div','bag-controls'),label=el('label','','Qty'),input=el('input');input.type='number';input.min='1';input.max='9';input.step='1';input.value=String(line.quantity);input.setAttribute('aria-label','Quantity for '+p.name+' '+line.color+' '+line.size);input.addEventListener('change',()=>setQuantity(index,input.valueAsNumber));label.append(input);controls.append(label,button('Remove','remove-button',()=>{bag=bag.filter((_,i)=>i!==index);persist(S.KEYS.cart,bag);counts();renderBag();}));info.append(controls);item.append(info,el('span','bag-line-total',S.money(p.price*line.quantity)));items.append(item);});
 const summary=el('aside','order-summary');summary.append(el('h3','','Bag summary'),sumRow('Items',String(S.count(bag))),sumRow('Sample subtotal',S.money(S.total(bag))),sumRow('Payment due','$0.00','sum-total'),el('p','store-notice','No shipping, tax or payment is collected. This is an order preview.'),button('Review order preview','button primary',review),link('Continue browsing','button outline','#catalog'));
 layout.append(items,summary);root.append(layout);
}
function reviewList(lines){const list=el('ul','review-list');for(const l of lines){const p=S.byId(l.id),li=el('li'),left=el('span','',p.name);left.append(el('small','',l.color+' · '+l.size+' · Qty '+l.quantity));li.append(left,el('strong','',S.money(p.price*l.quantity)));list.append(li);}return list;}
function review(){
 if(!bag.length)return;const root=$('review-content');const selected=bag.map(l=>({...l})),title=el('h2','','Review preview');title.id='review-title';
 const notice=el('p','store-notice','No payment, reservation, shipping, real stock or actual order. This saves a local preview only.');
 const label=el('label','review-checkbox'),check=el('input');check.type='checkbox';label.append(check,el('span','','I understand this is only an order preview.'));
 const confirm=button('Save order preview','button primary',()=>{
   if(!check.checked)return;
   const ref='LNBE-P-'+(typeof crypto.randomUUID==='function'?crypto.randomUUID().replaceAll('-','').slice(0,12):Date.now().toString(36)+Math.random().toString(36).slice(2,7)).toUpperCase();
   const order={ref,date:new Date().toISOString(),lines:selected};
   const next=[order,...history].slice(0,20);
   if(!S.write(S.KEYS.orders,next)){notice.textContent='Preview could not be saved. Your bag has not been changed.';return;}
   history=next;bag=[];persist(S.KEYS.cart,bag);counts();closeDialog('review-dialog');goto('orders');status('Order preview saved. No payment or actual order created.');
 });confirm.disabled=true;check.addEventListener('change',()=>confirm.disabled=!check.checked);
 root.replaceChildren(title,notice,reviewList(selected),sumRow('Sample subtotal',S.money(S.total(selected))),sumRow('Payment due','$0.00','sum-total'),label,confirm);openDialog('review-dialog');
}
function renderOrders(){const root=$('order-content');root.replaceChildren();if(!history.length){root.append(empty('No saved order previews.','Create a preview from your bag to see it here.',link('Explore catalog','button primary','#catalog')));return;}
 for(const order of history){const a=el('article','order-card'),head=el('div','order-head'),info=el('div');info.append(el('p','store-collection','SAVED PREVIEW'),el('h3','',order.ref.replace(/^TVT-P-/,'LNBE-P-')),el('p','',new Date(order.date).toLocaleString('en-US')+' · '+S.count(order.lines)+' items'));head.append(info,el('strong','',S.money(S.total(order.lines))+' sample total'));const details=el('details');details.append(el('summary','','View preview items'),reviewList(order.lines),el('p','','Payment due: $0.00 · No order placed.'));a.append(head,details);root.append(a);}
}
window.addEventListener('storage',e=>{if([S.KEYS.saved,S.KEYS.cart,S.KEYS.orders].includes(e.key)){saved=S.savedIds();bag=S.cart();history=S.orders();if($('review-dialog').open){closeDialog('review-dialog');status('Your bag changed in another tab. Review it again.');}counts();showView(view);}});
showView(location.hash.slice(1));const product=S.byId(query.get('product'));if(product)openProduct(product);
})();
