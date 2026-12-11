/* Shared helpers for register / login / admin / instructor pages */
const API_URL="https://script.google.com/macros/s/AKfycbyIQfWWhOD_iEC8wQoV3hWz6EIpUzhYi1zCRdGX6SV0T2WJKSCjbwL-Bo6k2o9QySRX/exec";   // <- paste the Web App URL (see README)
const Q=s=>document.querySelector(s);
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(action,data){
  if(API_URL.startsWith("PASTE"))throw new Error("Backend not connected. Paste your Apps Script URL in js/app.js");
  let j;
  try{const r=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},
    body:JSON.stringify(Object.assign({action,token:sessionStorage.getItem("sx_t")},data||{}))});j=await r.json()}
  catch(e){throw new Error("Network problem. Please try again.")}
  if(!j.ok){if(/login again|expired|deactivated/i.test(j.error)){sessionStorage.clear()}throw new Error(j.error)}
  return j.data}
function toast(m,bad){let t=Q("#toast");if(!t){t=document.createElement("div");t.id="toast";document.body.appendChild(t)}
  t.textContent=m;t.className="show"+(bad?" bad":"");clearTimeout(t._h);t._h=setTimeout(()=>t.className="",4500)}
const V={
  name(v,l){v=v.trim();if(!/^[A-Za-z][A-Za-z .'-]{2,59}$/.test(v))return l+": use letters only (3-60 characters)";
    if(/(.)\1{3,}/i.test(v)||/\b(test|dummy|demo|fake|sample|asdf|qwerty|abc|xyz|xxx)\b/i.test(v))return l+" looks invalid";return""},
  mobile(v,l){if(!/^[6-9]\d{9}$/.test(v))return l+": enter a valid 10-digit mobile number";
    if(new Set(v).size<4||"01234567890".includes(v)||"09876543210".includes(v))return l+" looks invalid";return""},
  email:v=>/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v.trim())?"":"Enter a valid email",
  pass:v=>/^(?=.*[A-Za-z])(?=.*\d).{8,40}$/.test(v)?"":"Use 8+ characters with letters and numbers"};
function showErrs(errs){document.querySelectorAll(".err").forEach(e=>e.textContent="");
  let first=null;for(const k in errs){const e=Q("#e_"+k);if(e){e.textContent=errs[k];first=first||Q("#"+k)}}
  if(first)first.focus();return !first}
function guard(role){const t=sessionStorage.getItem("sx_t");if(!t||sessionStorage.getItem("sx_r")!==role){location.href="login.html";return false}
  const n=Q("#who");if(n)n.textContent=sessionStorage.getItem("sx_n");return true}
function logout(){sessionStorage.clear();location.href="login.html"}
