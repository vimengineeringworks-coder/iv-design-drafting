(() => {
const {sqrt,ceil,floor,cos,sin,tan,PI}=Math, rad=PI/180;
const topics=[
 ['Solar','Modules','IEC 61215 · IEC 61730','Compare qualification and safety evidence with the exact module model.'],
 ['Solar','Array design','IEC 62548-1:2023 + AMD1:2025 · IEC 62548 (legacy) · NEC 690 (US)','Check voltage extremes, conductor protection and isolation against local requirements.'],
 ['Solar','Trackers','IEC 62817','Review qualification for the selected tracker configuration.'],
 ['Solar','Commissioning','IEC 62446-1','Document inspections, polarity and electrical tests before handover.'],
 ['Solar','Monitoring','IEC 61724-1','Align irradiance and production records over the same interval.'],
 ['Solar','Inverters','IEC 62109-1/2 · IEC 61727 · IEEE 1547','Review converter safety and utility interconnection settings separately.'],
 ['Electrical','PV cables','EN 50618 · IEC 62930','Review insulation, environmental exposure and DC rating.'],
 ['Electrical','AC cables','IEC 60287-1-1 · IEC 60364-5-52 · IS 7098-1:2025 and Part 2:2011 · IS 1255','Check installation conditions, grouping, thermal rating and voltage drop.'],
 ['Electrical','Transformers','IEC 60076-1, -2, -5 · IS 2026 parts 1–5','Compare ratings, temperature rise, fault withstand and site derating.'],
 ['Electrical','Fault current','IEC 60909-0:2016','Collect network impedances and source contributions for each fault location.'],
 ['Electrical','Switchgear','IEC 62271-100/200 · IEC 60947-2 · IS 13118 (legacy reference, verify status)','Compare calculated duties with breaking, making and withstand ratings.'],
 ['Electrical','Earthing','IEEE 80-2013 (inactive-reserved) · IS 3043','Review measured soil layers, grid geometry, fault duration and touch and step voltages. Confirm the adopted design basis with the authority.','https://standards.ieee.org/ieee/80/4089/'],
 ['Electrical','Lightning','IS/IEC 62305 · NF C 17-102','Select a locally accepted protection method. Keep conventional and early streamer emission methods separate.'],
 ['Wind','Turbines','IEC 61400-1 · IEC 61400-12-1 · IEC 61400-24','Review design conditions, power performance testing and lightning protection.'],
 ['Storage','BESS & hybrid','IEC 62933-5-2:2025 · IS 17067 series · UL 9540 · UL 9540A · NFPA 855','Review system certification, fire test reports and local fire authority requirements. Spacing depends on the installation.'],
 ['Civil','Steel & loads','IS 800 · IS 875 part 3','Establish wind actions and review member and connection capacity.'],
 ['Civil','Foundations','IS 456 · IS 2911','Check concrete design and pile assumptions against the soil investigation.'],
 ['Civil','Access roads','IRC:37','Review subgrade and expected traffic for flexible pavement design.'],
 ['India','Electrical safety','CEA Safety Regulations 2023 · 2026 amendment effective 1 April 2027','Supersedes the 2010 rules; CEA Safety Amendment Regulations, 2026 becomes effective on 1 April 2027. Confirm all applicable amendments for the project date.','https://www.cea.nic.in/api/regulation-report/view/en/63f8dec7-c88e-407d-a3f5-4f90697b0134#page=5'],
 ['India','Grid connectivity','CEA Technical Standards for Connectivity to the Grid','Check connection voltage, protection, metering and ride-through obligations including applicable amendments.','https://www.cea.nic.in/regulations-subcategory/b1ec8840-865c-47b7-926f-168e4b18b1d8?lang=en'],
 ['India','Grid operations','CERC Indian Electricity Grid Code (IEGC) 2023 · State Grid Codes','Check scheduling and dispatch obligations with the relevant state commission, load dispatch centre and utility.','https://www.cercind.gov.in/Current_reg.html'],
 ['Civil','Site area','Project criteria · land-use and planning approvals','Check parcel boundaries, setbacks and exclusions with the local planning authority.']
,
 ['Storage','Cells & converters','IEC 62619 · IEC 62620 · IEC 63056 · IEC 62909-1','Distinguish industrial cell performance, battery safety and bidirectional converter requirements.'],
 ['Storage','Fire and explosion review','NFPA 68 / 69 · NBC India Part 4 · IS 2189','Review venting, prevention and detection separately with the fire authority. UL 9540A describes testing. It does not by itself approve a site layout.'],
 ['Electrical','Grid power quality & incident energy','IEEE 519 · IEEE 2800 · IEEE 1584','Identify the point of common coupling and the applicable interconnection rules. Calculate arc incident energy separately for the equipment and clearing time.'],
 ['Electrical','Control systems','IEC 62443 · IEC 62351','Identify the relevant security requirements for industrial control equipment and power-system communications.'],
 ['Storage','Lithium transport','IS 18237:2023 · UN Manual of Tests and Criteria 38.3','Check transport classification, test summary and documentation for the actual battery and shipping route.'],
 ['India','Battery waste','Battery Waste Management Rules 2022 and amendments','Determine the responsible producer, registration, take-back and reporting obligations for each entity. Verify current amendments with CPCB.'],
 ['India','Tamil Nadu projects','TNERC · Tamil Nadu Electricity Grid Code · CEIG · TNPCB · Fire and Rescue Services','Check the state gazette, project connection category and individual permit conditions. Electrical, environmental and fire approvals require separate evidence.'],
 ['India','Ancillary services','CERC Ancillary Services Regulations 2022','Review participation eligibility, metering and settlement separately from grid connectivity. Check current amendments and procedures.']
];
const sources=[
 [
  [
   "IEC 61215-1",
   "https://webstore.iec.ch/en/publication/61345"
  ],
  [
   "IEC 61215-2",
   "https://webstore.iec.ch/en/publication/61350"
  ],
  [
   "IEC 61730-1",
   "https://webstore.iec.ch/en/publication/59803"
  ],
  [
   "IEC 61730-2",
   "https://webstore.iec.ch/en/publication/63895"
  ]
 ],
 [
  [
   "IEC 62548-1",
   "https://webstore.iec.ch/en/publication/64171"
  ]
 ],
 [
  [
   "IEC 62817",
   "https://webstore.iec.ch/en/publication/117199"
  ]
 ],
 [
  [
   "IEC 62446-1",
   "https://webstore.iec.ch/en/publication/63726"
  ]
 ],
 [
  [
   "IEC 61724-1",
   "https://webstore.iec.ch/en/publication/65561"
  ],
  [
   "Sandia PR",
   "https://pvpmc.sandia.gov/modeling-guide/5-ac-system-output/pv-performance-metrics/performance-ratio/"
  ]
 ],
 [
  [
   "IEC 62109-1",
   "https://webstore.iec.ch/en/publication/86154"
  ],
  [
   "IEC 62109-2",
   "https://webstore.iec.ch/en/publication/6471"
  ],
  [
   "IEC 61727",
   "https://webstore.iec.ch/en/publication/5736"
  ],
  [
   "IEEE 1547",
   "https://standards.ieee.org/ieee/1547/5915/"
  ]
 ],
 [
  [
   "IEC 62930",
   "https://webstore.iec.ch/en/publication/28067"
  ],
  [
   "BSI catalogue",
   "https://knowledge.bsigroup.com/products/electric-cables-for-photovoltaic-systems-btde-not258"
  ]
 ],
 [
  [
   "IEC 60287-1-1",
   "https://webstore.iec.ch/en/publication/68118"
  ],
  [
   "IEC 60364-5-52",
   "https://webstore.iec.ch/en/publication/1878"
  ],
  [
   "Voltage drop guide",
   "https://www.electrical-installation.org/enwiki/Calculation_of_voltage_drop_in_steady_load_conditions"
  ]
 ],
 [
  [
   "IEC 60076-1",
   "https://webstore.iec.ch/en/publication/588"
  ],
  [
   "IEC 60076-2",
   "https://webstore.iec.ch/en/publication/599"
  ],
  [
   "IEC 60076-5",
   "https://webstore.iec.ch/en/publication/603"
  ],
  [
   "BIS compendium",
   "https://services.bis.gov.in/tmp/compendium_2025-06-02-05-15-17.pdf#page=3"
  ]
 ],
 [
  [
   "IEC 60909-0",
   "https://webstore.iec.ch/en/publication/24100"
  ]
 ],
 [
  [
   "IEC 62271-100",
   "https://webstore.iec.ch/en/publication/62785"
  ],
  [
   "IEC 62271-200",
   "https://webstore.iec.ch/en/publication/96236"
  ],
  [
   "IEC 60947-2",
   "https://webstore.iec.ch/en/publication/66277"
  ]
 ],
 [],
 [
  [
   "IEC 62305-1",
   "https://webstore.iec.ch/en/publication/27136"
  ],
  [
   "AFNOR",
   "https://www.boutique.afnor.org/en-gb/standard/nf-c17102/protection-of-structures-and-of-open-areas-against-lightning-using-early-st/fa038296/4092"
  ]
 ],
 [
  [
   "IEC 61400-1",
   "https://webstore.iec.ch/en/publication/26423"
  ],
  [
   "IEC 61400-12-1",
   "https://webstore.iec.ch/en/publication/68499"
  ],
  [
   "IEC 61400-24",
   "https://webstore.iec.ch/en/publication/32050"
  ]
 ],
 [
  [
   "IEC 62933-5-2",
   "https://webstore.iec.ch/en/publication/68297"
  ],
  [
   "UL 9540A",
   "https://www.ul.com/services/ul-9540a-test-method?productId=UL9540A_4_S_20191112"
  ],
  [
   "NFPA 855",
   "https://www.nfpa.org/codes-and-standards/nfpa/855"
  ],
  [
   "UL overview",
   "https://www.ul.com/services/energy-storage-system-testing-and-certification"
  ]
 ],
 [
  [
   "BIS steel preview",
   "https://www.services.bis.gov.in/tmp/SR800.pdf#page=1"
  ]
 ],
 [],
 [
  [
   "IRC background",
   "https://irc.nic.in/admnis/admin/showimg.aspx?ID=449#page=1"
  ]
 ],
 [
  [
   "2026 gazette §1(2)",
   "https://www.cea.nic.in/api/dashboardReports/view-pdf/en/365079a8-5310-4afa-a62c-9953b542faed#page=5"
  ]
 ],
 [],
 [],
 [],
 [
  [
   "IEC 62619",
   "https://webstore.iec.ch/en/publication/64073"
  ],
  [
   "IEC 62620",
   "https://webstore.iec.ch/en/publication/7268"
  ],
  [
   "IEC 63056",
   "https://webstore.iec.ch/en/publication/29224"
  ],
  [
   "IEC 62909-1",
   "https://webstore.iec.ch/en/publication/69114"
  ]
 ],
 [
  [
   "NFPA 68",
   "https://www.nfpa.org/codes-and-standards/nfpa-68-standard-development/68"
  ],
  [
   "NFPA 69",
   "https://www.nfpa.org/codes-and-standards/nfpa-standard-development-list/69"
  ]
 ],
 [
  [
   "IEEE 1584",
   "https://standards.ieee.org/ieee/1584/5802/"
  ],
  [
   "IEEE 519",
   "https://standards.ieee.org/ieee/519/10677/"
  ],
  [
   "IEEE 2800",
   "https://standards.ieee.org/ieee/2800/10453/"
  ]
 ],
 [
  [
   "IEC 62443",
   "https://www.iec.ch/taxonomy/term/778"
  ],
  [
   "IEC 62351",
   "https://webstore.iec.ch/en/publication/6912"
  ]
 ],
 [
  [
   "Government transport notice",
   "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2202970&lang=1&reg=3"
  ]
 ],
 [
  [
   "CPCB rules",
   "https://cpcb.nic.in/uploads/hwmd/BR_SOP.pdf#page=28"
  ]
 ],
 [
  [
   "Tamil Nadu gazette",
   "https://www.stationeryprinting.tn.gov.in/gazette_list_details.php?date=MjAyNi0wMy0xMQ%3D%3D&id=MTA%3D"
  ]
 ],
 [
  [
   "CERC register",
   "https://cercind.gov.in/Current_reg.html"
  ]
 ]
];
// Each input pairs a unit-bearing label and example with optional inclusive bounds and integer flag.
const count=(label,value)=>[label,value,1,1e7,true];
const pct=(label,value)=>[label,value,0.01,100];
const tools=[
 [1,'PV capacity & DC/AC ratio','Ground-mounted PV layout',[
 count('Tables',649),count('Modules / table',28),['Module Wp',720],count('Inverters',37),['Unit kW',330]],
 (t,m,w,n,k)=>[['DC MWp',t*m*w/1e6],['AC MW',n*k/1000],['DC/AC',t*m*w/(1000*n*k)]],
 'DC = tables × modules per table × Wp ÷ 10⁶. AC = units × kW ÷ 1,000. Divide DC by AC for the ratio.',
 'Nameplate ratings exclude losses and export limits.'],
 [1,'String voltage window','String sizing tool',[
 ['Voc (V)',48.9],['Vmp (V)',40.9],['Voc coefficient (%/°C)',-0.24,-2,0],['Vmp coefficient (%/°C)',-0.29,-2,0],['Cold cell °C',5,-80,25],['Hot cell °C',70,25,110],['DC ceiling (V)',1500],['MPPT minimum (V)',500],['MPPT maximum (V)',1500]],
 (v,m,b,g,c,h,d,p,u)=>{const x=v*(1+b*(c-25)/100),y=m*(1+g*(h-25)/100);
 const coldMp=m*(1+g*(c-25)/100),max=floor(Math.min(d/x,u/coldMp));
 if(y<=0||m>=v||p>=u||u>d||coldMp>=x||y>=v*(1+b*(h-25)/100))throw Error('Check voltage limits, coefficients and temperatures.');
 if(ceil(p/y)>max)throw Error('No string length meets both voltage limits.');
 return [['Cold Voc (V)',x],['Hot Vmp (V)',y],['Min modules',ceil(p/y)],['Cold Vmp (V)',coldMp],['Max modules',max]]},
 'V(T) = V₂₅ × [1 + coefficient × (T − 25) ÷ 100]. Round MPPT minimum ÷ hot Vmp up and the smaller of DC ceiling ÷ cold Voc and MPPT maximum ÷ cold Vmp down.',
 'Voltage screen only. Verify cold start, current, bifacial gain, tolerances and each component rating separately.'],
 [1,'Row pitch & shadow','Pitch tool · December solstice',[
 ['Latitude °N',23.6,0,65],['Table slope length (m)',4.6],['Tilt °',15,0,89],['Hours from solar noon',3.5,0,5.5]],
 (l,w,t,h)=>{l*=rad;t*=rad;const d=-23.45*rad,a=Math.asin(sin(l)*sin(d)+cos(l)*cos(d)*cos(h*15*rad));
 if(a<=0)throw Error('Sun below horizon. Choose a time closer to noon.');
 const z=(sin(l)*sin(a)-sin(d))/(cos(l)*cos(a)),s=w*sin(t)*z/tan(a);
 return [['Sun height °',a/rad],['Row gap (m)',s],['Pitch (m)',w*cos(t)+s]]},
 'Pitch = length × cos(tilt) + gap. Gap = rise × cos(solar offset from south) ÷ tan(sun height).',
 'Level ground and south-facing rows. No low-sun cap. Near the horizon, check terrain and local shading with a time series.'],
 [4,'Specific yield & performance ratio','January generation example',[
 ['AC energy (MWh)',621.41,0],['DC rating (MWp)',4.3264],['Plane irradiation (kWh/m²)',172]],
 (e,p,h)=>[['Yield (kWh/kWp)',e/p],['PR (%)',100*e/p/h]],
 'Yield = AC energy ÷ DC rating. PR = yield ÷ reference hours × 100. Reference hours use 1 kW/m².',
 'Use the same period for both measurements. Example inputs are rounded.'],
 [13,'Wind energy & capacity factor','Eight-turbine software study',[
 count('Turbines',8),['Unit MW',4.2],['Net capacity factor (%)',31.31937,0,100]],
 (n,p,f)=>[['Installed MW',n*p],['Annual MWh',n*p*87.6*f]],
 'Annual MWh = turbines × unit MW × 8,760 × net capacity factor ÷ 100.',
 'The example factor comes from the simulated P50 of 92,184.18 MWh. This does not rerun the wind resource model.'],
 [14,'BESS capacity & backup','BESS quick sizing tool',[
 ['Output MW',5],['Duration (h)',2],pct('Depth of discharge (%)',85),['Round-trip efficiency (%)',90,50,100],['Container MWh',5.015],['Converter MW',2.5]],
 (p,h,d,r,u,k)=>{const e=p*h*100/d/sqrt(r/100),n=ceil(e/u);return [['Delivered MWh',p*h],['Gross MWh',e],['Containers',n],['Converters',ceil(p/k)],['Energy-limited hours',n*u*d/100*sqrt(r/100)/p]]},
 'Gross energy = MW × hours ÷ (usable fraction × √round-trip efficiency). Round container and converter counts up independently.',
 'Assumes symmetric efficiency and full rated discharge capability. Check auxiliary loads, ageing and power limits.'],
 [14,'Hybrid energy balance','Hybrid dispatch · year one',[
 ['Solar MWh',24143.4,0],['Wind MWh',92184.18,0],['Battery charge MWh',4659.86,0],['Discharge MWh',4076.93,0],['Unrecovered MWh',1426.65,0]],
 (s,w,c,d,u)=>{if(u>s+w||c>s+w-u||d>c)throw Error('Check energy flows. This example assumes no grid charging or net draw from opening storage.');return [['Generation MWh',s+w],['Storage net MWh',d-c],['Net export MWh',s+w-c+d-u]]},
 'Net export = solar + wind − charging + discharging − unrecovered curtailment.',
 'Annual reconciliation before line losses, without grid charging or net draw from opening storage. The 8,760-hour model reported 114,317.99 MWh. Rounded inputs can differ by 0.01 MWh.'],
 [7,'Three-phase parallel runs & loss','Cable tool · 240 mm² aluminium XLPE on tray',[
 ['Current (A)',200],['Line voltage (V)',800],['One-way length (m)',100],['Power factor',.95,.01,1],['Operating R (Ω/km)',.1477],['X (Ω/km)',.068,0],['Derated A per run',388.9],pct('Drop budget (%)',1.5)],
 (i,v,l,p,r,x,a,b)=>{const drop=sqrt(3)*i*l*(r*p+x*sqrt(1-p*p))/1000,n=ceil(Math.max(i/a,100*drop/v/b));return [['Parallel runs',n],['Drop (V)',drop/n],['Drop (%)',100*drop/n/v],['Loss (kW)',3*i*i*l*r/1e6/n]]},
 'One-run drop = √3 × A × km × (R × PF + X × √(1 − PF²)). Round up the larger of current ÷ ampacity and drop ÷ allowed volts. Loss = 3I²R × km ÷ runs.',
 'Balanced lagging load with equal sharing and fixed derating. Rounded R and X give 5.596 V vs 5.595 V in the export. Recheck grouping, fault withstand and installation for the selected size.'],
 [8,'Transformer bank loading','Transformer comparison · option A',[
 ['Plant kW',11880],['Power factor',.95,.5,1],count('Units',3),['Unit kVA',5000]],
 (p,f,n,k)=>[['Demand kVA',p/f],['Bank kVA',n*k],['Loading (%)',100*p/f/n/k],['Units at full rating',ceil(p/f/k)]],
 'Demand = kW ÷ power factor. Loading = demand ÷ installed kVA × 100.',
 'Steady load only. Allow for site conditions, redundancy and overload policy.'],
 [9,'Three-phase fault current','Short-circuit tool · HV bus',[
 ['Declared initial fault MVA',1500,1],['HV bus kV',33],['X/R ratio',10,.5]],
 (s,v,x)=>{const i=s/(sqrt(3)*v);return [['Initial RMS (kA)',i],['Peak (kA)',sqrt(2)*(1.02+.98*Math.exp(-3/x))*i]]},
 'Initial current = declared initial fault MVA ÷ (√3 × kV). Peak = √2 × [1.02 + 0.98 exp(−3 ÷ X/R)] × initial current.',
 'Use a supplied initial three-phase fault level at this bus, already adjusted for the study case. Peak uses one equivalent X/R. Excludes downstream impedances and additional sources. No breaker selection.'],
 [11,'Earth grid & conductor area','Earthing tool · uniform soil',[
 ['Soil ρ (Ω·m)',60,1],['Grid length (m)',40,5],['Width (m)',30,5],['Rods',12,0,1e5,true],['Rod length (m)',3,1],['Fault kA',31.5,.5],['Clearing time (s)',.5,.05],['k (A·√s/mm²)',80]],
 (r,l,w,n,h,i,t,k)=>{const a=l*w,b=(floor(l/5)+1)*w+(floor(w/5)+1)*l+n*h;return [['Buried length (m)',b],['Resistance (Ω)',r*(1/b+(1+1/(1+.6*sqrt(20/a)))/sqrt(20*a))],['Thermal area (mm²)',1000*i*sqrt(t)/k]]},
 'For area A and buried length L, R = ρ × [1/L + (1 + 1/(1 + 0.6√(20/A)))/√(20A)]. Thermal area = fault amperes × √seconds ÷ k.',
 'Nominal 5 m mesh, 0.6 m burial. Verify conductor material, fault split, temperatures and k independently. The original example failed the touch voltage check (1,122 V vs 735 V limit). Resistance alone cannot establish safety.'],
 [21,'Civil site area','Land area example',[
 ['Gross m²',72801.9],['Setbacks m²',3014.54,0],['Slope exclusions m²',29448.37,0]],
 (a,b,c)=>{if(b+c>a)throw Error('Exclusions exceed the site area.');return [['Net m²',a-b-c],['Net hectares',(a-b-c)/1e4],['Developable (%)',100*(a-b-c)/a]]},
 'Net area = gross area − setbacks − slope exclusions. Divide by 10,000 for hectares.',
 'Exclude overlapping polygons only once. Developable area is not a foundation assessment.']
];
const steps=[
 '649 × 28 = 18,172 modules. 18,172 × 720 Wp = 13.08384 MWp. 37 × 330 kW = 12.21 MW.',
 'At 5 °C, Voc = 48.9 × 1.048 = 51.2472 V. At 70 °C, Vmp = 40.9 × 0.8695 = 35.56255 V. Round 500 ÷ 35.56255 up to 15 and min(1,500 ÷ 51.2472, 1,500 ÷ 43.2722) down to 29.',
 '4.6 × cos(15°) = 4.443 m. At 20.64° sun height and 51.05° offset the gap is 1.987 m. Pitch = 4.443 + 1.987 = 6.430 m.',
 '621.41 ÷ 4.3264 = 143.63 kWh/kWp. Dividing by 172 reference hours gives 83.51% using rounded irradiation.',
 '8 × 4.2 = 33.6 MW. At 31.31937% net utilisation, 33.6 × 8,760 × 0.3131937 ≈ 92,184 MWh.',
 '5 × 2 = 10 MWh. 10 ÷ (0.85 × √0.90) ≈ 12.40 MWh. 12.40 ÷ 5.015 requires three whole containers.',
 '24,143.40 + 92,184.18 − 4,659.86 + 4,076.93 − 1,426.65 = 114,318 MWh.',
 'The 1.5% budget permits 12 V at 800 V. One run drops about 5.60 V and carries 200 A against 388.9 A derated ampacity. Loss = 3 × 200² × 0.1477 × 0.1 ≈ 1,772 W.',
 '11,880 ÷ 0.95 = 12,505 kVA. Three 5,000 kVA units provide 15,000 kVA, giving 83.37% loading.',
 '1,500 ÷ (√3 × 33) ≈ 26.24 kA. The peak multiplier is approximately 2.47.',
 '9 × 30 + 7 × 40 + 12 × 3 = 586 m buried. Thermal area = 31,500 × √0.5 ÷ 80 ≈ 278.4 mm².',
 '72,801.90 − 3,014.54 − 29,448.37 = 40,338.99 m². Divide by 10,000 for 4.034 hectares.'
];
if(typeof document==='undefined'){module.exports={tools,topics,sources,steps};return}
const root=document.querySelector('#standards');
const el=(tag,parent,text,cls)=>{
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(text!==undefined)node.textContent=text;
 parent.append(node);return node;
};
const fmt=n=>n!==0&&Math.abs(n)<.00001?n.toExponential(3):n.toLocaleString('en-US',{maximumFractionDigits:5});
const list=root.querySelector('.kc-list'),search=root.querySelector('input'),filter=root.querySelector('select');
const tabs=[...root.querySelectorAll('.kc-tabs button')];
let mode=0;
const items=[];
function card(topic,title,subtitle,type){
 const box=el('details',list);
 box.name='kc-item';
 const header=el('summary',box),label=el('span',header);
 el('strong',label,title);el('small',label,subtitle);
 const body=el('div',box,undefined,'kc-body');
 items.push({type,box,group:topic[0],key:[...topic,title,subtitle].join(' ').toLowerCase()});
 return body;
}
for(const [id,title,source,fields,calc,formula,note] of tools){
 const topic=topics[id],body=card(topic,title,topic[0]+' · '+source,0);
 const grid=el('div',body,undefined,'kc-grid');
 const inputs=fields.map(([label,value,min=.000001,max=1e9,int])=>{
  const input=el('input',el('label',grid,label));
  Object.assign(input,{type:'number',required:true,min,max,step:int?'1':'any',value});
  return input;
 });
 const result=el('output',body);
 const actions=el('div',body,undefined,'kc-actions');
 const reset=el('button',actions,'Reset example');
 const more=el('details',body);
 el('summary',more,'Formula & worked example');
 el('p',more,formula);
 el('p',more,steps[items.length-1]);
 const values=fields.map(f=>f[1]);
 el('strong',more,calc(...values).map(([k,v])=>k+' = '+fmt(v)).join('  ·  '));
 el('p',more,'Related references — '+topic[2]);
 el('p',body,note,'kc-note');
 function update(){
  result.replaceChildren();
  try{
   const bad=inputs.findIndex(i=>!i.validity.valid||!Number.isFinite(i.valueAsNumber));
   if(bad>=0)throw Error(fields[bad][0]+' requires '+(fields[bad][4]?'a whole number':'a value')+' between '+inputs[bad].min+' and '+inputs[bad].max+'.');
   for(const [k,v] of calc(...inputs.map(i=>i.valueAsNumber))){
    if(!Number.isFinite(v)||Math.abs(v)>Number.MAX_SAFE_INTEGER)throw Error('Check the input units and range.');
    const metric=el('span',result,k);el('b',metric,fmt(v));
   }
  }catch(e){result.textContent=e.message}
 }
 grid.oninput=update;
 reset.onclick=()=>{inputs.forEach((i,j)=>i.value=values[j]);update()};
 update();
}
for(const topic of topics){
 const [group,name,code,note,url]=topic;
 const body=card(topic,name,code,group==='India'?2:1);
 el('p',body,note);
 const refs=[...sources[topics.indexOf(topic)]];
 if(url)refs.unshift(['Official source',url]);
 if(!refs.length)refs.push(['BIS catalogue','https://www.bis.gov.in/']);
 for(const [label,href] of refs){
  const a=el('a',body,label+' ↗','kc-ref');Object.assign(a,{href,target:'_blank',rel:'noopener noreferrer'});
 }
}
function render(){
 tabs.forEach((t,i)=>t.setAttribute('aria-pressed',String(i===mode)));
 const q=search.value.trim().toLowerCase().split(/\s+/);
 let shown=0;
 for(const {box,key,type,group} of items){
  box.hidden=type!==mode||!!filter.value&&filter.value!==group||!q.every(s=>key.includes(s));
  if(!box.hidden)shown++;
 }
 root.querySelector('.kc-count').textContent=shown?shown+' of '+items.filter(x=>x.type===mode).length:'No matches. Try another term or discipline.';
}
function switchView(i){
 mode=i;search.value='';filter.replaceChildren(new Option('All disciplines',''));
 for(const name of new Set(items.filter(x=>x.type===mode).map(x=>x.group)))filter.add(new Option(name,name));
 filter.hidden=i===2;
 render();
}
tabs.forEach((t,i)=>t.onclick=()=>switchView(i));
search.oninput=filter.onchange=render;
switchView(0);items[0].box.open=true;
})();



