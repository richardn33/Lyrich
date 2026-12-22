/* Clean up a pasted song. Shared by Lyrich and Songlodge (which loads /Lyrich/tidy.js).
   Tidy.scan sorts the lines into lyrics and "came along from the website", then groups them into sections.
   Tidy.open shows the whole song zoomed out, so sections can be tapped and deleted. Nothing goes until Delete is tapped. */
const Tidy=(()=>{
const JUNK=[
[/https?:|www\.|\b[\w-]+\.(com|net|org|co\.uk|fm|tv|io)\b|@\w+\.\w/i,"Web address"],
[/you might also like|^see .{2,40} live(get tickets.*)?$|get tickets|tickets as low|\d*embed$|\d+ contributors?|^translations?$|read more|show more|click here|tap here|sign (up|in)\b.*(free|newsletter|account|now)|subscribe (to|now|for)|newsletter|cookies? (policy|settings|preferences|notice)|(accept|manage|use) (all )?cookies|advert(isement|isment)\b|^ad(vert)?s?$|sponsored|follow us|share (this|on)\b|^(share|tweet|print|download|save|like|comments?|report|edit|facebook|twitter|x|pinterest|whatsapp|instagram|tiktok|youtube|spotify)$|^\d[\d,.]*[km]? ?(views|comments|likes|shares|votes|plays)\b|add to (favou?rites|playlist)|watch the video|music video$|privacy policy|terms of (use|service)|related (songs|articles|stories|videos)|more (lyrics|songs|chords|news|stories) (from|by|like)|top (songs|lyrics|stories)|^trending|breaking news|latest news|exclusive:|skip to (main )?content/i,"Website text"],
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
      for(const[re,y]of JUNK)if(re.test(t)){e=-4;why=y;break}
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
#tidy .to{display:flex;align-items:center;gap:.5rem;padding:.1rem .3rem .1rem .6rem;border-top:1px solid var(--line);font-size:.95rem;line-height:1.3}
#tidy .to span{flex:1;min-width:0;overflow-wrap:anywhere}
#tidy .to>button{flex:none;width:44px;height:44px;padding:0;background:none;border:0;color:#b3261e;font-size:1.5rem;line-height:1}
#tidy .wo{all:unset;cursor:pointer;padding:.45rem .1em;-webkit-tap-highlight-color:transparent}
#tidy .wo.on{background:#b3261e2b;box-shadow:inset 0 -3px 0 #b3261e}
#tidy .wo:focus-visible{outline:2px solid #e8590c}
#tidy .tk{display:flex;align-items:center;gap:.6rem;padding:.2rem .6rem .5rem;font-size:.8rem;color:var(--dim)}
#tidy .tk button.sm{background:#b3261e;border-color:#b3261e;color:#fff;min-height:36px}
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
/* o: text, name (heading), title (a text box when given, even if empty), artist, kept, done (label), extra (small note), onDone({text,title,left}) , onCancel */
function open(o){
  if(!box){const s=E("style");s.textContent=CSS;document.head.append(s);box=E("div");box.id="tidy";box.className="dk";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Clean up the words");document.body.append(box)}
  const L=o.text.split("\n");
  const S=scan(o.text,o).S.map(s=>({L:L.slice(s.a,s.b+1),j:s.j,sel:s.j,why:s.why,open:false,gap:s.a>0&&!L[s.a-1].trim()}));
  cur={o,S,w:null,undo:[],z:.68,title:o.title};box.hidden=false;document.body.style.overflow="hidden";
  box.innerHTML="";const h=E("div","th");h.append(E("h2","",o.name||"Clean up the words"),cur.p=E("p","tp"));cur.p.setAttribute("role","status");
  if(o.askTitle){const l=E("label","tt","Title"),i=E("input");i.value=o.title||"";i.placeholder="Song title";i.oninput=()=>{cur.title=i.value};l.append(i);h.append(l)}
  cur.b=E("div","tb");cur.c=E("div","tc");cur.b.append(cur.c);cur.f=E("div","tf");
  const F=cur.f,B=(t,c,f)=>{const x=E("button",c,t);x.type="button";x.onclick=f;F.append(x);return x};
  cur.del=B("","del",()=>{const n=cur.S.filter(s=>s.sel);if(!n.length)return;snap();cur.S=drop(s=>s.sel);draw()});
  B("Cancel","",()=>finish(null));
  cur.un=B("Undo","",()=>{const u=cur.undo.pop();if(u){cur.S=u;cur.w=null;draw()}});
  const z=B("A+","",()=>{cur.z=cur.z>.9?.52:cur.z+.16;box.style.setProperty("--tz",cur.z+"rem")});z.setAttribute("aria-label","Change text size");
  cur.done=B("","done go",()=>finish(result()));
  box.append(h,cur.b,F);box.style.setProperty("--tz",cur.z+"rem");
  try{history.pushState({tidy:1},"")}catch(e){}
  draw();cur.b.scrollTop=0;
}
const snap=()=>{cur.undo.push(cur.S.map(s=>({...s,L:[...s.L]})))};
/* what comes after a deleted part starts after a gap */
const drop=f=>{const out=[];let g=false;cur.S.forEach(s=>{if(f(s)){g=true;return}out.push(g?{...s,gap:true}:s);g=false});return out};
/* takes part of a line out. Chords written above it move along with the words that are left */
function cutWords(s,k,a,b){
  const l=s.L[k];while(b<l.length&&l[b]===" ")b++;
  const up=k&&chordLine(s.L[k-1])&&!chordLine(l)?s.L[k-1]:null;
  if(chordLine(l)){s.L[k]=(l.slice(0,a)+" ".repeat(b-a)+l.slice(b)).trimEnd();return}
  s.L[k]=(l.slice(0,a)+l.slice(b)).trimEnd();if(up===null)return;
  if(!s.L[k].trim()){return}
  const mid=up.slice(a,b).trim(),after=up.slice(b),kept=mid?mid+" ":"";
  s.L[k-1]=(up.slice(0,a).padEnd(a)+kept+(kept?after.replace(new RegExp("^ {0,"+kept.length+"}"),""):after)).trimEnd();
}
const live=s=>s.L.filter(l=>l.trim()).length;
function result(){
  const left=[];cur.S.forEach(s=>{if(s.j)s.L.forEach(l=>{if(l.trim())left.push(bare(l))})});
  return{text:cur.S.reduce((a,s)=>{const t=s.L.join("\n").replace(/^\n+|\s+$/g,"");return!t.trim()?a:a?a+(s.gap?"\n\n":"\n")+t:t},""),title:(cur.title||"").trim(),left,changed:cur.undo.length>0};
}
function draw(){
  const top=cur.b.scrollTop,sel=cur.S.filter(s=>s.sel),n=sel.reduce((a,s)=>a+live(s),0);cur.c.textContent="";
  cur.S.forEach(s=>{
    const d=E("div","ts"+(s.sel?" sel":""));
    if(!s.open){
      const g=E("button","tg");g.type="button";g.setAttribute("aria-pressed",s.sel);g.setAttribute("aria-label",(s.sel?"Marked to delete: ":"Section: ")+many(live(s),"line")+", starting "+(s.L.find(l=>l.trim())||"").trim());
      s.L.forEach(l=>{if(l.trim())g.append(E("span","tl"+(chordLine(l)?" ch":""),l))});
      g.onclick=()=>{s.sel=!s.sel;draw()};d.append(g);
    }else s.L.forEach((l,k)=>{
      if(!l.trim())return;const r=E("div","to"),x=E("button","","\u00d7");x.type="button";x.setAttribute("aria-label","Delete the whole line: "+l.trim());
      x.onclick=()=>{snap();cur.w=null;s.L.splice(k,1);if(!live(s))cur.S=drop(q=>q===s);draw()};const line=E("span"),W=[...l.matchAll(/\S+/g)],on=cur.w&&cur.w.s===s&&cur.w.k===k?cur.w:null,lo=on&&Math.min(on.a,on.b),hi=on&&Math.max(on.a,on.b);
      W.forEach((m,i)=>{const w=E("button","wo"+(on&&i>=lo&&i<=hi?" on":""),m[0]);w.type="button";w.onclick=()=>{cur.w=on&&on.a===on.b?(i===on.a?null:{s,k,a:on.a,b:i}):{s,k,a:i,b:i};draw()};line.append(w," ")});
      r.append(line,x);d.append(r);
      if(on){const c=E("div","tk"),g=E("button","sm",lo===hi?"Delete this word":"Delete these "+(hi-lo+1)+" words");g.type="button";g.onclick=()=>{snap();cutWords(s,k,W[lo].index,W[hi].index+W[hi][0].length);cur.w=null;if(!live(s))cur.S=drop(q=>q===s);draw()};c.append(g,E("span","",lo===hi?"or tap the last word to delete":""));d.append(c)}});
    const w=E("div","tw");w.append(E("span","",s.sel?(s.why.length&&s.j?s.why.slice(0,2).join(", "):"Marked to delete"):""));
    const e=E("button","sm",s.open?"Close":"Line by line");e.type="button";e.onclick=()=>{s.open=!s.open;cur.w=null;if(s.open)s.sel=false;draw()};w.append(e);d.append(w);cur.c.append(d)});
  if(!cur.S.length)cur.c.append(E("p","none","Everything has been deleted. Tap Undo to bring it back."));
  cur.p.textContent=!sel.length&&cur.S.some(s=>s.open)?"Tap a cross to delete a whole line, or tap words to delete just those.":sel.length?"The red parts will be deleted. Tap a section to add it or take it out.":(cur.undo.length?"That's gone. ":"")+"Tap any section that isn't part of the song, then Delete.";
  cur.del.disabled=!sel.length;cur.del.textContent=sel.length?"Delete "+(sel.length===1?"this section":"these "+sel.length+" sections")+" ("+many(n,"line")+")":"Nothing marked to delete";
  cur.un.hidden=!cur.undo.length;cur.done.textContent=sel.length?"Keep it all":(cur.o.done||"Done");cur.b.scrollTop=top;
}
let pend,closing=0;
function finish(r){if(closing)return;closing=1;pend=r;const st=history.state;if(st&&st.tidy){history.back();setTimeout(()=>{if(closing)shut()},500)}else shut()}
function shut(){if(!cur)return;const o=cur.o,r=pend;pend=undefined;closing=0;cur=null;box.hidden=true;box.innerHTML="";document.body.style.overflow="";if(r)o.onDone(r);else if(o.onCancel)o.onCancel()}
addEventListener("popstate",()=>{if(cur){if(!closing)pend=null;shut()}});
/* keys must not reach the app underneath */
addEventListener("keydown",e=>{if(!cur)return;if(e.key==="Escape"){e.preventDefault();finish(null)}e.stopPropagation()},true);
return{scan,marked,open,guessTitle,busy:()=>!!cur};
})();
