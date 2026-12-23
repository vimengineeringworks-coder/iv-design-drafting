// Solution summaries use the site's existing test outputs and engineering records.
const solutionRecords = {
  solar: {
    title:'Solar PV design', intro:'Lay out PV tables within a site boundary and review module counts, pitch and setbacks.',
    image:'assets/solar-plan.svg', output:'#solar-sheet', focus:'PV Layout',
    steps:['Set the site boundary and setbacks.','Define table dimensions, tilt and row pitch.','Review the table count and export the layout.'],
    evidence:'The sample layout test returned 362 tables, with 28 modules per table. The test checked that every table was inside the example boundary. Shading and energy yield depend on separate inputs.'
  },
  wind: {
    title:'Wind farm design', intro:'Review turbine positions and estimated annual energy for a wind farm layout.',
    image:'assets/wind-plan.svg', output:'#wind-sheet', focus:'Wind Farm Design',
    steps:['Enter the boundary and wind assumptions.','Review turbine positions and wake estimates.','Compare the P50 and P90 energy estimates.'],
    evidence:'The sample used eight 4.2 MW turbines, totaling 33.6 MW. Modelled P50 and P90 energy were 92.18 and 82.50 GWh per year. These are estimates under the test assumptions.'
  },
  bess: {
    title:'Battery storage design', intro:'Review installed and usable energy, converter rating and the duration available from a BESS.',
    image:'assets/storage-plan.svg', output:'#storage-sheet', focus:'BESS Design',
    steps:['Enter the energy and duration targets.','Review usable capacity and converter rating.','Check whether the energy budget meets the target duration.'],
    evidence:'The sample sizing result gave 12.371 MWh installed, 10.515 MWh usable and a 3.093 MW converter. The simplified loss-adjusted energy budget falls short of the four-hour target.'
  },
  hybrid: {
    title:'Hybrid systems', intro:'Review solar, wind and battery energy flows against a shared grid export limit.',
    image:'assets/hybrid-flow.svg', output:'#hybrid-sheet', focus:'Solar + Wind + BESS Hybrid & IRR',
    steps:['Set generation profiles and battery capacity.','Run the dispatch study with the grid limit.','Review annual export, storage transfers and curtailment.'],
    evidence:'The sample dispatch used 12.54 MW solar AC, 33.6 MW wind, a 10 MW / 20 MWh battery and a 28 MW export limit. Battery charge and discharge are internal energy transfers.'
  },
  ga: {
    title:'GA structure design', intro:'Inspect general arrangement views, member geometry and preliminary structural checks for a PV table.',
    image:'assets/structure-ga-sample.svg', output:null, focus:'GA Structure Design',
    steps:['Set the table geometry and design inputs.','Review member arrangement and bracing.','Inspect the drawing and preliminary utilisation results.'],
    evidence:'The recorded sample used 15° tilt and 39 m/s wind input. The software reported 0.593 maximum utilisation and a foundation PASS for that example. Independent structural review is required.'
  },
  substation: {
    title:'Substation design', intro:'Review the electrical collection interface and single-line drawing alongside preliminary protection checks.',
    image:'assets/ht_mv_sld.svg', output:'#grid-sheet', focus:'Substation Design',
    steps:['Define the transformer and switchgear arrangement.','Review the single-line diagram and fault inputs.','Verify protection and earthing with approved study data.'],
    evidence:'The sample drawing shows a 33 kV switchboard. Separate audit records identify unverified CT data and an earthing touch/step failure in a sample. Final settings and earthing require independent approval.'
  },
  civil: {
    title:'Civil works', intro:'Review access-road routes connecting the entrance, substation and transformer stations.',
    image:'assets/civil-plan.svg', output:'#civil-plan', focus:'Civil works',
    steps:['Set the site boundary and connection points.','Review the routed access roads and widths.','Inspect quantities and confirm grading with survey data.'],
    evidence:'The sample road test returned four segments. Its checks confirmed the routed centre lines stayed within the example boundary. Construction grading and pavement design require site-specific verification.'
  }
};

function renderSolution(key) {
  const record = solutionRecords[key];
  if (!record) return false;
  const get = id => document.getElementById(id);
  get('solutionCrumb').textContent = get('solutionTitle').textContent = record.title;
  get('solutionIntro').textContent = record.intro;
  get('solutionEvidence').textContent = record.evidence;
  get('solutionLayoutLink').hidden = key !== 'solar';
  get('solutionImage').src = record.image;
  get('solutionImage').alt = record.title + ' demonstration output';
  get('solutionCaption').textContent = 'Demonstration output · Select the image to enlarge';
  get('solutionZoom').onclick = () => {
    get('solutionFullImage').src = record.image;
    get('solutionFullImage').alt = record.title + ' demonstration output';
    get('solutionViewer').showModal();
  };
  get('solutionDemo').onclick = () => {
    const select = get('demoFocus');
    if (![...select.options].some(option => option.value === record.focus))
      select.add(new Option(record.focus, record.focus));
    select.value = record.focus;
    get('demoStatus').textContent = '';
  };
  get('solutionOutput').href = record.output || '#demo';
  get('solutionOutput').textContent = record.output ? 'Inspect sample output →' : 'Discuss this output →';
  get('solutionOutput').onclick = record.output ? null : get('solutionDemo').onclick;
  get('solutionSteps').replaceChildren(...record.steps.map(step => {
    const li = document.createElement('li'); li.textContent = step; return li;
  }));
  get('solutionNav').replaceChildren(...Object.entries(solutionRecords).map(([id, item]) => {
    const a = document.createElement('a'); a.href = '#solution-' + id; a.textContent = item.title;
    if (id === key) a.setAttribute('aria-current', 'page');
    return a;
  }));
  return true;
}
