/* AutoScale plan builder, navigation and Calendly integration. */

document.documentElement.classList.add("js");
const $=s=>document.querySelector(s);
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const NS="http://www.w3.org/2000/svg";

/* nav */
const nav=$("#nav"), hero=$("#hero");
function navMode(){nav.classList.toggle("light", hero.getBoundingClientRect().bottom < 70);}
addEventListener("scroll",navMode,{passive:true}); navMode();
const drawer=$("#drawer"), backdrop=$("#menuBackdrop"), menuBtn=$("#menuBtn"), drawerClose=$("#drawerClose");
function toggleDrawer(open){
  drawer.classList.toggle("open",open);backdrop.hidden=!open;backdrop.classList.toggle("open",open);
  drawer.inert=!open;drawer.setAttribute("aria-hidden",String(!open));menuBtn.setAttribute("aria-expanded",String(open));
  document.body.classList.toggle("menu-open",open);
  if(open)drawerClose.focus();else menuBtn.focus();
}
menuBtn.addEventListener("click",()=>toggleDrawer(true));
drawerClose.addEventListener("click",()=>toggleDrawer(false));
backdrop.addEventListener("click",()=>toggleDrawer(false));
drawer.addEventListener("click",e=>{if(e.target.closest("a"))toggleDrawer(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&drawer.classList.contains("open"))toggleDrawer(false)});
addEventListener("resize",()=>{if(innerWidth>1050&&drawer.classList.contains("open"))toggleDrawer(false)});

/* ---- services data ---- */
const I={
 bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
 pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
 board:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',
 radar:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12 19 5"/>',
 bell:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>',
 sync:'<path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M3 21v-5h5M21 3v5h-5"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 star:'<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/>'
};
const CATS=[["all","All"],["win","Win clients"],["run","Run cases"],["keep","Keep clients"],["grow","Grow"]];
const SV=[
 {k:"reply",c:"win",i:"bolt",t:"Instant enquiry response",d:"Every new enquiry acknowledged in minutes with clear next steps, day or night.",g:"No enquiry left waiting"},
 {k:"triage",c:"win",i:"filter",t:"Lead qualification",d:"Key details captured and each enquiry sorted by priority, so the best opportunities reach a broker first.",g:"Focus on the right leads"},
 {k:"intro",c:"win",i:"users",t:"Introducer updates",d:"Accountants, solicitors and other introducers kept informed automatically, so they keep sending work.",g:"Stronger referral partners"},
 {k:"notes",c:"run",i:"mic",t:"Call notes to fact-find",d:"Your call notes turned into a structured fact-find summary, ready to review.",g:"Less re-typing after calls"},
 {k:"docs",c:"run",i:"doc",t:"Secure document collection · Initial pilot",d:"Secure upload requests, receipt confirmation and reminders for missing items. Document contents are not read or analysed by the proposed initial workflow.",g:"First workflow to implement"},
 {k:"criteria",c:"run",i:"search",t:"Lender criteria search · Future",d:"Possible later-stage search across approved criteria, subject to assessment. Brokers retain lender decisions.",g:"For future assessment"},
 {k:"draft",c:"run",i:"pen",t:"Proposal drafts · Future",d:"Potential assistance preparing reviewable drafts, subject to technical and security review.",g:"For future assessment"},
 {k:"pipe",c:"run",i:"board",t:"Live pipeline view",d:"Every case and its next step in one place, with stuck cases flagged before they stall.",g:"Nothing slips through"},
 {k:"renew",c:"keep",i:"radar",t:"Renewal radar",d:"Fixed rates and terms coming to an end flagged months ahead, so you call first.",g:"Repeat business protected"},
 {k:"updates",c:"keep",i:"bell",t:"Client progress updates",d:"Short updates at each stage, so clients always know where things stand.",g:"Fewer “any news?” calls"},
 {k:"crm",c:"grow",i:"sync",t:"CRM and data entry",d:"Details entered once and kept in sync across your systems.",g:"No double entry"},
 {k:"reports",c:"grow",i:"chart",t:"Weekly performance reports",d:"Enquiries, conversion and case times in a simple weekly summary.",g:"Know what's working"}
];
const ico=k=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;
$("#svc").innerHTML=SV.map(s=>`<article class="sv" data-c="${s.c}"><div class="top"><span class="ic">${ico(s.i)}</span><span class="cat">${CATS.find(c=>c[0]===s.c)[1]}</span></div><h3>${s.t}</h3><p>${s.d}</p><span class="gain">${s.g}</span></article>`).join("");
$("#filters").innerHTML=CATS.map(([k,l])=>`<button class="fbtn" data-k="${k}" aria-pressed="${k==='all'}">${l} <small>${k==='all'?SV.length:SV.filter(s=>s.c===k).length}</small></button>`).join("");
$("#filters").querySelectorAll(".fbtn").forEach(b=>b.onclick=()=>{const k=b.dataset.k;$("#filters").querySelectorAll(".fbtn").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));document.querySelectorAll(".sv").forEach(el=>el.classList.toggle("dim",k!=="all"&&el.dataset.c!==k));});
$("#track").innerHTML=(SV.map(s=>`<span>${s.t}</span>`).join("")).repeat(2);

