const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
let modules = [];
const videoLessons = [
 {id:'Qf07-8Jhhpc',title:'Ionic Bonding Introduction',author:'Tyler DeWitt',level:'High School · Chemical Bonding'},
 {id:'aMU1RaRulSo',title:'Types of Chemical Reactions',author:'Tyler DeWitt',level:'Middle School · Chemical Reactions'},
 {id:'-2AQgk7Py9g',title:'Kinetics and Reaction Rates (AP Chemistry)',author:'Tyler DeWitt',level:'Advanced · Chemical Kinetics'},
 {id:'g6zUA-3f8pw',title:'Introduction to Thermochemistry and Enthalpy',author:'Tyler DeWitt',level:'Advanced · Thermodynamics'}
];
$('#video-count').textContent=videoLessons.length;
$('#admin-video-total').textContent=videoLessons.length;
async function api(path, options={}) {
  const res = await fetch(path,{credentials:'same-origin',headers:{'Content-Type':'application/json'},...options});
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2600)}
function showView(name){$$('.screen').forEach(x=>x.classList.toggle('active',x.id==='view-'+name));$$('.nav-btn').forEach(x=>x.classList.toggle('active',x.dataset.view===(name==='topic'?'library':name)));window.scrollTo({top:0,behavior:'smooth'});if(name==='admin')checkAdmin()}

function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function loadModules(){try{const d=await api('/api/modules');modules=d.modules;$('#admin-total').textContent=modules.length+videoLessons.length;$('#admin-video-total').textContent=videoLessons.length;$('#admin-categories').textContent=new Set(modules.map(m=>m.level)).size;$('#admin-table').innerHTML=modules.map(m=>`<tr><td>${escapeHtml(m.title)}</td><td>${escapeHtml(m.level)}</td><td>PDF document</td><td><span class="access-pill">Published</span></td></tr>`).join('') + videoLessons.map(v=>`<tr><td>${escapeHtml(v.title)}</td><td>${escapeHtml(v.level)}</td><td>Video lesson</td><td><span class="access-pill">Published</span></td></tr>`).join('')}catch(e){}}
async function checkAdmin(){try{const d=await api('/api/admin/session');setAdmin(d.authenticated)}catch{setAdmin(false)}}
function setAdmin(ok){$('#admin-login-wrap').hidden=ok;$('#admin-dashboard').hidden=!ok}
$('#admin-login').addEventListener('submit',async e=>{e.preventDefault();const f=e.target.elements;$('#login-error').textContent='';const btn=e.target.querySelector('button[type=submit]');btn.disabled=true;try{await api('/api/admin/login',{method:'POST',body:JSON.stringify({username:f.username.value,password:f.password.value})});f.password.value='';setAdmin(true);toast('Signed in successfully.')}catch(x){$('#login-error').textContent=x.message}finally{btn.disabled=false}});
$('#admin-logout').addEventListener('click',async()=>{try{await api('/api/admin/logout',{method:'POST'});setAdmin(false);$('#admin-login').reset();toast('You have logged out.')}catch(e){toast(e.message)}});

/* ---------- Topic-based learning library ---------- */
const esc=escapeHtml;
$('#video-grid').innerHTML=videoLessons.map(featuredVideoCard).join('');
const svg=p=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICONS={
 doc:'<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
 play:'<circle cx="12" cy="12" r="9.5"/><path d="M10 8.2l6 3.8-6 3.8z" fill="currentColor"/>',
 atom:'<circle cx="12" cy="12" r="1.6" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4.2"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)"/>',
 star:'<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.6l6.1-.8z"/>',
 cluster:'<circle cx="12" cy="12" r="3"/><circle cx="4.5" cy="5" r="1.8"/><circle cx="19.5" cy="5" r="1.8"/><circle cx="4.5" cy="19" r="1.8"/><circle cx="19.5" cy="19" r="1.8"/><path d="M6 6.3l4 3.7M18 6.3l-4 3.7M6 17.7l4-3.7M18 17.7l-4-3.7"/>',
 back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
 out:'<path d="M7 17L17 7M8 7h9v9"/>'
};
let topicData=null,topicById={};
const FAV_KEY='chemlearn:favorites';
function getFavs(){try{return JSON.parse(localStorage.getItem(FAV_KEY))||[]}catch{return[]}}
function setFavs(a){try{localStorage.setItem(FAV_KEY,JSON.stringify(a))}catch{}}
const isFav=k=>getFavs().includes(k);
function favBtn(k){const on=isFav(k);return `<button class="fav${on?' on':''}" type="button" data-fav="${esc(k)}" aria-pressed="${on}">${svg(ICONS.star)}<span>${on?'Favorited':'Favorite'}</span></button>`}
const pdfUrl=f=>'/static/modules/'+encodeURIComponent(f);
const levelClass=l=>l.toLowerCase().replace(/[^a-z]+/g,'-');

