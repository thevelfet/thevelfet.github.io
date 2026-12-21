/* Non-transactional merchandise catalog. Prices in USD cents; all items are visual concepts. */
(function(root){
  'use strict';
  const sizes=['S','M','L','XL','2XL'];
  const products=[
    {id:'tee',name:'Echo Sigil T-shirt',collection:'Echo Sigil',category:'Apparel',price:2800,description:'Classic cotton crewneck with the turquoise Echo Sigil. A small front emblem and a larger back graphic.',variants:[{color:'White',hex:'#ffffff',sheet:'crest',row:0},{color:'Black',hex:'#242225',sheet:'crest',row:1}],sizes},
    {id:'deathwing-tee',name:'Deathwing T-shirt',collection:'Deathwing',category:'Apparel',price:3200,description:'A black crewneck bearing the silver skull-and-wings shield, with a bold back graphic.',variants:[{color:'Black',hex:'#242225',sheet:'crest',row:2}],sizes},
    {id:'reaper-tee',name:'The Reaper T-shirt',collection:'The Reaper',category:'Apparel',price:3000,description:'Charcoal cotton with an engraved hooded figure and turquoise accents.',variants:[{color:'Charcoal',hex:'#53514f',sheet:'collections',row:0}],sizes},
    {id:'brotherhood-hoodie',name:'Echo Nation Crest Hoodie',collection:'Echo Nation Exclusive',category:'Apparel',price:5500,description:'White pullover with the turquoise sigil and an ECHO NATION back design.',variants:[{color:'White',hex:'#ffffff',sheet:'collections',row:1}],sizes},
    {id:'ascension-tee',name:'The Ascension 2017 T-shirt',collection:'The Ascension Tour 2017',category:'Apparel',price:3200,description:'A white tour-inspired crewneck with the Echo Sigil and a 2017 back print.',variants:[{color:'White',hex:'#ffffff',sheet:'collections',row:2}],sizes},
    {id:'pick',name:'Turquoise Guitar Pick',collection:'Echo Sigil',category:'Accessories',price:400,description:'A turquoise plectrum concept with a white Echo Sigil and wave artwork.',variants:[{color:'Turquoise',hex:'#00c5b5',sheet:'accessories',row:0}],sizes:['Standard']},
    {id:'patch',name:'Echo Nation Crest Patch',collection:'Echo Nation Exclusive',category:'Accessories',price:900,description:'Circular embroidered crest patch with a plain fabric reverse.',variants:[{color:'Black / Turquoise',hex:'#00c5b5',sheet:'accessories',row:1}],sizes:['One size']},
    {id:'crest-cap',name:'Echo Sigil Embroidered Cap',collection:'Echo Sigil',category:'Accessories',price:2400,description:'Black cap with a turquoise embroidered Echo Sigil and adjustable strap.',variants:[{color:'Black',hex:'#242225',sheet:'accessories',row:2}],sizes:['Adjustable']},
    {id:'fallen-print',name:'Fallen Angel Art Print',collection:'Echo Sigil',category:'Collectibles',price:1800,description:'Marble-inspired Fallen Angel artwork from the emblem collection, not an album release.',variants:[{color:'Marble White',hex:'#ffffff',image:'fallen-angel.webp'}],sizes:['A4','A3']}
  ];
  const collections=['Echo Sigil','Deathwing','The Reaper','Echo Nation Exclusive','The Ascension Tour 2017'];
  const KEYS={saved:'tvt-saved',cart:'tvt-merch-cart-v1',orders:'tvt-merch-previews-v1',membership:'tvt-brotherhood-preferences-v1'};
  const byId=id=>products.find(p=>p.id===id);
  const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
  const read=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key)||'null');return value??fallback}catch{return fallback}};
  const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
  const savedIds=()=>{const data=read(KEYS.saved,[]);return Array.isArray(data)?[...new Set(data.filter(id=>byId(id)))]:[]};
  const validLine=line=>{if(!line||typeof line!=='object')return false;const p=byId(line.id);return !!p&&p.variants.some(v=>v.color===line.color)&&p.sizes.includes(line.size)&&Number.isInteger(line.quantity)&&line.quantity>0&&line.quantity<=9};
  const key=line=>JSON.stringify([line.id,line.color,line.size]);
  function sanitizeCart(data){
    const result=[];let count=0;
    if(Array.isArray(data))for(const line of data){
      if(!validLine(line)||count>=30)continue;
      const existing=result.find(x=>key(x)===key(line));
      const qty=Math.min(line.quantity,30-count,9-(existing?.quantity||0));
      if(qty<=0)continue;
      if(existing)existing.quantity+=qty;else result.push({id:line.id,color:line.color,size:line.size,quantity:qty});
      count+=qty;
    }return result;
  }
  const cart=()=>sanitizeCart(read(KEYS.cart,[]));
  const count=lines=>lines.reduce((n,l)=>n+l.quantity,0);
  const total=lines=>lines.reduce((n,l)=>n+(byId(l.id)?.price||0)*l.quantity,0);
  function add(lines,line){
    if(!validLine(line))return {ok:false,message:'Choose a valid size, color and quantity.'};
    const next=sanitizeCart(lines);const old=next.find(x=>key(x)===key(line));
    if((old?.quantity||0)+line.quantity>9||count(next)+line.quantity>30)return {ok:false,message:'Preview limit: 9 per variant and 30 items per bag.'};
    if(old)old.quantity+=line.quantity;else next.push({...line});
    return {ok:true,lines:next};
  }
  const regions=['Global'];
  const interests=['Music & releases','Community discussion','Fan art','Tour updates','Merchandise'];
  function preferences(){
    const value=read(KEYS.membership,null);
    if(!value||typeof value!=='object')return null;
    return {region:'Global',interests:Array.isArray(value.interests)?[...new Set(value.interests.filter(x=>interests.includes(x)))]:[]};
  }
  function orders(){
    const value=read(KEYS.orders,[]);
    return Array.isArray(value)?value.filter(o=>o&&typeof o.ref==='string'&&/^(?:LNBE|TVT)-P-[A-Z0-9]{6,18}$/.test(o.ref)&&typeof o.date==='string'&&Number.isFinite(Date.parse(o.date))&&Array.isArray(o.lines)&&sanitizeCart(o.lines).length>0).slice(0,20).map(o=>({ref:o.ref,date:o.date,lines:sanitizeCart(o.lines)})):[];
  }
  root.LNBE_SHOP={products,collections,KEYS,byId,money,read,write,savedIds,cart,sanitizeCart,key,count,total,add,regions,interests,preferences,orders};
})(typeof window==='undefined'?globalThis:window);
