(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const menuButton = $('.menu-toggle');
  const nav = $('#primary-nav');
  const archiveGrid = $('#archive-grid');
  const count = $('#archive-count');
  const dialog = $('#project-dialog');
  const dialogImage = $('#dialog-image');
  const dialogTitle = $('#dialog-title');
  const dialogCaption = $('#dialog-caption');
  const dialogIndex = $('#dialog-index');
  let projects = [];
  let activeImages = [];
  let activeProject = '';
  let activeIndex = 0;

  $('#year').textContent = new Date().getFullYear();

  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  });
  $$('.primary-nav a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
  }));

  const imageExists = path => typeof path === 'string' && /^(assets\/|\.\/assets\/)/.test(path);
  const safeText = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function renderArchive(filter = 'all') {
    if (!archiveGrid) return;
    const visible = projects.filter(project => filter === 'all' || project.category === filter);
    count.textContent = String(visible.length).padStart(2, '0') + ' PROJECTS / ' + String(projects.reduce((n,p)=>n+(p.images?.length||0),0)).padStart(2,'0') + ' IMAGES';
    if (!visible.length) {
      archiveGrid.innerHTML = '<p class="archive-loading">No projects in this category yet.</p>';
      return;
    }
    archiveGrid.innerHTML = visible.map((project, index) => {
      const image = (project.images || []).find(imageExists);
      if (!image) return '';
      return '<button class="archive-card" type="button" data-project="' + safeText(project.key) + '" style="animation-delay:' + Math.min(index * 55, 330) + 'ms" aria-label="Open ' + safeText(project.title) + ' project"><span class="archive-thumb"><img src="' + safeText(image) + '" alt="' + safeText(project.title) + ' project preview" loading="lazy"></span><span class="archive-meta"><strong>' + safeText(project.title) + '</strong><span>' + safeText(project.label || project.category) + '</span></span></button>';
    }).join('');
  }

  async function loadArchive() {
    try {
      const response = await fetch('archive.json', { headers: { 'Accept': 'application/json' } });
      if (!response.ok) throw new Error('Archive request failed: ' + response.status);
      const data = await response.json();
      projects = Array.isArray(data) ? data.filter(p => p && typeof p.key === 'string' && Array.isArray(p.images)) : [];
      renderArchive();
    } catch (error) {
      archiveGrid.innerHTML = '<p class="archive-loading">The archive could not load. Please refresh to try again.</p>';
      count.textContent = 'ARCHIVE UNAVAILABLE';
      console.error(error);
    }
  }
  $$('.filter-button').forEach(button => button.addEventListener('click', () => {
    $$('.filter-button').forEach(item => {
      const selected = item === button;
      item.classList.toggle('is-active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    renderArchive(button.dataset.filter || 'all');
  }));

  function openProject(key) {
    const project = projects.find(item => item.key === key);
    if (!project) return;
    activeProject = key;
    activeImages = project.images.filter(imageExists);
    if (!activeImages.length) return;
    activeIndex = 0;
    dialogTitle.textContent = project.title;
    updateGallery();
    if (typeof dialog.showModal === 'function') dialog.showModal();
  }
  function updateGallery() {
    const path = activeImages[activeIndex];
    dialogImage.src = path;
    dialogImage.alt = activeProject + ' project image ' + (activeIndex + 1);
    dialogCaption.textContent = activeProject.toUpperCase() + ' / SELECTED WORK';
    dialogIndex.textContent = String(activeIndex + 1).padStart(2,'0') + ' / ' + String(activeImages.length).padStart(2,'0');
  }
  function moveGallery(direction) {
    if (!activeImages.length) return;
    activeIndex = (activeIndex + direction + activeImages.length) % activeImages.length;
    updateGallery();
  }
  document.addEventListener('click', event => {
    const card = event.target.closest('[data-project]');
    if (card) openProject(card.dataset.project);
  });
  $('.dialog-close')?.addEventListener('click', () => dialog.close());
  $('.gallery-prev')?.addEventListener('click', () => moveGallery(-1));
  $('.gallery-next')?.addEventListener('click', () => moveGallery(1));
  dialog?.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  document.addEventListener('keydown', event => {
    if (!dialog?.open) return;
    if (event.key === 'ArrowLeft') moveGallery(-1);
    if (event.key === 'ArrowRight') moveGallery(1);
  });

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    $$('.section-heading, .featured-card, .archive-heading, .manifesto-body, .service-row').forEach(element => {
      element.classList.add('reveal');
      observer.observe(element);
    });
  }
  loadArchive();
})();