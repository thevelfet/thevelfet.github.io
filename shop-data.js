/* Non-transactional merchandise catalog. Prices in USD cents; all items are visual concepts. */
(function(root){
  'use strict';
  const sizes=['S','M','L','XL','2XL'];
  const products=[
    {id:'tee',name:'Silver Wings T-shirt',collection:'Original Crest',category:'Apparel',price:2800,description:'Classic cotton crewneck with the original winged TvT crest. A small front emblem and a larger back graphic.',variants:[{color:'Ivory',hex:'#e6e0d5',sheet:'crest',row:0},{color:'Black',hex:'#242225',sheet:'crest',row:1}],sizes},
    {id:'deathwing-tee',name:'Deathwing T-shirt',collection:'Deathwing',category:'Apparel',price:3200,description:'A black crewneck bearing the silver skull-and-wings shield, with a bold back graphic.',variants:[{color:'Black',hex:'#242225',sheet:'crest',row:2}],sizes},
    {id:'reaper-tee',name:'The Reaper T-shirt',collection:'The Reaper',category:'Apparel',price:3000,description:'Charcoal cotton with an engraved hooded figure and burgundy rose artwork.',variants:[{color:'Charcoal',hex:'#53514f',sheet:'collections',row:0}],sizes},
    {id:'brotherhood-hoodie',name:'Brotherhood Crest Hoodie',collection:'Brotherhood Exclusive',category:'Apparel',price:5500,description:'Burgundy pullover with silver wings, ivory sleeve stripes and a Brotherhood back design.',variants:[{color:'Burgundy',hex:'#6f1b32',sheet:'collections',row:1}],sizes},
    {id:'ascension-tee',name:'The Ascension 2017 T-shirt',collection:'The Ascension Tour 2017',category:'Apparel',price:3200,description:'An ivory tour-inspired crewneck with the Ascension emblem and a 2017 back print.',variants:[{color:'Ivory',hex:'#e6e0d5',sheet:'collections',row:2}],sizes},
    {id:'pick',name:'Burgundy Guitar Pick',collection:'Original Crest',category:'Accessories',price:400,description:'A burgundy plectrum concept with a silver TvT monogram and a rose reverse.',variants:[{color:'Burgundy',hex:'#6f1b32',sheet:'accessories',row:0}],sizes:['Standard']},
    {id:'patch',name:'Brotherhood Crest Patch',collection:'Brotherhood Exclusive',category:'Accessories',price:900,description:'Circular embroidered crest patch with a plain fabric reverse.',variants:[{color:'Burgundy / Black',hex:'#6f1b32',sheet:'accessories',row:1}],sizes:['One size']},
    {id:'crest-cap',name:'TvT Embroidered Cap',collection:'Original Crest',category:'Accessories',price:2400,description:'Charcoal cap with a silver monogram and adjustable back strap.',variants:[{color:'Charcoal',hex:'#53514f',sheet:'accessories',row:2}],sizes:['Adjustable']},
    {id:'fallen-print',name:'Fallen Angel Art Print',collection:'Original Crest',category:'Collectibles',price:1800,description:'Marble-inspired Fallen Angel artwork from the emblem collection, not an album release.',variants:[{color:'Silver / Burgundy',hex:'#b3a3a6',image:'tvt-fallen-angel.png'}],sizes:['A4','A3']}
  ];
  const collections=['Original Crest','Deathwing','The Reaper','Brotherhood Exclusive','The Ascension Tour 2017'];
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
  const regions=['Global','Indonesia'];
  const interests=['Music & releases','Community discussion','Fan art','Tour updates','Merchandise'];
  function preferences(){
    const value=read(KEYS.membership,null);
    if(!value||!regions.includes(value.region))return null;
    return {region:value.region,interests:Array.isArray(value.interests)?[...new Set(value.interests.filter(x=>interests.includes(x)))]:[]};
  }
  function orders(){
    const value=read(KEYS.orders,[]);
    return Array.isArray(value)?value.filter(o=>o&&typeof o.ref==='string'&&/^TVT-P-[A-Z0-9]{6,18}$/.test(o.ref)&&typeof o.date==='string'&&Number.isFinite(Date.parse(o.date))&&Array.isArray(o.lines)&&sanitizeCart(o.lines).length>0).slice(0,20).map(o=>({ref:o.ref,date:o.date,lines:sanitizeCart(o.lines)})):[];
  }
  root.TVT_SHOP={products,collections,KEYS,byId,money,read,write,savedIds,cart,sanitizeCart,key,count,total,add,regions,interests,preferences,orders};
})(typeof window==='undefined'?globalThis:window);
