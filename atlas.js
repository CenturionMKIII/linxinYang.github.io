const $=s=>document.querySelector(s);
const paperById=id=>papers.find(p=>p[0]===id);
const labels={all:"All fields",learning:"Learning to optimize",discrete:"Discrete optimization",systems:"GPU and systems"};
const formatLabels={all:"All types",published:"Journal / proceedings",other:"Workshop / report",preprint:"Preprints"};
const typeLabels={conference:"Conference paper",journal:"Journal article",proceedings:"Competition track proceedings",workshop:"Workshop paper",report:"Competition report",preprint:"Preprint"};
const formatGroup=p=>p[9].type==="preprint"?"preprint":(["workshop","report"].includes(p[9].type)?"other":"published");
const sectors=[
 {id:"learning",idx:1, name:"LP & QP", title:"Learning to optimize", x:285,y:177, ids:["pdqp","pdhg","small"],description:"PDHG-Net gives a linear programming solver a starting point. PDQP-net takes a different approach for quadratic programs: it trains without precomputed optimal solutions."},
 {id:"discrete",idx:2,name:"MILP",title:"Integer optimization",x:570,y:139,ids:["predict","sym","features"],description:"A GNN can help decide where to search for a feasible integer solution. SymILO handles a snag: swapping two identical trucks gives a different-looking answer that is just as good."},
 {id:"systems",idx:3,name:"GPU / NPU",title:"Optimization on GPUs and NPUs",x:555,y:275,ids:["gpu","split","scucfix"],description:"For routing under uncertain demand, we rewrote dynamic programming to run across scenarios on a GPU. In a separate project, I implemented scheduling and routing algorithms on an Ascend 910B NPU."}
];
const world=$("#world"), sect=$("#sector"), paperPage=$("#paperPage");
let selected=0,filter="all", format="all", query="", demo=0, activePaper="", curb=3, routeOpen=false;
const esc=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const px=(x,y)=>[392+(x-y)*27,49+(x+y)*13];
function block(x,y,w,d,h,roof="#9d9e73",right="#606e51",left="#3e5040"){
const [a,b]=[px(x,y),px(x+w,y)], [c,e]=[px(x+w,y+d),px(x,y+d)];
const poly=(vs,fill)=>'<polygon points="'+vs.map(v=>v.join(",")).join(" ")+'" fill="'+fill+'" stroke="#263125" stroke-width="1" stroke-linejoin="round"/>';
const r=p=>[p[0],p[1]-h];
return poly([r(e),r(c),c,e],left)+poly([r(b),r(c),c,b],right)+poly([r(a),r(b),r(c),r(e)],roof)}
function tree(x,y,v){const [a,b]=px(x,y), h=10+(v%4)*4;return '<path d="M'+a+' '+b+'v-12" stroke="#ac9a6f" stroke-width="2"/><path d="M'+(a-10)+' '+(b-9)+'l10 -'+h+' 10 '+h+' -10 4z" fill="'+["#688567","#7b956d","#9ba379","#546e5c"][v%4]+'"/>'}
function route(pts,color,w=7){return '<polyline points="'+pts.map(p=>px(...p).join(",")).join(" ")+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linejoin="round"/>'}
function drawWorld(){
let ground="",nature="",build="",roads="";
for(let d=-2;d<23;d++)for(let x=-2;x<16;x++){const y=d-x+5;if(y<0||y>14||x<0||x>14)continue;const v=(x*91+y*197+x*y*17)%11;ground+=block(x,y,1,1,0,["#334738","#3c513c","#465a41","#4e5f42","#40583e","#3b4e3c","#4a6047","#374f39","#536046","#475943","#3b4c3b"][v]);}
for(let x=0;x<14;x++)for(let y=0;y<15;y++){const v=(x*91+y*197+x*y*17)%37;if(v<5) nature+=tree(x+.18,y+.22,v);}
const main=[[2,8],[5,8],[5,5],[8,5],[8,3],[10,3],[10,2]], cross=[[8,5],[9,5],[9,9],[12,9],[12,7],[14,7]];
roads=route(main,"#27342a",14)+route(cross,"#27342a",14)+route(main,"#998f63",8)+route(cross,"#998f63",8)+route([[8,3],[8,0]],"#817756",5);
build+=block(3,7,3.7,2.7,9,"#81906f")+block(3.4,7.3,2.7,1.7,33,"#bdba88","#737958","#586a4c")+block(3.55,7.44,2.4,1.4,39,"#cdca98","#868b60","#697e5f")+block(4.15,7.67,1.1,.95,51,"#d8cf99","#919473","#758467");
for(let i=0;i<4;i++){build+=block(3.6+i*.55,9.03,.22,.18,17,"#dfc983","#a18d63","#625f43");}
build+=block(8.2,1.5,3.25,2.9,5,"#8c8462")+block(8.45,1.9,2.4,.7,26,"#d8a46d","#946b50","#6c5745")+block(9.8,2.7,1,1.05,20,"#d2ac7f","#8e755c","#766853");
for(let i=0;i<4;i++){build+=block(8.35+i*.48,3.31,.32,.3,11,["#d7c697","#c58b5c"][i%2]);}
build+=block(12,6,2.6,2.7,10,"#7f8a68")+block(12.28,6.2,1.9,2.03,43,"#90a995","#587a65","#506e5b")+block(12.44,6.41,1.57,1.55,50,"#bbcab0","#77977d","#5b8068");
for(let i=0;i<3;i++){build+=block(12.34+i*.59,8.24,.37,.17,23,"#e4c77e","#77977d","#647a5d");}
const def='<defs><pattern id="grid" width="54" height="26" patternUnits="userSpaceOnUse" x="14" y="10"><path d="M0 13L27 0l27 13-27 13z" fill="none" stroke="#75906a" stroke-opacity=".19"/></pattern><pattern id="texture" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M1 1h1M4 3h1" stroke="#d3dbb1" stroke-opacity=".12"/></pattern></defs>';
world.innerHTML='<svg class="map-svg" viewBox="0 0 810 490" aria-hidden="true">'+def+'<rect width="810" height="490" fill="url(#grid)"/>'+ground+roads+nature+build+'<rect width="810" height="490" fill="url(#texture)"/><g transform="translate(58 60)" fill="#bac2a1" opacity=".75"><path d="M0 -16V13m-9 -6 9 -3 9 3M0 -16l-5 8 5 -3 5 3z" stroke="#bac2a1" fill="none"/><text x="0" y="-24" text-anchor="middle" font-family="monospace" font-size="11">N</text></g><g id="beacon"><circle class="marker" r="11" fill="none" stroke="#ffe591" stroke-width="2"/><circle r="4" fill="#ffe591"/></g></svg>'+
sectors.map((s,i)=>'<button class="pin" data-pin="'+i+'" style="left:'+s.x/8.1+'%;top:'+s.y/4.9+'%" aria-pressed="false"><b>0'+s.idx+'</b> '+esc(s.name)+'</button>').join("");
}
function bestRoute(maxCurb){
  return maxCurb >= 6 ? {id:"short",text:"Take the 120 m shortcut. Its 6 cm curb is now within the limit."}
       : maxCurb >= 2 ? {id:"long",text:"Take the 165 m route. The 120 m shortcut has a 6 cm curb, above this limit."}
       : {id:"none",text:"Neither route fits. Even the lower curb is 2 cm."};
}
function routeSketch(){
  const result=bestRoute(curb);
  return '<details class="route-sketch"'+(routeOpen?' open':'')+'><summary>IJCAI 2025: try the routing example</summary><p>Which route would you take if the curb limit changed?</p><svg viewBox="0 0 320 84" role="img" aria-label="Two example paths between the same start and finish"><path data-route-path="short" class="'+(result.id==="short"?"chosen":"")+'" d="M18 48H302"/><path data-route-path="long" class="'+(result.id==="long"?"chosen":"")+'" d="M18 48l65 25H237l65-25"/><circle cx="18" cy="48" r="4"/><circle cx="302" cy="48" r="4"/><text x="160" y="33">120 m · 6 cm curb</text><text x="160" y="65">165 m · 2 cm curb</text></svg><label for="curb">Maximum curb height: <output id="curbValue" for="curb">'+curb+' cm</output></label><input type="range" id="curb" min="0" max="8" step="1" value="'+curb+'"><p id="routeResult" aria-live="polite">'+result.text+'</p><small>Illustrative map, not a real route. <a href="https://sites.google.com/view/crc25-ijcai/home">Competition brief</a></small></details>';
}
function drawSector(){
const s=sectors[selected];
world.querySelectorAll(".pin").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===selected)));
$("#beacon").setAttribute("transform","translate("+s.x+" "+(s.y+34)+")");
sect.innerHTML='<h2>'+s.title+'</h2><p>'+s.description+'</p><div class="section-label">Papers</div><div class="sector-papers">'+s.ids.map(id=>{const p=paperById(id);return '<a href="#paper/'+id+'"><strong>'+p[2]+'</strong><span>'+p[4]+'</span></a>'}).join("")+'</div><div class="actions"><a class="button" href="#papers/'+s.id+'">Browse papers</a>'+(s.id==="systems"?'<button class="button hot" data-demo="open">Try batching</button>':'')+'</div>'+(s.id==='discrete'?routeSketch():'')+(demo&&s.id==="systems"?'<div class="demo"><p>Eight demand scenarios. This sketch shows how batching groups the work; it doesn’t measure GPU speed.</p><div class="grid" aria-hidden="true">'+Array.from({length:8},(_,i)=>'<span class="'+(i<(demo===-1?0:Math.abs(demo))?"lit":"")+'"></span>').join("")+'</div><p id="demostatus" aria-live="polite">'+(demo===-8?"8 / 8 in one batch":(demo===-1?"0 / 8 processed":demo+" / 8 processed"))+'</p><button class="button" data-demo="step">Next scenario</button><button class="button" data-demo="batch">Run batch</button><button class="button" data-demo="reset">Reset</button></div>':'');
}
function drawPaperList() {
const list=papers.filter(p=>(filter==="all"||p[1]===filter)&&(format==="all"||formatGroup(p)===format)&&[...p.slice(2,6),p[9].note].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
const p=list.find(p=>p[0]===activePaper)||list[0];
$(".records").innerHTML=list.length?list.map(r=>'<a href="#paper/'+r[0]+(filter==="all"?"":"/"+filter)+'"'+(r===p?' aria-current="true"':'')+'>'+r[2]+'<small>'+r[4]+'</small></a>').join(""):"<p>No matching publications.</p>";
$(".detail").innerHTML=p?'<p class="eyebrow">'+p[4]+' / '+typeLabels[p[9].type]+'</p><h2>'+p[3]+'</h2><p class="authors">'+p[5].replace("Linxin Yang","<strong>Linxin Yang</strong>")+'</p><a class="button hot" href="'+p[6]+'">'+(p[9].type==='preprint'?'Read preprint':p[9].type==='workshop'?'Open workshop paper':p[9].type==='report'?'Open competition report':'Open published paper')+'</a>'+(p[9].alternate?' <a class="button" href="'+p[9].alternate+'">arXiv version</a>':'')+(p[9].note?'<p class="pub-note">'+p[9].note+'</p>':'')+'<hr><dl><dt>Problem</dt><dd>'+p[7]+'</dd><dt>Method</dt><dd>'+p[8]+'</dd></dl>':"<h2>No matches</h2><p>Try another title, author, or research area.</p>";
paperPage.querySelectorAll("[data-filter]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.filter===filter)));
paperPage.querySelectorAll("[data-format]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.format===format)));
}
function routeTo(){
const [path,arg,arg2]=location.hash.slice(1).split("/");
const which=path==="papers"||path==="paper"?"papers":path==="cv"?"cv":"map";
$("#mapPage").hidden=which!=="map";paperPage.hidden=which!=="papers";$("#cvPage").hidden=which!=="cv";
$("#nav").querySelectorAll("a").forEach(a=>a.hash==="#"+which?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
if(which!=="papers")format="all";
if(path==="routing"){selected=1;routeOpen=true;demo=0;drawSector();}
if(which==="papers"){
activePaper=path==="paper"&&paperById(arg)?arg:"";
const saved=path==="paper"?arg2:arg;
filter=Object.hasOwn(labels,saved)?saved:"all";
if(path!=="paper"){query="";format="all";}else if(activePaper&&format!=="all"&&formatGroup(paperById(activePaper))!==format){format="all";query="";}
if(!$("#search"))paperPage.innerHTML='<div class="over"><h1>Papers &amp; preprints</h1><a class="subtle" href="https://scholar.google.com/citations?user=tQmW5QQAAAAJ&amp;hl=en">Google Scholar</a></div><div class="paper-layout"><div class="listbox"><div class="filters"><input id="search" type="search" aria-label="Search publications" placeholder="Search by title, author or venue"><div class="chips" aria-label="Research topic">'+Object.entries(labels).map(([k,v])=>'<button data-filter="'+k+'" aria-pressed="false">'+v+'</button>').join("")+'</div><div class="chips formats" aria-label="Publication type">'+Object.entries(formatLabels).map(([k,v])=>'<button data-format="'+k+'" aria-pressed="false">'+v+'</button>').join("")+'</div></div><div class="records"></div></div><article class="detail"></article></div>';
if($("#search").value!==query)$("#search").value=query;
drawPaperList();
}
}
world.addEventListener("click",e=>{const pin=e.target.closest("[data-pin]");if(pin){selected=Number(pin.dataset.pin);demo=0;drawSector();}});
sect.addEventListener("input",e=>{if(e.target.id!=="curb")return;curb=Number(e.target.value);const result=bestRoute(curb);$("#curbValue").textContent=curb+" cm";$("#routeResult").textContent=result.text;for(const path of sect.querySelectorAll("[data-route-path]"))path.classList.toggle("chosen",path.dataset.routePath===result.id);});
sect.addEventListener("click",e=>{const b=e.target.closest("[data-demo]");if(!b)return;const action=b.dataset.demo;demo=action==="open"||action==="reset"?-1:action==="batch"?-8:demo===-8?8:Math.min(8,Math.max(demo,0)+1);drawSector();if(action==="open")sect.querySelector('[data-demo="step"]').focus();else sect.querySelector('[data-demo="'+action+'"]').focus();});
paperPage.addEventListener("input",e=>{if(e.target.id==="search"){query=e.target.value;drawPaperList();}});
paperPage.addEventListener("click",e=>{const f=e.target.closest("[data-format]");if(f){format=f.dataset.format;activePaper="";drawPaperList();return;}const b=e.target.closest("[data-filter]");if(!b)return;filter=b.dataset.filter;activePaper="";history.replaceState(null,"","#papers"+(filter==="all"?"":"/"+filter));drawPaperList();});
window.addEventListener("keydown",e=>{if(!$("#mapPage").hidden&&/^[123]$/.test(e.key)&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){selected=Number(e.key)-1;demo=0;drawSector();world.querySelector('[data-pin="'+selected+'"]').focus();}});
$("#print").addEventListener("click",()=>window.print());
$("#cvPapers").innerHTML=["predict","pdhg","small","gpu","drs","sym"].map(paperById).map(p=>'<li><a href="'+p[6]+'">'+esc(p[3])+'</a> ('+p[4]+')</li>').join("");
drawWorld();drawSector();routeTo();
window.addEventListener("hashchange",()=>{routeTo();window.scrollTo({top:0});});
