/* SkillX backend: Google Apps Script bound to your Google Sheet.
   Setup steps are in README.txt */
const SHEET_ID='1LYAvHyR4sraYCs4wi5XUjWVIhTTv-g8DKgSu4VUkrj4';
const FOLDER_ID='1j38uKDoySVyl5vwxeNjvcH6MAnr_yLsI';
const FEES={'5-Day Workshop':2500,'Digital Power Skills':10000,'Communication & Personal Branding':7000,'Business & Financial Smart Skills':10000};
const SH={
 Students:['Reg ID','Submitted At','Counsellor Name','Student Name',"Father's Name","Mother's Name",'Student Mobile','Student WhatsApp','Parent Contact','Workshop Selection','Registered Course','Fee Payment Status','Fee Paid (INR)','Receipt Number','Payment Date','10th %','12th %','12th Stream','School Name','Board','Graduation Done','Graduation Course','Graduation %','College / University','GJIMT Course'],
 Instructors:['Instructor ID','Created At','Name','Email','Mobile','Subject','Salt','Password Hash','Status','Status Changed At'],
 Materials:['Material ID','Uploaded At','Instructor ID','Instructor Name','Title','Course','Type','File Name','Drive File ID','Drive Link']};
const EXT=['pdf','ppt','pptx','doc','docx','xls','xlsx','txt','png','jpg','jpeg'];

function setup(){Object.keys(SH).forEach(sheet);
  const p=PropertiesService.getScriptProperties();
  if(!p.getProperty('ADMIN_USER'))p.setProperties({ADMIN_USER:'admin',ADMIN_PASS:'ChangeMe@123'});
  Logger.log('Done. Now change ADMIN_USER / ADMIN_PASS in Project Settings > Script properties.');}

function doGet(){return out({ok:true,data:'SkillX API running'})}
function doPost(e){
  const lock=LockService.getScriptLock();
  try{lock.waitLock(20000);
    const d=JSON.parse(e.postData.contents),f=A[d.action];
    if(!f)throw 'Unknown action';
    return out({ok:true,data:f(d)});
  }catch(x){return out({ok:false,error:String(x&&x.message||x)})}
  finally{try{lock.releaseLock()}catch(_){}}}
function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}

/* ---------- helpers ---------- */
function sheet(n){const ss=SpreadsheetApp.openById(SHEET_ID);let s=ss.getSheetByName(n);
  if(!s){s=ss.insertSheet(n);s.setFrozenRows(1)}
  if(s.getLastColumn()<SH[n].length){s.getRange(1,1,1,SH[n].length).setValues([SH[n]]).setFontWeight('bold').setBackground('#2a2763').setFontColor('#fff')}return s}
function rows(n){const v=sheet(n).getDataRange().getValues(),h=v.shift();return v.map((r,i)=>{const o={_row:i+2};h.forEach((k,j)=>o[k]=String(r[j]));return o})}
function add(n,arr){const s=sheet(n),r=s.getLastRow()+1;s.getRange(r,1,1,arr.length).setNumberFormat('@').setValues([arr])}
const now=()=>Utilities.formatDate(new Date(),'Asia/Kolkata','yyyy-MM-dd HH:mm:ss');
function hash(salt,pw){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,salt+pw).map(b=>('0'+(b&255).toString(16)).slice(-2)).join('')}
function nextId(p,n){return p+('0000'+(sheet(n).getLastRow()))  .slice(-4)}
function tooMany(k){return Number(CacheService.getScriptCache().get(k)||0)>=5}
function fail(k){const c=CacheService.getScriptCache();c.put(k,String(Number(c.get(k)||0)+1),900)}
function session(token,role){if(!token)throw 'Please login again';
  const s=CacheService.getScriptCache().get('t_'+token);if(!s)throw 'Session expired. Please login again.';
  const o=JSON.parse(s);if(o.role!==role)throw 'Not allowed';
  if(role==='instructor'){const i=rows('Instructors').find(r=>r['Instructor ID']===o.id);
    if(!i||i.Status!=='Active')throw 'Your account is deactivated. Contact admin.'}
  return o}

