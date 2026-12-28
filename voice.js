// Voice for the patient screens: understanding short spoken answers, listening and reading aloud.
// Loaded as a plain script by index.html; the parsers are also used by tests/voice.test.mjs.

/* ===== Understanding. Strict on purpose: anything unclear returns null and the patient is asked again. ===== */
const vPlain=s=>String(s||'').toLowerCase().replace(/[’`]/g,"'").normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();
const vStrip=s=>vPlain(s).replace(/^((um|uh|well|oh|hum|bem|ah|e|eh) )+/,'').replace(/( (please|thank you|thanks|doctor|sir|madam|por favor|obrigad[oa]|doutora?|senhora?))+$/,'');
const VC={
  dk:/^(i )?(do not|don't|dont) know$|^(i'm |i am )?not sure$|^maybe$|^no idea$|^(eu )?nao sei( bem| dizer)?$|^talvez$|^nao tenho (a )?certeza$/,
  na:/^(it )?(does not|doesn't) apply( to me)?$|^not applicable$|^i('m| am) a man$|^nao se aplica( a mim)?$|^sou homem$/,
  yes:/^(yes|yeah|yep|yup)( yes| yeah)*( i (do|have|am|did))?$|^i (do|have|am)$|^sim( sim)*( tenho| estou| senhor)?$|^(tenho|estou) sim$|^pois (e|tenho)$/,
  no:/^(no|nope)( no)*( i (don't|do not|haven't|have not|am not|didn't|did not))?$|^i (don't|do not|haven't|have not|am not)$|^never$|^nao( nao)*( tenho| estou| tive)?$|^nunca$/};
function hearChoice(text,allowed=['yes','no','dk']){const s=vStrip(text);for(const k of['dk','na','yes','no'])if(allowed.includes(k)&&VC[k].test(s))return k;return null}

const VN={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100,a:1,an:1,
um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,catorze:14,quatorze:14,quinze:15,dezasseis:16,dezesseis:16,dezassete:17,dezessete:17,dezoito:18,dezanove:19,dezenove:19,vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90,cem:100,cento:100};
// Exactly one number, or null. "thirty four", "trinta e quatro" and "34" are the same number.
function hearNumber(text,skipA){
  const w=vPlain(text).split(' '),nums=[];let cur=null,last=0;
  const end=()=>{if(cur!=null)nums.push(cur);cur=null;last=0};
  for(const x of w){
    if(/^\d+$/.test(x)){end();nums.push(+x);continue}
    const v=Object.hasOwn(VN,x)&&!(skipA&&cur==null&&/^(a|an|um|uma)$/.test(x))?VN[x]:null;
    if(v==null){if(!((x==='and'||x==='e')&&cur!=null))end();continue}
    if(cur==null){cur=v;last=v}else if(v===100&&cur<10){cur*=100;last=100}else if((last>=20&&last<100&&v<10)||(last===100&&v<100)){cur+=v;last=v}else{end();cur=v;last=v}
  }
  end();return nums.length===1?nums[0]:null;
}
const hearAge=t=>{const n=hearNumber(t,true);return n!=null&&n<=120&&!/\b(month|week|day|mes|meses|semanas?|dias?)s?\b/.test(vPlain(t))?n:null};
function hearDays(text){
  const s=vPlain(text),units=[...s.matchAll(/\b(day|days|dia|dias|week|weeks|semana|semanas|month|months|mes|meses|year|years|ano|anos)\b/g)].map(m=>m[1]);
  if(!units.length){if(/\b(today|this morning|hoje)\b/.test(s)&&hearNumber(s,true)==null)return 1;if(/\b(yesterday|ontem)\b/.test(s)&&hearNumber(s,true)==null&&!/\b(before|anteontem|antes)\b/.test(s))return 2;const n=hearNumber(s,true);return n>=1?n:null}
  if(units.length>1)return null;
  const n=hearNumber(s);if(n==null||n<1)return null;
  const u=units[0],k=/^(day|dia)/.test(u)?1:/^(week|semana)/.test(u)?7:/^(month|mes)/.test(u)?30:365;
  return n*k<=3650?n*k:null;
}
// Which problem cards the patient's own words point to. It only highlights cards; the patient still chooses.
const VP={fever:/\b(fevers?|feverish|febres?|febril)\b/,cough:/\b(cough\w*|toss\w*|tuss\w*)\b/,headache:/\b(headaches?|head (hurts|aches|pain)|pain in my head|dor(es)? (de|na) cabeca|doi( me)? (muito |um pouco )?a cabeca)\b/,stomach:/\b(diarrh?o?ea|diarreia|vomit\w*|throw(ing)? up|threw up)\b/,urine:/\b(burn\w* (when|while) i (pee|urinate)|burn\w* (when|while) (peeing|urinating)|(pee|urine) burns|hurts (when|to) (i )?(pee|urinate)|ard\w* (a|ao|quando) (urin\w*|faco xixi))\b/};
function hearProblems(text){
  const s=vPlain(text).replace(/\b(no|without|not have|don't have|dont have|sem|nao tenho|nao tive|nao ha) (a |any |o |a )?\w+( nem \w+| or \w+)?/g,' ');
  return Object.keys(VP).filter(k=>VP[k].test(s));
}

/* ===== Listening and reading aloud ===== */
// Inside claude.ai: the page's dictation and tts services. Anywhere else: the browser's own speech functions.
const Voice={hear:null,talk:null,state:'idle',partial:'',lang:'en',on:{},_d:null,_t:null,_r:null,
  async init(changed){
    this.changed=changed;
    if(window.claude&&claude.use){
      claude.use('dictation').then(d=>{if(!d)return;this._d=d;this.hear='page';d.onPartial(({text})=>this._part(text));d.onFinal(({text})=>this._final(text));d.onState(({state})=>this._state(state==='idle'?'idle':'listening'));changed()},()=>{});
      claude.use('tts').then(t=>{if(t){this._t=t;this.talk='page';changed()}},()=>{});
      return;
    }
    if(window.SpeechRecognition||window.webkitSpeechRecognition)this.hear='browser';
    if(window.speechSynthesis){const v=()=>{this.talk='browser';changed()};if(speechSynthesis.getVoices().length)v();else speechSynthesis.addEventListener?.('voiceschanged',v,{once:true})}
    changed();
  },
  _part(t){this.partial=t;this.on.partial?.(t)},_final(t){this.partial='';if(t&&t.trim())this.on.final?.(t.trim())},
  _state(s){if(this.state===s)return;this.state=s;if(s==='idle')this.partial='';this.on.state?.(s)},
  _gone(){this.hear=null;this._state('idle');this.changed()},
  // Call straight from a click.
  listen(lang,long,on){
    this.hush();this.on=on;this.partial='';
    if(this.hear==='page'){this._state('listening');Promise.resolve(this._d.start()).catch(e=>{e&&e.code==='dismissed'?this._state('idle'):this._gone()});return}
    if(this.hear!=='browser')return;
    const R=window.SpeechRecognition||window.webkitSpeechRecognition,r=this._r=new R();r.lang=lang==='pt'?'pt-PT':'en-GB';r.interimResults=true;r.continuous=!!long;
    r.onresult=e=>{let p='';for(let i=e.resultIndex;i<e.results.length;i++){const x=e.results[i];x.isFinal?this._final(x[0].transcript):p+=x[0].transcript}if(p)this._part(p)};
    r.onerror=e=>{if(['not-allowed','service-not-allowed','audio-capture'].includes(e.error))this._gone()};r.onend=()=>{if(this._r===r)this._state('idle')};
    this._state('listening');try{r.start()}catch{this._state('idle')}
  },
  async stop(){if(this.state!=='listening')return;try{this.hear==='page'?await this._d.stop():this._r?.stop()}catch{}if(this.hear==='page')this._state('idle')},
  // Leaves the screen: whatever is still being said no longer counts.
  drop(){this.on={};if(this.state==='listening'){this.state='idle';try{this.hear==='page'?this._d.stop()?.catch?.(()=>{}):this._r?.abort()}catch{}}this.hush()},
  canTalk(lang){return this.talk==='page'||(this.talk==='browser'&&speechSynthesis.getVoices().some(v=>v.localService!==false&&v.lang.toLowerCase().startsWith(lang)))},
  say(text,lang){
    if(!this.canTalk(lang)||this.state==='listening')return;
    if(this.talk==='page'){Promise.resolve(this._t.speak(text.slice(0,2000),{language:lang==='pt'?'pt-BR':'en',rate:.9})).catch(e=>{if(e&&e.code==='not_granted'){this.talk=null;this.changed()}});return}
    speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text),vs=speechSynthesis.getVoices().filter(v=>v.localService!==false);u.voice=vs.find(v=>v.lang.toLowerCase()===(lang==='pt'?'pt-pt':'en-gb'))||vs.find(v=>v.lang.toLowerCase().startsWith(lang));u.lang=u.voice.lang;u.rate=.9;speechSynthesis.speak(u);
  },
  hush(){try{this.talk==='page'?this._t.stop():this.talk&&speechSynthesis.cancel()}catch{}}
};
