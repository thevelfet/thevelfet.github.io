(function(){
'use strict';
const S=window.TVT_SHOP,$=id=>document.getElementById(id),form=$('member-form'),options=$('interest-options'),region=$('region'),status=$('member-status'),summary=$('member-summary'),reset=$('reset-membership');
for(const interest of S.interests){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.value=interest;input.name='interest';label.append(input,document.createTextNode(interest));options.append(label);}
function render(prefs){
 summary.replaceChildren();summary.hidden=!prefs;reset.hidden=!prefs;
 if(!prefs)return;
 const heading=document.createElement('strong');heading.textContent=prefs.region==='Indonesia'?'Brotherhood Indonesia':'TvT Global';const p=document.createElement('p');p.textContent=prefs.interests.length?'Interests: '+prefs.interests.join(' · '):'No interests selected.';const label=document.createElement('p');label.className='micro';label.textContent='Local preferences only · No account or membership status granted';summary.append(heading,p,label);
}
function load(){const p=S.preferences();region.value=p?.region||'Global';for(const box of options.querySelectorAll('input'))box.checked=p?.interests.includes(box.value)||false;render(p);}
form.addEventListener('submit',event=>{event.preventDefault();const prefs={region:region.value,interests:[...options.querySelectorAll('input:checked')].map(i=>i.value)};if(!S.regions.includes(prefs.region))return;if(S.write(S.KEYS.membership,prefs)){render(prefs);status.textContent='Preferences saved on this browser.';}else status.textContent='Browser storage is unavailable. Preferences were not saved.';});
reset.addEventListener('click',()=>{if(S.write(S.KEYS.membership,null)){load();status.textContent='Saved preferences cleared.';}else status.textContent='Could not clear saved preferences.';});
window.addEventListener('storage',event=>{if(event.key===S.KEYS.membership)load();});load();
})();
