/* ===== Edit these values to update the whole site ===== */
const CONFIG={
  registerUrl:"register.html",   // replace with your registration form / QR link
  lastDate:"Before the final 2027 batch classes begin",              // brochure shows "000000" - put real date here
  fiveDay:2500,
  timing:"10:00 AM to 12:00 noon, Monday to Friday",
  phone:"0172-2264566 | 99144 33199", tollFree:"1800 180 2100"
};
const DOMAINS=[
 {id:"digital",name:"Digital Power Skills",price:10000,info:"5 modules · 25 days",img:"images/digital.jpg",
  modules:[
  {n:"AI-Enabled Learning (Napkin.ai, SmartSummarize)",learn:["Use AI tools to turn notes into visual summaries","Summarise long readings and videos quickly","Build a personal AI-assisted study routine"],act:"Convert a real chapter into a visual summary using Napkin.ai.",out:"Study faster and retain more with AI tools."},
  {n:"Excel Essentials + Power BI Analytics",learn:["Formulas, lookups, pivot tables and charts","Cleaning and organising data","Building interactive Power BI dashboards"],act:"Build a sales dashboard from a sample dataset.",out:"Read, analyse and present data confidently."},
  {n:"Web Development: HTML & JavaScript Basics",learn:["Structure pages with HTML","Add interactivity with JavaScript","Publish a simple working page"],act:"Create a personal web page with a working feature.",out:"Build your first website from scratch."},
  {n:"Information Security",learn:["Common online threats: phishing, malware, weak passwords","Safe browsing and account protection","Basics of data privacy"],act:"Spot phishing examples and secure your own accounts.",out:"Protect yourself and your organisation online."},
  {n:"Cloud Computing Fundamentals",learn:["What the cloud is and why it matters","Cloud service models: IaaS, PaaS, SaaS","Hands-on tour of a cloud platform"],act:"Launch a simple cloud resource in a guided demo.",out:"Understand the technology behind modern apps."}]},
 {id:"comm",name:"Communication & Personal Branding",price:7000,info:"3 modules · 15 days",img:"images/comm.jpg",
  modules:[
  {n:"Functional English",learn:["Everyday and workplace English","Sentence building, vocabulary and clarity","Listening and conversation practice"],act:"Role-plays and short speaking tasks each session.",out:"Speak and write English with more ease."},
  {n:"Public Speaking & Presentation Confidence",learn:["Overcoming stage fear","Structuring a talk and using body language","Designing and delivering a presentation"],act:"Deliver a short talk and receive feedback.",out:"Present your ideas with confidence."},
  {n:"Canva-Based Photo/Video Editing",learn:["Design basics: layout, colour and type","Editing photos and short videos in Canva","Creating social posts and posters"],act:"Design a poster and a short video reel.",out:"Create professional visuals for your personal brand."}]},
 {id:"business",name:"Business & Financial Smart Skills",price:10000,info:"5 modules · 25 days",img:"images/business.jpg",
  modules:[
  {n:"AI for Business Decision-Making",learn:["Using AI for research, analysis and reports","Comparing options with data","Responsible use of AI at work"],act:"Solve a mini business case using AI tools.",out:"Make faster, better-informed decisions."},
  {n:"Tally Accounting Basics",learn:["Creating companies and ledgers","Voucher entries and day-to-day bookkeeping","Basic reports and statements"],act:"Record a month of transactions for a sample business.",out:"Handle basic accounting in Tally."},
  {n:"Professional Resume Building & LinkedIn Optimization",learn:["Writing a clear, role-focused resume","Building a strong LinkedIn profile","Networking and job-search basics"],act:"Build your resume and publish an improved LinkedIn profile.",out:"Present yourself professionally to employers."},
  {n:"Prompt Engineering",learn:["How to write effective prompts","Role, context and format techniques","Using prompts for writing, analysis and ideas"],act:"Improve weak prompts step by step and compare results.",out:"Get consistently better output from AI tools."},
  {n:"Maths Mystery",learn:["Speed-calculation techniques","Mental addition, subtraction and multiplication","Shortcuts for squares and percentages"],act:"Timed calculation challenges.",out:"Calculate faster and with more confidence."}]}
];
const MODULES=DOMAINS.flatMap(d=>d.modules.map(m=>({...m,domain:d.name})));
const inr=n=>"₹"+n.toLocaleString("en-IN");
const $=s=>document.querySelector(s);
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function enrollUrl(p){return CONFIG.registerUrl+(CONFIG.registerUrl.includes("?")?"&":"?")+new URLSearchParams(p)}