async function loadTopics(){
  try{topicData=await api('/api/topics');topicById=Object.fromEntries(topicData.topics.map(t=>[t.id,t]));$('#module-count').textContent=topicData.topics.length;renderOverview()}
  catch(e){$('#topic-overview').innerHTML='<p class="loading">Unable to load the learning library. Please refresh the page.</p>'}
}
const TOPIC_ICONS={
 'the-atom':ICONS.atom,
 'chemical-reactions':'<path d="M9 3h6M10 3v6.2L4.6 18.6A2 2 0 0 0 6.3 21.5h11.4a2 2 0 0 0 1.7-2.9L14 9.2V3"/><path d="M7.5 15h9"/>',
 'energy-phases':'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.2 1 2 2 2.2C11 8.5 11 5.5 12 3z"/>',
 'properties-of-water':'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9 14.5a3 3 0 0 0 3 3"/>',
 'matter-change':'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
 'making-measurements':'<path d="M3.5 14.5l11-11 6 6-11 11z"/><path d="M8 10l2.2 2.2M11 7l2.2 2.2M5.6 12.4l1.6 1.6"/>',
 'periodic-table':'<rect x="3.5" y="4" width="5" height="5" rx="1"/><rect x="9.5" y="4" width="5" height="5" rx="1"/><rect x="15.5" y="4" width="5" height="5" rx="1"/><rect x="3.5" y="10.5" width="5" height="5" rx="1"/><rect x="9.5" y="10.5" width="5" height="5" rx="1"/><rect x="15.5" y="10.5" width="5" height="5" rx="1"/><path d="M3.5 19.5h17"/>',
 'organic-chemistry':'<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><path d="M12 7.6l4.2 2.4M12 16.4L7.8 14M16.2 14v-4"/>',
 'solutions-concentration':'<path d="M6 4h12l-1 15a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M6.6 11h10.8"/>',
 'macromolecules':'<circle cx="5" cy="14" r="2.2"/><circle cx="12" cy="8" r="2.2"/><circle cx="19" cy="14" r="2.2"/><circle cx="12" cy="19" r="2.2"/><path d="M6.7 12.6l3.6-3M13.7 9.4l3.6 3M17.4 15.6l-3.8 2.6M10.4 18.2L6.6 15.6"/>',
 'acids-bases':'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
 'chemical-bonding':'<circle cx="8.5" cy="12" r="5.5"/><circle cx="15.5" cy="12" r="5.5"/>',
 'rates-of-reactions':'<path d="M4 4v16h16"/><path d="M7.5 15l3.5-4 3 3 5-6"/>',
 'thermodynamics':'<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v8"/>',
 'le-chateliers-principle':'<path d="M4 9h15l-3.5-3.5M20 15H5l3.5 3.5"/>',
 'nuclear-chemistry':'<circle cx="12" cy="12" r="1.8" fill="currentColor"/><path d="M12 3a9 9 0 0 1 7.8 4.5l-4.7 2.7A3.6 3.6 0 0 0 12 8.4z"/><path d="M12 3a9 9 0 0 1 7.8 4.5l-4.7 2.7A3.6 3.6 0 0 0 12 8.4z" transform="rotate(120 12 12)"/><path d="M12 3a9 9 0 0 1 7.8 4.5l-4.7 2.7A3.6 3.6 0 0 0 12 8.4z" transform="rotate(240 12 12)"/>',
 'chemical-kinetics':'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9M9.5 3h5"/>',
 'thermodynamics-acidity':'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M12 11.5v6M9 14.5h6"/>'
};
const LEVEL_INFO={
 'Middle School':{tag:'Foundations',desc:'Particles, matter, and the everyday changes you can see.'},
 'High School':{tag:'Core concepts',desc:'Structure, bonding, and how substances behave in solution.'},
 'Advanced':{tag:'Deeper theory',desc:'Rates, energy, and the balance of chemical systems.'}
};
let libLevel='all';
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
function topicCard(t,num){
  const stats=[[ICONS.doc,plural(t.texts.length,'text')]];
  if(t.videos.length)stats.push([ICONS.play,plural(t.videos.length,'video')]);
  stats.push([ICONS.atom,plural(t.simulations.length,'sim')]);
  return `<a class="tcard" href="#topic/${t.id}"><span class="tcard-top"><span class="tcard-icon">${svg(TOPIC_ICONS[t.id]||ICONS.atom)}</span><span class="tcard-num">${String(num).padStart(2,'0')}</span></span><h4>${esc(t.title)}</h4><p>${esc(t.summary)}</p><span class="tcard-foot"><span class="tcard-stats">${stats.map(x=>`<span>${svg(x[0])}${x[1]}</span>`).join('')}</span><span class="tcard-go" aria-hidden="true">${svg('<path d="M5 12h14M13 6l6 6-6 6"/>')}</span></span></a>`;
}
function renderOverview(){
  if(!topicData)return;
  const q=$('#search').value.trim().toLowerCase();
  const match=t=>!q||[t.title,t.summary,t.level].join(' ').toLowerCase().includes(q);
  const intro=topicData.introduction;
  const showIntro=libLevel==='all'&&(!q||(intro.title+' '+intro.summary+' core introduction').toLowerCase().includes(q));
  const sections=topicData.levels.filter(l=>libLevel==='all'||l.name===libLevel).map(l=>{
    const pw=topicData.pathways.find(p=>p.level===l.name);
    const ordered=(pw?pw.steps:l.topics).map(id=>topicById[id]);
    const items=ordered.map((t,i)=>[t,i+1]).filter(x=>match(x[0]));
    if(!items.length)return '';
    const info=LEVEL_INFO[l.name]||{tag:'',desc:''};
    return `<section class="lvl-section lvl-${levelClass(l.name)}"><header class="lvl-head"><div><span class="lvl-tag"><i></i>${esc(info.tag)}</span><h3>${esc(l.name)}</h3><p>${esc(info.desc)}</p></div>${pw?`<a class="lvl-path" href="#topic/${pw.steps[0]}"><span><small>Learning pathway</small><b>${esc(pw.title)}</b></span><span class="lvl-path-go">Start ${svg('<path d="M5 12h14M13 6l6 6-6 6"/>')}</span></a>`:''}</header><div class="tgrid">${items.map(x=>topicCard(x[0],x[1])).join('')}</div></section>`}).join('');
  const sims=new Set(intro.simulations.map(x=>x.slug)).size;
  const featured=showIntro?`<a class="featured" href="#topic/introduction"><div class="featured-art" aria-hidden="true">${svg(ICONS.atom)}</div><div class="featured-body"><span class="featured-tag">Start here</span><h3>${esc(intro.title)}</h3><p>${esc(intro.summary)}: the module overview, a knowledge check, all three learning pathways, and starter simulations.</p><div class="featured-stats"><span>${plural(intro.texts.length,'reading')}</span><span>${plural(topicData.pathways.length,'pathway')}</span><span>${plural(intro.videos.length,'video')}</span><span>${plural(sims,'simulation')}</span></div></div><span class="btn gold featured-btn">Explore cluster ${svg('<path d="M5 12h14M13 6l6 6-6 6"/>')}</span></a>`:'';
  $('#topic-overview').innerHTML=(featured||sections)?`<div class="overview">${featured}${sections}</div>`:'';
  $('#empty-state').hidden=!!(featured||sections);
}
$$('.lvl-chip').forEach(b=>b.addEventListener('click',()=>{libLevel=b.dataset.lvl;$$('.lvl-chip').forEach(x=>x.classList.toggle('active',x===b));renderOverview()}));
$('#search').addEventListener('input',renderOverview);

