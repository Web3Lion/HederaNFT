{
const SERVER='SentX market data', $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const PAL=['#00e0ff','#ff4d9d','#f4f13a','#a78bff','#2ee6a6','#ff9152'];
// Starting view, saved from SentX when the page was built. Replaced by live data as soon as it arrives.
const SNAP_AT='2026-12-29T18:57:29Z';
const SNAP=[
['0.0.878200','Dead Pixels Ghost Club',556756,867342,2323347,132571431,192,283,2435,2444,2399,2132,2000,1390,9412,1404],
['0.0.10818349','Grumpy Ducks',419875,173920,923961,13293841,684,249,397,389,375,420,330,274,4306,806],
['0.0.10942130','Baby Boons',415205,586824,1163934,1163934,1006,1889,280,220,210,null,175,150,2000,249],
['0.0.7864631','Just PFP Art',253551,470647,1119706,29922591,102,250,1799,1993,1980,1825,1423,216,1996,528],
['0.0.6024491','Wild Tigers',225787,106862,627018,4410183,176,98,980,989,985,993,780,540,3332,337],
['0.0.10971024','DOSA: Fragments of the Demon',30580,38426,1389484,1389484,85,87,260,215,220,null,128,288,3333,790],
['0.0.10992608','Mekaro Makers: Genesis',29578,9883,39461,39461,247,105,111,200,null,null,13,44,350,28],
['0.0.10615201','Sarties',6208,15289,56283,1249780,46,97,130,128,139,99,105,335,4000,703],
['0.0.855050','Rooster Cartel Gen 0',4445,7970,13225,278901,7,12,1000,1000,840,650,105,158,549,30],
['0.0.9592473','SkeletGold',4316,1248,10075,464824,26,10,125,125,124,90,40,159,1929,339],
['0.0.1350444','HANGRY BARBOONS',3538,299,8104,26134110,15,1,435,440,299,415,109,830,4444,617],
['0.0.3960556','shenanigans',2515,6598,9113,44640,17,25,214,202,200,202,5,61,301,31],
['0.0.1236771','Earthlings - EARTH-PIN',2449,776,4913,5391597,10,5,90,90,90,90,20,440,4116,273],
['0.0.10128315','Timeless Turtles',2428,2607,22825,5397164,7,9,314,319,330,420,135,226,2222,350],
['0.0.10470342','HederaPunks',1826,3114,54781,1136616,8,12,235,245,245,191,100,283,3100,413],
['0.0.10996425','NIMORI: The Unseen Ones',1320,0,1320,1320,13,0,null,null,null,null,null,3,350,0],
['0.0.781617','HashPimps',1200,325,1525,787244,4,1,300,300,357,470,100,80,700,45],
['0.0.1338000','HGraph Punks Seasons',1111,0,1137,196761,1,0,19,19,19,19,1,701,5543,384],
['0.0.9656915','Hedera Ape Club',1093,252,2003,991762,11,3,49,60,57,93,26,289,2222,399],
['0.0.4841456','DEFIANTS',1013,100,1113,271354,11,1,270,275,275,275,26,179,787,130],
['0.0.993985','Rooster Cartel PFP',1000,7520,8760,177315,3,10,950,950,900,645,105,134,320,25],
['0.0.10610715','HederaCats',990,0,1089,8058,10,0,5,5,5,6,1,59,535,126],
['0.0.7295029','pleasedontstare',950,1800,2750,217359,1,1,2020,2020,2020,2020,367,96,333,25],
['0.0.4125852','Eco\u2019s First Christmas',777,0,777,1441,1,0,776,776,776,776,100,8,9,1],
['0.0.2172422','Pop & Drop',751,0,751,658680,7,0,300,300,300,300,100,117,322,41]
].map(a=>{const k=['token','name','volume','volumeprev','volume1m','volumetotal','sales','salesprev','floor','floor24h','floor7d','floor1m','highestOffer','owners','supply','listed'];return Object.fromEntries(k.map((x,i)=>[x,a[i]]))});

// ---------- helpers ----------
const fmt=n=>n==null||!isFinite(n)?'–':Math.abs(n)>=1e6?(n/1e6).toFixed(Math.abs(n)>=1e7?1:2)+'M':Math.abs(n)>=1e4?(n/1e3).toFixed(Math.abs(n)>=1e5?0:1)+'K':n.toLocaleString('en-US',{maximumFractionDigits:Math.abs(n)<10?2:0});
const full=n=>n==null||!isFinite(n)?'–':n.toLocaleString('en-US',{maximumFractionDigits:2});
const pct=(a,b)=>a==null||!b?null:(a/b-1)*100;
const sgn=p=>p==null||!isFinite(p)?'–':(p>0.05?'▲ ':p<-0.05?'▼ ':'')+Math.abs(p).toFixed(Math.abs(p)<10?1:0)+'%';
const utc=s=>s?Date.parse(s.includes('T')?s:s.replace(' ','T')+'Z'):0;
const ago=t=>{const m=(Date.now()-t)/6e4;return m<1?'just now':m<60?Math.round(m)+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'};
const when=t=>new Date(t).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const url=(t,s)=>'https://sentx.io/nft-marketplace/'+encodeURIComponent(t)+(s?'/'+encodeURIComponent(s):'');
const hash=t=>'#c-'+t.replace(/\./g,'-');
const asc=a=>[...a].sort((x,y)=>x-y);
const med=s=>s.length?(s[(s.length-1)>>1]+s[s.length>>1])/2:null;
const median=a=>med(asc(a));
// Quartiles are the medians of the lower and upper halves, leaving the middle value out when n is odd (the TI-84 method).
function five(a){const s=asc(a),n=s.length;if(!n)return null;const h=n>>1,q1=n>1?med(s.slice(0,h)):s[0],q3=n>1?med(s.slice(n-h)):s[0],iqr=q3-q1,sum=s.reduce((x,y)=>x+y,0),mean=sum/n;
 return{n,min:s[0],q1,med:med(s),q3,max:s[n-1],iqr,lo:q1-1.5*iqr,hi:q3+1.5*iqr,sum,mean,sd:n>1?Math.sqrt(s.reduce((x,y)=>x+(y-mean)**2,0)/(n-1)):null,s}}
// Confidence interval for a median from ranked sales (binomial, no bell-curve assumption). cover is the interval's true confidence.
function ciMed(sorted,cl){const n=sorted.length;if(n<5)return null;let pr=Math.exp(-n*Math.LN2),cum=0,k=0,low=0;if(pr===0){const z=Z[cl];k=Math.max(1,Math.floor((n-z*Math.sqrt(n))/2));return{lo:sorted[k-1],hi:sorted[n-k],cover:cl/100}}
 for(let i=0;i<n/2;i++){cum+=pr;if(2*cum>1-cl/100)break;k=i+1;low=cum;pr*=(n-i)/(i+1)}return k?{lo:sorted[k-1],hi:sorted[n-k],cover:1-2*low}:null}
const Z={90:1.6449,95:1.96,99:2.5758};
function ciMean(q,cl){if(q.n<5||!q.sd)return null;const z=Z[cl],v=q.n-1,t=z+(z**3+z)/(4*v)+(5*z**5+16*z**3+3*z)/(96*v*v)+(3*z**7+19*z**5+17*z**3-15*z)/(384*v**3),m=t*q.sd/Math.sqrt(q.n);return{lo:q.mean-m,hi:q.mean+m}}
// Trading patterns worth a second look. Takes sales in any order, returns reasons per sale id.
function watch(ev){const a=[...ev].sort((x,y)=>x.t-y.t),why=new Map(),add=(e,t)=>{const l=why.get(e.id)||[];l.includes(t)||l.push(t);why.set(e.id,l)},n={self:0,back:0,loop:0,pair:0},by={},pr={},buy={};
 for(const e of a){if(!e.a||!e.b)continue;(by[e.s]??=[]).push(e);buy[e.b]=(buy[e.b]||0)+1;if(e.a===e.b){n.self++;add(e,'Same wallet on both sides');continue}const w=[e.a,e.b].sort(),o=pr[w.join(' ')]??={w,f:[],g:[]};(e.a===w[0]?o.f:o.g).push(e)}
 for(const l of Object.values(by))for(let i=1;i<l.length;i++){if(l[i].a===l[i].b)continue;for(let j=i-1;j>=0;j--)if(l[j].a===l[i].b&&l[j].a!==l[j].b){const d=j===i-1&&l[i].a===l[j].b;d?n.back++:n.loop++;for(let k=j;k<=i;k++)add(l[k],d?'Sold back to the wallet it came from':'Returned to an earlier owner');break}}
 const ps=Object.values(pr);for(const o of ps)if(o.f.length&&o.g.length&&o.f.length+o.g.length>=3){n.pair++;[...o.f,...o.g].forEach(e=>add(e,'These two wallets sell to each other'))}
 const vol=a.reduce((x,e)=>x+e.p,0),fl=a.filter(e=>why.has(e.id)),fv=fl.reduce((x,e)=>x+e.p,0),tb=Object.entries(buy).sort((x,y)=>y[1]-x[1])[0],tp=ps.sort((x,y)=>y.f.length+y.g.length-x.f.length-x.g.length)[0];
 const share=vol?fv/vol:0,bs=tb&&a.length?tb[1]/a.length:0,big=a.length>=10&&bs>=.4,lv=a.length<10?'few':share>=.1||big?'high':share>=.02||(a.length>=10&&bs>=.25)?'some':'low';
 return{why,n,fl,fv,share,lv,tb,bs,tp,N:a.length}}
const colour={};let ci=0;const col=t=>colour[t]??=PAL[ci++%PAL.length];
const mono=n=>{const w=String(n||'?').replace(/[^\p{L}\p{N} ]/gu,' ').trim().split(/\s+/);return(w.length>1?w[0][0]+w[1][0]:(w[0]||'?').slice(0,2)).toUpperCase()};
const tile=c=>`<span class="tile" style="--t:${col(c.token)}">${esc(mono(c.name))}</span>`;

// ---------- movement, with Motion (motion.dev). The page works the same without it, or with reduced motion on ----------
const M=window.Motion?.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches?window.Motion:null,SPRING={type:'spring',stiffness:380,damping:26},seen={};
const fresh=(k,sig)=>seen[k]!==sig&&(seen[k]=sig,true); // true once per new signature, so data refreshes don't replay an entrance
let runs=0;
function move(els,kf,step=0,o=SPRING){els=[...els].filter(Boolean);if(!M||!els.length||document.hidden)return;const id=++runs;els.forEach(e=>e._run=id);
 const done=()=>setTimeout(()=>els.forEach(e=>{if(e._run===id)e.style.transform=e.style.transformOrigin=e.style.opacity=''}),60);try{M.animate(els,kf,{...o,delay:step?M.stagger(step):0}).then(done,done)}catch(e){done()}}
const pop=(els,step=.03)=>move(els,{opacity:[0,1],scale:[.8,1],y:[18,0]},step);
const at={},runOf={};function count(el,k,to,f){const from=at[k]??0,id=runOf[k]=++runs;if(!M||document.hidden||to==null||!isFinite(to)||from===to){at[k]=to;el.textContent=f(to);return}el.textContent=f(from);M.animate(from,to,{duration:.9,ease:'easeOut',onUpdate:v=>{if(runOf[k]===id){at[k]=v;el.textContent=f(v)}},onComplete:()=>{if(runOf[k]===id){at[k]=to;el.textContent=f(to)}}})}
// Writes HTML only when it changed, so a refresh with the same data leaves running animations alone.
const put=(el,h)=>el._h!==h&&(el._h=h,el.innerHTML=h,true);
// Updates a list in place from [key, html] pairs. Items that stay glide to their new spot; returns the elements that are new.
function patch(box,items){const old=new Map(),pos=new Map();for(const e of box.children)if(e._k!=null){old.set(e._k,e);if(M){const m=new DOMMatrix(getComputedStyle(e).transform);pos.set(e._k,[e.offsetLeft+m.e,e.offsetTop+m.f])}}
 const born=[],next=items.map(([k,h])=>{const o=old.get(k);if(o?._h===h)return o;const t=document.createElement('template');t.innerHTML=h.trim();const e=t.content.firstElementChild;e._k=k;e._h=h;if(!o)born.push(e);return e}),keep=new Set(next);
 for(const e of[...box.children])if(!keep.has(e))e.remove();next.forEach((e,i)=>{if(box.children[i]!==e)box.insertBefore(e,box.children[i]||null)});
 if(M)next.map(e=>{const p=pos.get(e._k);return p&&[e,p[0]-e.offsetLeft,p[1]-e.offsetTop]}).forEach(a=>{if(a&&(Math.abs(a[1])>1||Math.abs(a[2])>1))move([a[0]],{x:[a[1],0],y:[a[2],0]},0,{type:'spring',stiffness:220,damping:26})});
 return born}
// Runs fn once per signature, when el scrolls into view. hide keeps a chart invisible until then.
const eyes={};function onSee(k,sig,el,fn,hide){if(!M||!el||seen[k]===sig)return;eyes[k]?.();const go=()=>{if(hide)el.style.opacity='';if(fresh(k,sig))fn()},b=el.getBoundingClientRect();
 if(b.height&&b.top<innerHeight*.9&&b.bottom>0)return go();if(hide)el.style.opacity=0;eyes[k]=M.inView(el,()=>{go()},{amount:hide?.15:0})}
const chart=(k,sig,id,fn)=>{const el=$(id);onSee(k,sig,el,()=>fn(el),true)};
const EASE={duration:.6,ease:[.2,.8,.2,1]},rise=(els,step=.02)=>move(els,{scaleY:[0,1],originY:[1,1]},step,EASE),grow=(els,step=.05)=>move(els,{scaleX:[0,1],originX:[0,0]},step,EASE);
const spread=(els,step=.08)=>move(els,{scaleX:[0,1],opacity:[0,1]},step,EASE),dots=els=>{els=[...els];if(els.length<=400)move(els,{scale:[0,1],opacity:[0,1]},.7/els.length)};
function words(el,t){if(el._w===t)return;el._w=t;el.replaceChildren(...t.split(/\s+/).flatMap(w=>{const x=document.createElement('span');x.className='w';x.textContent=w;return[x,' ']}));move(el.querySelectorAll('.w'),{opacity:[0,1],y:[36,0],rotate:[5,0]},.05)}
const reveal=(root,key)=>root.querySelectorAll('.band').forEach((b,i)=>{const h=b.querySelector('h2');if(h)onSee('in'+root.id+i,key,h,()=>{move([h],{opacity:[0,1],x:[-48,0]});pop(b.querySelectorAll('.cols>div'),.08)})});
function wipe(c){if(!M||document.hidden)return;const w=$('wipe');w.style.setProperty('--t',c);w.hidden=false;const id=w._run=++runs,end=()=>{if(w._run===id)w.hidden=true};M.animate(w,{x:['-115%','115%']},{duration:.65,ease:[.6,0,.25,1]}).then(end,end)}

// ---------- SentX calls: two at a time, since the server refuses more ----------
let mcp=null,running=0;const queue=[],memo=new Map();
class Stale extends Error{}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function pump(){while(running<2&&queue.length){queue.sort((a,b)=>b.pri-a.pri);const j=queue.shift();if(j.alive&&!j.alive()){j.no(new Stale());continue}running++;run(j).then(j.ok,j.no).finally(()=>{running--;pump()})}}
async function run(j){for(let k=0;;k++){try{const r=await mcp.callTool(SERVER,j.tool,j.args);let p=r.payload;if(typeof p==='string')p=JSON.parse(p);if(p?.error)throw{code:'tool_error',message:JSON.stringify(p.error)};return p}
 catch(e){const busy=e?.code==='tool_error'&&/RATE_LIMITED|concurrency/i.test((e.message||'')+JSON.stringify(e.result||''));if(k<(busy?5:e?.retryable?1:0)){await wait(e.retryAfterMs||700*(k+1)+Math.random()*500);continue}throw e}}}
function call(tool,args={},{pri=0,ttl=12e4,alive}={}){if(!mcp)return Promise.reject({code:'not_granted'});const k=tool+JSON.stringify(args),m=memo.get(k);if(m&&Date.now()-m.t<ttl)return m.p;
 const p=new Promise((ok,no)=>{queue.push({tool,args,pri,alive,ok,no});pump()});memo.set(k,{t:Date.now(),p});p.catch(()=>memo.delete(k));return p}
function why(e){return({needs_key:'SentX only shares this with a key, so it isn’t on this site. It works when the page is open in Claude.',not_found:'Nothing was found with that number.',needs_reauth:'Your SentX connection has expired. Reconnect “SentX market data” in Claude’s connector settings, then refresh.',
 server_not_connected:'Live data needs the “SentX market data” connector. Add it in Claude’s connector settings, then refresh.',
 selection_required:'You have more than one SentX connector. Choose which one this page should use, then refresh.',
 not_in_manifest:'This page wasn’t allowed to use SentX. Press Refresh to be asked again.',approval_required:'This page needs your OK to read SentX data. Press Refresh to be asked again.',consent_required:'This page needs your OK to read SentX data. Press Refresh to be asked again.',
 blocked_by_policy:'SentX data isn’t available to this page on your account.',rate_limited:'Too many requests just now. Wait a minute, then refresh.',
 not_granted:'Live data isn’t available in this view. Open the page in Claude, signed in with the “SentX market data” connector.'})[e?.code]||'SentX didn’t answer. Try Refresh in a moment.'}
function note(m){$('note').hidden=!m;$('note').textContent=m||''}

// ---------- outside Claude: SentX's keyless routes and Hedera's public mirror node, read straight from the browser ----------
const pub=!window.claude&&location.protocol.startsWith('http');document.documentElement.classList.toggle('pub',pub);
async function getJ(u){const r=await fetch(u);if(r.status===429)throw{code:'tool_error',message:'RATE_LIMITED',retryAfterMs:Math.min(15,+r.headers.get('retry-after')||2)*1000};if(!r.ok)throw{code:r.status===404?'not_found':'http'};return r.json()}
const SX='https://api.sentx.io/v1/public/',MN='https://mainnet.mirrornode.hedera.com',seg=encodeURIComponent;
const DIRECT={
 search_collections:async()=>({collections:((await getJ(SX+'market/topcollections/facts?range=7d')).collections||[]).map(c=>({token:c.token,name:c.name,volume:c.volume,volumetotal:c.volumeAllTime,sales:c.sales,floor:c.floor,owners:c.owners,supply:c.supply})),asOf:new Date().toISOString()}),
 get_market_summary:()=>getJ(SX+'market/facts'),get_collection_facts:a=>getJ(SX+`collection/${seg(a.token)}/facts`),resolve_collection:a=>getJ(SX+'collection/resolve?q='+seg(a.query)),
 // Balances come 100 accounts at a time and unsorted, so every page is needed to find the largest.
 get_collection_holders:async a=>{const t=await getJ(`${MN}/api/v1/tokens/${seg(a.token)}`);let u=`/api/v1/tokens/${seg(a.token)}/balances?account.balance=gt:0&limit=100`,all=[],at;for(let i=0;u&&i<80;i++){const r=await getJ(MN+u);at??=r.timestamp;all.push(...(r.balances||[]));u=r.links?.next}
  if(u)return{available:false};const n=+t.total_supply||1;all=all.map(b=>({account:b.account,count:+b.balance,share:b.balance/n,label:b.account===t.treasury_account_id?'project_treasury':''})).filter(b=>b.count>0).sort((x,y)=>y.count-x.count);
  return{available:true,top:all.slice(0,10),topShare:{top10:all.slice(0,10).reduce((s,b)=>s+b.share,0)},snapshotDate:when((+at||Date.now()/1000)*1000)+', from Hedera'}},
 nft_chain:async a=>{const u=`${MN}/api/v1/tokens/${seg(a.token)}/nfts/${seg(a.serial)}`,[n,t]=await Promise.all([getJ(u),getJ(u+'/transactions?limit=50')]);return{n,t:t.transactions||[],more:!!t.links?.next}}};
// Resales on SentX, rebuilt from Hedera. The mirror node can't list transactions by token, but every SentX resale pays
// a fee to this account, so its transactions are the sales of all projects. Read a week at a time, newest first.
const FEE='0.0.1223480',WEEK=7*864e5,CH={t0:0,weeks:[],by:new Map(),clear(){this.t0=0;this.weeks=[];this.by=new Map()}};
function readSale(d){let m='';try{m=atob(d.memo_base64||'')}catch(e){}if(!/^SentX /.test(m)||/Mint|Rev Share/.test(m))return[];
 const h={};for(const x of d.transfers||[])h[x.account]=(h[x.account]||0)+x.amount/1e8;const t=+d.consensus_timestamp*1000,how=/Instant Sell/.test(m)?'collection_offer':/Offer/.test(m)?'offer':/Auction/.test(m)?'auction':'listing';
 const mk=(token,s,p,a,b)=>({token,s,p:Math.round(p*100)/100,t,how,a,b,id:d.consensus_timestamp+'#'+s}),paid=b=>-(h[b]||0)-(d.transaction_id.startsWith(b+'-')?(d.charged_tx_fee||0)/1e8:0);
 const e=m.match(/^SentX EVM .*?(0\.0\.\d+) #(\d+)/);if(e){const o=Object.entries(h).sort((x,y)=>x[1]-y[1]);return o.length>1&&o[0][1]<0?[mk(e[1],+e[2],paid(o[0][0]),o.at(-1)[0],o[0][0])]:[]}
 const N=(d.nft_transfers||[]).filter(n=>n.sender_account_id&&n.receiver_account_id),out=[];
 // Several NFTs in one payment: split it by what each seller received, then evenly between that seller's pieces.
 for(const b of new Set(N.map(n=>n.receiver_account_id))){const mine=N.filter(n=>n.receiver_account_id===b),pay=paid(b);if(pay<.01)continue;const cnt={};mine.forEach(n=>cnt[n.sender_account_id]=(cnt[n.sender_account_id]||0)+1);const got=Object.keys(cnt).map(a=>Math.max(0,h[a]||0)),sum=got.reduce((x,y)=>x+y,0),all=got.every(v=>v>0);
  for(const n of mine){const a=n.sender_account_id;out.push(mk(n.token_id,n.serial_number,all?pay*h[a]/sum/cnt[a]:pay/mine.length,a,b))}}
 return out}
function chainWeek(i){return CH.weeks[i]??=(async()=>{const by=CH.by,s=x=>(x/1000).toFixed(9),z=CH.t0-i*WEEK;let u=`/api/v1/transactions?account.id=${FEE}&transactiontype=CRYPTOTRANSFER&result=success&limit=100&order=desc&timestamp=gte:${s(z-WEEK)}&timestamp=lt:${s(z)}`;const got=[];
  for(let k=0;u&&k<120;k++){let r;for(let n=0;;n++)try{r=await getJ(MN+u);break}catch(e){if(n>2)throw e;await wait(e.retryAfterMs||600*(n+1))}for(const d of r.transactions||[])got.push(...readSale(d));u=r.links?.next}
  for(const e of got)by.has(e.token)?by.get(e.token).push(e):by.set(e.token,[e])})().catch(e=>{delete CH.weeks[i];throw e})}
// Loads enough weeks to cover the days asked for, three at a time. tell(oldest) runs as each unbroken stretch completes.
async function chain(days,tell){CH.t0||=Date.now();const need=Math.ceil((Date.now()-CH.t0)/WEEK+days/7-1e-6),done=[];let next=0,full=0;const t0=CH.t0,work=async()=>{while(next<need){const i=next++;await chainWeek(i);done[i]=1;const was=full;while(done[full])full++;if(full>was&&t0===CH.t0)tell?.(t0-full*WEEK)}};await Promise.all([work(),work(),work()])}
const chainEv=(token,name)=>(CH.by.get(token)||[]).map(e=>({...e,name:`${name} #${e.s}`})).sort((a,b)=>b.t-a.t);
const direct={callTool:async(_,t,a)=>{if(!DIRECT[t])throw{code:'needs_key'};return{payload:await DIRECT[t](a)}}};

// ---------- valuing listings ----------
const isH=x=>!x.paymentToken||x.paymentToken.symbol==='HBAR';
const cleanEv=a=>(a||[]).filter(e=>e.eventType==='sold'&&isH(e)&&e.price>0).map(e=>({s:e.serialId,name:e.nftName,p:+e.price,t:utc(e.eventDate),how:e.saleMechanism||'listing',b:e.buyerAddress,a:e.sellerAddress,id:e.transactionId+'#'+e.serialId}));
const cleanLi=a=>(a||[]).filter(l=>isH(l)&&l.isAvailableForPurchase!==0&&l.salePrice>0).map(l=>({s:l.serialId,name:l.nftName,p:+l.salePrice,t:utc(l.listingDate),a:l.sellerAccount}));
function valuer(c,ev,rare){ // rare: Map serial -> rank for the rarest slice
 const rec=ev.filter(e=>Date.now()-e.t<30*864e5).slice(0,100),base=rec.slice(0,50),typ=median(base.map(e=>e.p)),ci=ciMed(asc(base.map(e=>e.p)),95),w=c._w??=watch(rec),rs=rec.filter(e=>rare.has(e.s)).map(e=>e.p);
 const prem=rs.length>=4&&typ?Math.min(3,Math.max(1,median(rs)/typ)):1,days=c.floor7d?c.floor/c.floor7d:1;
 return{typ,ci,w,n:base.length,prem,rareSales:rs.length,score(l){if(base.length<5||!typ)return null;const isR=rare.has(l.s),val=typ*(isR?prem:1),disc=1-l.p/val,back=(c.highestOffer||0)/l.p;
  let s=60*Math.min(Math.max(disc,0)/.4,1)+20*Math.min(back,1)+20*Math.min((c.sales||0)/30,1);if(base.length<12)s*=.7;if(days<.9)s*=.8;if(w.lv==='high')s*=.8;
  return{val,disc,back,score:Math.round(s),isR,falling:days<.9,odd:w.lv==='high',under:!!ci&&l.p<ci.lo&&(!isR||prem===1),n:base.length}}}}
const rareCut=c=>Math.min(.1,200/(c.supply||2000));
function rareMap(c,nfts){const m=new Map(),lim=rareCut(c)*(c.supply||2000);for(const n of nfts||[])if(n.rarityRank&&n.rarityRank<=lim)m.set(n.serialId,n.rarityRank);return m}
const rareName=c=>'Rarest '+(rareCut(c)*100).toFixed(rareCut(c)<.1?1:0).replace('.0','')+'%';

// ---------- home ----------
let list=SNAP,listAt=Date.parse(SNAP_AT),live=false,market=null,scans={},scanDone=0,scanTotal=0,quotes={},scanGen=0;
const get20=()=>{const k=$('rank').value,f={vol:c=>c.volume,sales:c=>c.sales,grow:c=>c.volumeprev?c.volume/c.volumeprev:-1,fl:c=>pct(c.floor,c.floor7d)??-1e9,own:c=>c.owners}[k];return[...list].sort((a,b)=>f(b)-f(a)).slice(0,20)};
const top20=()=>[...list].sort((a,b)=>b.volume-a.volume).slice(0,20);
function squarify(items,x,y,w,h,out=[]){ // items: [{v,...}] sorted, v scaled to area
 if(!items.length)return out;const side=Math.min(w,h);let row=[],best=1e9,i=0,sum=0;
 for(;i<items.length;i++){const s2=sum+items[i].v,r=[...row,items[i]],wst=Math.max(...r.map(o=>Math.max(side*side*o.v/(s2*s2),s2*s2/(side*side*o.v))));if(wst>best)break;best=wst;row=r;sum=s2}
 const th=sum/side;let o=0;for(const it of row){const l=it.v/th;out.push(w>=h?{it,x,y:y+o,w:th,h:l}:{it,x:x+o,y,w:l,h:th});o+=l}
 return w>=h?squarify(items.slice(i),x+th,y,w-th,h,out):squarify(items.slice(i),x,y+th,w,h-th,out)}
function drawMosaic(){const t=top20(),tot=t.reduce((a,c)=>a+c.volume,0),el=$('mosaic'),W=el.clientWidth,H=el.clientHeight;if(!W||!tot)return;
 const big=t.filter(c=>c.volume/tot>=.03),rest=t.filter(c=>c.volume/tot<.03),rv=rest.reduce((a,c)=>a+c.volume,0),it=big.map(c=>({v:c.volume/tot*W*H,c}));if(rv)it.push({v:rv/tot*W*H,rest:1});
 it.sort((a,b)=>b.v-a.v);
 const born=patch(el,squarify(it,0,0,W,H).map(r=>{const c=r.it.c,s=`left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;${r.w<100||r.h<70?'font-size:12px;padding:5px;':''}`;
  return c?[c.token,`<a href="${hash(c.token)}" style="${s}--t:${col(c.token)}"><span>${esc(c.name)}</span><b>${fmt(c.volume)}</b></a>`]:['rest',`<a href="#board" data-board style="${s}--t:#8a93ab;font-size:14px;padding:6px 8px"><span>${rest.length} others${r.w>110?': '+fmt(rv):''}</span></a>`]}));pop(born,.07)}
function spark(h){if(!h?.series)return'<svg class="sp"></svg>';const d=h.series.day.slice(-14),v=d.map((_,i)=>{const j=h.series.day.length-d.length+i;return(h.series.volume[j]||0)+(h.series.launchpadVolume?.[j]||0)}),m=Math.max(...v,1);
 return`<svg class="sp" viewBox="0 0 110 36" role="img" aria-label="Daily volume, last 14 days">${v.map((x,i)=>{const hh=Math.max(1,x/m*34);return`<rect x="${i*7.9}" y="${36-hh}" width="6" height="${hh}" rx="1.5" fill="#ff2e88"/>`}).join('')}</svg>`}
function drawHome(){const t=top20(),c=t[0];t.forEach(c=>col(c.token));
 words($('headline'),c?`${c.name} leads the week with ${fmt(c.volume)} HBAR traded`:'No trades this week');
 const sum=k=>t.reduce((a,c)=>a+(c[k]||0),0),f=[[sum('volume'),fmt,'HBAR, top 20, 7 days'],[sum('sales'),v=>full(Math.round(v)),'sales, top 20, 7 days'],...(sum('volumeprev')?[[pct(sum('volume'),sum('volumeprev')),sgn,'volume vs week before']]:[])];
 if(market)f.push([market.volume24h,fmt,`HBAR, all of SentX, 24 h (${sgn(market.volumeChangePct)})`]);
 $('figs').innerHTML=f.map(([,,b])=>`<div><span class="big"></span>${esc(b)}</div>`).join('');f.forEach(([v,g],i)=>count($('figs').children[i].firstChild,'f'+i,v,g));
 $('stamp').textContent=(live?'Live from SentX, ':'Saved SentX figures, ')+when(listAt);drawMosaic();drawBoard()}
function drawBoard(){const t=get20(),k=$('rank').value,mx=Math.max(...t.map(c=>k==='sales'?c.sales:c.volume),1);
 patch($('board'),t.map((c,i)=>[c.token,`<a class="row" href="${hash(c.token)}"><span class="n">${i+1}</span>${tile(c)}<span><span class="nm">${esc(c.name)}</span>${scans[c.token]?.w==='high'?' <span class="tag p">Unusual trading</span>':''}<div class="bar" style="width:${(k==='sales'?c.sales:c.volume)/mx*100}%"></div></span>
 <span class="mets"><div><small>Volume</small>${fmt(c.volume)}</div><div><small>vs prior week</small>${c.volumeprev?sgn(pct(c.volume,c.volumeprev)):c.volumeprev==null?'–':'New'}</div><div><small>Sales</small>${full(c.sales)}</div><div><small>Floor (7 d)</small>${fmt(c.floor)}${c.floor7d&&c.floor?` <small>${sgn(pct(c.floor,c.floor7d))}</small>`:''}</div><div><small>Listed</small>${c.supply&&c.listed!=null?(c.listed/c.supply*100).toFixed(0)+'%':'–'}</div></span>${spark(scans[c.token]?.hist)}</a>`]));const rows=[...$('board').children];
 onSee('board',1,$('board'),()=>pop(rows,.04));if(fresh('rank',k))grow($('board').querySelectorAll('.bar'),.03);
 for(const e of rows)if(scans[e._k]?.hist&&fresh('sp'+e._k,1))rise(e.querySelectorAll('.sp rect'))}
function allDeals(){const out=[];for(const c of top20()){const s=scans[c.token];if(!s?.li)continue;const v=valuer({...c,_w:undefined},s.ev,s.rare),by=new Map();s.rareLi.forEach(l=>by.set(l.s,l));s.li.forEach(l=>by.set(l.s,l));
  const d=[];for(const l of by.values()){const q=quotes[c.token+'/'+l.s];if(q&&!q.ok)continue;const L=q?{...l,p:q.p}:l,r=v.score(L);if(r&&r.disc>.02)d.push({...r,l:L,c,q,typ:v.typ})}
  d.sort((a,b)=>b.score-a.score||b.disc-a.disc);out.push(...d)}
 return out.sort((a,b)=>b.score-a.score||b.disc-a.disc)}
function pickDeals(){const b=+$('budget').value||1e18,k=$('dkind').value,n={};return allDeals().filter(d=>d.l.p<=b&&(k==='all'||(k==='rare'?d.isR:d.n>=30))&&(n[d.c.token]=(n[d.c.token]||0)+1)<=3).slice(0,12)}
const reason=d=>`${Math.round(d.disc*100)}% under its estimated value of ${fmt(d.val)}`;
const facts=d=>[d.isR&&`<span class="tag t">${rareName(d.c)} by rarity</span>`,d.back>=.7&&`<span class="tag">Highest offer covers ${Math.round(Math.min(d.back,1)*100)}%</span>`,d.under&&'<span class="tag">Below the whole 95% range</span>',d.odd&&'<span class="tag p">Unusual trading, look closer</span>',d.falling&&'<span class="tag p">Floor falling this week</span>',d.n<12&&`<span class="tag p">Only ${d.n} recent sales</span>`,d.q?.ok&&'<span class="tag t">Price confirmed '+esc(ago(d.q.t))+'</span>'].filter(Boolean).join('');
function drawDeals(){if(pub)return;const ds=pickDeals(),busy=live&&scanDone<scanTotal,d=allDeals()[0];
 $('scan').textContent=!live?'Waiting for live data':busy?`Checked ${scanDone} of ${scanTotal} projects`:`All ${scanTotal} projects checked`;$('scan').style.setProperty('--p',(busy?scanDone/scanTotal*100:0)+'%');$('top1').parentElement.classList.toggle('busy',busy);
 put($('top1'),d?`<div class="deal1"><div><h2>${busy?'Best buy so far':'Best buy on the board'}: ${esc(d.l.name)}</h2><p>${esc(d.c.name)}. Listed ${reason(d)} HBAR, going by ${d.n} recent sales with a median of ${fmt(d.typ)}.</p>${facts(d)}<div class="acts"><a class="btn" href="${url(d.c.token,d.l.s)}">View on SentX</a><a class="btn ghost" href="${hash(d.c.token)}">See the project’s stats</a></div></div><div><span class="big">${full(d.l.p)}</span><div><b>HBAR asking price</b></div><div style="margin-top:8px">Score <b>${d.score}</b> of 100</div></div></div>`
  :`<h2>${busy||!live?'Looking for the best buy':'Nothing is listed below recent sale prices'}</h2><p>${live?busy?'Comparing listings with recent sales, project by project.':'Every listing checked is priced at or above what similar pieces just sold for.':'This fills in once the page reaches SentX.'}</p>`);
 const cards=patch($('deals'),ds.length?ds.map(d=>[d.c.token+'/'+d.l.s,`<article class="card"><div class="score"><span>${esc(d.c.name)}</span><b>${d.score}/100</b></div><div class="meter"><i style="width:${d.score}%"></i></div><h3>${esc(d.l.name)}</h3><span class="big">${full(d.l.p)} HBAR</span><div>${reason(d)}</div><div>${facts(d)}</div><div class="acts"><a class="btn" href="${url(d.c.token,d.l.s)}">View on SentX</a><a class="btn ghost" href="${hash(d.c.token)}">Stats</a></div></article>`])
  :[['none',`<p class="empty">${!live?'Best buys need live listings. '+esc($('note').textContent):busy?'Checking listings…':'No listing fits. Try a higher limit or “All good buys”.'}</p>`]]).filter(e=>e.matches('.card'));
 if(d&&fresh('top',d.c.token+d.l.s)){const b=$('top1').querySelector('.deal1 .big');count(b,'top',d.l.p,v=>full(v===d.l.p?v:Math.round(v)));move([b],{scale:[.5,1],rotate:[-6,0]});move($('top1').querySelectorAll('h2,p,.tag,.acts'),{opacity:[0,1],x:[-32,0]},.05)}
 pop(cards,.05);grow(cards.map(e=>e.querySelector('.meter i')),.05);drawTick()}
// Newest sales across the projects checked. The list is doubled so the strip can loop.
function drawTick(){const t=$('tick');if(!live||scanDone<scanTotal)return;const a=top20().flatMap(c=>(scans[c.token]?.ev||[]).slice(0,6).map(e=>({c,e}))).sort((x,y)=>y.e.t-x.e.t).slice(0,20);t.hidden=!a.length;if(!a.length)return;
 const h=x=>a.map(({c,e})=>`<a href="${hash(c.token)}"${x} style="--t:${col(c.token)}"><b>${esc(e.name||c.name+' #'+e.s)}</b> sold for ${full(e.p)} HBAR <small>${ago(e.t)}</small></a>`).join('');put($('run'),h('')+`<span aria-hidden="true">${h(' tabindex="-1"')}</span>`)}
async function scan(c){const g=scanGen,o={pri:0,alive:()=>g===scanGen},t=c.token,sc=scans[t]||{};
 const [ev,li,nf,hi]=await Promise.allSettled([call('get_market_events',{token:t,eventType:'sold',limit:100},o),c.listed?call('get_listings',{token:t,sortBy:'price',sortDirection:'ASC',limit:50},o):{marketListings:[]},c.listed?call('get_nft',{token:t,sortBy:'rarity',limit:200},o):{nfts:[]},call('get_collection_history',{token:t,days:90},o)]);
 if(g!==scanGen)return;const v=x=>x.status==='fulfilled'?x.value:null;
 if(v(hi))sc.hist=v(hi);if(v(ev)&&v(li)){sc.ev=cleanEv(v(ev).events);sc.li=cleanLi(v(li).marketListings);sc.nfts=v(nf)?.nfts||[];sc.rare=rareMap(c,sc.nfts);
  sc.rareLi=sc.nfts.filter(n=>n.isListed&&n.listingPrice>0&&!n.isInForeverMintPool&&sc.rare.has(n.serialId)).map(n=>({s:n.serialId,name:n.name,p:+n.listingPrice,t:utc(n.listingDate),a:n.sellerAddress}))}
 else scanFail++;
 if(sc.ev)sc.w=watch(sc.ev.filter(e=>Date.now()-e.t<30*864e5)).lv;
 scans[t]=sc;scanDone++;if(!$('home').hidden){drawBoard();drawDeals()}}
let scanFail=0;
async function verify(){const g=scanGen;for(let i=0;i<30;i++){const d=allDeals().slice(0,1).concat(pickDeals()).find(d=>!quotes[d.c.token+'/'+d.l.s]);if(!d||g!==scanGen)break;const k=d.c.token+'/'+d.l.s;
  try{const q=await call('quote_purchase',{tokenId:d.c.token,serial:d.l.s},{ttl:1e4,pri:1});quotes[k]={ok:!!(q.quotable&&q.currency==='HBAR'),p:+q.price,t:Date.now()}}catch(e){break}
  if(!$('home').hidden)drawDeals()}}
async function loadHome(fresh){if(fresh){memo.clear();CH.clear();quotes={}}const g=++scanGen;scanDone=scanFail=0;scanTotal=0;$('refresh').disabled=true;
 try{const r=await call('search_collections',{rangeDays:7,limit:25},{pri:5});if(!r.collections?.length)throw{};list=r.collections.map(c=>({...c,volume:+c.volume||0,sales:+c.sales||0}));listAt=utc(r.asOf)||Date.now();live=true;note('');
  scanTotal=top20().length;drawHome();drawDeals();call('get_market_summary',{},{pri:4}).then(m=>{market=m;drawHome()}).catch(()=>{});
  $('refresh').disabled=false;if(pub){scanTotal=0;await chain(7).catch(()=>{});if(g!==scanGen)return;for(const c of top20()){const ev=chainEv(c.token,c.name);scans[c.token]={ev,li:[],rare:new Map(),rareLi:[],w:watch(ev).lv}}if(!$('home').hidden){drawBoard();drawTick()}return}await Promise.all(top20().map(scan));if(g!==scanGen)return;if(scanFail)note(`${scanFail} project${scanFail>1?'s':''} couldn’t be checked for best buys. Press Refresh to try again.`);await verify()}
 catch(e){if(!live)note(why(e)+(list===SNAP?` Showing figures saved ${when(listAt)}.`:''));else note(why(e));drawDeals()}finally{$('refresh').disabled=false}}

// ---------- project page ----------
let T=null;const TS={look:90,a:0,b:1000,xs:'pup',xl:'',sus:false,log:false,pg:0};
let D=null,gen=0;const newF=()=>({days:30,tr:{},min:'',max:'',how:'',rare:'',out:false,log:false,ls:'best',sus:false,cl:95,cmp:'w2',xs:'sup',xl:'',xq:'',pg:0,ts:'sold',tq:'',tt:''});let F=newF();
const DB=new Promise(r=>{try{const q=indexedDB.open('hnp',1);q.onupgradeneeded=()=>q.result.createObjectStore('idx');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}});
const dbGet=async k=>{const d=await DB;return d?new Promise(r=>{try{const q=d.transaction('idx').objectStore('idx').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}}):null};
const dbPut=async(k,v)=>{const d=await DB;try{d?.transaction('idx','readwrite').objectStore('idx').put(v,k)}catch(e){}};
async function openProject(token,keep){const g=++gen,alive=()=>g===gen,o={pri:3,alive};if(!keep)F=newF();$('home').hidden=true;$('detail').hidden=!!T;$('trait').hidden=!T;
 const c=list.find(c=>c.token===token);D={token,c:c?{...c}:{token,name:token},ix:new Map(),ev:[],evDone:false,li:[],liDone:false,idx:null,idxN:0,err:{}};
 const s=scans[token];if(s?.ev){D.ev=s.ev;D.li=s.li;D.rare=s.rare;D.hist=s.hist}else D.rare=new Map();shell();scrollTo(0,0);
 if(!mcp){if(ready)D.err.all=why({code:'not_granted'});draw();return}
 const guard=(k,p)=>p.catch(e=>{if(!(e instanceof Stale)&&alive()){D.err[k]=why(e);draw()}});
 if(!c||pub)await guard('all',call('get_collection_facts',{token},o).then(f=>{D.c={...c,token,name:f.name,floor:f.floor,floor24h:f.floor24hAgo,floor7d:f.floor7dAgo,highestOffer:f.highestOffer,volume24h:f.volume24h,sales24h:f.sales24h,volume1m:f.volume1m??f.volume30d,volumetotal:f.volumeAllTime,owners:f.owners,supply:f.supply};shell()}));
 if(!alive())return;draw();
 if(pub){D.err.tf=D.err.hist=why({code:'needs_key'});draw();guard('ev',loadSales(g));guard('hold',call('get_collection_holders',{token},o).then(h=>{if(alive()){D.hold=h;draw()}}));return}
 guard('ev',loadSales(g));guard('li',loadListings(g));
 guard('hist',call('get_collection_history',{token,days:90},o).then(h=>{if(alive()){D.hist=h;draw()}}));
 guard('tf',call('get_trait_floors',{token,maxValuesPerTrait:300},o).then(t=>{if(alive()){D.tf=t.traits||[];draw()}}));
 guard('rare',call('get_nft',{token,sortBy:'rarity',limit:200},o).then(n=>{if(alive()&&!D.idx){D.rare=rareMap(D.c,n.nfts);n.nfts?.forEach(x=>D.ix.has(x.serialId)||D.ix.set(x.serialId,rec(pack(x))));draw()}}));
 guard('hold',call('get_collection_holders',{token,limit:10},o).then(h=>{if(alive()){D.hold=h;draw()}}));
 guard('off',call('get_offers',{token,limit:50},o).then(h=>{if(alive()){D.off=(h.response||[]).filter(isH);draw()}}));
 guard('idx',loadIndex(g))}

const older=()=>{if(mcp&&D&&!D.salesBusy)loadSales(gen).catch(e=>{if(!(e instanceof Stale)){D.err.ev=why(e);draw()}})};
async function loadSales(g){if(pub){const me=D,ok=()=>g===gen&&D===me;let last=0;D.salesBusy=true;D.err.ev='';draw();const sync=o=>{if(ok()){D.oldest=Math.min(D.oldest??Infinity,o);D.pages=1;D.ev=chainEv(D.token,D.c.name);draw()}};
  try{while(ok()){const d=Math.max(F.days,CMP[F.cmp].days);if(d<=last)break;last=d;await chain(d,sync)}}finally{if(ok()){D.salesBusy=false;draw()}}return}
 const token=D.token,alive=()=>g===gen,need=()=>Date.now()-Math.max(F.days,T?TS.look:0,CMP[F.cmp].days)*864e5;D.evTo??=null;D.salesBusy=true;draw();const by=new Map(D.ev.map(e=>[e.id,e]));
 try{while(alive()&&!D.evDone&&(D.oldest===undefined||D.oldest>need())){const r=await call('get_market_events',{token,eventType:'sold',limit:100,...(D.evTo?{cursor:D.evTo}:{})},{pri:3,alive});if(!alive())return;
  cleanEv(r.events).forEach(e=>by.set(e.id,e));D.ev=[...by.values()].sort((a,b)=>b.t-a.t);const last=r.events?.at(-1);if(last)D.oldest=utc(last.eventDate);D.pages=(D.pages||0)+1;D.evTo=r.nextCursor;if(!r.nextCursor||!last){D.evDone=true;D.capped=D.pages>=20}draw()}}finally{if(alive()){D.salesBusy=false;draw()}}}
async function loadListings(g){const token=D.token,alive=()=>g===gen,by=new Map();let cursor;for(let i=0;i<60;i++){const r=await call('get_listings',{token,sortBy:'price',sortDirection:'ASC',limit:100,...(cursor?{cursor}:{})},{pri:i?1:3,alive});if(!alive())return;cleanLi(r.marketListings).forEach(l=>by.set(l.s,l));if(i||by.size>D.li.length)D.li=[...by.values()];cursor=r.nextCursor;if(!cursor||!r.marketListings?.length)break;draw()}D.li=[...by.values()];D.liDone=true;draw()}
const pack=n=>[n.serialId,n.rarityRank,(n.attributes||[]).map(a=>[String(a.trait_type),String(a.value)]),n.name],rec=r=>({r:r[1],a:r[2],n:r[3]});
async function loadIndex(g){const token=D.token,alive=()=>g===gen,use=rows=>{D.ix=D.idx=new Map(rows.map(r=>[r[0],rec(r)]));const lim=rareCut(D.c)*(D.c.supply||rows.length);D.rare=new Map(rows.filter(r=>r[1]&&r[1]<=lim).map(r=>[r[0],r[1]]));draw()};
 const old=await dbGet(token);if(!alive())return;if(old&&Date.now()-old.t<7*864e5&&old.supply===D.c.supply){use(old.rows);return}
 const rows=[];let cursor,size=200;for(let i=0;i<120;i++){let r;try{r=await call('get_nft',{token,limit:size,...(cursor?{cursor}:{})},{pri:2,alive})}catch(e){if(e?.code==='response_too_large'&&size>50){size/=2;cursor=undefined;rows.length=0;continue}throw e}
  if(!alive())return;const nw=(r.nfts||[]).map(pack);rows.push(...nw);nw.forEach(x=>D.ix.set(x[0],rec(x)));drawX();D.idxN=rows.length;D.idxT=r.total||D.c.supply;const p=$('idxp');if(p)p.textContent=idxMsg();cursor=r.nextCursor;if(!cursor||!r.nfts?.length)break}
 use(rows);dbPut(token,{t:Date.now(),supply:D.c.supply,rows})}
const idxMsg=()=>D.idx||D.err.idx?'':`Reading traits: ${full(D.idxN)} of ${full(D.idxT||D.c.supply)} NFTs. Trait and rarity filters switch on when this finishes.`;
const matchT=s=>{const ks=Object.keys(F.tr);if(!ks.length&&!F.rare)return true;const n=D.idx?.get(s);if(!n)return false;if(F.rare&&!(n.r&&n.r<=F.rare/100*(D.c.supply||D.idx.size)))return false;return ks.every(k=>n.a.some(([t,v])=>t===k&&F.tr[k].includes(v)))};
const inP=p=>(F.min===''||p>=+F.min)&&(F.max===''||p<=+F.max);
const okSale=e=>inP(e.p)&&(!F.how||(F.how==='offer'?e.how!=='listing':e.how===F.how))&&matchT(e.s);
function shownSales(){const from=Date.now()-F.days*864e5;let a=D.ev.filter(e=>e.t>=from&&okSale(e));if(F.sus){const w=susp();a=a.filter(e=>!w.why.has(e.id))}if(F.out){const q=five(a.map(e=>e.p));if(q)a=a.filter(e=>e.p>=q.lo&&e.p<=q.hi)}return a}
const susp=()=>{const k=D.ev.length+'|'+F.days+'|'+(D.ev[0]?.id||'');if(D._w?.k!==k)D._w={k,w:watch(D.ev.filter(e=>e.t>=Date.now()-F.days*864e5))};return D._w.w};
const HOW={listing:'Bought at list price',offer:'Offer accepted',collection_offer:'Collection offer',trait_collection_offer:'Trait offer',auction:'Auction',code:'Private code'};
const traitText=s=>{const n=D.idx?.get(s);return n?n.a.map(([t,v])=>t+': '+v).join('\n'):''};

function shell(){delete seen.grid;delete seen.sales;const c=D.c,st=(a,b)=>`<div><span class="big">${a}</span>${b}</div>`;
 $('detail').innerHTML=`<section class="band tint" style="--t:${col(c.token)}"><div class="wrap"><p><a href="#home">← All projects</a></p><h1>${esc(c.name)}</h1>
 <div class="figs">${st(fmt(c.floor),'floor, HBAR')}${st(sgn(pct(c.floor,c.floor24h)),'floor, 24 h')}${st(sgn(pct(c.floor,c.floor7d)),'floor, 7 days')}${c.floor1m?st(sgn(pct(c.floor,c.floor1m)),'floor, month'):''}${c.volume!=null?st(fmt(c.volume),'volume, 7 days'):st(fmt(c.volume24h),'volume, 24 h')}${st(fmt(c.volumetotal),'volume, all time')}${st(fmt(c.highestOffer),'highest collection offer')}${st(full(c.owners),`owners of ${full(c.supply)}`)}${c.listed!=null&&c.supply?st((c.listed/c.supply*100).toFixed(1)+'%',`listed (${full(c.listed)})`):''}${c.floor&&c.supply?st(fmt(c.floor*c.supply),'floor × supply'):''}</div>
 <a class="btn" href="${url(c.token)}">Open on SentX</a>
</div></section>
 <nav class="jump"><a href="#glance" data-j="glance">At a glance</a><a class="pubonly" href="#chain" data-j="chain">Look up an NFT</a><a class="keyed" href="#every" data-j="every">Every NFT</a><a href="#sales" data-j="sales">Sales</a><a class="keyed" href="#listings" data-j="listings">Best buys</a><a href="#odd" data-j="odd">Suspicious trading</a><a class="keyed" href="#traits" data-j="traits">Traits</a><a class="keyed" href="#trend" data-j="trend">90-day trend</a><a href="#people" data-j="people">Holders<span class="keyed"> and offers</span></a></nav>
 <section class="band ink" id="glance"><div class="wrap"><h2>At a glance</h2><div class="cards" id="gbody"></div></div></section>
 <section class="band blue pubonly" id="chain"><div class="wrap"><h2>Look up an NFT</h2><p>See who owns it and everywhere it has been, straight from the Hedera network.</p><form class="filters" id="cf"><label>Serial number <input id="cs" type="number" min="1" inputmode="numeric" required placeholder="1"></label><button>Look up</button></form><div id="cbody" role="status"></div></div></section>
 <section class="band blue keyed" id="every"><div class="wrap"><div class="head"><h2>Every NFT</h2><span class="pill" id="xn"></span></div><p id="idxp" class="small"></p>
 <div class="filters"><label>Sort by <select id="xs"><option value="sup">Serial, low to high</option><option value="sdn">Serial, high to low</option><option value="pup">Price, low to high</option><option value="pdn">Price, high to low</option><option value="rup">Rank, rarest first</option><option value="rdn">Rank, most common first</option><option value="lnew">Newest listings</option><option value="lold">Oldest listings</option><option value="lup">Last sale, low to high</option><option value="ldn">Last sale, high to low</option></select></label>
 <label>Show <select id="xl"><option value="">All NFTs</option><option value="y">Listed only</option><option value="n">Not listed</option></select></label></div>
 <details class="morf"${innerWidth>820?' open':''}><summary>More filters: trait, rarity, price, serial number</summary><div class="filters"><label>Serial number <input id="xq" type="number" min="1" inputmode="numeric" placeholder="Any"></label>
 <label>Trait <select id="tt"><option value="">Choose a trait</option></select></label><label>Value <select id="tv"><option value="">Any</option></select></label>
 <label>Rarity <select id="rare"><option value="">Any</option><option value="1">Rarest 1%</option><option value="5">Rarest 5%</option><option value="10">Rarest 10%</option><option value="25">Rarest 25%</option></select></label>
 <label>Min price <input id="min" type="number" min="0" inputmode="decimal"></label><label>Max price <input id="max" type="number" min="0" inputmode="decimal"></label><button id="clear">Clear filters</button></div></details>
 <div class="chips" id="chips"></div><div class="key"><span><i style="background:#f4f13a"></i>Rarest 1%</span><span><i style="background:#ff4d9d"></i>5%</span><span><i style="background:#2ee6a6"></i>10%</span><span><i style="background:#00e0ff"></i>25%</span><span><i style="background:#8a93ab"></i>The rest</span></div>
 <div id="xgrid"></div><div class="pager"><button id="xp">Previous</button><span id="xpg"></span><button id="xx">Next</button></div></div></section>
 <section class="band" id="sales"><div class="wrap"><h2>Sales</h2><p class="small pubonly">Resales on SentX, read from Hedera’s public records. New mints and other marketplaces are left out. When one payment covers several NFTs, it’s split by what each seller received.</p><p class="small keyed">The trait, rarity and price filters in Every NFT also apply to sales and listings.</p><div class="chips" id="chips2"></div>
 <div class="filters"><div class="seg" id="days" role="group" aria-label="Sales window">${[[1,'24 h'],[7,'7 d'],[30,'30 d'],[90,'90 d'],[365,'1 yr']].filter(([d])=>!pub||d<=90).map(([d,l])=>`<button data-d="${d}" aria-pressed="${F.days===d}">${l}</button>`).join('')}</div>
 <label>Sold by <select id="how"><option value="">Any method</option><option value="listing">List price</option><option value="offer">Offers and auctions</option></select></label>
 <label>Confidence <select id="cl"><option value="90">90%</option><option value="95">95%</option><option value="99">99%</option></select></label>
 <label class="ck"><input id="sus" type="checkbox">Leave out flagged sales</label><label class="ck"><input id="out" type="checkbox">Leave out outliers</label><label class="ck"><input id="log" type="checkbox">Log price scale</label></div>
 ${cmpCard('')}<div id="sbody"></div></div></section>
 <section class="band panel keyed" id="listings"><div class="wrap"><div class="head"><h2>Listed now</h2><label>Sort by <select id="ls"><option value="best">Best buy score</option><option value="p">Lowest price</option><option value="r">Rarest first</option><option value="t">Newest</option></select></label></div><div id="lbody"></div></div></section>
 <section class="band pink" id="odd"><div class="wrap"><h2>Suspicious trading</h2><div id="obody"></div></div></section>
 <section class="band keyed" id="traits"><div class="wrap"><div class="head"><h2>Traits</h2><div class="filters" style="margin:0"><label>Find a trait <input id="tq" type="search"></label><label>Sort by <select id="ts"><option value="sold">Most sales</option><option value="prem">Biggest premium</option><option value="floor">Highest floor</option><option value="low">Lowest floor</option><option value="rare">Rarest</option></select></label></div></div><div id="tbody"></div></div></section>
 <section class="band teal keyed" id="trend"><div class="wrap"><h2>90-day trend</h2><div id="hbody"></div></div></section>
 <section class="band" id="people"><div class="wrap"><div class="two"><div><h2>Largest holders</h2><div id="holdb"></div></div><div class="keyed"><h2>Open offers on single NFTs</h2><div id="offb"></div></div></div></div></section>`;
 for(const k of['how','rare','min','max','ls','ts','tq','cl','xs','xl','xq'])$(k).value=F[k];$('out').checked=F.out;$('log').checked=F.log;$('sus').checked=F.sus;bind();spy();enter($('detail'),c.name,c.token+c.name);draw()}
function enter(root,title,key){if(fresh('h1'+root.id,key)){words(root.querySelector('h1'),title);pop(root.querySelectorAll('.figs>div'),.04)}reveal(root,key)}
// The project in four plain answers. Uses every sale and listing, whatever the filters say.
function gCard(k,h,big,t,x=''){return[k,`<div class="card"><h3>${h}</h3><span class="big">${big}</span><p>${t}</p>${x}</div>`]}
const typCard=(q,wait)=>gCard('typ','What do people usually pay?',q?'About '+full(q.med)+' HBAR':'–',q?q.n<5?`Only ${q.n} sale${q.n>1?'s':''} in the last 30 days, so treat this as a rough guide.`:`The middle price of the last ${q.n} sales. Half of them were between ${full(q.q1)} and ${full(q.q3)}.`:D.evDone||D.pages&&!D.salesBusy?'No HBAR sales in the last 30 days.':wait),oddCard=(w,wk,wait)=>gCard('odd','Does the trading look normal?',D.ev.length||D.pages?{few:'Can’t tell',low:'Mostly, yes',some:'Some odd patterns',high:'Be careful'}[w.lv]:'–',D.ev.length||D.pages?w.lv!=='few'&&w.share<.1&&w.bs>=.25?`One wallet made ${Math.round(w.bs*100)}% of the newest purchases, so prices may mostly reflect one buyer. That isn’t proof of anything.`+(wk!=null?` About ${full(wk)} sold in the last week.`:''):{few:'Fewer than 10 sales in the last 30 days, too few to judge.',low:'Few of the last month’s newest sales show unusual patterns.',some:'A few sales show patterns worth a look. That isn’t proof of anything.',high:'Unusual patterns are common, so prices may mislead. That isn’t proof of anything.'}[w.lv]+(wk!=null?` About ${full(wk)} sold in the last week.`:''):wait,'<div class="acts"><button class="ghost" data-j="odd">See the checks</button></div>');
function drawGP(){const c=D.c,mon=D.ev.filter(e=>Date.now()-e.t<30*DAY),q=five(mon.slice(0,50).map(e=>e.p)),wait=D.err.ev||'Reading sales from Hedera…',ch=pct(c.floor,c.floor7d),bad=D.err.all||(ready?'':'Connecting to SentX…'),gap=c.highestOffer&&c.floor?(1-c.highestOffer/c.floor)*100:null;
 const born=patch($('gbody'),[gCard('low','What does the cheapest one cost?',c.floor?full(c.floor)+' HBAR':'–',c.floor?ch==null?'This is the floor price.':Math.abs(ch)<1?'The floor price is about the same as a week ago.':`The floor price is ${ch>0?'up':'down'} ${Math.abs(ch).toFixed(0)}% on a week ago.`:bad||'Nothing is listed in HBAR right now.'),
 gCard('off','What could you sell for right away?',c.highestOffer?full(c.highestOffer)+' HBAR':'–',c.highestOffer?`The highest offer open to any piece${gap>0?`, ${gap.toFixed(0)}% below the floor`:''}. Fees and royalties come out of it.`:bad||'Nobody has an open offer for the whole project.'),
 gCard('act','How busy is it?',c.sales!=null?full(c.sales)+' sales this week':c.sales24h!=null?full(c.sales24h)+' sales today':'–',c.volume24h!=null?`New mints included. ${full(c.sales24h)} sale${c.sales24h===1?'':'s'} worth ${fmt(c.volume24h)} HBAR in the last 24 hours.`:bad),
 gCard('own','How spread out is it?',c.owners?full(c.owners)+' owners':'–',c.owners&&c.supply?`They share ${full(c.supply)} NFTs, about ${(c.supply/c.owners).toFixed(1)} each on average.`:bad),typCard(q,wait),oddCard(watch(mon.slice(0,100)),null,wait)]);if(fresh('glance',D.token))pop(born,.08)}
function drawG(){if(pub){drawGP();return}const c=D.c,li=D.li.flatMap(l=>{const z=quotes[D.token+'/'+l.s];return z?z.ok?[{...l,p:z.p}]:[]:[l]}),v=valuer({...c,sales:c.sales??D.ev.filter(e=>Date.now()-e.t<7*DAY).length},D.ev,D.rare),bad=D.err.all||D.err.ev||D.err.li,wait=bad||(mcp?'Working it out…':'Connecting to SentX…'),q=five(D.ev.filter(e=>Date.now()-e.t<30*DAY).slice(0,50).map(e=>e.p)),fl=li.length?Math.min(...li.map(l=>l.p)):c.floor,ch=pct(c.floor,c.floor7d);
 let best=null;for(const l of li){const k=v.score(l);if(k&&k.disc>.02&&(!best||k.score>best.k.score))best={l,k}}
 const wk=c.sales??null,box=gCard,born=patch($('gbody'),[
 box('low','What does the cheapest one cost?',fl?full(fl)+' HBAR':'–',fl?(ch==null?'This is the floor price.':Math.abs(ch)<1?'The floor price is about the same as a week ago.':`The floor price is ${ch>0?'up':'down'} ${Math.abs(ch).toFixed(0)}% on a week ago.`):bad||(D.liDone?'Nothing is listed in HBAR right now.':wait)),
 typCard(q,wait),
 box('buy','Is anything a good deal?',best?full(best.l.p)+' HBAR':D.liDone&&D.pages?q&&q.n>=5?'Not right now':'Can’t tell':'–',best?`${esc(best.l.name)} is ${Math.round(best.k.disc*100)}% under its estimated value. It scores ${best.k.score} of 100.`:D.liDone&&D.pages?q&&q.n>=5?'Every listing is priced at or above recent sales.':'There are too few recent sales to compare listings with.':wait,best?`<div class="acts"><button data-n="${esc(best.l.s)}">See this NFT</button></div>`:''),
 oddCard(v.w,wk,wait)]);
 if(fresh('glance',D.token))pop(born,.08)}
function spy(){const ls=[...$('detail').querySelectorAll('.jump a')];eyes.spy?.disconnect?.();eyes.spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)ls.forEach(a=>{const on=a.dataset.j===e.target.id;a.toggleAttribute('aria-current',on);if(on){const n=a.parentElement;n.scrollTo({left:a.offsetLeft-n.clientWidth/2+a.offsetWidth/2,behavior:M?'smooth':'auto'})}})}),{rootMargin:'-25% 0px -70% 0px'});ls.forEach(a=>eyes.spy.observe($(a.dataset.j)))}
function bind(){const on=(i,e,f)=>$(i).addEventListener(e,f);
 on('days','click',e=>{const b=e.target.closest('button');if(!b)return;F.days=+b.dataset.d;for(const x of $('days').children)x.setAttribute('aria-pressed',x===b);draw();older()});
 on('tt','change',()=>{F.tt=$('tt').value;fillV()});on('tv','change',()=>{const t=F.tt,v=$('tv').value;if(t&&v)addT(t,v)});
 for(const k of['how','rare','cl'])on(k,'change',()=>{F[k]=$(k).value;F.pg=0;draw()});for(const k of['min','max'])on(k,'input',()=>{F[k]=$(k).value;F.pg=0;later()});
 for(const k of['xs','xl','xq'])on(k,k==='xq'?'input':'change',()=>{F[k]=$(k).value;F.pg=0;drawX()});on('xp','click',()=>turn(-1));on('xx','click',()=>turn(1));
 for(const k of['out','log','sus'])on(k,'change',()=>{F[k]=$(k).checked;draw()});on('ls','change',()=>{F.ls=$('ls').value;more.li=15;drawL()});on('ts','change',()=>{F.ts=$('ts').value;drawT()});on('tq','input',()=>{F.tq=$('tq').value;drawT()});
 on('clear','click',()=>{const o=F;F=newF();F.days=o.days;F.xs=o.xs;F.cl=o.cl;F.ls=o.ls;F.ts=o.ts;F.tq=o.tq;for(const k of['how','rare','min','max','tt','xl','xq','xs','cl'])$(k).value=F[k];$('out').checked=$('log').checked=$('sus').checked=false;fillV();draw()});
 $('cf').onsubmit=async e=>{e.preventDefault();const s=+$('cs').value,b=$('cbody'),token=D.token;if(!Number.isInteger(s)||s<1)return;b.textContent='Asking Hedera…';
  try{const{n,t,more}=await call('nft_chain',{token,serial:s},{pri:9});if(D?.token!==token||+$('cs').value!==s)return;const T={CRYPTOTRANSFER:'Moved',TOKENMINT:'Created',TOKENBURN:'Destroyed',TOKENWIPE:'Removed',CRYPTOAPPROVEALLOWANCE:'Permission given to sell or move it',CRYPTODELETEALLOWANCE:'Permission withdrawn',TOKENAIRDROP:'Airdropped',CONTRACTCALL:'Moved by a contract'},d=x=>new Date(x*1000).toLocaleString([],{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}),w=x=>x?esc(x):'–';
   b.innerHTML=`<div class="stats"><div><b>${n.deleted?'Destroyed':w(n.account_id)}</b>${n.deleted?'no longer exists':'owner now'}</div><div><b>${new Date(n.created_timestamp*1000).toLocaleDateString([],{year:'numeric',month:'short',day:'numeric'})}</b>created</div><div><b>${full(t.filter(x=>x.type==='CRYPTOTRANSFER').length)}${more?'+':''}</b>times moved</div></div>${stk(['When','What','From','To'],t.map(x=>[d(+x.consensus_timestamp),T[x.type]||esc(x.type),w(x.sender_account_id),w(x.receiver_account_id)]))}<p class="small">${more?'Showing the 50 newest. ':''}A move isn’t always a sale: people also move NFTs between their own wallets. <a href="${url(token,s)}">See #${esc(s)} on SentX</a></p>`;pop(b.querySelectorAll('.stats>div'),.05);move(b.querySelectorAll('tbody tr'),{opacity:[0,1],x:[-20,0]},.03)}
  catch(er){if(D?.token===token)b.textContent=er?.code==='not_found'?`This project has no NFT number ${s}.`:'Hedera didn’t answer. Try again in a moment.'}};
 cmpBind('');for(const id of['chips','chips2'])on(id,'click',e=>{F.pg=0;const b=e.target.closest('button');if(!b)return;const[t,v]=JSON.parse(b.dataset.k);F.tr[t]=F.tr[t].filter(x=>x!==v);if(!F.tr[t].length)delete F.tr[t];draw()})}
