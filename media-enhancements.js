(() => {
  function sizeImage(img) {
    const src = img.getAttribute('src');
    if (!src) return;
    const path = new URL(src, document.baseURI).pathname.split('/').slice(-2).join('/');
    const size = mediaDimensions[path];
    if (size) {
      img.width = size[0];
      img.height = size[1];
    }
    if (!img.hasAttribute('loading')) img.loading = 'lazy';
    if (!img.hasAttribute('fetchpriority')) img.setAttribute('fetchpriority', 'low');
  }
  document.querySelectorAll('img').forEach(sizeImage);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes' && record.target.tagName === 'IMG') sizeImage(record.target);
      for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.tagName === 'IMG') sizeImage(node);
        node.querySelectorAll('img').forEach(sizeImage);
      }
    }
  }).observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:['src']});
})();