function textCard(t,key){return `<article class="res-card"><a class="res-link" href="${pdfUrl(t.file)}" target="_blank" rel="noopener"><div class="res-thumb pdf">${svg(ICONS.doc)}<span>PDF</span></div><div class="res-body"><h3>${esc(t.title)}</h3><p>ChemLearn learning notes</p><div class="res-tags"><span class="tag">Text</span></div></div></a>${favBtn(key)}</article>`}
function featuredVideoCard(v){
  const embed=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?rel=0&modestbranding=1`;
  return `<article class="video-card"><div class="video-frame"><iframe src="${embed}" title="${esc(v.title)} by ${esc(v.author)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div><div class="video-info"><span class="tag">${esc(v.level)}</span><h3>${esc(v.title)}</h3><p>${esc(v.author)} · <a href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></p></div></article>`;
}
function videoCard(v){const url=`https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}`;return `<article class="res-card"><a class="res-link" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="Watch ${esc(v.title)} directly on YouTube"><div class="res-thumb video"><img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="Video thumbnail: ${esc(v.title)}" loading="lazy" onerror="this.remove()"><span class="play-badge">${svg(ICONS.play)}</span></div><div class="res-body"><h3>${esc(v.title)}</h3><p>${esc(v.author)}</p><div class="res-tags"><span class="tag">Watch on YouTube ↗</span></div></div></a>${favBtn('video:'+v.id)}</article>`}
function simCard(x){const url='https://phet.colorado.edu/en/simulations/'+x.slug;return `<article class="res-card"><a class="res-link" href="${url}" target="_blank" rel="noopener"><div class="res-thumb sim">${svg(ICONS.atom)}<img src="https://phet.colorado.edu/sims/html/${esc(x.slug)}/latest/${esc(x.slug)}-600.png" alt="" loading="lazy" onerror="this.remove()"></div><div class="res-body"><h3>${esc(x.title)}</h3><p>PhET Interactive Simulations</p><div class="res-tags"><span class="tag">${esc(x.type)}</span></div></div></a>${favBtn('sim:'+x.slug)}</article>`}
function pathwayCard(p,cur){
  const steps=p.steps.map(id=>topicById[id]);const idx=steps.findIndex(t=>t.id===cur);const next=steps[idx>=0&&idx<steps.length-1?idx+1:(idx>=0?0:0)];
  const label=idx<0?'Start pathway':(idx<steps.length-1?'Next: '+next.title:'Restart pathway');
  return `<article class="pathway"><div class="pathway-art"><span class="pw-level">${esc(p.level)}</span><span class="pw-atom">${svg(ICONS.atom)}</span><div><h3>${esc(p.title)}</h3><p>${esc(p.blurb)}</p><div class="pw-by"><img src="static/santolan-high-school-logo.webp" alt="">ChemLearn</div></div></div><div class="pathway-body"><h3>This pathway covers</h3><ol class="pw-list">${steps.map((t,i)=>`<li${t.id===cur?' class="current"':''}><a href="#topic/${t.id}"><span class="pw-num">${i+1}</span><span class="pw-title">${esc(t.title)}</span><span class="tag dark">Text</span></a></li>`).join('')}</ol><div class="pw-actions"><a class="btn outline" href="${pdfUrl(p.overview)}" target="_blank" rel="noopener">Pathway overview</a><a class="btn gold" href="#topic/${next.id}">${esc(label)}</a></div></div></article>`}

