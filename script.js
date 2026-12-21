const byId = id => document.getElementById(id);

function updateRoiPreview() {
  const resco = byId('inpModel').value === 'RESCO';
  byId('selfUseField').hidden = resco;
  byId('tariffLabel').textContent = resco ? 'Fixed PPA tariff (₹/kWh)' : 'Fixed export tariff (₹/kWh)';
  byId('outSecondLabel').textContent = resco ? '25-year host savings' : 'Simple payback (after tax)';
  const number = id => byId(id).valueAsNumber;
  const ids = ['inpSolar','inpWind','inpBess','inpCapex','inpTariff','inpRetail'];
  if (!resco) ids.push('inpSelfUse');
  const result = ids.some(id => !byId(id).validity.valid || number(id) > 1e7) ? null :
    FinanceModel.calculate({
      solar:number('inpSolar'), wind:number('inpWind'), bess:number('inpBess'),
      capex:byId('inpCapex').value === '' ? null : number('inpCapex'),
      tariff:number('inpTariff'), retail:number('inpRetail'),
      selfUse:resco ? 100 : number('inpSelfUse'), model:resco ? 'RESCO' : 'CAPEX'
    });
  if (!result || !Object.values(result).every(v => v === null || Number.isFinite(v))) {
    for (const id of ['outMwh', 'outCapex', 'outIrr', 'outSecond']) byId(id).textContent = '—';
    byId('roiBreakdown').textContent = 'Enter valid non-negative values and a self-consumption percentage from 0 to 100.';
    return;
  }
  const {energy, cost, revenue, opex, cash, savings, irr, payback} = result;
  byId('outMwh').textContent = Math.round(energy).toLocaleString() + ' MWh';
  byId('outCapex').textContent = '₹ ' + cost.toFixed(1) + ' Cr';
  byId('outIrr').textContent = irr === null ? 'N/A' : (irr * 100).toFixed(1) + '%';
  byId('outSecond').textContent = resco ? '₹ ' + savings.toFixed(1) + ' Cr' :
    cost === 0 ? 'N/A' : payback === null ? 'No payback in 25 yrs' : payback.toFixed(1) + ' yrs';
  byId('roiBreakdown').textContent = 'Annual revenue / avoided cost ₹ ' + revenue.toFixed(2) +
    ' Cr · Operating expenses ₹ ' + opex.toFixed(2) + ' Cr · After-tax cash flow ₹ ' + cash.toFixed(2) + ' Cr';
}
document.querySelector('.form-grid').addEventListener('input', updateRoiPreview);
document.querySelector('.form-grid').addEventListener('change', updateRoiPreview);
updateRoiPreview();

const menu = byId('menuButton');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.nav')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const form = byId('demoForm');
form.addEventListener('input', () => { byId('draft').hidden = true; });
byId('copyDraft').addEventListener('click', async () => {
  const draft = byId('draftText');
  const status = byId('copyStatus');
  try {
    await navigator.clipboard.writeText(draft.value);
    status.textContent = 'Draft copied.';
  } catch {
    draft.focus();
    draft.select();
    status.textContent = 'Text selected. Press Ctrl+C or use your device’s copy command.';
  }
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const value = id => byId(id).value.trim();
  const subject = 'IV Design & Drafting Demo Request — ' + value('demoCompany');
  const body = [
    'Name: ' + value('demoName'), 'Company: ' + value('demoCompany'),
    'Email: ' + value('demoEmail'), 'Focus: ' + value('demoFocus'),
    '', 'Notes: ' + value('demoNotes')
  ].join('\r\n');
  byId('draftText').value = subject + '\n\n' + body;
  const link = byId('openEmail');
  link.href = 'mailto:meganathan@ivdesign.in?subject=' + encodeURIComponent(subject)
    + '&body=' + encodeURIComponent(body);
  byId('draft').hidden = false;
  byId('copyStatus').textContent = '';
  byId('draftText').focus();
});

