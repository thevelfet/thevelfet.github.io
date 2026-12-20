/* THE VELFET Newsroom — shared catalog, filterable archive and standalone reader. */
(() => {
  'use strict';
  const $ = (s, scope = document) => scope.querySelector(s);
  const element = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const dateFormat = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
  });
  const formatDate = date => {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return '';
    const d = new Date(date + 'T12:00:00Z');
    return Number.isNaN(d.getTime()) ? '' : dateFormat.format(d);
  };
  const articleUrl = article => 'news.html?article=' + encodeURIComponent(article.id);
  const validId = id => typeof id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);
  const localAsset = value => typeof value === 'string' && /^assets\/[a-zA-Z0-9_./-]+(?:\?[a-zA-Z0-9_=&-]+)?$/.test(value) && !value.includes('..');
  const validLink = value => typeof value === 'string' && /^(?:index\.html#[a-z-]+|https:\/\/suno\.com\/@thevft|https:\/\/discord\.gg\/BJ2TeWMTJ)$/.test(value);
  let categories = [], articles = [];
  const labelFor = article => categories.find(c => c.id === article.category)?.label || 'News';
  async function loadCatalog() {
    const response = await fetch('news-data.json', {cache:'no-cache'});
    if (!response.ok) throw new Error('Catalog unavailable.');
    const data = await response.json();
    if (!Array.isArray(data.categories) || !Array.isArray(data.articles)) throw new Error('Invalid news catalog.');
    categories = data.categories.filter(c => c && validId(c.id) && typeof c.label === 'string');
    const ids = new Set();
    articles = data.articles.filter(a => {
      if (!a || !validId(a.id) || ids.has(a.id) || !categories.some(c=>c.id===a.category) ||
          typeof a.title !== 'string' || typeof a.summary !== 'string' ||
          !Array.isArray(a.body) || !a.body.every(p=>typeof p==='string') || a.draft === true) return false;
      ids.add(a.id);
      return true;
    });
  }
  function metadata(article) {
    const meta = element('div','newsroom-meta');
    meta.append(element('span','newsroom-category',labelFor(article)));
    if (formatDate(article.publishedOn)) {
      const date = element('time','newsroom-date',formatDate(article.publishedOn));
      date.dateTime=article.publishedOn; meta.append(date);
    } else if (formatDate(article.timelineDate)) {
      const date=element('time','newsroom-date',formatDate(article.timelineDate)+' · Band timeline');
      date.dateTime=article.timelineDate; meta.append(date);
    }
    return meta;
  }
  function artwork(article, feature=false) {
    const visual=element('div','newsroom-art'+(feature?' newsroom-art-feature':''));
    const img=element('img');
    if(localAsset(article.cover)) {
      img.src=article.cover;img.alt=article.coverAlt || '';
      // Keep the approved group photo intact; square artwork may use a full-frame tile.
      if(article.cover.includes('tvt-band-group')) visual.classList.add('newsroom-group-art');
      if(article.cover.includes('tvt-crest') || article.cover.includes('tvt-identity')) visual.classList.add('newsroom-emblem-art');
    }else {
      visual.classList.add('newsroom-emblem-art');img.src='assets/tvt-crest.webp';img.alt='';
    }
    img.loading=feature?'eager':'lazy';
    visual.append(img);
    return visual;
  }
  function teaser(article, feature=false) {
    const card=element('article',feature?'newsroom-feature':'newsroom-card');
    const coverLink=element('a','newsroom-cover-link');
    coverLink.href=articleUrl(article);coverLink.setAttribute('aria-label','Read: '+article.title);
    coverLink.append(artwork(article,feature));
    const body=element('div','newsroom-card-content');
    if(feature) body.append(element('p','eyebrow newsroom-feature-label','FEATURED STORY'));
    body.append(metadata(article));
    const heading=element('h3','newsroom-card-title');
    const title=element('a','',article.title);title.href=articleUrl(article);heading.append(title);
    const excerpt=element('p','newsroom-summary',article.summary);
    const link=element('a',feature?'button primary newsroom-read':'newsroom-read',feature?'Read full story':'Read article →');
    link.href=articleUrl(article);link.setAttribute('aria-label','Read article: '+article.title);
    body.append(heading,excerpt,link);
    card.append(coverLink,body);
    return card;
  }
  function initArchive() {
    const feature=$('#news-featured'), categoriesRoot=$('#news-categories'), list=$('#news-list');
    const search=$('#news-search'), status=$('#news-results'), more=$('#news-more');
    const archiveCats=[{id:'all',label:'All news'},...categories];
    let category='all', limit=6;
    const featured=articles.find(a=>a.featured===true) || articles[0];
    if(featured) feature.replaceChildren(teaser(featured,true));
    else feature.hidden=true;
    for (const c of archiveCats) {
      const button=element('button','newsroom-filter',c.label);
      button.type='button';button.dataset.category=c.id;
      button.setAttribute('aria-pressed',String(c.id===category));
      button.addEventListener('click',()=>{category=c.id;limit=6;render();});
      categoriesRoot.append(button);
    }
    function render() {
      const query=search.value.trim().toLocaleLowerCase('en');
      const matches=articles.filter(a=>(category==='all'||a.category===category) &&
        (!query || [a.title,a.summary,labelFor(a),...a.body].join(' ').toLocaleLowerCase('en').includes(query)));
      list.replaceChildren();
      if(!matches.length) {
        const empty=element('div','newsroom-empty');
        empty.append(element('h3','','No matching articles.'),element('p','','Try another search or category.'));
        const reset=element('button','button outline','Clear filters');
        reset.type='button';reset.addEventListener('click',()=>{search.value='';category='all';limit=6;render();search.focus();});
        empty.append(reset);list.append(empty);
      } else for(const article of matches.slice(0,limit)) list.append(teaser(article));
      status.textContent=matches.length+' '+(matches.length===1?'article':'articles')+(matches.length>limit?' · Showing '+limit:'');
      more.hidden=matches.length<=limit;
      for(const b of categoriesRoot.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b.dataset.category===category));
    }
    search.addEventListener('input',()=>{limit=6;render();});
    more.addEventListener('click',()=>{limit+=6;render();});
    render();
  }
  function readerMenu() {
    const toggle=$('.menu-toggle'),nav=$('#nav');
    if(!toggle || !nav) return;
    toggle.addEventListener('click',()=>{
      const open=toggle.getAttribute('aria-expanded')!=='true';
      toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
      nav.classList.toggle('open',open);
    });
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&nav.classList.contains('open')) {
        nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open navigation');toggle.focus();
      }
    });
  }
  function initReader() {
    const articleRoot=$('#news-article');
    const id=new URLSearchParams(location.search).get('article');
    const article=articles.find(a=>a.id===id);
    articleRoot.replaceChildren();
    if(!article) {
      document.title='Article not found | THE VELFET';
      articleRoot.append(element('h1','news-reader-title','Article not found.'),element('p','news-reader-lead','This article may no longer be available.'));
      const back=element('a','button outline','Browse all news');back.href='index.html#news';articleRoot.append(back);
      return;
    }
    document.title=article.title+' | THE VELFET Newsroom';
    const intro=element('header','news-reader-header');
    intro.append(metadata(article),element('h1','news-reader-title',article.title),element('p','news-reader-lead',article.summary));
    const share=element('button','button outline','Copy article link');share.type='button';
    const shareStatus=element('span','news-share-status','');shareStatus.setAttribute('role','status');shareStatus.setAttribute('aria-live','polite');
    const shareRow=element('div','news-share-row');shareRow.append(share,shareStatus);
    share.addEventListener('click',async()=>{
      // A link contains no private user data; only the current public article URL.
      const url=new URL(articleUrl(article),location.href).href;
      try{
        if(!navigator.clipboard) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(url);shareStatus.textContent='Link copied.';
      }catch{
        const field=element('input','news-share-fallback');
        field.type='text';field.readOnly=true;field.value=url;field.setAttribute('aria-label','Article link');
        shareRow.append(field);field.focus();field.select();shareStatus.textContent='Select and copy the link.';
        share.disabled=true;
      }
    });
    intro.append(shareRow);articleRoot.append(intro);
    if(localAsset(article.cover)) articleRoot.append(artwork(article,true));
    const body=element('div','news-reader-body');
    for(const paragraph of article.body) body.append(element('p','',paragraph));
    if(article.timelineDate) body.append(element('p','micro','The release date belongs to the fictional band timeline.'));
    if(article.link && validLink(article.link.href) && typeof article.link.label==='string') {
      const link=element('a','button primary',article.link.label);link.href=article.link.href;body.append(link);
    }
    articleRoot.append(body);
    const related=articles.filter(a=>a.id!==article.id);
    const prioritized=[...related.filter(a=>a.category===article.category),...related.filter(a=>a.category!==article.category)].slice(0,3);
    if(prioritized.length) {
      const section=$('#news-related'),list=$('#news-related-list');
      for(const a of prioritized) list.append(teaser(a));
      section.hidden=false;
    }
  }
  const isReader=Boolean($('#news-article'));
  if(isReader)readerMenu();
  loadCatalog().then(()=>{
    if($('#news-list'))initArchive();
    if(isReader)initReader();
  }).catch(()=>{
    if(isReader){
      $('#news-article').replaceChildren(element('h1','news-reader-title','Article unavailable.'),element('p','news-reader-lead','The news catalog could not be loaded. Please return to the Newsroom and try again.'));
    } else if($('#news-results')) {
      $('#news-results').textContent='The news catalog could not be loaded. Reload the page to try again.';
    }
  });
})();