/* ---- hero orbit ---- */
const ORB=[["reply",232,-90],["docs",232,-30],["draft",232,30],["renew",232,90],["updates",232,150],["crm",232,210],["triage",165,0],["pipe",165,90],["notes",165,180]];
const linksG=$("#links"), modsEl=$("#mods");
ORB.forEach(([k,r,a],i)=>{const s=SV.find(x=>x.k===k), x=270+r*Math.cos(a*Math.PI/180), y=270+r*Math.sin(a*Math.PI/180);
  const l=document.createElementNS(NS,"line");l.setAttribute("x1",270);l.setAttribute("y1",270);l.setAttribute("x2",x);l.setAttribute("y2",y);l.setAttribute("class","link");l.id="lk"+i;linksG.appendChild(l);
  const m=document.createElement("span");m.className="mod";m.id="md"+i;m.style.left=(x/540*100)+"%";m.style.top=(y/540*100)+"%";m.innerHTML=`<i></i>${s.t.replace("Instant enquiry response","Enquiry response").replace("Weekly performance reports","Reports").replace("Client progress updates","Client updates").replace("Live pipeline view","Pipeline view").replace("CRM and data entry","CRM sync")}`;modsEl.appendChild(m);});
const SYS=["your email, calendar and CRM","your inbox and WhatsApp","your case system","the tools you already use"];
let oi=0;
function orbitTick(){
  const n=ORB.length, on=new Set(); const k=oi%(n+3);
  for(let j=0;j<Math.min(k,n);j++) on.add(j);
  ORB.forEach((_,i)=>{$("#md"+i).classList.toggle("on",on.has(i));$("#lk"+i).classList.toggle("on",on.has(i));});
  if(k%3===0) $("#olabel").textContent="Connecting: "+SYS[(k/3)%SYS.length|0];
  oi++;
}
if(reduce){ORB.forEach((_,i)=>{$("#md"+i).classList.add("on");$("#lk"+i).classList.add("on");});}
else{orbitTick();setInterval(orbitTick,900);
  // travelling pulses along active links
  const pulse=document.createElementNS(NS,"circle");pulse.setAttribute("r",4);pulse.setAttribute("class","pulse");linksG.appendChild(pulse);
  let pi=0,p0=performance.now();
  const run=t=>{const act=ORB.map((_,i)=>i).filter(i=>$("#lk"+i).classList.contains("on"));
    if(act.length){const idx=act[pi%act.length],L=$("#lk"+idx),p=((t-p0)%1100)/1100;
      if(p<0.02&&t-p0>100){pi++;}
      const x=270+(+L.getAttribute("x2")-270)*(1-p), y=270+(+L.getAttribute("y2")-270)*(1-p);pulse.setAttribute("cx",x);pulse.setAttribute("cy",y);pulse.style.opacity=1;}
    else pulse.style.opacity=0;
    requestAnimationFrame(run);};
  requestAnimationFrame(run);}

/* reveal */
if("IntersectionObserver" in window && !reduce){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove("pre");io.unobserve(e.target)}}),{rootMargin:"0px 0px -8% 0px"});
  document.querySelectorAll(".reveal").forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add("pre");io.observe(el);}});
}