let lt;const later=()=>{clearTimeout(lt);lt=setTimeout(draw,200)};
function addT(t,v){(F.tr[t]??=[]).includes(v)||F.tr[t].push(v);F.pg=0;if($('tv'))$('tv').value='';draw()}
function fillT(){const e=$('tt');if(e.options.length>1||!D.tf)return;e.append(...D.tf.map(t=>new Option(t.trait_type,t.trait_type)));e.value=F.tt;fillV()}
function fillV(){const t=D.tf?.find(t=>t.trait_type===$('tt').value);$('tv').replaceChildren(new Option(t?'Choose a value':'Any',''),...(t?.values||[]).map(v=>new Option(`${v.value} (${v.count})`,v.value)))}
const more={od:10,tp:10,li:15,ev:10,tr:15};let dq=0;
function draw(){if(!dq&&D&&$('home').hidden)dq=requestAnimationFrame(()=>{dq=0;if(!D||$('home').hidden===false)return;if(T){drawTP();return}if(!$('sbody'))return;fillT();$('idxp').textContent=idxMsg()||(D.err.idx?'Traits couldn’t be read, so trait and rarity filters are off. '+D.err.idx:'');for(const k of['tt','tv','rare'])$(k).disabled=!D.idx;
 $('chips').innerHTML=$('chips2').innerHTML=Object.entries(F.tr).flatMap(([t,vs])=>vs.map(v=>`<button data-k="${esc(JSON.stringify([t,v]))}" aria-label="Remove filter ${esc(t+' '+v)}">${esc(t)}: ${esc(v)} ✕</button>`)).join('');drawG();drawX();drawS();drawL();drawO();drawT();drawH();drawP()})}
