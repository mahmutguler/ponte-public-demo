// Simple line pictures, so a patient who does not read well can follow. Drawn for this demo.
const PIC=(()=>{
  const R='#d0392b',Y='#e0a100',wrap=x=>`<svg class="pic" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${x}</svg>`;
  const bust='<circle cx="32" cy="17" r="11"/><path d="M27 28v5M37 28v5M8 60V49c0-9 8-14 19-16M56 60V49c0-9-8-14-19-16"/>',
  person='<circle cx="32" cy="10" r="7"/><path d="M32 17v24M32 24 18 34M32 24l14 10M32 41 22 60M32 41l10 19"/>',
  head='<circle cx="32" cy="36" r="19"/><path d="M25 34v1M39 34v1M26 45c4-3 8-3 12 0"/>',
  drop=(x,y,s,c,f)=>`<path d="M${x} ${y}c${s*.55} ${s*.7} ${s*.8} ${s} ${s*.8} ${s*1.35}a${s*.8} ${s*.8} 0 0 1-${s*1.6} 0c0-${s*.35} ${s*.25}-${s*.65} ${s*.8}-${s*1.35}z" stroke="${c}" fill="${f}"/>`,
  therm=(x=0)=>`<g transform="translate(${x})"><path d="M26 38V12a6 6 0 0 1 12 0v26a12 12 0 1 1-12 0z"/><path d="M32 24v20" stroke="${R}" stroke-width="5"/><circle cx="32" cy="48" r="5" fill="${R}" stroke="${R}"/></g>`,
  eye=f=>`<path d="M5 32c9-14 18-19 27-19s18 5 27 19c-9 14-18 19-27 19S14 46 5 32z" fill="${f}"/><circle cx="32" cy="32" r="8" fill="currentColor"/>`,
  cross=`<path d="M10 10l44 44" stroke="${R}" stroke-width="5"/>`,glass='<path d="M10 30h24l-3 28H13zM12 42h20"/>',up=`<path d="M48 54V20M38 30l10-11 10 11" stroke="${R}" stroke-width="5"/>`,
  toilet='<path d="M14 8h12v22H14zM14 30h36c0 12-7 17-14 18v10H20V46c-4-3-6-8-6-16z"/>',lungs='<path d="M32 8v20M32 24c-4 4-8 2-10-2-8 4-14 18-13 32 8 3 17 1 19-5V28M32 24c4 4 8 2 10-2 8 4 14 18 13 32-8 3-17 1-19-5V28"/>';
  const p={
   fever:therm(),cough:`<circle cx="24" cy="30" r="17"/><path d="M20 26v1M33 38h6"/><path d="M47 30l10-5M48 37h11M47 44l10 5" stroke="${R}"/>`,headache:head+`<path d="M20 12l5 5-4 3 5 5M44 10l-5 6 5 3-5 6" stroke="${R}" />`,
   stomach:person.replace('M32 17v24','M32 17v4M32 40v1')+`<circle cx="32" cy="31" r="9" fill="${R}" stroke="${R}"/>`,urine:drop(24,10,20,'currentColor','none')+`<path d="M48 58c-7 0-10-5-8-11 2 2 3 2 4 0 1-4 1-7 5-10 0 5 7 7 7 13 0 5-3 8-8 8z" stroke="${R}" fill="${R}"/>`,
   other:'<path d="M8 10h48v34H30L18 56V44H8z"/><path d="M20 27v1M32 27v1M44 27v1" stroke-width="6"/>',
   G1:lungs+`<path d="M4 8h12M48 8h12" stroke="${R}"/>`,G2:bust+`<circle cx="32" cy="48" r="8" fill="${R}" stroke="${R}"/>`,G3:`<circle cx="12" cy="46" r="7"/><path d="M19 48h22M41 48l18 6M41 48l18-4M26 48l6 9M4 60h56"/><path d="M20 26l4 4M24 26l-4 4M34 14l5 5M39 14l-5 5M48 26l4 4M52 26l-4 4" stroke="${R}"/>`,
   G4:person+`<path d="M8 20l5 5-5 5 5 5M56 20l-5 5 5 5-5 5M10 46l5 5-5 5M54 46l-5 5 5 5" stroke="${R}"/>`,G5:drop(32,6,25,R,R),G6:person+`<path d="M32 3a7 7 0 0 1 0 14M32 17v24M32 24l14 10M32 41l10 19" stroke="${R}" stroke-width="6"/>`,
   neck:bust+`<path d="M27 31h10" stroke="${R}" stroke-width="9"/>`,vomit:glass+up,F3:eye(Y),C1:`<circle cx="26" cy="26" r="18"/><path d="M20 22v1M34 34h8"/>`+drop(47,38,9,R,R)+drop(34,46,7,R,R),C4:lungs+`<path d="M4 44c3-4 5 4 8 0M52 44c3-4 5 4 8 0" stroke="${R}"/>`,
   H1:head+`<path d="M36 2 26 16h11L27 32" stroke="${R}" stroke-width="5"/>`,H3:head+`<path d="M15 26l34-4M14 32l36-4" stroke="${R}" stroke-width="5"/>`,H4:eye('none')+cross,S2:drop(20,16,12,'currentColor','none')+`<path d="M40 16c12-6 20 6 10 12s-20-4-8-8M42 40l4 4M46 40l-4 4M54 48l4 4M58 48l-4 4" stroke="${R}"/>`,
   S3:toilet+drop(50,40,8,R,R),U1:therm(-16)+`<g transform="translate(14)"><circle cx="32" cy="12" r="7"/><path d="M32 19v26M32 45l-6 15M32 45l6 15"/><circle cx="32" cy="38" r="6" fill="${R}" stroke="${R}"/></g>`,U2:drop(32,8,22,'currentColor','none')+cross,
   allergy:head+[[20,30],[44,30],[24,41],[42,42],[32,24]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.5" fill="${R}" stroke="${R}"/>`).join(''),meds:'<rect x="6" y="22" width="52" height="20" rx="10"/><path d="M32 22v20"/>',
   yes:'<path d="M10 34l14 14 30-34" stroke-width="7"/>',no:'<path d="M14 14l36 36M50 14 14 50" stroke-width="7"/>',dk:'<path d="M20 22c0-16 26-16 26 0 0 10-13 9-13 20M33 54v1" stroke-width="7"/>',na:'<path d="M12 32h40" stroke-width="7"/>',
   mic:'<rect x="23" y="5" width="18" height="33" rx="9"/><path d="M12 30c0 26 40 26 40 0M32 50v10M22 60h20"/>',sound:'<path d="M8 24h12l16-13v42L20 40H8zM44 23c5 5 5 13 0 18M50 14c11 10 11 26 0 36"/>',stop:'<rect x="14" y="14" width="36" height="36" rx="5" fill="currentColor"/>',
   red:'<path d="M32 6 60 56H4zM32 24v16M32 47v1" stroke-width="5"/>',talk:'<circle cx="18" cy="20" r="9"/><path d="M4 56V46c0-9 28-9 28 0v10"/><path d="M34 8h26v20H48l-8 8v-8h-6z"/>',wait:'<circle cx="32" cy="32" r="26"/><path d="M32 16v17l11 7"/>',ok:'<circle cx="32" cy="32" r="26"/><path d="M20 33l9 9 16-19"/>'};
  Object.assign(p,{F1:p.neck,H2:p.neck,F2:p.vomit,S1:p.vomit,C3:p.fever,H6:p.fever,S4:p.fever});
  return k=>p[k]?wrap(p[k]):'';
})();