function openTopic(id){
  if(!topicData){return}
  const isIntro=id==='introduction';
  const t=isIntro?topicData.introduction:topicById[id];
  if(!t){location.hash='library';return}
  const pathways=isIntro?topicData.pathways:topicData.pathways.filter(p=>p.id===t.pathway);
  const eyebrow=isIntro?'CLUSTER · CORE TOPICS':t.level.toUpperCase();
  const key=x=>'text:'+x.file;
  const videos=t.videos.length?t.videos.map(videoCard).join(''):`<article class="res-card notice"><div class="res-body"><h3>Video lessons are coming soon</h3><p>No video has been added for this topic yet. You can look for one in the meantime.</p><a class="btn outline" href="https://www.youtube.com/results?search_query=${encodeURIComponent(t.title+' chemistry')}" target="_blank" rel="noopener">Search YouTube ${svg(ICONS.out)}</a></div></article>`;
  const counts=[['texts','Texts',t.texts.length],['videos','Videos',t.videos.length],['pathways','Pathways',pathways.length],['sims','Simulations',t.simulations.length]];
  $('#topic-content').innerHTML=`<div class="topic-hero ${isIntro?'':levelClass(t.level)}"><a class="back-link" href="#library">${svg(ICONS.back)} Learning library</a><div class="eyebrow light">${esc(eyebrow)}</div><h1>${esc(t.title)}</h1><p class="topic-summary">${esc(t.summary)}</p><nav class="topic-jump" aria-label="Topic sections">${counts.map(c=>`<a href="#" data-jump="${c[0]}">${c[1]}<b>${c[2]}</b></a>`).join('')}</nav></div>
  <div class="topic-sections">
   <section class="topic-section" id="sec-texts"><h2>Texts</h2><div class="res-grid">${t.texts.map(x=>textCard(x,key(x))).join('')}</div></section>
   <section class="topic-section" id="sec-videos"><h2>Videos</h2><div class="res-grid">${videos}</div></section>
   <section class="topic-section" id="sec-pathways"><h2>Pathways</h2><div class="pathway-list">${pathways.map(p=>pathwayCard(p,isIntro?'':t.id)).join('')}</div></section>
   <section class="topic-section" id="sec-sims"><h2>Simulations and interactive animations</h2><div class="res-grid">${t.simulations.map(simCard).join('')}</div><p class="sim-note">Simulations open on the PhET website (University of Colorado Boulder). An internet connection is required.</p></section>
  </div>`;
  document.title=t.title+' | ChemLearn';
  showView('topic');
}
document.addEventListener('click',e=>{
  const fav=e.target.closest('[data-fav]');
  if(fav){const k=fav.dataset.fav;let a=getFavs();const on=!a.includes(k);a=on?[...a,k]:a.filter(x=>x!==k);setFavs(a);fav.classList.toggle('on',on);fav.setAttribute('aria-pressed',on);fav.querySelector('span').textContent=on?'Favorited':'Favorite';return}
  const yt=e.target.closest('[data-yt]');
  if(yt){const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt.dataset.yt)}?autoplay=1&rel=0`;f.title=yt.dataset.title;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.referrerPolicy='strict-origin-when-cross-origin';f.allowFullscreen=true;yt.replaceWith(f);return}
  const jump=e.target.closest('[data-jump]');
  if(jump){e.preventDefault();const el=document.getElementById('sec-'+jump.dataset.jump);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});return}
  const b=e.target.closest('[data-view]');
  if(b){e.preventDefault();const v=b.dataset.view;if(location.hash==='#'+v)route();else location.hash=v}
});
function route(){
  const h=decodeURIComponent(location.hash.slice(1))||'home';
  document.title='ChemLearn | Chemistry Learning Library';
  if(h.startsWith('topic/')){if(topicData)openTopic(h.slice(6));return}
  showView(['home','library','videos','admin'].includes(h)?h:'home');
}
window.addEventListener('hashchange',route);
loadModules();
loadTopics().then(route);