const stk=(h,rows)=>`<div class="tw"><table class="stack"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((x,i)=>`<td data-l="${h[i]}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const moreB=(k,n)=>n>more[k]?`<button class="more" data-more="${k}">Show more (${full(n-more[k])} left)</button>`:'';

// ---------- every NFT ----------
const PER=48,PLAIN='#8a93ab',tier=r=>{const p=r/(D.c.supply||D.ix.size);return!r?PLAIN:p<=.01?'#f4f13a':p<=.05?'#ff4d9d':p<=.1?'#2ee6a6':p<=.25?'#00e0ff':PLAIN};
const nameOf=(s,x)=>x?.n||D.liBy?.get(s)?.name||`${D.c.name} #${s}`;
const by=(f,d)=>(x,y)=>{const p=f(x),q=f(y);return p==null?q==null?x.s-y.s:1:q==null?-1:(p-q)*d||x.s-y.s},SORTS={sup:by(x=>x.s,1),sdn:by(x=>x.s,-1),pup:by(x=>x.l?.p,1),pdn:by(x=>x.l?.p,-1),rup:by(x=>x.r,1),rdn:by(x=>x.r,-1),lnew:by(x=>x.l?.t,-1),lold:by(x=>x.l?.t,1),lup:by(x=>x.e?.p,1),ldn:by(x=>x.e?.p,-1)};
const nftCard=({s,x,l,r,e})=>`<button class="nft" data-n="${esc(s)}" style="--t:${tier(r)}" aria-label="${esc(nameOf(s,x))}"><b class="big">#${esc(s)}</b><span>${r?`Rank ${full(r)}`:'Unranked'}</span><strong>${l?full(l.p)+' HBAR':'Not listed'}</strong><span>${e?`Last sold ${fmt(e.p)}`:'No recent sale'}</span></button>`;
function maps(){if(D._li!==D.li){D._li=D.li;D.liBy=new Map(D.li.map(l=>[l.s,l]))}if(D._ev!==D.ev){D._ev=D.ev;D.last=new Map();for(const e of D.ev)D.last.has(e.s)||D.last.set(e.s,e)}}
function drawX(){const g=$('xgrid');if(!g)return;maps();const ks=new Set([...D.ix.keys(),...D.liBy.keys()]);let a=[];
 for(const s of ks){const l=D.liBy.get(s);if(F.xl==='y'&&!l||F.xl==='n'&&l)continue;if(F.xq!==''&&!String(s).startsWith(F.xq))continue;if((F.min!==''||F.max!=='')&&!(l&&inP(l.p)))continue;if(!matchT(s))continue;const x=D.ix.get(s);a.push({s,x,l,r:x?.r??D.rare.get(s),e:D.last.get(s)})}
 a.sort(SORTS[F.xs]);
 const pages=Math.max(1,Math.ceil(a.length/PER));F.pg=Math.min(F.pg,pages-1);$('xn').textContent=`${full(a.length)} NFT${a.length===1?'':'s'}`+(D.idx?'':' so far');$('xpg').textContent=`Page ${full(F.pg+1)} of ${full(pages)}`;$('xp').disabled=!F.pg;$('xx').disabled=F.pg>=pages-1;
 g.innerHTML=a.length?a.slice(F.pg*PER,F.pg*PER+PER).map(nftCard).join(''):`<p class="empty">${D.err.idx||D.err.all||(mcp&&!D.idx?'Loading NFTs…':mcp?'No NFT matches. Clear a filter to see more.':'Connecting to SentX…')}</p>`;const n=g.querySelectorAll('.nft');if(n.length&&fresh('grid',sigX()))pop(n,.012)}
