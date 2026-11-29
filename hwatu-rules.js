(function(root){'use strict';
const months=['송학','매조','벚꽃','흑싸리','난초','모란','홍싸리','공산','국화','단풍','오동','비'];
const rows=['grpp','arpp','grpp','arpp','arpp','arpp','arpp','gapp','arpp','arpp','gppd','gard'];
const cards=rows.flatMap((row,m)=>[...row].map((type,k)=>({id:m*4+k,month:m+1,type:type==='d'?'p':type,pi:type==='d'?2:type==='p'?1:0,name:months[m],double:type==='d'})));
const C=id=>cards[id], clone=x=>JSON.parse(JSON.stringify(x)), seq=n=>Array.from({length:n},(_,i)=>i);
function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;}}
function hash(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function score(ids){const a=ids.map(C),g=a.filter(c=>c.type==='g'),animals=a.filter(c=>c.type==='a'),r=a.filter(c=>c.type==='r'),pi=a.reduce((n,c)=>n+c.pi,0),has=(list,m)=>m.every(x=>list.some(c=>c.month===x));const parts={광:g.length===5?15:g.length===4?4:g.length===3?(g.some(c=>c.month===12)?2:3):0,열끗:Math.max(0,animals.length-4),띠:Math.max(0,r.length-4),피:Math.max(0,pi-9),고도리:has(animals,[2,4,8])?5:0,홍단:has(r,[1,2,3])?3:0,청단:has(r,[6,9,10])?3:0,초단:has(r,[4,5,7])?3:0};return {g:g.length,a:animals.length,r:r.length,pi,parts,total:Object.values(parts).reduce((a,b)=>a+b,0)};}
function create(n=2,seed=Date.now(),level=2,special=true,dealer=0){if(![2,3].includes(n))throw Error('players');const r=rng(seed),hand=n===2?10:7,tableN=n===2?8:6;let deck,table;do{deck=shuffle(seq(48),r);table=deck.splice(0,tableN);}while(months.some((_,m)=>table.filter(id=>C(id).month===m+1).length===4));const hands=seq(n).map(()=>deck.splice(0,hand).sort((a,b)=>a-b));return {v:1,n,seed,level,special,threshold:n===2?7:3,hands,table,deck,captures:seq(n).map(()=>[]),go:seq(n).map(()=>0),lastGo:seq(n).map(()=>0),turn:dealer%n,phase:'play',pending:null,ctx:null,steps:0,events:[],result:null};}
function note(s,msg){s.events.unshift(msg);s.events=s.events.slice(0,14);}
function name(p){return p===0?'나':'AI '+p;}
function take(s,ids){for(const id of ids){const i=s.table.indexOf(id);if(i>=0)s.table.splice(i,1);}s.captures[s.turn].push(...ids);}
function steal(s,why){let count=0;for(let p=0;p<s.n;p++){if(p===s.turn)continue;let a=s.captures[p],id=a.find(x=>C(x).pi===1);if(id===undefined)id=a.find(x=>C(x).pi===2);if(id!==undefined){a.splice(a.indexOf(id),1);s.captures[s.turn].push(id);count++;}}note(s,why+' · 피 '+count+'장 이동');}
function startMatch(s,id,stage){const choices=s.table.filter(x=>C(x).month===C(id).month);if(stage==='hand'){s.ctx={hand:id,initial:choices.length,handTaken:[],draw:null};}else{s.ctx.draw=id;}
 if(choices.length===2){s.pending={id,choices,stage};s.phase='choose';return;}
 resolve(s,id,stage,choices);}
function resolve(s,id,stage,chosen){s.pending=null;const ctx=s.ctx;
 if(chosen.length){take(s,[...chosen,id]);if(stage==='hand')ctx.handTaken=[...chosen,id];}else{s.table.push(id);}
 if(stage==='hand'){
  if(!s.deck.length){finish(s);return;}
  const d=s.deck.shift();ctx.draw=d;
  // A one-match hand followed by same month: put the three back (ppeok).
  if(s.special&&ctx.initial===1&&C(d).month===C(id).month){for(const x of ctx.handTaken){s.captures[s.turn].splice(s.captures[s.turn].indexOf(x),1);s.table.push(x);}s.table.push(d);note(s,name(s.turn)+' 뻑!');finish(s);return;}
  startMatch(s,d,'draw');return;
 }
 if(s.special){if(C(id).month===C(ctx.hand).month){if(ctx.initial===0&&chosen.includes(ctx.hand))steal(s,'쪽');else if(ctx.initial===2&&chosen.length)steal(s,'따닥');}if(ctx.initial===3||chosen.length===3)steal(s,'세 패 따기');if(s.table.length===0)steal(s,'싹쓸이');}
 finish(s);
}
function finish(s){s.pending=null;s.ctx=null;s.steps++;const v=score(s.captures[s.turn]).total;if(v>=s.threshold&&v>s.lastGo[s.turn]){s.phase='decision';return;}advance(s);}
function advance(s){if(s.hands.every(a=>a.length===0)){s.phase='end';s.result={winner:null,reason:'나가리',base:0,points:0};note(s,'나가리 · 이번 판 종료');return;}for(let i=1;i<=s.n;i++){const p=(s.turn+i)%s.n;if(s.hands[p].length){s.turn=p;break;}}s.phase='play';}
function play(s,id){if(s.phase!=='play'||!s.hands[s.turn].includes(id))return false;s.hands[s.turn].splice(s.hands[s.turn].indexOf(id),1);note(s,name(s.turn)+' · '+C(id).month+'월 냄');startMatch(s,id,'hand');return true;}
function choose(s,id){if(s.phase!=='choose'||!s.pending.choices.includes(id))return false;const p=s.pending;resolve(s,p.id,p.stage,[id]);return true;}
function settlement(s,p){const a=score(s.captures[p]),go=s.go[p],base=(a.total+go)*Math.pow(2,Math.max(0,go-2));const opponents=[];for(let q=0;q<s.n;q++){if(q===p)continue;const b=score(s.captures[q]),flags=[];if(s.special){if(a.parts.광>0&&b.g===0)flags.push('광박');if(a.parts.피>0&&b.pi>0&&b.pi<=(s.n===2?7:5))flags.push('피박');if(a.a>=7)flags.push('멍박');}opponents.push({player:q,flags,points:base*Math.pow(2,flags.length)});}return {winner:p,reason:'스톱',base:a.total,go,points:opponents.reduce((n,x)=>n+x.points,0),opponents};}
function decide(s,go){if(s.phase!=='decision')return false;if(go&&s.hands[s.turn].length>0){s.go[s.turn]++;s.lastGo[s.turn]=score(s.captures[s.turn]).total;note(s,name(s.turn)+' '+s.go[s.turn]+'고');advance(s);}else{s.result=settlement(s,s.turn);s.phase='end';note(s,name(s.turn)+' 스톱!');}return true;}
const weight=id=>({g:5,a:2.6,r:2,p:C(id).pi===2?2.2:1}[C(id).type]);
function ai(s,r=Math.random){if(s.phase==='end')return false;const p=s.turn,L=s.level;if(s.phase==='decision'){const a=score(s.captures[p]).total;const rival=Math.max(...s.captures.filter((_,i)=>i!==p).map(x=>score(x).total));return decide(s,L>=2&&s.hands[p].length>=3&&s.go[p]<2&&a-rival>=4&&r()<(L===3?.48:.25));}if(s.phase==='choose'){const ids=s.pending.choices;return choose(s,L===0?ids[Math.floor(r()*ids.length)]:[...ids].sort((a,b)=>weight(b)-weight(a))[0]);}const own=s.hands[p];const vals=own.map(id=>{const matches=s.table.filter(x=>C(x).month===C(id).month);const same=own.filter(x=>C(x).month===C(id).month).length;const publiclySeen=s.captures.flat().filter(x=>C(x).month===C(id).month).length;return {id,v:matches.length?(weight(id)+Math.max(...matches.map(weight))+(matches.length===3?4:0))*2:-(L>=2?weight(id)*.8+same*.25-publiclySeen*.2:0)+r()*.4};});return play(s,L===0&&r()<.4?own[Math.floor(r()*own.length)]:vals.sort((a,b)=>b.v-a.v)[0].id);}
function allIds(s){return [...s.hands.flat(),...s.table,...s.deck,...s.captures.flat(),...(s.pending?[s.pending.id]:[])];}
function valid(s){if(!s||s.v!==1||![2,3].includes(s.n)||!['play','choose','decision','end'].includes(s.phase))return false;try{const a=allIds(s);return a.length===48&&new Set(a).size===48&&a.every(x=>Number.isInteger(x)&&x>=0&&x<48)&&s.turn>=0&&s.turn<s.n&&s.hands.length===s.n&&s.captures.length===s.n&&(s.phase!=='choose'||s.pending?.choices?.length===2&&s.pending.choices.every(x=>s.table.includes(x)));}catch(e){return false;}}
function puzzle(pairs,seed){const r=rng(seed),pool=shuffle(seq(12),r).slice(0,pairs);return shuffle(pool.flatMap(m=>shuffle(seq(4),r).slice(0,2).map(i=>m*4+i)),r);}
root.Hwatu={cards,months,C,clone,seq,rng,hash,shuffle,score,create,play,choose,decide,ai,valid,settlement,puzzle,weight};if(typeof module!=='undefined')module.exports=root.Hwatu;
})(typeof globalThis!=='undefined'?globalThis:this);
