(() => {
  const get = id => document.getElementById(id);
  const groups = {
    studios: {studios:'Products','software-guide':'Software guide',features:'Feature finder',workflow:'PV workflow','structure-release':'Structure design','cad-test-results':'CAD results','cad-sample-gallery':'CAD samples'},
    results: {charts:'Results',drawings:'Drawings',layout3d:'3D PV layout',terrain:'3D terrain',roi:'Returns'},
    toolkit: {toolkit:'Calculators',deliverables:'Exports'},
    standards: {standards:'Standards & calculations',pricing:'Deployment',faq:'Support FAQ'}
  };
  const products = ['pv-layout','ga-structure','substation','wind','bess','hybrid'];
  const sheetLinks={'solar-sheet':0,'wind-sheet':1,'storage-sheet':2,'hybrid-sheet':3,'civil-plan':4,'grid-sheet':8};
  const panels = [...document.querySelectorAll('main > section')];
  const sub = get('subnav');
  function collapse(item, heading, name) {
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    // Each card expands independently.
    summary.textContent = heading.textContent;
    heading.replaceWith(details);
    details.append(summary);
    while(details.nextSibling) details.append(details.nextSibling);
  }
  document.querySelectorAll('.studio-card,.faq-card,#catalog article').forEach(item=>{
    collapse(item,item.querySelector('h2,h3,h4'),item.parentElement.className || 'catalog');
  });
  const productGrid=document.querySelector('.studios-grid');
  for(const id of ['bess','wind','pv-layout'])productGrid.prepend(get(id));
  for(const id of products){
    const card=get(id);
    const link=card.querySelector('a[href="#demo"]') || document.createElement('a');
    if(!link.parentNode){
      link.href='#demo';link.textContent='Request a demo';
      const li=document.createElement('li');li.append(link);card.querySelector('ul').append(li);
    }
    link.onclick=()=>{ get('demoFocus').value=card.dataset.focus || card.querySelector('summary').textContent;get('demoStatus').textContent=''; };
  }
  function route(){
    const hash = location.hash.slice(1);
    let selected = hash==='results'?'charts':hash;
    const solutionKey = hash.startsWith('solution-') ? hash.slice(9) : '';
    if(Object.hasOwn(solutionRecords, solutionKey) && renderSolution(solutionKey)) selected='solutions';
    if(products.includes(hash))selected='studios';
    if(Object.hasOwn(sheetLinks,hash))selected='drawings';
    if(!panels.some(section=>section.id===selected))selected='home';
    const key=Object.keys(groups).find(k=>Object.hasOwn(groups[k],selected))||selected;
    panels.forEach(section=>section.hidden=section.id!==selected);
    if(selected==='layout3d')window.dispatchEvent(new Event('layout-view-show'));
    document.querySelectorAll('#navLinks a').forEach(a=>{
      const active=key==='results'?'charts':key;
      if(a.hash==='#'+active)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    sub.replaceChildren();
    sub.hidden=!groups[key];
    for(const [id,label] of Object.entries(groups[key]||{})){
      const a=document.createElement('a');
      a.href='#'+id;
      a.textContent=label;
      if(id===selected)a.setAttribute('aria-current','page');
      sub.append(a);
    }
    if(products.includes(hash))get(hash).querySelector('details').open=true;
    if(Object.hasOwn(sheetLinks,hash))selectSheet(sheetLinks[hash]);
    if(get('plantDialog').open)get('plantDialog').close();
    if(get('viewer').open)get('viewer').close();
    if(get('solutionViewer').open)get('solutionViewer').close();
    setMenu(false);
    window.scrollTo({top:0,behavior:'instant'});
  }
  const openPlant=()=>{
    get('plantDialog').querySelector('img').src=get('plantImage').src;
    get('plantDialog').showModal();
  };
  for(const id of ['openPlant','expandPlant']) if(get(id))get(id).onclick=openPlant;
  get('closePlant').onclick=()=>get('plantDialog').close();
  window.addEventListener('hashchange',route);
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href^="#"]');
    if(link && link.hash==='#main-content'){
      e.preventDefault();get('main-content').focus();get('main-content').scrollIntoView();return;
    }
    if(link && link.hash===location.hash){e.preventDefault();route()}
  });
  route();
})();