/* modules page */
const grid=$("#domains");
if(grid){
  grid.innerHTML=DOMAINS.map(d=>`<article class="dom"><img src="${d.img}" alt="" loading="lazy">
   <div class="in"><h3>${d.name}</h3><div class="meta">${d.info}</div>
   <div class="chips">${d.modules.map(m=>`<button class="chip" data-m="${esc(m.n)}">${m.n}</button>`).join("")}</div>
   <div class="price">${inr(d.price)} <small class="meta">full bundle</small></div>
   <a class="btn" href="${enrollUrl({type:"bundle",domain:d.name,fee:d.price})}" target="_blank" rel="noopener">Enroll in bundle</a></div></article>`).join("");
}
/* details modal */
const modal=$("#modal");
function openModal(name){
  const m=MODULES.find(x=>x.n===name);if(!m)return;
  $("#mTitle").textContent=m.n;$("#mDomain").textContent=m.domain+" · 5-Day Workshop";
  $("#mLearn").innerHTML=m.learn.map(l=>`<li>${l}</li>`).join("");
  $("#mAct").textContent=m.act;$("#mOut").textContent=m.out;$("#mFee").textContent=inr(CONFIG.fiveDay);
  $("#mEnroll").href=enrollUrl({type:"single",module:m.n,duration:"5-day",fee:CONFIG.fiveDay});
  modal.classList.add("open");$("#mClose").focus();
}
function closeModal(){modal.classList.remove("open")}
if(modal){
  document.addEventListener("click",e=>{
    const c=e.target.closest(".chip");if(c)openModal(c.dataset.m);
    if(e.target===modal||e.target.closest("#mClose"))closeModal();
  });
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
}
/* shared bits */
document.querySelectorAll("[data-lastdate]").forEach(e=>e.textContent=CONFIG.lastDate);
document.querySelectorAll("[data-register]").forEach(a=>{a.href=CONFIG.registerUrl;void 0});
document.querySelectorAll("[data-year]").forEach(e=>e.textContent=new Date().getFullYear());