function sigX(){return[D.token,F.pg,F.xs,F.xl,F.xq,F.rare,F.min,F.max,JSON.stringify(F.tr)].join('|')}
function turn(d){F.pg+=d;drawX();$('every').scrollIntoView()}
async function openNft(s){const d=$('nft'),token=D.token,me=D,x=D.ix.get(s),l=D.liBy?.get(s),r=x?.r??D.rare.get(s),sc=l&&valuer({...D.c,sales:D.c.sales??0},D.ev,D.rare).score(l),lv=+F.cl,ev=D.ev.filter(e=>e.t>=Date.now()-F.days*864e5);
 const tr=(x?.a||[]).map(([t,v])=>{const f=D.tf?.find(z=>z.trait_type===t)?.values.find(z=>z.value===v),p=D.idx?asc(ev.filter(e=>D.idx.get(e.s)?.a.some(z=>z[0]===t&&z[1]===v)).map(e=>e.p)):[],ci=ciMed(p,lv);return[esc(t)+`<br><a href="${tLink(t,v)}">${esc(v)}</a>`,f?`${full(f.count)}${D.c.supply?` (${(f.count/D.c.supply*100).toFixed(1)}%)`:''}`:'–',fmt(f?.floor),p.length?`${fmt(med(p))} (${p.length})`:'–',ci?`${fmt(ci.lo)} to ${fmt(ci.hi)}`:'Too few sales']});
 d.innerHTML=`<div class="dh" style="--t:${tier(r)===PLAIN?col(token):tier(r)}"><button id="nx" aria-label="Close">Close</button><h2>${esc(nameOf(s,x))}</h2><p>${r?`Rarity rank ${full(r)} of ${full(D.c.supply)}`:'No rarity rank'}. ${l?`Listed for <b>${full(l.p)} HBAR</b>, ${ago(l.t)}.`:'Not listed for HBAR.'}${sc?` That is ${Math.abs(Math.round(sc.disc*100))}% ${sc.disc>=0?'under':'over'} its estimated value of ${fmt(sc.val)}.`:''}</p><a class="btn" href="${url(token,s)}">View on SentX</a></div>
 <div class="db"><h3>Traits</h3>${tr.length?stk(['Trait','How many','Floor','Median sale (n)',lv+'% range'],tr):'<p>Traits haven’t loaded for this piece yet.</p>'}<h3>Sale history</h3><div id="nh">Loading…</div><h3>Open offers</h3><div id="no">Loading…</div></div>`;d.showModal();move([d],{opacity:[0,1],y:[60,0],scale:[.92,1]});move(d.querySelectorAll('.db tbody tr'),{opacity:[0,1],x:[-20,0]},.04);$('nx').onclick=()=>d.close();
 const cur=()=>me===D&&d.open&&$('nh');d.dataset.s=s;const ok=()=>cur()&&d.dataset.s===String(s);
 call('get_market_events',{token,serial:s,eventType:'sold',limit:100},{pri:9}).then(q=>{if(!ok())return;const h=cleanEv(q.events);$('nh').innerHTML=h.length?stk(['When','Price','How','Buyer','Seller'],h.map(e=>[when(e.t)+', '+new Date(e.t).getFullYear(),full(e.p),HOW[e.how]||esc(e.how),esc(e.b),esc(e.a)])):'No HBAR sales on SentX.'}).catch(e=>{if(ok())$('nh').textContent=why(e)});
 call('get_offers',{token,serial:s,limit:20},{pri:9}).then(q=>{if(!ok())return;const h=(q.response||[]).filter(isH);$('no').innerHTML=h.length?stk(['Offer','Made','Buyer'],h.map(e=>[full(e.offeredPrice),ago(utc(e.offerDate)),esc(e.buyerAccount)])):'No open offers.'}).catch(e=>{if(ok())$('no').textContent=why(e)})}

