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
// The switch navigates between the two independent portfolio realms.
document.querySelectorAll('[data-realm-toggle]').forEach(input=>input.addEventListener('change',()=>{window.location.href=input.checked?'digital.html':'creative.html'}));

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
