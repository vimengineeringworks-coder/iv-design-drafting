(() => {
  const groups = [
    {name:'CAD Layout Preparation', tag:'Solar CAD', images:['assets/cad-layout-workspace.png','assets/cad-rooftop-3d.png','assets/cad-sld.png'], intro:'Prepare PV layouts and drawing sets for engineering review.', faq:[
      ['Can I import site boundaries?','The CAD workspace supports KML and DXF boundary import. Review the imported scale and geometry before placing modules.'],
      ['Which 3D views are available?','Inspect the PV layout in the 3D view. Available export options include DAE and OBJ.'],
      ['Which drawing formats can I export?','The workspace provides DXF, PDF, SVG and PNG exports, plus a multi-sheet drawing set and a CSV bill of materials.'],
      ['How are string and layout warnings reviewed?','Use the design review and inspector panels to inspect input-dependent warnings and string sizing. Verify equipment data and applicable requirements before release.'],
      ['Where are projects saved?','Use Save to download a project file to your device. Reopen it using Open.'] ]},
    {name:'GA Structure Design',tag:'Structures',images:['assets/structure-overview.png','assets/structure-detail.png','assets/structure-sheets.png'],intro:'Review solar support structures, member arrangements and fabrication outputs.',faq:[
      ['Can I inspect the structure in 3D?','The structural workspace provides 3D views and analysis visualisations for the selected model.'],
      ['Can I prepare fabrication drawings?','The fabrication and sheet-set views support review of member geometry and drawing sheets.'],
      ['How are quantities reviewed?','Review the fabrication and BOQ outputs against the selected geometry and material inputs.'],
      ['Are structural checks ready for construction?','Checks depend on loads, supports, materials and code assumptions. A qualified engineer must verify the final design and foundations.'] ]},
    {name:'Substation Design',tag:'Electrical and civil',images:['assets/ht_mv_sld.svg','assets/transformer_diagram.svg','assets/civil-plan.svg'],intro:'Coordinate preliminary electrical layouts, studies and civil drawings.',faq:[
      ['Which voltage levels are supported?','The substation workspace targets preliminary Indian substation engineering from 11 to 220 kV. Confirm the equipment and design basis for each application.'],
      ['Which drawings can I generate?','The drawing workspace includes single-line, site, earthing, building, elevation, foundation, cable and schedule outputs.'],
      ['Can I export drawings?','The workspace supports DXF drawing sets and visual exports. Native DWG conversion requires the configured local AutoCAD bridge.'],
      ['Can I use protection settings directly?','Review fault levels, CT data, coordination and utility requirements with a protection engineer before issuing settings.'] ]},
    {name:'Tender Analysis',tag:'Procurement',images:['assets/tender-example.svg'],intro:'Screen tender documents and trace key requirements back to source clauses.',faq:[
      ['Which files can be screened?','The engine supports PDF, DOCX, XLSX, PPTX, TXT, Markdown, CSV and HTML. Scanned pages need OCR first.'],
      ['Can I trace requirements to the source?','The evidence matrix and key requirements output include source references for review.'],
      ['How are conflicting values handled?','Multiple candidate values are retained for review. Check the source clauses and amendments to determine precedence.'],
      ['Does it need an internet connection?','Local screening runs offline. Optional AI review sends extracted text to the configured API and may incur charges.'] ]},
    {name:'General support',tag:'Access and workflow',images:[],intro:'Answers about access and engineering review.',faq:[
      ['How do I access CAD Layout?','Open cad.ivdesign.in, enter an approved email and use the six-digit code sent to that inbox.'],
      ['How long does a CAD session last?','The current session lasts up to eight hours. Signing out or clearing cookies requires a new code.'],
      ['Can I request a demonstration?','Use Request Demo to send your details and the software you want to review.'],
      ['Are sample results final engineering designs?','Sample outputs illustrate the workflow. Verify inputs, standards and calculations for the specific site before issuing drawings.'] ]}
  ];
  const root=document.getElementById('softwareGuide'), faq=document.getElementById('faqGuide');
  if(!root||!faq)return;
  const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
  for(const g of groups.filter(g=>g.images.length)){
    const card=make('article','','guide-card');card.append(make('small',g.tag),make('h2',g.name),make('p',g.intro));
    const gallery=make('div','','guide-images');gallery.dataset.gallery=g.name;
    for(const [i,src] of g.images.entries()){
      const fig=make('figure'),img=make('img');img.src=src;img.alt=g.name+' sample '+(i+1);img.loading='lazy';
      if(src.endsWith('.png')){
        const picture=make('picture','','asset-picture'),source=make('source');
        source.type='image/webp';source.srcset=src.replace(/\.png$/,'.webp');
        picture.append(source,img);fig.append(picture);
      }else fig.append(img);
      fig.append(make('figcaption',i===0?'Sample output':'Additional view'));gallery.append(fig);
    }
    card.append(gallery);const a=make('a','Ask about this software →');a.href='#demo';card.append(a);root.append(card);
  }
  const search=document.getElementById('faqSearch'),count=document.getElementById('faqCount');
  for(const g of groups){
    const section=make('details','','faq-group');section.append(make('summary',g.name+' · '+g.faq.length+' questions'));
    const body=make('div','','faq-answers');
    for(const [q,a] of g.faq){const d=make('details','','faq-answer');d.append(make('summary',q),make('p',a));body.append(d)}
    section.append(body);faq.append(section);
  }
  function filter(){
    const term=search.value.trim().toLowerCase();let n=0;
    for(const group of faq.children){let matches=0;for(const item of group.querySelectorAll('.faq-answer')){
      const show=!term||item.textContent.toLowerCase().includes(term)||group.firstElementChild.textContent.toLowerCase().includes(term);
      item.hidden=!show;if(show){matches++;if(term)item.open=true}
    }group.hidden=!matches;if(term&&matches)group.open=true;n+=matches}
    count.textContent=n+' questions';
  }
  search.addEventListener('input',filter);
  document.getElementById('faqExpand').onclick=()=>faq.querySelectorAll('details:not([hidden])').forEach(d=>d.open=true);
  document.getElementById('faqCollapse').onclick=()=>faq.querySelectorAll('details').forEach(d=>d.open=false);
  filter();
})();
