/* Clean up a pasted song. Shared by Lyrich and Songlodge (which loads /Lyrich/tidy.js).
   Tidy.scan sorts the lines into lyrics and "came along from the website", then groups them into sections.
   Tidy.open shows the whole song zoomed out, so sections can be tapped and deleted. Nothing goes until Delete is tapped. */
const Tidy=(()=>{
const JUNK=[
[/https?:|www\.|\b[\w-]+\.(com|net|org|co\.uk|fm|tv|io)\b|@\w+\.\w/i,"Web address"],
[/you might also like|^see .{2,40} live(get tickets.*)?$|get tickets|tickets as low|^\d*embed$|\d+ contributors?|^translations?$|read more|show more|click here|tap here|sign (up|in)\b.*(free|newsletter|account|now)|subscribe (to|now|for)|newsletter|cookies? (policy|settings|preferences|notice)|(accept|manage|use) (all )?cookies|advert(isement|isment)\b|^ad(vert)?s?$|sponsored|follow us|share (this|on)\b|^(share|tweet|print|download|save|like|comments?|report|edit|facebook|twitter|x|pinterest|whatsapp|instagram|tiktok|youtube|spotify)$|^\d[\d,.]*[km]? ?(views|comments|likes|shares|votes|plays)\b|add to (favou?rites|playlist)|watch the video|music video$|privacy policy|terms of (use|service)|related (songs|articles|stories|videos)|more (lyrics|songs|chords|news|stories) (from|by|like)|top (songs|lyrics|stories)|^trending|breaking news|latest news|exclusive:|skip to (main )?content/i,"Website text"],
[/^(home|search|menu|log ?(in|out)|sign ?(in|up|out)|register|about( us)?|contact( us)?|help|faqs?|careers|jobs|press|legal|terms|privacy|cookies|settings|(my )?account|(top )?charts|artists|albums|songs|videos|news|playlists?|genres?|shop|store|forums?|community|features?|podcasts?|more|next|prev(ious)?|back to top|all rights|lyrics|chords|tabs|ukulele|guitar|piano|transpose|autoscroll|advertise|language|english( \(\w+\))?|follow|reply|close|open app|get the app|play|listen)$/i,"Website menu"],
[/^(song)?writers?( ?\(s\))?\s*:?$|^(song)?writers?( ?\(s\))?\s*:|^(written|composed|produced|arranged|tabbed|transcribed|submitted|chords|tabs?|lyrics|words|music|words and music|added|corrected|uploaded|posted)( and \w+)? by\b|lyrics? (licensed|provided|powered|\u00a9)|copyright|\u00a9|\u2117|all rights reserved|publishing|universal music|sony\/?atv|warner chappell|submit corrections|thanks to .* for (adding|correct|these)/i,"Credits"],
[/^(album|artist|title|song|genre|released?|release date|year|label|key|tempo|bpm|tuning|difficulty|strumming( pattern)?|time signature|capo|rating|duration|length|version|from the album)\s*[:=]|author'?s own work|for private study|ultimate.?guitar|azlyrics|\bgenius\.|chordify|e-chords|report bad tab|last (update|edit)|autoscroll|font size|simplif(y|ied) (chords|version)|chord (diagrams?|shapes?)/i,"Notes about the song"],
[/<\/?[a-z][^>]*>|&(nbsp|amp|quot|#\d+);|function\s*\(|\bvar \w+ ?=/i,"Web page code"],
[/^\s*[eBGDAE]?\s*\|?[-\dhpbrx\/~|]{8,}\s*$|\b[x\d]{6}\b/,"Guitar tab"],
[/\b\d+ (seconds?|minutes?|hours?|days?|weeks?|months?|years?) ago\b.*$|\b(mon|tues|wednes|thurs|fri|satur|sun)day,? \d{1,2}|\b\d{1,2}(st|nd|rd|th)? (january|february|march|april|may|june|july|august|september|october|november|december),? (19|20)\d\d|\b(january|february|march|april|may|june|july|august|september|october|november|december) \d{1,2},? (19|20)\d\d|\b\d{1,2}[\/.]\d{1,2}[\/.](19|20)?\d\d\b/i,"Date"]];
const NEWS=/\b(announce[sd]?|reveal(s|ed)|reports?|reported|according to|spokes\w+|interview(ed)?|celebrit\w+|singer-songwriter|chart-topping|grammys?|billboard|debut(ed|s)?|album|tour dates?|world tour|fans|streaming|netflix|premier league|prime minister|president|police|officials?|percent|million|billion|photos?|gallery|review(ed|s)?|starring|episode|season \d|coronavirus|celebrates?|slams|confirms?|the singer|the band's|the star)\b/gi;
const CHT=/^\(?[A-G][#b\u266f\u266d]?(?:maj|min|dim|aug|sus|add|m|M|[+\u00b0\u00f8]|[#b]?\d+|\([^)]*\))*(?:\/[A-G][#b]?)?\)?\*?$/,FIL=/^(?:[|.%\-\u2013()]+|x\d+|\d+x|N\.?C\.?)$/;
const chordLine=l=>{const t=l.trim().split(/\s+/);return !!l.trim()&&t.every(x=>CHT.test(x)||FIL.test(x))&&t.some(x=>CHT.test(x))};
const INL=/\[[A-G][^\]\s]{0,9}\]/,INLG=/\[[A-G][^\]\s]{0,9}\]/g;
const HEAD=/^\s*[\[({]?\s*(?:pre|post)?[- ]?(?:verse|chorus|refrain|bridge|intro|outro|hook|coda|ending|interlude|instrumental|solo|middle ?8|middle eight|break|tag)\b[\s\d:.\-xX)\]}]*(?:[a-z .&:]{0,30}[\])}])?\s*$/i,BR=/^\s*\[[^\]]{1,40}\]\s*$/;
const isHead=l=>HEAD.test(l)||(BR.test(l)&&!INL.test(l));
const nrm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/['\u2019`]/g,"").replace(/&/g," and ").replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();
const bare=l=>l.replace(INLG,"").trim();
const caps=t=>{const w=t.split(/\s+/).filter(x=>/[a-z]/i.test(x)&&x.length>3);return w.length?w.filter(x=>/^["'(]?[A-Z]/.test(x)).length/w.length:0};
const median=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[b.length>>1]:0};

const unglue=t=>t.replace(/([a-z.,!?'\u2019")\]])[ \t]*\d{0,4}Embed[ \t]*$/gm,"$1").replace(/^You might also like(?=[A-Z\["'\u201c])/gm,"");
/* o: title, artist, kept(line) for lines already said to be fine */
function scan(text,o){
  o=o||{};const raw=text.split("\n"),T=nrm(o.title||""),A=nrm((o.artist||"").replace(/^from\s+/i,""));
  const X=[];raw.forEach((s,k)=>{if(s.trim())X.push({k,s,t:bare(s)})});
  const seen={};X.forEach(x=>{x.n=nrm(x.t);seen[x.n]=(seen[x.n]||0)+1});
  const len=median(X.filter(x=>x.t.length>12&&x.t.length<90).map(x=>x.t.length))||35;
  const capSong=median(X.filter(x=>x.t.split(/\s+/).length>3).map(x=>caps(x.t)))>.6;
  const shorts=X.filter(x=>x.t.split(/\s+/).length<3).length>X.length*.6;
  X.forEach((x,i)=>{
    const t=x.t,w=t?t.split(/\s+/).length:0;let e=1,why="";
    const prevChord=i>0&&chordLine(X[i-1].s);
    if(chordLine(x.s)){const n=t.split(/\s+/);e=n.length>=5&&n.every((c,k)=>/^[A-Z]$/.test(c)&&(!k||c>n[k-1]))?-3:3;if(e<0)why="Website menu"}
    else if(/^\s*[\^~\\]/.test(x.s))e=2;
    else if(isHead(x.s))e=2.5;
    else{
      for(const[re,y]of JUNK)if(re.test(t)){e=prevChord&&/[a-z]{2}/i.test(t)?-1:-4;why=y;break}
      if(!why){
        const news=(t.match(NEWS)||[]).length,again=seen[x.n]>1,held=INL.test(x.s)||prevChord,letters=t.split(/[\s|,]+/);
        const long=t.length>Math.max(80,len*2.3),sentence=/[a-z]{2}\. +[A-Z]/.test(t)||(/[a-z]\.$/.test(t)&&w>=14);
        if(held)e=3;
        else if(letters.length>=5&&letters.every(c=>/^[A-Z0-9#]$/i.test(c))){e=-4;why="Website menu"}
        else if(T&&i<6&&(x.n===T||x.n===T+" lyrics"||x.n===T+" chords"||(A&&(x.n===A||x.n===T+" "+A||x.n===A+" "+T||x.n===T+" by "+A)))&&!X.slice(i+1).some(z=>z.n===x.n)){e=i?-2:-1.7;why="Title or artist"}
        else if(/\b(lyrics|chords)$|^lyrics\b/i.test(t)&&w<10){e=-3.5;why="Heading from the website"}
        else if(news>=2||(news&&(long||w>=11))){e=-4;why="Reads like news"}
        else if(long&&(sentence||w>=22||t.length>Math.max(115,len*3))){e=-3.6;why="Much longer than the other lines"}
        else if((t.match(/\d/g)||[]).length>=5&&!/\d[ -]\d/.test(t)){e=-3.3;why="Mostly numbers"}
        else if(!/[a-z]{2}/i.test(t)&&t.length>1){e=/^[\d\s.x():,]+$/i.test(t)?-1.5:-.5;why="No words in it"}
        else if(again)e=1.3;
        else if(w>=2&&w<9&&caps(t)>=.85&&!capSong&&!/[,!?]$/.test(t)&&t.replace(/^\W+/,"").split(/\s+/).filter(z=>z.length>3).length>1){e=-.9;why="Looks like a menu or a headline"}
        else if(w<3&&!shorts&&!/[,!?.)]$/.test(t)){e=-.6;why="Short, unlike the other lines"}
      }
    }
    if(o.kept&&o.kept(t)){e=4;why=""}
    x.e=e;x.why=why;
  });
  /* the likeliest split into lyrics and the rest: changing over has a cost, so one odd line doesn't break up a verse */
  const C=1.6;let a=0,b=0;const from=[];
  X.forEach(x=>{const la=a,lb=b,p=x.e;const ga=la>=lb-C,gb=lb>=la-C;from.push([ga?0:1,gb?1:0]);a=(ga?la:lb-C)+p;b=(gb?lb:la-C)-p});
  let st=a>=b?0:1;for(let i=X.length-1;i>=0;i--){X[i].j=!!st;st=from[i][st]}
  if(!X.some(x=>!x.j)&&!X.some(x=>x.e>=1))X.forEach(x=>{x.j=x.e<=-3});
  /* a heading or a chord line belongs with the words under it */
  for(let i=X.length-2;i>=0;i--)if(isHead(X[i].s)&&!X[i+1].j)X[i].j=false;
  /* sections: a run that isn't lyrics is one section however long it is; lyrics break at gaps and headings */
  for(let i=X.length-2;i>=0;i--)if(chordLine(X[i].s)&&X[i+1].k===X[i].k+1&&X[i+1].j!==X[i].j&&!chordLine(X[i+1].s)&&!isHead(X[i+1].s))X[i].j=X[i+1].j;
  const gap=X.map((x,i)=>i>0&&x.k-X[i-1].k>1),spaced=X.length>5&&gap.filter(Boolean).length>X.length*.6;
  const S=[];X.forEach((x,i)=>{
    const p=S[S.length-1],prev=X[i-1];
    const cut=!p||p.j!==x.j||(!x.j&&((isHead(x.s)&&!isHead(prev.s))||(gap[i]&&!spaced&&!isHead(prev.s))||(p.n>=(spaced?8:16)&&!chordLine(prev.s))));
    if(cut)S.push({a:x.k,b:x.k,j:x.j,n:1,why:x.j&&x.why?[x.why]:[]});
    else{p.b=x.k;p.n++;if(x.j&&x.why&&!p.why.includes(x.why))p.why.push(x.why)}
  });
  return{S,X};
}
const marked=(text,o)=>scan(text,o).S.filter(s=>s.j).length;
/* The name of the song, from what a website puts round it */
function guessTitle(text){
  const X=scan(text).X,top=[];for(const x of X){if(!x.j)break;top.push(x.t)}
  const clean=t=>t.replace(/\s+(chords?|tabs?|lyrics)\b.*$/i,"").replace(/^[\u201c"'](.+)[\u201d"']$/,"$1").trim();
  for(const t of top){const m=t.match(/^(.{2,60}?)\s+lyrics$/i);if(m&&!/^(song|full|the)$/i.test(m[1]))return clean(m[1])}
  const plain=X.slice(0,top.length).filter(x=>/^(Looks|Short|Title)/.test(x.why)).map(x=>x.t);
  return plain.length?clean(plain[plain.length-1].replace(/\s+by\s+.*$/i,"")):"";
}

const CSS=`
#tidy{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);font-family:var(--sans);--tz:.68rem}
#tidy[hidden]{display:none!important}
#tidy .th{padding:calc(.7rem + env(safe-area-inset-top,0px)) 1rem .5rem;border-bottom:1px solid var(--line)}
#tidy h2{margin:0;font-size:1.15rem;line-height:1.25}
#tidy .tp{margin:.25rem 0 0;font-size:.88rem;line-height:1.4;color:var(--dim)}
#tidy .tt{display:flex;gap:.5rem;align-items:center;margin-top:.5rem;font-size:.88rem}
#tidy .tt input{flex:1;min-width:0;font:inherit;font-size:16px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:.45rem .6rem}
#tidy .tb{flex:1;overflow:auto;padding:.7rem 1rem 1rem}
#tidy .tc{columns:17rem;column-gap:.7rem;max-width:70rem;margin:0 auto}
#tidy .ts{break-inside:avoid;margin:0 0 .5rem;border:1.5px solid var(--line);border-radius:10px;overflow:hidden;background:var(--bg)}
#tidy .ts.sel{border-color:#b3261e;background:#b3261e1c}
#tidy .tg{all:unset;box-sizing:border-box;display:block;width:100%;padding:.45rem .6rem;cursor:pointer;-webkit-tap-highlight-color:transparent}
#tidy .tg:focus-visible{outline:3px solid #e8590c;outline-offset:-3px;border-radius:9px}
#tidy .tl{display:block;font-size:var(--tz);line-height:1.32;white-space:pre;overflow:hidden;text-overflow:ellipsis}
#tidy .tl.ch{font-family:var(--mono);opacity:.65}
#tidy .sel .tl{text-decoration:line-through;text-decoration-color:#b3261e}
#tidy .tw{display:flex;align-items:center;gap:.5rem;padding:0 .6rem .45rem;font-size:.78rem;font-weight:600;color:var(--dim)}
#tidy .sel .tw{color:#b3261e}
#tidy .tw span{flex:1;min-width:0}
#tidy button.sm{background:none;color:inherit;border:1px solid currentColor;border-radius:99px;font:600 .78rem var(--sans);padding:.25rem .7rem;min-height:32px;flex:none}
#tidy .tv{display:flex;margin-top:.55rem;border:1px solid var(--btn);border-radius:10px;overflow:hidden;max-width:20rem}
#tidy .tv button{flex:1;border:0;border-radius:0;background:none;color:var(--ink);font:600 .88rem var(--sans);padding:.35rem;min-height:36px;box-shadow:none}
#tidy .tv button.on{background:var(--btn);color:var(--btnink,#fff)}
#tidy .tn{max-width:44rem;margin:0 auto}
#tidy .to{display:flex;align-items:stretch;border:1px solid var(--line);border-radius:12px}
#tidy .tx{flex:1;min-width:0;padding:.35rem .2rem .35rem .7rem;align-self:center}
#tidy .tc2{font:600 .72rem/1.3 var(--mono);color:var(--chord,#d4571c);white-space:pre-wrap;opacity:.95}
#tidy .tr{font-size:1.05rem;line-height:1.85;overflow-wrap:anywhere}
#tidy .to.hd .tr{font-size:.85rem;font-weight:700;color:var(--dim)}
#tidy .to.ch .tr{font-family:var(--mono);font-size:.85rem;color:var(--chord,#d4571c)}
#tidy .to>button{flex:none;width:46px;padding:0;background:none;border:0;color:#b3261e;font-size:1.6rem;line-height:1}
#tidy .to>button.pen{color:var(--ink);opacity:.75;width:40px;display:flex;align-items:center;justify-content:center}
#tidy .to>button.ok{width:auto;height:auto;align-self:center;margin:0 .5rem;padding:.3rem .8rem;min-height:40px;font-size:.9rem;background:var(--btn);color:var(--btnink,#fff)}
#tidy .to.ing{border-color:#e8590c;box-shadow:0 0 0 2px #e8590c}
#tidy .te{display:block;width:100%;box-sizing:border-box;min-height:0;font:inherit;font-size:max(16px,1.05rem);line-height:1.5;color:var(--ink);background:transparent;border:0;outline:0;padding:.2rem 0;margin:0;resize:none;overflow:hidden}
#tidy .wo{padding:.22rem .14em;cursor:pointer;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#tidy .wo.on{background:#e8590c40;box-shadow:inset 0 -3px 0 #e8590c}
#tidy .tj{display:flex;justify-content:center;align-items:center;min-height:.5rem;color:var(--dim)}
#tidy .tj button.sm{min-height:28px;padding:.1rem .9rem;margin:.12rem 0}
#tidy .tj.gap{margin:.35rem 0}
#tidy .pk{border-top:2px solid var(--btn)}#tidy .pk .tp{flex:1 1 100%;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#tidy .pk .cut{background:#b3261e;border-color:#b3261e;color:#fff}
#tidy .tf[hidden],#tidy .tf button[hidden]{display:none}
#tidy .tf{display:flex;gap:.5rem;flex-wrap:wrap;padding:.6rem 1rem calc(.6rem + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line)}
#tidy .tf button{min-height:46px;font-weight:600}
#tidy .tf .del{flex:1 1 100%;background:#b3261e;border-color:#b3261e;color:#fff}
#tidy .tf .del:disabled{background:none;color:var(--dim);border-color:var(--line)}
#tidy .tf .done{flex:1}
#tidy .none{text-align:center;color:var(--dim);padding:2rem 0}
@media (prefers-color-scheme:dark){:root:not([data-theme]) #tidy.dk .sel .tw,:root:not([data-theme]) #tidy.dk .to>button{color:#ff9d94}}
[data-theme=dark] #tidy .sel .tw,[data-theme=dark] #tidy .to>button,[data-theme=black] #tidy .sel .tw,[data-theme=black] #tidy .to>button{color:#ff9d94}`;
let box=null,cur=null;
const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const many=(n,w)=>n+" "+w+(n===1?"":"s");
/* o: lines (start on Lines when nothing is marked), text, name (heading), title (a text box when given, even if empty), artist, kept, done (label), extra (small note), onDone({text,title,left}) , onCancel */
function open(o){
  if(!box){const s=E("style");s.textContent=CSS;document.head.append(s);box=E("div");box.id="tidy";box.className="dk";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Clean up the words");document.body.append(box)}
  /* scraps that lyrics sites glue onto a real line */
  o.text=unglue(o.text);const L=o.text.split("\n");
  const S=scan(o.text,o).S.map(s=>({L:L.slice(s.a,s.b+1),j:s.j,sel:s.j,why:s.why,gap:s.a>0&&!L[s.a-1].trim()}));
  cur={o,S,w:null,lines:!!o.lines&&!S.some(s=>s.sel),undo:[],z:.68,title:o.title};box.hidden=false;document.body.style.overflow="hidden";
  box.innerHTML="";const h=E("div","th");h.append(E("h2","",o.name||"Clean up the words"),cur.p=E("p","tp"));cur.p.setAttribute("role","status");
  if(o.askTitle){const l=E("label","tt","Title"),i=E("input");i.value=o.title||"";i.placeholder="Song title";i.oninput=()=>{cur.title=i.value};l.append(i);h.append(l)}
  const V=E("div","tv");V.setAttribute("role","group");V.setAttribute("aria-label","View");cur.v=["Sections","Lines"].map((t,k)=>{const x=E("button","",t);x.type="button";x.onclick=()=>{cur.lines=!!k;cur.w=null;draw();cur.b.scrollTop=0};V.append(x);return x});h.append(V);
  cur.b=E("div","tb");wire(cur.b);cur.pick=E("div","tf pk");cur.pick.hidden=true;cur.c=E("div","tc");cur.b.append(cur.c);cur.f=E("div","tf");
  const F=cur.f,B=(t,c,f)=>{const x=E("button",c,t);x.type="button";x.onclick=()=>{if(Date.now()-tapT>350)f()};F.append(x);return x};
  cur.del=B("","del",()=>{flush();const n=cur.S.filter(s=>s.sel);if(!n.length)return;snap();cur.S=drop(s=>s.sel);draw()});
  B("Cancel","",()=>finish(null));
  cur.un=B("Undo","",()=>{flush();const u=cur.undo.pop();if(u){cur.S=u;cur.w=null;draw()}});
  const z=B("A+","",()=>{cur.z=cur.z>.9?.52:cur.z+.16;box.style.setProperty("--tz",cur.z+"rem")});z.setAttribute("aria-label","Change text size");cur.zb=z;
  cur.done=B("","done go",()=>finish(result()));
  box.append(h,cur.b,F,cur.pick);box.style.setProperty("--tz",cur.z+"rem");
  try{history.pushState({tidy:1},"")}catch(e){}
  draw();cur.b.scrollTop=0;
}
const snap=()=>{cur.undo.push(cur.S.map(s=>({...s,L:[...s.L]})))};
/* what comes after a deleted part starts after a gap */
const drop=f=>{const out=[];let g=false;cur.S.forEach(s=>{if(f(s)){g=true;return}out.push(g?{...s,gap:true}:s);g=false});return out};
/* --- Lines: every line on its own, to join, split, or cut down ---
   An item is a lyric line with the chord line above it, if it has one, so chords move with their words */
const chs=c=>[...(c||"").matchAll(/\S+/g)].map(m=>({p:m.index,t:m[0]}));
const lay=a=>{let o="";a.sort((x,y)=>x.p-y.p).forEach(x=>{o=o.padEnd(Math.max(x.p,o?o.length+1:0))+x.t});return o};
const fix=(it,c,l)=>{const d=l.length-l.trimStart().length,m=l.trim()?Math.min(d,c.length?Math.min(...c.map(x=>x.p)):d):0;return{...it,c:lay(c.map(x=>({p:x.p-m,t:x.t}))),l:l.slice(m).trimEnd()}};
function items(){
  const I=[];cur.S.forEach(s=>{let g=false;for(let k=0;k<s.L.length;k++){
    const l=s.L[k];if(!l.trim()){g=true;continue}
    const n=s.L[k+1];if(chordLine(l)&&n!==undefined&&n.trim()&&!chordLine(n)&&!isHead(n)){I.push({s,g,c:l,l:n});k++}else I.push({s,g,c:"",l,only:chordLine(l),head:isHead(l)&&!chordLine(l)});g=false}});
  return I;
}
/* puts the changed items back into their sections */
function put(I){
  const by=new Map();I.forEach(it=>{if(!it.l.trim()&&!it.c.trim())return;const a=by.get(it.s)||[];if(it.g&&a.length)a.push("");if(it.c.trim())a.push(it.c);if(it.l.trim())a.push(it.l);by.set(it.s,a)});
  cur.S.forEach(s=>{s.L=by.get(s)||[]});cur.S=drop(s=>!live(s));
}
const words=l=>[...l.matchAll(/\S+/g)].map(m=>({a:m.index,b:m.index+m[0].length,t:m[0]}));
const part=(it,a,b)=>fix(it,chs(it.c).filter(x=>x.p>=a&&x.p<b).map(x=>({p:x.p-a,t:x.t})),it.l.slice(a,b));
const glue=(x,y)=>{const o=x.l.trimEnd().length+1;return{...x,c:lay([...chs(x.c),...chs(y.c).map(q=>({p:q.p+o,t:q.t}))]),l:x.l.trimEnd()+" "+y.l.trimStart()}};
const cutOut=(it,a,b)=>{while(it.l[b]===" ")b++;return{...it,c:lay(chs(it.c).map(x=>({p:x.p<a?x.p:x.p<b?a:x.p-(b-a),t:x.t}))),l:(it.l.slice(0,a)+it.l.slice(b)).trimEnd()}};
/* Typing in a line. Every keystroke moves the chords after it along, so they stay over their words.
   flush puts the typed line back into the song; a line left empty goes back to how it was (the cross is for deleting) */
function shift(C,was,now){
  let a=0;while(a<was.length&&a<now.length&&was[a]===now[a])a++;let z=0;while(z<was.length-a&&z<now.length-a&&was[was.length-1-z]===now[now.length-1-z])z++;
  const oe=was.length-z,ne=now.length-z;return C.map(x=>({...x,p:x.p>=oe&&!(x.p===a&&oe===a&&a===0)?x.p+ne-oe:x.p<=a?x.p:Math.min(x.p,ne)}));
}
function flush(){
  const d=cur.ed;if(!d)return;cur.ed=null;const it=d.I[d.i],l=it.l;
  if(!l.trim()||l.trimEnd()===d.was.l.trimEnd()){d.I[d.i]=d.was;cur.undo.pop();return}
  d.I[d.i]=it.only?{...it,l:l.trimEnd()}:fix(it,d.C,l);put(d.I);
}
function typeIn(i,k){
  flush();cur.w=null;draw();snap();const I=items(),it=I[i],r=box.querySelector('.to[data-i="'+i+'"]');cur.ed={I,i,was:{...it},C:chs(it.c)};
  const t=E("textarea","te"),c=r.querySelector(".tc2"),ok=E("button","sm ok","Done");t.rows=1;t.value=it.l;t.setAttribute("aria-label","Edit this line");t.autocapitalize="off";t.spellcheck=false;
  const fit=()=>{t.style.height="auto";t.style.height=t.scrollHeight+2+"px"};
  t.oninput=()=>{const d=cur&&cur.ed;if(!d)return;const nl=/\n$/.test(t.value),v=t.value.replace(/\s*\n\s*/g,nl?"":" ");if(v!==t.value)t.value=v;d.C=shift(d.C,I[i].l,v);I[i]={...I[i],l:v};if(c)c.textContent=lay(d.C.map(x=>({...x})));fit();if(nl)draw()};
  ok.type="button";ok.onclick=()=>draw();r.querySelector(".tr").replaceWith(t);r.querySelectorAll(":scope>button").forEach(x=>x.remove());r.append(ok);r.classList.add("ing");fit();
  const at0=k===undefined?t.value.length:words(it.l)[k].b;t.focus({preventScroll:true});t.setSelectionRange(at0,at0);setTimeout(()=>{if(t.isConnected)t.scrollIntoView({block:"center"})},250);
}
/* f gets the items, and the ends of what is underlined */
function edit(f){flush();snap();const I=items(),r=cur.w&&ends();const N=f(I,r);put(N||I);cur.w=null;draw()}
const ends=()=>{const{a,b}=cur.w;return a.i<b.i||(a.i===b.i&&a.k<=b.k)?[a,b]:[b,a]};
const joinUp=i=>edit(I=>{I.splice(i-1,2,glue(I[i-1],I[i]))});
const splitAt=(i,k)=>edit(I=>{const it=I[i],p=words(it.l)[k].a;I.splice(i,1,part(it,0,p),{...part(it,p,1e9),g:false})});
const oneLine=()=>edit((I,[a,b])=>{
  const A=words(I[a.i].l),Z=words(I[b.i].l),pa=a.k?A[a.k].a:0,pb=b.k<Z.length-1?Z[b.k+1].a:1e9,out=[];
  let mid=part(I[a.i],pa,a.i===b.i?pb:1e9);for(let i=a.i+1;i<=b.i;i++)mid=glue(mid,part(I[i],0,i===b.i?pb:1e9));
  if(pa){out.push(part(I[a.i],0,pa));mid.g=false}out.push(mid);if(pb<1e9)out.push({...part(I[b.i],pb,1e9),g:false});
  I.splice(a.i,b.i-a.i+1,...out)});
const cutWords=()=>edit((I,[a,b])=>{for(let i=b.i;i>=a.i;i--){const W=words(I[i].l),x=i===a.i?a.k:0,y=i===b.i?b.k:W.length-1;
  if(!x&&y===W.length-1)I.splice(i,1);else I[i]=I[i].only?{...I[i],l:(I[i].l.slice(0,W[x].a)+" ".repeat(W[y].b-W[x].a)+I[i].l.slice(W[y].b)).trimEnd()}:cutOut(I[i],W[x].a,W[y].b)}});
function drawLines(){
  const I=items();let last=null;
  I.forEach((it,i)=>{
    const p=I[i-1],can=p&&!it.head&&!p.head&&!it.only&&!p.only;
    if(can){const j=E("div","tj"+(it.g||p.s!==it.s?" gap":"")),b=E("button","sm","Join");b.type="button";b.setAttribute("aria-label","Join these two lines");b.onclick=()=>joinUp(i);j.append(b);cur.c.append(j)}else if(p)cur.c.append(E("div","tj"));
    const r=E("div","to"+(it.head?" hd":"")+(it.only?" ch":"")),box=E("div","tx"),x=E("button","","\u00d7");r.dataset.i=i;
    if(it.c)box.append(E("div","tc2",it.c));const l=E("div","tr");words(it.l).forEach((w,k)=>{const e=E("span","wo",w.t);e.dataset.i=i;e.dataset.k=k;l.append(e," ")});box.append(l);
    x.type="button";x.setAttribute("aria-label","Delete line: "+it.l.trim());x.onclick=()=>edit(J=>{J.splice(i,1)});const pe=E("button","pen");pe.type="button";pe.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19zM14 6.500l3.500 3.500"/></svg>';pe.setAttribute("aria-label","Edit line: "+it.l.trim());pe.onclick=()=>typeIn(i);r.append(box,pe,x);cur.c.append(r)});
  paint();
}
function paint(){
  const I=items(),R=cur.w&&ends(),n=o=>o.i*1000+o.k;box.querySelectorAll(".wo").forEach(w=>{const v=+w.dataset.i*1000+ +w.dataset.k;w.classList.toggle("on",!!R&&v>=n(R[0])&&v<=n(R[1]))});
  const P=cur.pick;P.textContent="";P.hidden=!R;cur.f.hidden=!!R;if(!R)return;
  const[a,b]=R,Z=words(I[b.i].l).length-1,one=a.i===b.i&&a.k===b.k,whole=a.i===b.i&&!a.k&&b.k===Z,odd=I.slice(a.i,b.i+1).some(x=>x.head||x.only),t=[...box.querySelectorAll(".wo.on")].map(x=>x.textContent).join(" ");
  P.append(E("p","tp",one&&!whole?"\u201c"+t+"\u201d: tap another word to underline up to there, or:":t));
  const add=(s,f,c)=>{const e=E("button",c||"",s);e.type="button";e.onclick=()=>{if(Date.now()-tapT>350)f()};P.append(e)};
  if(!one&&!whole&&!odd)add("Make this one line",oneLine,"go");
  if(a.k&&!odd)add("New line from here",()=>splitAt(a.i,a.k));
  if(one&&!a.k&&a.i&&!odd&&!I[a.i-1].head&&!I[a.i-1].only)add("Join to the line above",()=>joinUp(a.i));
  if(a.i===b.i)add("Type in this line",()=>typeIn(a.i,b.k));
  add(whole?"Delete this line":one?"Delete this word":"Delete these words",cutWords,"cut");
  add("Clear",()=>{cur.w=null;paint()});
  setTimeout(()=>{const w=cur&&cur.w&&box.querySelector('.wo[data-i="'+cur.w.b.i+'"][data-k="'+cur.w.b.k+'"]');if(w){const o=w.getBoundingClientRect().bottom+12-P.getBoundingClientRect().top;if(o>0)cur.b.scrollTop+=o}},20);
}
/* tap the first word and then the last, or hold a word and slide */
let drag=null,tapT=0;
const at=(x,y)=>{const e=document.elementFromPoint(x,y),w=e&&e.closest&&e.closest("#tidy .wo");return w?{i:+w.dataset.i,k:+w.dataset.k}:null},eq=(p,q)=>p&&q&&p.i===q.i&&p.k===q.k;
function wire(el){
  el.addEventListener("pointerdown",e=>{const p=e.target.closest(".wo")&&at(e.clientX,e.clientY);drag=p&&!e.button?{p,moved:false}:null;
    if(drag&&e.pointerType!=="mouse"){const d=drag;setTimeout(()=>{if(drag===d&&!d.moved){d.hold=true;cur.w={a:p,b:p};paint();if(navigator.vibrate)try{navigator.vibrate(12)}catch(x){}}},260)}});
  el.addEventListener("touchmove",e=>{if(drag&&(drag.hold||drag.moved)&&e.cancelable)e.preventDefault()},{passive:false});
  el.addEventListener("contextmenu",e=>{if(e.target.closest(".wo"))e.preventDefault()});
}
addEventListener("pointermove",e=>{if(!drag||!cur)return;const q=at(e.clientX,e.clientY);if(!q||(!drag.moved&&eq(q,drag.p)))return;drag.moved=true;if(!cur.w||!eq(cur.w.b,q)||!eq(cur.w.a,drag.p)){cur.w={a:drag.p,b:q};paint()}});
addEventListener("pointerup",()=>{if(!drag||!cur)return;const{p,moved,hold}=drag;drag=null;tapT=Date.now();if(moved||hold)return;
  if(cur.w&&eq(cur.w.a,cur.w.b))cur.w=eq(cur.w.a,p)?null:{a:cur.w.a,b:p};else cur.w={a:p,b:p};paint()});
addEventListener("pointercancel",()=>{if(drag&&cur&&(drag.moved||drag.hold)){cur.w=null;paint()}drag=null});
const live=s=>s.L.filter(l=>l.trim()).length;
function result(){
  flush();const left=[];cur.S.forEach(s=>{if(s.j)s.L.forEach(l=>{if(l.trim())left.push(bare(l))})});
  return{text:(flush(),cur.S).reduce((a,s)=>{const t=s.L.join("\n").replace(/^\n+|\s+$/g,"");return!t.trim()?a:a?a+(s.gap?"\n\n":"\n")+t:t},""),title:(cur.title||"").trim(),left,changed:cur.undo.length>0};
}
function draw(){
  flush();
  const top=cur.b.scrollTop,sel=cur.S.filter(s=>s.sel),n=sel.reduce((a,s)=>a+live(s),0);cur.c.textContent="";
  cur.c.className=cur.lines?"tn":"tc";cur.v.forEach((x,k)=>{const on=!!k===!!cur.lines;x.className=on?"on":"";x.setAttribute("aria-pressed",on)});cur.pick.hidden=true;cur.f.hidden=false;
  if(cur.lines)drawLines();else cur.S.forEach(s=>{
    const d=E("div","ts"+(s.sel?" sel":""));
    const g=E("button","tg");g.type="button";g.setAttribute("aria-pressed",s.sel);g.setAttribute("aria-label",(s.sel?"Marked to delete: ":"Section: ")+many(live(s),"line")+", starting "+(s.L.find(l=>l.trim())||"").trim());
    s.L.forEach(l=>{if(l.trim())g.append(E("span","tl"+(chordLine(l)?" ch":""),l))});
    g.onclick=()=>{s.sel=!s.sel;draw()};d.append(g);
    const w=E("div","tw");w.append(E("span","",s.sel?(s.why.length&&s.j?s.why.slice(0,2).join(", "):"Marked to delete"):""));
    const e=E("button","sm","Edit lines");e.type="button";e.onclick=()=>{s.sel=false;cur.lines=true;draw();const i=items().findIndex(x=>x.s===s),q=box.querySelector('.to[data-i="'+i+'"]');if(q)cur.b.scrollTop+=q.getBoundingClientRect().top-cur.b.getBoundingClientRect().top-8};w.append(e);d.append(w);cur.c.append(d)});
  if(!cur.S.length)cur.c.append(E("p","none","Everything has been deleted. Tap Undo to bring it back."));
  cur.p.textContent=cur.lines?"Tap the pencil to type in a line. To underline some words, tap the first one and then the last one, or hold a word and slide. Then join, split or delete them.":sel.length?"The red parts will be deleted. Tap a section to add it or take it out.":(cur.undo.length?"That's gone. ":"")+"Tap any section that isn't part of the song, then Delete.";
  cur.del.disabled=!sel.length;cur.del.textContent=sel.length?"Delete "+(sel.length===1?"this section":"these "+sel.length+" sections")+" ("+many(n,"line")+")":"Nothing marked to delete";
  cur.del.hidden=!!cur.lines&&!sel.length;cur.zb.hidden=!!cur.lines;cur.un.hidden=!cur.undo.length;cur.done.textContent=sel.length?"Keep it all":(cur.o.done||"Done");cur.b.scrollTop=top;
}
let pend,closing=0;
function finish(r){if(closing)return;closing=1;pend=r;const st=history.state;if(st&&st.tidy){history.back();setTimeout(()=>{if(closing)shut()},500)}else shut()}
function shut(){if(!cur)return;const o=cur.o,r=pend;pend=undefined;closing=0;cur=null;box.hidden=true;box.innerHTML="";document.body.style.overflow="";if(r)o.onDone(r);else if(o.onCancel)o.onCancel()}
addEventListener("popstate",()=>{if(cur){if(!closing)pend=null;shut()}});
/* keys must not reach the app underneath */
addEventListener("keydown",e=>{if(!cur)return;const ty=e.target.classList&&e.target.classList.contains("te");if(ty&&(e.key==="Escape"||(e.key==="Enter"&&!e.isComposing))){e.preventDefault();draw()}else if(e.key==="Escape"){e.preventDefault();finish(null)}e.stopPropagation()},true);
return{scan,marked,open,guessTitle,busy:()=>!!cur};
})();