/* ---- plan builder ---- */
const SIZES=["Just me","2 to 5","6 to 20","20+"];
const PAINS=[["Replying to new enquiries",["reply","triage"]],["Chasing documents",["docs"]],["Writing proposals",["draft","notes"]],["Clients asking for updates",["updates"]],["Keeping introducers in the loop",["intro"]],["Re-typing data between systems",["crm","notes"]],["Missing renewals",["renew"]],["Not knowing where cases are",["pipe","reports"]]];
const SYSO=["Email","Calendar","WhatsApp","CRM","Spreadsheets","Case management system"];
let size=null, pains=new Set(), sys=new Set();
function opts(el,list,isSel,onClick){el.innerHTML=list.map(o=>`<button class="opt" aria-pressed="${isSel(o)}">${o}</button>`).join("");el.querySelectorAll(".opt").forEach((b,i)=>b.onclick=()=>{onClick(list[i]);plan();});}
function drawQ(){
  opts($("#qSize"),SIZES,o=>o===size,o=>{size=o;});
  opts($("#qPain"),PAINS.map(p=>p[0]),o=>pains.has(o),o=>{pains.has(o)?pains.delete(o):pains.add(o);});
  opts($("#qSys"),SYSO,o=>sys.has(o),o=>{sys.has(o)?sys.delete(o):sys.add(o);});
}
let lastPlan="";
const CALENDLY_URL="https://calendly.com/hello-autoscalesystems/ai-automation-demo";
function planSummary(){
  if(!pains.size&&!size&&!sys.size)return "";
  const services=(window.__plan||[]).join(", ");
  return `Team size: ${size||"Not selected"}\nChallenges: ${[...pains].join(", ")}\nCurrent systems: ${[...sys].join(", ")||"Not selected"}\nSuggested workflows: ${services}`;
}
function syncBookingPlan(){
  const summary=planSummary(), box=$("#bookingPlan");
  box.hidden=!summary;
  if(summary)$("#bookingPlanText").textContent=summary;
  const booking=new URL(CALENDLY_URL);
  // Calendly's first custom question (a1) is Brokerage name. Never overwrite it.
  // The second (a2) is the eight-option checkbox question, in PAINS order.
  // After 'Other' (a3) and meeting platform (a4), add team size (a5)
  // and existing systems (a6). Marketing consent remains the last question.
  // Calendly uses 1-based option indices for checkbox URL prefilling.
  const checked=PAINS.map(([label],i)=>pains.has(label)?i+1:null).filter(Boolean);
  if(checked.length)booking.searchParams.set("a2",checked.join(","));
  if(size)booking.searchParams.set("a5",size);
  const selectedSystems=SYSO.map((label,i)=>sys.has(label)?i+1:null).filter(Boolean);
  if(selectedSystems.length)booking.searchParams.set("a6",selectedSystems.join(","));
  if(size||checked.length||selectedSystems.length){
    booking.searchParams.set("utm_source","autoscale_plan_builder");
    // Also preserve team size and system names in Calendly tracking metadata.
    booking.searchParams.set("utm_content",`Team: ${size||"not selected"}; Systems: ${[...sys].join(", ")||"not selected"}`);
  }
  $("#launchCalendly").href=booking.href;
  $("#pBtn").href=booking.href;
  $("#mobilePlanBook").href=booking.href;
  document.querySelectorAll(".calendly-cta").forEach(link=>link.href=booking.href);
}
function plan(){
  drawQ();
  const keys=[];PAINS.forEach(([p,ks])=>{if(pains.has(p))ks.forEach(k=>{if(!keys.includes(k))keys.push(k)})});
  if(size==="6 to 20"||size==="20+"){if(keys.length&&!keys.includes("pipe"))keys.push("pipe");if(keys.length&&!keys.includes("reports"))keys.push("reports");}
  if(keys.length && !keys.includes("docs")) keys.unshift("docs");
  const sig=keys.join(",")+size;
  if(!keys.length){$("#pTitle").textContent="Pick what slows you down";$("#pSub").textContent="Your setup will appear here as you choose.";$("#pStack").innerHTML='<div class="bempty">Nothing selected yet</div>';$("#pMeta").hidden=true;$("#pWorks").innerHTML="";lastPlan="";window.__plan=[];syncBookingPlan();return;}
  $("#pTitle").textContent=size?`Your plan for a ${size==="Just me"?"one-person":size+" person"} brokerage`:"Your AutoScale plan";
  $("#pSub").textContent="Illustrative ideas. Assess secure document collection first; explore other workflows later if feasible.";
  if(sig!==lastPlan){$("#pStack").innerHTML=keys.map((k,i)=>{const s=SV.find(x=>x.k===k);return `<div class="chipm ${i===0?'first':''}" style="animation-delay:${i*60}ms"><span>${s.t}</span><em>${i===0?'Assess first':'Explore later'}</em></div>`}).join("");lastPlan=sig;}
  $("#pMeta").hidden=false;$("#mMods").textContent=keys.length;
  $("#pWorks").innerHTML=[...sys].map(x=>`<span>Works with ${x==="CRM"?"your CRM":x.toLowerCase()}</span>`).join("");
  window.__plan=keys.map(k=>SV.find(x=>x.k===k).t);
  syncBookingPlan();
}
plan();