/* ---------- validation (same rules as js/app.js) ---------- */
function bad(v){return /(.)\1{3,}/i.test(v)||/\b(test|dummy|demo|fake|sample|asdf|qwerty|abc|xyz|xxx)\b/i.test(v)}
function vName(v,l){if(!/^[A-Za-z][A-Za-z .'-]{2,59}$/.test(v)||bad(v))throw l+' is invalid'}
function vPct(v,l){if(!/^\d{1,3}(\.\d{1,2})?$/.test(v)||Number(v)<33||Number(v)>100)throw l+' must be between 33 and 100'}
function vPlace(v,l){if(!/^[A-Za-z0-9][A-Za-z0-9 .,&'()\/-]{2,79}$/.test(v)||(v.match(/[A-Za-z]/g)||[]).length<3||bad(v))throw l+' is invalid'}
const STREAMS=['Science (Medical)','Science (Non-Medical)','Commerce','Arts / Humanities','Vocational','Other'],BOARDS=['PSEB','CBSE','ICSE','Other'],GCOURSES=['BCA','BBA','B.Com (Hons.)','MCA','MBA','Not registered yet'];
function vMob(v,l){if(!/^[6-9]\d{9}$/.test(v)||new Set(v.split('')).size<4||'01234567890'.indexOf(v)>=0||'09876543210'.indexOf(v)>=0)throw l+' is invalid'}

const A={
 registerStudent(d){
  if(d.website)throw 'Rejected';
  const t=k=>String(d[k]||'').trim();
  vName(t('counsellor'),'Counsellor name');vName(t('student'),'Student name');vName(t('father'),"Father's name");vName(t('mother'),"Mother's name");
  vMob(t('mobile'),'Student mobile');vMob(t('whatsapp'),'WhatsApp number');vMob(t('parent'),"Parent's contact");
  if(t('parent')===t('mobile'))throw "Parent's contact must differ from student mobile";
  vPct(t('tenth'),'10th marks');vPct(t('twelfth'),'12th marks');
  if(STREAMS.indexOf(t('stream'))<0)throw 'Select 12th stream';if(BOARDS.indexOf(t('board'))<0)throw 'Select board';
  vPlace(t('school'),'School name');
  if(GCOURSES.indexOf(t('gjimtCourse'))<0)throw 'Select your registered course at GJIMT';
  const gd=t('gradDone');if(['Yes','No'].indexOf(gd)<0)throw 'Select if graduation is completed';
  let gc='',gm='',cl='';
  if(gd==='Yes'){gc=t('gradCourse');gm=t('gradMarks');cl=t('college');vPlace(gc,'Graduation course');vPct(gm,'Graduation marks');vPlace(cl,'College / university name')}
  const fee=FEES[t('workshop')];if(!fee)throw 'Select a valid workshop';
  if(!t('course')||t('course').length>120)throw 'Select a valid course';
  const st=t('status'),paid=Number(d.paid||0);
  if(['Paid','Pending'].indexOf(st)<0)throw 'Invalid payment status';
  let rc='',pd='';
  if(st==='Pending'){if(paid!==0)throw 'Pending means paid amount is 0'}
  else{
    if(st==='Paid'&&paid!==fee)throw 'Paid amount must equal the fee ('+fee+')';
    if(st==='Partial'&&!(paid>0&&paid<fee))throw 'Partial amount must be between 1 and '+(fee-1);
    rc=t('receipt');pd=t('pdate');
    if(!/^[A-Za-z0-9\/-]{4,25}$/.test(rc)||new Set(rc.split('')).size<3)throw 'Receipt number is invalid';
    if(!/^\d{4}-\d{2}-\d{2}$/.test(pd)||pd>now().slice(0,10)||pd<'2025-01-01')throw 'Payment date is invalid';
  }
  const all=rows('Students');
  if(all.some(r=>r['Student Mobile']===t('mobile')&&r['Registered Course']===t('course')))throw 'This student is already registered for this course';
  if(rc&&all.some(r=>r['Receipt Number'].toLowerCase()===rc.toLowerCase()))throw 'This receipt number is already used';
  const id=nextId('SX',  'Students');
  add('Students',[id,now(),t('counsellor'),t('student'),t('father'),t('mother'),t('mobile'),t('whatsapp'),t('parent'),t('workshop'),t('course'),st,paid,rc,pd,t('tenth'),t('twelfth'),t('stream'),t('school'),t('board'),gd,gc,gm,cl,t('gjimtCourse')]);
  return {id};},

 instructorSignup(d){
  const t=k=>String(d[k]||'').trim();
  vName(t('name'),'Name');vMob(t('mobile'),'Mobile');
  if(!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(t('email')))throw 'Email is invalid';
  if(t('subject').length<2)throw 'Enter your subject / expertise';
  if(!/^(?=.*[A-Za-z])(?=.*\d).{8,40}$/.test(d.password||''))throw 'Password: 8+ characters with letters and numbers';
  if(rows('Instructors').some(r=>r.Email.toLowerCase()===t('email').toLowerCase()))throw 'This email is already registered';
  const salt=Utilities.getUuid(),id=nextId('INS','Instructors');
  add('Instructors',[id,now(),t('name'),t('email').toLowerCase(),t('mobile'),t('subject'),salt,hash(salt,d.password),'Inactive','']);
  return {id};},

 login(d){
  const id=String(d.id||'').trim().toLowerCase(),k='f_'+id;
  if(tooMany(k))throw 'Too many failed attempts. Try again in 15 minutes.';
  let s=null;
  if(d.role==='admin'){const p=PropertiesService.getScriptProperties();
    if(id===String(p.getProperty('ADMIN_USER')).toLowerCase()&&d.password===p.getProperty('ADMIN_PASS'))s={role:'admin',name:'Administrator'}}
  else{const i=rows('Instructors').find(r=>r.Email===id);
    if(i&&hash(i.Salt,d.password||'')===i['Password Hash']){
      if(i.Status!=='Active')throw 'Your account is not active yet. Please wait for admin approval.';
      s={role:'instructor',id:i['Instructor ID'],name:i.Name}}}
  if(!s){fail(k);throw 'Wrong login details'}
  const tk=Utilities.getUuid()+Utilities.getUuid();
  CacheService.getScriptCache().put('t_'+tk,JSON.stringify(s),21600);
  return {token:tk,role:s.role,name:s.name};},

 adminData(d){session(d.token,'admin');
  return {students:rows('Students'),materials:rows('Materials'),
   instructors:rows('Instructors').map(r=>{delete r.Salt;delete r['Password Hash'];return r})};},

 setStatus(d){session(d.token,'admin');
  if(['Active','Inactive'].indexOf(d.status)<0)throw 'Bad status';
  const r=rows('Instructors').find(x=>x['Instructor ID']===d.id);if(!r)throw 'Instructor not found';
  sheet('Instructors').getRange(r._row,9,1,2).setNumberFormat('@').setValues([[d.status,now()]]);return true;},

 myMaterials(d){const u=session(d.token,'instructor');
  return rows('Materials').filter(r=>r['Instructor ID']===u.id);},

 upload(d){const u=session(d.token,'instructor');
  const title=String(d.title||'').trim(),course=String(d.course||'').trim(),type=String(d.type||'').trim();
  if(title.length<3||title.length>100)throw 'Title must be 3-100 characters';
  if(!course)throw 'Select a course';
  if(['PPT','Notes','Assignment','Other'].indexOf(type)<0)throw 'Select material type';
  const name=String(d.fileName||'').replace(/[^\w.\- ()]/g,'_'),ext=name.split('.').pop().toLowerCase();
  if(EXT.indexOf(ext)<0)throw 'File type not allowed';
  const bytes=Utilities.base64Decode(d.data||'');
  if(!bytes.length||bytes.length>10*1024*1024)throw 'File must be under 10 MB';
  const root=DriveApp.getFolderById(FOLDER_ID),fn=u.name+' ('+u.id+')',it=root.getFoldersByName(fn);
  const dir=it.hasNext()?it.next():root.createFolder(fn);
  const f=dir.createFile(Utilities.newBlob(bytes,d.mime||'application/octet-stream',name));
  try{f.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW)}catch(_){}
  const id=nextId('MAT','Materials');
  add('Materials',[id,now(),u.id,u.name,title,course,type,name,f.getId(),f.getUrl()]);
  return {id,url:f.getUrl()};}
};
