/* Uiverse.io switch by csozidev — https://uiverse.io/csozidev/weak-cheetah-44 */
(() => {
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const archive=$('#realm-archive'), count=$('#archive-count'), dialog=$('#work-dialog');
let projects=[], images=[], current=0;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(filter='all'){
 if(!archive)return;
 const visible=projects.filter(p=>filter==='all'||p.category===filter);
 count.textContent=String(visible.length).padStart(2,'0')+' PROJECTS / '+projects.reduce((n,p)=>n+p.images.length,0)+' IMAGES';
 archive.innerHTML=visible.map((p,i)=>{const src=p.images.find(x=>/^assets\//.test(x));if(!src)return '';return '<button class="archive-tile" data-key="'+esc(p.key)+'" type="button"><span class="archive-tile-image"><img loading="lazy" src="'+esc(src)+'" alt="'+esc(p.title)+' design preview"><i>'+String(i+1).padStart(2,'0')+'</i></span><span class="archive-tile-meta"><b>'+esc(p.title)+'</b><small>'+esc(p.label||p.category)+'</small></span></button>'}).join('');
}
$$('.archive-filters button').forEach(b=>b.addEventListener('click',()=>{$$('.archive-filters button').forEach(x=>x.classList.toggle('active',x===b));render(b.dataset.filter)}));
fetch('archive.json').then(r=>{if(!r.ok)throw Error('archive');return r.json()}).then(d=>{projects=Array.isArray(d)?d.filter(p=>p&&Array.isArray(p.images)):[];render()}).catch(()=>{if(archive)archive.innerHTML='<p>Archive unavailable. Please refresh.</p>';if(count)count.textContent='ARCHIVE OFFLINE'});
function show(){const img=$('#work-dialog-image');img.src=images[current];img.alt='Project image '+(current+1);$('#work-dialog-count').textContent=String(current+1).padStart(2,'0')+' / '+String(images.length).padStart(2,'0')}
archive?.addEventListener('click',e=>{const tile=e.target.closest('[data-key]');if(!tile)return;const p=projects.find(x=>x.key===tile.dataset.key);if(!p)return;images=p.images.filter(x=>/^assets\//.test(x));current=0;$('#work-dialog-title').textContent=p.title;show();dialog?.showModal()});
$('#close-work')?.addEventListener('click',()=>dialog.close());
$('#prev-work')?.addEventListener('click',()=>{current=(current-1+images.length)%images.length;show()});
$('#next-work')?.addEventListener('click',()=>{current=(current+1)%images.length;show()});
dialog?.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
})();

/* Cinematic page transitions — original implementation for the two-realm system. */
(() => {
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const overlay=document.createElement('div');
 overlay.className='realm-transition';
 overlay.setAttribute('aria-hidden','true');
 overlay.innerHTML='<div class="realm-transition-mark">K<span>/</span>S<sup>®</sup></div><div class="realm-transition-line"></div><div class="realm-transition-caption">CHANGING WORLDS / PLEASE WAIT</div>';
 document.body.appendChild(overlay);
 const go=(url)=>{
  if(reduce){window.location.href=url;return}
  overlay.classList.add('is-active');
  document.body.classList.add('is-leaving');
  window.setTimeout(()=>{window.location.href=url},620);
 };
 document.querySelectorAll('a[href]').forEach(link=>{
  const href=link.getAttribute('href');
  if(!href||href.startsWith('#')||link.target==='_blank'||link.hasAttribute('download'))return;
  if(/^(index|creative|digital)\.html(?:[?#].*)?$/.test(href)){
   link.addEventListener('click',event=>{event.preventDefault();go(href)});
  }
 });
 document.querySelectorAll('[data-realm-toggle]').forEach(input=>input.addEventListener('change',()=>go(input.checked?'digital.html':'creative.html')));
 window.addEventListener('pageshow',()=>{overlay.classList.remove('is-active');document.body.classList.remove('is-leaving')});
})();

/* Digital case-study panels — populated only from the project cards' existing facts. */
(() => {
 const dialog=document.querySelector('#case-study-dialog');
 if(!dialog)return;
 const title=dialog.querySelector('#case-study-title'),category=dialog.querySelector('#case-study-category'),desc=dialog.querySelector('#case-study-description'),type=dialog.querySelector('#case-study-type'),link=dialog.querySelector('#case-study-link');
 document.querySelectorAll('[data-case-title]').forEach(button=>button.addEventListener('click',()=>{
  title.textContent=button.dataset.caseTitle;
  category.textContent=button.dataset.caseCategory;
  desc.textContent=button.dataset.caseDescription;
  type.textContent=button.dataset.caseCategory;
  link.href=button.dataset.caseLink;
  link.textContent=button.dataset.caseAction+' ↗';
  dialog.showModal();
 }));
 dialog.querySelector('#close-case-study')?.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
})();


(() => {
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
// Creative Universe — live type specimen inspired by interactive type testers.
const specimen=$('#type-lab-specimen'), specimenText=$('#type-lab-text'), specimenWeight=$('#type-lab-weight'), weightValue=$('#type-lab-weight-value');
if(specimen&&specimenText&&specimenWeight){
 const updateSpecimen=()=>{specimen.textContent=specimenText.value.trim()||'Ideas into identity.';specimen.style.fontWeight=specimenWeight.value;if(weightValue)weightValue.value=specimenWeight.value};
 specimenText.addEventListener('input',updateSpecimen);specimenWeight.addEventListener('input',updateSpecimen);updateSpecimen();
}
// Digital Dimension — quick filters keep the project index easy to scan.
const projectFilters=$$('[data-project-filter]'), digitalProjects=$$('[data-project-kind]');
projectFilters.forEach(button=>button.addEventListener('click',()=>{
 const filter=button.dataset.projectFilter;
 projectFilters.forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active))});
 digitalProjects.forEach(card=>{card.hidden=filter!=='all'&&card.dataset.projectKind!==filter});
}));

})();

/* Premium interaction layer — scroll progress, reveal choreography and pointer light. */
(() => {
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const progress=document.createElement('div');
 progress.className='reading-progress';progress.setAttribute('aria-hidden','true');
 progress.innerHTML='<span></span>';document.body.appendChild(progress);
 const fill=progress.firstElementChild;
 let ticking=false;
 const updateProgress=()=>{const max=document.documentElement.scrollHeight-window.innerHeight;fill.style.transform='scaleX('+(max>0?window.scrollY/max:0)+')';ticking=false};
 window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateProgress);ticking=true}},{passive:true});
 updateProgress();
 const revealTargets=document.querySelectorAll('.portal-intro,.realm-choice,.realm-hero > *, .realm-section-head,.creative-featured > *, .archive-title,.archive-tile,.type-lab,.realm-about > *, .realm-contact > *, .digital-project,.digital-process > *, .digital-contact > *');
 if(!reduce&&'IntersectionObserver'in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.12,rootMargin:'0px 0px -35px 0px'});
  revealTargets.forEach((el,index)=>{el.classList.add('reveal-item');el.style.setProperty('--reveal-delay',Math.min(index%4,3)*75+'ms');observer.observe(el)});
 }else revealTargets.forEach(el=>el.classList.add('is-visible'));
 if(window.matchMedia('(pointer:fine)').matches&&!reduce){
  const cursor=document.createElement('div');cursor.className='studio-cursor';cursor.innerHTML='<span></span>';cursor.setAttribute('aria-hidden','true');document.body.appendChild(cursor);
  let x=-100,y=-100,raf=0;
  window.addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;if(!raf)raf=requestAnimationFrame(()=>{cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';raf=0})},{passive:true});
  document.querySelectorAll('a,button,.realm-toggle').forEach(el=>{el.addEventListener('pointerenter',()=>cursor.classList.add('is-hover'));el.addEventListener('pointerleave',()=>cursor.classList.remove('is-hover'))});
 }
 document.querySelectorAll('.realm-choice,.digital-project,.archive-tile').forEach(el=>{
  el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--spot-x',(e.clientX-r.left)+'px');el.style.setProperty('--spot-y',(e.clientY-r.top)+'px')},{passive:true});
 });
})();