// ---------- comparing periods ----------
const DAY=864e5,mStart=(n=0)=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth()+n,1).getTime()},qStart=(n=0)=>{const d=new Date();return new Date(d.getFullYear(),(Math.floor(d.getMonth()/3)+n)*3,1).getTime()};
const monL=t=>new Date(t).toLocaleDateString([],{month:'long'}),rng=(l,a,z)=>({l,a,z}),roll=(d,l,p)=>()=>{const n=Date.now();return[rng(l,n-d*DAY,n+1),rng(p,n-2*d*DAY,n-d*DAY)]};
const sel=(l,days,f)=>({l,a:Date.now()-days*DAY,z:Date.now()+1,f});
// Each choice: name, how many days of sales it needs, and the groups it draws. two:true means now against before.
const CMP={
 d2:{n:'Last 24 hours against the 24 before',days:2,two:1,g:roll(1,'Last 24 hours','The 24 before')},
 w2:{n:'Last 7 days against the week prior',days:14,two:1,g:roll(7,'Last 7 days','The week prior')},
 f2:{n:'Last 14 days against the 14 before',days:28,two:1,g:roll(14,'Last 14 days','The 14 before')},
 m2:{n:'This month against last month',days:62,two:1,g:()=>[rng(monL(Date.now())+' so far',mStart(),Date.now()+1),rng(monL(mStart(-1)),mStart(-1),mStart())]},
 ms:{n:'This month against the same days last month',days:62,two:1,g:()=>{const e=Math.min(mStart(-1)+Date.now()-mStart(),mStart());return[rng(monL(Date.now())+' so far',mStart(),Date.now()+1),rng(monL(mStart(-1))+', same days',mStart(-1),e)]}},
 t2:{n:'Last 30 days against the 30 before',days:60,two:1,g:roll(30,'Last 30 days','The 30 before')},
 q2:{n:'This quarter against last quarter',days:184,two:1,g:()=>[rng('This quarter so far',qStart(),Date.now()+1),rng('Last quarter',qStart(-1),qStart())]},
 w8:{n:'Week by week, last 8 weeks',days:56,g:()=>[...Array(8)].map((_,i)=>{const z=Date.now()+1-i*7*DAY;return rng(`${dayL(z-7*DAY)} to ${dayL(z)}`,z-7*DAY,z)})},
 m6:{n:'Month by month, last 6 months',days:184,g:()=>[...Array(6)].map((_,i)=>rng(monL(mStart(-i))+(i?'':' so far'),mStart(-i),i?mStart(1-i):Date.now()+1))},
 wd:{n:'Weekdays against weekends, last 90 days',days:90,two:1,g:()=>[sel('Weekdays',90,t=>new Date(t).getDay()%6>0),sel('Weekends',90,t=>new Date(t).getDay()%6===0)]},
 dw:{n:'By day of the week, last 90 days',days:90,g:()=>['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map((l,i)=>sel(l,90,t=>new Date(t).getDay()===(i+1)%7))},
 hr:{n:'By time of day, last 90 days',days:90,g:()=>[['Midnight to 6 am',0],['6 am to noon',6],['Noon to 6 pm',12],['6 pm to midnight',18]].map(([l,h])=>sel(l,90,t=>Math.floor(new Date(t).getHours()/6)*6===h))}};
const low=l=>/^(Last|The|This|Week)/.test(l)?l[0].toLowerCase()+l.slice(1):l;
const cmpCard=i=>`<div class="pane"><div class="head"><h3>Compare time periods</h3><label>Show <select id="cmp${i}">${Object.entries(CMP).filter(([,c])=>!pub||c.days<=90).map(([k,c])=>`<option value="${k}">${c.n}</option>`).join('')}</select></label></div><div id="cmpb${i}"></div></div>`;
const cmpBind=i=>{const e=$('cmp'+i);e.value=F.cmp;e.addEventListener('change',()=>{F.cmp=e.value;draw();older()})};
function drawCmp(i,ev,log){const b=$('cmpb'+i);if(!b)return;const c=CMP[F.cmp],cl=+F.cl,G=c.g().map(g=>{const v=ev.filter(e=>e.t>=g.a&&e.t<g.z&&(!g.f||g.f(e.t))),q=five(v.map(e=>e.p));return{...g,q,ci:q&&ciMed(q.s,cl)}}),R=G.filter(g=>g.q),far=Math.min(...G.map(g=>g.a)),short=!D.evDone&&(D.oldest===undefined||D.oldest>far)||D.capped&&D.oldest>far;
 const msg=short?`<p class="small">${D.salesBusy?'Loading older sales, so earlier periods are still filling in…':D.oldest?`Sales only go back to ${dayL(D.oldest)} here, so earlier periods are incomplete.`:''}</p>`:'';
 if(!R.length){b.innerHTML=msg||`<p>No matching sales in these periods.</p>`;return}
 let say='';if(c.two){const[x,y]=G;if(!x.q||!y.q)say=`No matching sales in: ${esc(low((x.q?y:x).l))}.`;else{const d=x.q.med/y.q.med-1;say=`<b>${esc(x.l)}:</b> median ${full(x.q.med)} HBAR, <b>${Math.abs(d*100).toFixed(1)}% ${d>=0?'above':'below'}</b> ${esc(low(y.l))} (${full(y.q.med)}). `+(x.ci&&y.ci?(x.ci.lo>y.ci.hi||x.ci.hi<y.ci.lo?`The ${cl}% intervals don’t overlap, so this looks like a real difference.`:`The ${cl}% intervals overlap, so it could be chance.`):`Too few sales to say whether it’s more than chance.`)}}
 b.innerHTML=`${msg}${say?`<p>${say}</p>`:''}<svg class="ch" id="cmps${i}" height="${R.length*62+30}"></svg>${stk(['Period','Sales','Min','Q1','Median','Q3','Max',cl+'% range'],G.map(g=>g.q?[esc(g.l),full(g.q.n),fmt(g.q.min),fmt(g.q.q1),`<b>${fmt(g.q.med)}</b>`,fmt(g.q.q3),fmt(g.q.max),g.ci?`${fmt(g.ci.lo)} to ${fmt(g.ci.hi)}`:'Too few']:[esc(g.l),'0','–','–','–','–','–','–']))}`;
 hBoxes($('cmps'+i),R.map((g,k)=>[g.l,g.q,c.two&&k?1:0]),log);if(!short)chart('cmp'+i,D.token+T+F.cmp,'cmps'+i,g=>{spread(g.querySelectorAll('g'));dots(g.querySelectorAll('circle'))})}
function hBoxes(g,R,log){const W=g.clientWidth;if(!W)return;const x=scale(Math.min(...R.map(o=>o[1].min)),Math.max(...R.map(o=>o[1].max)),14,W-14,log);
 g.innerHTML=R.map(([t,q,alt],i)=>{const y=38+i*62,f=alt?'#2b3242':'#0d5567',c=alt?'#a3abc0':'#00e0ff',I=q.s.filter(v=>v>=q.lo&&v<=q.hi),o=q.n<5?q.s:[...new Set(q.s.filter(v=>v<q.lo||v>q.hi))].slice(-300),a=x(I[0]),z=x(I.at(-1));
  return`<text x="0" y="${y-21}">${esc(t)}, ${full(q.n)} sale${q.n>1?'s':''}</text>${q.n<5?'':`<g stroke="${c}" stroke-width="2"><line x1="${a}" x2="${z}" y1="${y}" y2="${y}"/><line x1="${a}" x2="${a}" y1="${y-7}" y2="${y+7}"/><line x1="${z}" x2="${z}" y1="${y-7}" y2="${y+7}"/><rect x="${x(q.q1)}" y="${y-14}" width="${Math.max(2,x(q.q3)-x(q.q1))}" height="28" fill="${f}" data-tip="${boxTip(esc(t),q)}"/><line x1="${x(q.med)}" x2="${x(q.med)}" y1="${y-14}" y2="${y+14}" stroke-width="4"/></g>`}${o.map(v=>`<circle cx="${x(v)}" cy="${y}" r="4" fill="${c}" fill-opacity=".8" data-tip="${esc(t)}${q.n<5?'':', outlier'}\n${full(v)} HBAR"/>`).join('')}`}).join('')+axX(x,W,R.length*62+20)}

// ---------- one trait's page ----------
const hsh=(t,v)=>{let h=5381;for(const c of t+'\0'+v)h=((h*33)^c.codePointAt(0))>>>0;return h.toString(36)};
const tLink=(t,v)=>'#t-'+D.token.replace(/\./g,'-')+'-'+hsh(t,v);
function tFind(){if(D._t?.h===T&&D._t.f)return D._t;for(const t of D.tf||[])for(const v of t.values)if(hsh(t.trait_type,v.value)===T)return D._t={h:T,t:t.trait_type,v:v.value,f:v};
 if(D._t?.h===T)return D._t;if(D.idx)for(const n of D.idx.values())for(const[t,v]of n.a)if(hsh(t,v)===T)return D._t={h:T,t,v};return null}
function tSet(x){const k=T+'|'+D.ix.size;if(D._ts?.k!==k){const m=new Set();for(const[s,n]of D.ix)if(n.a.some(([t,v])=>t===x.t&&v===x.v))m.add(s);D._ts={k,m}}return D._ts.m}
const dayL=t=>new Date(t).toLocaleDateString([],{month:'short',day:'numeric'});
const span=()=>{const e=D.now??=Date.now(),l=TS.look*864e5,s=e-l;return{s,e:Date.now(),lo:s+TS.a/1000*l,hi:TS.b>=1000?Infinity:s+TS.b/1000*l,l}};
function tWatch(){const k=D.ev.length+'|'+TS.look;if(D._w2?.k!==k)D._w2={k,w:watch(D.ev.filter(e=>e.t>=Date.now()-TS.look*864e5))};return D._w2.w}
function tShell(x){$('trait').innerHTML=`<section class="band tint" style="--t:${col(D.token)}"><div class="wrap"><p><a href="${hash(D.token)}">← ${esc(D.c.name)}</a></p><h1>${esc(x.t)}: ${esc(x.v)}</h1><div class="figs" id="tfig"></div>
 <div class="acts"><button data-tr="${esc(JSON.stringify([x.t,x.v]))}">Use as a filter on the project page</button><button class="ghost" data-j="tnfts">See the NFTs</button></div></div></section>
 <section class="band" id="tsales"><div class="wrap"><div class="head"><h2>Sales over time</h2><div class="seg" id="tlook" role="group" aria-label="How far back">${[[30,'30 d'],[90,'90 d'],[365,'1 yr']].map(([d,l])=>`<button data-d="${d}" aria-pressed="${TS.look===d}">${l}</button>`).join('')}</div></div>
 <p id="tmsg" class="small"></p>
 ${cmpCard('2')}<h3>Pick any period</h3><div class="slide"><button id="tplay" aria-pressed="false">Play</button><div class="track"><svg class="ch" id="tmini" height="56"></svg><div class="dual"><i id="tfill"></i><input id="ta" type="range" min="0" max="1000" step="5" aria-label="Start of the period"><input id="tb" type="range" min="0" max="1000" step="5" aria-label="End of the period"></div></div><strong id="tper"></strong></div>
 <div class="filters"><label class="ck"><input id="tsus" type="checkbox">Leave out flagged sales</label><label class="ck"><input id="tlog" type="checkbox">Log price scale</label></div>
 <div id="tbody2"></div></div></section>
 <section class="band blue" id="tnfts"><div class="wrap"><div class="head"><h2>NFTs with this trait</h2><span class="pill" id="tn"></span></div><div class="filters"><label>Sort by <select id="txs">${[['pup','Price, low to high'],['pdn','Price, high to low'],['rup','Rank, rarest first'],['rdn','Rank, most common first'],['sup','Serial, low to high'],['sdn','Serial, high to low'],['lnew','Newest listings'],['ldn','Last sale, high to low'],['lup','Last sale, low to high']].map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label><label>Show <select id="txl"><option value="">All NFTs</option><option value="y">Listed only</option><option value="n">Not listed</option></select></label></div>
 <div class="nfts" id="tgrid"></div><div class="pager"><button id="tp">Previous</button><span id="tpg"></span><button id="tx">Next</button></div></div></section>`;
 const on=(i,e,f)=>$(i).addEventListener(e,f);cmpBind('2');$('txs').value=TS.xs;$('txl').value=TS.xl;$('tsus').checked=TS.sus;$('tlog').checked=TS.log;$('ta').value=TS.a;$('tb').value=TS.b;
 on('tlook','click',e=>{const b=e.target.closest('button');if(!b)return;TS.look=+b.dataset.d;for(const y of $('tlook').children)y.setAttribute('aria-pressed',y===b);D.now=Date.now();draw();older()});
 on('ta','input',()=>{stopPlay();TS.a=Math.min(+$('ta').value,TS.b-20);$('ta').value=TS.a;tick()});on('tb','input',()=>{stopPlay();TS.b=Math.max(+$('tb').value,TS.a+20);$('tb').value=TS.b;tick()});on('tplay','click',()=>play?stopPlay():startPlay());
 on('tsus','change',()=>{TS.sus=$('tsus').checked;tCmp();tSales()});on('tlog','change',()=>{TS.log=$('tlog').checked;tCmp();tSales()});on('txs','change',()=>{TS.xs=$('txs').value;TS.pg=0;tGrid()});on('txl','change',()=>{TS.xl=$('txl').value;TS.pg=0;tGrid()});
 for(const[i,d]of[['tp',-1],['tx',1]])on(i,'click',()=>{TS.pg+=d;tGrid();$('tnfts').scrollIntoView()})}
let play=0,tq=0;const tick=()=>{tq||=requestAnimationFrame(()=>{tq=0;if(T&&D&&$('tbody2'))tSales()})};
function stopPlay(){if(play){cancelAnimationFrame(play);play=0}const b=$('tplay');if(b){b.textContent='Play';b.setAttribute('aria-pressed','false')}}
function startPlay(){let w=TS.b-TS.a;if(w>500)w=250;let a=TS.b>=1000?0:TS.a,t0=performance.now(),last=0;const a0=a,g=T;$('tplay').textContent='Pause';$('tplay').setAttribute('aria-pressed','true');
 const f=n=>{if(T!==g||!$('ta'))return stopPlay();a=Math.min(1000-w,a0+(n-t0)/9);if(n-last>60||a>=1000-w){last=n;TS.a=Math.round(a);TS.b=Math.round(a+w);$('ta').value=TS.a;$('tb').value=TS.b;tSales()}if(a>=1000-w)return stopPlay();play=requestAnimationFrame(f)};play=requestAnimationFrame(f)}
function drawTP(){const el=$('trait'),x=tFind();if(!x){el.dataset.k='';el.innerHTML=`<section class="band"><div class="wrap"><p><a href="${hash(D.token)}">← ${esc(D.c.name)}</a></p><h1>Trait</h1><p>${D.err.tf||D.err.all||(!mcp?'Connecting to SentX…':D.tf&&D.idx?'This project has no such trait.':'Loading traits…')}</p></div></section>`;return}
 maps();if(el.dataset.k!==D.token+T){el.dataset.k=D.token+T;tShell(x);enter(el,x.t+': '+x.v,D.token+T)}tCmp();tSales();tGrid()}
function tCmp(){const x=tFind();if(!x||!D.idx){$('cmpb2').innerHTML='<p>Loading traits…</p>';return}const m=tSet(x),w=TS.sus?watch(D.ev):null;drawCmp('2',D.ev.filter(e=>m.has(e.s)&&!(w&&w.why.has(e.id))),TS.log)}
function tSales(){const x=tFind(),b=$('tbody2');if(!x||!b)return;const set=tSet(x),{s,e,lo,hi,l}=span(),w=TS.sus?tWatch():null,ok=D.ev.filter(v=>v.t>=s&&!(w&&w.why.has(v.id))),has=D.idx?ok.filter(v=>set.has(v.s)):[],inn=v=>v.t>=lo&&v.t<=hi,A=has.filter(inn),B=D.idx?ok.filter(v=>inn(v)&&!set.has(v.s)):[];
 const qa=five(A.map(v=>v.p)),qb=five(B.map(v=>v.p)),cl=+F.cl,ca=qa&&ciMed(qa.s,cl),n=x.f?.count??set.size,li=D.li.filter(v=>set.has(v.s)),fl=li.length?Math.min(...li.map(v=>v.p)):x.f?.floor;
 $('tfig').innerHTML=[[full(n),`of ${full(D.c.supply)} NFTs${D.c.supply?` (${(n/D.c.supply*100).toFixed(1)}%)`:''}`],[full(D.idx?li.length:x.f?.countListed),'listed now'],[fmt(fl),'floor, HBAR'],[fmt(x.f?.traitOffer),'best trait offer']].map(([a,c])=>`<div><span class="big">${a}</span>${c}</div>`).join('');
 const T1=hi===Infinity?e:hi;$('tper').textContent=`${dayL(lo)} to ${dayL(T1)}`;$('ta').setAttribute('aria-valuetext',dayL(lo));$('tb').setAttribute('aria-valuetext',dayL(T1));$('tfill').style.cssText=`left:${TS.a/10}%;right:${100-TS.b/10}%`;$('ta').style.zIndex=TS.a>500?2:1;
 $('tmsg').textContent=[idxMsg(),D.err.idx?'Traits couldn’t be read. '+D.err.idx:'',D.err.ev||'',D.salesBusy?'Loading older sales…':D.capped&&D.oldest>s?`SentX pages back 2,000 sales at most, so sales start ${dayL(D.oldest)}.`:''].filter(Boolean).join(' ');
 const m=$('tmini'),W=m.clientWidth,k=60,c=Array(k).fill(0);has.forEach(v=>c[Math.min(k-1,Math.max(0,Math.floor((v.t-s)/l*k)))]++);const mx=Math.max(...c,1);m.innerHTML=c.map((v,i)=>v?`<rect x="${i*W/k+1}" y="${54-v/mx*50}" width="${Math.max(1,W/k-2)}" height="${v/mx*50}" fill="${(i+.5)/k*1000>=TS.a&&(i+.5)/k*1000<=TS.b?'#00a9c7':'#3a4459'}"/>`:'').join('');
 if(!qa){b.innerHTML=`<p class="empty">${!D.idx||D.salesBusy?'Loading this trait’s sales…':'No sales of this trait in this period. Widen the slider or look back further.'}</p>`;return}
 const pm=qb?qa.med/qb.med-1:null,vs=!ca||!qb?'':ca.lo>qb.med?`The whole ${cl}% interval is above the other pieces’ median, so the premium looks real.`:ca.hi<qb.med?`The whole ${cl}% interval is below the other pieces’ median, so this trait looks cheaper.`:`The ${cl}% interval includes the other pieces’ median, so the difference could be chance.`;
 b.innerHTML=`<div class="pane"><h3>Five-number summary, HBAR</h3><div class="five">${[['Min',qa.min],['Q1',qa.q1],['Median',qa.med],['Q3',qa.q3],['Max',qa.max]].map(([t,v])=>`<div class="${t==='Median'?'mid':''}"><span class="big">${fmt(v)}</span>${t}</div>`).join('')}</div>
 </div><div class="pane"><h3>This trait against the rest of the project</h3><svg class="ch" id="tbx" height="${qb?154:92}"></svg>
 <p>${pm!=null?`Median sale is <b>${Math.abs(pm*100).toFixed(0)}% ${pm>=0?'higher':'lower'}</b> than other pieces sold in the same period. `:''}${ca?`${cl}% interval for the median: <b>${full(ca.lo)} to ${full(ca.hi)}</b>. ${vs}`:`Too few sales for a ${cl}% interval.`}</p>
 </div><div class="pane"><h3>How its price moved</h3><p class="small">Each box covers one slice of the period; dots are single sales. Slices with fewer than five sales show dots only.</p><svg class="ch" id="tvb" height="320"></svg></div>
 <div class="stats">${[[full(qa.n),'sales'],[fmt(qa.sum),'HBAR volume'],[full(qa.mean),'mean price'],[full(qa.sd),'standard deviation'],[full(qa.iqr),'interquartile range'],[full(A.filter(v=>v.p<qa.lo||v.p>qa.hi).length),'outliers (1.5 × IQR)'],[(qa.n/n*100).toFixed(1)+'%','sales per NFT with this trait'],[((qa.n/(qa.n+(qb?.n||0)))*100).toFixed(1)+'%','of the project’s sales']].map(([v,t])=>`<div><b>${v}</b>${t}</div>`).join('')}</div>
 <h3>Sales in this period</h3>${stk(['NFT','Price','Against median','Rarity rank','How','When'],A.slice(0,more.tp).map(v=>[`<button class="link" data-n="${esc(v.s)}">${esc(v.name||'#'+v.s)}</button>`,full(v.p),sgn(pct(v.p,qa.med)),full(D.idx.get(v.s)?.r),HOW[v.how]||esc(v.how),when(v.t)]))}${moreB('tp',A.length)}`;
 hBoxes($('tbx'),[['This trait',qa],...(qb?[['Other pieces',qb,1]]:[])],TS.log);timeBox(A,lo,T1);if(D.salesBusy||play)return;const sig=D.token+T+TS.look;chart('tbx',sig,'tbx',g=>spread(g.querySelectorAll('g')));chart('tvb',sig,'tvb',g=>{dots([...g.querySelectorAll('circle')].reverse());spread(g.querySelectorAll('g'),.06)})}
const boxTip=(t,q)=>(`${t}, ${q.n} sales\nMax ${full(q.max)}\nQ3 ${full(q.q3)}\nMedian ${full(q.med)}\nQ1 ${full(q.q1)}\nMin ${full(q.min)}`);
function timeBox(A,lo,hi){const g=$('tvb'),W=g.clientWidth,H=320,L=52;if(!W)return;const d=(hi-lo)/864e5,mx=W<500?6:12,wd=[1,2,3,7,14,30,61].find(v=>d/v<=mx)||61,k=Math.max(1,Math.ceil(d/wd-1e-6)),t0=hi-k*wd*864e5,ps=A.map(v=>v.p),mn=Math.min(...ps),mxp=Math.max(...ps),y=scale(TS.log?mn:mn*.94,Math.max(mxp*1.03,mn+1),H-28,10,TS.log),x=t=>L+6+(t-t0)/(hi-t0)*(W-L-12),bw=(W-L-12)/k;
 let h=axY(y,W,L);h+=A.slice(0,1500).map(e=>`<circle cx="${x(e.t).toFixed(1)}" cy="${y(e.p).toFixed(1)}" r="${A.length>120?2.5:3.5}" fill="#ff2e88" fill-opacity="${A.length>120?.5:.75}" data-tip="${esc((e.name||'#'+e.s)+'\n'+full(e.p)+' HBAR\n'+when(e.t))}"/>`).join('');for(let i=0;i<k;i++){const a=t0+i*wd*864e5,z=a+wd*864e5,v=A.filter(e=>e.t>=a&&(e.t<z||i===k-1)),q=five(v.map(e=>e.p)),c=x(a)+bw/2,w=Math.min(46,bw*.62);if(i%Math.ceil(k/(W<500?3:7))===0)h+=`<text x="${c}" y="${H-6}" text-anchor="middle">${dayL(Math.max(a,lo))}</text>`;
  if(q&&q.n>=5){const I=q.s.filter(p=>p>=q.lo&&p<=q.hi),u=y(I[0]),t=y(I.at(-1));h+=`<g stroke="#00e0ff" stroke-width="2"><line x1="${c}" x2="${c}" y1="${u}" y2="${t}"/><line x1="${c-w/4}" x2="${c+w/4}" y1="${u}" y2="${u}"/><line x1="${c-w/4}" x2="${c+w/4}" y1="${t}" y2="${t}"/><rect x="${c-w/2}" y="${y(q.q3)}" width="${w}" height="${Math.max(2,y(q.q1)-y(q.q3))}" fill="#0d5567" fill-opacity=".85" data-tip="${boxTip(dayL(Math.max(a,lo))+(wd>1?' to '+dayL(Math.min(z,hi)):''),q)}"/><line x1="${c-w/2}" x2="${c+w/2}" y1="${y(q.med)}" y2="${y(q.med)}" stroke-width="4"/></g>`}
}g.innerHTML=h}
function tGrid(){const x=tFind(),g=$('tgrid');if(!x||!g)return;maps();let a=[...tSet(x)].map(s=>({s,x:D.ix.get(s),l:D.liBy.get(s),e:D.last.get(s)})).map(o=>({...o,r:o.x?.r}));if(TS.xl)a=a.filter(o=>TS.xl==='y'?o.l:!o.l);a.sort(SORTS[TS.xs]);const pg=Math.max(1,Math.ceil(a.length/PER));TS.pg=Math.max(0,Math.min(TS.pg,pg-1));
 $('tn').textContent=`${full(a.length)} NFT${a.length===1?'':'s'}${D.idx?'':' so far'}`;$('tpg').textContent=`Page ${full(TS.pg+1)} of ${full(pg)}`;$('tp').disabled=!TS.pg;$('tx').disabled=TS.pg>=pg-1;g.innerHTML=a.length?a.slice(TS.pg*PER,TS.pg*PER+PER).map(nftCard).join(''):`<p class="empty">${D.idx?'None match.':D.err.idx||'Loading NFTs…'}</p>`;
 if(a.length&&fresh('tgrid',[D.token,T,TS.pg,TS.xs,TS.xl].join('|')))pop(g.querySelectorAll('.nft'),.012)}

// ---------- suspicious trading ----------
function drawO(){const b=$('obody');if(!D.ev.length){b.innerHTML=`<p>${D.err.ev||D.err.all||(D.evDone?'No sales to check.':'Loading sales…')}</p>`;return}const w=susp(),lim=F.days===1?'24 hours':F.days===365?'year':F.days+' days',all=D.ev.filter(e=>e.t>=Date.now()-F.days*864e5),cl=all.filter(e=>!w.why.has(e.id));
 const m=median(all.map(e=>e.p)),m2=median(cl.map(e=>e.p)),st=[[(w.share*100).toFixed(1)+'%','of volume is flagged'],[full(w.fl.length),`flagged of ${full(w.N)} sales`],[full(w.n.back),'sold back to the wallet it came from'],[full(w.n.loop),'came back through other wallets'],[full(w.n.pair),'wallet pairs selling to each other'],[full(w.n.self),'same wallet on both sides'],[(w.bs*100).toFixed(0)+'%',`bought by one wallet${w.tb?` (${esc(w.tb[0])})`:''}`],[w.fl.length?`${fmt(m)} → ${fmt(m2)}`:fmt(m),w.fl.length?'median before and after removing flagged sales':'median, nothing removed']];
 b.innerHTML=`<p style="font-size:20px;font-weight:700">${{few:`Fewer than 10 sales in the last ${lim}, too few to judge.`,low:`Little sign of unusual trading in the last ${lim}.`,some:`Some unusual patterns in the last ${lim}.`,high:w.share<.1?`One wallet made ${(w.bs*100).toFixed(0)}% of purchases in the last ${lim}. Treat prices with care.`:`Unusual patterns are common in the last ${lim}. Treat volume and prices with care.`}[w.lv]}</p><div class="stats">${st.map(([x,l])=>`<div><b>${x}</b>${l}</div>`).join('')}</div>
 ${w.fl.length?`<div class="card">${stk(['NFT','Price','Pattern','Buyer','Seller','When'],[...w.fl].reverse().slice(0,more.od).map(e=>[`<button class="link" data-n="${esc(e.s)}">${esc(e.name||'#'+e.s)}</button>`,full(e.p),w.why.get(e.id).map(esc).join('<br>'),esc(e.b),esc(e.a),when(e.t)]))}${moreB('od',w.fl.length)}</div>`:''}
 <p>A flag is a pattern, not proof. Friends trading, lending or a change of heart can look the same, and someone using several unconnected wallets won’t show up here. Common means 10% of volume flagged, or one wallet making 40% of purchases.</p>`}

function drawS(){const w0=F.sus?watch(D.ev):null;drawCmp('',D.ev.filter(e=>okSale(e)&&!(w0&&w0.why.has(e.id))),F.log);const b=$('sbody'),a=shownSales(),q=five(a.map(e=>e.p));const load=D.salesBusy?'<span class="pill">Loading older sales…</span>':D.capped&&D.oldest>Date.now()-F.days*864e5?`<p class="small">SentX pages back 2,000 sales at most, so this window starts ${when(D.oldest)}.</p>`:'';
 if(!q){b.innerHTML=load||`<p class="empty">${D.err.ev||D.err.all||(mcp?'No sales match. Widen the window or clear a filter.':'Connecting to SentX…')}</p>`;return}
 const bu=new Set(a.map(e=>e.b)),se=new Set(a.map(e=>e.a)),out=a.filter(e=>e.p<q.lo||e.p>q.hi).length,off=a.filter(e=>e.how!=='listing').length;
 const by={};for(const e of[...a].sort((x,y)=>x.t-y.t))(by[e.s]??=[]).push(e);let flips=[],rt=0;for(const s of Object.values(by))for(let i=1;i<s.length;i++){if(s[i].a===s[i-1].b)flips.push(s[i].p/s[i-1].p-1);if(s[i].a===s[i-1].b&&s[i].b===s[i-1].a)rt++}
 const cnt={};a.forEach(e=>cnt[e.b]=(cnt[e.b]||0)+1);const tb=Math.max(...Object.values(cnt));
 const st=[[full(q.n),'sales'],[fmt(q.sum),'HBAR volume'],[full(q.mean),'mean price'],[full(q.sd),'standard deviation'],[full(q.iqr),'interquartile range'],[full(q.max-q.min),'range'],[full(out),'outliers (1.5 × IQR)'],[full(bu.size),'different buyers'],[full(se.size),'different sellers'],[(tb/q.n*100).toFixed(0)+'%','bought by the top buyer'],[(off/q.n*100).toFixed(0)+'%','sold by offer or auction'],[flips.length?sgn(median(flips)*100):'–',`median resale gain (${flips.length} flips)`],[full(rt),'sold straight back to the seller']];
 b.innerHTML=load+`<div class="pane"><h3>Five-number summary, HBAR</h3><div class="five">${[['Min',q.min],['Q1',q.q1],['Median',q.med],['Q3',q.q3],['Max',q.max]].map(([l,v])=>`<div class="${l==='Median'?'mid':''}"><span class="big">${fmt(v)}</span>${l}</div>`).join('')}</div>${ciBox(q)}<svg class="ch" id="box" height="84"></svg></div>
 <div class="stats">${st.map(([x,l])=>`<div><b>${x}</b>${l}</div>`).join('')}</div>
 <div class="two"><div><h3>Every sale</h3><div class="key"><span><i style="background:#00a9c7"></i>List price</span><span><i style="background:#ff2e88"></i>Offer or auction</span></div><svg class="ch" id="sc" height="300"></svg></div><div><h3>How prices are spread</h3><div class="key">Number of sales in each price range</div><svg class="ch" id="hi" height="300"></svg></div></div>
 <h3 style="margin-top:20px">Sales list</h3>${stk(['NFT','Price','Against median','Rarity rank','How','Buyer','Seller','When'],a.slice(0,more.ev).map(e=>[`<button class="link" data-n="${esc(e.s)}" data-tip="${esc(traitText(e.s))}">${esc(e.name||'#'+e.s)}</button>`,full(e.p),sgn(pct(e.p,q.med)),full(D.idx?.get(e.s)?.r),HOW[e.how]||esc(e.how),esc(e.b),esc(e.a),`<span title="${esc(new Date(e.t).toISOString())}">${when(e.t)}</span>`]))}${moreB('ev',a.length)}`;
 drawBox(q,a);drawSc(a);drawHi(q);if(D.salesBusy)return;const sig=[D.token,F.days,F.how,F.rare,F.min,F.max,F.out,F.sus,F.log,JSON.stringify(F.tr)].join('|');
 onSee('five',sig,b.querySelector('.five'),()=>pop(b.querySelectorAll('.five>div'),.05));chart('box',sig,'box',g=>{spread(g.querySelectorAll('line,rect'),.04);dots(g.querySelectorAll('circle'))});
 chart('sc',sig,'sc',g=>dots([...g.querySelectorAll('circle')].reverse()));chart('hi',sig,'hi',g=>rise(g.querySelectorAll('rect'),.03))}
function ciBox(q){const l=+F.cl,c=ciMed(q.s,l),m=ciMean(q,l);return c?`<div class="ci"><div><b class="big">${full(c.lo)} to ${full(c.hi)}</b>${l}% confidence interval for the median sale</div>${m?`<div><b class="big">${full(Math.round(m.lo))} to ${full(Math.round(m.hi))}</b>${l}% confidence interval for the mean sale</div>`:''}</div>`:`<p class="small">A ${l}% interval for the median needs at least ${{90:5,95:6,99:8}[l]} sales. There ${q.n===1?'is':'are'} ${q.n}.</p>`}
function scale(lo,hi,a,b,log){if(log){lo=Math.log10(Math.max(lo,.01));hi=Math.log10(Math.max(hi,.02))}if(hi<=lo)hi=lo+1;const f=v=>a+((log?Math.log10(Math.max(v,.01)):v)-lo)/(hi-lo)*(b-a);
 f.ticks=n=>{if(log){const o=[];for(let e=Math.floor(lo);e<=hi;e++)for(const m of[1,2,5]){const v=m*10**e,l=Math.log10(v);if(l>=lo-1e-9&&l<=hi+1e-9)o.push(v)}return o.length>n+2?o.filter((_,i)=>i%Math.ceil(o.length/n)===0):o}const r=(hi-lo)/n,p=10**Math.floor(Math.log10(r)),s=[1,2,5,10].map(m=>m*p).find(x=>x>=r),o=[];for(let v=Math.ceil(lo/s)*s;v<=hi+1e-9;v+=s)o.push(v);return o};f.inv=x=>{const v=lo+(x-a)/(b-a)*(hi-lo);return log?10**v:v};return f}
function drawBox(q,a){const s=$('box'),W=s.clientWidth;if(!W)return;const x=scale(q.min,q.max,14,W-14,F.log),ins=q.s.filter(v=>v>=q.lo&&v<=q.hi),l=ins[0],h=ins.at(-1),o=[...new Set(q.s.filter(v=>v<q.lo||v>q.hi))].slice(-400),y=28;
 s.innerHTML=`<line x1="${x(l)}" x2="${x(h)}" y1="${y}" y2="${y}" stroke="#e8ecf5" stroke-width="2"/>${[l,h].map(v=>`<line x1="${x(v)}" x2="${x(v)}" y1="${y-9}" y2="${y+9}" stroke="#e8ecf5" stroke-width="2"/>`).join('')}<rect x="${x(q.q1)}" y="${y-18}" width="${Math.max(2,x(q.q3)-x(q.q1))}" height="36" rx="2" fill="#0d5567" stroke="#e8ecf5" stroke-width="2" data-tip="Middle half of sales: ${full(q.q1)} to ${full(q.q3)}"/><line x1="${x(q.med)}" x2="${x(q.med)}" y1="${y-18}" y2="${y+18}" stroke="#e8ecf5" stroke-width="4"/>${o.map(v=>`<circle cx="${x(v)}" cy="${y}" r="4.5" fill="#ff2e88" stroke="#0a0c12" data-tip="Outlier: ${full(v)} HBAR"/>`).join('')}${axX(x,W,66)}`}
const axX=(x,W,y)=>{let last=-99;return x.ticks(Math.max(3,Math.floor(W/110))).map(v=>{const p=x(v);if(p-last<48||p>W-18)return'';last=p;return`<text x="${p}" y="${y}" text-anchor="${p<24?'start':'middle'}">${fmt(v)}</text>`}).join('')};
const axY=(y,W,L)=>y.ticks(5).map(v=>`<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(232,236,245,.1)"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${fmt(v)}</text>`).join('');
function drawSc(a){const s=$('sc'),W=s.clientWidth,H=300,L=52;if(!W)return;const ps=a.map(e=>e.p),ts=a.map(e=>e.t),lo=Math.min(...ps),hi=Math.max(...ps),t0=Math.min(...ts),t1=Math.max(...ts,t0+1),y=scale(F.log?lo:Math.min(lo,hi*.9)*.95,hi*1.03,H-28,8,F.log),x=t=>L+8+(t-t0)/(t1-t0)*(W-L-18),sp=t1-t0<3*864e5?{month:'short',day:'numeric',hour:'numeric'}:{month:'short',day:'numeric'};
 s.innerHTML=axY(y,W,L)+[0,.5,1].map(f=>`<text x="${x(t0+f*(t1-t0))}" y="${H-6}" text-anchor="${f?f===1?'end':'middle':'start'}">${new Date(t0+f*(t1-t0)).toLocaleString([],sp)}</text>`).join('')+a.slice(0,2000).map(e=>`<circle cx="${x(e.t).toFixed(1)}" cy="${y(e.p).toFixed(1)}" r="4.5" fill="${e.how==='listing'?'#00a9c7':'#ff2e88'}" fill-opacity=".72" stroke="#0a0c12" stroke-width=".8" data-tip="${esc((e.name||'#'+e.s)+'\n'+full(e.p)+' HBAR\n'+(HOW[e.how]||e.how)+', '+when(e.t))}"/>`).join('')}
function drawHi(q){const s=$('hi'),W=s.clientWidth,H=300,L=38;if(!W)return;const k=Math.max(1,Math.min(18,Math.ceil(Math.sqrt(q.n))+2)),x=scale(q.min,q.max,L+4,W-10,F.log),bw=(W-14-L)/k,c=Array(k).fill(0);q.s.forEach(v=>c[Math.min(k-1,Math.max(0,Math.floor((x(v)-L-4)/bw)))]++);const y=scale(0,Math.max(...c)*1.05,H-28,8);
 s.innerHTML=y.ticks(5).filter(v=>v%1===0).map(v=>`<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(232,236,245,.1)"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${v}</text>`).join('')+c.map((n,i)=>n?`<rect x="${L+5+i*bw}" y="${y(n)}" width="${Math.max(1,bw-2)}" height="${H-28-y(n)}" rx="3" fill="#00a9c7" data-tip="${full(Math.round(x.inv(L+4+i*bw)))} to ${full(Math.round(x.inv(L+4+(i+1)*bw)))} HBAR\n${n} sale${n>1?'s':''}"/>`:'').join('')+axX(x,W,H-6)}

function traitDeals(){if(!D.idx||!D.liDone)return null;const k=D.li.length+'|'+D.idx.size;if(D._td?.k===k)return D._td.m;const cnt={},asks={};for(const n of D.idx.values())for(const[t,v]of n.a)cnt[t+'\0'+v]=(cnt[t+'\0'+v]||0)+1;
 for(const l of D.li)for(const[t,v]of D.idx.get(l.s)?.a||[])(asks[t+'\0'+v]??=[]).push(l);const m=new Map();
 for(const[k2,a]of Object.entries(asks)){if(cnt[k2]>D.idx.size*.05||a.length<2||/\0(none|null|)$/i.test(k2))continue;a.sort((x,y)=>x.p-y.p);const gap=a[1].p/a[0].p-1,o=m.get(a[0].s);if(gap>=.1&&(!o||gap>o.gap)){const[t,v]=k2.split('\0');m.set(a[0].s,{t,v,gap,next:a[1].p})}}D._td={k,m};return m}
function drawL(){const b=$('lbody'),v=valuer({...D.c,sales:D.c.sales??D.ev.filter(e=>Date.now()-e.t<7*864e5).length},D.ev,D.rare),td=traitDeals(),fl=D.li.length?D.li.reduce((m,l)=>Math.min(m,l.p),1e18):null;
 let a=D.li.filter(l=>inP(l.p)&&matchT(l.s)).map(l=>({l,s:v.score(l),r:D.idx?.get(l.s)?.r??D.rare.get(l.s)}));
 if(!a.length){b.innerHTML=`<p class="empty">${D.err.li||D.err.all||(!mcp||!D.liDone?'Loading listings…':D.li.length?'No listing matches the filters above.':'Nothing is listed in HBAR right now.')}</p>`;return}
 const S={best:(x,y)=>(y.s?.disc>0?y.s.score:-1)-(x.s?.disc>0?x.s.score:-1)||x.l.p-y.l.p,p:(x,y)=>x.l.p-y.l.p,r:(x,y)=>(x.r||1e9)-(y.r||1e9),t:(x,y)=>y.l.t-x.l.t};a.sort(S[F.ls]);
 const q=five(a.map(x=>x.l.p)),dep=[1.05,1.1,1.25,1.5,2].map(m=>{const z=D.li.filter(l=>l.p<=fl*m);return{m,n:z.length,h:z.reduce((s,l)=>s+l.p,0)}}),mx=dep.at(-1).n;
 b.innerHTML=`<div class="two"><div><h3>${a.length===D.li.length?'All':'Matching'} asking prices, HBAR</h3><div class="stats">${[[q.n,'listed'],[q.min,'floor (min)'],[q.q1,'Q1'],[q.med,'median'],[q.q3,'Q3'],[q.max,'max']].map(([x,l])=>`<div><b>${fmt(x)}</b>${l}</div>`).join('')}</div>${v.typ?`<p>Estimated value of an ordinary piece: <b>${full(v.typ)} HBAR</b>, the median of the last ${v.n} sales.${v.ci?` 95% confident it’s between ${full(v.ci.lo)} and ${full(v.ci.hi)}.`:''}${v.prem>1?` The ${rareName(D.c).toLowerCase()} have sold for ${v.prem.toFixed(2)}× that (${v.rareSales} sales).`:''}</p>`:''}</div>
 <div><h3>How thick the floor is</h3>${dep.map(d=>`<div class="hb"><span>Within ${Math.round((d.m-1)*100)}% of floor</span><i style="width:${d.n/mx*100}%"></i><b>${full(d.n)} for ${fmt(d.h)}</b></div>`).join('')}<p class="small">${D.liDone?'Number of listings, and the HBAR it would take to buy them all.':'Still loading listings…'}</p></div></div>
 ${stk(['NFT','Price','Over floor','Score','Against value','Rarity rank','Why it stands out','Listed','Check'],a.slice(0,more.li).map(({l,s,r})=>{const t=td?.get(l.s),q=quotes[D.token+'/'+l.s];return[`<button class="link" data-n="${esc(l.s)}" data-tip="${esc(traitText(l.s))}">${esc(l.name)}</button>`,`<b>${full(l.p)}</b>`,l.p===fl?'Floor':'+'+Math.round((l.p/fl-1)*100)+'%',s?.disc>0?s.score:'–',s?Math.abs(Math.round(s.disc*100))+'% '+(s.disc>=0?'under':'over'):'–',full(r),(s?.disc>.02?'<span class="tag t">Under recent sales</span>':'')+(s?.under?'<span class="tag">Below the whole 95% range</span>':'')+(t?`<span class="tag p">Cheapest ${esc(t.t)}: ${esc(t.v)}, next is ${fmt(t.next)}</span>`:''),ago(l.t),q?(q.ok?full(q.p)+' now':'Gone or changed'):`<button class="link" data-q="${esc(l.s)}">Live price</button>`]}))}${moreB('li',a.length)}`;if(D.liDone)onSee('dep',D.token,b.querySelector('.hb'),()=>grow(b.querySelectorAll('.hb i')))}

function drawT(){const b=$('tbody');if(!D.tf){b.innerHTML=`<p class="empty">${D.err.tf||D.err.all||'Loading traits…'}</p>`;return}
 const from=Date.now()-F.days*864e5,ev=D.ev.filter(e=>e.t>=from&&!(F.sus&&susp().why.has(e.id))),lv=+F.cl,sa=asc(ev.map(e=>e.p)),all=med(sa),ac=ciMed(sa,lv),m={};if(D.idx)for(const e of ev)for(const[t,v]of D.idx.get(e.s)?.a||[])(m[t+'\0'+v]??=[]).push(e.p);
 const sup=D.idx?.size||D.c.supply,z=F.tq.toLowerCase();let r=D.tf.flatMap(t=>t.values.map(v=>{const p=m[t.trait_type+'\0'+v.value]||[],md=median(p);return{t:t.trait_type,...v,sold:p.length,md,ci:ciMed(asc(p),lv),prem:p.length>=3&&all?md/all-1:null}})).filter(x=>!z||(x.t+' '+x.value).toLowerCase().includes(z));
 r.sort({sold:(x,y)=>y.sold-x.sold||y.countListed-x.countListed,prem:(x,y)=>(y.prem??-9)-(x.prem??-9),floor:(x,y)=>(y.floor??-1)-(x.floor??-1),low:(x,y)=>(x.floor??1e18)-(y.floor??1e18),rare:(x,y)=>x.count-y.count}[F.ts]);
 const cr=r.filter(x=>x.ci).slice(0,14);
 b.innerHTML=(cr.length&&ac?`<div class="pane"><h3>Median sale price by trait, with ${lv}% confidence intervals</h3><p class="small">Dot is the trait’s median, line is its interval. The teal strip is the interval for the whole project (${fmt(ac.lo)} to ${fmt(ac.hi)}). Follows the sort and search above.</p><svg class="ch" id="fo" height="${cr.length*34+30}"></svg></div>`:D.idx&&D.ev.length?`<p class="small">No trait has enough sales in this window for a ${lv}% interval. Try a longer window.</p>`:'')+(r.length?stk(['Trait value','How many','Listed','Floor','Best trait offer','Sales','Median sale',lv+'% range','Premium','Against project'],r.slice(0,more.tr).map(x=>[`${esc(x.t)}<br><a href="${tLink(x.t,x.value)}">${esc(x.value)}</a>`,`${full(x.count)}${sup?` (${(x.count/sup*100).toFixed(1)}%)`:''}`,full(x.countListed),fmt(x.floor),fmt(x.traitOffer),D.idx?full(x.sold):'…',fmt(x.md),x.ci?`${fmt(x.ci.lo)} to ${fmt(x.ci.hi)}`:'–',x.prem==null?'–':sgn(x.prem*100),!x.ci?'Too few sales':x.ci.lo>all?'<span class="tag t">Higher</span>':x.ci.hi<all?'<span class="tag p">Lower</span>':'Can’t tell'])):'<p class="empty">No traits to show for this project.</p>')+moreB('tr',r.length)+`<p class="small">Pick a value to open its own page. Sales use the window chosen above (${F.days===1?'24 hours':F.days+' days'}); premium compares a trait’s median sale with the project’s, and needs three sales. “Higher” or “Lower” means the trait’s whole interval sits on that side of the project’s median. With this many traits, about ${100-lv} in 100 would do so by luck alone, and the intervals treat sales as independent and prices as steady across the window.</p>`;if(cr.length&&ac){drawFo(cr,all,ac);if(!D.salesBusy)chart('fo',[D.token,F.days,F.ts,F.sus].join('|'),'fo',g=>{spread(g.querySelectorAll('line[stroke-linecap]'),.04);move(g.querySelectorAll('circle'),{scale:[0,1]},.04)})}}
function drawFo(r,all,ac){const s=$('fo'),W=s.clientWidth;if(!W)return;const L=Math.min(230,W*.38),x=scale(Math.min(ac.lo,...r.map(t=>t.ci.lo)),Math.max(ac.hi,...r.map(t=>t.ci.hi)),L+8,W-14,F.log),H=r.length*34,cut=v=>{const n=Math.floor(L/7.6);return v.length>n?v.slice(0,n-1)+'…':v};
 s.innerHTML=`<rect x="${x(ac.lo)}" y="0" width="${Math.max(2,x(ac.hi)-x(ac.lo))}" height="${H}" fill="#00a9c7" fill-opacity=".25"/><line x1="${x(all)}" x2="${x(all)}" y1="0" y2="${H}" stroke="#e8ecf5" stroke-dasharray="4 4"/>`+r.map((t,i)=>{const y=i*34+17;return`<text x="0" y="${y+4}">${esc(cut(t.t+': '+t.value))}</text><line x1="${x(t.ci.lo)}" x2="${x(t.ci.hi)}" y1="${y}" y2="${y}" stroke="#00a9c7" stroke-width="3" stroke-linecap="round"/><circle cx="${x(t.md)}" cy="${y}" r="6" fill="#00a9c7" stroke="#0a0c12" stroke-width="2"/><rect x="0" y="${y-17}" width="${W}" height="34" fill="transparent" style="cursor:pointer" data-go="${tLink(t.t,t.value)}" data-tip="${esc(`${t.t}: ${t.value}\nMedian ${full(t.md)} from ${t.sold} sales\n${full(t.ci.lo)} to ${full(t.ci.hi)} HBAR`)}"/>`}).join('')+axX(x,W,H+22)}

function drawH(){const b=$('hbody'),h=D.hist;if(!h?.series){b.innerHTML=`<p>${h?'SentX has no daily history for this project.':D.err.hist||D.err.all||'Loading history…'}</p>`;return}
 if(b._hist===h&&b._w===b.clientWidth)return;b._hist=h;b._w=b.clientWidth;
 b.innerHTML='<div class="two"><div><h3>Floor price, HBAR</h3><svg class="ch" id="hf" height="230"></svg></div><div><h3>Daily volume, HBAR (resales and mints)</h3><svg class="ch" id="hv" height="230"></svg></div></div><p class="small">Days are UTC and today is partial. Floor is sampled only on days with a sale.</p>';
 const s=h.series,n=s.day.length,H=230,L=52,W=$('hf').clientWidth;if(!W)return;const x=i=>L+6+i/(Math.max(1,n-1))*(W-L-16),dl=i=>new Date(s.day[i]+'T12:00Z').toLocaleDateString([],{month:'short',day:'numeric',timeZone:'UTC'}),xl=[0,(n-1)>>1,n-1].map((i,k)=>`<text x="${x(i)}" y="${H-6}" text-anchor="${['start','middle','end'][k]}">${dl(i)}</text>`).join('');
 const f=s.floor.map((v,i)=>[i,v]).filter(p=>p[1]!=null);if(f.length){const v=f.map(p=>p[1]),y=scale(Math.min(...v)*.95,Math.max(...v)*1.05,H-28,8);$('hf').innerHTML=axY(y,W,L)+xl+`<polyline fill="none" stroke="#00a9c7" stroke-width="2.5" stroke-linejoin="round" points="${f.map(p=>x(p[0])+','+y(p[1])).join(' ')}"/>`+f.map(p=>`<circle cx="${x(p[0])}" cy="${y(p[1])}" r="9" fill="transparent" data-tip="${dl(p[0])}\nFloor ${full(p[1])} HBAR\n${full(s.listed?.[p[0]])} listed"/>`).join('')}else $('hf').innerHTML='<text x="10" y="40">No floor samples in this window</text>';
 const vo=s.day.map((_,i)=>(s.volume[i]||0)+(s.launchpadVolume?.[i]||0)),y=scale(0,Math.max(...vo,1)*1.05,H-28,8),bw=(W-L-10)/n;$('hv').innerHTML=axY(y,W,L)+xl+vo.map((v,i)=>`<rect x="${L+4+i*bw}" y="8" width="${bw}" height="${H-36}" fill="transparent" data-tip="${dl(i)}\n${full(v)} HBAR\n${full((s.sales[i]||0)+(s.launchpadSales?.[i]||0))} sales"/><rect x="${L+4+i*bw}" y="${y(v)}" width="${Math.max(1,bw-1.5)}" height="${H-28-y(v)}" rx="1.5" fill="#00a9c7" pointer-events="none"/>`).join('');
 chart('hf',D.token,'hf',g=>{const l=g.querySelector('polyline');if(!l)return;l.setAttribute('pathLength',1);l.style.strokeDasharray=1;M.animate(1,0,{duration:1.4,ease:'easeInOut',onUpdate:v=>l.style.strokeDashoffset=v,onComplete:()=>{l.style.strokeDasharray=l.style.strokeDashoffset='';l.removeAttribute('pathLength')}})});chart('hv',D.token,'hv',g=>rise(g.querySelectorAll('rect[rx]'),.008))}
function drawP(){const h=D.hold,mx=h?.top?.[0]?.share||1;put($('holdb'),h?.available&&h.top?.length?h.top.map(t=>`<div class="hb"><span>${esc(t.account)}${t.label?`<br><small>${esc(t.label.replace(/_/g,' '))}</small>`:''}</span><i style="width:${Math.min(100,t.share/mx*100)}%"></i><b>${full(t.count)} (${(t.share*100).toFixed(1)}%)</b></div>`).join('')+`<p>The top 10 hold <b>${(h.topShare?.top10*100).toFixed(0)}%</b> of the supply${D.c.owners?`, and the average owner holds ${(D.c.supply/D.c.owners).toFixed(1)}`:''}.</p><p class="small">Counted ${esc(h.snapshotDate)}${h.stale?' (out of date)':''}.</p>`:`<p class="empty">${h?'No recent holder count for this project.':D.err.hold||D.err.all||'Loading holders…'}</p>`);if(h?.top)onSee('hold',D.token,$('holdb'),()=>grow($('holdb').querySelectorAll('i')));
 const o=D.off&&[...D.off].sort((a,b)=>b.offeredPrice-a.offeredPrice).slice(0,12);put($('offb'),o?.length?stk(['NFT','Offer','Asking','Made'],o.map(x=>[`<a href="${url(D.token,x.serialId)}">#${esc(x.serialId)}</a>`,full(x.offeredPrice),x.listedPrice?full(x.listedPrice):'Not listed',ago(utc(x.offerDate))]))+'<p class="small">Highest of the 50 newest open offers.</p>':`<p class="empty">${o?'No open offers.':D.err.off||D.err.all||'Loading offers…'}</p>`)}

// ---------- events, routing, start ----------
document.addEventListener('click',async e=>{const x=e.target.closest('[data-j],[data-board],[data-more],[data-tr],[data-q],[data-n],[data-go]');if(!x)return;const d=x.dataset;
 if(d.j||'board'in d){e.preventDefault();$(d.j||'board').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
 else if(d.more){more[d.more]+=50;draw()}else if(d.go){location.hash=d.go}else if(d.tr){const k=JSON.parse(d.tr);$('nft').close();location.hash=hash(D.token);setTimeout(()=>{addT(...k);$('every').scrollIntoView()},60)}
 else if(d.n){if(pub){$('cs').value=d.n;$('cf').requestSubmit();$('chain').scrollIntoView({behavior:M?'smooth':'auto'})}else openNft(+d.n)}
 else if(d.q){x.disabled=true;x.textContent='Checking…';const k=D.token+'/'+d.q;try{const q=await call('quote_purchase',{tokenId:D.token,serial:+d.q},{ttl:1e4,pri:9});quotes[k]={ok:!!(q.quotable&&q.currency==='HBAR'),p:+q.price,t:Date.now()}; draw()}catch(er){x.disabled=false;x.textContent='Try again'}}});
const tip=$('tip');function showTip(e){const t=e.target.closest?.('[data-tip]'),s=t?.dataset.tip;tip.hidden=!s;if(!s)return;tip.textContent=s;const w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(6,Math.min(innerWidth-w-6,e.clientX+14))+'px';tip.style.top=(e.clientY+18+h>innerHeight?e.clientY-h-12:e.clientY+18)+'px'}
addEventListener('pointermove',showTip);addEventListener('pointerdown',showTip);addEventListener('scroll',()=>tip.hidden=true,{passive:true});
$('rank').onchange=drawBoard;$('dkind').onchange=drawDeals;$('budget').oninput=drawDeals;for(const i of['rank','dkind','budget'])$(i).addEventListener('change',()=>{if(live)verify()});
$('find').onsubmit=async e=>{e.preventDefault();closeHits();const q=$('q').value.trim();if(!q)return;if(/^0\.0\.\d+$/.test(q)){location.hash=hash(q);return}const l=list.find(c=>c.name.toLowerCase().includes(q.toLowerCase()));if(l){location.hash=hash(l.token);return}
 if(q.length<3){note('Type at least three letters.');return}try{const r=await call('resolve_collection',{query:q.slice(0,64)},{pri:9});if(r.matches?.[0]){note('');location.hash=hash(r.matches[0].token)}else note(`No project on SentX matches “${q}”.`)}catch(er){note(why(er))}};
// Search suggestions: the projects already loaded at once, then the rest of SentX.
let hits=[],pick=-1,st0=0;
function drawHits(){const b=$('hits'),q=$('q');b.hidden=!hits.length;q.setAttribute('aria-expanded',!!hits.length);if(pick>=0)q.setAttribute('aria-activedescendant','hit'+pick);else q.removeAttribute('aria-activedescendant');b.innerHTML=hits.map((c,i)=>`<div role="option" id="hit${i}" data-i="${i}" aria-selected="${i===pick}">${tile(c)}<span>${esc(c.name)}<small>${c.volume?fmt(c.volume)+' HBAR this week':esc(c.token)}</small></span></div>`).join('')}
const closeHits=()=>{clearTimeout(st0);hits=[];pick=-1;drawHits()},go=c=>{closeHits();$('q').value='';$('q').blur();note('');location.hash=hash(c.token)};
function suggest(){const q=$('q').value.trim().toLowerCase(),is=()=>$('q').value.trim().toLowerCase()===q&&document.activeElement===$('q');pick=-1;clearTimeout(st0);hits=(q?list.filter(c=>c.name.toLowerCase().includes(q)):top20()).slice(0,6);drawHits();
 if(mcp&&q.length>2&&hits.length<6&&!/^[\d.]+$/.test(q))st0=setTimeout(()=>call('resolve_collection',{query:q.slice(0,64)},{pri:8}).then(r=>{if(!is())return;const have=new Set(hits.map(c=>c.token));hits=[...hits,...(r.matches||[]).filter(m=>m.token&&!have.has(m.token))].slice(0,6);drawHits()}).catch(()=>{}),350)}
$('q').addEventListener('input',suggest);$('q').addEventListener('focus',suggest);$('q').addEventListener('blur',closeHits);
$('q').addEventListener('keydown',e=>{if(e.key==='Escape'){if(hits.length){e.preventDefault();closeHits()}}else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&hits.length){e.preventDefault();pick=(pick+(e.key==='ArrowDown'?1:pick<0?0:-1)+hits.length)%hits.length;drawHits()}else if(e.key==='Enter'&&pick>=0){e.preventDefault();go(hits[pick])}});
$('hits').addEventListener('pointerdown',e=>e.preventDefault());$('hits').addEventListener('click',e=>{const o=e.target.closest('[data-i]');if(o)go(hits[o.dataset.i])});
$('help').onclick=()=>{$('guide').showModal();move([$('guide')],{opacity:[0,1],y:[40,0]});move($('guide').querySelectorAll('dl>div'),{opacity:[0,1],x:[-20,0]},.03)};$('gx').onclick=()=>$('guide').close();
for(const d of[$('guide'),$('nft')])d.addEventListener('click',e=>{if(e.target===d)d.close()});
$('hold').onclick=()=>{const p=$('tick').classList.toggle('off');$('hold').textContent=p?'Play':'Pause';$('hold').setAttribute('aria-label',p?'Play the recent sales strip':'Pause the recent sales strip')};
$('refresh').onclick=()=>{if($('home').hidden){memo.clear();CH.clear();quotes={};route(true)}else start(true)};
let ready=false,shown='';
function route(force){const m=location.hash.match(/^#([ct])-(\d+)-(\d+)-(\d+)(?:-([a-z0-9]+))?$/);if($('nft').open)$('nft').close();
 if(m){const t=m.slice(2,5).join('.'),was=T;T=m[1]==='t'&&m[5]||null;stopPlay();if(T!==was)TS.pg=0;if(!force&&(shown!==t||T!==was))wipe(col(t));if(force||shown!==t){const keep=shown===t||force==='boot';shown=t;openProject(t,keep)}else{$('home').hidden=true;$('detail').hidden=!!T;$('trait').hidden=!T;draw();if(T){older();scrollTo(0,0)}else if(was)requestAnimationFrame(()=>requestAnimationFrame(()=>$('traits')?.scrollIntoView()))}}
 else{if(shown&&!force)wipe('#f4f13a');gen++;D=null;T=null;stopPlay();shown='';$('detail').hidden=$('trait').hidden=true;$('home').hidden=false;drawHome();drawDeals()}}
addEventListener('hashchange',()=>route());reveal($('home'),1);
if(M&&matchMedia('(hover:hover)').matches){const h=$('glow').parentElement;h.addEventListener('pointermove',e=>{const b=h.getBoundingClientRect();$('glow').style.opacity=1;M.animate($('glow'),{x:e.clientX-b.left,y:e.clientY-b.top},{type:'spring',stiffness:90,damping:20})});h.addEventListener('pointerleave',()=>$('glow').style.opacity=0)}
let rt,lastW=0;const rw=new ResizeObserver(()=>{if(innerWidth!==lastW){lastW=innerWidth;clearTimeout(rt);rt=setTimeout(()=>$('home').hidden?draw():drawMosaic(),150)}});rw.observe(document.body);
async function start(fresh){mcp=mcp||(pub?direct:window.claude?.use?await claude.use('mcp').catch(()=>null):null);ready=true;if(!mcp){note(why({code:'not_granted'})+` Showing figures saved ${when(listAt)}.`);if(D)route(true);else drawDeals();return}
 if(D&&!fresh)openProject(D.token,true);await loadHome(fresh)}
const boot=s=>{if(s?.F){F={...newF(),...s.F}}if(s?.TS)Object.assign(TS,s.TS);for(const k of['rank','budget','dkind'])if(s?.[k])$(k).value=s[k];route('boot');start()};
try{claude.hot?.snapshot(()=>({F,TS,rank:$('rank').value,budget:$('budget').value,dkind:$('dkind').value}))}catch(e){}
if(window.claude?.hot?.ready)claude.hot.ready(boot);else boot(window.claude?.hot?.data);
setInterval(()=>{if(live&&!document.hidden&&!$('home').hidden&&!$('refresh').disabled)call('search_collections',{rangeDays:7,limit:25},{pri:5}).then(r=>{if(r.collections?.length){list=r.collections;listAt=utc(r.asOf);drawHome()}}).catch(()=>{})},3e5);
}
