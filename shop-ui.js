(function(root){
'use strict';
const S=root.LNBE_SHOP;
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function button(text,cls,action){const n=el('button',cls,text);n.type='button';if(action)n.addEventListener('click',action);return n;}
function link(text,cls,href){const n=el('a',cls,text);n.href=href;return n;}
function frame(product,variant=product.variants[0],side='front',base='../assets/'){
  const f=el('div','product-frame');
  f.setAttribute('role','img');f.setAttribute('aria-label',product.name+' — '+variant.color+' — '+(variant.image?'artwork':side+' view'));
  if(variant.image){const i=el('img');i.src=base+variant.image;i.alt='';i.loading='lazy';f.dataset.print='true';f.append(i);}
  else{f.style.backgroundImage='url("'+base+'products/'+variant.sheet+'.webp")';f.style.backgroundPosition=(side==='back'?'100%':'0%')+' '+(variant.row*50)+'%';}
  return f;
}
function empty(title,text,action){const n=el('div','empty-state');n.append(el('h3','',title),el('p','',text));if(action)n.append(action);return n;}
function stampHeart(n,p,ids){const yes=ids.includes(p.id);n.textContent=yes?'♥':'♡';n.setAttribute('aria-pressed',String(yes));n.setAttribute('aria-label',(yes?'Remove from wishlist: ':'Save to wishlist: ')+p.name);}
function card(p,ids,open,toggle){const a=el('article','store-card');const image=button('','store-image',()=>open(p));image.setAttribute('aria-label','View '+p.name);image.append(frame(p));const heart=button('','store-heart',()=>toggle(p.id));heart.dataset.saveId=p.id;stampHeart(heart,p,ids);const m=el('div','store-meta');m.append(el('p','store-collection',p.collection),el('h3','',p.name),el('p','store-price',S.money(p.price)));
const sw=el('div','mini-swatches');for(const v of p.variants){const d=el('i');d.style.backgroundColor=v.hex;d.title=v.color;sw.append(d);}sw.append(el('span','',p.variants.length===1?p.variants[0].color:p.variants.length+' colors'));m.append(sw,button('View product','button outline',()=>open(p)));a.append(image,heart,m);return a;}
root.LNBE_UI={el,button,link,frame,empty,card,stampHeart};
})(window);
