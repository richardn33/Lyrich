/* The same code as in Songlodge's core.js. Uses CH, EDGE, idx, SH, FL, tr, isCh and esc from the page */
/* ---- Chord pictures: which keys to press, with right-hand fingers, and guitar boxes ---- */
/* the notes of a chord above its root, and the finger for each. Third notes and so on are stacked close, so that a small hand can reach */
const CK=[[/^5$/,[0,7],[1,5]],[/^(maj7|M7|ma7)/,[0,4,7,11],[1,2,3,5],"maj7"],[/^(m7b5|min7b5|ø7?)$/,[0,3,6,10],[1,2,3,5],"m7b5"],[/^(dim7|°7|o7)$/,[0,3,6,9],[1,2,3,5],"dim7"],[/^(dim|°|o)$/,[0,3,6],[1,3,5],"dim"],[/^(aug|\+)$/,[0,4,8],[1,3,5],"aug"],
 [/^(m6|min6)$/,[0,3,7,9],[1,2,4,5],"m6"],[/^(m7|min7|mi7|m9|min9|m11)/,[0,3,7,10],[1,2,3,5],"m7"],[/^(madd9)$/,[0,2,3,7],[1,2,3,5],"m"],[/^(m|min|mi)$/,[0,3,7],[1,3,5],"m"],[/^(maj9|M9)/,[0,4,7,11],[1,2,3,5],"maj7"],[/^7sus4?$/,[0,5,7,10],[1,3,4,5],"7sus4"],[/^sus2$/,[0,2,7],[1,2,5],"sus2"],[/^(sus4?)$/,[0,5,7],[1,4,5],"sus4"],[/^(add9|2|add2)$/,[0,2,4,7],[1,2,3,5],"add9"],[/^6$/,[0,4,7,9],[1,2,4,5],"6"],[/^9$/,[0,2,4,10],[1,2,3,5],"9"],[/^(7|11|13)$/,[0,4,7,10],[1,2,3,5],"7"],[/^(maj|M|)$/,[0,4,7],[1,3,5],""]];