const catalog = [
  ['Projects and workspaces', 'Create, save and reopen .ivproj files. Compare design variants, choose a workspace directory and review diagnostics. Access contextual help, tutorials and license synchronization.'],
  ['Site boundaries and weather', 'Import site boundaries, inspect satellite imagery and check nearby grid substations. Use NASA POWER or PVGIS climate data, or import hourly TMY3, EPW and CSV files.'],
  ['Terrain and hydrology', 'Work with elevation models (DEM), OpenTopography, slope and contour maps. Review drainage and export topographic surveys as A0 DXF sheets and reports.'],
  ['GA Structure Design', 'Prepare general arrangement drawings for PV mounting structures. Coordinate table geometry, module orientation, tilt and support locations.'],
  ['PV Layout and capacity', 'Size grid-connected plants and C&I rooftops. Compare ground mounts, fixed tilt, single-axis trackers and ballasted RCC roofs. Optimize pitch, tilt and inverter loading ratio (ILR) in batches.'],
  ['Off-grid and solar pumping', 'Set up standalone systems and evaluate pumping requirements from daily water volume, total head, operating hours and pump efficiency.'],
  ['Equipment and datasheets', 'Search the SQLite catalog for modules, inverters, transformers, batteries, wind turbines and balance-of-system equipment. Import PDF datasheets and batch-load PAN and OND files.'],
  ['Yield and uncertainty', 'Inspect horizon shading, shadow spacing, GHI curves, monthly balances and loss waterfalls. Review P50 and P90 estimates, 25-year ageing and 8,760 hourly values in CSV.'],
  ['Roads and civil works', 'Plan internal roads and pavement under IRC:37. Check road grades against terrain, then inspect piling, shoulders, fencing and equipment pads in the 3D view.'],
  ['Wind and hybrid dispatch', 'Model wind turbine production and combine wind and solar profiles at a shared grid connection. Track export limits, curtailment, storage charging and discharge across 8,760 hours.'],
  ['Battery storage (BESS)', 'Size cells through grid connection, review thermal loads, dispatch and LCOS. Examine arc flash, fire and gas, civil requirements, SCADA, FAT/SAT, HAZOP and EPR checklists.'],
  ['DC strings and cables', 'Check cold open-circuit voltage (Voc) and MPPT limits. Size copper or aluminium AC/DC cables, apply derating and review voltage drop, losses and DC, AC and MV schedules.'],
  ['Substation Design and transformers', 'Compare transformer costs and losses over 25 years. Review nameplate and derated loading, duty and standby units, N−1 capacity and substation equipment schedules.'],
  ['Protection and earthing', 'Calculate IEC 60909 fault currents, earth strip sizes, touch and step potentials. Check lightning coverage, rolling sphere radius, surge protection devices (SPD) and standards schedules.'],
  ['Electrical drawings', 'Trace the single-line diagram (SLD) from PV strings to the point of interconnection. Review low-voltage pooling, transformer connections, high-voltage switchgear and protection diagrams.'],
  ['CAD and model exchange', 'Export AutoCAD and BricsCAD DXF layouts, AutoLISP plotting files, SketchUp geometry, interactive 3D views and ETAP or DIgSILENT bus models in JSON or CSV.'],
  ['Quantities and procurement', 'Review structured bills of materials (BOM), turnkey bills of quantities (BOQ), quantity reconciliation, multi-currency costing, traceability workbooks and PDF submission reports.'],
  ['Investment and returns', 'Compare owner-funded CAPEX and RESCO power purchase agreements (PPA). Review cash flows, IRR, LCOE, debt coverage (DSCR), depreciation, battery augmentation and host savings.'],
  ['Reports and audits', 'Export engineering reports, equipment lists, cable and drawing schedules, Excel workbooks and hourly audit data. Review standards compliance and simulation diagnostics.']
];
const cards = catalog.map(([name, description]) => {
  const item = document.createElement('article');
  const heading = document.createElement('h3');
  heading.textContent = name;
  const info = document.createElement('p');
  info.textContent = description;
  item.append(heading, info);
  byId('catalog').append(item);
  return item;
});
function filterFeatures() {
  const terms = byId('featureSearch').value.trim().toLowerCase().split(/\s+/);
  const count = cards.filter(card => {
    const text = card.textContent.toLowerCase();
    card.hidden = !terms.every(term => text.includes(term));
    return !card.hidden;
  }).length;
  byId('matchCount').textContent = count ? count + ' of ' + cards.length + ' topics' : 'No matches. Try a shorter term.';
}
byId('featureSearch').addEventListener('input', filterFeatures);
filterFeatures();

const sheets = [
  ['Solar layout', 'solar-plan', 'The DXF layout fits 362 tables inside a 6 m setback. Zoom in to see the module columns.'],
  ['Wind farm', 'wind-plan', 'Eight turbine positions on a 5 km square site. Rotor symbols are enlarged for clarity.'],
  ['BESS sizing', 'storage-plan', 'Three containers give 10.52 MWh usable DC energy. At 3.093 MW the energy budget allows about 3.25 hours AC with symmetric losses, below the four-hour target.'],
  ['Hybrid dispatch', 'hybrid-flow', 'Simulated solar and wind share a 28 MW export limit. Unrecovered curtailment of 1.427 GWh explains the gap after battery transfers.'],
  ['Civil works', 'civil-plan', 'A separate road study connects the entrance, substation and three transformer stations.'],
  ['DC strings', 'dc_sld', 'Follow the 24-module strings into the inverter’s 12 MPPT channels.'],
  ['AC collection', 'lt_ac_sld', 'Trace the inverter outputs to the 800 V collector switchboard.'],
  ['Transformer', 'transformer_diagram', 'Inspect the Dyn11 winding connections between the 800 V and 33 kV sides.'],
  ['Grid connection', 'ht_mv_sld', 'Follow the feeders through the 33 kV vacuum circuit breaker switchboard.'],
  ['Protection', 'protection_diagram', 'Review the protection scheme alongside the switchgear drawing.']
];
const choices = byId('sheetChoices');
function selectSheet(i) {
  const [name, file, note] = sheets[i];
  Array.from(choices.children).forEach((button, n) => button.setAttribute('aria-pressed', String(n === i)));
  for (const id of ['sheetPreview','fullSheet']) {
    byId(id).src = 'assets/' + file + '.svg';
    byId(id).alt = name + ' test schematic. ' + note;
  }
  byId('sheetTitle').textContent = name;
  byId('sheetNote').textContent = note;
}
sheets.forEach(([name], i) => {
  const button = document.createElement('button');
  button.textContent = String(i + 1).padStart(2, '0') + '   ' + name;
  button.addEventListener('click', () => selectSheet(i));
  choices.append(button);
});
selectSheet(0);
let scale = 1;
function zoomSheet(value) {
  scale = Math.min(6, Math.max(1, value));
  byId('fullSheet').style.width = scale * 100 + '%';
  byId('smaller').disabled = scale === 1;
  byId('larger').disabled = scale === 6;
}
function openSheet() {
  zoomSheet(1);
  byId('viewer').showModal();
  byId('sheetScroll').scrollTo(0, 0);
}
byId('enlarge').onclick = byId('viewSheet').onclick = openSheet;
byId('closeSheet').onclick = () => byId('viewer').close();
byId('larger').onclick = () => zoomSheet(scale + 1);
byId('smaller').onclick = () => zoomSheet(scale - 1);