/* scale chart */
function scale(){const c=+$("#cases").value, usual=c*5, auto=Math.round(usual*.4), max=400;
  $("#o-cases").textContent=c; $("#h1").textContent=usual+" hrs / month"; $("#h2").textContent=auto+" hrs / month";
  $("#w1").style.width=(usual/max*100)+"%"; $("#w2").style.width=(auto/max*100)+"%";}
$("#cases").addEventListener("input",scale); scale();

/* booking widget */
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const today=new Date(); today.setHours(0,0,0,0);
let view=new Date(today.getFullYear(),today.getMonth(),1), selDay=null, selTime=null, chip=null;
function slotsFor(d){const s=["09:30","10:30","12:00","14:00","15:30","16:30"];return s.filter((_,i)=>(d.getDate()+i)%3!==0);}
function avail(d){const wd=d.getDay();return d>today && wd>0 && wd<6;}
function drawCal(){
  $("#mlabel").textContent=MONTHS[view.getMonth()]+" "+view.getFullYear();
  const g=$("#grid"); g.innerHTML=["M","T","W","T","F","S","S"].map(x=>`<span class="wd">${x}</span>`).join("");
  const first=(view.getDay()+6)%7, days=new Date(view.getFullYear(),view.getMonth()+1,0).getDate();
  for(let i=0;i<first;i++) g.insertAdjacentHTML("beforeend","<span></span>");
  for(let d=1;d<=days;d++){const dt=new Date(view.getFullYear(),view.getMonth(),d), a=avail(dt), s=selDay&&+selDay===+dt;
    g.insertAdjacentHTML("beforeend",`<button class="dbtn ${a?'av':''} ${s?'sel':''}" ${a?'':'disabled'} data-d="${d}" aria-label="${DAYS[dt.getDay()]} ${d} ${MONTHS[view.getMonth()]}">${d}</button>`);}
  g.querySelectorAll(".dbtn.av").forEach(b=>b.onclick=()=>{selDay=new Date(view.getFullYear(),view.getMonth(),+b.dataset.d);selTime=null;drawCal();drawSlots();});
  $("#prevM").disabled = view<=new Date(today.getFullYear(),today.getMonth(),1);
}
function drawSlots(){
  const el=$("#slots");
  if(!selDay){el.innerHTML='<span class="empty">Available days are highlighted.</span>';$("#slotHead").textContent="Pick a day";$("#to2").disabled=true;return;}
  $("#slotHead").textContent=DAYS[selDay.getDay()]+" "+selDay.getDate()+" "+MONTHS[selDay.getMonth()].slice(0,3);
  el.innerHTML=slotsFor(selDay).map(t=>`<button class="slot ${t===selTime?'sel':''}">${t}</button>`).join("");
  el.querySelectorAll(".slot").forEach(b=>b.onclick=()=>{selTime=b.textContent;drawSlots();});
  $("#to2").disabled=!selTime;
}
$("#prevM").onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()-1,1);drawCal();};
$("#nextM").onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()+1,1);drawCal();};
function go(n){[1,2,3].forEach(i=>{$("#st"+i).hidden=i!==n;$("#ws"+i).classList.toggle("on",i<=n);});}
$("#to2").onclick=()=>{$("#sumTxt").textContent=DAYS[selDay.getDay()]+" "+selDay.getDate()+" "+MONTHS[selDay.getMonth()];$("#sumTime").textContent=selTime+" · 20 min";go(2);$("#n").focus();};
$("#back1").onclick=()=>go(1);
document.querySelectorAll("#chips .chip").forEach(c=>c.onclick=()=>{document.querySelectorAll("#chips .chip").forEach(x=>x.classList.remove("sel"));c.classList.add("sel");chip=c.textContent;});
$("#confirm").onclick=()=>{
  const ok=$("#n").value.trim() && /^\S+@\S+\.\S+$/.test($("#e").value);
  $("#err").hidden=!!ok; if(!ok) return;
  const full=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][selDay.getDay()];
  $("#doneTxt").textContent=`${full} ${selDay.getDate()} ${MONTHS[selDay.getMonth()]} at ${selTime}`; go(3);
};
$("#again").onclick=()=>{selDay=null;selTime=null;drawCal();drawSlots();go(1);};
drawCal(); drawSlots();