function chordInfo(name){
  const e=name.match(EDGE),t=CH.test(name)?name:e?e[2]:"",m=t.match(CH);if(!m)return null;const q=m[2].replace(/[()]/g,""),k=CK.find(x=>x[0].test(q));if(!k)return null;
  const root=idx(m[1]),I=k[1],/* the plainer spelling: Bb D F, not A# C## E# */ spell=r=>I.map(i=>noteName(r,i)),dbl=N=>N.filter(n=>/##|bb/.test(n)).length,n1=spell(m[1]),n2=spell((m[1][1]==="#"?FL:SH)[root]),names=dbl(n1)>dbl(n2)?n2:n1;return{name:t,root,I,F:k[2],q:k[3]===undefined?"5":k[3],names,bass:m[3]&&!/\d/.test(m[3])?m[3]:""};
}
/* spelt as musicians would: the third of D is F#, not Gb */
function noteName(root,i){
  const L="CDEFGAB",N=[0,2,4,5,7,9,11],step={0:0,2:1,3:2,4:2,5:3,6:4,7:4,8:4,9:5,10:6,11:6}[i],l=(L.indexOf(root[0])+step)%7;let d=((idx(root)+i)%12-N[l]+18)%12-6;return L[l]+(d>0?"#".repeat(d):"b".repeat(-d));
}
function keyboardSVG(c){
  const W=[0,2,4,5,7,9,11],start=c.root<5?0:5,P=c.I.map(i=>c.root+i),w=15,H=58,whites=[];for(let n=start;whites.length<11;n++)if(W.includes(n%12))whites.push(n);
  const on=n=>P.indexOf(n),disc=(x,y,f,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#7a1f1f"/><text x="'+x+'" y="'+(y+r*.36+.3)+'" font-size="'+r*1.62+'" font-weight="800" fill="#fff" text-anchor="middle">'+f+"</text>";
  let a="",b="",d="",t="";
  whites.forEach((n,i)=>{const x=i*w,k=on(n);a+='<rect x="'+x+'" y="0" width="'+w+'" height="'+H+'" rx="2" fill="'+(k<0?"#fff":"#ffcf4a")+'" stroke="#4a2c16" stroke-width="1"/>';if(k>=0){d+=disc(x+w/2,H-10,c.F[k],6.8);t+='<text x="'+(x+w/2)+'" y="'+(H+11)+'" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor">'+c.names[k]+"</text>"}
    if(i<whites.length-1&&whites[i+1]-n===2){const m=n+1,q=on(m),bx=x+w-4.8;b+='<rect x="'+bx+'" y="0" width="9.600" height="36" rx="1.500" fill="'+(q<0?"#1d1713":"#f0a51f")+'" stroke="#1d1713" stroke-width="1"/>';if(q>=0){d+=disc(x+w,27,c.F[q],6.3);t+='<text x="'+(x+w)+'" y="'+(H+11)+'" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor">'+c.names[q]+"</text>"}}});
  return '<svg class="kb" viewBox="-1 -1 '+(11*w+2)+" "+(H+15)+'" role="img" aria-label="'+c.name+" on the piano: "+c.names.map((n,i)=>n+" finger "+c.F[i]).join(", ")+'">'+a+b+d+t+"</svg>";
}
/* guitar: strings from low E to high E. -1 is not played. The usual open shapes first, then shapes that slide up the neck */
const GO={"G7sus4":["330011","340011"],"D7sus4":["xx0213","000213"],"A7sus4":["x02030","002030"],"E7sus4":["020200","020300"],"Gsus4":["330013","230014"],"C":["x32010","032010"],"D":["xx0232","000132"],"E":["022100","023100"],"G":["320003","210003"],"A":["x02220","001230"],"Am":["x02210","002310"],"Dm":["xx0231","000231"],"Em":["022000","023000"],"A7":["x02020","002030"],"B7":["x21202","021304"],"C7":["x32310","032410"],"D7":["xx0212","000213"],"E7":["020100","020100"],"G7":["320001","320001"],"Am7":["x02010","002010"],"Em7":["020000","020000"],"Dm7":["xx0211","000211"],"Cmaj7":["x32000","032000"],"Gmaj7":["320002","320001"],"Dmaj7":["xx0222","000111"],"Amaj7":["x02120","002130"],"Fmaj7":["xx3210","003210"],"Dsus4":["xx0233","000123"],"Asus4":["x02230","001240"],"Esus4":["022200","023400"],"Dsus2":["xx0230","000120"],"Asus2":["x02200","001200"]};
const GM={"":[["E",[0,2,2,1,0,0],[1,3,4,2,1,1]],["A",[-1,0,2,2,2,0],[0,1,2,3,4,1]]],m:[["E",[0,2,2,0,0,0],[1,3,4,1,1,1]],["A",[-1,0,2,2,1,0],[0,1,3,4,2,1]]],7:[["E",[0,2,0,1,0,0],[1,3,1,2,1,1]],["A",[-1,0,2,0,2,0],[0,1,3,1,4,1]]],m7:[["E",[0,2,0,0,0,0],[1,3,1,1,1,1]],["A",[-1,0,2,0,1,0],[0,1,3,1,2,1]]],maj7:[["E",[0,-1,1,1,0,-1],[1,0,3,4,2,0]],["A",[-1,0,2,1,2,0],[0,1,3,2,4,1]]],sus4:[["E",[0,2,2,2,0,0],[1,2,3,4,1,1]],["A",[-1,0,2,2,3,0],[0,1,2,3,4,1]]],sus2:[["A",[-1,0,2,2,0,0],[0,1,3,4,1,1]]],"7sus4":[["A",[-1,0,2,0,3,0],[0,1,3,1,4,1]]],5:[["E",[0,2,2,-1,-1,-1],[1,3,4,0,0,0]],["A",[-1,0,2,2,-1,-1],[0,1,3,4,0,0]]],
 dim7:[["D",[-1,-1,0,1,0,1],[0,0,1,3,2,4]]],dim:[["A",[-1,0,1,2,1,-1],[0,1,2,4,3,0]]],aug:[["D",[-1,-1,0,3,3,2],[0,0,1,3,4,2]]],6:[["A",[-1,0,2,2,2,2],[0,1,3,3,3,3]]],m6:[["A",[-1,0,2,2,1,2],[0,1,3,3,2,4]]],add9:[["A",[-1,0,2,4,2,0],[0,1,2,4,3,1]]],9:[["A",[-1,0,-9,0,0,0],[0,2,1,3,3,3]]],m7b5:[["A",[-1,0,1,0,1,-1],[0,1,3,2,4,0]]]};
function guitarShape(c){
  const o=GO[SH[c.root]+c.q]||GO[FL[c.root]+c.q];if(o)return{f:[...o[0]].map(x=>x==="x"?-1:+x),g:[...o[1]].map(Number)};
  const L=(GM[c.q]||[]).map(([s,f,g])=>{let n=(c.root-{E:4,A:9,D:2}[s]+12)%12;if(n===0)n=12;if(c.q==="9"&&n<2)n+=12;return{n,f:f.map(x=>x===-1?-1:x===-9?n-1:x+n),g}}).sort((a,b)=>a.n-b.n);return L[0]||null;
}
/* ukulele: strings G C E A. The usual shapes for the common chords, C first and up in semitones, as frets and fingers */
const UK={"":["0003 0003","1114 1114","2220 1230","0331 0341","4442 2341","2010 2010","3121 3121","0232 0132","5343 3121","2100 2100","3211 3211","4322 3211"],
 m:["0333 0123","1104 1204","2210 2310","3321 3421","0432 0321","1013 1024","2120 2130","0231 0231","4342 3241","2000 2000","3111 3111","4222 3111"],
 7:["0001 0001","1112 1112","2223 1112","3334 1112","1202 1203","2313 2314","3424 2314","0212 0213","1323 1324","0100 0100","1211 1211","2322 1211"],
 m7:["3333 1111","1102 1203","2213 2314","3324 2314","0202 0102","1313 1314","2424 1314","0211 0211","1322 1423","0000 0000","1111 1111","2222 1111"],
 maj7:["0002 0002","1113 1113","2224 1113","3335 1113","1302 1302","2413 2413","3524 2413","0222 0123","1333 1333","1100 1200","3210 3210","4321 4321"]},UT=[7,0,4,9];
/* any other chord: the easiest shape that has all its notes */
function ukeShape(c){
  const t=UK[c.q];if(t){const[f,g]=t[c.root].split(" ");return{f:[...f].map(Number),g:[...g].map(Number)}}
  const want=[...new Set(c.I.map(i=>(c.root+i)%12))],opt=UT.map(s=>{const o=[];for(let f=0;f<10;f++)if(want.includes((s+f)%12))o.push(f);return o});let best=null,bs=1e9;
  for(const a of opt[0])for(const b of opt[1])for(const d of opt[2])for(const e of opt[3]){
    const f=[a,b,d,e],P=f.filter(x=>x>0),hi=Math.max(0,...P),lo=P.length?Math.min(...P):0;if(hi-lo>4||new Set(f.map((x,i)=>(UT[i]+x)%12)).size<want.length)continue;
    const sc=hi*2+(hi-lo)*2+P.length+f.reduce((n,x,i)=>n+(i?Math.abs(x-f[i-1])*.2:0),0);if(sc<bs){bs=sc;best=f}}
  if(!best)return null;const P=best.map((f,i)=>[f,i]).filter(x=>x[0]>0).sort((x,y)=>x[0]-y[0]||x[1]-y[1]),g=[0,0,0,0],lo=P.length?P[0][0]:0,flat=!best.includes(0)&&P.filter(x=>x[0]===lo).length>1;let n=0;
  P.forEach(([f,i],k)=>{if(flat&&f===lo){g[i]=n=1;return}n=Math.max(n+1,Math.min(f-lo+1,5-P.length+k));g[i]=Math.min(n,4)});return{f:best,g};
}
/* a chord box, for any number of strings: \u00d7 not played, \u25cb open, a dot with the finger to use */
function boxSVG(c,s,cls,what){
  if(!s)return"";const N=s.f.length,P=s.f.filter(x=>x>0),hi=P.length?Math.max(...P):0,base=hi<=4?1:Math.min(...P),R=Math.max(4,hi-base+1),x=i=>16+i*11,X=x(N-1),y=r=>18+r*14,h=y(R);let o="";
  for(let r=0;r<=R;r++)o+='<path d="M16 '+y(r)+"H"+X+'" stroke="currentColor" stroke-width="'+(r===0&&base===1?3.2:1)+'"/>';for(let i=0;i<N;i++)o+='<path d="M'+x(i)+" 18V"+h+'" stroke="currentColor" stroke-width="1"/>';
  if(base>1)o+='<text x="11" y="'+(y(0)+11)+'" font-size="10" font-weight="700" text-anchor="end" fill="currentColor">'+base+"</text>";
  /* one finger flat across several strings */
  [1,3].forEach(fg=>{const q=s.g.map((g,i)=>g===fg?i:-1).filter(i=>i>=0);if(q.length>1&&q.every(i=>s.f[i]===s.f[q[0]]))o+='<rect x="'+(x(q[0])-4.8)+'" y="'+(y(s.f[q[0]]-base)+2.2)+'" width="'+(x(q[q.length-1])-x(q[0])+9.6)+'" height="9.600" rx="4.800" fill="#7a1f1f"/>'});
  s.f.forEach((f,i)=>{if(f<=0)o+='<text x="'+x(i)+'" y="12" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor">'+(f<0?"\u00d7":"\u25cb")+"</text>";else o+='<circle cx="'+x(i)+'" cy="'+(y(f-base)+7)+'" r="5.200" fill="#7a1f1f"/><text x="'+x(i)+'" y="'+(y(f-base)+10.2)+'" font-size="8.800" font-weight="800" text-anchor="middle" fill="#fff">'+(s.g[i]||"")+"</text>"});
  return '<svg class="'+cls+'" viewBox="0 0 '+(X+9)+" "+(h+3)+'" role="img" aria-label="'+c.name+" on the "+what+": "+s.f.map((f,i)=>f<0?"not played":f===0?"open":"fret "+f+" finger "+s.g[i]).join(", ")+'">'+o+"</svg>";
}
const guitarSVG=c=>boxSVG(c,guitarShape(c),"gt","guitar"),ukeSVG=c=>boxSVG(c,ukeShape(c),"uk","ukulele");
/* bass: tab for one note, the root, or the bass note of a chord such as C/E. It is [string, fret, finger, name], strings from low E,
   always in the first four frets, one finger to a fret */
function bassNote(c){const r=c.bass?idx(c.bass):c.root,s=r===2||r===3?2:(r+8)%12<=4?0:1,f=(r-[4,9,2][s]+12)%12;return[s,f,f,c.bass||c.names[0]]}
function bassSVG(c){
  const[n,f,g,name]=bassNote(c),y=s=>12+(3-s)*13,X=36,W=60;let o="";
  ["E","A","D","G"].forEach((t,s)=>{o+='<text x="5" y="'+(y(s)+3.4)+'" font-size="9.500" font-weight="700" text-anchor="middle" fill="currentColor">'+t+'</text><path d="M13 '+y(s)+"H"+W+'" stroke="currentColor" stroke-width="1"/>'});
  o+='<rect x="'+(X-8)+'" y="'+(y(n)-8)+'" width="16" height="16" rx="4.500" fill="#ffcf4a"/><text x="'+X+'" y="'+(y(n)+4.9)+'" font-size="13.500" font-weight="800" text-anchor="middle" fill="#1d1713">'+f+"</text>";
  o+=(g?'<circle cx="'+X+'" cy="67" r="6.300" fill="#7a1f1f"/><text x="'+X+'" y="70.400" font-size="9.600" font-weight="800" text-anchor="middle" fill="#fff">'+g+"</text>":'<text x="'+X+'" y="71" font-size="11" font-weight="700" text-anchor="middle" fill="currentColor">\u25cb</text>')+'<text x="'+X+'" y="84.500" font-size="11" font-weight="700" text-anchor="middle" fill="currentColor">'+name+"</text>";
  return '<svg class="bs" viewBox="0 0 '+(W+1)+' 88" role="img" aria-label="'+c.name+" on the bass guitar: "+name+", "+"EADG"[n]+" string, "+(f?"fret "+f+", finger "+g:"open")+'">'+o+"</svg>";
}
const anyPic=o=>!!o&&!!(o.k||o.g||o.u||o.b),chordPics=(c,o)=>(o.k?keyboardSVG(c):"")+(o.g?guitarSVG(c):"")+(o.u?ukeSVG(c):"")+(o.b?bassSVG(c):"");
/* every chord in a line, in order, each with its name and pictures. o: {k: keyboard, g: guitar, u: ukulele, b: bass, z: size 0 to 2} */
function chordStrip(l,s,flat,o){
  if(!anyPic(o))return"";const L=[];(l.match(/\[([^\]]+)\]/g)||[]).forEach(t=>{const n=t.slice(1,-1);if(!CH.test(n)&&!isCh(n))return;const r=tr(n,s,flat);if(L[L.length-1]!==r)L.push(r)});
  return L.map(n=>{const c=chordInfo(n);return '<span class="cp"><b>'+esc(n)+"</b>"+(c&&c.bass?"<i>"+esc(c.bass)+" in the left hand</i>":"")+(c?'<span class="cpp">'+chordPics(c,o)+"</span>":"")+"</span>"}).join("");
}
/* ---- Changing a chord in the middle of a song. Hold a chord (or tap it, where a tap does nothing else) to change or delete it; hold a word to add one ---- */
/* the name a musician would use: Bb and Eb rather than A# and D#, unless the key has that many sharps */
const niceName=(n,flat)=>flat?n:n.replace(/^(A#|D#|G#(?!m(?!aj)))/,x=>({"A#":"Bb","D#":"Eb","G#":"Ab"}[x]));
const ChordPick=(()=>{
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},KB={k:104,g:150,u:160,b:140},NAMES={k:"Piano",g:"Guitar",u:"Ukulele",b:"Bass guitar"};let D=null,T=null,o=null,inst="",since=0,armed=false;
  function make(){
    const s=el("style");s.textContent=`#cpk{border:0;border-radius:20px;padding:0;width:min(46rem,calc(100vw - 20px));max-height:calc(100dvh - 20px);background:#fff;color:#1d1713;color-scheme:light;font:500 1rem/1.35 system-ui,-apple-system,"Segoe UI",sans-serif}#cpk[open]{display:flex;flex-direction:column}#cpk::backdrop{background:#0008}#cpk *{box-sizing:border-box}#cpk .top{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .8rem;padding:.9rem 1rem .7rem;border-bottom:1px solid #d9cfc2}#cpk h2{font:700 1.25rem/1.2 inherit;font-family:inherit;margin:0;flex:1 1 9rem;color:inherit}#cpk .top select{order:3;flex:1 1 100%}#cpk button,#cpk select,#cpk input{font:600 1rem system-ui,sans-serif;min-height:46px;border-radius:12px;border:1.5px solid var(--cpc,#4a2380);background:#fff;color:var(--cpc,#3b1d5c);padding:0 1rem;box-shadow:none;margin:0;width:auto}#cpk button{cursor:pointer}#cpk .go{background:var(--cpc,#4a2380);color:#fff;border-color:var(--cpc,#4a2380)}#cpk .del{background:#b3261e;color:#fff;border-color:#b3261e}#cpk .one{display:flex;flex-direction:column;align-items:center;gap:1rem;padding:1.1rem 1rem 1.2rem}#cpk .acts{display:flex;flex-wrap:wrap;gap:.6rem;justify-content:center}#cpk .acts button{min-width:7rem;min-height:52px}#cpk .all{overflow-y:auto;padding:.4rem 1rem 1rem;overscroll-behavior:contain}#cpk h3{font:700 .95rem system-ui,sans-serif;margin:.9rem 0 .4rem;color:#6a5b4c}#cpk .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--cw,96px),1fr));gap:.5rem}#cpk .grid button{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:.25rem;padding:.45rem .3rem;min-height:56px;color:#1d1713;border-color:#d3c6b5}#cpk .grid button.cur{border:3px solid #e8a21f;background:#fff4d6}#cpk .grid b{font:700 1.1rem system-ui,sans-serif;color:#a8410f}#cpk svg{display:block;height:auto;max-width:100%}#cpk form{display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1rem;align-items:center}#cpk input{flex:1 1 8rem;min-width:0;font-weight:500}#cpk .no{color:#b3261e;flex-basis:100%;margin:0}#cpk .no:empty{display:none}#cpk :focus-visible{outline:3px solid #1f6feb;outline-offset:2px}
#cpt{position:fixed;left:50%;bottom:calc(5.6rem + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:.8rem;background:#1d1713;color:#fff;border-radius:14px;padding:.5rem .6rem .5rem 1rem;font:600 1rem system-ui,sans-serif;max-width:calc(100vw - 24px);border:1px solid #fff6}#cpt[hidden]{display:none}#cpt button{min-height:42px;border-radius:10px;border:0;background:#fff;color:#1d1713;font:700 1rem system-ui,sans-serif;padding:0 .9rem;box-shadow:none}
.cph{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}`;document.head.append(s);
    D=el("dialog");D.id="cpk";D.setAttribute("aria-labelledby","cpkt");document.body.append(D);
    /* the finger that was holding the chord must not press a button as it lifts */
    D.addEventListener("pointerdown",()=>{armed=true},true);D.addEventListener("keydown",e=>{armed=true;e.stopPropagation()});D.addEventListener("click",e=>{if(!armed){e.stopPropagation();e.preventDefault();return}if(e.target===D)D.close()},true);
  }
  const top=(t,close)=>{const h=el("div","top"),b=el("h2","",t);b.id="cpkt";const x=el("button","",close);x.type="button";x.onclick=()=>D.close();h.append(b,x);return h};
  const pic=n=>{const c=chordInfo(n),w=el("span");w.innerHTML=c?chordPics(c,{[inst]:1}):"";return w};
  function ask(){
    D.replaceChildren(top(o.chord+(o.at?" over \u201c"+o.at+"\u201d":""),"Close"));const b=el("div","one"),p=pic(o.chord);b.append(p);
    const a=el("div","acts"),c=el("button","go","Change"),d=el("button","del","Delete");c.onclick=list;d.onclick=()=>end(null);a.append(c,d);b.append(a);D.append(b);size();c.focus();
  }
  const size=()=>{D.style.setProperty("--kb",KB[inst]+"px");D.style.setProperty("--cw",{k:116,g:92,u:84,b:82}[inst]+"px")};
  function list(){
    const h=top(o.chord?"Change "+o.chord+" to\u2026":"Add a chord"+(o.at?" over \u201c"+o.at+"\u201d":""),"Close"),s=el("select");s.setAttribute("aria-label","Show the chords for");Object.entries(NAMES).forEach(([k,n])=>{const x=el("option","",n);x.value=k;s.append(x)});s.value=inst;s.onchange=()=>{inst=s.value;try{localStorage.setItem("cpk:inst",inst)}catch(e){}list()};h.insertBefore(s,h.lastChild);
    const box=el("div","all"),part=(t,L)=>{if(!L.length)return;const g=el("div","grid");L.forEach(n=>{const b=el("button",n===o.chord?"cur":"");b.type="button";b.append(el("b","",n),pic(n));b.setAttribute("aria-label",n);b.onclick=()=>end(n);g.append(b)});box.append(el("h3","",t),g)};
    const from=q=>[...Array(12)].map((x,i)=>niceName((o.flat?FL:SH)[(o.key+i)%12]+q,o.flat));
    part("In this song",[...new Set(o.song)].slice(0,16));part("Major",from(""));part("Minor",from("m"));part("Sevenths",from("7"));
    const f=el("form"),i=el("input"),b=el("button","go","Use it"),no=el("p","no");i.id="cpki";i.placeholder="Another chord, such as Fmaj7";i.setAttribute("aria-label","Another chord");i.autocomplete="off";i.autocapitalize="off";b.type="submit";no.setAttribute("role","status");
    f.onsubmit=e=>{e.preventDefault();const v=i.value.trim().replace(/^[a-g]/,x=>x.toUpperCase());if(!CH.test(v)){no.textContent="That isn't a chord name I know. Try something like G, Am or Fmaj7.";return}end(v)};f.append(i,b,no);box.append(f);D.replaceChildren(h,box);size();
  }
  function end(n){const q=o;D.close();if(n!==q.chord)q.done(n)}
  return{
    /* chord: the present one, or "" to add. at: its word. song: the chords the song uses. key, flat: for the order and the spelling. inst: k g u b. done(name, or null to delete) */
    open(x){if(!D)make();if(D.open)return;o=x;let s="";try{s=localStorage.getItem("cpk:inst")||""}catch(e){}inst=x.inst||(NAMES[s]?s:"g");armed=false;x.chord?ask():list();D.showModal()},
    get isOpen(){return!!D&&D.open},
    say(t,undo){if(!D)make();if(!T){T=el("div");T.id="cpt";T.setAttribute("role","status")}(document.fullscreenElement||document.body).append(T);T.replaceChildren(el("span","",t));if(undo){const b=el("button","","Undo");b.onclick=e=>{e.stopPropagation();T.hidden=true;undo()};T.append(b)}T.hidden=false;clearTimeout(since);since=setTimeout(()=>{T.hidden=true},6000)},
    /* find(event, tap) says what is under the finger. A hold always opens it; a tap does when find allows it */
    on(box,find,act){
      let t=0,fired=false,s=null;const off=()=>{clearTimeout(t);t=0};if(!D)make();box.classList.add("cph");
      box.addEventListener("pointerdown",e=>{fired=false;off();if(!e.isPrimary||e.button)return;const h=find(e,false);if(!h)return;s=[e.clientX,e.clientY];t=setTimeout(()=>{t=0;fired=true;if(navigator.vibrate)try{navigator.vibrate(15)}catch(e){}act(h)},480)});
      box.addEventListener("pointermove",e=>{if(t&&(!e.isPrimary||Math.hypot(e.clientX-s[0],e.clientY-s[1])>10))off()});["pointerup","pointercancel","pointerleave"].forEach(n=>box.addEventListener(n,off));box.addEventListener("touchstart",e=>{if(e.touches.length>1)off()},{passive:true});box.addEventListener("scroll",off,{passive:true});
      box.addEventListener("contextmenu",e=>{if(t||fired)e.preventDefault()});
      box.addEventListener("click",e=>{if(fired){fired=false;e.stopPropagation();e.preventDefault();return}const h=find(e,true);if(h){e.stopPropagation();e.preventDefault();act(h)}},true);
    }
  };
})();
/* ---- The same change made in the text of a song. A chord is counted from the left of its line ---- */
const lineChords=l=>[...l.matchAll(/\[([^\]]+)\]/g)].filter(m=>CH.test(m[1]));
/* one line with its chords in brackets: change or delete chord k, or add one at word w */
function inlineSet(l,k,name){const m=lineChords(l)[k];return m?l.slice(0,m.index)+(name?"["+name+"]":"")+l.slice(m.index+m[0].length):l}
function inlineAdd(l,w,name,bare){let n=-1;for(const m of l.matchAll(/\S+/g)){if(bare&&!m[0].replace(/\[[^\]]+\]/g,""))continue;if(++n===w)return l.slice(0,m.index)+"["+name+"]"+l.slice(m.index)}return l+"["+name+"]"}
/* chords on a line of their own, above the words. Everything else stays where it was */
const lineToks=(l,from)=>[...l.matchAll(/\S+/g)].filter(m=>m.index>=from&&isCh(m[0]));
function aboveSet(l,from,k,name){
  const m=lineToks(l,from)[k];if(!m)return l;const e=CH.test(m[0])?["","",m[0],""]:m[0].match(EDGE),end=e[1].includes("(")&&!e[2].includes("(")&&e[2].endsWith(")")?")":"",to=name?e[1]+name+end+e[3]:"";let rest=l.slice(m.index+m[0].length),d=to.length-m[0].length;
  if(d<0)rest=rest?" ".repeat(-d)+rest:rest;else if(d>0&&rest){const sp=rest.match(/^ */)[0].length;rest=" ".repeat(Math.max(1,sp-d))+rest.slice(sp)}
  return(l.slice(0,m.index)+to+rest).trimEnd();
}
function aboveAdd(l,col,name){
  let a=l.slice(0,col),b=l.slice(col);if(b&&b[0]!==" "&&a&&!a.endsWith(" ")){const n=b.search(/ |$/);a+=b.slice(0,n);b=b.slice(n)}else if(b&&b[0]!==" ")return a+name+" "+b;
  a=a.length<col?a.padEnd(col):a;if(a&&!a.endsWith(" "))a+=" ";const sp=b.match(/^ */)[0].length;return(a+name+(b.trim()?" ".repeat(Math.max(1,sp-name.length))+b.slice(sp):"")).trimEnd();
}
/* ---- end of chords ---- */
