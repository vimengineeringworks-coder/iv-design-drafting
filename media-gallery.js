(() => {
  const dialog = document.getElementById('mediaViewer');
  const image = document.getElementById('viewerImage');
  const caption = document.getElementById('viewerCaption');
  const count = document.getElementById('viewerCount');
  const groups = new Map();
  let active = [], index = 0, trigger = null;

  document.querySelectorAll('[data-gallery]').forEach(group => {
    const name = group.dataset.gallery;
    const figures = group.matches('figure') ? [group] : [...group.querySelectorAll('figure')];
    for (const figure of figures) {
      const img = figure.querySelector('img');
      if (!img) continue;
      const link = img.closest('a');
      const full = link && /\.svg(?:\?|$)/i.test(link.href) ? link.href : img.src;
      const label = figure.querySelector('figcaption')?.textContent.trim() || img.alt;
      const item = {src: full, alt: img.alt, label};
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name).push(item);
      let control = link;
      if (!control) {
        control = document.createElement('button');
        control.type = 'button';
        const media = img.closest('picture') || img;
        media.replaceWith(control);
        control.append(media);
      }
      control.classList.add('gallery-trigger');
      control.setAttribute('aria-label', 'Enlarge ' + label);
      control.addEventListener('click', event => {
        event.preventDefault();
        active = groups.get(name);
        index = active.indexOf(item);
        trigger = control;
        show();
        dialog.showModal();
      });
    }
  });
  function show() {
    const item = active[index];
    image.src = item.src;
    image.alt = item.alt;
    caption.textContent = item.label;
    count.textContent = `Image ${index + 1} of ${active.length}`;
    document.getElementById('viewerPrev').disabled = active.length < 2;
    document.getElementById('viewerNext').disabled = active.length < 2;
  }
  function move(step) {
    if (!active.length) return;
    index = (index + step + active.length) % active.length;
    show();
  }
  document.getElementById('viewerPrev').onclick = () => move(-1);
  document.getElementById('viewerNext').onclick = () => move(1);
  document.getElementById('viewerClose').onclick = () => dialog.close();
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    image.removeAttribute('src');
    trigger?.focus();
  });
})();