/* ===== AI Buddy chatbot + voice assistant (runs fully in the browser) ===== */
const KB=[
 {k:["first day","whom","who to meet","sunita","shikha","coordinator"],a:()=>"Please call Ms. Sunita 7973241456 or Ms. Shikha 8988368113."},
 {k:["attendance","certificate require","minimum days"],a:()=>"You need to attend the full 5 days of the workshop to receive the certificate."},
 {k:["beginner","basic","prior knowledge","from scratch"],a:()=>"Yes, beginners are welcome. Every module starts from the basics."},
 {k:["document","marksheet","id proof"],a:()=>"We need your previous class details (10th, 12th, graduation marks if completed, and school/college details), filled on the registration form."},
 {k:["change module","switch","change course"],a:()=>"No, the module cannot be changed after registration."},
 {k:["cancel","postpone"],a:()=>"If a workshop is cancelled or postponed, the workshop fee is not refunded."},
 {k:["discount","offer","concession"],a:()=>`There is no discount on a single workshop. Discounts are available on bundles / multiple modules and group registration - call Ms. Sunita 7973241456 or Ms. Shikha 8988368113 for details.`},
 {k:["lab","classroom","room","where are classes"],a:()=>"Classes are held in classrooms and labs: AI Lab, Cyber Security Lab and Full Stack Lab."},
 {k:["bus","auto","transport","pg","reach campus"],a:()=>"You can reach the campus by bus or auto, and our team will help you with guidance on reaching and stay."},
 {k:["trainer","faculty","teacher","instructor"],a:()=>"Trainers are our own GJIMT faculty from the respective domain, with certified courses completed."},
 {k:["whatsapp","group"],a:()=>"Yes, we provide a WhatsApp group for notes and updates."},
 {k:["dress","uniform","rules"],a:()=>"There is no dress code or special rule."},
 {k:["placement","internship","job","resume"],a:()=>"Yes. Placement help and internship support are available, and your SkillX workshop can be added to your resume."},
 {k:["online","offline","campus mode","on campus"],a:()=>"The workshop is conducted offline, on the GJIMT campus."},
 {k:["other college","outside","another college"],a:()=>"Yes, students from other colleges can join too."},
 {k:["more than one","multiple","two modules","many modules"],a:()=>"Yes, you can take more than one module at the same time."},
 {k:["parking","canteen","food","hostel"],a:()=>"Parking and a canteen are available on campus."},
 {k:["refund","instalment","installment","emi","partial"],a:()=>"The fee is non-refundable and instalments are not available. Fee must be paid in full."},
 {k:["pay","payment","upi","cash","bank transfer","receipt","account"],a:()=>"Pay at the college accounts office by cash, UPI or bank transfer. The receipt is issued by the accounts office."},
 {k:["seat","limit","capacity"],a:()=>"There is no limit on seats."},
 {k:["laptop","bring","material","carry"],a:()=>"No need to bring anything. We provide all the material and resources."},
 {k:["miss","absent","notes","recording"],a:()=>"Yes, notes are provided for every class, so you can catch up if you miss one."},
 {k:["12th","graduat","qualification","eligib"],a:()=>"Both 12th pass students and graduates can register."},
 {k:["timing","time","schedule","when","start","batch","monday","hours"],a:()=>`Workshop sessions run ${CONFIG.timing}. Batches have been running since April 2026 and continue through 2027. Call ${CONFIG.phone} for the latest update.`},
 {k:["language","hindi","punjabi","english medium","speak"],a:()=>"Sessions are conducted so you can interact in English, Hindi and Punjabi - use whichever you are comfortable with."},
 {k:["fee","fees","price","cost","charge","how much","₹"],a:()=>`5-Day Workshop: ${inr(CONFIG.fiveDay)}. Bundles: Digital Power Skills ₹10,000 (5 modules / 25 days), Communication & Personal Branding ₹7,000 (3 modules / 15 days), Business & Finance Smart Skills ₹10,000 (5 modules / 25 days).`},
 {k:["module","domain","bundle","categories","what workshops","programs","courses"],a:()=>"There are three domains: Digital Power Skills, Communication & Personal Branding, and Business & Financial Smart Skills. Open the Modules page and click any module to see its details."},
 {k:["certificate","certification"],a:()=>"Yes. You receive a Certificate after completing the workshop, plus digital learning material."},
 {k:["who can","eligib","attend","join","student"],a:()=>"Any learner who wants to upskill, future-proof their career and become industry-ready can attend."},
 {k:["register","registration","enrol","enroll","apply","sign up","last date","deadline"],a:()=>`Register from the Registration section or any module's Enroll button. Last date: ${CONFIG.lastDate}.`},
 {k:["contact","phone","call","helpline","number","toll"],a:()=>`Helpline: ${CONFIG.phone}. Toll free: ${CONFIG.tollFree}. Website: www.gjimt.ac.in`},
 {k:["where","location","address","campus","reach"],a:()=>"Gian Jyoti Institute of Management & Technology, Sector 54, Chandigarh, Phase 2, Mohali."},
 {k:["practical","hands","method","how are","teaching"],a:()=>"The workshops are 100% practical: hands-on tasks, project-based learning, skill challenges, demos and live practice with expert faculty and mentors."},
 {k:["hello","hi","hey","namaste"],a:()=>"Hello! I'm the SkillX AI Buddy. Ask me about modules, fees, registration or contact details."}
];
/* ---- FAQ search: the chatbot reads the FAQ list written on index.html ---- */
let FAQ=[];
const STOP=new Set("the a an is are am of to in for and or on at be do does did can could will would i me my we you your it this that what how when where which who why please tell about any there with from have has hai kya ke ki ka ko se me mein hain hota hoti kab kaise kitna kitni kitne aur ya bhi nahi ni h".split(" "));
const toks=t=>t.toLowerCase().replace(/[^a-z0-9\u0900-\u097f\u0a00-\u0a7f ]/g," ").split(/\s+/).filter(w=>w.length>1&&!STOP.has(w)).map(w=>w.length>3?w.replace(/s$/,""):w);
function readFaq(doc){return [...doc.querySelectorAll("details")].map(d=>({q:d.querySelector("summary").textContent.trim(),a:(d.querySelector("p")||d).textContent.replace(/\s+/g," ").trim()}))}
FAQ=readFaq(document);
if(!FAQ.length)fetch("index.html").then(r=>r.text()).then(t=>{FAQ=readFaq(new DOMParser().parseFromString(t,"text/html"))}).catch(()=>{});
function faqBest(q){if(!FAQ.length)FAQ=readFaq(document);const w=[...new Set(toks(q))];let best={s:0,a:""};
  FAQ.forEach(e=>{const tq=new Set(toks(e.q)),ta=new Set(toks(e.a));let s=0;w.forEach(x=>{if(tq.has(x))s+=2;else if(ta.has(x))s+=1});
    if(s>best.s)best={s,a:e.a}});return best}

