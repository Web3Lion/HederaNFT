// Made-up SentX data in the real response shapes, for local work only. The dev server adds this; the published page never loads it.
{
let R=1;const rnd=()=>(R=(R*16807)%2147483647)/2147483647;let act=0;window.maxAct=0;window.fails=0;
const d=t=>new Date(t).toISOString().slice(0,19).replace('T',' '),N=Date.now();
const F={'0.0.878200':2435,'0.0.6024491':980};const fl=t=>F[t]||200,sup=600;
const nft=(t,s)=>({serialId:s,name:'Piece #'+s,attributes:[{trait_type:'Fur',value:['Black','White','Gold <b>','Blue'][s%4]},{trait_type:'Hat',value:s%37==0?'Crown':'Cap '+s%6}],rarityRank:(s*7)%601,rarityPct:.1,isListed:s%5==0,listingPrice:fl(t)*(1+(s%50)/20),listingDate:d(N-s*36e5),isInForeverMintPool:false});
const page=(a,g)=>{const o=+(g.cursor||0),l=g.limit||25;return[a.slice(o,o+l),o+l<a.length?String(o+l):null]};
const H={search_collections:()=>({collections:[...Array(22)].map((_,i)=>({token:'0.0.'+(9000+i),name:'Sample Project '+(i+1),volume:Math.round(5e5/(i+1)**1.4),volumeprev:Math.round(4e5/(i+1)**1.3),sales:Math.round(400/(i+1))+2,salesprev:90,floor:200,floor24h:205,floor7d:i%3?190:240,floor1m:180,highestOffer:120,owners:300,supply:sup,listed:120,volumetotal:3e6})),asOf:new Date().toISOString()}),get_market_summary:()=>({volume24h:161410,sales24h:272,volumeChangePct:43}),
get_market_events:g=>{const a=[...Array(450)].map((_,i)=>({eventType:'sold',saleMechanism:i%4?'listing':'collection_offer',serialId:(i*13)%600+1,nftName:'Piece #'+((i*13)%600+1),price:Math.round(fl(g.token)*(1.05+((i*31)%97)/150+(i%41==0?3:0))),sellerAddress:'0.0.'+(1000+i%117),buyerAddress:'0.0.'+(i%29==0?1000+(i+7)%117:2000+i%83),eventDate:d(N-i*7e6),transactionId:'x'+i}));let z=a;if(g.serial)z=a.filter(e=>e.serialId==g.serial);else if(1){for(const k of[5,60]){z[k].serialId=z[k+1].serialId;z[k].buyerAddress=z[k+1].sellerAddress;z[k].sellerAddress=z[k+1].buyerAddress}}const[p,c]=page(z,g);return{events:p,nextCursor:c}},
get_listings:g=>{const a=[...Array(120)].map((_,i)=>{const n=nft(g.token,(i+1)*5);return{nftName:n.name,serialId:n.serialId,salePrice:n.listingPrice,sellerAccount:'0.0.9',listingDate:n.listingDate,isAvailableForPurchase:1}}).sort((a,b)=>a.salePrice-b.salePrice);const[p,c]=page(a,g);return{marketListings:p,nextCursor:c}},
get_nft:g=>{let a=[...Array(sup)].map((_,i)=>nft(g.token,i+1));if(g.sortBy=='rarity')if(g.serial)a=[];a.sort((x,y)=>x.rarityRank-y.rarityRank);const[p,c]=page(a,g);return{nfts:p,total:sup,nextCursor:c}},
get_collection_history:g=>{const D=[...Array(g.days)].map((_,i)=>new Date(N-(g.days-1-i)*864e5).toISOString().slice(0,10));return{available:true,series:{day:D,volume:D.map((_,i)=>(i*7919)%5000),sales:D.map((_,i)=>i%9),launchpadVolume:D.map(()=>0),launchpadSales:D.map(()=>0),floor:D.map((_,i)=>i%11==3?null:fl(g.token)*(1+Math.sin(i/9)/5)),listed:D.map(()=>300)}}},
get_trait_floors:()=>({traits:[{trait_type:'Fur',values:['Black','White','Gold <b>','Blue'].map((v,i)=>({value:v,count:150,countListed:30,floor:900+i*100,traitOffer:null}))},{trait_type:'Hat',values:[{value:'Crown',count:16,countListed:3,floor:4000,traitOffer:700}]}]}),
get_collection_holders:()=>({available:true,snapshotDate:'2026-12-29',topShare:{top10:.32},top:[...Array(10)].map((_,i)=>({account:'0.0.78526'+i,count:268-i*20,share:.08-i*.006,label:i==1?'launch_wallet':undefined}))}),
get_offers:()=>({response:[{offeredPrice:1000,offerDate:d(N-1e8),listedPrice:null,serialId:3}]}),
get_collection_facts:g=>({token:g.token,name:'Outside Project',floor:100,supply:600,owners:50,highestOffer:20}),
resolve_collection:()=>({matches:[{token:'0.0.55',name:'Outside'}]}),
quote_purchase:g=>g.serial%3?{listed:true,quotable:true,price:'150',currency:'HBAR'}:{listed:false}};
window.claude={use:async()=>({callTool:async(s,t,g)=>{act++;maxAct=Math.max(maxAct,act);await new Promise(r=>setTimeout(r,15));act--;if(rnd()<.05){fails++;throw{code:'tool_error',message:'{"error":{"code":"RATE_LIMITED"}}'}}const p=H[t](g);return{payload:JSON.parse(JSON.stringify(p))}}})};
}
