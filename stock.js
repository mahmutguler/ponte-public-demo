// Kiosk stock. Made-up kiosks and made-up products: no real medicine names, no real label rules.
// Fixed code only. AI is not used here: it does not pick, rank or replace a product.
const KIOSKS=[{id:'k1',name:'Kiosk 1, clinic entrance',pt:'Quiosque 1, entrada da clínica',km:0},{id:'k2',name:'Kiosk 2, market street',pt:'Quiosque 2, rua do mercado',km:1.2},{id:'k3',name:'Kiosk 3, bus station',pt:'Quiosque 3, estação de autocarros',km:3.4}];
const HERE='k1';
// self = a pharmacist would have to approve the product for self-service. Marked here only for the demo.
// use = what the made-up package says it is for. A fixed list, not chosen by AI.
const ITEMS=[{id:'A',self:true,use:['cough','headache'],name:'Demo Tablet A',minAge:12},{id:'B',name:'Demo Tablet B',minAge:18,notPreg:true},{id:'C',self:true,use:['stomach'],name:'Demo Sachet C',minAge:0},{id:'D',self:true,use:['cough'],name:'Demo Syrup D',minAge:0,notCond:['diabetes']},{id:'E',name:'Demo Capsule E',minAge:18,notCond:['kidney','heart']},{id:'F',name:'Demo Tablet F',minAge:18,pharmacist:true}];
const newStock=()=>({k1:{A:12,B:3,C:0,D:6,E:0,F:2},k2:{A:4,B:0,C:9,D:2,E:5,F:1},k3:{A:8,B:7,C:15,D:0,E:0,F:0}});
const itemOf=id=>ITEMS.find(x=>x.id===id),kioskOf=id=>KIOSKS.find(x=>x.id===id);
// Nearest kiosk that has this exact product. Never a different product.
const findStock=(stock,id)=>[...KIOSKS].sort((a,b)=>a.km-b.km).find(k=>(stock[k.id]?.[id]||0)>0)||null;
// stop = the label rules the product out for this patient. ask = the doctor must clear this up first.
function labelCheck(it,c){
  const stop=[],ask=[];
  if(it.pharmacist)stop.push('needs a pharmacist, so a kiosk does not release it');
  if(c.age<it.minAge)stop.push(`label says ${it.minAge} or older`);
  if(it.notPreg&&c.preg==='yes')stop.push('label says not in pregnancy');
  if(it.notPreg&&c.preg==='dk')ask.push('check pregnancy first');
  (it.notCond||[]).filter(x=>(c.cond||[]).includes(x)).forEach(x=>stop.push(`label says not with: ${COND[x].toLowerCase()}`));
  if(c.allergy!=='no')ask.push(c.allergy==='yes'?'ask which medicine caused the bad reaction':'ask about bad reactions to medicines');
  if(c.meds!=='no')ask.push(c.meds==='yes'?'ask which medicines the patient takes now':'ask if the patient takes other medicines');
  return{stop,ask};
}
// Can this product be handed over by a kiosk for this decision? Returns '' or the reason why not.
function kioskBlock(id,c,level,step,stock){
  const it=itemOf(id);if(!it)return'Unknown product.';
  if(level==='RED'||level==='DIRECT')return`A ${level} patient needs a person, not a kiosk.`;
  if(step!=='pharmacy'&&step!=='home')return'Kiosk pickup works only with Pharmacy or Home care.';
  const l=labelCheck(it,c);if(l.stop.length)return`${it.name}: ${l.stop.join('; ')}.`;
  return findStock(stock,id)?'':`${it.name} is out of stock at every kiosk.`;
}
function reserve(stock,id){const k=findStock(stock,id);if(!k)return null;stock[k.id][id]--;return{item:id,kiosk:k.id,code:String(1000+Math.floor(Math.random()*9000)),state:'reserved'}}
function release(stock,p){if(p&&p.state==='reserved'){stock[p.kiosk][p.item]++;p.state='released'}}