function answer(q){
  q=q.toLowerCase();
  const mod=MODULES.find(m=>{const w=m.n.toLowerCase().replace(/\(.*?\)/g,"").split(/[\s,&:+\/-]+/).filter(x=>x.length>3);
    return q.includes(m.n.toLowerCase())||w.slice(0,2).every(x=>q.includes(x))});
  if(mod)return `${mod.n} (${mod.domain}): ${mod.learn.join("; ")}. ${mod.act} 5-Day fee: ${inr(CONFIG.fiveDay)}.`;
  const f=faqBest(q);
  if(f.s>=3)return f.a;
  const hit=KB.find(e=>e.k.some(k=>k.length<=3?new RegExp("\\b"+k+"\\b").test(q):q.includes(k)));
  if(hit)return hit.a();
  if(f.s>=2)return f.a;
  return `I'm not sure about that. Please call ${CONFIG.phone} (toll free ${CONFIG.tollFree}) and our team will help.`;
}
(function(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  let voiceOn=true,rec=null;
  const root=document.createElement("div");root.className="ai";
  root.innerHTML=`<div class="ai-launch"><button class="ai-btn" id="aiChat">💬 AI Buddy</button><button class="ai-btn alt" id="aiVoice">🎙 Voice Assistant</button></div>
  <div class="ai-panel" id="aiPanel" role="dialog" aria-label="AI Buddy"><div class="ai-head"><div><b>GJIMT SkillX AI Buddy</b><small>Ask about modules, fees &amp; registration</small></div><button id="aiSpk" title="Toggle spoken replies" aria-pressed="true">🔊</button><button id="aiX" aria-label="Close">×</button></div>
  <div class="ai-log" id="aiLog" aria-live="polite"></div>
  <div class="ai-quick"><button>Fees</button><button>Modules</button><button>Certificate</button><button>Contact</button></div>
  <form class="ai-form" id="aiForm"><input id="aiIn" placeholder="Type your question…" autocomplete="off"><button type="button" id="aiMic" title="Speak">🎙</button><button class="send">Send</button></form></div>`;
  document.body.appendChild(root);
  const log=$("#aiLog"),panel=$("#aiPanel");
  function say(t,who){const d=document.createElement("div");d.className="msg "+who;d.textContent=t;log.appendChild(d);log.scrollTop=log.scrollHeight}
  function speak(t){if(!voiceOn||!("speechSynthesis" in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="en-IN";speechSynthesis.speak(u)}
  function ask(q){q=q.trim();if(!q)return;say(q,"me");const a=answer(q);setTimeout(()=>{say(a,"bot");speak(a)},250)}
  function open(){panel.classList.add("open");if(!log.children.length)say("Hi! I'm the SkillX AI Buddy. Type a question or tap the mic to talk.","bot");$("#aiIn").focus()}
  function listen(){
    if(!SR){say("Voice input isn't supported in this browser. Please use Chrome or Edge, or type your question.","bot");return}
    if(rec){rec.stop();return}
    rec=new SR();rec.lang="en-IN";rec.interimResults=false;
    $("#aiMic").classList.add("live");
    rec.onresult=e=>ask(e.results[0][0].transcript);
    rec.onerror=()=>say("I couldn't hear you. Check microphone permission and try again.","bot");
    rec.onend=()=>{rec=null;$("#aiMic").classList.remove("live")};
    rec.start();
  }
  $("#aiChat").onclick=open;
  $("#aiVoice").onclick=()=>{open();voiceOn=true;listen()};
  $("#aiX").onclick=()=>{panel.classList.remove("open");speechSynthesis&&speechSynthesis.cancel()};
  $("#aiSpk").onclick=e=>{voiceOn=!voiceOn;e.target.textContent=voiceOn?"🔊":"🔇";e.target.setAttribute("aria-pressed",voiceOn);if(!voiceOn&&"speechSynthesis" in window)speechSynthesis.cancel()};
  $("#aiMic").onclick=listen;
  $("#aiForm").onsubmit=e=>{e.preventDefault();ask($("#aiIn").value);$("#aiIn").value=""};
  document.querySelectorAll(".ai-quick button").forEach(b=>b.onclick=()=>ask(b.textContent));
})();
