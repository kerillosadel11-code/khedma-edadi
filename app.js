const sb=supabase.createClient('https://radvrgthxxtesjitzkil.supabase.co','sb_publishable_UFK-e5F6zuI2qZ2P5KVjiw_LrE33N_k');
const S={nt:[],an:null,cmp:null,pr:null,pc:'',pbell:false,th:2,rd:56,rc:'',ah:null,fu:null,fuf:null,tab:'home',f:'',q:'',lim:50,st:'act',ed:null,edc:null,imp:null,aud:null,af:''},app=document.getElementById('app');
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* قوالب HTML آمنة: كل قيمة بتتعمل لها escape تلقائي إلا لو جاية من html`` تانية أو raw() */
const RAW=Symbol('raw'),raw=x=>({[RAW]:1,s:String(x??'')});
const fmtH=x=>x&&x[RAW]?x.s:Array.isArray(x)?x.map(fmtH).join(''):esc(x);
const html=(st,...vs)=>raw(st.reduce((a,t,i)=>a+t+(i<vs.length?fmtH(vs[i]):''),''));
const mount=(el,h)=>{el.innerHTML=h&&h[RAW]?h.s:esc(h)};
const v=id=>document.getElementById(id).value.trim();
const ROLES={admin:'أدمن',secretary:'أمين خدمة',servant:'خادم',parent:'ولي أمر'};
const SEC={boys:'بنين',girls:'بنات'};
const isAdmin=()=>S.p&&S.p.role==='admin',isSec=()=>S.p&&S.p.role==='secretary',canManage=()=>isAdmin()||isSec();
const roleLabel=p=>p.self_servee_id?'مخدوم':(ROLES[p.role]||p.role)+((p.role==='secretary'&&p.section)?' '+SEC[p.section]:'');
const badge=sc=>sc&&SEC[sc]?`<span class="bd">${SEC[sc]}</span>`:'';
const cLabel=c=>c.name+(isAdmin()&&c.section?' · '+SEC[c.section]:'');
function toast(m){const t=document.getElementById('t');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',3000)}
const ok=r=>{if(r.error){toast(r.error.code==='23505'?'ده متسجّل قبل كده (مكرر)':'حصل خطأ: '+r.error.message);return false}return true};
const EMAIL_DOMAIN='khedma.app';
function normPhone(raw){
  let d=String(raw||'').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-0x660).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-0x6f0).replace(/\D/g,'');
  if(d.startsWith('0020'))d='0'+d.slice(4);else if(d.startsWith('20')&&d.length===12)d='0'+d.slice(2);else if(d.length===10&&d[0]==='1')d='0'+d;
  return /^01[0125]\d{8}$/.test(d)?d:null;
}
/* فحص بيانات المخدوم الجديد (بيتطبّق على الإضافة والاستيراد، مش على تعديل المخدومين القدام) */
const nameParts=n=>String(n||'').trim().split(/\s+/).filter(Boolean),isQuadName=n=>nameParts(n).length>=4,isDuoName=n=>nameParts(n).length>=2;
const QUAD_MSG='الاسم لازم يكون رباعي (4 كلمات على الأقل)',DUO_MSG='الاسم لازم يكون ثنائي (كلمتين على الأقل)',PH_MSG='لازم موبايل مصري 11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015';
function checkNewServee(o){
  const e=[],c={},t=x=>String(x==null?'':x).trim(),nm=nameParts(o.name).join(' ');
  if(!nm)e.push('اكتب اسم المخدوم');else if(!isDuoName(nm))e.push(DUO_MSG);
  c.full_name=nm;
  if(!o.class_id)e.push('اختار الفصل');c.class_id=o.class_id||null;
  c.servant_id=o.servant_id||null;
  const ph=(raw,label)=>{const x=t(raw);if(!x)return null;const q=normPhone(x);if(!q)e.push(label+' غلط: '+PH_MSG);return q};
  c.phone=ph(o.phone,'رقم هاتف المخدوم');c.father_phone=ph(o.father_phone,'رقم هاتف الأب');c.mother_phone=ph(o.mother_phone,'رقم هاتف الأم');
  const bd=t(o.birth_date);
  if(bd&&(!/^\d{4}-\d{2}-\d{2}$/.test(bd)||isNaN(Date.parse(bd))||bd>new Date().toISOString().slice(0,10)||bd<'1980-01-01'))e.push('تاريخ الميلاد مش منطقي');
  c.birth_date=bd||null;
  ['address','school','confession_father'].forEach(k=>{c[k]=t(o[k])||null});
  c.notes=t(o.notes)||null;
  return{errors:e,clean:c};
}
const errToast=e=>e[0]+(e.length>1?' (+'+(e.length-1)+' كمان)':'');
const toEmail=x=>{if(x.includes('@'))return x;const p=normPhone(x);return p?p+'@'+EMAIL_DOMAIN:null};
async function fn(body,name='create-user'){
  const {data,error}=await sb.functions.invoke(name,{body});
  if(error){let m=error.message;try{const j=await error.context.json();if(j.error)m=j.error}catch(_){}return{error:m}}
  return data;
}
async function fetchAll(mk){let out=[],f=0;for(;;){const r=await mk().range(f,f+999);if(r.error)return r;out=out.concat(r.data||[]);if(!r.data||r.data.length<1000)return{data:out,error:null};f+=1000}}
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
S.sec=(()=>{try{const x=localStorage.getItem('khedma_sec');return x==='boys'||x==='girls'?x:''}catch(_){return ''}})();S.all=null;S.sq='';S.sfc='';S.ssec='';S.sso=null;S.sed=null;S.date=today();S.pd=today();S.photos={};S.att=[];S.sa=[];S.lp=[];S.mk='meeting';S.matt=[];S.sma=[];S.mah=[];S.mhist=[];
const av=(s,z=44)=>{const u=S.photos[s.id];return u?`<img class="av" src="${u}" alt="" loading="lazy" decoding="async" style="width:${z}px;height:${z}px">`:`<span class="av"${s.photo_path?` data-av="${s.id}" data-z="${z}"`:''} style="width:${z}px;height:${z}px;font-size:${Math.round(z/2.4)}px">${esc((s.full_name||'؟').trim().charAt(0))}</span>`};
function qrImg(code){if(!code)return'';const q=qrcode(0,'M');q.addData(code);q.make();return `<img src="${q.createDataURL(4,4)}" alt="QR">`}
const rpcErr=e=>({NOT_FOUND:'الكود ده مش معروف',FORBIDDEN:'المخدوم ده مش في فصلك',INACTIVE:'المخدوم ده موقوف',BAD_DATE:'التاريخ ده في المستقبل',BAD_STATUS:'حالة غير صحيحة',BAD_TITLE:'اكتب عنوان الإعلان',BAD_SECTION:'اختار القسم',BAD_SCOPE:'نطاق غير صحيح',BAD_POINTS:'عدد النقاط غير مسموح (من 1 لـ 50)',BAD_COMP:'المسابقة دي مش لفصل المخدوم ده'}[e.message]||e.message);
async function loadAtt(){let r=await sb.from('attendance_days').select('servee_id,status,note').eq('att_date',S.date);if(r.error)r=await sb.from('attendance_days').select('servee_id,status').eq('att_date',S.date);if(ok(r)){S.att=fSv(r.data||[]);cachePatch('ah',S.date,r.data||[])}if(S.ah!==null){S.ah=S.ah.filter(x=>x.att_date!==S.date).concat(S.att.map(a=>({servee_id:a.servee_id,att_date:S.date,status:a.status})));S._cms=null}await loadMassAtt()}
async function loadMassAtt(){const r=await sb.from('mass_attendance').select('servee_id,status,note').eq('att_date',S.date);S.matt=r.error?[]:fSv(r.data||[]);if(!r.error)cachePatch('mh',S.date,r.data||[]);S.mah=(S.mah||[]).filter(x=>x.att_date!==S.date).concat(S.matt.map(a=>({servee_id:a.servee_id,att_date:S.date,status:a.status})))}
/* الصور: بنوقّع روابط الصور المصغّرة للي ظاهر على الشاشة بس (مش لكل المخدومين مع كل فتحة) */
const thumbOf=p=>String(p).replace(/\.jpg$/i,'_t.jpg');
async function signList(L,bucket){
  if(!L.length)return;
  const bk=sb.storage.from(bucket),tp=L.map(x=>thumbOf(x.photo_path)),got=new Map();
  const r=await bk.createSignedUrls(tp,3600);(r.data||[]).forEach(d=>{if(d&&d.signedUrl)got.set(d.path,d.signedUrl)});
  const miss=[];
  L.forEach((x,i)=>{const u=got.get(tp[i]);if(u)S.photos[x.id]=u;else miss.push(x)});
  if(miss.length){const r2=await bk.createSignedUrls(miss.map(x=>x.photo_path),3600),g2=new Map();(r2.data||[]).forEach(d=>{if(d&&d.signedUrl)g2.set(d.path,d.signedUrl)});miss.forEach(x=>{const u=g2.get(x.photo_path);if(u)S.photos[x.id]=u})}
}
async function loadPhotos(){
  const keep=S.photos||{},sv=new Set((S.servees||[]).map(x=>x.id));S.photos={};
  for(const id in keep)if(sv.has(id))S.photos[id]=keep[id];
  const seen=new Set(),pp=[S.p].concat(S.profiles||[]).filter(x=>x&&x.photo_path&&!seen.has(x.id)&&seen.add(x.id));
  const parent=S.p&&S.p.role==='parent';
  await Promise.all([signList(pp,'servant-photos'),parent?signList((S.servees||[]).filter(x=>x.photo_path),'servee-photos'):null]);
}
async function hydratePhotos(){
  if(!S.p||S.p.role==='parent'||S._phBusy)return;
  const els=[...document.querySelectorAll('span.av[data-av]')];if(!els.length)return;
  const sv=new Map((S.servees||[]).map(x=>[x.id,x])),need=[],seen=new Set(),F=S.phFail=S.phFail||new Set();
  els.forEach(e=>{const x=sv.get(e.dataset.av);if(x&&x.photo_path&&!S.photos[x.id]&&!F.has(x.id)&&!seen.has(x.id)){seen.add(x.id);need.push(x)}});
  if(!need.length)return;
  S._phBusy=true;
  try{for(let i=0;i<need.length;i+=100)await signList(need.slice(i,i+100),'servee-photos')}catch(_){}
  need.forEach(x=>{if(!S.photos[x.id])F.add(x.id)});S._phBusy=false;
  document.querySelectorAll('span.av[data-av]').forEach(e=>{const x=sv.get(e.dataset.av);if(x&&S.photos[x.id])e.outerHTML=av(x,+e.dataset.z||44)});
}
const acid=()=>S.classes.some(c=>c.id===S.ac)?S.ac:(S.classes[0]||{}).id;
/* حضور المخدومين: اختيار «كل الفصول» */
/* الخادم يسجّل حضور أي مخدوم في أي فصل: aCl/aSv = كل الفصول/المخدومين (للخادم)، وS.classes/S.servees = فصوله هو بس */
const aCl=()=>S.allCl||S.classes,aSv=()=>S.allSv||S.servees;
const attAcid=()=>{const L=aCl();return L.some(c=>c.id===S.ac)?S.ac:(S.classes[0]||L[0]||{}).id};
const attAll=()=>S.ac==='all'&&aCl().length>1;
const attCid=()=>attAll()?'all':attAcid();
const attServees=cid=>cid==='all'?aSv().filter(x=>x.active&&x.class_id).sort((a,b)=>String(cname(a.class_id)).localeCompare(String(cname(b.class_id)),'ar')||String(a.full_name||'').localeCompare(String(b.full_name||''),'ar')):aSv().filter(x=>x.class_id===cid&&x.active);
const clsTag=(x,cid)=>cid==='all'?`<small>${esc(cname(x.class_id))}</small>`:'';
const opts=(a,l,sel)=>a.map(x=>`<option value="${x.id}"${x.id===sel?' selected':''}>${esc(l(x))}</option>`).join('');
/* ===== نظام التصميم الموحد: مكوّنات مشتركة (النص اللي بيتبعت ليها لازم يكون متعمل له escape) ===== */
const uiHead=(t,o={})=>`<div class="ah"><div class="ah-t"><b>${t}</b>${o.n!==undefined&&o.n!==null?`<span class="ah-n">${o.n}${o.nl?`<small>${o.nl}</small>`:''}</span>`:''}${o.act||''}</div>${o.sub?`<div class="ah-s">${o.sub}</div>`:''}${o.prog!==undefined&&o.prog!==null?`<div class="ah-p" role="progressbar" aria-valuenow="${o.prog}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(0,Math.min(100,o.prog))}%"></i></div>`:''}</div><!--/ah-->`;
const uiTabs=(items,cur,a,cls='')=>`<div class="tb${cls?' '+cls:''}" role="tablist">${items.map(([k,n])=>`<button role="tab" data-a="${a}" data-id="${k}" class="${k===cur?'on':''}" aria-selected="${k===cur}">${n}</button>`).join('')}</div>`;
const uiChips=(items,cur,a)=>`<div class="chs" role="group">${items.map(([k,n,c])=>`<button class="chp${k===cur?' on':''}" data-a="${a}" data-id="${esc(k)}" aria-pressed="${k===cur}">${esc(n)}${c!==undefined&&c!==null?`<i>${c}</i>`:''}</button>`).join('')}</div>`;
const uiSet=(k,items,cur)=>uiChips(items.map(([v,n,c])=>[k+'|'+v,n,c]),k+'|'+(cur??''),'chip');
const uiFab=(a,label,id='')=>`<button class="fab" data-a="${a}"${id?` data-id="${id}"`:''} aria-label="${label}" title="${label}">＋</button>`;
/* الشيت السفلي: S.bs={k,id} وكل نوع ليه دالة بترجّع {t:العنوان,h:المحتوى} أو null */
const BS={};
const bsOpen=(k,id)=>{S.bs={k,id:id||''};paint();if(k==='find')setTimeout(()=>{const g=document.getElementById('gf');if(g)g.focus()},30)};
function bsHtml(){
  if(!S.bs)return '';const f=BS[S.bs.k],o=f&&f(S.bs.id);
  if(!o){S.bs=null;return ''}
  return `<div class="sheet-bg" data-a="bsX"></div><div class="sheet bs" role="dialog" aria-modal="true" aria-label="${esc(o.t)}"><div class="sheet-h"><b>${esc(o.t)}</b><button data-a="bsX" aria-label="إغلاق">✕</button></div>${o.h}</div>`;
}

function login(){
  app.innerHTML=`<main class="card login"><img src="logo.png" alt="كاتدرائية الشهيد العظيم مار مينا" style="width:100%;height:auto;display:block;margin-bottom:12px"><h1>خدمة إعدادي</h1><p>سجّل دخولك للمتابعة</p>
  <input id="em" type="text" inputmode="tel" placeholder="رقم التليفون" autocomplete="username" dir="ltr">
  <input id="pw" type="password" placeholder="الباسورد" autocomplete="current-password" dir="ltr">
  <button class="p" data-a="login">دخول</button><p class="err" id="err"></p></main>`;
}
function pwScreen(){
  app.innerHTML=`<main class="card login"><h1>غيّر الباسورد</h1><p>ده أول دخول ليك. اختار باسورد جديد تفتكره.</p>
  <input id="n1" type="password" placeholder="الباسورد الجديد (8 حروف على الأقل)" autocomplete="new-password" dir="ltr">
  <input id="n2" type="password" placeholder="أكّد الباسورد" autocomplete="new-password" dir="ltr">
  <button class="p" data-a="setpw">حفظ والدخول</button><p class="err" id="err"></p><a href="#" data-a="out">خروج</a></main>`;
}
const joinTok=()=>{const m=location.hash.match(/^#join=([0-9a-fA-F]{32,128})$/);return m?m[1].toLowerCase():null};
const rnd=()=>[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join('');
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const joinWrap=h=>`<main class="card login"><img src="logo.png" alt="" style="width:100%;height:auto;display:block;margin-bottom:12px">${h}</main>`;
async function joinScreen(t){
  app.innerHTML=joinWrap('<h1>دعوة للانضمام</h1><p>بنتأكد من الدعوة...</p>');
  const x=await fn({action:'peek',token:t},'accept-invite');
  if(x.error)return app.innerHTML=joinWrap(`<h1>الدعوة مش شغّالة</h1><p class="err">${esc(x.error)}</p><a href="#" data-a="joinhome">الدخول للتطبيق</a>`);
  S.joinRole=x.role;
  const who=x.role==='secretary'?'أمين خدمة '+(SEC[x.section]||''):x.role==='parent'?'ولي أمر '+esc(x.servee_name||''):'خادم في فصل '+esc(x.class_name||'');
  app.innerHTML=joinWrap(`<h1>أهلاً بيك في خدمة إعدادي</h1><p>دعوة للانضمام كـ <b>${who}</b></p>
  <input id="jn" placeholder="الاسم (ثنائي على الأقل)"><input id="jp" type="tel" inputmode="tel" placeholder="رقم التليفون (هو اسم الدخول)" dir="ltr">
  <input id="j1" type="password" placeholder="اختار باسورد (8 حروف على الأقل)" autocomplete="new-password" dir="ltr"><input id="j2" type="password" placeholder="أكّد الباسورد" autocomplete="new-password" dir="ltr">
  <button class="p" data-a="joinGo">انضمام</button><p class="err" id="err"></p>${x.role==='servant'?'<p class="empty">بعد التسجيل، حسابك هيستنى موافقة أمين الخدمة.</p>':x.role==='parent'?'<p class="empty">بعد التسجيل هتدخل على طول وتتابع حضور ابنك.</p>':''}`);
}
async function joinGo(){
  const t=joinTok(),er=document.getElementById('err'),n=v('jn'),ph=normPhone(v('jp')),p1=document.getElementById('j1').value,p2=document.getElementById('j2').value;
  if(!t)return;
  if(!n)return er.textContent='اكتب اسمك.';
  if(S.joinRole!=='parent'&&!isDuoName(n))return er.textContent=DUO_MSG+'.';
  if(!ph)return er.textContent='رقم التليفون مش صحيح (مثال: 01012345678).';
  if(p1.length<8)return er.textContent='الباسورد لازم يكون 8 حروف على الأقل.';
  if(p1!==p2)return er.textContent='الباسورد مش متطابق.';
  const b=document.querySelector('[data-a=joinGo]');b.disabled=true;er.textContent='';
  const x=await fn({action:'accept',token:t,name:n,phone:ph,password:p1},'accept-invite');
  b.disabled=false;
  if(x.error)return er.textContent=x.error;
  history.replaceState(null,'',location.pathname);
  if(!x.pending){await sb.auth.signOut();const {error}=await sb.auth.signInWithPassword({email:ph+'@'+EMAIL_DOMAIN,password:p1});if(!error)return boot();return login()}
  app.innerHTML=joinWrap(`<h1>تم التسجيل ✅</h1><p>رقم الدخول بتاعك: <b dir="ltr">${esc(x.login)}</b></p><p>حسابك دلوقتي مستني موافقة أمين الخدمة. أول ما يوافق تقدر تدخل بنفس الرقم والباسورد اللي اخترتهم.</p><a href="#" data-a="joinhome">صفحة الدخول</a>`);
}
/* تسجيل آخر فتح للبرنامج (مرة كل 10 دقايق على الأكتر) */
let _touchAt=0;
function touchSeen(){if(!S.p||Date.now()-_touchAt<6e5)return;_touchAt=Date.now();try{Promise.resolve(sb.rpc('kh_touch')).catch(()=>{})}catch(_){}}
async function boot(){
  const jt=joinTok();if(jt)return joinScreen(jt);
  const {data:{user}}=await sb.auth.getUser();
  if(!user)return login();
  if(user.user_metadata&&user.user_metadata.must_change)return pwScreen();
  const {data:p}=await sb.from('profiles').select('*').eq('id',user.id).single();
  if(!p||!p.active){const pend=p&&p.pending;await sb.auth.signOut();login();if(pend){const e=document.getElementById('err');if(e)e.textContent='حسابك لسه مستني موافقة أمين الخدمة.'}return}
  S.p=p;
  if(p.role==='admin'||p.role==='secretary'||p.role==='servant'){await load();render()}
  else{await loadParent();app.innerHTML=head()+vParent()}
  applyNav();
  askPush();touchSeen();
}
async function loadParent(){
  const l=await sb.from('parent_links').select('servee_id').eq('parent_id',S.p.id);ok(l);
  const ids=(l.data||[]).map(x=>x.servee_id);S.hist=[];
  if(!ids.length){S.servees=[];S.classes=[];S.photos={};return}
  const r=await Promise.all([sb.from('servees').select('*').in('id',ids).order('full_name'),sb.from('classes').select('*'),sb.from('attendance_days').select('servee_id,att_date,status').in('servee_id',ids).order('att_date',{ascending:false}).limit(500)]);
  r.forEach(ok);[S.servees,S.classes,S.hist]=r.map(x=>x.data||[]);
  const mh=await sb.from('mass_attendance').select('servee_id,att_date,status').in('servee_id',ids).order('att_date',{ascending:false}).limit(300);S.mhist=mh.error?[]:(mh.data||[]);
  const pt=await sb.from('servee_points').select('servee_id,total_points').in('servee_id',ids);
  S.pts=pt.error?{}:Object.fromEntries((pt.data||[]).map(x=>[x.servee_id,x.total_points]));
  if(S.p.self_servee_id){const c=await sb.from('competitions').select('*').order('starts_on',{ascending:false});S.cmp=c.error?[]:(c.data||[]).filter(k=>!k.class_id||(S.servees[0]&&k.class_id===S.servees[0].class_id))}
  await loadNotifs();
  await loadPhotos();
}
const fname=n=>String(n||'').trim().split(/\s+/)[0]||'';
const fdate=d=>new Date(d+'T00:00:00').toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});
function servCmpCard(){
  const td=today(),L=(S.cmp||[]).filter(c=>!c.ends_on||c.ends_on>=td);
  if(!L.length)return '';
  return `<div class="card"><h2>المسابقات</h2>${L.map(c=>`<div class="row"><div>${esc(c.title||c.name||'مسابقة')}<small>${c.starts_on?'من '+fdate(c.starts_on):''}${c.ends_on?' · لحد '+fdate(c.ends_on):''}</small></div></div>`).join('')||'<div class="empty">مفيش مسابقات مفتوحة دلوقتي.</div>'}</div>`;
}
function vParent(){
  const me=!!S.p.self_servee_id;
  if(!S.servees.length)return `<main>${S.pbell?vNotif():''}<div class="card"><h2>أهلاً ${esc(fname(S.p.full_name))}</h2><div class="empty">${me?'حسابك لسه مش مربوط بملفك. كلّم أبونا.':'لسه مفيش ابن مربوط بحسابك. كلّم أبونا يربطه.'}</div></div></main>`;
  return `<main>${uiHead('أهلاً '+esc(fname(S.p.full_name)))}${S.pbell?vNotif():''}<h2 style="margin:0 0 10px">${me?'حضوري':'حضور '+(S.servees.length>1?'ولادك':'ابنك')}</h2>`+S.servees.map(x=>{
    const H=S.hist.filter(h=>h.servee_id===x.id),P=H.filter(h=>h.status==='present').length,B=H.filter(h=>h.status==='absent').length,E=H.filter(h=>h.status==='excused').length,pc=P+B?Math.round(P*100/(P+B)):0;
    return `<div class="card"><div class="who">${av(x,64)}<div><b style="font-size:18px">${esc(me?cname(x.class_id):x.full_name)}</b>${me?'':`<small>${esc(cname(x.class_id))}</small>`}</div></div>
    <div class="cnt" style="margin-top:12px"><span>حاضر ${P}</span><span>غايب ${B}</span>${E?`<span>معتذر ${E}</span>`:''}${P+B?`<span>نسبة الحضور ${pc}%</span>`:''}${(S.pts||{})[x.id]>0?`<span>النقاط ${S.pts[x.id]}</span>`:''}</div>
    ${P+B?`<div class="ah-p" style="background:#e6ebe8;margin:4px 0 10px"><i style="width:${pc}%;background:${pc>=75?'#1b7a43':pc>=50?'var(--gold)':'var(--red)'}"></i></div>`:''}
    <h2 style="margin-top:8px">آخر الأسابيع</h2>${H.length?`<div class="pfl">${H.slice(0,12).map(h=>`<span class="chip ${h.status==='present'?'ok':h.status==='excused'?'':'no'}" title="${fdate(h.att_date)}">${h.status==='present'?'✓':h.status==='excused'?'–':'✗'} ${new Date(h.att_date+'T00:00:00').toLocaleDateString('ar-EG',{day:'numeric',month:'numeric'})}</span>`).join('')}</div><p class="empty" style="padding:4px 0 0;font-size:12.5px">✓ حاضر · ✗ غايب · – معتذر</p>`:'<div class="empty">لسه مفيش حضور متسجّل.</div>'}${parentMassBlock(x)}</div>`}).join('')+(me?servCmpCard():'')+`</main>`;
}
const unread=()=>(S.nt||[]).filter(n=>!n.is_read).length;
/* الهيدر العام: بحث · الجرس · حسابي (فيه فحص الإشعارات والخروج) */
const head=()=>`<header class="${S.p.role==='parent'?'hp':''}"><b>خدمة إعدادي</b><span class="hd-a">${S.p.role!=='parent'?'<button class="hb" data-a="bs" data-id="find" aria-label="بحث عن مخدوم أو خادم" title="بحث">🔎</button>':''}<button class="hb" data-a="bell" aria-label="الإشعارات${unread()?' ('+unread()+' جديد)':''}" title="الإشعارات">🔔${unread()?`<b class="hn-n">${unread()}</b>`:''}</button><button class="hb" data-a="bs" data-id="acct" aria-label="حسابي" title="${esc(S.p.full_name||'')}">👤<i id="pdot" class="hdot" style="background:${S.pushSt==='on'?'#3ecf8e':S.pushSt?'#ff6b5e':'#999'}"></i></button></span></header>${secBar()}`;
BS.acct=()=>({t:S.p.full_name||'حسابي',h:`<div class="lst"><div class="r2">${av(S.p)}<div class="m"><span class="t">${esc(S.p.full_name||'')}</span><span class="u">${esc(roleLabel(S.p))}</span></div></div></div>
  <div class="sact"><button data-a="bell">🔔 الإشعارات${unread()?' ('+unread()+' جديد)':''}</button><button data-a="diag">🩺 فحص الإشعارات على الجهاز ده <small style="margin-inline-start:auto;color:${S.pushSt==='on'?'#1b7a43':'var(--red)'}">${S.pushSt==='on'?'شغّالة':S.pushSt?'مش شغّالة':''}</small></button></div>
  <div class="sdel"><button data-a="out">⎋ تسجيل الخروج من الجهاز ده</button></div>`});
/* بحث عام: أي مخدوم أو خادم من أي شاشة */
BS.find=()=>({t:'بحث',h:`<input id="gf" type="search" data-a="gfind" placeholder="🔎 اكتب اسم أو تليفون..." autocomplete="off" aria-label="بحث"><div id="gfres"><p class="empty">اكتب حرفين على الأقل.</p></div>`});
function gFind(q){
  const k=nz(q),ph=String(q||'').trim();if(k.length<2)return '<p class="empty">اكتب حرفين على الأقل.</p>';
  const hit=(n,p)=>nz(n).includes(k)||(ph.length>=4&&String(p||'').includes(ph));
  const sv=S.servees.filter(x=>hit(x.full_name,x.phone)).slice(0,15);
  const st=canManage()?S.profiles.filter(p=>p.role!=='admin'&&hit(p.full_name,p.phone)).slice(0,10):[];
  return (sv.length?`<div class="gh">المخدومين <small>${sv.length}</small></div><div class="lst">${sv.map(x=>`<div class="r2 tap ${x.active?'':'off'}" data-a="pf" data-id="${x.id}" role="button" tabindex="0">${av(x)}<div class="m"><span class="t">${esc(x.full_name)}</span><span class="u">${esc(cname(x.class_id))}${x.active?'':' · مؤرشف'}</span></div><span class="go">‹</span></div>`).join('')}</div>`:'')
   +(st.length?`<div class="gh">الحسابات <small>${st.length}</small></div><div class="lst">${st.map(p=>`<div class="r2 tap" data-a="gfStaff" data-id="${p.id}" role="button" tabindex="0">${av(p)}<div class="m"><span class="t">${esc(p.full_name||'بدون اسم')}</span><span class="u">${esc(roleLabel(p))}</span></div><span class="go">‹</span></div>`).join('')}</div>`:'')
   ||'<p class="empty">مفيش نتيجة.</p>';
}
app.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='gf'){const r=document.getElementById('gfres');if(r)r.innerHTML=gFind(t.value)}});
/* toast فيه «تراجع» */
function toastUndo(m,fn){const t=document.getElementById('t');t.textContent=m+' ';const b=document.createElement('button');b.className='undo';b.textContent='↩️ تراجع';b.addEventListener('click',async()=>{t.style.display='none';clearTimeout(toast.h);try{await fn()}catch(_){toast('معرفتش أتراجع')}});t.appendChild(b);t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',7000)}
async function load(){
  if(canManage()){await loadAdmin();if(isAdmin())await loadSettings()}
  else{
    const r=await Promise.all([sb.from('classes').select('*').order('created_at'),loadServees(),sb.from('class_servants').select('*')]);
    r.forEach(ok);[S.classes,S.servees,S.cs]=r.map(x=>x.data||[]);S.profiles=[];S.pl=[];
    /* الخادم بيشوف كل الفصول والمخدومين للحضور؛ باقي الشاشات («فصلي»...) على فصوله بس */
    S.allCl=S.classes;S.allSv=S.servees;
    const mine=new Set((S.cs||[]).filter(x=>x.servant_id===S.p.id).map(x=>x.class_id));
    /* الفصول اللي الخادم يقدر يسجّل فيها حضور: حسب «صلاحية تسجيل الحضور» في الإعدادات
       class = فصوله بس · section = كل فصول قسمه (الافتراضي) · all = أي فصل في الخدمة. السيرفر بيطبّق نفس القاعدة (ملف 50) */
    await loadSettings();
    const sc=S.attScope,mySecs=new Set([S.p.section,...S.allCl.filter(c=>mine.has(c.id)).map(c=>c.section)].filter(Boolean));
    if(sc==='class')S.allCl=S.allCl.filter(c=>mine.has(c.id));
    else if(sc!=='all'&&mySecs.size)S.allCl=S.allCl.filter(c=>mySecs.has(c.section)||mine.has(c.id));
    {const clIds=new Set(S.allCl.map(c=>c.id));S.allSv=S.allSv.filter(x=>clIds.has(x.class_id))}
    S.classes=S.allCl.filter(c=>mine.has(c.id));S.servees=S.allSv.filter(x=>mine.has(x.class_id));
  }
  S.inv=[];if(canManage()){const ri=await sb.from('invites').select('*').order('created_at',{ascending:false});S.inv=ri.error?[]:(ri.data||[]).filter(i=>!secOn()||!i.section||i.section===S.sec)}
  S.ah=null;S.fu=null;S.ahDays=0;S.mahDays=0;S.mah=[];S._cms=null;S.phFail=new Set();
  await Promise.all([loadAtt(),loadPhotos(),loadExtra()]);
  if(!canManage())await loadMates();
}
/* إعدادات عامة (جدول app_settings من ملف 50). لو الملف ما اتشغّلش بنكمّل بالافتراضي */
async function loadSettings(){
  const r=await sb.from('app_settings').select('key,value');
  S.setErr=r.error?r.error.message:'';const m=Object.fromEntries((r.data||[]).map(x=>[x.key,x.value]));
  S.attScope=['class','section','all'].includes(m.att_scope)?m.att_scope:'section';
}
async function loadExtra(){
  const d0=ago(90);
  let [A,M]=await Promise.all([packedLoad('sa','kh_srv_packed',90,'servant_id'),packedLoad('sma','kh_srvmass_packed',90,'servant_id')]);
  const [a,b,c]=await Promise.all([A?null:sb.from('servant_attendance').select('servant_id,att_date,status').gte('att_date',d0),sb.from('lesson_prep').select('*').order('prep_date',{ascending:false}).limit(200),M?null:sb.from('servant_mass_attendance').select('servant_id,att_date,status').gte('att_date',d0)]);
  S.sa=A||(a.error?[]:(a.data||[]));S.lp=b.error?[]:(b.data||[]);S.sma=M||(c.error?[]:(c.data||[]));
  if(secOn()){const pu=new Set(S.profiles.map(q=>q.id)),cu=new Set(S.classes.map(c=>c.id));S.sa=S.sa.filter(x=>pu.has(x.servant_id));S.sma=S.sma.filter(x=>pu.has(x.servant_id));S.lp=S.lp.filter(x=>cu.has(x.class_id))}
  await loadDuty();
  await loadNotifs();
}
async function loadAdmin(){
  const r=await Promise.all([sb.from('classes').select('*').order('created_at'),loadServees(),sb.from('profiles').select('*').order('full_name'),sb.from('class_servants').select('*'),sb.from('parent_links').select('*')]);
  r.forEach(ok);
  [S.classes,S.servees,S.profiles,S.cs,S.pl]=r.map(x=>x.data||[]);
  {const sp=new Map(S.profiles.filter(p=>p.self_servee_id).map(p=>[p.id,p.self_servee_id]));if(sp.size)S.pl=S.pl.filter(l=>sp.get(l.parent_id)!==l.servee_id)}
  S.all={classes:S.classes,servees:S.servees,profiles:S.profiles,cs:S.cs,pl:S.pl};applySec();
}
/* ===== مبدّل القسم لأبونا: الكل / بنين / بنات (الفلترة في التطبيق بعد التحميل) ===== */
const secOn=()=>isAdmin()&&!!S.sec;
function clearStale(){
  const has=id=>S.classes.some(c=>c.id===id);
  if(S.sfc&&S.sfc!=='_none'&&!has(S.sfc))S.sfc='';
  if(S.f&&!has(S.f))S.f='';if(S.rc&&!has(S.rc))S.rc='';if(S.ac&&S.ac!=='all'&&!has(S.ac))S.ac=null;
  S.ssec='';S.sf='';
}
function applySec(){
  const A=S.all;if(!A)return;
  const sec=isAdmin()?S.sec:'';
  if(!sec){S.classes=A.classes;S.servees=A.servees;S.profiles=A.profiles;S.cs=A.cs;S.pl=A.pl;clearStale();return}
  const cl=A.classes.filter(c=>c.section===sec),cid=new Set(cl.map(c=>c.id)),
    sv=A.servees.filter(x=>x.section===sec||cid.has(x.class_id)||(!x.section&&!x.class_id)),sid=new Set(sv.map(x=>x.id)),
    cs=A.cs.filter(x=>cid.has(x.class_id)),csu=new Set(cs.map(x=>x.servant_id)),anyCs=new Set(A.cs.map(x=>x.servant_id)),
    pl=A.pl.filter(x=>sid.has(x.servee_id)),plu=new Set(pl.map(x=>x.parent_id));
  S.classes=cl;S.servees=sv;S.cs=cs;S.pl=pl;
  S.profiles=A.profiles.filter(q=>q.role==='admin'||(q.role==='secretary'?q.section===sec:q.role==='servant'?(q.section===sec||csu.has(q.id)||(!q.section&&!anyCs.has(q.id))):(plu.has(q.id)||(q.pending&&!q.active&&!q.section))));
  clearStale();
}
const fSv=rows=>{if(!secOn())return rows;const ids=new Set(S.servees.map(x=>x.id));return rows.filter(r=>ids.has(r.servee_id))};
function secBar(){
  if(!isAdmin())return'';
  return `<div class="secbar" role="group" aria-label="القسم">${[['','👥 الكل'],['boys','👦 بنين'],['girls','👧 بنات']].map(([k,n])=>`<button class="s${S.sec===k?' on':''}" data-a="sec" data-id="${k}" aria-pressed="${S.sec===k}">${n}</button>`).join('')}</div>`;
}

const cname=id=>{const c=aCl().find(c=>c.id===id);return c?cLabel(c):'بدون فصل'};
const pname=id=>(S.profiles.find(c=>c.id===id)||{}).full_name||'؟';
const sname=id=>(S.servees.find(c=>c.id===id)||{}).full_name||'؟';

const NAVIC={home:'🏠',mycls:'🧑‍🏫',mysv:'🧒',mypr:'👪',classes:'🏫',servees:'🧒',srv:'🤝',people:'👥',add:'➕',inv:'💬',att:'✅',sat:'🙋',prep:'📖',follow:'📞',spec:'💛',secatt:'🧑‍💼',comp:'🏆',ann:'📢',msg:'✉️',pst:'📡',set:'⚙️',rep:'📊',ana:'📈',audit:'🛡️',notif:'🔔',duty:'🗓️',bday:'🎂'};
function render(){
  S._dirty=false;
  const adm=canManage();
  if(S.cards)return app.innerHTML=head()+vCards();
  if(S.pf)return app.innerHTML=head()+vProfile();
  if(!adm&&!['mycls','mysv','mypr','att','prep','sat','duty','follow','spec','bday','comp','notif','msg'].includes(S.tab))S.tab='mycls';
  if(S.tab==='servees'&&S.fu===null&&!S._fup){S._fup=1;loadFu().then(()=>{S._fup=0;render()}).catch(()=>{S._fup=0;S.fu=[]})}
  if(S.p&&S.p.role!=='parent'){const hd=HIST_TABS[S.tab];
    if(hd&&(S.ah===null||(S.ahDays||0)<hd)&&!S._hp)ensureHist(hd).then(()=>render());
    if(MASS_TABS.has(S.tab)&&(S.mahDays||0)<90&&!S._mp)ensureMass().then(()=>render())}
  const T=adm?[['home','الرئيسية'],['classes','الفصول'],['servees','المخدومين'],['srv','الخدام'],['people','المستخدمين'+(S.profiles.some(p=>p.pending&&!p.active)?' ('+S.profiles.filter(p=>p.pending&&!p.active).length+')':'')],['add','مستخدم جديد'],['inv','دعوات واتساب'],['att','حضور المخدومين'],['sat','حضور الخدام'],['secatt','حضور الأمناء'],['duty','توزيعة الأسبوع'+dutyBadge()],['prep','تحضير الدرس'],['follow','الافتقاد'],['spec','الحالات الخاصة'],['bday','أعياد الميلاد'+bdBadge()],['comp','المسابقات'],['ann','الإعلانات'],['msg','الرسائل'],['pst','حالة الإشعارات'],['ana','التحليلات'],['rep','التقارير']].concat(isAdmin()?[['audit','السجل'],['set','الإعدادات']]:[]):[['mycls','فصلي'],['duty','توزيعتي'+dutyBadge()],['mysv','المخدومين'],['mypr','أولياء الأمور'],['att','حضور المخدومين'],['prep','تحضير الدرس'],['follow','الافتقاد'],['spec','الحالات الخاصة'],['bday','أعياد الميلاد'+bdBadge()],['comp','المسابقات'],['msg','الرسائل'],['sat','حضوري']];
  const nm=Object.fromEntries(T),has=k=>k in nm;S._T=new Set(T.map(x=>x[0]));
  /* الشريط السفلي: أكتر حاجات بتتعمل كل أسبوع (الحضور والافتقاد والمخدومين). الفصول والتحليلات في «المزيد» */
  const PRI=(adm?['home','att','follow','servees']:['mycls','att','follow','duty']).filter(has);
  let GR=(adm?[['الأساسي',['home','classes','servees','srv']],['الحضور والمتابعة',['att','sat','secatt','follow','spec','bday','prep','duty','ana','rep']],['التواصل والنشاط',['msg','ann','comp','pst']],['الإدارة',['people','add','inv','audit','set']]]:[['خدمتي',['mycls','mysv','mypr','duty']],['الحضور والمتابعة',['att','sat','prep','follow','spec','bday']],['التواصل والنشاط',['msg','comp']]]).map(([t,ks])=>[t,ks.filter(has)]);
  const seen=new Set(GR.flatMap(g=>g[1])),rest=T.map(x=>x[0]).filter(k=>!seen.has(k));if(rest.length)GR.push(['أخرى',rest]);GR=GR.filter(g=>g[1].length);
  const hid=T.map(x=>x[0]).filter(k=>!PRI.includes(k)),moreDot=hid.some(k=>/[(⚠]/.test(nm[k]));
  const nb=k=>`<button data-a="tab" data-id="${k}" class="${S.tab===k?'on':''}"><i aria-hidden="true">${NAVIC[k]||'•'}</i><span>${nm[k]}</span></button>`;
  const sheet=S.more?`<div class="sheet-bg" data-a="moreX"></div><div class="sheet" data-more role="dialog" aria-modal="true" aria-label="كل الصفحات"><div class="sheet-h"><b>كل الصفحات</b><button data-a="moreX" aria-label="إغلاق">✕</button></div>${GR.map(([t,ks])=>`<h4>${t}</h4><div class="sg">${ks.map(nb).join('')}</div>`).join('')}</div>`:'';
  const VW={mycls:vMyClass,mysv:vMyServees,mypr:vMyParents,classes:vClasses,servees:vServees,srv:vSrv,people:vPeople,add:vAdd,inv:vInv,att:vAtt,sat:vSat,duty:vDuty,prep:vPrep,home:vHome,ana:vAna,audit:vAudit,follow:vFollow,spec:vSpec,secatt:vSecAtt,rep:vRep,notif:vNotif,comp:vComp,ann:vAnn,msg:vMsg,pst:vPst,set:vSet,bday:vBday};
  /* كل شاشة ليها هيدر ثابت: لو الشاشة ما عملتش هيدرها، بيتعمل لها واحد باسم التبويب */
  const tt=k=>String(nm[k]||'').replace(/\s*[(⚠].*$/,'').trim(),dn=S.tab==='duty'?(dutyBadge().match(/\d+/)||[''])[0]:'';
  const vw=String(VW[S.tab]()),body=vw.startsWith('<div class="ah"')?vw.replace('<!--/ah-->',()=>parCredCard()):uiHead(esc(tt(S.tab)),dn?{n:dn,nl:canManage()?'اعتذارات':'مهام مفتوحة'}:{})+parCredCard()+vw;
  app.innerHTML=head()+`<main>${body}</main><nav class="bn">${PRI.map(nb).join('')}<button data-a="more" class="${S.more||hid.includes(S.tab)?'on':''}"><i aria-hidden="true">☰</i><span>المزيد${moreDot?' <b class="dotb"></b>':''}</span></button></nav>${sheet}${S.more?'':bsHtml()}`;
}
/* ===== تبويب أعياد الميلاد: مين عيد ميلاده قريب + تهنئة واتساب جاهزة (للمخدوم أو لولي أمره) ===== */
const BD_P=[['today','النهارده',0],['week','الأسبوع',7],['month','الشهر',30],['year','السنة',366]];
const bdAll=()=>S.servees.filter(x=>x.active&&x.birth_date).map(x=>({x,...nextBday(x.birth_date)}));
function bdBadge(){try{const n=bdAll().filter(o=>o.days===0).length;return n?' ('+n+')':''}catch(_){return''}}
function vBday(){
  const per=S.bdp||'month',lim=(BD_P.find(p=>p[0]===per)||BD_P[2])[2],cid=S.bdc||'';
  const classes=(S.classes||[]).filter(c=>S.servees.some(x=>x.class_id===c.id&&x.active&&x.birth_date));
  let L=bdAll().filter(o=>o.days<=lim&&(!cid||o.x.class_id===cid)).sort((a,b)=>a.days-b.days||a.x.full_name.localeCompare(b.x.full_name,'ar'));
  const noBd=S.servees.filter(x=>x.active&&!x.birth_date&&(!cid||x.class_id===cid)).length;
  const when=o=>o.days===0?'النهارده 🎉':o.days===1?'بكرة':'بعد '+o.days+' يوم',
    dt=o=>o.date.toLocaleDateString('ar-EG',{day:'numeric',month:'long'}),
    age=o=>o.date.getFullYear()-Number(o.x.birth_date.slice(0,4));
  const row=o=>{const x=o.x,pph=x.father_phone||x.mother_phone,kid=normPhone(x.phone||''),par=normPhone(pph||'');
    const wk=kid?`<a class="s" target="_blank" rel="noopener" style="${LK}" href="${waUrl(kid,MSG.bd(x))}">🎂 واتساب له</a>`:'';
    const wp=par?`<a class="s" target="_blank" rel="noopener" style="${LK}" href="${waUrl(par,MSGP.bd(x))}">💬 واتساب للأهل</a>`:'';
    return `<div class="row"><div class="who">${av(x,40)}<div>${esc(x.full_name)}<small>${esc(cname(x.class_id))} · ${dt(o)} · هيكمّل ${age(o)} سنة · <b>${when(o)}</b></small></div></div><div class="acts">${wk}${wp}${!kid&&!par?'<span class="empty" style="margin:0">مفيش رقم</span>':''}</div></div>`};
  const chips=`<div class="seg">${BD_P.map(([k,n])=>`<button data-a="bdp" data-id="${k}" class="${per===k?'on':''}">${n}</button>`).join('')}</div>`;
  const sel=classes.length>1?uiSet('bdc',[['','كل الفصول']].concat(classes.map(c=>[c.id,cLabel(c)])),cid||''):'';
  return `<div class="card"><h2>🎂 أعياد الميلاد (${L.length})</h2>${chips}${sel}</div>
  <div class="card">${L.map(row).join('')||'<div class="empty">مفيش أعياد ميلاد في الفترة دي.</div>'}</div>
  ${noBd?`<div class="card"><div class="empty">${noBd} مخدوم ملوش تاريخ ميلاد متسجّل، فمش بيظهروا هنا.</div></div>`:''}`;
}
const clsRow=c=>{const n=S.servees.filter(s=>s.class_id===c.id&&s.active).length,u=S.servees.filter(s=>s.class_id===c.id&&s.active&&!s.servant_id).length,o=S.cso===c.id;
  return `<div class="r2"><div class="m tap" data-a="classOpen" data-id="${c.id}" role="button" tabindex="0" aria-expanded="${o}"><span class="t">${esc(c.name)}${badge(c.section)}</span><span class="u">${c.stage?esc(c.stage)+' · ':''}${n} مخدوم${u?' (منهم '+u+' من غير خادم معيّن)':''} · ${S.cs.filter(x=>x.class_id===c.id).length} خادم${clsStat(c)}</span></div><span class="go" aria-hidden="true">${o?'▴':'▾'}</span><button class="ib" data-a="editClass" data-id="${c.id}" aria-label="تعديل ${esc(c.name)}" title="تعديل">⚙️</button></div>${o?`<div class="cdet">${classDetail(c)}</div>`:''}`};
const clsStat=c=>{const n=S.cs.filter(x=>x.class_id===c.id).length,ms=S.ah===null?null:(S._cms||(S._cms=meetStats(56))),p=ms?clsLast(ms,c.id):null;
  return (p===null?'':' · آخر حضور '+p+'%')+(n===0?' <span class="tag r">مفيش خدام</span>':n===1?' <span class="tag">خادم واحد بس</span>':'')+(p!==null&&p<55?' <span class="tag r">حضور منخفض</span>':'')};
function clsGrouped(){
  S._cms=null;const by={};S.classes.slice().sort(clsSort).forEach(c=>(by[gradeKey(c)]=by[gradeKey(c)]||[]).push(c));
  return ['1','2','3','0'].filter(g=>by[g]).map(g=>{const cl=by[g],sv=cl.reduce((n,c)=>n+S.servees.filter(x=>x.class_id===c.id&&x.active).length,0),sr=new Set(S.cs.filter(x=>cl.some(c=>c.id===x.class_id)).map(x=>x.servant_id)).size;
    return `<div class="gh">${GR_NAME[g]} <small>${cl.length} فصول · ${sv} مخدوم · ${sr} خادم</small></div><div class="lst">${cl.map(clsRow).join('')}</div>`}).join('')||'<div class="card"><div class="empty">لسه مفيش فصول. أضف أول فصل من زرار ＋.</div></div>';
}
/* تعديل الفصل في شيت: حفظ · ترقية · والحذف لوحده تحت */
BS.cls=()=>{
  const ec=S.classes.find(c=>c.id===S.edc);if(!ec)return null;
  return{t:'تعديل: '+ec.name,h:`<div class="card"><input id="ecn" value="${esc(ec.name)}" placeholder="اسم الفصل" aria-label="اسم الفصل"><input id="ecs" value="${esc(ec.stage||'')}" placeholder="المرحلة (اختياري)" aria-label="المرحلة">${isAdmin()?`<select id="ecsec" aria-label="القسم"><option value="">اختار القسم</option><option value="boys"${ec.section==='boys'?' selected':''}>بنين</option><option value="girls"${ec.section==='girls'?' selected':''}>بنات</option></select>`:''}<button class="p" data-a="saveClass">حفظ</button></div>
  ${(()=>{const t=S.classes.filter(x=>x.id!==ec.id&&x.section===ec.section);return t.length?`<div class="card"><h2>⬆️ ترقية المخدومين</h2><small>كل مخدومين «${esc(ec.name)}» هيتنقلوا للفصل اللي تختاره.</small><select id="prto" aria-label="الفصل الجديد"><option value="">اختار الفصل الجديد</option>${opts(t,cLabel)}</select><button class="s" data-a="promoteGo" data-id="${ec.id}" style="width:100%">نقل المخدومين</button></div>`:''})()}
  <div class="sdel"><button data-a="delClass" data-id="${ec.id}">🗑 حذف الفصل</button><small>الحذف بيتطلب تأكيد، ومش هيتم لو الفصل فيه مخدومين (انقلهم أو أرشفهم الأول).</small></div>`};
};
BS.clsAdd=()=>({t:'إضافة فصل',h:`<div class="card"><input id="cn" placeholder="اسم الفصل (مثال: أولى إعدادي)" aria-label="اسم الفصل"><input id="cs" placeholder="المرحلة (اختياري)" aria-label="المرحلة">${isSec()?`<select id="csec" disabled><option>${SEC[S.p.section]}</option></select>`:`<select id="csec" aria-label="القسم"><option value="">اختار القسم</option><option value="boys"${S.sec==='boys'?' selected':''}>بنين</option><option value="girls"${S.sec==='girls'?' selected':''}>بنات</option></select>`}<button class="p" data-a="addClass">إضافة الفصل</button></div>`});
function vClasses(){
  return uiHead('الفصول',{n:S.classes.length,nl:'فصل'})+clsGrouped()+uiFab('bs','إضافة فصل','clsAdd');
}
/* تفاصيل الفصل: الخدام + المخدومين وجنب كل مخدوم ولي أمره (للأمين وأبونا) */
const contactLinks=raw=>{const n=normPhone(raw);return n?`<a href="tel:${n}">اتصال</a><a href="https://wa.me/2${n}" target="_blank" rel="noopener">واتساب</a>`:''};
function classDetail(c){
  const srv=S.cs.filter(x=>x.class_id===c.id).map(x=>S.profiles.find(p=>p.id===x.servant_id)).filter(Boolean).sort((a,b)=>(a.full_name||'').localeCompare(b.full_name||'','ar'));
  const sv=S.servees.filter(x=>x.class_id===c.id&&x.active).sort((a,b)=>(a.full_name||'').localeCompare(b.full_name||'','ar'));
  const guard=sid=>S.pl.filter(l=>l.servee_id===sid).map(l=>S.profiles.find(p=>p.id===l.parent_id)).filter(Boolean);
  const srvRows=srv.map(p=>{const ph=p.contact_phone||p.phone;return `<div class="row"><div>${esc(p.full_name||'بدون اسم')}${p.active?'':'<span class="bd" style="background:#f3d6d2">موقوف</span>'}${ph?`<small dir="ltr" style="text-align:right">${esc(ph)}</small>`:''}</div><div class="cnt" style="margin:0">${contactLinks(ph)}</div></div>`}).join('')||'<div class="empty">مفيش خدام مربوطين بالفصل ده.</div>';
  const svRows=sv.map(s=>{const g=guard(s.id);return `<div class="row"><div class="who">${av(s,36)}<div>${esc(s.full_name)}${s.phone?`<small dir="ltr" style="text-align:right">${esc(s.phone)}</small>`:''}${g.length?g.map(p=>{const ph=p.contact_phone||p.phone;return `<small>ولي الأمر: ${esc(p.full_name||'بدون اسم')}${ph?` · <span dir="ltr">${esc(ph)}</span>`:''}</small>`}).join(''):'<small style="color:var(--red)">ولي الأمر: مش مسجّل</small>'}</div></div><div class="cnt" style="margin:0;flex-direction:column;gap:4px">${g.map(p=>contactLinks(p.contact_phone||p.phone)).join('')||contactLinks(s.phone)}</div><div style="flex-basis:100%">${assignSel(s)}</div></div>`}).join('')||'<div class="empty">مفيش مخدومين في الفصل ده.</div>';
  return `<div class="srv open"><div class="srvd"><h3>الخدام (${srv.length})</h3>${srvRows}<h3>المخدومين وأولياء أمورهم (${sv.length})</h3>${svRows}</div></div>`;
}
const nz=t=>String(t||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[\u064B-\u0652]/g,'').trim();
function svFiltered(){
  const q=nz(S.q);
  return S.servees.filter(s=>(!S.f||s.class_id===S.f)&&(!S.sf||s.section===S.sf)&&(S.st==='all'||(S.st==='arch'?!s.active:S.st==='inc'?(s.active&&(!s.servant_id||!s.phone&&!s.father_phone&&!s.mother_phone||!s.birth_date)):s.active))&&(!q||nz(s.full_name).includes(q)||(s.phone||'').includes(S.q.trim())||nz(s.code).includes(q)));
}
const classServants=cid=>S.cs.filter(x=>x.class_id===cid).map(x=>S.profiles.find(p=>p.id===x.servant_id)).filter(Boolean);
const svAssigned=s=>s.servant_id?S.profiles.find(p=>p.id===s.servant_id):null;
const svServants=s=>{const a=svAssigned(s);return a?[a]:classServants(s.class_id)};
const assignSel=s=>{const cl=classServants(s.class_id),a=svAssigned(s);const L=a&&!cl.some(p=>p.id===a.id)?cl.concat([a]):cl;return `<select data-a="assignSv" data-id="${s.id}" aria-label="الخادم المسئول" style="margin:6px 0 0"><option value="">${cl.length?'— خدام الفصل كلهم (بدون تعيين) —':'مفيش خدام في الفصل'}</option>${L.map(p=>`<option value="${p.id}"${s.servant_id===p.id?' selected':''}>${esc(p.full_name||'؟')}</option>`).join('')}</select>`};
function svRow(s){
  return `<div class="r2 ${s.active?'':'off'}">${av(s)}<div class="m tap" data-a="pf" data-id="${s.id}" role="button" tabindex="0"><span class="t">${esc(s.full_name)}${badge(s.section)}${S.sc&&spOpenSet().has(s.id)?'<span class="bd" style="background:#fbe9c2">💛</span>':''}${s.active?'':'<span class="bd" style="background:#f3d6d2">مؤرشف</span>'}</span><span class="u">${esc(cname(s.class_id))}${!s.active&&s.archive_reason?' · '+esc(s.archive_reason):''}</span>${s.active?fuBadge(s.id):''}</div><button class="ib" data-a="editServee" data-id="${s.id}" aria-label="تعديل ${esc(s.full_name)}" title="تعديل">✏️</button><button class="ib" data-a="bs" data-id="svAct|${s.id}" aria-label="أوامر ${esc(s.full_name)}" title="الأوامر">⋯</button></div>`;
}
/* كل أوامر المخدوم في شيت واحد، والحذف لوحده تحت */
BS.svAct=id=>{
  const s=S.servees.find(x=>x.id===id);if(!s)return null;const mg=canManage();
  return{t:s.full_name,h:`<div class="lst"><div class="r2">${av(s)}<div class="m"><span class="t">${esc(cname(s.class_id))}${badge(s.section)}</span><span class="u" style="white-space:normal">${s.phone?'<span dir="ltr">'+esc(s.phone)+'</span>':'مفيش تليفون'}${mg&&s.class_id?` · ${svAssigned(s)?'الخادم المسئول':'خدام الفصل'}: ${svServants(s).map(p=>esc(p.full_name||'؟')).join(' · ')||'<span style="color:var(--red)">مفيش خادم مربوط بالفصل</span>'}`:''}</span></div></div></div>
  ${s.active?`<h4>افتقاد النهارده</h4><div class="sact" style="grid-template-columns:repeat(3,1fr)">${fuBtn(s.id,'call')+fuBtn(s.id,'visit')+fuBtn(s.id,'whatsapp')}</div><h4>أوامر</h4>`:''}
  <div class="sact"><button data-a="pf" data-id="${s.id}">📄 الملف</button><button data-a="editServee" data-id="${s.id}">✏️ تعديل البيانات</button>${mg&&s.active?`<button data-a="parInv" data-id="${s.id}">💌 دعوة ولي أمر (لينك واتساب)</button>`:''}${isAdmin()&&s.active?`<button data-a="mkServeeAcc" data-id="${s.id}">🔑 ${S.profiles.some(p=>p.self_servee_id===s.id)?'باسورد جديد للمخدوم':'حساب دخول للمخدوم'}</button>`:''}<button data-a="photo" data-id="${s.id}">📷 ${s.photo_path?'تغيير الصورة':'إضافة صورة'}</button><button data-a="card" data-id="${s.id}">🪪 كارت QR للطباعة</button>${s.active?`<button data-a="archServee" data-id="${s.id}">🗄 أرشفة (بيفضل محفوظ)</button>`:`<button class="on" data-a="restServee" data-id="${s.id}">♻️ استرجاع من الأرشيف</button>`}</div>
  ${mg?`<div class="sdel"><button data-a="delServee" data-id="${s.id}">🗑 حذف المخدوم نهائي</button><small>بيمسح حضوره ونقاطه، وبيطلب كتابة الاسم للتأكيد. لو عايز تحتفظ بيه استخدم «أرشفة».</small></div>`:''}`};
};
/* ===== كشف الأسماء المتشابهة: إملاء مختلف (ى/ي، ذ/ز، ص/س...) أو حرف زيادة/ناقص أو اسم رابع ناقص/زيادة ===== */
const dupFold=t=>nz(t).replace(/ـ/g,'').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ء/g,'').replace(/ذ/g,'ز').replace(/ظ/g,'ض').replace(/ص/g,'س').replace(/ط/g,'ت').replace(/عبد\s+/g,'عبد').replace(/\s+/g,' ').trim();
function dupLev1(a,b){
  if(a===b)return true;const la=a.length,lb=b.length;if(Math.abs(la-lb)>1)return false;
  let i=0;while(i<la&&i<lb&&a[i]===b[i])i++;
  if(la===lb)return a.slice(i+1)===b.slice(i+1);
  return la<lb?a.slice(i)===b.slice(i+1):a.slice(i+1)===b.slice(i);
}
const dupTokEq=(a,b)=>a===b||(a.length>=4&&b.length>=4&&dupLev1(a,b));
/* 0 = مش شبه بعض · 2 = نفس الاسم بعد توحيد الإملاء · 1 = متشابهين (حرف مختلف أو اسم أطول/أقصر) */
function dupSim(a,b){
  const x=dupFold(a).split(' ').filter(Boolean),y=dupFold(b).split(' ').filter(Boolean);
  if(x.length<2||y.length<2)return 0;
  const s=x.length<=y.length?x:y,l=x.length<=y.length?y:x;
  if(!dupTokEq(s[0],l[0]))return 0;
  if(s.length===l.length){
    let f=0;for(let i=0;i<s.length;i++){if(s[i]===l[i])continue;if(!dupTokEq(s[i],l[i]))return 0;f++}
    return f===0?2:f<=(s.length>=4?2:1)?1:0;
  }
  if(l.length-s.length>3)return 0;
  if(s.length===2&&!dupTokEq(s[1],l[1]))return 0;   // ثنائي: لازم الكلمتين الأولانيين يطابقوا بداية الاسم الأطول
  let j=0,f=0;
  for(let i=0;i<s.length;i++){
    let hit=false;
    while(j<l.length){const t=l[j++];if(s[i]===t){hit=true;break}if(dupTokEq(s[i],t)){hit=true;f++;break}}
    if(!hit)return 0;
  }
  return f<=1?1:0;
}
/* اسم ثنائي مطابق لبداية اسم أطول: احتمال أضعف (ممكن أخوات أو تشابه أسماء) فبنطلب نفس الفصل */
const dupWeak=(a,b)=>{const x=dupFold(a).split(' ').filter(Boolean).length,y=dupFold(b).split(' ').filter(Boolean).length;return x!==y&&Math.min(x,y)===2};
const dupIgn=()=>{try{return new Set(JSON.parse(localStorage.getItem('khedma_dup_ok')||'[]'))}catch(_){return new Set()}};
const dupPair=(a,b)=>a<b?a+'|'+b:b+'|'+a;
/* بيرجّع مجموعات: [{id, list:[servees], sure:true لو نفس الاسم بعد توحيد الإملاء}] */
function dupGroups(list,ign){
  list=list||S.servees;ign=ign||new Set();
  const n=list.length,P=list.map((_,i)=>i),find=i=>{while(P[i]!==i){P[i]=P[P[i]];i=P[i]}return i},sure=new Set();
  const key=list.map(x=>dupFold(x.full_name).split(' ')[0]||'');
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
    if(key[i]&&key[j]&&key[i][0]!==key[j][0]&&!dupTokEq(key[i],key[j]))continue;
    if(ign.has(dupPair(list[i].id,list[j].id)))continue;
    const s=dupSim(list[i].full_name,list[j].full_name);
    if(!s)continue;
    if(s===1&&dupWeak(list[i].full_name,list[j].full_name)&&list[i].class_id!==list[j].class_id)continue;
    const a=find(i),b=find(j);if(a!==b)P[a]=b;
    if(s===2){sure.add(i);sure.add(j)}
  }
  const m=new Map();for(let i=0;i<n;i++){const r=find(i);if(!m.has(r))m.set(r,[]);m.get(r).push(i)}
  return [...m.values()].filter(g=>g.length>1).map(g=>{const L=g.map(i=>list[i]).sort((a,b)=>String(a.id).localeCompare(String(b.id)));return{id:L[0].id,list:L,sure:g.every(i=>sure.has(i))}})
    .sort((a,b)=>(b.sure?1:0)-(a.sure?1:0)||String(a.list[0].full_name).localeCompare(String(b.list[0].full_name),'ar'));
}
const dupFilled=x=>['phone','father_phone','mother_phone','birth_date','address','school','confession_father','photo_path','servant_id','notes'].filter(k=>x[k]).length;
const dupRank=(a,b)=>(b.active?1:0)-(a.active?1:0)||dupFilled(b)-dupFilled(a)||String(a.created_at||'').localeCompare(String(b.created_at||''));
const mergeErr=e=>/FORBIDDEN/.test(e.message||'')?'مش مسموح لك تدمج الملفين دول':/PGRST202|could not find/i.test(JSON.stringify(e))?'محتاج تشغّل ملف 43_servee_dedupe.sql على Supabase':'حصل خطأ: '+(e.message||'');
const dupKeepOf=g=>(S.dk&&g.list.find(x=>x.id===S.dk[g.id]))||g.list.slice().sort(dupRank)[0];
function svDupCard(){
  if(!canManage())return'';
  const G=dupGroups(S.servees,dupIgn());if(!G.length)return'';
  return `<div class="card" style="border-color:var(--gold)"><h2>⚠ أسماء مكررة أو متشابهة (${G.length})</h2><p class="empty">الدمج بينقل الحضور والبيانات للملف «الباقي» ويمسح المكرر. لو تلاقي اتنين مش نفس الشخص اضغط «مش مكرر».</p><button class="s on" data-a="exp" data-id="dups" style="margin-bottom:8px">تصدير كل المكرر (Excel/CSV)</button>`+G.map(g=>{
    const k=dupKeepOf(g),ph=g.list.map(x=>x.phone).filter(Boolean),warn=new Set(ph).size>1?' ⚠ تليفونات مختلفة':'';
    return `<div class="card" style="margin:8px 0"><small>${g.sure?'نفس الاسم (فرق إملاء بس)':'أسماء متشابهة'}${warn}</small>`+g.list.map(x=>`<div class="row"><div>${esc(x.full_name)}${x.id===k.id?'<span class="bd">الباقي ✓</span>':''}<small>${esc(cname(x.class_id))}${x.active?'':' · مؤرشف'}${x.phone?' · '+esc(x.phone):''}</small></div><div class="acts">${x.id===k.id?'':`<button class="s on" data-a="mergeSv" data-id="${k.id}|${x.id}">دمج في الباقي</button><button class="s" data-a="dupKeep" data-id="${g.id}|${x.id}">خليه الباقي</button>`}</div></div>`).join('')+`<div class="acts" style="justify-content:flex-start;margin-top:6px">${g.list.length>2?`<button class="s on" data-a="mergeAll" data-id="${g.id}">دمج الكل في الباقي</button>`:''}<button class="s" data-a="dupNo" data-id="${g.id}">مش مكرر</button></div></div>`}).join('')+`</div>`;
}
function svList(){
  const L=svFiltered();
  return svDupCard()+`<div class="gh">النتيجة <small>${L.length} مخدوم</small></div><div class="lst">`+L.map(svRow).join('')+(L.length?'':'<div class="empty" style="padding:14px">مفيش مخدومين بالشكل ده.</div>')+'</div>';
}
const esvOpts=(cid,sel)=>{const L=classServants(cid);return `<option value="">${!cid?'الخادم المسئول: اختار الفصل الأول':L.length?'الخادم المسئول: كل خدام الفصل':'الخادم المسئول: مفيش خدام في الفصل'}</option>`+L.map(p=>`<option value="${p.id}"${p.id===sel?' selected':''}>${esc(p.full_name||'؟')}</option>`).join('')};
function svEditCard(){
  const s=S.servees.find(x=>x.id===S.ed);if(!s)return'';
  return `<div class="card" style="border-color:var(--gold)"><h2>تعديل: ${esc(s.full_name)}</h2><input id="en" value="${esc(s.full_name)}" placeholder="الاسم بالكامل"><div class="two"><input id="ep" type="tel" dir="ltr" value="${esc(s.phone||'')}" placeholder="التليفون"><input id="eb" type="date" value="${esc(s.birth_date||'')}" aria-label="تاريخ الميلاد"></div><select id="ec" data-a="ecChange"><option value="">بدون فصل</option>${opts(S.classes,cLabel,s.class_id)}</select>${canManage()?`<select id="esv" aria-label="الخادم المسئول">${esvOpts(s.class_id,s.servant_id)}</select>`:''}<div class="two"><input id="efp" type="tel" dir="ltr" value="${esc(s.father_phone||'')}" placeholder="رقم هاتف الأب"><input id="emp" type="tel" dir="ltr" value="${esc(s.mother_phone||'')}" placeholder="رقم هاتف الأم"></div><input id="ea" value="${esc(s.address||'')}" placeholder="العنوان"><input id="esch" value="${esc(s.school||'')}" placeholder="اسم المدرسة التابع لها"><input id="ecf" value="${esc(s.confession_father||'')}" placeholder="أب الاعتراف"><textarea id="eno" rows="2" placeholder="ملاحظات">${esc(s.notes||'')}</textarea><button class="p" data-a="saveServee">حفظ</button><button class="s" data-a="cancelEdit" style="margin-top:8px">إلغاء</button></div>`;
}
function impCard(){
  const m=S.imp;if(!m)return'';
  return `<div class="card" style="border-color:var(--gold)"><h2>معاينة الاستيراد · ${esc(cname(m.cid))}</h2><div class="cnt"><span>جديد ${m.ok.length}</span><span>مكرر (هيتخطّى) ${m.dup}</span><span>مرفوض ${(m.rej||[]).length}</span></div>${(m.rej||[]).length?`<div class="card" style="border-color:var(--red)"><h2>مرفوض (${m.rej.length}) · صلّحهم في الملف وارفعه تاني</h2>${m.rej.slice(0,15).map(x=>`<div class="row"><div>صف ${x.row} · ${esc(x.name)}<small>${x.why.map(esc).join('، ')}</small></div></div>`).join('')}${m.rej.length>15?`<div class="empty">و ${m.rej.length-15} كمان...</div>`:''}</div>`:''}${m.ok.slice(0,8).map(r=>`<div class="row"><div>${esc(r.full_name)}<small>${esc(r.phone||'')} ${esc(r.birth_date||'')}</small></div></div>`).join('')}${m.ok.length>8?`<div class="empty">و ${m.ok.length-8} كمان...</div>`:''}<button class="p" data-a="csvGo"${m.ok.length?'':' disabled'}>استيراد ${m.ok.length} مخدوم</button><button class="s" data-a="csvCancel" style="margin-top:8px">إلغاء</button></div>`;
}
BS.svAdd=()=>({t:'إضافة مخدوم',h:`<div class="card"><p class="empty" style="margin:0 0 8px">اللي عليه * بس إجباري: الاسم (ثنائي) والفصل. الباقي اختياري وتقدر تكمّله بعدين من «تعديل».</p><input id="sn" placeholder="الاسم (ثنائي) *" aria-label="الاسم">
  <select id="sc" data-a="scChange" aria-label="الفصل"><option value="">الفصل *</option>${opts(S.classes,cLabel,S.f||null)}</select>${canManage()?`<select id="ssv" aria-label="الخادم المسئول">${esvOpts(S.f||null,null)}</select>`:''}
  <div class="two"><input id="sfp" type="tel" placeholder="رقم هاتف الأب (اختياري)" dir="ltr"><input id="smp" type="tel" placeholder="رقم هاتف الأم (اختياري)" dir="ltr"></div>
  <input id="sp" type="tel" placeholder="رقم هاتف المخدوم (اختياري)" dir="ltr"><label class="empty" style="display:block;margin:6px 0 2px">تاريخ الميلاد (اختياري)</label><input id="sb" type="date" aria-label="تاريخ الميلاد">
  <input id="sa" placeholder="العنوان (اختياري)"><input id="ssch" placeholder="اسم المدرسة (اختياري)"><input id="scf" placeholder="أب الاعتراف (اختياري)"><textarea id="sno" rows="2" placeholder="ملاحظات (اختياري)"></textarea><button class="p" data-a="addServee">إضافة المخدوم</button></div>`});
BS.svImp=()=>({t:'استيراد من ملف Excel',h:`<div class="card"><button class="b48" data-x="tpl">⬇️ تحميل نموذج Excel فاضي</button><select id="icl2" aria-label="الفصل"><option value="">اختار الفصل</option>${opts(S.classes,cLabel,S.f||null)}</select><input type="file" accept=".xlsx,.csv,.txt" data-a="csvPick" aria-label="الملف"><p class="empty">حمّل النموذج، املاه في Excel (الاسم، التليفون، تاريخ الميلاد، العنوان، ملاحظات)، واحفظه، وارفعه هنا. بيقبل كمان ملفات CSV. هتشوف معاينة قبل ما حاجة تتحفظ.</p></div>`});
function vServees(){
  const act=S.servees.filter(x=>x.active).length;
  return uiHead('المخدومين',{n:act,nl:'شغّال',act:'<button class="ah-b" data-a="bs" data-id="svImp">⬇️ استيراد</button>'})+credCard()+svEditCard()+impCard()
  +`<input id="sq" type="search" data-a="search" placeholder="🔎 ابحث بالاسم أو التليفون أو الكود" value="${esc(S.q)}" aria-label="بحث">`
  +(S.classes.length>1?uiChips([['','كل الفصول']].concat(S.classes.map(c=>[c.id,cLabel(c)])),S.f||'','fuCls'):'')
  +uiSet('st',[['act','الشغّالين'],['inc','ناقص بيانات'],['arch','المؤرشفين'],['all','الكل']],S.st)
  +`<button class="s" data-a="cards" style="margin-bottom:4px">🖨️ طباعة كروت الظاهرين</button><div id="sl">${svList()}</div>`+uiFab('bs','إضافة مخدوم','svAdd');
}
function srvStats(id){const H=S.sa.filter(x=>x.servant_id===id),P=H.filter(x=>x.status==='present').length;return{n:H.length,P,A:H.filter(x=>x.status==='absent').length,E:H.filter(x=>x.status==='excused').length,pct:P+H.filter(x=>x.status==='absent').length?Math.round(P*100/(P+H.filter(x=>x.status==='absent').length)):null}}
const srvClasses=id=>S.cs.filter(x=>x.servant_id===id).map(x=>S.classes.find(c=>c.id===x.class_id)).filter(Boolean);
function srvFiltered(){
  const q=nz(S.sq);
  return S.profiles.filter(p=>(p.role==='servant'||p.role==='secretary')&&(!S.ssec||p.section===S.ssec||srvClasses(p.id).some(c=>c.section===S.ssec))&&(!S.sfc||(S.sfc==='_none'?!srvClasses(p.id).length:S.cs.some(x=>x.servant_id===p.id&&x.class_id===S.sfc)))&&(!q||nz(p.full_name).includes(q)||(p.phone||'').includes(S.sq.trim())));
}
/* عدد المخدومين المسئول عنهم كل خادم (بنفس منطق svServants: المعيّن عليه، أو كل المخدومين غير المعيّنين في فصله) */
let _sl={a:null,b:null,c:null,m:null};
function srvLoad(){
  if(_sl.a===S.servees&&_sl.b===S.cs&&_sl.c===S.profiles&&_sl.m)return _sl.m;
  const m=new Map();
  /* العدد الفعلي: المخدوم بيتعدّ مرة واحدة بس. لو متعيّن على خادم بيتعدّ له هو. ومن غير تعيين بيتعدّ في "مشترك" الفصل (مش مضروب في عدد الخدام) */
  const sh=new Map();
  S.servees.forEach(x=>{if(!x.active||!x.class_id)return;if(x.servant_id){m.set(x.servant_id,(m.get(x.servant_id)||0)+1)}else classServants(x.class_id).forEach(q=>sh.set(q.id,(sh.get(q.id)||0)+1))});
  m.shared=sh;_sl={a:S.servees,b:S.cs,c:S.profiles,m};return m;
}
function srvRow(p){
  const cl=srvClasses(p.id),open=S.sso===p.id,ph=normPhone(p.contact_phone||p.phone),nResp=srvLoad().get(p.id)||0,nSh=srvLoad().shared.get(p.id)||0;
  const head=`<div class="r2 ${p.active||(p.pending&&!p.active)?'':'off'}">${av(p)}<div class="m tap" data-a="srvOpen" data-id="${p.id}" role="button" tabindex="0" aria-expanded="${open}"><span class="t">${esc(p.full_name||'بدون اسم')}${p.role==='secretary'?'<span class="bd">أمين'+(p.section?' '+SEC[p.section]:'')+'</span>':''}${p.pending&&!p.active?'<span class="bd" style="background:#fde9b8">مستني موافقة</span>':!p.active?'<span class="bd" style="background:#f3d6d2">موقوف</span>':''}</span><span class="u">${cl.length?cl.map(c=>esc(cLabel(c))).join(' · '):'<span style="color:var(--red)">غير مربوط بفصل</span>'}</span></div>${p.role==='servant'?`<button class="ib${S.sno&&S.sno[p.id]?' on':''}" data-a="srvNames" data-id="${p.id}" aria-label="مسئول عن ${nResp} مخدوم" title="مسئول عن ${nResp} مخدوم${nSh?' + '+nSh+' مشترك مع الفصل':''}" style="font-size:14px;font-weight:700">${nResp}</button>`:''}<button class="ib" data-a="bs" data-id="srvAct|${p.id}" aria-label="أوامر ${esc(p.full_name||'')}" title="الأوامر">⋯</button></div>`;
  const nmRow=x=>`<div>${esc(x.full_name)}<small>${esc(cname(x.class_id))}</small></div>`,nmSort=L=>L.sort((a,b)=>String(a.full_name||'').localeCompare(String(b.full_name||''),'ar'));
  const names=p.role==='servant'&&S.sno&&S.sno[p.id]?(()=>{const act=S.servees.filter(x=>x.active&&x.class_id),mine=nmSort(act.filter(x=>x.servant_id===p.id)),sh=nmSort(act.filter(x=>!x.servant_id&&svServants(x).some(q=>q.id===p.id)));return `<div class="names">${mine.map(nmRow).join('')||'<div><small>مفيش مخدومين متعيّنين عليه</small></div>'}${sh.length?`<div style="background:#eef1ee;margin:4px -10px 0;padding:5px 10px"><small>مشترك مع باقي خدام الفصل (${sh.length})</small></div>${sh.map(nmRow).join('')}`:''}</div>`})():'';
  if(!open)return `<div class="srv">${head}${names}</div>`;
  const st=srvStats(p.id),np=S.lp.filter(x=>x.created_by===p.id).length,free=S.classes.filter(c=>!cl.some(x=>x.id===c.id));
  const det=`<div class="srvd">
  <div class="cnt">${p.phone?`<span dir="ltr">${esc(p.phone)}</span>`:'<span>مفيش رقم تليفون</span>'}${ph?`<a href="tel:${ph}">اتصال</a><a href="https://wa.me/2${ph}" target="_blank" rel="noopener">واتساب</a>`:''}${nb({u:p.id},p.full_name||'')}</div>
  ${(p.contact_phone||p.birth_date||p.address||p.notes)?`<div class="cnt" style="flex-direction:column;gap:2px">${p.contact_phone?`<span>رقم التواصل: <span dir="ltr">${esc(p.contact_phone)}</span></span>`:''}${p.birth_date?`<span>الميلاد: ${esc(p.birth_date)}</span>`:''}${p.address?`<span>العنوان: ${esc(p.address)}</span>`:''}${p.notes?`<span>ملاحظات: ${esc(p.notes)}</span>`:''}</div>`:''}
  <h3>الفصول المربوط بيها (${cl.length})</h3>
  ${cl.map(c=>`<div class="row"><div>${esc(cLabel(c))}<small>${esc(c.stage||'')} ${S.servees.filter(s=>s.class_id===c.id&&s.active).length} مخدوم · ${S.cs.filter(x=>x.class_id===c.id).length} خادم في الفصل</small></div><button class="s d" data-a="delCS" data-id="${c.id}|${p.id}">فك</button></div>`).join('')||'<div class="empty">لسه مش مربوط بأي فصل.</div>'}
  ${free.length?`<div class="two"><select id="sac_${p.id}"><option value="">اختار فصل للربط</option>${opts(free,cLabel)}</select><button class="p" data-a="srvAddCS" data-id="${p.id}" style="margin:0">ربط بالفصل</button></div>`:''}
  <h3>الحضور (آخر 90 يوم)</h3>
  <div class="cnt">${st.n?`<span>حاضر ${st.P}</span><span>غايب ${st.A}</span><span>معتذر ${st.E}</span><span>نسبة الحضور ${st.pct}%</span>`:'<span>لسه مفيش حضور متسجّل</span>'}</div>
  <div class="cnt"><span>تحضيرات الدروس: ${np}</span></div>
  <button class="s" data-a="bs" data-id="srvAct|${p.id}">⋯ أوامر الحساب (تعديل، صورة، باسورد، إيقاف)</button></div>`;
  return `<div class="srv open">${head}${names}${det}</div>`;
}
function srvEditCard(){
  const p=S.profiles.find(x=>x.id===S.sed);if(!p)return'';
  return `<div class="card" style="border-color:var(--gold)"><h2>تعديل: ${esc(p.full_name||'')}</h2><input id="xn" value="${esc(p.full_name||'')}" placeholder="الاسم بالكامل"><div class="two"><input id="xp" type="tel" dir="ltr" value="${esc(p.contact_phone||'')}" placeholder="رقم تواصل (واتساب)"><input id="xb" type="date" value="${esc(p.birth_date||'')}" aria-label="تاريخ الميلاد"></div><input id="xa" value="${esc(p.address||'')}" placeholder="العنوان"><textarea id="xo" rows="2" placeholder="ملاحظات">${esc(p.notes||'')}</textarea><p class="empty">رقم الدخول للتطبيق (${esc(p.phone||'')}) مبيتغيّرش من هنا.</p><button class="p" data-a="srvSave">حفظ</button><button class="s" data-a="srvCancel" style="margin-top:8px">إلغاء</button></div>`;
}
function srvList(){
  const L=srvFiltered().sort((a,b)=>(a.full_name||'').localeCompare(b.full_name||'','ar'));
  return `<div class="gh">النتيجة <small>${L.length} خادم · الرقم = مخدومينه</small></div><div class="lst">`+(L.map(srvRow).join('')||'<div class="empty" style="padding:14px">مفيش خدام بالشكل ده.</div>')+'</div>';
}
BS.srvAct=id=>{
  const p=S.profiles.find(x=>x.id===id);if(!p)return null;const pend=p.pending&&!p.active,canDel=(isAdmin()&&p.role!=='admin')||(isSec()&&p.role==='servant');
  return{t:p.full_name||'بدون اسم',h:`<div class="sact"><button data-a="srvEdit" data-id="${p.id}">✏️ تعديل البيانات</button><button data-a="sphoto" data-id="${p.id}">📷 ${p.photo_path?'تغيير الصورة':'إضافة صورة'}</button><button data-a="resetPw" data-id="${p.id}">🔑 باسورد مؤقت جديد</button>${p.id!==S.p.id?`<button class="${pend?'on':''}" data-a="togUser" data-id="${p.id}">${pend?'✅ موافقة':(p.active?'⏸ إيقاف الحساب':'▶️ تفعيل الحساب')}</button>`:''}</div>
  ${canDel&&p.id!==S.p.id?`<div class="sdel"><button data-a="delUser" data-id="${p.id}">🗑 حذف الحساب نهائي</button><small>هيطلب تأكيد وكتابة الاسم. لو عايز تحتفظ بيه استخدم «إيقاف».</small></div>`:''}`};
};
/* تقرير آخر دخول: خدام بنين لوحدهم وخدام بنات لوحدهم */
function seenAgo(t){
  if(!t)return '<span style="color:var(--red)">لسه ما فتحش</span>';
  const d=new Date(t),n=new Date(),days=Math.floor((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5),
    tm=d.toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'});
  return days<=0?'النهارده '+tm:days===1?'امبارح '+tm:'من '+days+' يوم · '+d.toLocaleDateString('ar-EG',{day:'numeric',month:'long'});
}
function seenCard(){
  if(!canManage())return '';
  const secOf=p=>p.section||(srvClasses(p.id).find(c=>c.section)||{}).section||'',
    all=S.profiles.filter(p=>(p.role==='servant'||p.role==='secretary')&&p.active),wk=Date.now()-7*864e5;
  const grp=sec=>all.filter(p=>secOf(p)===sec).sort((a,b)=>(b.last_seen_at?+new Date(b.last_seen_at):0)-(a.last_seen_at?+new Date(a.last_seen_at):0)||String(a.full_name||'').localeCompare(String(b.full_name||''),'ar'));
  const row=p=>`<div class="row"><div class="who">${av(p,36)}<div>${esc(p.full_name||'بدون اسم')}<small>${seenAgo(p.last_seen_at)}</small></div></div></div>`;
  const sect=(sec,L)=>{const late=L.filter(p=>!p.last_seen_at||+new Date(p.last_seen_at)<wk).length;return `<details class="mre" style="margin-top:8px"><summary class="s">خدام ${SEC[sec]} (${L.length})${late?' · ما فتحوش من أسبوع: '+late:''}</summary>${L.map(row).join('')||'<div class="empty">مفيش خدام.</div>'}</details>`};
  const none=all.filter(p=>!secOf(p));
  const nothing=all.every(p=>!p.last_seen_at)?'<div class="empty">التسجيل بيبدأ من أول ما كل خادم يفتح البرنامج بعد التحديث (لازم يكون ملف 47_last_seen.sql اتشغّل على Supabase).</div>':'';
  return `<div class="card"><h2>🕘 آخر مرة فتحوا البرنامج</h2>${nothing}${sect('boys',grp('boys'))}${sect('girls',grp('girls'))}${none.length?`<details class="mre" style="margin-top:8px"><summary class="s">من غير قسم (${none.length})</summary>${none.map(row).join('')}</details>`:''}</div>`;
}
function vSrv(){
  const all=S.profiles.filter(p=>p.role==='servant'||p.role==='secretary'),free=all.filter(p=>p.active&&!srvClasses(p.id).length).length;
  return uiHead('الخدام',{n:all.filter(p=>p.active).length,nl:'شغّال',act:(!S._T||S._T.has('add'))?'<button class="ah-b" data-a="tab" data-id="add">＋ خادم</button>':''})+credCard()+srvEditCard()+seenCard()
  +`<input id="srq" type="search" data-a="srvsearch" placeholder="🔎 ابحث باسم الخادم أو تليفونه" value="${esc(S.sq||'')}" aria-label="بحث">`
  +uiSet('sfc',[['','كل الفصول'],['_none','غير مربوطين',free||null]].concat(S.classes.map(c=>[c.id,cLabel(c)])),S.sfc||'')
  +`<div id="srl">${srvList()}</div>`;

}
const nextBday=d=>{const t=new Date(today()+'T00:00:00'),b=new Date(d+'T00:00:00');let n=new Date(t.getFullYear(),b.getMonth(),b.getDate());if(n<t)n=new Date(t.getFullYear()+1,b.getMonth(),b.getDate());return{days:Math.round((n-t)/864e5),date:n}};
/* ===== تحليلات: نسب الحضور، الاتجاه، الفصول، الخطر ===== */
const GR_NAME={'1':'أولى إعدادي','2':'تانية إعدادي','3':'تالتة إعدادي','0':'فصول أخرى'};
const pcol=p=>p===null||p===undefined?'#cfd8d3':p>=75?'#2f8a55':p>=55?'#e3b55a':'#c8665a';
const pbar=p=>`<div class="bar2"><div style="width:${p||0}%;background:${pcol(p)}"></div></div>`;
const ago=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
function meetStats(days){
  const H=histInfo(days),act={};
  S.servees.forEach(x=>{if(x.active&&x.class_id)(act[x.class_id]=act[x.class_id]||[]).push(x)});
  const pctC={},tot={};
  for(const cid in H.datesByC){const L=act[cid]||[];if(!L.length)continue;
    for(const d of H.datesByC[cid]){const L2=L.filter(x=>(H.byS[x.id]||{})[d]!=='excused');if(!L2.length)continue;const pr=L2.filter(x=>(H.byS[x.id]||{})[d]==='present').length;(pctC[cid]=pctC[cid]||{})[d]=Math.round(pr*100/L2.length);const t=tot[d]=tot[d]||{p:0,n:0};t.p+=pr;t.n+=L2.length}}
  const dates=Object.keys(tot).sort();
  return{H,act,dates,pctC,series:dates.map(d=>Math.round(tot[d].p*100/tot[d].n))};
}
const clsLast=(ms,cid)=>{const o=ms.pctC[cid]||{},k=Object.keys(o).sort();return k.length?o[k[k.length-1]]:null};
const clsRecent=(ms,cid,n)=>{const o=ms.pctC[cid]||{},k=Object.keys(o).sort().slice(-n);return k.length?Math.round(k.reduce((s,d)=>s+o[d],0)/k.length):null};
function srvSeries(){
  const ids=new Set(servList().map(p=>p.id)),by={};
  for(const r of S.sa){if(!ids.has(r.servant_id))continue;if(r.status==='excused')continue;const a=by[r.att_date]=by[r.att_date]||{p:0,n:0};a.n++;if(r.status==='present')a.p++}
  const dates=Object.keys(by).sort();return{dates,series:dates.map(d=>Math.round(by[d].p*100/by[d].n))};
}
const srvPct=(id,days,src=S.sa)=>{const d0=ago(days),r=src.filter(x=>x.servant_id===id&&x.att_date>=d0&&x.status!=='excused'),pr=r.filter(x=>x.status==='present').length;return{n:r.length,pct:r.length?Math.round(pr*100/r.length):null}};
function delta(a){
  if(a.length<2)return'<i>—</i>';const d=a[a.length-1]-a[a.length-2];
  return d===0?'<i>ثابت عن الاجتماع اللي قبله</i>':`<i class="${d>0?'up':'dn'}">${d>0?'▲':'▼'} ${Math.abs(d)}% عن الاجتماع اللي قبله</i>`;
}
function trendSvg(a,b){
  if(a.length<2&&b.length<2)return'<div class="empty">محتاج اجتماعين على الأقل لرسم الاتجاه.</div>';
  const x0=36,x1=388,y=v=>20+(100-v),P=s=>s.map((v,i)=>[Math.round(x0+(s.length<2?(x1-x0)/2:i*(x1-x0)/(s.length-1))),y(v)]);
  const ln=(s,c,dash)=>{if(!s.length)return'';const q=P(s),l=q[q.length-1];return `<polyline fill="none" stroke="${c}" stroke-width="2.5"${dash?' stroke-dasharray="5 4"':''} points="${q.map(p=>p.join(',')).join(' ')}"/><circle cx="${l[0]}" cy="${l[1]}" r="4" fill="${c}"/><text x="${l[0]}" y="${l[1]-8}" font-size="10" fill="${c}" text-anchor="middle">${s[s.length-1]}%</text>`};
  return `<svg viewBox="0 0 400 130" width="100%" direction="ltr" role="img" aria-label="اتجاه الحضور"><g stroke="#e3e9e4">${[100,70,40].map(v=>`<line x1="${x0}" y1="${y(v)}" x2="396" y2="${y(v)}"/>`).join('')}</g><g font-size="10" fill="#5d6f6a">${[100,70,40].map(v=>`<text x="2" y="${y(v)+3}">${v}%</text>`).join('')}</g>${ln(b,'#d9a441',true)}${ln(a,'#17302b')}</svg><div class="lab">— مخدومين &nbsp;&nbsp; - - خدام</div>`;
}
/* خطر الانقطاع */
/* كان اسمها riskList ونفس الاسم متعرّف تاني تحت (riskList(H)) فكانت بتتغطّى وتوقّع التحليلات */
function riskListMs(ms){
  const H=ms.H,out=[];
  for(const x of S.servees){if(!x.active||!x.class_id)continue;
    const st=servStat(x,H),ds=[...(H.datesByC[x.class_id]||[])].sort(),m=H.byS[x.id]||{};
    if(st.sessions<3)continue;
    let tag='',why='';
    if(st.streak>=3){tag='high';why=`غايب ${st.streak} اجتماعات ورا بعض`}
    else if(st.sessions>=4&&st.pct<=40){tag='high';why=`حضر ${st.present} من ${st.sessions}`}
    else if(ds.length>=6){const rc=ds.slice(-3),old=ds.slice(0,-3),r=rc.filter(d=>m[d]==='present').length/3,o=old.filter(d=>m[d]==='present').length/old.length;
      if(o>=.75&&r<=.34){tag='watch';why=`نزل من ${Math.round(o*100)}% لـ ${Math.round(r*100)}%`}}
    if(!tag&&st.streak===2){tag='watch';why='غايب اجتماعين ورا بعض'}
    if(tag)out.push({x,st,tag,why});
  }
  return out.sort((a,b)=>(a.tag==='high'?0:1)-(b.tag==='high'?0:1)||b.st.streak-a.st.streak||(a.st.pct??0)-(b.st.pct??0));
}
const gk9=c=>gradeKey(c)==='0'?'9':gradeKey(c);
const clsSort=(a,b)=>gk9(a).localeCompare(gk9(b))||(a.section||'').localeCompare(b.section||'')||(a.name||'').localeCompare(b.name||'','ar');
const gradeKey=c=>clsGrade(c)||'0';
function homeItems(ms,pend){
  const R='#b5432f',Y='#a77a12',G='#1f7a49',o=[];
  const ab=absList().length;if(ab)o.push({c:R,t:`مخدومين غايبين ${ABS_TH} مرات ورا بعض أو أكتر`,n:ab,tab:'follow'});
  for(const c of S.classes){const r=clsRecent(ms,c.id,3),n=Object.keys(ms.pctC[c.id]||{}).length;
    if(n>=2&&r!==null&&r<60)o.push({c:Y,t:`${esc(cLabel(c))} حضوره ${r}%`,s:`أقل من 60% في آخر ${Math.min(n,3)} اجتماعات`,n:1,tab:'ana'})}
  if(S.sa.length){const ld=S.sa.map(x=>x.att_date).sort().pop();
    if(ld>=ago(14)){const done=new Set(S.sa.filter(x=>x.att_date===ld).map(x=>x.servant_id)),m=servList().filter(p=>!done.has(p.id)).length;
      if(m)o.push({c:Y,t:'خدام مش مسجّل لهم حضور',s:fdate(ld),n:m,tab:'sat'})}}
  const thin=S.classes.filter(c=>S.cs.filter(x=>x.class_id===c.id).length<2);
  if(thin.length)o.push({c:Y,t:'فصول فيها أقل من خادمين',s:thin.slice(0,3).map(c=>esc(c.name)).join(' · ')+(thin.length>3?' …':''),n:thin.length,tab:'classes'});
  if(pend.length)o.push({c:G,t:'مستنيين موافقتك',s:'حسابات جديدة',n:pend.length,tab:'people'});
  return o;
}
function gradeCard(ms){
  const rows=['1','2','3'].map(g=>{const cl=S.classes.filter(c=>gradeKey(c)===g);if(!cl.length)return'';
    const sv=cl.reduce((s,c)=>s+(ms.act[c.id]||[]).length,0),srv=new Set(S.cs.filter(x=>cl.some(c=>c.id===x.class_id)).map(x=>x.servant_id)).size;
    let w=0,n=0;cl.forEach(c=>{const p=clsLast(ms,c.id),k=(ms.act[c.id]||[]).length;if(p!==null&&k){w+=p*k;n+=k}});const p=n?Math.round(w/n):null;
    return `<div class="row"><div style="flex:1">${GR_NAME[g]}<small>${sv} مخدوم · ${srv} خادم</small>${pbar(p)}</div><div class="pct">${p===null?'—':p+'%'}</div></div>`}).join('');
  return rows?`<div class="card"><h2>الحضور حسب السنة <small>آخر اجتماع لكل فصل</small></h2>${rows}</div>`:'';
}

function vAna(){
  if(S.ah===null)return '<div class="card"><div class="empty">جاري التحميل...</div></div>';
  const ms=meetStats(S.rd||56),last8=ms.dates.slice(-8),cls=S.classes.slice().sort(clsSort);
  const heat=cls.length&&last8.length?`<div class="heat" style="grid-template-columns:90px repeat(${last8.length},1fr)"><div></div>${last8.map((d,i)=>`<div class="lab">${i+1}</div>`).join('')}${cls.map(c=>`<div class="hn">${esc(cLabel(c))}</div>${last8.map(d=>{const v=(ms.pctC[c.id]||{})[d];return `<div class="c" style="background:${pcol(v)}" title="${esc(c.name)} · ${d} · ${v===undefined?'—':v+'%'}"></div>`}).join('')}`).join('')}</div><div class="lab" style="margin-top:6px">أخضر ≥ 75% · أصفر 55–75% · أحمر أقل من 55% · رمادي لا يوجد اجتماع. الأرقام = آخر ${last8.length} اجتماعات (من الأقدم للأحدث).</div>`:'<div class="empty">لسه مفيش حضور كفاية.</div>';
  const risk=riskListMs(ms),hi=risk.filter(o=>o.tag==='high').length;
  const rr=risk.slice(0,15).map(o=>`<div class="row"><div>${esc(o.x.full_name)}<small>${esc(cname(o.x.class_id))} · ${o.why}</small></div><span class="tag${o.tag==='high'?' r':''}">${o.tag==='high'?'خطر عالي':'متابعة'}</span></div>`).join('');
  const top=S.servees.filter(x=>x.active&&x.class_id).map(x=>({x,st:servStat(x,ms.H)})).filter(o=>o.st.sessions>=4).sort((a,b)=>b.st.pct-a.st.pct||b.st.sessions-a.st.sessions).slice(0,5);
  const topH=top.map(o=>`<div class="row"><div style="flex:1">${esc(o.x.full_name)} · ${esc(cname(o.x.class_id))}${pbar(o.st.pct)}</div><div class="pct">${o.st.pct}%</div></div>`).join('')||'<div class="empty">محتاج 4 اجتماعات على الأقل.</div>';
  /* الافتقاد */
  const d30=ago(30),fu=(S.fu||[]).filter(f=>f.followup_date>=d30&&S.servees.some(x=>x.id===f.servee_id));
  const abs2=S.servees.filter(x=>x.active&&x.class_id&&servStat(x,histInfo(90)).streak>=2),fuSet=new Set(fu.map(f=>f.servee_id));
  const visited=abs2.filter(x=>fuSet.has(x.id)).length;
  const firstFu={};fu.forEach(f=>{if(!firstFu[f.servee_id]||f.followup_date<firstFu[f.servee_id])firstFu[f.servee_id]=f.followup_date});
  const ids=Object.keys(firstFu),back=ids.filter(id=>(S.ah||[]).some(r=>r.servee_id===id&&r.status==='present'&&r.att_date>firstFu[id])).length;
  const fuH=`<div class="row"><div>اتفتقد<small>من اللي غابوا اجتماعين أو أكتر</small></div><b>${visited} من ${abs2.length}</b></div>${pbar(abs2.length?Math.round(visited*100/abs2.length):0)}<div class="row" style="margin-top:8px"><div>حضروا بعد الافتقاد<small>حضروا اجتماع بعد أول افتقاد</small></div><b class="up">${back} من ${ids.length}${ids.length?' ('+Math.round(back*100/ids.length)+'%)':''}</b></div>`;
  /* التحضير والتوزيعة */
  const d14=ago(14),prepC=new Set((S.lp||[]).filter(x=>x.prep_date>=d14&&x.status==='ready').map(x=>x.class_id)).size;
  const du=dutyRows().filter(x=>x.meet_date>=ago(28)&&x.meet_date<=today()),dd=du.filter(x=>x.status==='done').length;
  const sv=srvSeries();
  return `<div class="card"><h2>تحليلات الخدمة</h2>${uiSet('rd',[[28,'آخر 4 أسابيع'],[56,'آخر 8 أسابيع'],[90,'آخر 3 شهور']],S.rd||56)}<button class="s" data-a="exp" data-id="servees">تصدير Excel (CSV)</button></div>
  <div class="card"><h2>اتجاه الحضور</h2>${trendSvg(ms.series.slice(-8),sv.series.slice(-8))}</div>
  <div class="card"><h2>خريطة الحضور <small>كل فصل × كل اجتماع</small></h2>${heat}</div>
  <div class="card"><h2>مين بينقطع؟ <small>${risk.length} مخدوم${hi?' · '+hi+' خطر عالي':''}</small></h2>${rr||'<div class="empty">مفيش حد معرّض للانقطاع. ✓</div>'}${risk.length>15?`<p class="ph">عرضنا أول 15 من ${risk.length}. القايمة الكاملة في تبويب الافتقاد.</p>`:''}</div>
  <div class="card"><h2>أكتر المخدومين التزاماً</h2>${topH}</div>
  <div class="card"><h2>الافتقاد <small>آخر 30 يوم</small></h2>${fuH}</div>
  <div class="card"><h2>التحضير والتوزيعة</h2><div class="row"><div>فصول حضّرت الدرس<small>آخر أسبوعين (تحضير جاهز)</small></div><b>${prepC} من ${S.classes.length}</b></div><div class="row"><div>مهام التوزيعة اللي خلصت<small>آخر 4 أسابيع</small></div><b>${du.length?Math.round(dd*100/du.length)+'% ('+dd+' من '+du.length+')':'—'}</b></div></div>`;
}

function vHome(){return vHome0()+(isAdmin()?healthCard():'')}
/* ===== الرئيسية: 4 أرقام · كارت النهارده بشريط تقدّم · اختصارات · محتاج انتباهك · والقوايم في الآخر ===== */
function vHome0(){
  const act=S.servees.filter(x=>x.active),srv=S.profiles.filter(p=>(p.role==='servant'||(p.role==='secretary'&&S.cs.some(c=>c.servant_id===p.id)))&&p.active),pend=S.profiles.filter(p=>p.pending&&!p.active);
  const P=S.att.filter(a=>a.status==='present').length,B=S.att.filter(a=>a.status==='absent').length;
  const bd=act.filter(x=>x.birth_date).map(x=>({x,...nextBday(x.birth_date)})).filter(o=>o.days<=7).sort((a,b)=>a.days-b.days);
  const lbl=o=>o.days===0?'النهارده':o.days===1?'بكرة':'بعد '+o.days+' أيام · '+o.date.toLocaleDateString('ar-EG',{day:'numeric',month:'long'});
  const ms=S.ah===null?null:meetStats(56),sv=ms?srvSeries():{series:[]},ser=ms?ms.series:[];
  const lastP=ser.length?ser[ser.length-1]:null,lastS=sv.series.length?sv.series[sv.series.length-1]:null;
  const newM=act.filter(x=>(x.created_at||'').slice(0,10)>=ago(30)).length,thin=S.classes.filter(c=>S.cs.filter(x=>x.class_id===c.id).length<2).length;
  const dShort=a=>{if(a.length<2)return'';const d=a[a.length-1]-a[a.length-2];return d===0?'<i>ثابت</i>':`<i class="${d>0?'up':'dn'}">${d>0?'▲':'▼'} ${Math.abs(d)}%</i>`};
  const k=(t,v,sub,tab)=>`<div data-a="tab" data-id="${tab}" role="button" tabindex="0"><b>${v}</b><span>${t}</span>${sub||''}</div>`;
  const nAct=act.length,notYet=Math.max(0,nAct-S.att.length),pr=nAct?Math.round(S.att.length*100/nAct):0;
  const items=ms?homeItems(ms,pend):[];
  const li=o=>`<div class="r2 tap" data-a="tab" data-id="${o.tab}" role="button" tabindex="0"><span class="dot" style="background:${o.c}"></span><div class="m"><span class="t">${o.t}</span>${o.s?`<span class="u">${o.s}</span>`:''}</div><b style="color:${o.c}">${o.n}</b><span class="go" aria-hidden="true">‹</span></div>`;
  const bdRow=o=>{const ph=normPhone(o.x.phone||'');const wa=ph?`<a target="_blank" rel="noopener" class="ib" title="تهنئة" aria-label="تهنئة ${esc(o.x.full_name)}" href="https://wa.me/20${ph.slice(1)}?text=${encodeURIComponent('كل سنة وانت طيب يا '+o.x.full_name.split(' ')[0]+' 🎂 ربنا يفرّح قلبك. خدمة إعدادي')}">🎂</a>`:'';return `<div class="r2">${av(o.x)}<div class="m"><span class="t">${esc(o.x.full_name)}</span><span class="u">${esc(cname(o.x.class_id))} · ${lbl(o)}</span></div>${wa}</div>`};
  return uiHead('الرئيسية',{sub:`<span>${fdate(S.date)}</span>`,act:'<button class="ah-b" data-a="tab" data-id="att">✓ الحضور</button>'})
  +`<div class="k4">${k('المخدومين',nAct,newM?`<i class="up">+${newM} جدد</i>`:'','servees')}${k('حضور آخر اجتماع',lastP===null?'—':lastP+'%',dShort(ser),'ana')}${k('الخدام',srv.length,thin?`<i class="dn">${thin} فصل ناقص</i>`:'','srv')}${k('حضور الخدام',lastS===null?'—':lastS+'%',dShort(sv.series),'sat')}</div>`
  +`<div class="hero" data-a="tab" data-id="att" role="button" tabindex="0"><div><small>${fdate(S.date)}</small><h3>النهارده</h3><p>${S.att.length?`حاضر ${P} · غايب ${B} · لسه ما اتسجّلش ${notYet}`:'لسه ما اتسجّلش حد · دوس وسجّل الحضور'}</p><div class="prog"><div style="width:${pr}%"></div></div><p>اتسجّل ${S.att.length} من ${nAct} · ${pr}%</p></div><div class="go" aria-hidden="true">✓</div></div>`
  +uiChips([['follow','📞 الافتقاد'],['comp','🏆 المسابقات'],['servees','➕ مخدوم'],['ana','📈 التحليلات']].filter(([t])=>!S._T||S._T.has(t)),null,'tab')
  +`<div class="gh">محتاج انتباهك${items.length?` <small>${items.length}</small>`:''}</div><div class="lst">${items.map(li).join('')||'<div class="empty" style="padding:14px">مفيش حاجة محتاجة انتباه دلوقتي. ✓</div>'}</div>`
  +(pend.length?`<div class="gh">مستنيين موافقة <small>${pend.length}</small></div><div class="lst">${pend.map(p=>`<div class="r2"><div class="m"><span class="t">${esc(p.full_name||'بدون اسم')}${badge(p.section)}</span>${p.phone?`<span class="u" dir="ltr" style="text-align:right">${esc(p.phone)}</span>`:'<span class="u">حساب جديد</span>'}</div><button class="s on" data-a="togUser" data-id="${p.id}">موافقة</button></div>`).join('')}</div>`:'')
  +absCard(absList(),5,true)
  +`<div class="gh">أعياد ميلاد الأسبوع <small>${bd.length}</small></div><div class="lst">${bd.map(bdRow).join('')||'<div class="empty" style="padding:14px">مفيش أعياد ميلاد الأسبوع ده.</div>'}</div>`
  +(ms?`<div class="card"><h2>اتجاه الحضور <small>آخر 8 اجتماعات</small></h2>${trendSvg(ser.slice(-8),sv.series.slice(-8))}</div>${gradeCard(ms)}`:'');
}
const TBL={profiles:'مستخدم',servees:'مخدوم',classes:'فصل',class_servants:'ربط خادم بفصل',parent_links:'ربط ولي أمر',invites:'دعوة'};
const OPL={INSERT:'إضافة',UPDATE:'تعديل',DELETE:'حذف'};
const FLD={full_name:'الاسم',name:'الاسم',phone:'التليفون',father_phone:'هاتف الأب',mother_phone:'هاتف الأم',school:'المدرسة',confession_father:'أب الاعتراف',role:'الدور',active:'التفعيل',pending:'الموافقة',section:'القسم',class_id:'الفصل',address:'العنوان',contact_phone:'رقم التواصل',notes:'ملاحظات',birth_date:'الميلاد',stage:'المرحلة',revoked:'ملغاة',archived_at:'الأرشفة',archive_reason:'سبب الأرشفة'};
async function loadAudit(){const r=await sb.from('audit_log').select('*').order('at',{ascending:false}).limit(200);S.aud=r.error?[]:(r.data||[]);S.audErr=r.error?r.error.message:''}
function fv(k,x){if(x===null||x===undefined||x==='')return'—';if(typeof x==='boolean')return x?'نعم':'لا';if(k==='class_id')return cname(x);if(k==='role')return ROLES[x]||x;if(k==='section')return SEC[x]||x;if(k==='archived_at')return fdate(String(x).slice(0,10));return String(x)}
function vAudit(){
  const L=(S.aud||[]).filter(a=>!S.af||a.table_name===S.af);
  return `<div class="card"><h2>سجل العمليات</h2><select data-a="auditf"><option value="">كل الأنواع</option>${Object.entries(TBL).map(([k,n])=>`<option value="${k}"${S.af===k?' selected':''}>${n}</option>`).join('')}</select>${S.audErr?`<p class="err">${esc(S.audErr)}</p>`:''}
  ${L.map(a=>{const o=a.old_row||{},n=a.new_row||{},nm=n.full_name||n.name||o.full_name||o.name||'';
    let det='';if(a.op==='UPDATE'){det=Object.keys(FLD).filter(k=>JSON.stringify(o[k])!==JSON.stringify(n[k])).map(k=>FLD[k]+': '+fv(k,o[k])+' ← '+fv(k,n[k])).join(' | ')}
    return `<div class="row"><div><b>${OPL[a.op]||a.op}</b> ${TBL[a.table_name]||esc(a.table_name)}${nm?' · '+esc(nm):''}<small>${esc(pname(a.actor)==='؟'?'النظام':pname(a.actor))} · ${new Date(a.at).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'})}</small>${det?`<small>${esc(det)}</small>`:''}</div></div>`}).join('')||'<div class="empty">مفيش عمليات.</div>'}</div>`;
}
function parseCSV(t){const rows=[];let r=[],c='',q=false;t=t.replace(/^\uFEFF/,'');for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}else if(ch==='"')q=true;else if(ch===','||ch===';'||ch==='\t'){r.push(c);c=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';if(r.some(x=>x.trim()))rows.push(r);r=[]}else c+=ch}r.push(c);if(r.some(x=>x.trim()))rows.push(r);return rows}
const nd=x=>{x=String(x||'').replace(/[\u0660-\u0669]/g,c=>c.charCodeAt(0)-0x660).trim();if(/^\d{5}(\.\d+)?$/.test(x)&&+x>=10000&&+x<=60000)x=new Date(Math.round((+x-25569)*864e5)).toISOString().slice(0,10);let m=x.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})$/),y,mo,d;if(m){y=m[1];mo=m[2];d=m[3]}else{m=x.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/);if(!m)return null;d=m[1];mo=m[2];y=m[3]}const s=`${y}-${mo.padStart(2,'0')}-${d.padStart(2,'0')}`,t=new Date(s+'T00:00:00');return isNaN(t)||t.getMonth()+1!==+mo?null:s};
function buildImport(text,cid){
  const R=Array.isArray(text)?text:parseCSV(text);if(!R.length)return null;
  const col={name:0,srv:-1,phone:1,fph:-1,mph:-1,birth:2,addr:3,school:-1,conf:-1,notes:4},h=R[0].map(nz),isH=h.some(x=>x.includes('اسم')||x==='name');
  if(isH){
    const hasP=x=>/هاتف|تليفون|موبايل|phone|mobile/.test(x),f=p=>h.findIndex(p);
    col.name=f(x=>(x.includes('اسم')||x==='name')&&!x.includes('مدرس')&&!x.includes('خادم'));
    col.srv=f(x=>x.includes('خادم')||x.includes('مسئول')||x.includes('مسؤول'));
    col.fph=f(x=>hasP(x)&&/(^|\s)(ال)?اب($|\s)|father/.test(x));
    col.mph=f(x=>hasP(x)&&/(^|\s)(ال)?ام($|\s)|mother/.test(x));
    col.phone=f((x,i)=>hasP(x)&&i!==col.fph&&i!==col.mph);
    col.birth=f(x=>x.includes('ميلاد')||x.includes('birth'));
    col.addr=f(x=>x.includes('عنوان')||x.includes('address'));
    col.school=f(x=>x.includes('مدرس')||x.includes('school'));
    col.conf=f(x=>x.includes('اعتراف'));
    col.notes=f(x=>x.includes('ملاحظ')||x.includes('note'));
  }
  const pool=classServants(cid)||[],all=(S.profiles||[]).filter(p=>p.active&&p.role==='servant'),pn=p=>nz(p.full_name||'');
  const findSrv=nm=>{const k=nz(nm);if(!k)return null;let m=pool.filter(p=>pn(p)===k);if(m.length===1)return m[0];m=all.filter(p=>pn(p)===k);if(m.length===1)return m[0];m=pool.filter(p=>pn(p)&&(pn(p).includes(k)||k.includes(pn(p))));return m.length===1?m[0]:null};
  const exP=new Set(S.servees.map(x=>normPhone(x.phone||'')).filter(Boolean)),exN=new Set(S.servees.map(x=>nz(x.full_name))),seen=new Set(),ok=[],rej=[];let dup=0,bad=0;
  R.slice(isH?1:0).forEach((r,ri)=>{
    const g=i=>i>=0&&r[i]!==undefined?String(r[i]).trim():'',name=g(col.name),rowNo=ri+(isH?2:1);
    if(!r.some(c=>String(c==null?'':c).trim()))return;
    if(!name){bad++;rej.push({row:rowNo,name:'(بدون اسم)',why:['اكتب اسم المخدوم']});return}
    const ph=g(col.phone),np=normPhone(ph),key=nz(name)+'|'+(np||'');
    if((np&&exP.has(np))||exN.has(nz(name))||seen.has(key)){dup++;return}
    const sn=g(col.srv),sv=findSrv(sn);
    const chk=checkNewServee({name,class_id:cid,servant_id:sv?sv.id:'',phone:ph,father_phone:g(col.fph),mother_phone:g(col.mph),birth_date:nd(g(col.birth)),address:g(col.addr),school:g(col.school),confession_father:g(col.conf),notes:g(col.notes)});
    if(!sv&&sn)chk.clean.notes=((chk.clean.notes?chk.clean.notes+' · ':'')+'الخادم في الملف: '+sn).trim();
    if(chk.errors.length){rej.push({row:rowNo,name,why:chk.errors});return}
    seen.add(key);ok.push(chk.clean);
  });
  return{cid,ok,dup,bad,rej};
}
/* تسجيل حضور واحد: بيحدّث الصف على الجهاز على طول من غير ما يجيب حضور اليوم كله من النت */
function attLocal(M,sid,st,note){
  const k=M?'matt':'att',hk=M?'mah':'ah';
  S[k]=(S[k]||[]).filter(x=>x.servee_id!==sid);if(st!=='clear')S[k].push({servee_id:sid,status:st,note:note||''});
  if(Array.isArray(S[hk])){S[hk]=S[hk].filter(x=>!(x.servee_id===sid&&x.att_date===S.date));if(st!=='clear')S[hk].push({servee_id:sid,att_date:S.date,status:st})}
  S._cms=null;
}
async function attSet(M,sid,st,note){
  const r=M?await sb.rpc('kh_mass_mark',{p_servee:sid,p_date:S.date,p_status:st,p_note:st==='excused'?note:null})
    :st==='excused'?await sb.rpc('kh_mark_excuse',{p_servee:sid,p_date:S.date,p_note:note}):await sb.rpc('kh_mark',{p_servee:sid,p_date:S.date,p_status:st});
  if(r.error)return toast(M?mErr(r.error):rpcErr(r.error));
  attLocal(M,sid,st,note);render();
}
/* سبب الاعتذار: اختيارات بضغطة بدل سؤال مكتوب فيه «مسافر» جاهزة */
const EXC_R=['مسافر','مريض','امتحانات','ظروف عائلية'];
BS.exc=id=>{const[k,sid]=String(id).split('|'),x=(S.allSv||S.servees).find(y=>y.id===sid);if(!x)return null;
  return{t:'سبب اعتذار '+fst(x.full_name)+(k==='m'?' عن القداس':''),h:`<div class="sact" style="grid-template-columns:1fr 1fr">${EXC_R.map(r=>`<button data-a="excGo" data-id="${r}">${r}</button>`).join('')}</div><div class="card" style="margin-top:10px"><input id="exc_t" maxlength="120" placeholder="سبب تاني..." aria-label="سبب تاني"><button class="p" data-a="excGo" data-id="_">حفظ السبب ده</button></div><div class="sact"><button data-a="excGo" data-id="">معتذر من غير سبب</button></div>`}};
/* ===== الحضور: هيدر (حاضر/الإجمالي + تقدّم + التاريخ) · تبويبات مين وإيه · شرائح الفصول · زرار 3 حالات لكل واحد ===== */
const attWhoTabs=()=>{const L=[['att','المخدومين'],['sat',canManage()?'الخدام':'حضوري'],['secatt','الأمناء']].filter(([k])=>!S._T||S._T.has(k));return L.length>1?uiTabs(L,S.tab,'tab'):''};
const triBtns=(a,id,cur,order=['present','excused','absent'])=>`<div class="tri" role="group">${order.map(k=>`<button class="${cur===k?'on ':''}k${k==='present'?1:k==='excused'?2:3}" data-a="${a}" data-id="${id}|${k}" aria-pressed="${cur===k}">${SST[k]}</button>`).join('')}</div>`;
const avBtn=(x,a)=>`<button class="avb" data-a="${a}" data-id="${x.id}" aria-label="${x.photo_path?'غيّر صورة':'ضيف صورة'} ${esc(x.full_name||'')}" title="${x.photo_path?'غيّر الصورة':'ضيف صورة'}">${av(x)}</button>`;
const dWarn=d=>d&&d!==today()?`<button class="ah-w" data-a="toToday">⚠ ده مش تاريخ النهارده · ارجع للنهارده</button>`:'';
const attStats=(P,B,E,R)=>`<div class="sts"><span class="ok">حاضر ${P}</span><span class="no">غايب ${B}</span><span class="ex">معتذر ${E}</span><span>لسه ${R}</span></div>`;
function attServeeView(M){
  const T=M?'حضور القداس':'حضور المخدومين';
  if(!aCl().length)return uiHead(T)+attWhoTabs()+MK_TABS()+'<div class="card"><div class="empty">مفيش فصول لسه.</div></div>';
  const src=M?S.matt:S.att,cid=attCid(),L=attServees(cid),A=Object.fromEntries(src.map(a=>[a.servee_id,a.status])),N=Object.fromEntries(src.map(a=>[a.servee_id,a.note||'']));
  const P=L.filter(x=>A[x.id]==='present').length,B=L.filter(x=>A[x.id]==='absent').length,E=L.filter(x=>A[x.id]==='excused').length,R=L.length-P-B-E;
  const cls=aCl(),myc=new Set(canManage()?[]:(S.cs||[]).filter(x=>x.servant_id===S.p.id).map(x=>x.class_id)),chips=cls.length>1?uiChips([['all','كل الفصول',attServees('all').length]].concat(cls.slice().sort((a,b)=>(myc.has(b.id)?1:0)-(myc.has(a.id)?1:0)).map(c=>[c.id,(myc.has(c.id)?'★ ':'')+cLabel(c),attServees(c.id).length])),cid,'attChip'):'';
  const row=x=>`<div class="row ar"><div class="who">${avBtn(x,'photo')}<div>${esc(x.full_name)}${clsTag(x,cid)}${A[x.id]==='excused'?`<small>معتذر${N[x.id]?' · '+esc(N[x.id]):''}</small>`:''}</div></div>${triBtns(M?'mmark':'mark',x.id,A[x.id])}</div>`;
  return uiHead(T,{n:P+'/'+L.length,nl:'حاضر',act:'<button class="ah-b" data-a="scan" aria-label="مسح كارت QR">📷 QR</button>',sub:`<input type="date" data-a="attDate" value="${S.date}" max="${today()}" aria-label="التاريخ"><span>اتسجّل ${P+B+E} من ${L.length}</span>${dWarn(S.date)}`,prog:L.length?Math.round((P+B+E)*100/L.length):0})
  +attWhoTabs()+MK_TABS()+chips+attStats(P,B,E,R)
  +`<button class="b48 warn" data-a="restAbs"${R?'':' disabled'}>سجّل الباقي غياب (${R})</button><div data-qa></div><!--att-x-->`
  +`<div class="lst">${L.map(row).join('')||'<div class="empty" style="padding:14px">مفيش مخدومين في الفصل ده.</div>'}</div>`+(R?`<button class="b48" data-x="qAll">✓ حضّر كل اللي لسه (${R})</button>`:'');
}
function vAtt(){return attServeeView(isMass())}
const SAT_GR=[['1','خدام أولى'],['2','خدام تانية'],['3','خدام تالتة'],['0','خدام غير محدد الفصل']];
const grNorm=t=>String(t||'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه');
const clsGrade=c=>{const t=grNorm((c.name||'')+' '+(c.stage||''));return /اول/.test(t)?'1':/تان|ثان/.test(t)?'2':/تالت|ثالث/.test(t)?'3':''};
const srvGrade=p=>{const g=srvClasses(p.id).map(clsGrade).filter(Boolean).sort();return g[0]||'0'};
const srvSection=p=>p.section||(srvClasses(p.id).find(c=>c.section)||{}).section||'';
const SST={present:'حاضر',absent:'غايب',excused:'معتذر'};
const servList=()=>S.profiles.filter(p=>p.role==='servant'&&p.active);
const secList=()=>S.profiles.filter(p=>p.role==='secretary'&&p.active);
const attList=()=>servList().concat(secList());
function vSat(){
  if(!canManage()){
    const M=isMass(),SA=M?S.sma:S.sa,H=SA.filter(x=>x.servant_id===S.p.id).sort((a,b)=>b.att_date.localeCompare(a.att_date)),P=H.filter(x=>x.status==='present').length,B=H.filter(x=>x.status==='absent').length,E=H.filter(x=>x.status==='excused').length,pc=P+B?Math.round(P*100/(P+B)):null;
    const col=st=>st==='present'?'#1b7a43':st==='excused'?'var(--mut)':'var(--red)';
    return uiHead(M?'حضوري في القداس':'حضوري',{n:pc===null?'—':pc+'%',nl:'نسبة الحضور',prog:pc})+attWhoTabs()+MK_TABS()+'<!--sat-x-->'
    +`<div class="lst"><div class="r2">${avBtn(S.p,'sphoto')}<div class="m"><span class="t">${esc(S.p.full_name||'')}</span><span class="u">${S.p.photo_path?'اضغط على الصورة عشان تغيّرها':'اضغط على الدايرة وضيف صورتك'}</span></div></div></div>`
    +attStats(P,B,E,0).replace(/<span>لسه 0<\/span>/,'')
    +`<div class="gh">آخر الأيام <small>${Math.min(30,H.length)}</small></div><div class="lst">${H.slice(0,30).map(h=>`<div class="r2"><div class="m"><span class="t">${fdate(h.att_date)}</span></div><b style="color:${col(h.status)}">${SST[h.status]}</b></div>`).join('')||'<div class="empty" style="padding:14px">لسه مفيش حضور متسجّل.</div>'}</div>`;
  }
  const M=isMass(),SA=M?S.sma:S.sa,L=attList(),A=Object.fromEntries(SA.filter(x=>x.att_date===S.date).map(x=>[x.servant_id,x.status]));
  const P=L.filter(x=>A[x.id]==='present').length,B=L.filter(x=>A[x.id]==='absent').length,E=L.filter(x=>A[x.id]==='excused').length,R=L.length-P-B-E;
  const row=x=>{const q=srvPct(x.id,56,SA);return `<div class="row ar"><div class="who">${avBtn(x,'sphoto')}<div>${esc(x.full_name||'بدون اسم')}<small>${q.n?`حضور ${q.pct}% آخر 8 أسابيع${q.n>=3&&q.pct<60?' <span class="tag r">غير منتظم</span>':''}`:'لسه مفيش حضور آخر 8 أسابيع'}</small></div></div>${triBtns(M?'smmark':'smark',x.id,A[x.id])}</div>`};
  const grp=(arr,title)=>arr.length?`<div class="card gcard"><div class="gh">${title}<small>${arr.length}</small></div><div class="lst">${arr.map(row).join('')}</div></div>`:'';
  const byGrade=(arr,pre)=>SAT_GR.map(([k,n])=>grp(arr.filter(x=>x.role!=='secretary'&&srvGrade(x)===k),pre+n)).join('');
  const secs=isAdmin()&&!S.sec?[['boys','خدمة بنين'],['girls','خدمة بنات']]:[['','']];
  let body=secs.map(([sc,sn])=>grp(L.filter(x=>x.role==='secretary'&&(!sc||x.section===sc)),sn?'أمناء '+sn:'أمناء الخدمة')+byGrade(sc?L.filter(x=>srvSection(x)===sc):L,sn?sn+' · ':'')).join('');
  if(isAdmin()&&!S.sec)body+=grp(L.filter(x=>x.role!=='secretary'&&!srvSection(x)),'بدون قسم')+grp(L.filter(x=>x.role==='secretary'&&!x.section),'أمناء بدون قسم');
  return uiHead(M?'حضور الخدام · القداس':'حضور الخدام',{n:P+'/'+L.length,nl:'حاضر',act:'<!--sat-act-->',sub:`<input type="date" data-a="satDate" value="${S.date}" max="${today()}" aria-label="التاريخ"><span>اتسجّل ${P+B+E} من ${L.length}</span>${dWarn(S.date)}`,prog:L.length?Math.round((P+B+E)*100/L.length):0})
  +attWhoTabs()+MK_TABS()+attStats(P,B,E,R)+`<button class="b48 warn" data-a="satRest"${R?'':' disabled'}>سجّل الباقي غياب (${R})</button><div data-qa></div><!--sat-x-->`
  +(body||'<div class="card"><div class="empty">مفيش خدام مفعّلين لسه.</div></div>')+(R?`<button class="b48" data-x="qAll" style="margin-top:12px">✓ حضّر كل اللي لسه (${R})</button>`:'');
}
/* ===== حضور القداس (مخدومين وخدام): جداول منفصلة عن الاجتماع (27_mass_attendance.sql) ===== */
const isMass=()=>S.mk==='mass';
const MK_TABS=()=>uiTabs([['meeting','🗓 الاجتماع'],['mass','⛪ القداس']],isMass()?'mass':'meeting','mk');
const mErr=e=>rpcErr(e);
const MASS_TH=3;
/* إحصائية قداس مخدوم: قداسات الفصل = الأيام اللي اتسجّل فيها قداس لأي حد من الفصل. المعتذر مش بيتحسب غياب ومش بيقطع العدّ */
function massStat(x,rows,sv,days){
  const d0=new Date(Date.now()-days*864e5).toISOString().slice(0,10),cls=new Set((sv||[]).filter(y=>x.class_id&&y.class_id===x.class_id).map(y=>y.id)),m={},ds=new Set();
  for(const r of rows||[]){if(r.att_date<d0)continue;if(cls.has(r.servee_id))ds.add(r.att_date);if(r.servee_id===x.id)m[r.att_date]=r.status}
  const first=[(x.created_at||'').slice(0,10),...Object.keys(m)].filter(Boolean).sort()[0]||'';
  let pr=0,ab=0,ex=0,streak=0,stop=false,last=null;
  const dates=[...ds].filter(d=>d>=first).sort().reverse();
  for(const d of dates){const s=m[d];if(s==='present'){pr++;if(!last)last=d;stop=true}else if(s==='excused')ex++;else{ab++;if(!stop)streak++}}
  const n=pr+ab;
  return{sessions:n,present:pr,absent:ab,excused:ex,pct:n?Math.round(pr*100/n):null,streak,last,m,dates};
}
function vAttMass(){return attServeeView(true)}
function massProfileCard(x){
  const st=massStat(x,S.mah,S.servees,90),sd=d=>new Date(d+'T00:00:00').toLocaleDateString('ar-EG',{day:'numeric',month:'numeric'});
  return `<div class="card"><h2>حضور القداس (آخر 90 يوم)</h2><div class="cnt">${st.dates.length?`<span>حاضر ${st.present}</span><span>غايب ${st.absent}</span>${st.excused?`<span>معتذر ${st.excused}</span>`:''}${st.sessions?`<span>نسبة الحضور ${st.pct}%</span>`:''}`:'<span>لسه مفيش حضور قداس متسجّل</span>'}</div>
    ${st.dates.length?`<div class="cnt"><span${st.streak>=MASS_TH?' style="color:var(--red);font-weight:700"':''}>غياب متتالي عن القداس: ${st.streak}</span>${st.last?`<span>آخر حضور قداس ${fdate(st.last)}</span>`:''}</div>
    <div class="pfl">${st.dates.slice(0,12).map(d=>{const s=st.m[d];return `<span class="chip ${s==='present'?'ok':s==='excused'?'':'no'}">${s==='present'?'✓':s==='excused'?'–':'✗'} ${sd(d)}</span>`}).join('')}</div>`:''}</div>`;
}
function parentMassBlock(x){
  const H=(S.mhist||[]).filter(h=>h.servee_id===x.id);
  if(!H.length)return '';
  const P=H.filter(h=>h.status==='present').length,B=H.filter(h=>h.status==='absent').length,E=H.filter(h=>h.status==='excused').length;
  return `<h2 style="margin-top:12px">حضور القداس</h2><div class="cnt"><span>حاضر ${P}</span><span>غايب ${B}</span>${E?`<span>معتذر ${E}</span>`:''}${P+B?`<span>نسبة الحضور ${Math.round(P*100/(P+B))}%</span>`:''}</div>
  ${H.slice(0,8).map(h=>`<div class="row"><div>${fdate(h.att_date)}</div><span style="font-weight:700;color:${h.status==='present'?'#1b7a43':h.status==='excused'?'var(--mut)':'var(--red)'}">${h.status==='present'?'حاضر':h.status==='excused'?'معتذر':'غايب'}</span></div>`).join('')}`;
}
function massRepCards(days,cls){
  const d0=ago(days);
  const crow=cls.map(c=>{
    const act=S.servees.filter(x=>x.active&&x.class_id===c.id),ids=new Set(act.map(x=>x.id)),by={};
    for(const r of S.mah||[]){if(r.att_date<d0||!ids.has(r.servee_id))continue;(by[r.att_date]=by[r.att_date]||{})[r.servee_id]=r.status}
    const ds=Object.keys(by).sort(),pcts=ds.map(d=>{const v=Object.values(by[d]),pr=v.filter(s=>s==='present').length,ex=v.filter(s=>s==='excused').length,den=act.length-ex;return den>0?Math.round(pr*100/den):0});
    return{c,act,ds,avg:pcts.length?Math.round(pcts.reduce((a,b)=>a+b,0)/pcts.length):null};
  });
  const cl=`<div class="card"><h2>حضور القداس · الفصول</h2>${crow.map(o=>`<div class="row"><div>${esc(cLabel(o.c))}<small>${o.act.length} مخدوم · ${o.ds.length} قداس</small></div><div style="width:40%;text-align:left">${o.avg===null?'—':o.avg+'%'}${bar(o.avg)}</div></div>`).join('')||'<div class="empty">مفيش فصول.</div>'}</div>`;
  let sv='';
  if(canManage()&&S.profiles.length){
    const L=attList().map(p=>({p,...srvPct(p.id,days,S.sma)})).filter(o=>o.n).sort((a,b)=>(a.pct??101)-(b.pct??101));
    sv=`<div class="card"><h2>حضور الخدام في القداس (${L.length})</h2>${L.map(o=>`<div class="row"><div>${esc(o.p.full_name||'بدون اسم')}${o.p.role==='secretary'?'<span class="bd">أمين</span>':''}</div><div style="width:40%;text-align:left">${o.pct===null?'—':o.pct+'%'}${bar(o.pct)}</div></div>`).join('')||'<div class="empty">لسه مفيش حضور قداس متسجّل للخدام.</div>'}</div>`;
  }
  return cl+sv;
}
/* ===== توزيعة الأسبوع: مهام الخدام (فقرة / مسابقة / متابعة) + مين خلّص ومين اعتذر ===== */
const DK={segment:'تحضير فقرة',lesson:'شرح الدرس',competition:'تجهيز مسابقة',followup:'متابعة مخدومين',other:'أخرى'};
const DS={todo:'لسه',doing:'جاري',done:'خلّص',declined:'اعتذر'};
const DC={todo:'#eee',doing:'#fde9b8',done:'#cfeedd',declined:'#f3d6d2'};
const dutyOpen=x=>x.status==='todo'||x.status==='doing';
const ftime=t=>{const [h,m]=String(t||'0:0').split(':').map(Number);return (h%12||12)+':'+String(m||0).padStart(2,'0')+(h>=12?' م':' ص')};
const dstat=st=>`<span class="bd" style="background:${DC[st]||'#eee'}">${DS[st]||st}</span>`;
const dcls=x=>{const c=x.class_id&&S.classes.find(k=>k.id===x.class_id);return c?' · '+esc(cLabel(c)):''};
async function loadDuty(){
  const r=await sb.from('duties').select('*').order('meet_date',{ascending:false}).order('meet_time').limit(600);
  S.dty=r.error?[]:(r.data||[]);S.dtyErr=r.error?r.error.message:'';
}
const dutyRows=()=>{const a=S.dty||[];if(!secOn())return a;const pu=new Set(S.profiles.map(q=>q.id));return a.filter(x=>pu.has(x.assigned_to))};
function dutyBadge(){
  const td=today(),A=dutyRows();
  const n=canManage()?A.filter(x=>x.status==='declined'&&x.meet_date>=td).length:A.filter(x=>x.assigned_to===S.p.id&&dutyOpen(x)&&x.meet_date>=td).length;
  return n?(canManage()?' ⚠️':' ')+'('+n+')':'';
}
function vDuty(){
  if(!S.dty)return '<div class="card"><div class="empty">جاري التحميل...</div></div>';
  return (S.dtyErr?`<div class="card"><div class="empty" style="color:var(--red)">تعذّر تحميل التوزيعة. لو أول مرة: شغّل ملف <b dir="ltr">18_weekly_duties.sql</b> في Supabase.<small dir="ltr" style="text-align:left">${esc(S.dtyErr)}</small></div></div>`:'')+(canManage()?vDutyMgr():vDutyMine());
}
function vDutyMine(){
  const td=today(),all=dutyRows().filter(x=>x.assigned_to===S.p.id);
  const up=all.filter(x=>x.meet_date>=td).sort((a,b)=>(a.meet_date+a.meet_time).localeCompare(b.meet_date+b.meet_time));
  const past=all.filter(x=>x.meet_date<td).slice(0,10);
  const btn=(x,st,n,cls)=>`<button class="s${cls?' '+cls:''}" data-a="dutySt" data-id="${x.id}|${st}">${n}</button>`;
  const card=x=>`<div class="card"${x.status==='declined'?' style="border-color:var(--red)"':x.status==='done'?' style="opacity:.8"':''}>
    <div class="row" style="border-top:0;padding:0 0 6px;align-items:flex-start"><div><h2 style="margin:0">${esc(x.title)}</h2><small>${DK[x.kind]||''}${dcls(x)} · ${fdate(x.meet_date)} · ${ftime(x.meet_time)}</small></div>${dstat(x.status)}</div>
    ${x.details?`<p style="margin:6px 0;white-space:pre-wrap">${esc(x.details)}</p>`:''}
    ${x.status==='declined'?`<p class="empty" style="color:var(--red)">سبب اعتذارك: ${esc(x.decline_reason||'')}</p>`:''}
    <div class="acts" style="justify-content:flex-start">${x.status==='todo'?btn(x,'doing','بدأت')+btn(x,'done','خلّصت ✓','on')+btn(x,'declined','اعتذار','d'):x.status==='doing'?btn(x,'done','خلّصت ✓','on')+btn(x,'declined','اعتذار','d')+btn(x,'todo','رجوع لسه'):btn(x,'todo','رجوع')}</div></div>`;
  const open=up.filter(dutyOpen).length;
  return `<div class="card"><h2>توزيعتي</h2><div class="cnt"><span>مطلوب مني ${open}</span><span>خلّصت ${up.filter(x=>x.status==='done').length}</span>${up.some(x=>x.status==='declined')?`<span>اعتذرت ${up.filter(x=>x.status==='declined').length}</span>`:''}</div><button class="s" data-a="dutyRefresh">🔄 تحديث</button></div>
  ${up.map(card).join('')||'<div class="card"><div class="empty">مفيش مهام عليك في الاجتماعات الجاية.</div></div>'}
  ${past.length?`<div class="card"><h2>اللي فاتت</h2>${past.map(x=>`<div class="row"><div>${esc(x.title)}<small>${fdate(x.meet_date)}</small></div>${dstat(x.status)}</div>`).join('')}</div>`:''}`;
}
BS.dutyNew=()=>{if(!canManage())return null;if(!S._dutyForm)vDutyMgr();return{t:'توزيعة جديدة',h:S._dutyForm}};
function vDutyMgr(){
  const td=today(),A=dutyRows(),sv=servList().sort((a,b)=>(a.full_name||'').localeCompare(b.full_name||'','ar'));
  const dates=[...new Set(A.map(x=>x.meet_date))].sort().reverse();
  if(!S.dd||!dates.includes(S.dd))S.dd=dates.filter(d=>d>=td).slice(-1)[0]||dates[0]||'';
  const D=A.filter(x=>x.meet_date===S.dd),cnt=st=>D.filter(x=>x.status===st).length;
  let ht='';try{ht=localStorage.getItem('khedma_dtime')||''}catch(_){}
  const sname_=p=>esc(p.full_name||'بدون اسم')+(isAdmin()&&p.section?badge(p.section):'');
  const form=`<div class="card">
    <div class="acts" style="justify-content:space-between;margin-bottom:4px"><b id="du_cnt">اختار الخدام (0)</b><span><button class="s" data-a="dutyAll">اختيار الكل</button><button class="s" data-a="dutyNone">مسح</button></span></div>
    <input type="search" data-a="msgfind" placeholder="ابحث باسم الخادم" autocomplete="off" aria-label="بحث">
    <div class="pkbox">${sv.map(p=>`<label class="pk smlbl" data-n="${esc(nz(p.full_name))}"><input type="checkbox" class="duck" data-a="dutyCk" value="${p.id}"><span class="nm">${esc(p.full_name||'بدون اسم')}</span>${isAdmin()&&p.section?`<span class="bd">${esc(SEC[p.section]||'')}</span>`:''}</label>`).join('')||'<div class="empty">مفيش خدام.</div>'}</div>
    <select id="du_k" data-a="dutyKind">${Object.entries(DK).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select>
    <input id="du_t" maxlength="120" placeholder="المطلوب (مثال: فقرة قصة القديس مار مينا)">
    <textarea id="du_n" rows="2" maxlength="1000" placeholder="تفاصيل (اختياري): الأدوات، المدة، أسماء المخدومين..."></textarea>
    <select id="du_c"><option value="">الفصل (اختياري)</option>${opts(S.classes,cLabel)}</select>
    <div class="two"><input id="du_d" type="date" value="${S.dd&&S.dd>=td?S.dd:td}" aria-label="تاريخ الاجتماع"><input id="du_h" type="time" value="${esc(ht)}" aria-label="ساعة الاجتماع"></div>
    <button class="p" data-a="dutyAdd">توزيع وإرسال إشعار للخادم</button></div>`;
  S._dutyForm=form;
  const dec=A.filter(x=>x.status==='declined'&&x.meet_date>=td);
  const decCard=dec.length?`<div class="card" style="border-color:var(--red)"><h2>⚠️ اعتذروا عن التوزيعة (${dec.length})</h2>${dec.map(x=>{const p=S.profiles.find(q=>q.id===x.assigned_to)||{};return `<div class="row" style="align-items:flex-start"><div><b>${sname_(p)}</b> · ${esc(x.title)}<small>${DK[x.kind]||''}${dcls(x)} · ${fdate(x.meet_date)} · ${ftime(x.meet_time)}</small><small style="color:var(--red)">السبب: ${esc(x.decline_reason||'—')}</small></div><div class="acts"><select id="du_re_${x.id}" style="width:auto;margin:0"><option value="">أسندها لـ...</option>${opts(sv.filter(q=>q.id!==x.assigned_to),q=>q.full_name||'بدون اسم')}</select><button class="s on" data-a="dutyRe" data-id="${x.id}">إسناد</button></div></div>`}).join('')}</div>`:'';
  const by={};D.forEach(x=>(by[x.assigned_to]=by[x.assigned_to]||[]).push(x));
  const ord={declined:0,todo:1,doing:2,done:3};
  const groups=Object.entries(by).map(([id,L])=>({p:S.profiles.find(q=>q.id===id)||{id,full_name:'؟'},L:L.sort((a,b)=>ord[a.status]-ord[b.status])}))
    .sort((a,b)=>(a.L.every(x=>x.status==='done')-b.L.every(x=>x.status==='done'))||(a.p.full_name||'').localeCompare(b.p.full_name||'','ar'));
  const none=sv.filter(p=>!by[p.id]);
  const times=[...new Set(D.map(x=>ftime(x.meet_time)))].join(' / ');
  const list=S.dd?`<div class="card"><h2>${fdate(S.dd)}${times?' · '+times:''}</h2>
    ${uiChips(dates.slice(0,12).map(d=>{const L=A.filter(x=>x.meet_date===d);return [d,(d===td?'النهارده · ':'')+fdate(d),L.filter(x=>x.status==='done').length+'/'+L.length]}),S.dd,'dutyDay')}
    <div class="cnt"><span>✅ خلّص ${cnt('done')}</span><span>⏳ جاري ${cnt('doing')}</span><span>🕓 لسه ${cnt('todo')}</span><span>❌ اعتذر ${cnt('declined')}</span></div>
    <div class="acts" style="justify-content:flex-start"><button class="s" data-a="dutyRefresh">🔄 تحديث</button>${D.some(dutyOpen)?`<button class="s on" data-a="dutyNudge">🔔 ذكّر اللي لسه (${D.filter(dutyOpen).length})</button>`:''}</div></div>
    ${groups.map(g=>`<div class="card"><h2>${sname_(g.p)} <small style="display:inline;font-weight:400;color:var(--mut)">خلّص ${g.L.filter(x=>x.status==='done').length} من ${g.L.length}</small></h2>${g.L.map(x=>`<div class="row" style="align-items:flex-start"><div>${esc(x.title)} ${dstat(x.status)}<small>${DK[x.kind]||''}${dcls(x)}${x.details?' · '+esc(x.details.length>90?x.details.slice(0,90)+'…':x.details):''}</small>${x.status==='declined'?`<small style="color:var(--red)">السبب: ${esc(x.decline_reason||'—')}</small>`:''}${x.status==='done'&&x.done_at?`<small>خلّص ${new Date(x.done_at).toLocaleString('ar-EG',{weekday:'long',hour:'numeric',minute:'2-digit'})}</small>`:''}</div><div class="acts">${x.status==='done'?`<button class="s" data-a="dutySt" data-id="${x.id}|todo">رجوع</button>`:x.status!=='declined'?`<button class="s on" data-a="dutySt" data-id="${x.id}|done">تم</button>`:''}<button class="s d" data-a="dutyDel" data-id="${x.id}">حذف</button></div></div>`).join('')}</div>`).join('')}
    ${none.length?`<div class="card"><h2>من غير توزيعة (${none.length})</h2><div class="empty">${none.map(p=>esc(p.full_name||'بدون اسم')).join(' · ')}</div></div>`:''}`
    :'<div class="card"><div class="empty">لسه مفيش توزيعة. ابدأ بإضافة أول مهمة من زرار ＋.</div></div>';
  return decCard+list+uiFab('bs','توزيعة جديدة','dutyNew');
}
const PST={todo:'لم يبدأ',doing:'جاري',ready:'جاهز'};
const PF=[['pv','main_verse','الآية الرئيسية',2],['pg','spiritual_goal','الهدف الروحي من الدرس',2],['pi','intro_aid','مقدمة أو وسيلة إيضاح',3],['pl','lesson_verse','آية الدرس',2],['pp','preamble','تمهيد للدرس',3],['ps_','summary','ملخص الدرس',4]];
function prepEvalCard(cur){
  if(isAdmin())return cur.id?`<div class="card"><h2>تقييم أبونا</h2><textarea id="pe" rows="3" maxlength="2000" placeholder="اكتب تقييمك لتحضير الدرس">${esc(cur.father_eval||'')}</textarea><button class="p" data-a="prepEval" data-id="${cur.id}">حفظ التقييم وإرساله لخدام الفصل</button></div>`:'<div class="card"><h2>تقييم أبونا</h2><div class="empty">الخادم لسه ما حفظش تحضير لليوم ده.</div></div>';
  return cur.father_eval?`<div class="card" style="border-color:var(--gold)"><h2>تقييم أبونا</h2><p style="margin:0;white-space:pre-wrap">${esc(cur.father_eval)}</p>${cur.eval_at?`<small style="color:var(--mut)">${new Date(cur.eval_at).toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})}</small>`:''}</div>`:'';
}
function vPrep(){
  if(!S.classes.length)return '<div class="card"><div class="empty">مفيش فصل مربوط بيك لسه. اطلب من أبونا يربطك بفصل.</div></div>';
  const cid=acid(),cur=S.lp.find(p=>p.class_id===cid&&p.prep_date===S.pd)||{},mg=canManage();
  const miss=mg?S.classes.filter(c=>!S.lp.some(p=>p.class_id===c.id&&p.prep_date===S.pd&&p.status==='ready')):[];
  const L=S.lp.filter(p=>p.class_id===cid);
  return `<div class="card"><h2>تحضير الدرس</h2>
  ${uiChips(S.classes.map(c=>[c.id,cLabel(c)]),cid,'attChip')}
  <input type="date" data-a="prepDate" value="${S.pd}" aria-label="تاريخ الدرس">
  <input id="pt" maxlength="150" placeholder="عنوان الدرس" value="${esc(cur.topic||'')}">
  ${PF.map(([id,k,lb,rw])=>`<label style="display:block;font-weight:600;font-size:14px;margin:2px 0">${lb}</label><textarea id="${id}" rows="${rw}" maxlength="3000">${esc(cur[k]||'')}</textarea>`).join('')}
  <textarea id="pn" rows="2" maxlength="2000" placeholder="ملاحظات إضافية (اختياري)">${esc(cur.notes||'')}</textarea>
  <select id="ps">${Object.entries(PST).map(([k,n])=>`<option value="${k}"${(cur.status||'todo')===k?' selected':''}>${n}</option>`).join('')}</select>
  <button class="p" data-a="prepSave">حفظ التحضير</button>
  ${cur.approved?'<p class="empty">✓ معتمد من الأمين. أي تعديل من الخادم هيلغي الاعتماد.</p>':''}</div>
  ${prepEvalCard(cur)}
  ${mg?`<div class="card"><h2>لسه ما جهّزوش في ${fdate(S.pd)} (${miss.length})</h2>${miss.map(c=>`<div class="row"><div>${esc(cLabel(c))}</div></div>`).join('')||'<div class="empty">كل الفصول جاهزة.</div>'}</div>`:''}
  <div class="card"><h2>تحضيرات الفصل (${L.length})</h2>${L.map(p=>`<div class="row"><div>${fdate(p.prep_date)}<span class="bd">${PST[p.status]||''}</span>${p.approved?'<span class="bd" style="background:#cfeedd">معتمد</span>':''}<small>${esc(p.topic||'من غير موضوع')}</small></div><div class="acts"><button class="s" data-a="prepOpen" data-id="${p.prep_date}">فتح</button>${mg&&p.status==='ready'?`<button class="s${p.approved?' on':''}" data-a="prepApp" data-id="${p.id}">${p.approved?'إلغاء الاعتماد':'اعتماد'}</button>`:''}</div></div>`).join('')||'<div class="empty">لسه مفيش تحضير للفصل ده.</div>'}</div>`;
}
/* سجل الحضور بيتحمّل عند الحاجة بس (مش مع كل فتحة) عشان نقل البيانات على Supabase */
const HIST_TABS={home:90,classes:90,mycls:90,mysv:90,follow:90,rep:90,ana:90},MASS_TABS=new Set(['rep','ana']);
async function loadFu(){const f=await fetchAll(()=>sb.from('followups').select('*').order('followup_date',{ascending:false}).order('created_at',{ascending:false}));S.fu=fSv(f.error?[]:(f.data||[]))}
/* رسالة شكر للمنتظمين (مخدومين + خدام): واتساب أو إشعار في التطبيق */
function tkCard(){
  const th=S.tkth||80,H=histInfo(90),M=[];
  S.servees.filter(x=>x.active&&x.class_id&&(!S.f||x.class_id===S.f)).forEach(x=>{const st=servStat(x,H);if(st.sessions>=3&&st.pct!==null&&st.pct>=th)M.push({x,st})});
  M.sort((a,b)=>b.st.pct-a.st.pct||String(a.x.full_name||'').localeCompare(String(b.x.full_name||''),'ar'));
  const V=canManage()?servList().map(p=>({p,st:srvStats(p.id)})).filter(o=>o.st.n>=3&&o.st.pct!==null&&o.st.pct>=th).sort((a,b)=>b.st.pct-a.st.pct):[];
  const mrow=({x,st})=>{const kid=normPhone(x.phone||''),par=normPhone(x.father_phone||x.mother_phone||''),ph=kid||par;
    const msg=kid?'أهلاً يا '+fst(x.full_name)+'، شكرًا على التزامك وحضورك المنتظم معانا. ربنا يباركك ويفرّح قلبك. خدمة إعدادي':'أهلاً بحضرتك، حابين نشكر '+fst(x.full_name)+' على التزامه وحضوره المنتظم معانا. ربنا يباركه ويبارككم. خدمة إعدادي';
    return `<div class="row"><div class="who">${av(x,40)}<div>${esc(x.full_name)}<small>${esc(cname(x.class_id))} · حضور ${st.pct}% (${st.present} من ${st.sessions})</small></div></div><div class="acts">${ph?`<a class="s" target="_blank" rel="noopener" style="text-decoration:none;display:inline-block" href="${waUrl(ph,msg)}">واتساب</a>`:''}${nb({s:x.id,m:'أهلاً بحضرتك، حابين نشكر '+fst(x.full_name)+' على التزامه وحضوره المنتظم معانا. ربنا يباركه ويبارككم. خدمة إعدادي'},'أولياء أمور '+x.full_name)}</div></div>`};
  const vrow=({p,st})=>{const ph=normPhone(p.phone||p.contact_phone||''),msg='أهلاً يا '+fst(p.full_name)+'، شكرًا على تعبك وانتظامك في الخدمة. ربنا يعوّض تعبك ويباركك. خدمة إعدادي';
    return `<div class="row"><div class="who">${av(p,40)}<div>${esc(p.full_name||'بدون اسم')}<small>حضور ${st.pct}% (${st.P} من ${st.n})</small></div></div><div class="acts">${ph?`<a class="s" target="_blank" rel="noopener" style="text-decoration:none;display:inline-block" href="${waUrl(ph,msg)}">واتساب</a>`:''}${nb({u:p.id,m:msg},p.full_name||'')}</div></div>`};
  return `<div class="card"><h2>🙏 رسالة شكر للمنتظمين</h2><small style="display:block;margin-bottom:6px">اللي نسبة حضورهم عالية في آخر 3 شهور. اختار واتساب (برسالة جاهزة) أو إشعار جوه التطبيق.</small><select data-a="tkth">${[70,80,90].map(n=>`<option value="${n}"${th===n?' selected':''}>حضور ${n}% فأكتر</option>`).join('')}</select>
  <details class="mre" style="margin-top:8px"><summary class="s">المخدومين المنتظمين (${M.length})</summary>${M.map(mrow).join('')||'<div class="empty">مفيش حد بالنسبة دي.</div>'}</details>
  ${canManage()?`<details class="mre" style="margin-top:8px"><summary class="s">الخدام المنتظمين (${V.length})</summary>${V.map(vrow).join('')||'<div class="empty">مفيش حد بالنسبة دي.</div>'}</details>`:''}</div>`;
}
async function loadSFu(){const r=await fetchAll(()=>sb.from('servant_followups').select('*').order('followup_date',{ascending:false}).order('created_at',{ascending:false}));
  if(r.error){S.sfu=[];S.sfuErr=/PGRST205|servant_followups|42P01/.test(JSON.stringify(r.error))?'محتاج تشغّل ملف 46_servant_followups.sql على Supabase':'تعذّر تحميل افتقاد الخدام: '+r.error.message}else{S.sfu=r.data||[];S.sfuErr=''}}
const sfTodayRows=(id,k)=>(S.sfu||[]).filter(z=>z.servant_id===id&&z.kind===k&&String(z.followup_date).slice(0,10)===today());
const sfBtn=(id,k)=>{const on=sfTodayRows(id,k).length>0;return `<button class="s${on?' on':''}" data-a="fuSrv" data-k="${k}" data-id="${id}" aria-pressed="${on}">${on?'✓ ':''}${FK[k]}</button>`};
function sfCard(){
  if(!canManage())return '';
  if(S.sfu===undefined){if(!S._sfp){S._sfp=1;loadSFu().then(()=>{S._sfp=0;render()}).catch(()=>{S._sfp=0;S.sfu=[]})}return '<div class="card"><h2>افتقاد الخدام</h2><div class="empty">جاري التحميل...</div></div>'}
  const last=id=>(S.sfu||[]).find(z=>z.servant_id===id);
  const L=servList().map(p=>({p,lf:last(p.id)})).sort((a,b)=>{const x=a.lf?String(a.lf.followup_date):'',y=b.lf?String(b.lf.followup_date):'';return x===y?String(a.p.full_name||'').localeCompare(String(b.p.full_name||''),'ar'):x<y?-1:1});
  const rows=L.map(({p,lf})=>{const ph=normPhone(p.phone||p.contact_phone||''),cl=srvClasses(p.id).map(c=>esc(cLabel(c))).join(' · ');
    const msg='أهلاً يا '+fst(p.full_name)+'، وحشتنا في الخدمة وحبّينا نطمّن عليك. ربنا يباركك ويحفظك. خدمة إعدادي';
    return `<div class="row"><div class="who">${av(p,40)}<div>${esc(p.full_name||'بدون اسم')}<small>${cl||'غير مربوط بفصل'}</small>${lf?`<small>آخر افتقاد: ${FK[lf.kind]||''} ${fdate(String(lf.followup_date).slice(0,10))}${lf.by_id?fwho({servant_id:lf.by_id}):''}</small>`:'<small>لسه ما اتفتقدش</small>'}</div></div><div class="acts">${sfBtn(p.id,'call')}${sfBtn(p.id,'visit')}${sfBtn(p.id,'whatsapp')}${ph?`<a class="s" target="_blank" rel="noopener" style="text-decoration:none;display:inline-block" href="${waUrl(ph,msg)}">رسالة واتساب</a><a class="s" style="text-decoration:none;display:inline-block" href="tel:${ph}">اتصال</a>`:''}</div></div>`}).join('');
  const open=!!S.sfo,ttl=`<h2 data-a="sfToggle" role="button" tabindex="0" aria-expanded="${open}" style="cursor:pointer;margin:0;display:flex;justify-content:space-between;align-items:center">افتقاد الخدام (${L.length}) <span style="font-size:14px;color:var(--mut)">${open?'إخفاء ▴':'إظهار ▾'}</span></h2>`;
  if(!open)return `<div class="card">${ttl}</div>`;
  return `<div class="card">${ttl}<small style="display:block;margin:6px 0">الأقدم افتقادًا في الأول. دوس على نوع الافتقاد يتعلّم، ودوس عليه تاني يتلغي. "رسالة واتساب" بتفتح الواتساب برسالة جاهزة.</small>${S.sfuErr?`<div class="empty" style="color:var(--red)">${esc(S.sfuErr)}</div>`:''}${rows||'<div class="empty">مفيش خدام.</div>'}</div>`;
}
/* كاش على الجهاز (IndexedDB): السجل القديم بيتحفظ، وكل فتحة بعد كده بنجيب آخر 3 أسابيع بس */
const KV={db:null,
  open(){return KV.db||(KV.db=new Promise((res,rej)=>{try{const r=indexedDB.open('khedma_cache',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}}))},
  async get(k){try{const d=await KV.open();return await new Promise(res=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})}catch(_){return null}},
  async set(k,v){try{const d=await KV.open();await new Promise(res=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=t.onerror=t.onabort=()=>res()})}catch(_){}},
  async clear(){try{const d=await KV.open();await new Promise(res=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').clear();t.oncomplete=t.onerror=t.onabort=()=>res()})}catch(_){}}};
const HIST_FULL_TTL=7*864e5,HIST_RECENT=21,PK={p:'present',a:'absent',e:'excused'};
/* الرد المضغوط من السيرفر: {ids:[uuid...], d:{تاريخ:{p:[فهارس],a:[...],e:[...]}}} */
function packedToDays(x){const ids=(x&&x.ids)||[],d=(x&&x.d)||{},out={};for(const dt in d){const o=d[dt]||{};out[dt]={};for(const k in PK)out[dt][k]=(o[k]||[]).map(i=>ids[i]).filter(Boolean)}return out}
function daysToRows(days,d0,idk='servee_id'){const rows=[];for(const dt in days){if(dt<d0)continue;const o=days[dt];for(const k in PK)for(const id of o[k]||[])rows.push({[idk]:id,att_date:dt,status:PK[k]})}return rows}
async function packedLoad(key,rpc,days,idk){
  if(S._noRpc&&S._noRpc[rpc])return null;
  const ck=key+':'+S.p.id,from=ago(days),rf=ago(HIST_RECENT),c=await KV.get(ck);
  const fresh=!!(c&&c.days&&c.full&&Date.now()-c.full<HIST_FULL_TTL&&c.from<=from),pf=fresh?rf:from;
  const r=await sb.rpc(rpc,{p_from:pf});
  if(r.error||!r.data){(S._noRpc=S._noRpc||{})[rpc]=1;return null}
  const nd=packedToDays(r.data);let merged;
  if(fresh){merged={};for(const dt in c.days)if(dt<pf)merged[dt]=c.days[dt];Object.assign(merged,nd)}else merged=nd;
  await KV.set(ck,{full:fresh?c.full:Date.now(),from:fresh?c.from:from,days:merged});
  return daysToRows(merged,from,idk);
}
async function cachePatch(key,date,rows){
  try{if(!S.p)return;const ck=key+':'+S.p.id,c=await KV.get(ck);if(!c||!c.days)return;
    const o={p:[],a:[],e:[]},M={present:'p',absent:'a',excused:'e'};rows.forEach(r=>{const k=M[r.status];if(k)o[k].push(r.servee_id)});
    c.days[date]=o;await KV.set(ck,c)}catch(_){}
}
/* قايمة المخدومين: بتتحفظ على الجهاز وكل فتحة بنجيب اللي اتغيّر بس (محتاجة عمود updated_at من ملف 40) */
const SV_TTL=3*864e5,svCmp=(a,b)=>(a.full_name||'').localeCompare(b.full_name||'','ar')||(a.id<b.id?-1:1),maxUp=rows=>rows.reduce((m,x)=>x.updated_at>m?x.updated_at:m,'');
async function loadServees(){
  const ck='sv:'+(S.p?S.p.id:''),c=await KV.get(ck);
  if(c&&c.rows&&c.since&&c.full&&Date.now()-c.full<SV_TTL&&!S._noSvDelta){
    const since=new Date(Date.parse(c.since)-12e4).toISOString();
    const [d,i]=await Promise.all([fetchAll(()=>sb.from('servees').select('*').gte('updated_at',since).order('id')),fetchAll(()=>sb.from('servees').select('id').order('id'))]);
    if(!d.error&&!i.error){
      const alive=new Set((i.data||[]).map(x=>x.id)),m=new Map(c.rows.filter(x=>alive.has(x.id)).map(x=>[x.id,x]));
      (d.data||[]).forEach(x=>{if(alive.has(x.id))m.set(x.id,x)});
      const rows=[...m.values()].sort(svCmp);await KV.set(ck,{full:c.full,since:maxUp(rows)||c.since,rows});
      return{data:rows,error:null};
    }
    S._noSvDelta=true;
  }
  const r=await fetchAll(()=>sb.from('servees').select('*').order('full_name').order('id'));
  if(!r.error){const rows=r.data||[];if(rows.length&&rows[0].updated_at!==undefined)await KV.set(ck,{full:Date.now(),since:maxUp(rows),rows})}
  return r;
}
async function loadHist(days=90){
  const [rows]=await Promise.all([packedLoad('ah','kh_att_packed',days),loadFu()]);
  let data=rows;
  if(!data){const a=await fetchAll(()=>sb.from('attendance_days').select('servee_id,att_date,status').gte('att_date',ago(days)).order('att_date',{ascending:false}).order('servee_id'));if(a.error)toast('تعذّر تحميل سجل الحضور: '+a.error.message);data=a.error?[]:(a.data||[])}
  S.ah=fSv(data);S.ahDays=days;S.ahAt=Date.now();S._cms=null;
}
/* ===== كارت صحة النظام (أبونا بس) ===== */
const mbf=n=>Math.round((n||0)/1048576)+' MB';
function healthCard(){
  const h=S.hl;let body='<small style="display:block;margin-bottom:8px">بيقيس حجم قاعدة البيانات والصور. نقل البيانات (Egress) مش بيتقاس من التطبيق، شوفه من Supabase ← Usage.</small>';
  if(h==='load')body+='<div class="empty">جاري الفحص...</div>';
  else if(h&&h.err)body+=`<div class="empty">${esc(h.err)}</div>`;
  else if(h){
    const bar=(t,v,lim)=>{const p=Math.min(100,Math.round(v*100/lim)),c=p>=90?'var(--red)':p>=75?'#e3b55a':'#2f8a55';return `<div class="row"><div style="flex:1">${t}<small>${mbf(v)} من ${mbf(lim)} (${p}%)${p>=90?' · قريب جداً من الحد':p>=75?' · بيقرّب من الحد':''}</small><div class="bar2"><div style="width:${p}%;background:${c}"></div></div></div></div>`};
    body+=bar('قاعدة البيانات (الحد المجاني 500MB)',h.db_bytes,500*1048576)+bar('الصور والملفات (الحد المجاني 1GB)',h.storage_bytes,1024*1048576)
      +`<small style="display:block;margin-top:6px">${h.servees} مخدوم · ${h.attendance_rows} سجل حضور · ${h.audit_rows} سجل عمليات</small>`;
  }
  return `<div class="card"><h2>🩺 صحة النظام</h2>${body}<div class="acts" style="justify-content:flex-start;margin-top:8px"><button class="s on" data-a="health">فحص دلوقتي</button><button class="s" data-a="clrCache">مسح كاش السجل</button></div></div>`;
}
async function loadHealth(){
  S.hl='load';render();
  const r=await sb.rpc('kh_health');
  S.hl=r.error?{err:/kh_health|PGRST202|42883/.test(JSON.stringify(r.error))?'محتاج تشغّل ملف 40_perf_rpc.sql على Supabase مرة واحدة.':'تعذّر الفحص: '+r.error.message}:r.data;
  render();
}
function ensureHist(days=90){
  if(S.ah!==null&&(S.ahDays||0)>=days)return Promise.resolve();
  if(S._hp&&(S._hpDays||0)>=days)return S._hp;
  S._hpDays=days;
  const p=S._hp=loadHist(days).catch(()=>{if(S.ah===null)S.ah=[];S.ahDays=days;toast('تعذّر تحميل سجل الحضور')}).finally(()=>{if(S._hp===p)S._hp=null});
  return p;
}
function ensureMass(){
  if((S.mahDays||0)>=90)return Promise.resolve();
  if(S._mp)return S._mp;
  const p=S._mp=loadMassHist(90).catch(()=>{S.mah=S.mah||[]}).finally(()=>{S.mahDays=90;if(S._mp===p)S._mp=null});
  return p;
}
async function loadMassHist(days=90){
  let rows=await packedLoad('mh','kh_mass_packed',days);
  if(!rows){const r=await fetchAll(()=>sb.from('mass_attendance').select('servee_id,att_date,status').gte('att_date',ago(days)).order('att_date',{ascending:false}).order('servee_id'));rows=r.error?[]:(r.data||[])}
  S.mah=fSv(rows);
}
function histInfo(days){
  const d0=new Date(Date.now()-days*864e5).toISOString().slice(0,10),sv=new Map(S.servees.map(x=>[x.id,x])),byS={},datesByC={};
  for(const r of S.ah||[]){if(r.att_date<d0)continue;const x=sv.get(r.servee_id);if(!x||!x.active||!x.class_id)continue;(byS[r.servee_id]=byS[r.servee_id]||{})[r.att_date]=r.status;(datesByC[x.class_id]=datesByC[x.class_id]||new Set()).add(r.att_date)}
  return{byS,datesByC};
}
function servStat(x,H){
  const m=H.byS[x.id]||{},first=[(x.created_at||'').slice(0,10),...Object.keys(m)].filter(Boolean).sort()[0]||'',
    ds=[...(H.datesByC[x.class_id]||[])].filter(d=>d>=first).sort().reverse();
  let pr=0,streak=0,stop=false,last=null;
  for(const d of ds){if(m[d]==='present'){pr++;if(!last)last=d;stop=true}else if(!stop)streak++}
  return{sessions:ds.length,present:pr,absent:ds.length-pr,pct:ds.length?Math.round(pr*100/ds.length):null,streak,last};
}
const FK={call:'هاتفي',visit:'منزلي',whatsapp:'واتس اب',message:'رسالة'},FKF=['call','visit','whatsapp'],FS={open:'متابعة',done:'تم'};
/* علامة "اتفتقد" في صف المخدوم: آخر افتقاد اتسجّل (من غير التلقائي) */
const fuBadge=id=>{if(!S.fu)return'';const f=S.fu.find(z=>z.servee_id===id&&z.status==='done'&&!String(z.note||'').startsWith('[تلقائي]'));if(!f)return'';
  const d=Math.round((new Date(today()+'T00:00:00')-new Date(String(f.followup_date).slice(0,10)+'T00:00:00'))/864e5),t=d<=0?'النهارده':d===1?'امبارح':'من '+d+' يوم';
  return `<small><span class="bd" style="background:${d<=0?'#dcefe3':'#eef1ee'}">✅ اتفتقد ${FK[f.kind]||''} · ${t}</span>${fwho(f)}</small>`};
/* افتقادات النهارده (يدوي، تم) من نوع معيّن لمخدوم: بتحدد الزرار يتلوّن ولا لأ، والضغط عليه تاني بيلغيها (زي الحضور والغياب) */
const fuTodayRows=(id,k)=>(S.fu||[]).filter(z=>z.servee_id===id&&z.kind===k&&z.status==='done'&&!String(z.note||'').startsWith('[تلقائي]')&&String(z.followup_date).slice(0,10)===today());
const fuBtn=(id,k)=>{const on=fuTodayRows(id,k).length>0;return `<button class="s${on?' on':''}" data-a="fuServee" data-k="${k}" data-id="${id}" aria-pressed="${on}">${on?'✓ ':''}افتقاد ${FK[k]}</button>`};
const fwho=f=>{const n=pname(f.servant_id);return n&&n!=='؟'?' · '+esc(n):''};
const fuStaff=()=>{const L=attList();return(S.p&&!L.some(p=>p.id===S.p.id)?[S.p].concat(L):L).slice().sort((a,b)=>String(a.full_name||'').localeCompare(String(b.full_name||''),'ar'))};
const bar=p=>`<div style="height:8px;background:var(--line);border-radius:4px;min-width:60px"><div style="width:${p||0}%;height:8px;background:var(--gold);border-radius:4px"></div></div>`;
/* ===== الحالات الخاصة: مخدومين محتاجين رعاية أو متابعة خاصة (45_special_cases.sql) ===== */
const SPK={family:'ظروف عائلية',health:'ظروف صحية',financial:'ظروف مادية',study:'دراسة',behavior:'سلوك',other:'أخرى'};
async function loadSc(){
  const r=await fetchAll(()=>sb.from('special_cases').select('*').order('created_at',{ascending:false}));
  if(r.error){S.sc=[];S.scErr=/PGRST205|special_cases|42P01/.test(JSON.stringify(r.error))?'محتاج تشغّل ملف 45_special_cases.sql على Supabase':'تعذّر تحميل الحالات: '+r.error.message}
  else{S.scErr='';const ids=new Set(S.servees.map(x=>x.id));S.sc=(r.data||[]).filter(c=>ids.has(c.servee_id))}
}
function spOpts(q){
  const k=nz(q||'').trim(),L=S.servees.filter(x=>x.active&&(!k||nz(x.full_name).includes(k)||(x.phone||'').includes(String(q).trim()))).sort((a,b)=>(a.full_name||'').localeCompare(b.full_name||'','ar'));
  return `<option value="">${k?(L.length?'اختار المخدوم ('+L.length+' نتيجة)':'مفيش نتيجة'):'اختار المخدوم'}</option>`+L.map(x=>`<option value="${x.id}"${k&&L.length===1?' selected':''}>${esc(x.full_name)}${x.class_id?' · '+esc(cname(x.class_id)):''}</option>`).join('');
}
const spOpenSet=()=>new Set((S.sc||[]).filter(c=>c.status==='open').map(c=>c.servee_id));
function vSpec(){
  if(S.sc===undefined||S.sc===null){if(!S._scL){S._scL=1;loadSc().then(()=>{S._scL=0;render()})}return fuTabs()+'<div class="card"><div class="empty">جاري التحميل...</div></div>'}
  if(S.scErr)return fuTabs()+`<div class="card"><h2>الحالات الخاصة</h2><div class="empty">${esc(S.scErr)}</div></div>`;
  const st=S.sps||'open',kd=S.spk||'';
  const L=S.sc.filter(c=>(st==='all'||c.status===st)&&(!kd||c.kind===kd)),sv=new Map(S.servees.map(x=>[x.id,x]));
  const form=`<div class="card"><h2>إضافة حالة خاصة</h2><small style="display:block;margin-bottom:6px">الحالات دي سرّية: بتظهر للخدام والأمناء وأبونا بس، مش لأولياء الأمور.</small>
  <input id="spq" type="search" data-a="spfind" placeholder="ابحث بالاسم أو التليفون..." autocomplete="off"><select id="spsv">${spOpts('')}</select>
  <select id="spkd">${Object.entries(SPK).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select>
  <textarea id="spn" rows="3" placeholder="التفاصيل واللي المطلوب (اختياري)"></textarea><button class="p" data-a="spAdd">إضافة</button></div>`;
  const rows=L.map(c=>{const x=sv.get(c.servee_id);return `<div class="row"><div class="who">${x?av(x,40):''}<div>${esc(x?x.full_name:'؟')}<span class="bd">${SPK[c.kind]||esc(c.kind)}</span>${c.status==='closed'?'<span class="bd" style="background:#dbeadf">اتقفلت</span>':''}<small>${x?esc(cname(x.class_id)):''} · ${fdm(String(c.created_at).slice(0,10))}${c.created_by?' · '+esc(pname(c.created_by)):''}</small>${c.note?`<small style="white-space:pre-wrap">${esc(c.note)}</small>`:''}</div></div><div class="acts">${x?`<button class="s" data-a="pf" data-id="${x.id}">الملف</button>`:''}<button class="s${c.status==='open'?' on':''}" data-a="${c.status==='open'?'spDone':'spReopen'}" data-id="${c.id}">${c.status==='open'?'تم / اتقفلت':'إعادة فتح'}</button><button class="s d" data-a="spDel" data-id="${c.id}">حذف</button></div></div>`}).join('');
  S._spForm=form;
  return fuTabs()+`<div class="card"><h2>الحالات (${L.length})</h2>${uiSet('sps',[['open','المفتوحة'],['closed','المقفولة'],['all','الكل']],st)}${uiSet('spk',[['','كل الأنواع']].concat(Object.entries(SPK)),kd||'')}${rows||'<div class="empty">مفيش حالات بالشكل ده.</div>'}</div>`+uiFab('bs','إضافة حالة خاصة','spNew');
}
BS.spNew=()=>{if(!S._spForm)return null;return{t:'إضافة حالة خاصة',h:S._spForm.replace('<h2>إضافة حالة خاصة</h2>','')}};
/* ===== حضور الأمناء: أمين الخدمة يشوف أمناء قسمه ويسجّل حضور بعض (وحضوره هو كمان) ===== */
const secPeers=()=>S.profiles.filter(p=>p.role==='secretary'&&p.active&&(isAdmin()||p.id===S.p.id||p.section===S.p.section)).sort((a,b)=>(a.section||'').localeCompare(b.section||'')||(a.full_name||'').localeCompare(b.full_name||'','ar'));
async function loadSecAtt(){
  const ids=secPeers().map(p=>p.id);if(!ids.length){S.sar=[];return}
  const r=await fetchAll(()=>sb.from('servant_attendance').select('servant_id,att_date,status').in('servant_id',ids).gte('att_date',ago(90)).order('att_date',{ascending:false}).order('servant_id'));
  if(r.error){S.sar=[];S.sarErr='تعذّر تحميل حضور الأمناء: '+r.error.message}else{S.sar=r.data||[];S.sarErr=''}
}
function vSecAtt(){
  if(!canManage())return '';
  if(S.sar===undefined||S.sar===null){if(!S._saL){S._saL=1;loadSecAtt().then(()=>{S._saL=0;render()})}return uiHead('حضور الأمناء')+attWhoTabs()+'<div class="card"><div class="empty">جاري التحميل...</div></div>'}
  const d=S.sad||today(),L=secPeers(),A=Object.fromEntries(S.sar.filter(x=>x.att_date===d).map(x=>[x.servant_id,x.status]));
  const P=L.filter(x=>A[x.id]==='present').length,B=L.filter(x=>A[x.id]==='absent').length,E=L.filter(x=>A[x.id]==='excused').length,R=L.length-P-B-E;
  const pct=id=>{const r=S.sar.filter(x=>x.servant_id===id&&x.att_date>=ago(56)),p=r.filter(x=>x.status==='present').length,a=r.filter(x=>x.status==='absent').length;return p+a?Math.round(p*100/(p+a)):null};
  const row=x=>{const q=pct(x.id),me=x.id===S.p.id;return `<div class="row ar"><div class="who"><span class="avb" style="cursor:default">${av(x)}</span><div>${esc(x.full_name||'بدون اسم')}${me?'<span class="bd">أنت</span>':''}${isAdmin()?badge(x.section):''}<small>${q!==null?`حضور ${q}% آخر 8 أسابيع`:'لسه مفيش حضور آخر 8 أسابيع'}</small></div></div>${triBtns('samark',x.id,A[x.id])}</div>`};
  const only=L.length<=1&&!isAdmin()?'<p class="empty">مش ظاهر ليك أمناء تانيين في قسمك. لو في أمناء تانيين، شغّل ملف 46_secretaries_see_each_other.sql على Supabase.</p>':'';
  return uiHead('حضور الأمناء',{n:P+'/'+L.length,nl:'حاضر',sub:`<input type="date" data-a="saDate" value="${d}" max="${today()}" aria-label="التاريخ"><span>اتسجّل ${P+B+E} من ${L.length}</span>${dWarn(d)}`,prog:L.length?Math.round((P+B+E)*100/L.length):0})
  +attWhoTabs()+attStats(P,B,E,R)+only+(S.sarErr?`<p class="err">${esc(S.sarErr)}</p>`:'')+'<p class="empty" style="padding:0 4px 8px;font-size:13px">الأمين بيسجّل حضور زمايله وحضوره هو. الضغطة على نفس الزرار تاني بتمسح التسجيل.</p>'
  +`<div class="lst">${L.map(row).join('')||'<div class="empty" style="padding:14px">مفيش أمناء مفعّلين.</div>'}</div>`;
}
/* تقرير الافتقاد الأسبوعي (من SQL ملف 30): عرض + نسخ + مشاركة واتساب */
const fuRepCard=()=>{if(!canManage())return'';const t=S.fur;
  return `<div class="card"><h2>📊 تقرير الافتقاد الأسبوعي</h2><small style="display:block;margin-bottom:8px">من أول الأسبوع (السبت) لحد النهارده، وبيجيلك كإشعار تلقائي كل جمعة.</small>${t?`<div style="white-space:pre-wrap;line-height:1.9;background:#f7f9f7;border:1px solid var(--line);border-radius:8px;padding:10px">${esc(t)}</div><div class="acts" style="margin-top:8px"><button class="s on" data-a="fuRepCopy">نسخ</button><a class="s" target="_blank" rel="noopener" style="text-decoration:none;display:inline-block" href="https://wa.me/?text=${encodeURIComponent(t)}">واتساب</a><button class="s" data-a="fuRepX">إخفاء</button></div>`:`<button class="p" data-a="fuRep">${S.furBusy?'جاري التحضير...':'اعرض تقرير الأسبوع'}</button>`}</div>`};
/* ===== الافتقاد: العدد في الهيدر · شرائح فصول ومعيار · اتصال/واتساب/تسجيل في كل صف · الأدوات في شيت ===== */
const fuTabs=()=>{const L=[['follow','📞 الافتقاد'],['spec','💛 الحالات الخاصة']].filter(([k])=>!S._T||S._T.has(k));return L.length>1?uiTabs(L,S.tab,'tab'):''};
const fuWa=x=>{const ph=normPhone(x.phone||'');return ph?'https://wa.me/20'+ph.slice(1)+'?text='+encodeURIComponent('أهلاً يا '+x.full_name.split(' ')[0]+'، افتقدناك في الاجتماع. ربنا يباركك ويحفظك. خدمة إعدادي'):''};
function fuPickCard(){
  const pk=S.servees.filter(x=>x.active&&(!S.f||x.class_id===S.f)).sort((p,q)=>(p.full_name||'').localeCompare(q.full_name||'','ar'));
  return `<div class="card"><h2>افتقاد أي مخدوم</h2><small style="display:block;margin-bottom:6px">لو عايز تفتقد حد من غير ما يكون غايب.</small><input type="search" data-sf="fupick" placeholder="ابحث بالاسم..." autocomplete="off" aria-label="بحث"><select id="fupick"><option value="">اختار المخدوم</option>${pk.map(x=>`<option value="${x.id}">${esc(x.full_name)}${x.class_id?' · '+esc(cname(x.class_id)):''}</option>`).join('')}</select><small>نوع الافتقاد</small><select id="fupk">${FKF.map(k=>`<option value="${k}">${FK[k]}</option>`).join('')}</select>${canManage()?`<small>مين اللي قام بالافتقاد</small><select id="fupw">${fuStaff().map(p=>`<option value="${p.id}"${p.id===S.p.id?' selected':''}>${esc(p.full_name||'بدون اسم')}</option>`).join('')}</select>`:`<small>القائم بالافتقاد: ${esc(S.p.full_name||'أنا')}</small>`}<textarea id="fupn" rows="2" placeholder="ملاحظات (اختياري)"></textarea><button class="p" data-a="fuQuick">حفظ الافتقاد</button><button class="s" data-a="fuPick" style="margin-top:8px">فتح نموذج كامل (تاريخ / متابعة)</button></div>`;
}
BS.futools=()=>({t:'أدوات المتابعة',h:fuRepCard()+fuPickCard()+sfCard()+tkCard()});
BS.fuRow=id=>{
  const x=S.servees.find(y=>y.id===id);if(!x)return null;
  const st=servStat(x,histInfo(90)),lf=(S.fu||[]).find(f=>f.servee_id===x.id),ph=normPhone(x.phone||''),w=fuWa(x);
  return{t:x.full_name,h:`<div class="lst"><div class="r2">${av(x)}<div class="m"><span class="t">${esc(cname(x.class_id))}</span><span class="u" style="white-space:normal">${absLine(st)}</span></div></div><div class="r2"><div class="m"><span class="t">الخادم المسؤول</span><span class="u" style="white-space:normal">${respName(x)}</span></div></div><div class="r2"><div class="m"><span class="t">آخر افتقاد</span><span class="u" style="white-space:normal">${lf?`${FK[lf.kind]||''} ${fdate(lf.followup_date)}${fwho(lf)} (${FS[lf.status]||''})`:'لسه ما اتفتقدش'}</span></div></div></div>
  <div class="sact">${ph?`<a href="tel:${ph}">📞 اتصال</a><a target="_blank" rel="noopener" href="${w}">💬 واتساب</a>`:nb({s:x.id,m:MSGP.abs(x)},'أولياء أمور '+x.full_name,undefined,'🔔 إشعار لأولياء الأمور')}<button data-a="fuOpen" data-id="${x.id}">📝 تسجيل افتقاد</button><button data-a="pf" data-id="${x.id}">📄 الملف</button></div>`};
};
function vFollow(){
  const tools='<button class="ah-b" data-a="bs" data-id="futools">🧰 أدوات المتابعة</button>';
  if(S.ah===null)return uiHead('الافتقاد',{act:tools})+'<div class="card"><div class="empty">جاري التحميل...</div></div>';
  const H=histInfo(90),th=S.th||3,fu=S.fu||[];
  const L=S.servees.filter(x=>x.active&&x.class_id&&(!S.f||x.class_id===S.f)).map(x=>({x,st:servStat(x,H)})).filter(o=>o.st.streak>=th).sort((a,b)=>b.st.streak-a.st.streak);
  let form='';
  if(S.fuf){const x=S.servees.find(y=>y.id===S.fuf);if(x)form=fuForm(x)}
  const rows=L.map(({x,st})=>{const ph=normPhone(x.phone||'');
    const wa=ph?`<a class="ib" target="_blank" rel="noopener" href="${fuWa(x)}" aria-label="واتساب ${esc(x.full_name)}" title="واتساب">💬</a>`:nb({s:x.id,m:MSGP.abs(x)},'أولياء أمور '+x.full_name,undefined,'🔔');
    const tel=ph?`<a class="ib" href="tel:${ph}" aria-label="اتصال بـ ${esc(x.full_name)}" title="اتصال">📞</a>`:'';
    return `<div class="r2">${av(x)}<div class="m tap" data-a="bs" data-id="fuRow|${x.id}" role="button" tabindex="0"><span class="t">${esc(x.full_name)}</span><span class="u">${esc(cname(x.class_id))} · غايب ${st.streak} ورا بعض${st.last?' · آخر حضور '+fdate(st.last):''}</span></div><div class="acts">${tel}${wa}<button class="ib on" data-a="fuOpen" data-id="${x.id}" aria-label="تسجيل افتقاد ${esc(x.full_name)}" title="تسجيل افتقاد">📝</button></div></div>`}).join('');
  const recent=fu.filter(f=>S.servees.some(x=>x.id===f.servee_id)).slice(0,30);
  const cl=S.classes.length>1?uiChips([['','كل الفصول']].concat(S.classes.map(c=>[c.id,cLabel(c)])),S.f||'','fuCls'):'';
  return uiHead('الافتقاد',{n:L.length,nl:'محتاج افتقاد',act:tools})+fuTabs()+form+cl+uiChips([2,3,4].map(n=>[String(n),'غياب '+n+' ورا بعض']),String(th),'fuTh')
  +`<div class="lst">${rows||'<div class="empty" style="padding:14px">مفيش حد محتاج افتقاد بالمعيار ده. ✓</div>'}</div>
  <div class="gh">آخر الافتقادات <small>${recent.length}</small></div><div class="lst">${recent.map(f=>`<div class="r2"><div class="m"><span class="t">${esc(sname(f.servee_id))}</span><span class="u">${FK[f.kind]||esc(f.kind)} · ${fdate(f.followup_date)}${fwho(f)}${f.note?' · '+esc(f.note):''}</span></div><div class="acts"><span class="bd">${FS[f.status]||esc(f.status)}</span>${f.status==='open'?`<button class="s" data-a="fuDone" data-id="${f.id}">تم</button>`:''}</div></div>`).join('')||'<div class="empty" style="padding:14px">لسه مفيش افتقادات متسجلة.</div>'}</div>`;
}
/* ===== التقرير الأسبوعي: الأسبوع بيبدأ سبت · اجتماع البنين الخميس · اجتماع البنات الأربع ===== */
const wkStart=d=>{const t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()-(t.getUTCDay()+1)%7);return t.toISOString().slice(0,10)};
const WR={present:3,excused:2,absent:1},wkPct=o=>o&&o.n?Math.round(o.p*100/o.n):null;
const WSEC={boys:{n:'بنين',off:5,day:'الخميس'},girls:{n:'بنات',off:4,day:'الأربع'}};
const fdm=d=>new Date(d+'T00:00:00').toLocaleDateString('ar-EG',{day:'numeric',month:'long'});
const wkDay=(k,sec)=>{const t=new Date(k+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+WSEC[sec].off);return t.toISOString().slice(0,10)};
const wkSum=a=>a.reduce((t,o)=>({p:t.p+o.p,e:t.e+o.e,n:t.n+o.n}),{p:0,e:0,n:0});
function weekStats(sRows,aRows,days,mRows){
  /* بنجمّع كل أسبوع (سبت→جمعة) في كارت، لكن أرقام كل قسم بتتحسب من يوم واحد: اليوم اللي فيه أكتر حضور متسجّل.
     أي تسجيلات في أيام تانية بتظهر كملاحظة، مش بتتجمّع على الأرقام. */
  const d0=ago(days),R={},act={},cid=new Map(),secOfC=c=>(S.classes.find(x=>x.id===c)||{}).section;
  S.servees.forEach(x=>{if(x.active&&x.class_id){cid.set(x.id,x.class_id);(act[x.class_id]=act[x.class_id]||[]).push(x.id)}});
  const rec=(s,d)=>{const k=wkStart(d);return ((R[k]=R[k]||{})[s]=R[k][s]||{})[d]||(R[k][s][d]={cl:{},sa:{},n:0,pr:0})};
  const put=(m,id,st)=>{if(WR[st]&&(!m[id]||WR[st]>WR[m[id]]))m[id]=st};
  for(const r of sRows||[]){
    if(r.att_date<d0)continue;const c=cid.get(r.servee_id),s=c&&secOfC(c);if(!s||!WSEC[s]||(S.rc&&c!==S.rc))continue;
    const o=rec(s,r.att_date);put(o.cl[c]=o.cl[c]||{},r.servee_id,r.status);o.n++;if(r.status==='present')o.pr++;
  }
  const M={};
  for(const r of mRows||[]){
    if(r.att_date<d0||r.status!=='present')continue;const c=cid.get(r.servee_id),s=c&&secOfC(c);if(!s||!WSEC[s]||(S.rc&&c!==S.rc))continue;
    const k=wkStart(r.att_date);(((M[k]=M[k]||{})[s]=M[k][s]||{})[r.att_date]=M[k][s][r.att_date]||new Set()).add(r.servee_id);
  }
  const msOf=(k,s)=>{const days3=(M[k]||{})[s];if(!days3)return null;const d=Object.keys(days3).sort((a,b)=>days3[b].size-days3[a].size||b.localeCompare(a))[0],cs=new Set(S.classes.filter(c=>c.section===s&&(!S.rc||c.id===S.rc)).map(c=>c.id));let n=0;for(const c of cs)n+=(act[c]||[]).length;return n?{d,p:days3[d].size,e:0,n}:null};
  const L=attList().filter(p=>!S.rc||srvClasses(p.id).some(c=>c.id===S.rc)),sec=new Map(L.map(p=>[p.id,srvSection(p)]));
  for(const r of aRows||[]){
    if(r.att_date<d0)continue;const s=sec.get(r.servant_id);if(!s||!WSEC[s])continue;
    const o=rec(s,r.att_date);put(o.sa,r.servant_id,r.status);o.n++;if(r.status==='present')o.pr++;
  }
  return Object.keys(R).sort().reverse().map(k=>{
    const by={};
    for(const s of Object.keys(WSEC)){
      const days2=R[k][s];if(!days2)continue;
      const ds=Object.keys(days2).sort(),main=ds.slice().sort((a,b)=>days2[b].pr-days2[a].pr||b.localeCompare(a))[0],o=days2[main];
      const cl=Object.keys(o.cl).map(c=>{const i2=act[c]||[],m=o.cl[c],P=i2.filter(i=>m[i]==='present'),E=i2.filter(i=>m[i]==='excused'),A=i2.filter(i=>m[i]!=='present'&&m[i]!=='excused');return{c:S.classes.find(x=>x.id===c),p:P.length,e:E.length,n:i2.length,P,E,A}}).filter(x=>x.c&&x.n).sort((a,b)=>clsSort(a.c,b.c));
      const SP=L.filter(p=>sec.get(p.id)===s);
      const sa=Object.keys(o.sa).length&&SP.length?(()=>{const P=SP.filter(p=>o.sa[p.id]==='present').map(p=>p.id),E=SP.filter(p=>o.sa[p.id]==='excused').map(p=>p.id),A=SP.filter(p=>o.sa[p.id]!=='present'&&o.sa[p.id]!=='excused').map(p=>p.id);return{p:P.length,e:E.length,n:SP.length,P,E,A}})():null;
      by[s]={ms:msOf(k,s),date:main,others:ds.filter(d=>d!==main).map(d=>({d,n:days2[d].n})),sv:wkSum(cl),sa,cl};
    }
    const bs=Object.values(by),sas=bs.map(b=>b.sa).filter(Boolean),dates=[...new Set(bs.map(b=>b.date))].sort();
    return{k,last:dates[dates.length-1]||k,dates,sv:wkSum(bs.map(b=>b.sv)),sa:sas.length?wkSum(sas):null,by};
  });
}
/* ===== تقرير شهري مطبوع (PDF): بيتفتح في صفحة جديدة وبيطلب الطباعة، واختار «حفظ كـ PDF» ===== */
const MON_CSS=`@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font-family:"Segoe UI",Tahoma,Arial,sans-serif;color:#17302b;background:#f3f5f2;margin:0;line-height:1.7}
.wrap{max-width:820px;margin:0 auto;padding:18px}header{background:#17302b;color:#fff;border-radius:12px;padding:22px;margin-bottom:16px}header h1{margin:0;font-size:26px}header p{margin:4px 0 0;color:#d9a441}
section{background:#fff;border:1px solid #d5ddd8;border-radius:12px;padding:16px 18px;margin-bottom:16px}tr{break-inside:avoid}h2,h3{break-after:avoid}
h2{margin:0 0 10px;font-size:20px;display:flex;align-items:center;gap:10px}h2 span{background:#d9a441;color:#17302b;border-radius:50%;width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;font-size:16px}
h3{font-size:15px;margin:16px 0 6px;color:#17302b;border-right:4px solid #d9a441;padding-right:8px}
table{width:100%;border-collapse:collapse;font-size:14px;margin:6px 0}th{background:#f3f5f2;color:#5d6f6a;text-align:right;padding:7px 8px;font-size:13px}td{padding:7px 8px;border-top:1px solid #e3e9e5;vertical-align:middle}tbody tr:nth-child(even){background:#fafbfa}
small{color:#5d6f6a}.note{color:#5d6f6a;font-size:13px}.kps{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:6px}.kp{border:1px solid #d5ddd8;border-radius:10px;padding:10px 6px;text-align:center;background:#fbfcfb}.kp b{display:block;font-size:24px}.kp span{font-size:12.5px;color:#5d6f6a}
.kp.g{background:#e8f4ec;border-color:#bfdcc9}.kp.m{background:#fbf3df;border-color:#ecd9a6}.kp.b{background:#f9e3df;border-color:#efc3bc}
.bar{height:9px;background:#e6ebe8;border-radius:6px;overflow:hidden;min-width:70px}.bar i{display:block;height:100%}.bar i.g{background:#3f9a63}.bar i.m{background:#d9a441}.bar i.b{background:#a33b2e}
.rg{display:inline-block;min-width:26px;text-align:center;border-radius:8px;padding:1px 6px;background:#eef1ef;font-weight:700}.rg.m{background:#fbf3df;color:#8a6414}.rg.b{background:#f9e3df;color:#a33b2e}
.lock{background:#f9e3df;color:#a33b2e;border-radius:8px;padding:1px 8px;font-size:13px}.chart{width:100%;max-width:520px;display:block;margin:6px auto}
footer{text-align:center;color:#5d6f6a;font-size:12.5px;padding:6px}@media print{body{background:#fff}.wrap{padding:0}}@media(max-width:560px){.kps{grid-template-columns:repeat(2,1fr)}}.sign{display:flex;justify-content:space-between;margin-top:26px;color:#5d6f6a;font-size:14px}.sign div{width:42%;border-top:1px solid #aab5af;padding-top:6px;text-align:center}`;
function monthReportHtml(days){
  const W=weekStats(S.ah,S.sa,days,S.mah).slice().reverse();
  if(!W.length)return null;
  const secs=S.sec?[S.sec]:Object.keys(WSEC),E=esc,pc=o=>o&&o.n?Math.round(100*o.p/o.n):null,col=v=>v===null?'':v>=60?'g':v>=35?'m':'b';
  const bar=v=>v===null?'—':`<div class="bar"><i class="${col(v)}" style="width:${v}%"></i></div>`;
  const tbl=(h,r,c='')=>`<table class="${c}"><thead><tr>${h.map(x=>`<th>${E(x)}</th>`).join('')}</tr></thead><tbody>${r.map(a=>`<tr>${a.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const kp=(v,l,c='')=>`<div class="kp ${c}"><b>${v}</b><span>${l}</span></div>`,sec=(n,t,b)=>`<section><h2><span>${n}</span>${t}</h2>${b}</section>`;
  const pct=o=>{const v=pc(o);return v===null?'—':v+'%'},sh=n=>String(n||'').split(' ').slice(0,3).join(' ');
  let body='';
  secs.forEach(sc=>{
    const rows=W.map(w=>w.by[sc]?{d:w.by[sc].date,sv:w.by[sc].sv,ms:w.by[sc].ms,sa:w.by[sc].sa,cl:w.by[sc].cl}:null).filter(Boolean);
    if(!rows.length)return;
    const avg=f=>{const a=rows.map(f).filter(v=>v!==null);return a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null};
    const aS=avg(r=>pc(r.sv)),aM=avg(r=>pc(r.ms)),aA=avg(r=>pc(r.sa));
    const wk=tbl(['الاجتماع','المخدومين','','القداس','الخدام'],rows.map(r=>[fdate(r.d),`<b>${r.sv.p}</b> / ${r.sv.n} <small>(${pct(r.sv)})</small>`,bar(pc(r.sv)),r.ms?`${r.ms.p} / ${r.ms.n} <small>(${pct(r.ms)})</small>`:'—',r.sa?`${r.sa.p} / ${r.sa.n}`:'—']),'rt');
    const cm={};rows.forEach(r=>r.cl.forEach(o=>{const m=cm[o.c.id]=cm[o.c.id]||{c:o.c,p:0,n:0,k:0};m.p+=o.p;m.n+=o.n;m.k++}));
    const cls=Object.values(cm).sort((a,b)=>clsSort(a.c,b.c)).map(m=>{const v=m.n?Math.round(100*m.p/m.n):0;return [E(cLabel(m.c)),Math.round(m.n/m.k),Math.round(m.p/m.k),bar(v),`<b>${v}%</b>`]});
    const idsS=new Set(S.servees.filter(x=>x.active&&x.class_id&&(S.classes.find(c=>c.id===x.class_id)||{}).section===sc).map(x=>x.id));
    const ab=(S.ah===null?[]:absList()).filter(o=>idsS.has(o.x.id));
    const fu=(S.fu||[]).filter(f=>idsS.has(f.servee_id)&&String(f.created_at||f.followup_date||'').slice(0,10)>=ago(days)&&!String(f.note||'').startsWith('[تلقائي]'));
    const fk={};fu.forEach(f=>{fk[f.kind]=(fk[f.kind]||0)+1});
    const mi=S.servees.filter(x=>idsS.has(x.id));const comp=[['هاتف أب/أم',x=>x.father_phone||x.mother_phone],['تاريخ الميلاد',x=>x.birth_date],['العنوان',x=>x.address],['المدرسة',x=>x.school],['أب الاعتراف',x=>x.confession_father],['الخادم المسؤول',x=>x.servant_id]].map(([n,f])=>{const v=mi.length?Math.round(100*mi.filter(f).length/mi.length):0;return [n,`${mi.filter(f).length} / ${mi.length}`,bar(v),`<b>${v}%</b>`]});
    body+=`<section><h2><span>●</span>خدمة ${WSEC[sc].n} · ملخص الفترة</h2><div class="kps">${kp(aS===null?'—':aS+'%','متوسط حضور الاجتماع',col(aS))}${kp(aM===null?'—':aM+'%','متوسط حضور القداس')}${kp(aA===null?'—':aA+'%','متوسط حضور الخدام')}${kp(ab.length,'محتاجين افتقاد','b')}</div></section>`;
    body+=sec(1,'الحضور أسبوعيًا',wk)+sec(2,'متوسط الحضور لكل فصل',tbl(['الفصل','عدد','متوسط الحضور','','%'],cls,'rt'));
    body+=sec(3,'الغياب والافتقاد',`<p>افتقادات الفترة: <b>${fu.length}</b>${Object.keys(fk).length?' ('+Object.entries(fk).map(([k,n])=>(FK[k]||k)+' '+n).join(' · ')+')':''} · غايبين ${ABS_TH}+ اجتماعات: <b>${ab.length}</b></p>${ab.length?tbl(['الاسم','الفصل','غياب','الخادم'],ab.slice(0,25).map(({x,st})=>[E(sh(x.full_name)),E(cname(x.class_id)),`<span class="rg ${st.streak>=5?'b':'m'}">${st.streak}</span>`,E(svServants(x).map(p=>sh(p.full_name).split(' ').slice(0,2).join(' ')).join(' · ')||'—')]),'rt')+(ab.length>25?`<p class="note">… و${ab.length-25} كمان</p>`:''):''}`);
    body+=sec(4,'اكتمال البيانات',tbl(['البيان','موجود','','%'],comp,'rt'));
  });
  const a=W[0].dates[0],z=W[W.length-1].last;
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير خدمة إعدادي</title><style>${MON_CSS}</style></head><body><div class="wrap"><header><h1>التقرير الشهري · خدمة إعدادي${S.sec?' · '+SEC[S.sec]:''}</h1><p>من ${fdate(a)} إلى ${fdate(z)} · ${W.length} أسبوع</p></header>${body}<div class="sign"><div>أمين الخدمة</div><div>أبونا</div></div><footer>أُعدّ من التطبيق بتاريخ ${fdate(today())}</footer></div></body></html>`;
}
function monthReport(){
  const h=monthReportHtml(35);if(!h)return toast('مفيش حضور متسجّل في الفترة دي');
  const w=window.open('','_blank');if(!w)return toast('المتصفح قفل النافذة، اسمح بالنوافذ المنبثقة وجرّب تاني');
  w.document.open();w.document.write(h);w.document.close();setTimeout(()=>{try{w.focus();w.print()}catch(_){}},600);
}
/* ===== إنذار مبكر + تقييم الخدام (بيتحسبوا من الحضور والقداس والافتقاد المتسجّلين) ===== */
function riskList(H){
  const fuRecent=new Set((S.fu||[]).filter(f=>String(f.created_at||f.followup_date||'').slice(0,10)>=ago(14)&&!String(f.note||'').startsWith('[تلقائي]')).map(f=>f.servee_id));
  const out=[];
  for(const x of S.servees){
    if(!x.active||!x.class_id)continue;
    const st=servStat(x,H);if(!st.sessions)continue;
    const ms=S.mah&&S.mah.length?massStat(x,S.mah,S.servees,90):null,why=[];let sc=0;
    if(st.streak>=2){sc+=Math.min(60,st.streak*20);why.push('غايب '+st.streak+' اجتماعات ورا بعض')}
    if(st.sessions>=3&&st.pct!==null&&st.pct<40){sc+=Math.round((100-st.pct)*.2);why.push('حضور '+st.pct+'% بس')}
    if(ms&&ms.streak>=2){sc+=15;why.push('منقطع عن القداس '+ms.streak+' مرات')}
    if(st.streak>=2&&!fuRecent.has(x.id)){sc+=10;why.push('مفيش افتقاد آخر أسبوعين')}
    if(!x.servant_id&&st.streak>=2){sc+=5;why.push('من غير خادم')}
    if(st.streak<2&&sc<45)continue;
    out.push({x,sc:Math.min(100,sc),st,why});
  }
  return out.sort((a,b)=>b.sc-a.sc||b.st.streak-a.st.streak);
}
function riskCard(H){
  if(S.ah===null)return '';
  const L=riskList(H),lv=s=>s>=70?['عالي','b']:s>=45?['متوسط','m']:['تنبيه',''];
  const n=k=>L.filter(o=>lv(o.sc)[1]===k).length;
  return `<div class="card"><h2>🚨 إنذار مبكر (${L.length})</h2><p class="empty" style="padding:0 0 6px">مخدومين بدأوا يبعدوا قبل ما ينقطعوا: غياب متكرر، انقطاع عن القداس، أو مفيش افتقاد. الدرجة من 100.</p>
  <div class="cnt"><span>🔴 عالي ${n('b')}</span><span>🟠 متوسط ${n('m')}</span><span>⚪ تنبيه ${n('')}</span></div>
  ${L.slice(0,30).map(o=>{const[l,c]=lv(o.sc);return `<div class="row"><div class="who">${av(o.x,40)}<div>${esc(o.x.full_name)}<small>${esc(cname(o.x.class_id))} · ${o.why.map(esc).join(' · ')}</small><small>الخادم المسؤول: ${respName(o.x)}</small></div></div><div class="acts"><span class="rg ${c}">${o.sc}</span>${absContact(o.x)}<button class="s" data-a="fuOpen" data-id="${o.x.id}">افتقاد</button></div></div>`}).join('')||'<div class="empty">مفيش حد في خطر دلوقتي ✓</div>'}${L.length>30?`<p class="empty">… و${L.length-30} كمان</p>`:''}</div>`;
}
function servantScores(days,H){
  const d0=ago(days),fu=(S.fu||[]).filter(f=>String(f.created_at||f.followup_date||'').slice(0,10)>=d0&&!String(f.note||'').startsWith('[تلقائي]'));
  const secDates={};(S.sa||[]).forEach(r=>{if(r.att_date<d0)return;const p=S.profiles.find(q=>q.id===r.servant_id),sc=p&&srvSection(p);if(sc)(secDates[sc]=secDates[sc]||new Set()).add(r.att_date)});
  return attList().map(p=>{
    const sc=srvSection(p),nd=(secDates[sc]||new Set()).size,pr=(S.sa||[]).filter(r=>r.servant_id===p.id&&r.att_date>=d0&&r.status==='present').length;
    const mine=S.servees.filter(x=>x.active&&x.class_id&&svServants(x).some(q=>q.id===p.id));
    const sts=mine.map(x=>({x,st:servStat(x,H)})).filter(o=>o.st.sessions),avg=sts.length?Math.round(sts.reduce((a,o)=>a+(o.st.pct||0),0)/sts.length):null;
    const need=sts.filter(o=>o.st.streak>=ABS_TH),done=need.filter(o=>fu.some(f=>f.servee_id===o.x.id)).length,myFu=fu.filter(f=>f.servant_id===p.id).length;
    const att=nd?Math.round(100*pr/nd):null,fuP=need.length?Math.round(100*done/need.length):100;
    const parts=[[att,.4],[avg,.4],[fuP,.2]].filter(a=>a[0]!==null),w=parts.reduce((a,b)=>a+b[1],0),score=parts.length?Math.round(parts.reduce((a,b)=>a+b[0]*b[1],0)/w):null;
    return{p,att,avg,kids:mine.length,need:need.length,done,myFu,score};
  }).filter(o=>o.kids||o.att!==null).sort((a,b)=>(b.score??-1)-(a.score??-1));
}
function servantEvalCard(days,H){
  if(S.ah===null||!S.profiles.length)return '';
  const L=servantScores(days,H),cl=v=>v===null?'':v>=70?'g':v>=45?'m':'b';
  const avg=(()=>{const a=L.map(o=>o.score).filter(v=>v!==null);return a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null})();
  return `<div class="card"><h2>⭐ تقييم الخدام (${L.length})</h2><p class="empty" style="padding:0 0 6px">التقييم = حضور الخادم (40%) + حضور مخدوميه (40%) + افتقاد الغايبين بتوعه (20%) في آخر ${days} يوم. المتوسط: <b>${avg===null?'—':avg}</b></p>
  ${L.map(o=>`<div class="row"><div>${esc(o.p.full_name||'؟')}<small>حضوره ${o.att===null?'—':o.att+'%'} · حضور مخدوميه ${o.avg===null?'—':o.avg+'%'} (${o.kids}) · افتقد ${o.done} من ${o.need} غايب · افتقاداته ${o.myFu}</small></div><span class="rg ${cl(o.score)}" style="font-size:16px">${o.score===null?'—':o.score}</span></div>`).join('')||'<div class="empty">مفيش بيانات كفاية</div>'}</div>`;
}
/* ===== تقرير المواظبة: مين حضر N اجتماعات ورا بعض لحد آخر اجتماع لفصله، مقسّم بالفصول وبالأسماء =====
   المعتذر مش بيقطع العدّ ومش بيتحسب (زي باقي البرنامج)، والغياب أو عدم التسجيل بيقطعه. */
function regStreak(x,H){
  const m=H.byS[x.id]||{},ds=[...(H.datesByC[x.class_id]||[])].sort().reverse();let n=0,last=null;
  for(const d of ds){const st=m[d];if(st==='present'){n++;if(!last)last=d}else if(st==='excused')continue;else break}
  return{n,last};
}
function regData(){
  const N=S.regN||4,H=histInfo(90),cls=S.classes.filter(c=>!S.rc||c.id===S.rc).slice().sort(clsSort);
  return{N,cls:cls.map(c=>{const act=S.servees.filter(x=>x.active&&x.class_id===c.id);
    const L=act.map(x=>({x,...regStreak(x,H)})).filter(o=>o.n>=N).sort((a,b)=>String(a.x.full_name||'').localeCompare(String(b.x.full_name||''),'ar'));
    return{c,total:act.length,L,meet:(H.datesByC[c.id]||new Set()).size}})};
}
function regText(){
  const D=regData(),tot=D.cls.reduce((a,o)=>a+o.L.length,0);
  return `تقرير المواظبة · حضور ${D.N} اجتماعات ورا بعض\n${fdate(today())} · الإجمالي ${tot} مخدوم\n`+D.cls.map(o=>`\n${cLabel(o.c)}: ${o.L.length} من ${o.total}\n`+(o.L.map((r,i)=>`${i+1}. ${r.x.full_name}`).join('\n')||'—')).join('\n')+'\n\nخدمة إعدادي';
}
function regCard(){
  if(S.ah===null)return '<div class="card"><div class="empty">جاري التحميل...</div></div>';
  const D=regData(),tot=D.cls.reduce((a,o)=>a+o.L.length,0),all=D.cls.reduce((a,o)=>a+o.total,0);
  return `<div class="card"><h2>⭐ تقرير المواظبة</h2><p class="empty" style="padding:0 0 6px">اللي حضروا آخر ${D.N} اجتماعات لفصلهم ورا بعض (المعتذر مش بيقطع العدّ). آخر 90 يوم.</p>
  ${uiSet('regN',[[4,'4 ورا بعض'],[6,'6 ورا بعض'],[8,'8 ورا بعض']],D.N)}
  <div class="sts"><span class="ok">مواظبين ${tot} من ${all}</span><span>${D.cls.length} فصل</span></div>
  <div class="two"><button class="s on" data-a="regCopy">📋 نسخ التقرير</button><button class="s" data-a="regCsv">⬇️ تصدير Excel</button></div>
  <a class="s" style="width:100%;justify-content:center;margin-top:8px" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(regText())}">💬 إرسال واتساب</a></div>`
  +D.cls.map(o=>`<div class="gh">${esc(cLabel(o.c))} <small>${o.L.length} من ${o.total}${o.meet<D.N?' · الفصل له '+o.meet+' اجتماعات بس في الفترة':''}</small></div><div class="lst">${o.L.map((r,i)=>`<div class="r2" style="min-height:56px"><b style="min-width:26px;text-align:center;color:var(--mut)">${i+1}</b>${av(r.x,36)}<div class="m"><span class="t">${esc(r.x.full_name)}</span><span class="u">${r.n} اجتماعات ورا بعض${r.last?' · آخر حضور '+fdate(r.last):''}</span></div></div>`).join('')||'<div class="empty" style="padding:14px">مفيش حد في الفصل ده حضر '+D.N+' ورا بعض.</div>'}</div>`).join('')||'<div class="card"><div class="empty">مفيش فصول.</div></div>';
}
function weekRepCard(days){
  const W=weekStats(S.ah,S.sa,days,S.mah);
  const hd=`<div class="card"><h2>التقرير الأسبوعي <small>حضور الاجتماع بتاريخ التسجيل</small></h2>`;
  if(!W.length)return hd+'<div class="empty">مفيش حضور متسجّل في الفترة دي.</div></div>';
  const avg=f=>{const a=W.map(f).filter(x=>x!==null&&x!==undefined);return a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null};
  const aS=avg(w=>wkPct(w.sv)),aA=avg(w=>wkPct(w.sa));
  const ST3=[['P','حاضر'],['E','معتذر'],['A','غايب']],ar=(x,y)=>String(x[1]||'').localeCompare(String(y[1]||''),'ar')||String(x[0]).localeCompare(String(y[0]),'ar');
  const vl=(t,arr)=>arr.length?`<div style="margin:8px 0 2px"><b>${t} (${arr.length})</b></div>${arr.map(x=>`<div style="padding:4px 0;border-bottom:1px solid var(--line)">${esc(x[0])}${x[1]?` <small>${esc(x[1])}</small>`:''}</div>`).join('')}`:'';
  const svNames=b=>`<h3 style="margin:10px 0 0">المخدومين</h3>`+ST3.map(([k,t])=>vl(t,b.cl.flatMap(o=>o[k].map(i=>[sname(i),cLabel(o.c)])).sort(ar))).join('');
  const saNames=b=>b.sa?`<h3 style="margin:14px 0 0">الخدام</h3>`+ST3.map(([k,t])=>vl(t,b.sa[k].map(i=>[pname(i),'']).sort(ar))).join(''):'';
  const pr=(t,o)=>`<div class="row"><div>${t}<small>${o?`حاضر ${o.p} من ${o.n}${o.e?' · معتذر '+o.e:''}`:'لسه ما اتسجّلش'}</small></div><div style="width:40%;text-align:left">${o&&o.n?wkPct(o)+'%'+bar(wkPct(o)):'—'}</div></div>`;
  return hd+`<div class="cnt"><span>${W.length} أسبوع</span><span>متوسط المخدومين ${aS===null?'—':aS+'%'}</span><span>متوسط الخدام ${aA===null?'—':aA+'%'}</span></div><button class="s on" data-a="monthPdf" style="margin:8px 0">📄 تقرير شهري (PDF)</button> <button class="s on" data-a="exp" data-id="weekly" style="margin:8px 0">تصدير التقرير الأسبوعي (Excel/CSV)</button> <button class="s" data-a="exp" data-id="weeklyNames" style="margin:8px 0">تصدير الأسماء (CSV)</button></div>`
    +W.map(w=>{
      const ks=Object.keys(w.by),multi=ks.length>1,diff=w.dates.length>1;
      const body=ks.map(s=>{const b=w.by[s];
        return `<div style="margin-top:8px">${multi?`<b>${WSEC[s].n}${diff?' · '+fdate(b.date):''}</b>`:''}${pr('المخدومين · الاجتماع',b.sv)}${b.ms?pr('المخدومين · القداس · '+fdate(b.ms.d),b.ms):''}${pr('الخدام',b.sa)}${b.others.length?`<small style="display:block;color:var(--mut)">تسجيلات تانية في الأسبوع ده (مش محسوبة): ${b.others.map(x=>fdate(x.d)+' ('+x.n+')').join(' · ')}</small>`:''}<details class="mre"><summary class="s">فتح الأسماء (${b.sv.p} مخدوم · ${b.sa?b.sa.p:0} خادم)</summary>${svNames(b)}${saNames(b)}</details></div>`}).join('');
      return `<div class="card"><h2>${w.dates.map(d=>fdate(d)).join(' و ')}</h2>${multi?pr('الإجمالي · المخدومين',w.sv)+pr('الإجمالي · الخدام',w.sa):''}${body}</div>`}).join('');
}
function weeklyNameRows(days){
  const rows=[['تاريخ الاجتماع (تاريخ التسجيل)','القسم','النوع','الفصل','الاسم','الحالة']],ST=[['P','حاضر'],['E','معتذر'],['A','غايب']];
  for(const w of weekStats(S.ah,S.sa,days))for(const s of Object.keys(w.by)){const b=w.by[s],d=b.date;
    if(b.sa)ST.forEach(([k,t])=>b.sa[k].forEach(i=>rows.push([d,WSEC[s].n,'خادم','',pname(i),t])));
    b.cl.forEach(o=>ST.forEach(([k,t])=>o[k].forEach(i=>rows.push([d,WSEC[s].n,'مخدوم',cLabel(o.c),sname(i),t]))));}
  return rows;
}
function weeklyRows(days){
  const rows=[['تاريخ الاجتماع (تاريخ التسجيل)','القسم','النوع','البند','حاضر','معتذر','العدد','النسبة %']],
    M=weekStats(S.mah,S.sma,days),mm=Object.fromEntries(M.map(w=>[w.k,w]));
  const add=(date,sec,t,n,o)=>rows.push([date,sec,t,n,o?o.p:'',o?o.e:'',o?o.n:'',o&&o.n?wkPct(o):'']);
  for(const w of weekStats(S.ah,S.sa,days)){
    add(w.dates.join(' و '),'الكل','اجتماع','كل المخدومين',w.sv);add(w.dates.join(' و '),'الكل','اجتماع','الخدام',w.sa);
    for(const s of Object.keys(w.by)){const b=w.by[s];
      add(b.date,WSEC[s].n,'اجتماع','كل المخدومين',b.sv);add(b.date,WSEC[s].n,'اجتماع','الخدام',b.sa);
      b.cl.forEach(o=>add(b.date,WSEC[s].n,'اجتماع',cname(o.c.id),o));}
    const q=mm[w.k];if(q){add(q.dates.join(' و '),'الكل','قداس','كل المخدومين',q.sv);add(q.dates.join(' و '),'الكل','قداس','الخدام',q.sa)}
  }
  return rows;
}
/* ===== كارت اليوم في التقارير: حضور الخدام والمخدومين في يوم واحد (اجتماع أو قداس) ===== */
const DY_ST=[['ok','حاضر'],['no','غايب'],['ex','معتذر'],['pe','لسه ما اتسجلش']];
const dyNames=(g)=>g.map(([c,t,a])=>a.length?`<div class="dy-g"><div class="dy-gh ${c}"><b>${a.length}</b> ${t}</div><div class="dy-ng">${a.map(n=>`<div class="dy-n ${c}">${esc(n)}</div>`).join('')}</div></div>`:'').join('')||'<div class="empty">مفيش أسماء.</div>';
const dyTg=(inner)=>`<details class="dy-d"><summary class="dy-tg">الأسماء <i>▾</i></summary><div class="dy-nm">${inner}</div></details>`;
const dySort=a=>a.slice().sort((x,y)=>String(x).localeCompare(String(y),'ar'));
function dayCard(){
  const M=isMass(),k=M?'mass':'meeting',SV=(M?S.mah:S.ah)||[],SA=(M?S.sma:S.sa)||[];
  S.rdy=S.rdy||{};
  let d=S.rdy[k];
  if(!d){d=today();if(!SV.some(r=>r.att_date===d)&&!SA.some(r=>r.att_date===d)){const all=[...SV,...SA].map(r=>r.att_date).filter(Boolean).sort();if(all.length)d=all[all.length-1]}}
  const cnt=(g)=>`<div class="dy-sum"><span class="dy-sm ok">✅ حاضر ${g.ok.length}</span><span class="dy-sm no">❌ غايب ${g.no.length}</span><span class="dy-sm ex">معتذر ${g.ex.length}</span><span class="dy-sm pe">لسه ${g.pe.length}</span></div>`;
  let sv='';
  if(canManage()){
    const m={};SA.forEach(r=>{if(r.att_date===d)m[r.servant_id]=r.status});
    const g={ok:[],no:[],ex:[],pe:[]};
    attList().forEach(p=>{const s=m[p.id],n=p.full_name||'بدون اسم';(s==='present'?g.ok:s==='absent'?g.no:s==='excused'?g.ex:g.pe).push(n)});
    for(const x in g)g[x]=dySort(g[x]);
    sv=`<h2 class="dy-h">حضور الخدام</h2>${cnt(g)}${dyTg(dyNames(DY_ST.map(([c,t])=>[c,t,g[c]])))}`;
  }
  const rows=SV.filter(r=>r.att_date===d),ms={};rows.forEach(r=>{ms[r.servee_id]=r.status});
  let tp=0,tn=0;
  const cl=S.classes.map(c=>{
    const act=S.servees.filter(x=>x.active&&x.class_id===c.id);if(!act.length)return '';
    const g={ok:[],no:[],ex:[],pe:[]};
    act.forEach(x=>{const s=ms[x.id];(s==='present'?g.ok:s==='absent'?g.no:s==='excused'?g.ex:g.pe).push(x.full_name||'بدون اسم')});
    for(const x in g)g[x]=dySort(g[x]);
    const rec=g.ok.length+g.no.length+g.ex.length,den=act.length-g.ex.length,p=rec&&den>0?Math.round(g.ok.length*100/den):null;
    if(rec){tp+=g.ok.length;tn+=den}
    const cls=p===null?'':p>=80?'hi':p>=60?'mid':'lo';
    return `<div class="dy-c"><div class="dy-ch"><div><b>${esc(cLabel(c))}</b><small>${rec?`حاضر ${g.ok.length} من ${act.length}${g.ex.length?' · معتذر '+g.ex.length:''}`:'لسه ما اتسجّلش'}</small></div>${p===null?'':`<span class="dy-pc ${cls}">${p}%</span>`}</div>${p===null?'':`<div class="dy-bar ${cls}"><span style="width:${p}%"></span></div>`}${dyTg(dyNames(DY_ST.map(([c2,t])=>[c2,t,g[c2]])))}</div>`;
  }).join('');
  const att=`<div class="dy-sec"><h2 class="dy-h">حضور المخدومين</h2><span class="dy-tot">${tn?tp+' من '+tn:'—'}</span></div>${cl||'<div class="empty">مفيش فصول.</div>'}`;
  return `<div class="card"><h2 style="margin-bottom:8px">يوم · ${fdate(d)}</h2><input type="date" data-a="rday" value="${d}" max="${today()}">${sv}${att}</div>`;
}
function vRep(){
  if(S.ah===null||(isMass()&&(S.mahDays||0)<90))return uiHead('التقارير')+'<div class="card"><div class="empty">جاري التحميل...</div></div>';
  const days=S.rd||56,H=histInfo(days),cls=S.classes.filter(c=>!S.rc||c.id===S.rc);
  const crow=cls.map(c=>{const act=S.servees.filter(x=>x.active&&x.class_id===c.id),ds=[...(H.datesByC[c.id]||[])].sort();
    const pcts=ds.map(d=>act.length?Math.round(act.filter(x=>(H.byS[x.id]||{})[d]==='present').length*100/act.length):0);
    return{c,act,ds,pcts,avg:pcts.length?Math.round(pcts.reduce((a,b)=>a+b,0)/pcts.length):null}});
  let det='';
  if(S.rc&&crow[0]){const o=crow[0],st=o.act.map(x=>({x,st:servStat(x,H)})).sort((a,b)=>(a.st.pct??101)-(b.st.pct??101));
    det=`<div class="card"><h2>اجتماعات ${esc(cname(S.rc))}</h2>${o.ds.slice().reverse().map((d,i)=>{const pr=o.act.filter(x=>(H.byS[x.id]||{})[d]==='present').length,p=o.pcts[o.ds.length-1-i];return `<div class="row"><div>${fdate(d)}<small>حاضر ${pr} من ${o.act.length}</small></div><div style="width:45%;text-align:left">${p}%${bar(p)}</div></div>`}).join('')||'<div class="empty">مفيش اجتماعات متسجلة في الفترة.</div>'}</div>
    <div class="card"><h2>المخدومين (${st.length})</h2>${st.map(({x,st:t})=>`<div class="row"><div>${esc(x.full_name)}<small>حاضر ${t.present} من ${t.sessions}${t.streak>=2?' · غايب '+t.streak+' ورا بعض':''}</small></div><div style="width:40%;text-align:left">${t.pct===null?'—':t.pct+'%'}${bar(t.pct)}</div></div>`).join('')||'<div class="empty">مفيش مخدومين.</div>'}</div>`}
  let sv='';
  if(canManage()&&S.profiles.length){const d0=new Date(Date.now()-days*864e5).toISOString().slice(0,10);
    const L=attList().map(p=>{const r=S.sa.filter(x=>x.servant_id===p.id&&x.att_date>=d0),pr=r.filter(x=>x.status==='present').length;return{p,pr,ab:r.filter(x=>x.status==='absent').length,ex:r.filter(x=>x.status==='excused').length,n:r.length,pct:pr+r.filter(x=>x.status==='absent').length?Math.round(pr*100/(pr+r.filter(x=>x.status==='absent').length)):null}}).sort((a,b)=>(a.pct??101)-(b.pct??101));
    sv=`<div class="card"><h2>حضور الخدام (${L.length})</h2><button class="s" data-a="exp" data-id="servants" style="margin-bottom:8px">تصدير Excel (CSV)</button>${L.map(o=>`<div class="row"><div>${esc(o.p.full_name||'بدون اسم')}${o.p.role==='secretary'?'<span class="bd">أمين</span>':''}${isAdmin()?badge(o.p.section):''}<small>حاضر ${o.pr} · غايب ${o.ab} · معتذر ${o.ex}</small></div><div style="width:40%;text-align:left">${o.pct===null?'—':o.pct+'%'}${bar(o.pct)}</div></div>`).join('')||'<div class="empty">مفيش خدام.</div>'}</div>`}
  const MS=isMass();
  /* تبويبات 2×2: اليوم · الأسبوع · الفصول · الخدام (القداس: اليوم · الفصول والخدام) */
  const TBS=MS?[['day','📅 اليوم'],['cls','🏫 الفصول والخدام']]:[['day','📅 اليوم'],['week','🗓 الأسبوع'],['cls','🏫 الفصول']].concat(canManage()?[['srv','🤝 الخدام']]:[]).concat([['reg','⭐ المواظبة']]);
  const rt=TBS.some(t=>t[0]===S.rtab)?S.rtab:'day';
  const filt=uiChips([['','كل الفصول']].concat(S.classes.map(c=>[c.id,cLabel(c)])),S.rc||'','repCls')+uiChips([[28,'آخر 4 أسابيع'],[56,'آخر 8 أسابيع'],[90,'آخر 90 يوم']].map(([n,l])=>[String(n),l]),String(days),'repDays');
  const clsCard=`<div class="card"><h2>الفصول</h2><button class="s" data-a="exp" data-id="servees" style="margin-bottom:8px">تصدير Excel (CSV)</button>${crow.map(o=>`<div class="row"><div>${esc(cLabel(o.c))}<small>${o.act.length} مخدوم · ${o.ds.length} اجتماع</small></div><div style="width:40%;text-align:left">${o.avg===null?'—':o.avg+'%'}${bar(o.avg)}</div></div>`).join('')||'<div class="empty">مفيش فصول.</div>'}</div>`;
  const body=rt==='day'?dayCard():MS?filt+massRepCards(days,cls):rt==='week'?filt+weekRepCard(days)+(canManage()?riskCard(H):''):rt==='cls'?filt+clsCard+det:rt==='reg'?uiChips([['','كل الفصول']].concat(S.classes.map(c=>[c.id,cLabel(c)])),S.rc||'','repCls')+regCard():filt+servantEvalCard(days,H)+sv;
  return uiHead('التقارير',{sub:`<span>${MS?'حضور القداس':'حضور الاجتماع'}${rt!=='day'?' · '+(days===28?'آخر 4 أسابيع':days===56?'آخر 8 أسابيع':'آخر 90 يوم'):''}</span>`})+MK_TABS()+uiTabs(TBS,rt,'repTab',TBS.length>3?'g2':'')+body;
}
function dl(name,rows){
  const q=x=>{let t=String(x??'');if(/^[=+\-@]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
const paint=()=>S.p.role==='parent'?(app.innerHTML=head()+vParent()+bsHtml()):render();
/* فتح صفحة معيّنة من إشعار: #tab=follow */
const NAV_OK=/^(follow|spec|secatt|rep|notif|home|att|duty|msg|comp|prep|ana|sat)$/;
function goNav(u){
  const m=String(u||'').match(/tab=([a-z]+)/);if(!m||!NAV_OK.test(m[1])||!S.p)return;
  if(S.p.role==='parent'){S.pbell=true;paint();return}
  S.tab=m[1];S.more=false;S.cards=false;S.pf=null;render();window.scrollTo(0,0);
}
function applyNav(){if(/^#tab=/.test(location.hash)){const h=location.hash;history.replaceState(null,'',location.pathname);goNav(h)}}

const VAPID_PUBLIC='BKMZUY2HZeDBRRJwsFdL0E66B0tvFY2p-QQ_X-Uljl44k6q1tXBvxzfhIEI-WRDmPXl6izrEmdVj5d5jzEY5xnM';
const pushOK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const b64u=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
async function pushState(){if(!pushOK())return 'unsupported';if(Notification.permission==='denied')return 'denied';try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();return sub?'on':'off'}catch(_){return 'off'}}
async function pushEnable(){
  const perm=await Notification.requestPermission();if(perm!=='granted')return toast('الإشعارات مرفوضة من إعدادات المتصفح');
  const reg=await navigator.serviceWorker.ready;
  let sub=await reg.pushManager.getSubscription();
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID_PUBLIC)});
  const j=sub.toJSON();
  const r=await sb.from('push_subscriptions').upsert({user_id:S.p.id,endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth},{onConflict:'endpoint'});
  if(r.error)return toast('تعذّر التفعيل: '+r.error.message);
  toast('تم تفعيل الإشعارات على الجهاز ده');
}
async function pushDisable(){
  const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();
  if(sub){await sb.from('push_subscriptions').delete().eq('endpoint',sub.endpoint);await sub.unsubscribe()}
  toast('تم إيقاف الإشعارات على الجهاز ده');
}
function pushCard(){
  const st=S.pushSt;
  if(!st)return '';
  if(st==='unsupported')return '<div class="card"><div class="empty">المتصفح ده مبيدعمش إشعارات الموبايل. على الآيفون: ضيف التطبيق للشاشة الرئيسية الأول.</div></div>';
  if(st==='denied')return '<div class="card"><div class="empty">الإشعارات مقفولة من إعدادات المتصفح للموقع ده. افتحها من إعدادات الموقع.</div></div>';
  return '<div class="card"><h2>إشعارات الموبايل</h2><small>'+(st==='on'?'مفعّلة على الجهاز ده':'مش مفعّلة على الجهاز ده')+'</small><button class="'+(st==='on'?'s':'p')+'" data-a="'+(st==='on'?'pushOff':'pushOn')+'" style="margin-top:8px">'+(st==='on'?'إيقاف':'تفعيل الإشعارات')+'</button></div>';
}

async function askPush(){
  S.pushSt=await pushState();
  let o=document.getElementById('pushAsk');
  if(S.pushSt==='on'){if(o)o.remove();return}
  if(!o){o=document.createElement('div');o.id='pushAsk';o.style.cssText='position:fixed;inset:0;background:rgba(23,48,43,.96);z-index:20;display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto';document.body.appendChild(o)}
  const st=S.pushSt,adm=S.p&&S.p.role==='admin';
  const msg=st==='denied'?'الإشعارات مقفولة للموقع ده. افتح إعدادات الموقع (أيقونة القفل 🔒 جنب الرابط) واختار الإشعارات ثم «السماح»، وبعدين اضغط الزرار تحت.':st==='unsupported'?'المتصفح ده مبيدعمش الإشعارات. على الآيفون: اضغط مشاركة ثم «إضافة إلى الشاشة الرئيسية» وافتح التطبيق من الأيقونة. أو افتح الموقع من Chrome.':'تفعيل الإشعارات شرط لاستخدام التطبيق، عشان توصلك تنبيهات الخدمة والتذكير الأسبوعي. اضغط الزرار وبعدين «السماح».';
  o.innerHTML='<div class="card" style="max-width:360px;text-align:center;margin:0"><div style="font-size:44px">🔔</div><h2>فعّل الإشعارات</h2><p style="margin:6px 0 14px">'+msg+'</p><button class="p" id="pushGo" style="width:100%">'+(st==='off'?'تفعيل الإشعارات':'فعّلتها، تحقّق تاني')+'</button>'+(adm?'<button class="s" id="pushLater" style="width:100%;margin-top:8px">لاحقاً</button>':'')+'<button class="s" id="pushDiag" style="width:100%;margin-top:8px">🩺 افحص المشكلة</button><button class="s" id="pushOut" style="width:100%;margin-top:8px">تسجيل خروج</button></div>';
  document.getElementById('pushGo').onclick=async()=>{if(S.pushSt==='off')await pushEnable();await askPush();if(S.pushSt==='on'&&S.p)paint()};
  const l=document.getElementById('pushLater');if(l)l.onclick=()=>o.remove();
  document.getElementById('pushDiag').onclick=diagOpen;
  document.getElementById('pushOut').onclick=async()=>{o.remove();await KV.clear();await sb.auth.signOut();location.reload()};
}
/* ===== فحص وتتبع الإشعارات: متاح لكل مستخدم من 🩺 في الهيدر ===== */
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isStandalone=()=>(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
const dgT=x=>new Date(x).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'});
const dgHost=u=>{try{const h=new URL(u).host;return /fcm|googleapis/.test(h)?'Chrome / أندرويد (Google)':/apple/.test(h)?'سفاري / آيفون (Apple)':/mozilla/.test(h)?'فايرفوكس':/windows|notify/.test(h)?'Edge / ويندوز':h}catch(_){return '؟'}};
const sameKey=(a,b)=>{if(!a||!b||a.byteLength!==b.byteLength)return false;const x=new Uint8Array(a),y=new Uint8Array(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return false;return true};
const dgRpcErr=e=>{const m=e.message||'';return m==='TOO_SOON'?'استنى 15 ثانية بين كل تجربة والتانية':m==='TOO_MANY'?'بعت كتير في آخر دقيقة، استنى شوية':m==='FORBIDDEN'?'مش مسموح لك تبعت للشخص ده':m==='NOT_FOUND'?'الحساب مش موجود أو موقوف':m==='EMPTY'?'اكتب نص الإشعار':(e.code==='PGRST202'||e.code==='42883'||/Could not find the function|does not exist/i.test(m))?'الدالة مش موجودة على السيرفر: الأدمن يشغّل ملف 17_notifications_tracking.sql':m};
S.dg=null;
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{const d=S.dg;if(e.data&&e.data.type==='nav')goNav(e.data.url);if(e.data&&e.data.type==='push'&&d&&d.test){d.test.got=true;diagPaint()}});
async function dgChecks(){
  const out=[],add=(ok,t,d,fix)=>out.push({ok,t,d:d||'',fix:fix||''});
  let sub=null,reg=null;
  add(!!window.isSecureContext,'اتصال آمن (HTTPS)',window.isSecureContext?'':'الصفحة مش على https','افتح التطبيق من الرابط الرسمي (https).');
  if(isIOS())add(isStandalone(),'التطبيق متثبّت على الشاشة الرئيسية (آيفون)',isStandalone()?'':'مفتوح من سفاري مش من الأيقونة','الآيفون مبيدعمش الإشعارات إلا للتطبيق المتثبّت: في سفاري اضغط مشاركة ثم «إضافة إلى الشاشة الرئيسية»، افتح التطبيق من الأيقونة وفعّل الإشعارات. محتاج iOS 16.4 أو أحدث.');
  const sup=pushOK();
  add(sup,'المتصفح بيدعم الإشعارات',sup?'':'مفيش دعم للـ Push في المتصفح ده','استخدم Chrome أو Edge أو Firefox حديث. على الآيفون اتبع الخطوة اللي فوق.');
  if(!sup)return{out};
  try{reg=await navigator.serviceWorker.getRegistration()}catch(_){}
  const swOk=!!(reg&&reg.active);
  add(swOk,'خدمة التطبيق (Service Worker) شغالة',swOk?'الحالة: '+reg.active.state:'مش مسجّلة أو مش مفعّلة','اقفل التطبيق وافتحه تاني. لو فضل كده امسح بيانات الموقع من إعدادات المتصفح وادخل من جديد.');
  const perm=Notification.permission;
  add(perm==='granted'?true:perm==='default'?null:false,'إذن الإشعارات',perm==='granted'?'مسموح':perm==='default'?'لسه ما اتحددش':'مرفوض من المتصفح',perm==='default'?'اضغط «تفعيل / إصلاح الاشتراك» تحت وبعدين «السماح».':'اضغط القفل 🔒 جنب الرابط ← إعدادات الموقع ← الإشعارات ← «سماح». على الموبايل: إعدادات الجهاز ← الإشعارات ← المتصفح أو التطبيق ← تفعيل. وبعدها اضغط «إعادة الفحص».');
  if(swOk){try{sub=await reg.pushManager.getSubscription()}catch(_){}}
  add(!!sub,'الجهاز مشترك في الإشعارات',sub?dgHost(sub.endpoint):'مفيش اشتراك على الجهاز ده','اضغط «تفعيل / إصلاح الاشتراك» تحت.');
  if(sub){
    let km=null;try{const k=sub.options&&sub.options.applicationServerKey;km=k?sameKey(k,b64u(VAPID_PUBLIC)):null}catch(_){}
    add(km,'مفتاح الاشتراك مطابق لمفتاح التطبيق',km===null?'المتصفح مش بيكشف المفتاح (مش مشكلة)':km?'':'الاشتراك اتعمل بمفتاح قديم',km===false?'اضغط «تفعيل / إصلاح الاشتراك» عشان يتعمل اشتراك جديد.':'');
    const q=await sb.from('push_subscriptions').select('id').eq('endpoint',sub.endpoint).limit(1),has=!q.error&&!!(q.data&&q.data.length);
    add(has,'الاشتراك متسجّل على السيرفر',q.error?q.error.message:(has?'':'الجهاز مشترك بس مش متسجّل في قاعدة البيانات'),q.error?'الأدمن يشغّل ملف 15_push_subscriptions_fix.sql.':'اضغط «تفعيل / إصلاح الاشتراك».');
  }
  const n=await sb.from('notifications').select('id',{count:'exact',head:true}).eq('user_id',S.p.id);
  add(!n.error,'قراءة الإشعارات من التطبيق',n.error?n.error.message:'','الأدمن يراجع صلاحيات جدول notifications (ملف 12).');
  return{out};
}
async function pushRepair(){
  if(!pushOK())return toast('المتصفح ده مبيدعمش الإشعارات');
  try{const reg=await navigator.serviceWorker.ready,old=await reg.pushManager.getSubscription();
    if(old){await sb.from('push_subscriptions').delete().eq('endpoint',old.endpoint);await old.unsubscribe()}}catch(_){}
  await pushEnable();S.pushSt=await pushState();
  if(S.pushSt==='on'){const po=document.getElementById('pushAsk');if(po)po.remove()}
}
function diagOpen(){
  let o=document.getElementById('diag');
  if(!o){o=document.createElement('div');o.id='diag';o.style.cssText='position:fixed;inset:0;background:rgba(23,48,43,.96);z-index:30;overflow:auto;padding:14px';document.body.appendChild(o);o.addEventListener('click',diagClick)}
  S.dg={checks:null,log:null,nlog:null,test:null};diagPaint();diagRun();
}
async function diagRun(){
  const d=S.dg;if(!d)return;
  const adm=isAdmin();
  const [c,lg,nl]=await Promise.all([dgChecks(),sb.from('push_log').select('*').order('id',{ascending:false}).limit(10),adm?sb.from('notify_log').select('*').order('id',{ascending:false}).limit(10):null]);
  if(S.dg!==d)return;
  d.checks=c.out;d.log=lg.error?{err:lg.error.message}:{rows:lg.data||[]};d.nlog=nl?(nl.error?{err:nl.error.message}:{rows:nl.data||[]}):null;
  S.pushSt=await pushState();const dot=document.getElementById('pdot');if(dot)dot.style.background=S.pushSt==='on'?'#3ecf8e':'#ff6b5e';
  diagPaint();
}
function dgSteps(t){
  const L=[];
  L.push(t.saved===null?'⏳ بنحفظ الإشعار...':t.saved?'✅ اتحفظ في قاعدة البيانات':'❌ '+t.err);
  if(t.saved){
    if(t.log){L.push(t.log.sent>0?`✅ السيرفر بعت لـ ${t.log.sent} من ${t.log.subs} جهاز`:'❌ السيرفر استلم بس مبعتش: '+(t.log.error||'سبب غير معروف'))}
    else L.push(t.done?'❌ السيرفر ما سجّلش أي محاولة خلال 15 ثانية: الـ Database Webhook مش متوصّل بالدالة send-push، أو الدالة مش منشورة. الأدمن يراجع خطوات التشغيل تحت.':'⏳ مستنيين السيرفر...');
    if(t.log&&t.log.sent>0)L.push(t.got?'✅ وصل للجهاز ده':t.done?'❌ السيرفر بعت بس الجهاز ماعرضش الإشعار: راجع إعدادات الإشعارات للمتصفح/التطبيق، وضع عدم الإزعاج، وتوفير الطاقة.':'⏳ مستنيين الجهاز...');
  }
  const ok=t.done&&t.saved&&t.log&&t.log.sent>0&&t.got;
  return L.map(x=>`<p style="margin:6px 0">${esc(x)}</p>`).join('')+(t.done?`<p style="margin:8px 0 0;font-weight:700;color:${ok?'#1b7a43':'var(--red)'}">${ok?'الإشعارات شغالة من أول لآخر ✓':'فيه حاجة مش شغالة، شوف الخطوة اللي فيها ❌.'}</p>`:'');
}
function diagPaint(){
  const o=document.getElementById('diag'),d=S.dg;if(!o||!d)return;
  const ic=ok=>ok===true?'✅':ok===false?'❌':'⚠️',adm=isAdmin(),pn=id=>{const p=(S.profiles||[]).find(q=>q.id===id);return p?p.full_name:String(id||'').slice(0,6)};
  const bad=d.checks?d.checks.filter(c=>c.ok===false).length:0,W='max-width:560px;margin:0 auto 12px';
  let h=`<div class="card" style="${W}"><h2>🩺 فحص الإشعارات</h2>`;
  h+=d.checks?`<p style="margin:0 0 8px;font-weight:700;color:${bad?'var(--red)':'#1b7a43'}">${bad?bad+(bad===1?' مشكلة':' مشاكل')+' على الجهاز ده':'الجهاز ده سليم ✓'}</p>`:'<p class="empty">جاري الفحص...</p>';
  h+=(d.checks||[]).map(c=>`<div class="row" style="align-items:flex-start"><div style="flex:1"><b>${ic(c.ok)} ${esc(c.t)}</b>${c.d?`<small>${esc(c.d)}</small>`:''}${c.ok!==true&&c.fix?`<small style="color:var(--red);white-space:pre-wrap">الحل: ${esc(c.fix)}</small>`:''}</div></div>`).join('');
  h+='<div class="acts" style="justify-content:flex-start;margin-top:10px"><button class="p" data-dg="fix">تفعيل / إصلاح الاشتراك على الجهاز ده</button><button class="s" data-dg="run">إعادة الفحص</button></div></div>';
  const t=d.test;
  h+=`<div class="card" style="${W}"><h2>اختبار كامل (من السيرفر للجهاز)</h2><p class="empty" style="margin:0 0 8px;padding:0">بيبعتلك إشعار حقيقي عن طريق السيرفر ويتتبّعه خطوة خطوة.</p><button class="p" data-dg="test"${t&&!t.done?' disabled':''}>إرسال إشعار تجريبي</button>${t?dgSteps(t):''}</div>`;
  const rowsOf=L=>!L?'<div class="empty">جاري التحميل...</div>':L.err?`<div class="empty">تعذّر القراءة: ${esc(L.err)} (الأدمن يشغّل 17_notifications_tracking.sql)</div>`:'';
  const lg=d.log;
  h+=`<div class="card" style="${W}"><h2>آخر محاولات الإرسال${adm?' (كل الحسابات)':' ليك'}</h2>${rowsOf(lg)||(lg.rows.map(r=>`<div class="row" style="align-items:flex-start"><div>${r.error?'❌':r.sent>0?'✅':'⚠️'} ${dgT(r.created_at)}${adm?' · '+esc(pn(r.user_id)):''}<small>اتبعت لـ ${r.sent} من ${r.subs} جهاز${r.failed?' · فشل '+r.failed:''}</small>${r.error?`<small style="color:var(--red)">${esc(r.error)}</small>`:''}</div></div>`).join('')||'<div class="empty">لسه مفيش محاولات إرسال متسجّلة.</div>')}</div>`;
  if(adm){
    const nl=d.nlog;
    h+=`<div class="card" style="${W}"><h2>الإشعارات اليدوية (🔔 جنب الواتساب)</h2>${rowsOf(nl)||(nl.rows.map(r=>`<div class="row"><div>${dgT(r.created_at)} · ${esc(pn(r.sender_id))} ← ${esc(pn(r.target_id))}<small>${esc(r.title||'')} · أجهزة المستلم: ${r.subs}</small></div></div>`).join('')||'<div class="empty">لسه ما اتبعتش إشعار يدوي.</div>')}</div>`;
    h+=`<div class="card" style="${W}"><details><summary><b>خطوات تشغيل نظام الإشعارات (للأدمن)</b></summary><ol style="line-height:1.9;margin:8px 0 0;padding-right:20px"><li>شغّل ملفات SQL: 12 و15 و17 في SQL Editor.</li><li>Edge Functions ← Secrets: ضيف <span dir="ltr">VAPID_PUBLIC_KEY</span> و<span dir="ltr">VAPID_PRIVATE_KEY</span> و<span dir="ltr">VAPID_SUBJECT</span> و<span dir="ltr">PUSH_SECRET</span>. المفتاح العام لازم يطابق <span dir="ltr">VAPID_PUBLIC</span> في app.js.</li><li>انشر الدالة <span dir="ltr">send-push</span> (Verify JWT = OFF).</li><li>Database ← Webhooks ← جديد: جدول <span dir="ltr">notifications</span>، حدث Insert، نوع Supabase Edge Function، الدالة <span dir="ltr">send-push</span>، وهيدر <span dir="ltr">x-push-secret</span> بنفس قيمة PUSH_SECRET.</li><li>كل مستخدم يفتح 🩺 ويضغط «تفعيل» ثم «إرسال إشعار تجريبي».</li></ol><p class="empty" style="margin:8px 0 0;padding:0">التفاصيل والحلول في ملف NOTIFICATIONS.md.</p></details></div>`;
  }
  h+=`<div style="${W}"><button class="p" data-dg="close" style="width:100%">إغلاق</button></div>`;
  o.innerHTML=h;
}
async function dgTest(){
  const d=S.dg;if(!d)return;
  const t=d.test={saved:null,log:null,got:false,done:false,err:'',id:''};diagPaint();
  const r=await sb.rpc('kh_notify_test');
  if(r.error){t.saved=false;t.err=dgRpcErr(r.error);t.done=true;return diagPaint()}
  t.saved=true;t.id=String(r.data);diagPaint();
  for(let i=0;i<15&&S.dg===d;i++){
    await new Promise(z=>setTimeout(z,1000));
    const q=await sb.from('push_log').select('*').eq('notification_id',t.id).order('id',{ascending:false}).limit(1);
    if(q.data&&q.data[0])t.log=q.data[0];
    if(t.log&&(t.log.sent===0||t.got))break;
    diagPaint();
  }
  t.done=true;if(S.dg===d){diagPaint();diagRun()}
}
async function diagClick(e){
  const b=e.target.closest('[data-dg]');if(!b)return;const a=b.dataset.dg;
  if(a==='close'){const o=document.getElementById('diag');if(o)o.remove();S.dg=null;return}
  if(a==='run')return diagRun();
  if(a==='fix'){b.disabled=true;await pushRepair();return diagRun()}
  if(a==='test')return dgTest();
}
/* ===== زرار «🔔 إشعار» جنب الواتساب: بيبعت إشعار في التطبيق + على الموبايل ===== */
function nb(who,name,msg,label){
  if(!who)return'';
  const m=who.m!==undefined?who.m:(msg||'');
  return `<button class="s" data-a="nt" ${who.u?'data-u="'+esc(who.u)+'"':'data-s="'+esc(who.s)+'"'} data-n="${esc(name||'')}" data-m="${esc(m)}">${label||'🔔 إشعار'}</button>`;
}
function ntOpen(b){
  const old=document.getElementById('ntm');if(old)old.remove();
  const u=b.dataset.u,s=b.dataset.s,o=document.createElement('div');o.id='ntm';
  o.style.cssText='position:fixed;inset:0;background:rgba(23,48,43,.85);z-index:25;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto';
  o.innerHTML=`<div class="card" style="max-width:400px;width:100%;margin:0"><h2>🔔 إشعار: ${esc(b.dataset.n||'')}</h2><p class="empty" style="margin:0 0 8px;padding:0">${s?'هيوصل لأولياء أمور المخدوم المربوطين بحساب (المخدوم نفسه ملوش حساب).':'هيوصل جوه التطبيق وعلى الموبايل لو مفعّل الإشعارات.'}</p><textarea id="ntb" rows="5" placeholder="اكتب الرسالة">${esc(b.dataset.m||'')}</textarea><button class="p" id="nts" style="width:100%">إرسال الإشعار</button><button class="s" id="ntx" style="width:100%;margin-top:8px">إلغاء</button><p class="err" id="nte"></p></div>`;
  document.body.appendChild(o);
  document.getElementById('ntx').onclick=()=>o.remove();
  document.getElementById('nts').onclick=async()=>{
    const body=document.getElementById('ntb').value.trim(),er=document.getElementById('nte'),btn=document.getElementById('nts');
    if(!body)return er.textContent='اكتب نص الإشعار.';
    btn.disabled=true;er.textContent='';
    const title='رسالة من '+(S.p.full_name||'الخدمة');
    const r=u?await sb.rpc('kh_notify',{p_user:u,p_title:title,p_body:body}):await sb.rpc('kh_notify_parents',{p_servee:s,p_title:title,p_body:body});
    btn.disabled=false;
    if(r.error)return er.textContent=dgRpcErr(r.error);
    const x=r.data||{};o.remove();
    toast(x.users===0?'مفيش ولي أمر مربوط بحساب للمخدوم ده. ابعت له واتساب.':x.subs===0?'اتبعت جوه التطبيق، بس مفيش جهاز مفعّل إشعارات عنده.':'اتبعت لـ '+x.subs+' جهاز ✓');
  };
}
async function loadNotifs(){const r=await sb.from('notifications').select('*').eq('user_id',S.p.id).order('created_at',{ascending:false}).limit(50);S.nt=r.error?[]:(r.data||[])}
function vNotif(){
  const L=S.nt||[],n=unread(),dt=x=>new Date(x).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'});
  return pushCard()+`<div class="card"><button class="s" data-a="diag">🩺 فحص الإشعارات واختبارها</button></div><div class="card"><h2>الإشعارات${n?' ('+n+' جديد)':''}</h2>${n?'<button class="s" data-a="readAll" style="margin-bottom:8px">تحديد الكل كمقروء</button>':''}${L.map(x=>`<div class="row" style="${x.is_read?'':'background:#fff8e6;border-radius:8px;padding:10px'}"><div><b>${esc(x.title)}</b>${x.body?`<small style="white-space:pre-wrap">${esc(x.body)}</small>`:''}<small>${dt(x.created_at)}</small></div><div class="acts">${x.is_read?'':`<button class="s" data-a="readN" data-id="${x.id}">تم</button>`}${isMsgN(x)?`<button class="s${S.rpn===x.id?' on':''}" data-a="replyOpen" data-id="${x.id}">رد</button>`:''}</div>${S.rpn===x.id?`<div style="flex-basis:100%"><textarea id="rp_b" rows="3" maxlength="500" data-a="rpdraft" placeholder="اكتب ردك...">${esc(S.rpd||'')}</textarea><button class="p" data-a="replySend" data-id="${x.id}">إرسال الرد</button></div>`:''}</div>`).join('')||'<div class="empty">مفيش إشعارات.</div>'}</div><div class="sdel"><button data-a="outAll">⎋ تسجيل الخروج من كل الأجهزة</button><small>بيخرّجك من الموبايلات والكمبيوترات كلها (ومنها الجهاز ده). بيسأل قبل ما ينفّذ.</small></div>`;
}
async function loadAnn(){const r=await sb.from('announcements').select('*').order('created_at',{ascending:false}).limit(30);S.an=r.error?[]:(r.data||[]).filter(a=>!secOn()||a.scope==='all'||a.section===S.sec||(a.class_id&&S.classes.some(c=>c.id===a.class_id)));if(r.error)toast('تعذّر تحميل الإعلانات: '+r.error.message)}
function vAnn(){
  if(S.an===null)return '<div class="card"><div class="empty">جاري التحميل...</div></div>';
  const adm=isAdmin();
  return `<div class="card"><h2>إعلان جديد</h2><select id="asc" data-a="annscope">${adm&&!S.sec?'<option value="all">كل الخدمة</option>':''}<option value="section">${adm?(S.sec?'كل '+SEC[S.sec]:'قسم كامل'):'قسمي كله'}</option><option value="class">فصل معين</option></select>
  <div id="ascw" style="display:none">${adm?(S.sec?`<select id="asec"><option value="${S.sec}" selected>${SEC[S.sec]}</option></select>`:`<select id="asec"><option value="">اختار القسم</option><option value="boys">بنين</option><option value="girls">بنات</option></select>`):''}</div>
  <div id="aclw" style="display:none"><select id="acl"><option value="">اختار الفصل</option>${opts(S.classes,cLabel)}</select></div>
  <input id="at" maxlength="100" placeholder="عنوان الإعلان"><textarea id="ab" rows="4" maxlength="1000" placeholder="نص الإعلان (اختياري)"></textarea>
  <button class="p" data-a="annSend">إرسال</button><p class="empty">بيوصل للخدام وأولياء الأمور المعنيين كإشعار جوه التطبيق (🔔).</p></div>
  <div class="card"><h2>آخر الإعلانات (${S.an.length})</h2>${S.an.map(a=>`<div class="row"><div>${esc(a.title)}<small>${a.scope==='all'?'كل الخدمة':a.scope==='section'?'قسم '+(SEC[a.section]||''):'فصل '+esc(cname(a.class_id))} · وصل ${a.sent_count} · ${new Date(a.created_at).toLocaleDateString('ar-EG')}</small>${a.body?`<small style="white-space:pre-wrap">${esc(a.body)}</small>`:''}</div></div>`).join('')||'<div class="empty">لسه ما بعتش إعلانات.</div>'}</div>`;
}
const MSGERR={FORBIDDEN:'مش مسموح لك بالإرسال ده',BAD_BODY:'اكتب نص الرسالة',BAD_TARGET:'اختار مين هيوصله',NO_RECIPIENTS:'مفيش حد مطابق (ولي الأمر لازم يكون مربوط بحساب)',TOO_MANY:'بعت كتير، استنى دقيقة وجرّب تاني'};
const tplOf=k=>(S.tpl||[]).find(t=>t.key===k);
const tplRender=(x,vars)=>String(x||'').replace(/\{(\w+)\}/g,(m,k)=>k in vars?vars[k]:m);
async function loadTpl(){const r=await sb.from('message_templates').select('*').order('key');S.tpl=r.error?[]:(r.data||[]);if(r.error)toast('تعذّر تحميل الرسايل الجاهزة: '+r.error.message)}
async function loadMsg(){
  if(canManage()){await loadTpl();const r=await sb.from('staff_messages').select('*').order('created_at',{ascending:false}).limit(30);S.msgs=r.error?[]:(r.data||[]);if(r.error)toast('تعذّر تحميل الرسائل: '+r.error.message)}else S.msgs=[];
  const rr=await sb.from('message_replies').select('*').eq('from_user',S.p.id).order('created_at',{ascending:false}).limit(30);S.rps=rr.error?[]:(rr.data||[]);
  await loadNotifs();
}
const isMsgN=x=>{const t=String(x.title||'');return t.startsWith('✉️')||t.startsWith('↩️')};
function vMsg(){
  const nIn=(S.nt||[]).filter(x=>isMsgN(x)&&!x.is_read).length,hd=uiHead('الرسائل',{n:nIn,nl:'مش مقروءة'});
  if(S.msgs==null)return hd+'<div class="card"><div class="empty">جاري التحميل...</div></div>';
  const mgr=canManage(),mb=(S.mbox==='in'||S.mbox==='out'||(S.mbox==='new'&&mgr))?S.mbox:(mgr?'new':'in');
  const T=(mgr?[['new','✍️ جديدة']]:[]).concat([['in','📥 وارد'+(nIn?' ('+nIn+')':'')],['out','📤 صادر']]);
  return hd+uiTabs(T,mb,'mbox')+(mb==='new'?vMsgNew():mb==='in'?vInbox():vOutbox());
}
function vInbox(){
  const dt=x=>new Date(x).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'}),L=(S.nt||[]).filter(isMsgN);
  return `<div class="card"><h2>الوارد (${L.length})</h2>${L.map(x=>`<div class="row" style="${x.is_read?'':'background:#fff8e6;border-radius:8px;padding:10px'}"><div><b>${esc(x.title)}</b>${x.body?`<small style="white-space:pre-wrap">${esc(x.body)}</small>`:''}<small>${dt(x.created_at)}</small></div><div class="acts">${x.is_read?'':`<button class="s" data-a="readN" data-id="${x.id}">تم</button>`}<button class="s${S.rpn===x.id?' on':''}" data-a="replyOpen" data-id="${x.id}">رد</button></div>${S.rpn===x.id?`<div style="flex-basis:100%"><textarea id="rp_b" rows="3" maxlength="500" data-a="rpdraft" placeholder="اكتب ردك...">${esc(S.rpd||'')}</textarea><button class="p" data-a="replySend" data-id="${x.id}">إرسال الرد</button></div>`:''}</div>`).join('')||'<div class="empty">مفيش رسائل واردة.</div>'}</div>`;
}
function vOutbox(){
  const dt=x=>new Date(x).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'});
  return (canManage()?vSent():'')+`<div class="card"><h2>الردود اللي بعتها (${(S.rps||[]).length})</h2>${(S.rps||[]).map(r=>`<div class="row"><div><b>↩️ إلى ${esc(r.to_name||'؟')}</b><small style="white-space:pre-wrap">${esc(r.body)}</small><small>${dt(r.created_at)}</small></div></div>`).join('')||'<div class="empty">لسه ما بعتش ردود.</div>'}</div>`;
}
function vMsgNew(){
  const sv=servList(),pr=S.profiles.filter(p=>p.role==='parent'&&p.active),dt=x=>new Date(x).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'});
  const tl=m=>(m.audience==='parents'?'أولياء أمور · ':'خدام · ')+(m.target==='all'?'الكل':m.target==='class'?'فصل '+esc(cname(m.class_id)):m.target==='servee'?'أهل '+esc(sname(m.servee_id)):m.target==='one'?'ولي أمر معيّن':'مختارين');
  const st=tplOf('servant_msg')||{title:'',body:''};
  return `<div class="card"><h2>رسالة جديدة</h2>
  <select id="sm_au" data-a="msgau"><option value="servants">لخدام</option><option value="parents">لأولياء أمور</option>${isAdmin()?'<option value="secs">لأمناء الخدمة</option>':''}</select>
  <div id="sm_sv"><select id="sm_tg" data-a="msgtgt"><option value="all">${isAdmin()?(S.sec?'كل خدام '+SEC[S.sec]:'كل الخدام'):'كل خدامي'}</option><option value="class">خدام فصل / مرحلة معينة</option><option value="selected">خادم بعينه (أو أكتر)</option></select>
  <div id="sm_cw" style="display:none"><select id="sm_cl"><option value="">اختار الفصل</option>${opts(S.classes,cLabel)}</select></div>
  <div id="sm_sw" style="display:none"><input type="search" data-a="msgfind" data-t="smchk" placeholder="ابحث باسم الخادم"><div class="pkbox">${sv.map(p=>{const cl=srvClasses(p.id).map(c=>c.name).join(' · ');return `<label class="pk smlbl" data-n="${esc(nz(p.full_name))}"><input type="checkbox" class="smchk" value="${p.id}"><span class="nm">${esc(p.full_name)}</span>${cl?`<span class="bd">${esc(cl)}</span>`:''}</label>`}).join('')||'<div class="empty">مفيش خدام.</div>'}</div></div></div>
  <div id="sm_se" style="display:none"><select id="sm_st" data-a="msgst"><option value="all">${S.sec?'كل أمناء خدمة '+SEC[S.sec]:'كل أمناء الخدمة'}</option><option value="selected">أمين بعينه</option></select><div id="sm_sew" class="pkbox" style="display:none">${S.profiles.filter(p=>p.role==='secretary'&&p.active).map(p=>`<label class="pk"><input type="checkbox" class="smsec" value="${p.id}"><span class="nm">${esc(p.full_name)}</span>${p.section?`<span class="bd">${SEC[p.section]}</span>`:''}</label>`).join('')||'<div class="empty">مفيش أمناء خدمة.</div>'}</div></div>
  <div id="sm_pa" style="display:none"><select id="sm_pt" data-a="msgpt"><option value="all">${isAdmin()?(S.sec?'كل أولياء أمور '+SEC[S.sec]:'كل أولياء الأمور'):'كل أولياء أمور قسمي'}</option><option value="class">أولياء أمور فصل</option><option value="servee">أولياء أمور مخدوم معيّن</option><option value="one">ولي أمر معيّن</option></select>
  <div id="sm_pcw" style="display:none"><select id="sm_pcl"><option value="">اختار الفصل</option>${opts(S.classes,cLabel)}</select></div>
  <div id="sm_psw" style="display:none"><input type="search" data-sf="sm_ps" placeholder="ابحث بالاسم..." autocomplete="off" aria-label="بحث"><select id="sm_ps"><option value="">اختار المخدوم</option>${S.servees.filter(x=>x.active).map(x=>`<option value="${x.id}">${esc(x.full_name)} — ${esc(cname(x.class_id))}</option>`).join('')}</select></div>
  <div id="sm_puw" style="display:none"><select id="sm_pu"><option value="">اختار ولي الأمر</option>${pr.map(p=>`<option value="${p.id}">${esc(p.full_name)}</option>`).join('')}</select></div></div>
  <input id="sm_t" maxlength="80" placeholder="العنوان (اختياري)" value="${esc(st.title)}"><textarea id="sm_b" rows="5" maxlength="1000" placeholder="نص الرسالة">${esc(st.body)}</textarea>
  <p class="empty">اكتب <b>{name}</b> وهتتبدّل بأول اسمين من اسم كل مستلم، و<b>{servee}</b> باسم ابنه (لأولياء الأمور). بتوصل كإشعار على الموبايل وجوه التطبيق (🔔)، وتقدر تشوف مين قراها.</p>
  <button class="p" data-a="msgSend">إرسال</button></div>`;
}
function vSent(){
  const dt=x=>new Date(x).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'}),tl=m=>(m.audience==='parents'?'أولياء أمور · ':'خدام · ')+(m.target==='all'?'الكل':m.target==='class'?'فصل '+esc(cname(m.class_id)):m.target==='servee'?'أهل '+esc(sname(m.servee_id)):m.target==='one'?'ولي أمر معيّن':'مختارين');
  return `<div class="card"><h2>رسائلي المبعوتة (${S.msgs.length})</h2>${S.msgs.map(m=>`<div class="row" style="flex-wrap:wrap"><div style="flex:1;min-width:0">${esc(m.title)}<small>${tl(m)} · وصل ${m.sent_count} · ${dt(m.created_at)}</small><small style="white-space:pre-wrap">${esc(m.body)}</small></div><button class="s" data-a="msgOpen" data-id="${m.id}">${S.msgOpen===m.id?'إخفاء':'مين قرا؟'}</button>${S.msgOpen===m.id?`<div style="flex-basis:100%;padding-top:8px">${(S.msgSt||[]).map(r=>`<small>${r.is_read?'✅':'⏳'} ${esc(r.full_name||'؟')}</small>`).join('')||'<small>مفيش بيانات.</small>'}</div>`:''}</div>`).join('')||'<div class="empty">لسه ما بعتش رسائل.</div>'}</div>`;
}
/* ===== الإعدادات: كروت القوالب بنفس النظام ===== */
function vSet(){
  const hd=uiHead('الإعدادات',{act:'<button class="ah-b" data-a="diag" aria-label="فحص الإشعارات">🩺 فحص</button>'});
  if(S.tpl==null)return hd+'<div class="card"><div class="empty">جاري التحميل...</div></div>';
  const cards=S.tpl.map(t=>`<div class="card tplc"><div class="r2" style="padding:0;border:0;min-height:56px"><div class="m"><span class="t">${esc(t.label)}</span>${t.hint?`<span class="u" style="white-space:normal">${esc(t.hint)}</span>`:''}</div></div>
  ${t.key.startsWith('bday')?`<label class="tgl"><input type="checkbox" id="tp_en_${t.key}"${t.enabled?' checked':''}> مفعّلة (بتتبعت تلقائي)</label>`:''}
  <input id="tp_t_${t.key}" maxlength="80" value="${esc(t.title)}" aria-label="العنوان"><textarea id="tp_b_${t.key}" rows="5" maxlength="1000" aria-label="النص">${esc(t.body)}</textarea>
  <div class="empty" id="tp_pv_${t.key}" style="white-space:pre-wrap;text-align:right"></div>
  <button class="b48 pri" data-a="tplSave" data-id="${t.key}">حفظ</button><div class="two"><button class="s" data-a="tplPrev" data-id="${t.key}">👁 معاينة</button><button class="s" data-a="tplReset" data-id="${t.key}">↺ رجّع الافتراضي</button></div></div>`).join('');
  const SCP=[['class','👤 فصلها بس','الخادم يسجّل حضور الفصل المربوط بيه بس'],['section','👥 كل فصول قسمها','الخادم يسجّل في أي فصل في قسمه (بنين أو بنات). ده الوضع الحالي'],['all','🏫 أي فصل في الخدمة','الخادم يختار أي فصل، مفيد لما يكون فيه عجز في الخدام']];
  const scope=`<div class="card"><h2>صلاحية تسجيل الحضور للخدام</h2><small style="display:block;margin-bottom:8px">الخادم بيختار الفصل من شرائح الفصول في شاشة الحضور. الحضور بيتسجّل على فصل المخدوم مش فصل الخادم.</small>${S.setErr?`<p class="err">الإعداد ده محتاج ملف 50_attendance_scope.sql يتشغّل على Supabase الأول.</p>`:''}<div class="sact">${SCP.map(([k,n,d])=>`<button class="${S.attScope===k?'on':''}" data-a="attScope" data-id="${k}" aria-pressed="${S.attScope===k}"${S.setErr?' disabled':''}><span style="flex:1">${n}<small style="display:block;font-weight:400;color:var(--mut)">${d}</small></span>${S.attScope===k?'✓':''}</button>`).join('')}</div></div>`;
  return hd+scope+pushCard()+`<div class="card"><h2>الإشعارات</h2><button class="s" data-a="diag">🩺 فحص الإشعارات واختبارها</button><p class="empty">فعّل الإشعارات على جهازك من الكارت اللي فوق. الرسايل التلقائية تحت جاهزة، وبتتبدّل فيها {name} بأول اسمين من اسم المستلم، وتقدر تعدّل نصها.</p></div>`+`<div class="gh">الرسايل التلقائية <small>${S.tpl.length}</small></div>`+cards;
}
const PST_ROLE={servant:'خادم',parent:'ولي أمر',secretary:'أمين خدمة'};const pstRole=x=>x.self_servee_id?'مخدوم':(PST_ROLE[x.role]||'');
const pstState=x=>x.subs===0?'off':((x.sent_30===0&&x.failed_30>0)?'warn':'on');
async function loadPst(){const r=await sb.rpc('kh_push_status');S.pst=r.error?[]:(r.data||[]);if(r.error)toast('تعذّر تحميل حالة الإشعارات: '+r.error.message)}
function vPst(){
  if(S.pst==null)return '<div class="card"><div class="empty">جاري التحميل...</div></div>';
  const f=S.pstR||'',q=S.pstS||'',dt=x=>x?new Date(x).toLocaleDateString('ar-EG',{day:'numeric',month:'short'}):'—';
  const vis=new Set(S.profiles.map(p=>p.id)),base=S.pst.filter(x=>vis.has(x.user_id)&&(!f||x.role===f)),cnt={on:0,warn:0,off:0};base.forEach(x=>cnt[pstState(x)]++);
  const ord={off:0,warn:1,on:2};
  const L=base.filter(x=>!q||pstState(x)===q).sort((a,b)=>ord[pstState(a)]-ord[pstState(b)]||String(a.full_name||'').localeCompare(String(b.full_name||''),'ar'));
  const msg=n=>encodeURIComponent('أهلاً '+n+'، عشان توصلك رسايل وتنبيهات خدمة إعدادي، افتح الرابط ده واضغط 🔔 ثم «تفعيل / إصلاح الاشتراك على الجهاز ده»: '+location.origin);
  const stTxt={on:'✅ مفعّل',warn:'⚠️ مفعّل لكن آخر إرسال فشل',off:'❌ مش مفعّل'};
  return `<div class="card"><h2>مين بيستقبل الإشعارات</h2>
  <div class="cnt"><span>✅ مفعّل ${cnt.on}</span><span>⚠️ مشكلة ${cnt.warn}</span><span>❌ مش مفعّل ${cnt.off}</span></div>
  <select data-a="pstf"><option value="">الكل</option><option value="servant"${f==='servant'?' selected':''}>الخدام</option><option value="parent"${f==='parent'?' selected':''}>أولياء الأمور</option>${isAdmin()?`<option value="secretary"${f==='secretary'?' selected':''}>أمناء الخدمة</option>`:''}</select>
  <select data-a="psts"><option value="">كل الحالات</option><option value="off"${q==='off'?' selected':''}>مش مفعّل</option><option value="warn"${q==='warn'?' selected':''}>فيه مشكلة</option><option value="on"${q==='on'?' selected':''}>مفعّل</option></select>
  <p class="empty">«مفعّل» معناه إن الشخص ده ضغط تفعيل الإشعارات على جهاز واحد على الأقل. ومحدش بيتحسب مفعّل لو فتح التطبيق بس.</p></div>
  <div class="card"><h2>القايمة (${L.length})</h2>${L.map(x=>{const s=pstState(x),ph=normPhone(x.contact_phone||''),n=esc(String(x.full_name||'').split(/\s+/).slice(0,2).join(' '));
  return `<div class="row"><div>${esc(x.full_name||'بدون اسم')} <span class="bd">${PST_ROLE[x.role]||''}</span>${isAdmin()&&x.section?badge(x.section):''}<small>${stTxt[s]}${x.subs?' · '+x.subs+' جهاز':''}</small><small>اشتراك: ${dt(x.last_sub)} · آخر محاولة إرسال: ${dt(x.last_attempt)} · وصل ${x.sent_30} / فشل ${x.failed_30} (آخر 30 يوم)</small></div><div class="acts">${s!=='on'&&ph?`<a class="s" target="_blank" rel="noopener" style="text-decoration:none;display:inline-block" href="https://wa.me/20${ph.slice(1)}?text=${msg(n)}">ذكّره واتساب</a>`:''}</div></div>`}).join('')||'<div class="empty">مفيش حد.</div>'}</div>`;
}
async function loadComp(){
  const [c,p]=await Promise.all([sb.from('competitions').select('*').order('starts_on',{ascending:false}),fetchAll(()=>sb.from('points').select('*').order('created_at',{ascending:false}).order('id'))]);
  if(c.error)toast('تعذّر تحميل المسابقات: '+c.error.message);
  S.cmp=c.error?[]:(c.data||[]);S.pr=fSv(p.error?[]:(p.data||[]));
}
const PV=[1,2,3,5,10,-1,-2,-5];
/* ===== المسابقات: شرائح المسابقات · لوحة الشرف صفوف · النقاط في «أدوات» · مسابقة جديدة من زر عائم ===== */
function compCur(){const td=today(),cs=S.cmp.filter(c=>!c.class_id||S.classes.some(x=>x.id===c.class_id)),act=cs.filter(c=>!c.ends_on||c.ends_on>=td);return{td,cs,cur:cs.find(c=>c.id===S.pc)||act[0]||cs[0]||null}}
BS.compNew=()=>{if(!canManage())return null;const td=today();return{t:'مسابقة جديدة',h:`<div class="card"><input id="mt" placeholder="اسم المسابقة (مثال: مسابقة الحفظ)" aria-label="اسم المسابقة"><select id="mc" aria-label="الفصل"><option value="">اختار الفصل</option>${opts(S.classes,cLabel)}</select><div class="two"><input id="ms" type="date" value="${td}" aria-label="تبدأ"><input id="me" type="date" aria-label="تنتهي"></div><button class="p" data-a="compAdd">إضافة المسابقة</button></div>`}};
BS.compTools=()=>{
  if(S.cmp===null)return null;const{cur}=compCur();if(!cur)return null;const mg=canManage();
  const cand=S.servees.filter(x=>x.active&&(!cur.class_id||x.class_id===cur.class_id)),rows=(S.pr||[]).filter(x=>x.competition_id===cur.id);
  return{t:'أدوات · '+cur.title,h:`<div class="card"><h2>إعطاء نقاط</h2><input type="search" data-sf="pcs" placeholder="ابحث بالاسم..." autocomplete="off" aria-label="بحث"><select id="pcs" aria-label="المخدوم"><option value="">اختار المخدوم</option>${opts(cand,x=>x.full_name)}</select><div class="two"><select id="pv" aria-label="النقاط">${PV.map(n=>`<option value="${n}">${n>0?'+':''}${n}</option>`).join('')}</select><input id="pr" placeholder="السبب (اختياري)" aria-label="السبب"></div><button class="p" data-a="givePts">تسجيل النقاط</button></div>
  <div class="gh">آخر النقاط <small>${Math.min(20,rows.length)}</small></div><div class="lst">${rows.slice(0,20).map(x=>`<div class="r2"><div class="m"><span class="t">${esc(sname(x.servee_id))}</span><span class="u">${x.reason?esc(x.reason)+' · ':''}${new Date(x.created_at).toLocaleDateString('ar-EG')}${mg&&pname(x.given_by)!=='؟'?' · '+esc(pname(x.given_by)):''}</span></div><b style="color:${x.points>0?'#1b7a43':'var(--red)'}">${x.points>0?'+':''}${x.points}</b>${mg?`<button class="s d" data-a="ptDel" data-id="${x.id}">حذف</button>`:''}</div>`).join('')||'<div class="empty" style="padding:14px">مفيش نقاط لسه.</div>'}</div>
  ${isAdmin()||(isSec()&&cur.class_id)?`<div class="sdel"><button data-a="compDel" data-id="${cur.id}">🗑 حذف مسابقة «${esc(cur.title)}»</button><small>بيمسح المسابقة ونقاطها، وبيطلب تأكيد.</small></div>`:''}`};
};
function vComp(){
  if(S.cmp===null)return uiHead('المسابقات')+'<div class="card"><div class="empty">جاري التحميل...</div></div>';
  const{td,cs,cur}=compCur(),mg=canManage();
  const rows=cur?(S.pr||[]).filter(x=>x.competition_id===cur.id):[];
  const sum={};rows.forEach(x=>sum[x.servee_id]=(sum[x.servee_id]||0)+x.points);
  const top=Object.entries(sum).map(([id,n])=>({id,n})).filter(o=>S.servees.some(x=>x.id===o.id)).sort((a,b)=>b.n-a.n).slice(0,10);
  const medal=['🥇','🥈','🥉'],fab=mg?uiFab('bs','مسابقة جديدة','compNew'):'';
  const hd=uiHead('المسابقات',{n:cs.length,nl:'مسابقة',act:cur?'<button class="ah-b" data-a="bs" data-id="compTools">🧰 أدوات</button>':''});
  if(!cs.length)return hd+'<div class="card"><div class="empty">لسه مفيش مسابقات.'+(mg?' اضغط ＋ وضيف أول مسابقة.':' كلّم الأمين يضيف مسابقة.')+'</div></div>'+fab;
  const sv=x=>S.servees.find(y=>y.id===x);
  return hd+uiChips(cs.map(c=>[c.id,c.title+(c.class_id?' · '+cname(c.class_id):'')+(c.ends_on&&c.ends_on<td?' (انتهت)':'')]),cur&&cur.id,'compSel')
  +`<div class="gh">🏆 لوحة الشرف${cur?' · '+esc(cur.title):''} <small>${top.length}</small></div><div class="lst">${top.map((o,i)=>{const x=sv(o.id);return `<div class="r2"><span style="font-size:22px;min-width:30px;text-align:center">${medal[i]||(i+1)}</span>${x?av(x):''}<div class="m"><span class="t">${esc(sname(o.id))}</span><span class="u">${x?esc(cname(x.class_id)):''}</span></div><b style="font-size:18px">${o.n}</b></div>`}).join('')||'<div class="empty" style="padding:14px">لسه مفيش نقاط في المسابقة دي. افتح «🧰 أدوات» وسجّل نقاط.</div>'}</div>`+fab;
}
function vCards(){
  const L=S.cards.map(id=>S.servees.find(x=>x.id===id)).filter(Boolean);
  return `<main><div class="np" style="display:flex;gap:8px;margin-bottom:12px"><button class="p" data-a="print">طباعة</button><button class="p" style="background:#fff;color:var(--ink);border:1px solid var(--line)" data-a="back">رجوع</button></div>
  <div class="cards">${L.map(x=>`<div class="idc"><div class="idh">خدمة إعدادي · مار مينا</div><div class="idb">${av(x,72)}<div><b>${esc(x.full_name)}</b><small>${esc(cname(x.class_id))}</small><span class="code">${esc(x.code||'')}</span></div></div><div class="idq">${qrImg(x.code)}</div></div>`).join('')||'<div class="empty">مفيش كروت.</div>'}</div></main>`;
}
let scanStream=null,scanOn=false,busy=false,lastCode='',lastAt=0;
async function openScan(){
  const o=document.createElement('div');o.id='scan';
  o.innerHTML='<video id="sv" playsinline muted></video><canvas id="sc" hidden></canvas><div id="sres"><p class="empty">وجّه الكاميرا على كارت المخدوم.</p><button class="p" id="sx">إغلاق</button></div>';
  document.body.appendChild(o);document.getElementById('sx').onclick=closeScan;
  try{scanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})}
  catch(_){closeScan();return toast('مقدرتش أفتح الكاميرا. اسمح بالكاميرا من إعدادات المتصفح.')}
  const vd=document.getElementById('sv');vd.srcObject=scanStream;await vd.play();scanOn=true;tick();
}
async function closeScan(){
  scanOn=false;if(scanStream)scanStream.getTracks().forEach(t=>t.stop());scanStream=null;
  const o=document.getElementById('scan');if(o)o.remove();
  await loadAtt();render();
}
function tick(){
  if(!scanOn)return;
  const vd=document.getElementById('sv'),cv=document.getElementById('sc');
  if(vd&&vd.readyState===4&&!busy){
    const w=480,h=Math.round(w*vd.videoHeight/vd.videoWidth);cv.width=w;cv.height=h;
    const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(vd,0,0,w,h);
    const q=jsQR(cx.getImageData(0,0,w,h).data,w,h,{inversionAttempts:'dontInvert'});
    if(q&&q.data&&(q.data!==lastCode||Date.now()-lastAt>4000)){lastCode=q.data;lastAt=Date.now();onScan(q.data)}
  }
  requestAnimationFrame(tick);
}
async function onScan(code){
  busy=true;const res=document.getElementById('sres');
  const btn='<button class="p" id="sx">إغلاق</button>';
  const mm=isMass(),{data,error}=await sb.rpc(mm?'kh_mass_checkin':'kh_checkin',{p_code:code,p_date:S.date});
  if(error){res.innerHTML=`<p class="err" style="font-weight:700">${esc(mm?mErr(error):rpcErr(error))}</p>${btn}`;navigator.vibrate&&navigator.vibrate([80,60,80])}
  else{
    let u='';if(data.photo_path){const g=await sb.storage.from('servee-photos').createSignedUrl(data.photo_path,300);u=g.data?g.data.signedUrl:''}
    const img=u?`<img class="av" src="${u}" style="width:72px;height:72px">`:`<span class="av" style="width:72px;height:72px;font-size:30px">${esc(data.name.charAt(0))}</span>`;
    res.innerHTML=`<div class="who">${img}<div><b style="font-size:18px">${esc(data.name)}</b><small>${esc(data.class_name||'')}</small><span style="color:#1b7a43;font-weight:700">${data.already?(mm?'متسجّل حاضر القداس قبل كده':'متسجّل حاضر قبل كده'):(mm?'✓ تم تسجيل حضور القداس':'✓ تم تسجيل الحضور')}</span></div></div>${btn}`;
    navigator.vibrate&&navigator.vibrate(60);
  }
  document.getElementById('sx').onclick=closeScan;busy=false;
}
/* حسابات أولياء الأمور أوتوماتيك: بتتعمل من تليفون الأب/الأم وبتتربط بالمخدوم (دالة create-user، action=auto_parent) */
async function autoParents(ids){
  ids=[...new Set(ids)].filter(Boolean);if(!ids.length)return;
  const all=[];
  for(let i=0;i<ids.length;i+=15){
    if(ids.length>15)toast('بعمل حسابات أولياء الأمور '+Math.min(i+15,ids.length)+' من '+ids.length);
    const x=await fn({action:'auto_parent',servee_ids:ids.slice(i,i+15)});
    if(x.error){toast('حسابات أولياء الأمور ما اتعملتش: '+x.error+'. تقدر تعملها من صفحة المخدوم.');break}
    all.push(...(x.results||[]));
  }
  if(all.some(r=>r.error||(r.parents||[]).length))S.pcreds=(S.pcreds||[]).concat(all);
}
const PAR_ST={linked:'اتربط بحساب موجود',already:'مربوط من قبل'};
function parCredCard(){
  const L=S.pcreds;if(!L||!L.length)return'';
  const url=location.origin+location.pathname,made=L.reduce((n,r)=>n+(r.parents||[]).filter(p=>p.status==='created').length,0);
  const row=(r,p)=>{
    if(p.status==='created'){
      const msg=`أهلاً 👋\nحساب متابعة ${r.name} في تطبيق خدمة إعدادي جاهز.\nرقم الدخول: ${p.login}\nالباسورد المؤقت: ${p.password}\nالرابط: ${url}\nهتغيّر الباسورد أول مرة تدخل.`;
      return `<div class="row"><div>${esc(p.who)} · <span dir="ltr">${esc(p.login)}</span><small>الباسورد المؤقت: <b dir="ltr" style="font-size:17px;letter-spacing:1px">${esc(p.password)}</b></small></div><div class="acts"><a target="_blank" rel="noopener" class="s on" style="text-decoration:none" href="https://wa.me/20${p.login.slice(1)}?text=${encodeURIComponent(msg)}">واتساب</a></div></div>`;
    }
    return `<div class="row"><div>${esc(p.who)} · <span dir="ltr">${esc(p.phone)}</span><small>${p.status==='skipped'?esc(p.reason||'اتخطّى'):PAR_ST[p.status]||''}</small></div></div>`;
  };
  return `<div class="card" style="border-color:var(--gold)"><h2>حسابات أولياء الأمور${made?` · اتعمل ${made}`:''}</h2>${L.map(r=>`<div class="sh2"><b>${esc(r.name||'')}</b></div>${r.error?`<p class="err">${esc(r.error)}</p>`:''}${(r.parents||[]).map(p=>row(r,p)).join('')}`).join('')}
  <p class="empty">الباسورد المؤقت مش هيظهر تاني بعد ما تقفل الكارت، ابعته دلوقتي.</p>${made>1?'<button class="s" data-a="parCsv" style="margin-bottom:8px">⬇️ تحميل الباسوردات (Excel/CSV)</button>':''}<button class="s" data-a="parDone">تم</button></div>`;
}
function parCsv(){
  const rows=[['المخدوم','ولي الأمر','رقم الدخول','الباسورد المؤقت']];
  (S.pcreds||[]).forEach(r=>(r.parents||[]).filter(p=>p.status==='created').forEach(p=>rows.push([r.name,p.who,p.login,p.password])));
  const csv='\uFEFF'+rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='باسوردات-اولياء-الامور.csv';
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
function credCard(){
  const c=S.created;if(!c)return'';
  const url=location.origin+location.pathname;
  const msg=`أهلاً ${c.name} 👋\nحسابك في تطبيق خدمة إعدادي جاهز.\nرقم الدخول: ${c.login}\nالباسورد المؤقت: ${c.password}\nالرابط: ${url}\nهتغيّر الباسورد أول مرة تدخل.`;
  const wa=c.phone?`<a target="_blank" rel="noopener" href="https://wa.me/20${c.phone.slice(1)}?text=${encodeURIComponent(msg)}" style="display:block;text-align:center;padding:11px;border-radius:8px;background:#25d366;color:#fff;font-weight:600;text-decoration:none;margin-bottom:8px">إرسال على واتساب</a>`:'';
  return `<div class="card" style="border-color:var(--gold)"><h2>${esc(c.name)}</h2>
  <p style="margin:0 0 8px">رقم الدخول: <b dir="ltr">${esc(c.login)}</b><br>الباسورد المؤقت: <b dir="ltr" style="font-size:20px;letter-spacing:1px">${esc(c.password)}</b></p>
  ${c.warning?`<p class="err">${esc(c.warning)}</p>`:''}<p class="empty">الباسورد مش هيظهر تاني بعد ما تقفل الكارت، ابعته دلوقتي.</p>${wa}<button class="s" data-a="dismiss">تم</button></div>`;
}
function vAdd(){
  return accTabs()+credCard()+`<div class="card"><h2>إضافة مستخدم</h2><input id="un" placeholder="الاسم (ثنائي على الأقل للخدام والأمناء)"><input id="up" type="tel" inputmode="tel" placeholder="رقم التليفون (هو اسم الدخول)" dir="ltr">
  <select id="ur" data-a="newrole">${Object.entries(ROLES).filter(([k])=>isAdmin()||k==='servant'||k==='parent').map(([k,n])=>`<option value="${k}"${k==='servant'?' selected':''}>${n}</option>`).join('')}</select>
  <div id="usc" style="display:none"><select id="usec"><option value="">اختار قسم أمين الخدمة</option><option value="boys"${S.sec==='boys'?' selected':''}>بنين</option><option value="girls"${S.sec==='girls'?' selected':''}>بنات</option></select></div>
  <div id="uc"><select id="ucl"><option value="">اختار فصل الخادم</option>${opts(S.classes,cLabel)}</select></div>
  <div id="ue" style="display:none"><input type="search" data-sf="use" placeholder="ابحث بالاسم..." autocomplete="off" aria-label="بحث"><select id="use"><option value="">اختار المخدوم</option>${opts(S.servees,s=>s.full_name)}</select></div>
  <button class="p" data-a="addUser">إنشاء الحساب</button><p class="empty">هيتعمل باسورد مؤقت يتغيّر أول دخول. لو ولي الأمر عنده أكتر من ابن، اربط الباقي من تبويب المستخدمين.</p></div>`;
}
function invLinkCard(){
  const c=S.invLink;if(!c)return'';
  const wa='https://wa.me/?text='+encodeURIComponent(c.msg);
  return `<div class="card" style="border-color:var(--gold)"><h2>${esc(c.title)}</h2><p dir="ltr" style="word-break:break-all;margin:0 0 8px;font-size:13px">${esc(c.url)}</p>
  <a target="_blank" rel="noopener" href="${wa}" style="display:block;text-align:center;padding:11px;border-radius:8px;background:#25d366;color:#fff;font-weight:600;text-decoration:none;margin-bottom:8px">إرسال على واتساب</a>
  <button class="s" data-a="copyInv">نسخ اللينك</button> <button class="s" data-a="dismissInv">تم</button>
  <p class="empty">اللينك مش هيظهر تاني بعد ما تقفل الكارت. لو ضاع اعمل لينك جديد.</p></div>`;
}
function vInv(){
  const adm=isAdmin(),now=Date.now();
  const act=(S.inv||[]).filter(i=>!i.revoked&&i.uses<i.max_uses&&new Date(i.expires_at).getTime()>now);
  const lbl=i=>i.role==='secretary'?'أمين خدمة '+(SEC[i.section]||''):i.role==='parent'?'ولي أمر · '+sname(i.servee_id):'خادم · '+cname(i.class_id);
  return accTabs()+invLinkCard()+`<div class="card"><h2>${adm?'دعوة جديدة':'دعوة خدام'}</h2>
  ${adm?`<select id="ir" data-a="invrole"><option value="secretary">أمين خدمة</option><option value="servant">خادم</option></select>
  <div id="isec"><select id="is"><option value="">اختار القسم</option><option value="boys"${S.sec==='boys'?' selected':''}>بنين</option><option value="girls"${S.sec==='girls'?' selected':''}>بنات</option></select></div>`:''}
  <div id="icl" ${adm?'style="display:none"':''}><select id="ic"><option value="">اختار الفصل</option>${opts(S.classes,cLabel)}</select></div>
  <button class="p" data-a="mkInv">عمل لينك الدعوة</button>
  <p class="empty">${adm?'لينك الأمين لمرة واحدة. ':''}لينك الخدام صالح 7 أيام ولحد 30 خادم، وكل خادم بيسجّل بياناته بنفسه وحسابه بيستنى موافقتك.</p></div>
  <div class="card"><h2>الدعوات الشغّالة (${act.length})</h2>${act.map(i=>`<div class="row"><div>${esc(lbl(i))}<small>استُخدم ${i.uses} من ${i.max_uses} · ينتهي ${new Date(i.expires_at).toLocaleDateString('ar-EG')}</small></div><button class="s d" data-a="revInv" data-id="${i.id}">إلغاء</button></div>`).join('')||'<div class="empty">مفيش دعوات شغّالة.</div>'}</div>`;
}
async function mkParInv(id){
  const x=S.servees.find(y=>y.id===id);if(!x||!canManage())return;
  const row={role:'parent',servee_id:id,section:x.section||null,created_by:S.p.id,expires_at:new Date(Date.now()+7*864e5).toISOString(),max_uses:3};
  const tok=rnd();row.token_hash=await sha(tok);
  const r=await sb.from('invites').insert(row);if(!ok(r))return;
  const url=location.origin+location.pathname+'#join='+tok;
  S.invLink={url,title:'دعوة ولي أمر · '+x.full_name,msg:`أهلاً 👋\nدعوة لحساب ولي أمر ${x.full_name} في تطبيق خدمة إعدادي، علشان تتابع حضوره.\nافتح اللينك واكتب بياناتك واختار باسورد:\n${url}\nاللينك صالح 7 أيام ويكفي لـ 3 أشخاص (أب وأم مثلاً).`};
  S.tab='inv';await load();render();window.scrollTo(0,0);
}
async function mkInv(){
  const adm=isAdmin(),role=adm?v('ir'):'servant';
  const row={role,created_by:S.p.id,expires_at:new Date(Date.now()+7*864e5).toISOString(),max_uses:role==='secretary'?1:30};
  let title,msg;
  if(role==='secretary'){if(!v('is'))return toast('اختار القسم');row.section=v('is');title='دعوة أمين خدمة '+SEC[row.section]}
  else{if(!v('ic'))return toast('اختار الفصل');row.class_id=v('ic');const c=S.classes.find(x=>x.id===row.class_id);row.section=c?c.section:null;title='دعوة خدام · '+(c?c.name:'')}
  const tok=rnd();row.token_hash=await sha(tok);
  const r=await sb.from('invites').insert(row);if(!ok(r))return;
  const url=location.origin+location.pathname+'#join='+tok;
  msg=role==='secretary'
    ?`أهلاً 👋\nدعوة للانضمام كأمين خدمة ${SEC[row.section]} في تطبيق خدمة إعدادي.\nافتح اللينك واكتب بياناتك واختار باسورد:\n${url}\nاللينك صالح 7 أيام ولمرة واحدة.`
    :`أهلاً 👋\nدعوة للانضمام كخادم في ${title.replace('دعوة خدام · ','فصل ')} في تطبيق خدمة إعدادي.\nافتح اللينك واكتب بياناتك واختار باسورد، وبعدها استنى موافقة أمين الخدمة:\n${url}\nاللينك صالح 7 أيام.`;
  S.invLink={url,title,msg};await load();render();
}
/* ===== المستخدمين: صف لكل حساب · كل الأوامر في شيت ورا زر واحد · شرائح فلترة بالدور ===== */
const accTabs=()=>{const L=[['people','👥 الحسابات'],['add','＋ جديد'],['inv','💬 الدعوات']].filter(([k])=>!S._T||S._T.has(k));return L.length>1?uiTabs(L,S.tab,'tab'):''};
const pplVisible=()=>S.profiles.filter(p=>isAdmin()||(p.id!==S.p.id&&(p.role==='servant'||p.role==='parent')));
const pplPend=p=>p.pending&&!p.active;
BS.usr=id=>{
  const p=S.profiles.find(x=>x.id===id);if(!p||!pplVisible().some(x=>x.id===id))return null;
  const canDel=p.id!==S.p.id&&((isAdmin()&&p.role!=='admin')||(isSec()&&(p.role==='servant'||p.role==='parent')));
  return{t:p.full_name||'بدون اسم',h:`<div class="lst"><div class="r2"><div class="m"><span class="t">${esc(ROLES[p.role]||p.role)}${p.role==='secretary'?badge(p.section):''}${pplPend(p)?'<span class="bd" style="background:#fde9b8">مستني موافقة</span>':p.active?'':'<span class="bd" style="background:#f3d6d2">موقوف</span>'}</span>${p.phone?`<span class="u" dir="ltr" style="text-align:right">${esc(p.phone)}</span>`:''}${p.invited_by&&pname(p.invited_by)!=='؟'?`<span class="u">اتدعى بلينك من: ${esc(pname(p.invited_by))}</span>`:''}</div></div></div>
  ${isAdmin()?`<div class="card"><h2>الدور</h2><select id="rl_r" aria-label="الدور">${Object.entries(ROLES).map(([k,n])=>`<option value="${k}"${p.role===k?' selected':''}>${n}</option>`).join('')}</select><small>القسم (لو أمين خدمة)</small><select id="rl_s" aria-label="القسم"><option value="">—</option><option value="boys"${p.section==='boys'?' selected':''}>بنين</option><option value="girls"${p.section==='girls'?' selected':''}>بنات</option></select>${!S.cs.some(x=>x.servant_id===p.id)?`<small>الفصل (لو خادم، اختياري وتقدر تربطه بعدين)</small><select id="rl_c" aria-label="الفصل"><option value="">بعدين</option>${opts(S.classes,cLabel)}</select>`:''}<button class="s" data-a="roleGo" data-id="${p.id}" style="width:100%">حفظ الدور</button></div>`:''}
  <div class="sact"><button data-a="renameUser" data-id="${p.id}">✏️ تغيير الاسم</button><button data-a="resetPw" data-id="${p.id}">🔑 باسورد مؤقت جديد</button>${p.id!==S.p.id?`<button class="${pplPend(p)?'on':''}" data-a="togUser" data-id="${p.id}">${pplPend(p)?'✅ موافقة':(p.active?'⏸ إيقاف الحساب':'▶️ تفعيل الحساب')}</button>`:''}</div>
  ${canDel?`<div class="sdel"><button data-a="delUser" data-id="${p.id}">🗑 حذف الحساب نهائي</button><small>هيطلب منك تأكيد وكتابة الاسم. لو عايز تحتفظ بيه استخدم «إيقاف».</small></div>`:''}`};
};
function vPeople(){
  const sv=S.profiles.filter(p=>p.role==='servant'||p.role==='secretary'),pr=S.profiles.filter(p=>p.role==='parent'),all=pplVisible();
  const F=[['','الكل'],['admin','أدمن'],['secretary','أمناء'],['servant','خدام'],['parent','أولياء أمور'],['pending','مستنيين موافقة']].map(([k,n])=>[k,n,k===''?all.length:k==='pending'?all.filter(pplPend).length:all.filter(p=>p.role===k).length]).filter(x=>x[0]===''||x[2]);
  const f=F.some(x=>x[0]===S.pfr)?S.pfr:'',L=all.filter(p=>!f||(f==='pending'?pplPend(p):p.role===f));
  const row=p=>`<div class="r2 ${p.active||pplPend(p)?'':'off'}"><div class="m tap" data-a="bs" data-id="usr|${p.id}" role="button" tabindex="0"><span class="t">${esc(p.full_name||'بدون اسم')}${p.role==='secretary'?badge(p.section):''}${pplPend(p)?'<span class="bd" style="background:#fde9b8">مستني موافقة</span>':p.active?'':'<span class="bd" style="background:#f3d6d2">موقوف</span>'}</span><span class="u">${esc(ROLES[p.role]||p.role)}${p.phone?` · <span dir="ltr">${esc(p.phone)}</span>`:''}</span></div><button class="ib" data-a="bs" data-id="usr|${p.id}" aria-label="أوامر ${esc(p.full_name||'')}" title="الأوامر">⋯</button></div>`;
  return uiHead('المستخدمين',{n:all.length,nl:'حساب',act:(!S._T||S._T.has('add'))?'<button class="ah-b" data-a="tab" data-id="add">＋ مستخدم</button>':''})+accTabs()+credCard()+uiChips(F,f,'pplRole')
  +`<p class="empty" style="padding:0 4px 8px;font-size:13px">دوس على أي حساب تلاقي أوامره: الاسم، باسورد مؤقت، إيقاف/تفعيل${isAdmin()?'، الدور':''}، والحذف.</p><div class="lst">${L.map(row).join('')||'<div class="empty" style="padding:14px">مفيش حسابات هنا.</div>'}</div>
  <div class="card"><h2>ربط خادم بفصل</h2><select id="ls">${opts(sv,p=>(p.full_name||'بدون اسم')+(p.role==='secretary'?' (أمين خدمة)':''))}</select><select id="lc">${opts(S.classes,cLabel)}</select><button class="p" data-a="addCS">ربط</button>
  ${S.cs.map(x=>`<div class="row"><div>${esc(pname(x.servant_id))}<small>${esc(cname(x.class_id))}</small></div><button class="s d" data-a="delCS" data-id="${x.class_id}|${x.servant_id}">فك</button></div>`).join('')}</div>
  <div class="card"><h2>ربط ولي أمر بمخدوم</h2><select id="lp">${opts(pr,p=>p.full_name||'بدون اسم')}</select><select id="le">${opts(S.servees,s=>s.full_name)}</select><button class="p" data-a="addPL">ربط</button>
  ${S.pl.map(x=>`<div class="row"><div>${esc(pname(x.parent_id))}<small>${esc(sname(x.servee_id))}</small></div><button class="s d" data-a="delPL" data-id="${x.parent_id}|${x.servee_id}">فك</button></div>`).join('')}</div>`;
}
/* قفل ضد الضغط المزدوج على «إضافة مخدوم» (كان بيعمل ملفين متطابقين) */
async function run(a,id){
  if(a!=='addServee')return run0(a,id);
  if(run.lk)return;run.lk=true;
  try{await run0(a,id)}finally{run.lk=false}
}
const BS_CLOSE=new Set(['addClass','delClass','delUser','resetPw','addServee','delServee','archServee','restServee','mkServeeAcc']);
async function run0(a,id){
  let r;
  if(a==='addClass'){if(!v('cn'))return toast('اكتب اسم الفصل');if(isAdmin()&&!v('csec'))return toast('اختار قسم الفصل');r=await sb.from('classes').insert({name:v('cn'),stage:v('cs')||null,section:isSec()?S.p.section:v('csec')})}
  else if(a==='delClass'){if(S.servees.some(x=>x.class_id===id))return toast('انقل أو أرشف المخدومين اللي في الفصل ده الأول');if(!confirm('حذف الفصل؟'))return;r=await sb.from('classes').delete().eq('id',id)}
  else if(a==='addServee'){
    const mine=!canManage(),sel=document.getElementById('ssv');
    const chk=checkNewServee({name:v('sn'),class_id:mine?acid():v('sc'),servant_id:mine?S.p.id:(sel?v('ssv'):''),phone:v('sp'),father_phone:v('sfp'),mother_phone:v('smp'),birth_date:v('sb'),address:v('sa'),school:v('ssch'),confession_father:v('scf'),notes:v('sno')});
    if(chk.errors.length)return toast(errToast(chk.errors));
    const c=chk.clean;
    {const dup=S.servees.find(x=>(c.phone&&normPhone(x.phone||'')===c.phone)||nz(x.full_name)===nz(c.full_name));if(dup)return toast('مكرر: فيه مخدوم بنفس الاسم أو التليفون ('+dup.full_name+(dup.class_id?' · '+cname(dup.class_id):'')+(dup.active?'':' · مؤرشف')+'). مينفعش يتضاف تاني.')}
    if(mine){
      r=await sb.rpc('kh_servant_add_servee',{p_name:c.full_name,p_phone:c.phone,p_birth:c.birth_date,p_class:c.class_id,p_address:c.address,p_school:c.school,p_confession:c.confession_father,p_father_phone:c.father_phone,p_mother_phone:c.mother_phone,p_notes:c.notes});
      if(r.error&&/FORBIDDEN/.test(r.error.message))return toast('مش مسموح لك تضيف في الفصل ده');
      if(r.error&&/NAME_NOT_QUAD|NAME_TOO_SHORT|PARENT_PHONE_REQUIRED|BAD_PHONE|BAD_BIRTH|_REQUIRED/.test(r.error.message))return toast('البيانات مش مكتملة أو غلط: راجع الاسم والتليفونات وباقي الحقول');
      if(!r.error&&r.data)await autoParents([r.data]);
      if(r.error&&/PGRST202|kh_servant_add_servee/.test(JSON.stringify(r.error)))return toast('محتاج تشغّل ملف 42_servee_fields.sql على Supabase');
    }else{r=await sb.from('servees').insert(c).select('id').single();if(!r.error&&r.data)await autoParents([r.data.id])}}
  else if(a==='delServee'){if(!canManage())return;const sv=S.servees.find(x=>x.id===id);if(!sv)return;const t=prompt('الحذف نهائي وبيمسح حضوره ونقاطه. لو عايز تحتفظ بيه استخدم «أرشفة».\nاكتب اسم المخدوم للتأكيد:\n'+sv.full_name);if(t===null)return;if(nz(t)!==nz(sv.full_name))return toast('الاسم مش مطابق، ما اتحذفش');r=await sb.from('servees').delete().eq('id',id)}
  else if(a==='mergeSv'){if(!canManage())return;const[kid,did]=id.split('|'),k=S.servees.find(x=>x.id===kid),d=S.servees.find(x=>x.id===did);if(!k||!d)return;if(!confirm('دمج الملفين في ملف واحد؟\nهيفضل: '+k.full_name+' ('+cname(k.class_id)+')\nوالملف المكرر ('+cname(d.class_id)+') هيتمسح بعد نقل حضوره وبياناته للباقي. مينفعش يتراجع عنه.'))return;r=await sb.rpc('kh_merge_servees',{p_keep:kid,p_dup:did});if(r.error&&/PGRST202|kh_merge_servees/.test(JSON.stringify(r.error))&&!/FORBIDDEN/.test(r.error.message||''))return toast('محتاج تشغّل ملف 43_servee_dedupe.sql على Supabase');if(r.error&&/FORBIDDEN/.test(r.error.message||''))return toast('مش مسموح لك تدمج الملفين دول')}
  else if(a==='archServee'){const why=prompt('سبب الأرشفة (اختياري: انتقل، سافر، انقطع...)');if(why===null)return;r=await sb.from('servees').update({active:false,archived_at:new Date().toISOString(),archive_reason:why.trim()||null}).eq('id',id)}
  else if(a==='restServee'){r=await sb.from('servees').update({active:true,archived_at:null,archive_reason:null}).eq('id',id)}
  else if(a==='togUser'){const u=S.profiles.find(x=>x.id===id);if(!u)return;r=await sb.from('profiles').update(u.pending&&!u.active?{active:true,pending:false}:{active:!u.active}).eq('id',id)}
  else if(a==='delUser'){const u=S.profiles.find(x=>x.id===id);if(!u||id===S.p.id)return;if(!canManage())return;if(!confirm('حذف نهائي للحساب ده؟ هيتمسح دخوله وربطه بالفصول وحضوره. لو عايز تحتفظ بيه استخدم «إيقاف».'))return;const t=prompt('اكتب اسم الحساب للتأكيد:\n'+(u.full_name||''));if(t===null)return;if(nz(t)!==nz(u.full_name||''))return toast('الاسم مش مطابق، اتلغى الحذف');r=await sb.rpc('kh_delete_user',{p_user:id})}
  else if(a==='addCS'){if(!v('ls')||!v('lc'))return toast('اختار الخادم والفصل');r=await sb.from('class_servants').insert({servant_id:v('ls'),class_id:v('lc')})}
  else if(a==='srvAddCS'){const c=document.getElementById('sac_'+id);if(!c||!c.value)return toast('اختار الفصل');r=await sb.from('class_servants').insert({servant_id:id,class_id:c.value})}
  else if(a==='delCS'){const[c,s]=id.split('|');r=await sb.from('class_servants').delete().eq('class_id',c).eq('servant_id',s)}
  else if(a==='addPL'){if(!v('lp')||!v('le'))return toast('اختار ولي الأمر والمخدوم');r=await sb.from('parent_links').insert({parent_id:v('lp'),servee_id:v('le')})}
  else if(a==='delPL'){const[p,s]=id.split('|');r=await sb.from('parent_links').delete().eq('parent_id',p).eq('servee_id',s)}
  else if(a==='addUser'){
    const role=v('ur'),ph=normPhone(v('up'));
    if(!v('un'))return toast('اكتب الاسم');
    if((role==='servant'||role==='secretary')&&!isDuoName(v('un')))return toast(DUO_MSG);
    if(!ph)return toast('رقم التليفون مش صحيح (مثال: 01012345678)');
    if(role==='servant'&&!v('ucl'))return toast('اختار فصل الخادم');
    if(role==='parent'&&!v('use'))return toast('اختار المخدوم');
    if(role==='secretary'&&!v('usec'))return toast('اختار قسم أمين الخدمة');
    const btn=document.querySelector('[data-a=addUser]');btn.disabled=true;
    const x=await fn({name:v('un'),phone:ph,role,class_id:role==='servant'?v('ucl'):null,servee_id:role==='parent'?v('use'):null,section:role==='secretary'?v('usec'):null});
    btn.disabled=false;
    if(x.error)return toast(x.error);
    S.created=x;
  }
  else if(a==='mkServeeAcc'){
    if(!isAdmin())return;const sv=S.servees.find(x=>x.id===id);if(!sv)return;
    const ex=S.profiles.find(p=>p.self_servee_id===id);
    if(ex){if(!confirm('هيتعمل باسورد مؤقت جديد لحساب '+sv.full_name+'. متأكد؟'))return;const x=await fn({action:'reset',user_id:ex.id});if(x.error)return toast(x.error);S.created=x;}
    else{if(!sv.class_id)return toast('اربط المخدوم بفصل الأول (تعديل ← الفصل)، وبعدها اعمل له حساب');const ph=normPhone(prompt('رقم تليفون المخدوم (هو اسم الدخول):',normPhone(sv.phone||'')||'')||'');if(!ph)return toast('رقم التليفون مش صحيح (مثال: 01012345678)');
      const x=await fn({role:'servee',servee_id:id,phone:ph});if(x.error)return toast(x.error);S.created=x;}
    S.tab='servees';
  }
  else if(a==='resetPw'){
    if(!confirm('هيتعمل باسورد مؤقت جديد والباسورد القديم هيبطل. متأكد؟'))return;
    const x=await fn({action:'reset',user_id:id});
    if(x.error)return toast(x.error);
    S.created=x;
  }
  if(r&&!ok(r))return;
  if(BS_CLOSE.has(a))S.bs=null;
  await load();render();if(S.created)window.scrollTo(0,0);if(a==='archServee'&&!S.created)toastUndo('اتأرشف المخدوم.',()=>run0('restServee',id));else toast(S.created?'تم، الباسورد المؤقت فوق':'تم');
}
function fuForm(x){
  const fu=S.fu||[];
  return `<div class="card" style="border-color:var(--gold)"><h2>افتقاد: ${esc(x.full_name)}</h2><small>نوع الافتقاد</small><div class="two"><select id="fk">${FKF.map(k=>`<option value="${k}">${FK[k]}</option>`).join('')}</select><select id="fs">${Object.entries(FS).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div>${canManage()?`<small>مين اللي قام بالافتقاد</small><select id="fw">${fuStaff().map(p=>`<option value="${p.id}"${p.id===S.p.id?' selected':''}>${esc(p.full_name||'بدون اسم')}</option>`).join('')}</select>`:`<small>القائم بالافتقاد: ${esc(S.p.full_name||'أنا')}</small>`}<input id="fd" type="date" value="${today()}" max="${today()}"><textarea id="fn" rows="3" placeholder="ملاحظات الافتقاد (اتكلمنا مع مين، السبب، المطلوب...)"></textarea><button class="p" data-a="saveFu">حفظ الافتقاد</button><button class="s" data-a="cancelEdit" style="margin-top:8px">إلغاء</button>${fu.filter(f=>f.servee_id===x.id).slice(0,4).map(f=>`<div class="row"><div>${FK[f.kind]||esc(f.kind)} · ${fdate(f.followup_date)}${fwho(f)}<small>${esc(f.note||'')}</small></div><span class="bd">${FS[f.status]||esc(f.status)}</span></div>`).join('')}</div>`;
}
/* ===== تنبيه الغياب المتتالي · فصلي · ملف المخدوم · اتصال وواتساب سريع ===== */
const daysSince=d=>Math.max(0,Math.round((new Date(today()+'T00:00:00')-new Date(d+'T00:00:00'))/864e5));
const absLine=st=>`غايب ${st.streak} اجتماعات ورا بعض`+(st.last?` · آخر حضور ${fdate(st.last)} (من ${daysSince(st.last)} يوم)`:' · مفيش حضور في الفترة');
const respName=x=>{const n=canManage()?svServants(x).map(p=>esc(p.full_name||'؟')):(x.servant_id===S.p.id?['أنت']:((S.mates||{})[x.class_id]||[]).map(m=>esc(m.name||'؟')));return n.join(' · ')||'<span style="color:var(--red)">مفيش خادم مربوط</span>'};
const ABS_TH=3,LK='text-decoration:none;display:inline-block';
S.mates={};S.cpar={};S.pf=null;S.pfPar=null;
const waUrl=(ph,msg)=>{const p=normPhone(ph||'');return p?'https://wa.me/20'+p.slice(1)+(msg?'?text='+encodeURIComponent(msg):''):''};
const fst=n=>String(n||'').trim().split(/\s+/)[0];
const MSG={
  abs:x=>'أهلاً يا '+fst(x.full_name)+'، افتقدناك في الاجتماع. ربنا يباركك ويحفظك. خدمة إعدادي',
  bd:x=>'كل سنة وانت طيب يا '+fst(x.full_name)+' 🎂 ربنا يفرّح قلبك. خدمة إعدادي',
  rem:x=>'أهلاً يا '+fst(x.full_name)+'، بنفكّرك باجتماع الخدمة الجاي. هنستناك ❤️ خدمة إعدادي'
};
const MSGP={
  abs:x=>'أهلاً بحضرتك، معاك خدمة إعدادي. افتقدنا '+fst(x.full_name)+' في الاجتماع وحبّينا نطمّن عليه. ربنا يبارككم',
  bd:x=>'كل سنة و'+fst(x.full_name)+' طيب 🎂 ربنا يحفظه ويفرّح قلبكم. خدمة إعدادي',
  rem:x=>'أهلاً بحضرتك، بنفكّركم باجتماع الخدمة الجاي ونتمنى نشوف '+fst(x.full_name)+'. ربنا يبارككم'
};
/* اتصال + واتساب (برسالة جاهزة لو اتحددت) */
function qc(ph,msg,who,name){
  const p=normPhone(ph||''),n=nb(who,name,msg);if(!p)return n;
  return `<a class="s" style="${LK}" href="tel:${p}">اتصال</a><a class="s" target="_blank" rel="noopener" style="${LK}" href="${waUrl(p,msg)}">واتساب</a>`+n;
}
/* أزرار الرسائل الجاهزة: غياب / تهنئة / تذكير */
function tpl(ph,M,x){
  if(!normPhone(ph||''))return'';
  return [['غياب','abs'],['تهنئة بعيد الميلاد','bd'],['تذكير بالاجتماع','rem']].map(([l,k])=>`<a class="s" target="_blank" rel="noopener" style="${LK}" href="${waUrl(ph,M[k](x))}">💬 ${l}</a>`).join('');
}
/* المحتاجين افتقاد: غياب ${ABS_TH} اجتماعات ورا بعض أو أكتر */
function absList(cid){
  const H=histInfo(90);
  return S.servees.filter(x=>x.active&&x.class_id&&(!cid||x.class_id===cid)).map(x=>({x,st:servStat(x,H)})).filter(o=>o.st.streak>=ABS_TH).sort((a,b)=>b.st.streak-a.st.streak||a.x.full_name.localeCompare(b.x.full_name,'ar'));
}
/* أزرار التواصل للغايب: المخدوم نفسه لو عنده رقم، وأولياء الأمور (الأب ثم الأم) برسالة مخصوصة لهم — كتير من المخدومين رقمهم ناقص وبس رقم الأب أو الأم */
function absContact(x){
  const own=normPhone(x.phone||''),fa=normPhone(x.father_phone||''),mo=normPhone(x.mother_phone||'');
  const b=(ph,msg,l)=>`<a class="s" target="_blank" rel="noopener" style="${LK}" href="${waUrl(ph,msg)}">💬 ${l}</a>`,c=ph=>`<a class="s" style="${LK}" href="tel:${ph}">📞</a>`;
  let h='';
  if(own)h+=c(own)+b(own,MSG.abs(x),'المخدوم');
  if(fa)h+=(own?'':c(fa))+b(fa,MSGP.abs(x),'الأب');
  if(mo&&mo!==fa)h+=(own||fa?'':c(mo))+b(mo,MSGP.abs(x),'الأم');
  return h||nb({s:x.id,m:MSGP.abs(x)},'أولياء أمور '+x.full_name,MSGP.abs(x))||'<small style="color:var(--red)">مفيش رقم</small>';
}
function absCard(L,max,showAll){
  if(S.ah===null)return'';
  const fu=S.fu||[],open=id=>fu.find(f=>f.servee_id===id&&f.status==='open');
  const rows=L.slice(0,max).map(({x,st})=>{const o=open(x.id);
    return `<div class="row"><div class="who">${av(x,40)}<div>${esc(x.full_name)}<small>${esc(cname(x.class_id))} · ${absLine(st)}</small><small>الخادم المسؤول: ${respName(x)}</small><small>${o?'<span class="bd" style="background:#fde9b8;margin:0">بند افتقاد مفتوح</span>':'لسه ما اتفتقدش'}</small></div></div><div class="acts">${absContact(x)}<button class="s" data-a="fuOpen" data-id="${x.id}">سجّل افتقاد</button><button class="s on" data-a="pf" data-id="${x.id}">الملف</button></div></div>`}).join('');
  return `<div class="card" style="border-color:${L.length?'var(--red)':'var(--line)'}"><h2>⚠️ محتاجين افتقاد (${L.length})</h2><p class="empty" style="margin:0 0 4px;padding:0">غابوا ${ABS_TH} اجتماعات ورا بعض أو أكتر. بيتفتح لهم بند افتقاد وبيوصل إشعار للخادم أوتوماتيك.</p>${rows||'<div class="empty">مفيش حد غايب '+ABS_TH+' اجتماعات ورا بعض. ✓</div>'}${showAll&&L.length>max?`<button class="s" data-a="tab" data-id="follow" style="width:100%;margin-top:8px">عرض الكل (${L.length})</button>`:''}</div>`;
}
/* زمايل الخادم في الفصل (دالة سيرفر عشان الخادم ما يقرأش جدول المستخدمين) */
async function loadMates(cid){
  cid=cid||acid();if(!cid)return;
  const [r,q]=await Promise.all([sb.rpc('kh_class_servants',{p_class:cid}),sb.rpc('kh_class_parents',{p_class:cid})]);
  S.mates[cid]=r.error?[]:(r.data||[]);S.cpar[cid]=q.error?null:(q.data||[]);
}
/* ---------- شاشة «فصلي» ---------- */
BS.mySv=id=>{const x=S.servees.find(y=>y.id===id);if(!x)return null;const st=servStat(x,histInfo(90)),mates=(S.mates[x.class_id]||[]).filter(m=>m.id!==S.p.id);
  return{t:x.full_name,h:`<div class="card">${respLine(x,mates)}<div class="acts" style="justify-content:flex-start;margin-top:8px">${respBtn(x)}</div></div><h4>تواصل</h4><div class="acts" style="justify-content:flex-start">${qc(x.phone,st.streak>=1?MSG.abs(x):'',{s:x.id,m:st.streak>=1?MSGP.abs(x):''},'أولياء أمور '+x.full_name)}</div><div class="sact" style="margin-top:12px"><button data-a="pf" data-id="${x.id}">📄 الملف</button></div>`}};
function myPage(which){
  if(!S.classes.length)return '<div class="card"><div class="empty">مفيش فصل مربوط بيك لسه. اطلب من أبونا يربطك بفصل.</div></div>';
  const cid=acid(),c=S.classes.find(x=>x.id===cid)||{},H=histInfo(90),
    L=S.servees.filter(x=>x.class_id===cid&&x.active).sort((a,b)=>a.full_name.localeCompare(b.full_name,'ar')),
    R=L.map(x=>({x,st:servStat(x,H)})),A=Object.fromEntries(S.att.map(a=>[a.servee_id,a.status])),
    P=L.filter(x=>A[x.id]==='present').length,B=L.filter(x=>A[x.id]==='absent').length,
    ps=R.filter(o=>o.st.pct!==null).map(o=>o.st.pct),avg=ps.length?Math.round(ps.reduce((a,b)=>a+b,0)/ps.length):null,
    bd=L.filter(x=>x.birth_date).map(x=>({x,...nextBday(x.birth_date)})).filter(o=>o.days<=14).sort((a,b)=>a.days-b.days),
    mates=(S.mates[cid]||[]).filter(m=>m.id!==S.p.id),
    lbl=o=>o.days===0?'النهارده':o.days===1?'بكرة':'بعد '+o.days+' يوم';
  const par=S.cpar[cid],byP=new Map();
  (par||[]).forEach(r=>{let g=byP.get(r.parent_id);if(!g){g={id:r.parent_id,name:r.name,phone:r.contact_phone||r.phone,kids:[]};byP.set(r.parent_id,g)}const k=L.find(x=>x.id===r.servee_id);if(k)g.kids.push(k.full_name)});
  const linked=new Set((par||[]).map(r=>r.servee_id)),noPar=L.filter(x=>!linked.has(x.id));
  const parCard=`<div class="card"><h2>أولياء الأمور${par?' ('+byP.size+')':''}</h2>${par===null?'<div class="empty">تعذّر تحميل أولياء الأمور.</div>':[...byP.values()].map(g=>`<div class="row"><div>${esc(g.name||'بدون اسم')}<small>ولي أمر: ${g.kids.map(esc).join('، ')}</small><small dir="ltr" style="text-align:right">${esc(g.phone||'')}</small></div><div class="acts">${qc(g.phone,'',{u:g.id},g.name)}</div></div>`).join('')||'<div class="empty">لسه مفيش ولي أمر مربوط بحساب. اطلب من أمين الخدمة يبعتله دعوة.</div>'}${par&&noPar.length?`<p class="empty" style="margin:8px 0 0;padding:0">من غير ولي أمر مربوط (${noPar.length}): ${noPar.map(x=>esc(x.full_name)).join('، ')}</p>`:''}</div>`;
  const sum=`<div class="card"><h2>فصلي</h2>${S.classes.length>1?`${uiChips(S.classes.map(c=>[c.id,cLabel(c)]),cid,'attChip')}`:`<b>${esc(cLabel(c))}</b>`}
  <div class="cnt"><span>مخدومين ${L.length}</span>${avg!==null?`<span>متوسط الحضور ${avg}%</span>`:''}<span>${fdate(S.date)}: حاضر ${P} · غايب ${B}</span></div>
  <button class="p" data-a="tab" data-id="att">تسجيل الحضور</button></div>`,sev=`
  <div class="gh">مخدومين الفصل <small>${L.length}</small></div><div class="lst">${R.map(({x,st})=>`<div class="r2">${av(x)}<div class="m tap" data-a="pf" data-id="${x.id}" role="button" tabindex="0"><span class="t">${esc(x.full_name)}${x.servant_id===S.p.id?'<span class="bd" style="background:#dcefe3">مسئوليتي</span>':''}</span><span class="u"${st.streak>=ABS_TH?' style="color:var(--red)"':''}>${st.pct===null?'لسه مفيش حضور':'حضور '+st.pct+'%'}${st.streak>=1?' · غايب '+st.streak+' ورا بعض':''}</span></div><button class="ib" data-a="bs" data-id="mySv|${x.id}" aria-label="تواصل وأوامر ${esc(x.full_name)}" title="تواصل">⋯</button></div>`).join('')||'<div class="empty" style="padding:14px">مفيش مخدومين في الفصل ده.</div>'}</div>`,rest=`
  ${absCard(absList(cid),10,false)}
  ${bd.length?`<div class="card"><h2>أعياد ميلاد قريبة (${bd.length})</h2>${bd.map(o=>`<div class="row"><div class="who">${av(o.x,36)}<div>${esc(o.x.full_name)}<small>${lbl(o)}</small></div></div><div class="acts">${qc(o.x.phone,MSG.bd(o.x))}</div></div>`).join('')}</div>`:''}
  <div class="card"><h2>زمايلي في الفصل (${mates.length})</h2>${mates.map(m=>`<div class="row"><div>${esc(m.name||'بدون اسم')}<small dir="ltr" style="text-align:right">${esc(m.contact_phone||m.phone||'')}</small></div><div class="acts">${qc(m.contact_phone||m.phone,'',{u:m.id},m.name)}</div></div>`).join('')||'<div class="empty">إنت الخادم الوحيد المربوط بالفصل ده.</div>'}</div>`;
  const hd=`<div class="card">${S.classes.length>1?`${uiChips(S.classes.map(c=>[c.id,cLabel(c)]),cid,'attChip')}`:`<b>${esc(cLabel(c))}</b>`}</div>`;
  return which==='pr'?hd+parCard:which==='sv'?hd+addSvCard()+sev:sum+rest;
}
/* الخادم يربط نفسه بمخدوم في فصله (الخادم المسئول) */
function respLine(x,mates){
  if(x.servant_id===S.p.id)return '<small style="color:#2f8a55">أنت الخادم المسئول</small>';
  if(x.servant_id)return `<small>المسئول: ${esc(((mates||[]).find(m=>m.id===x.servant_id)||{}).name||'خادم تاني')}</small>`;
  return '<small>مفيش خادم مسئول</small>';
}
function respBtn(x){
  if(canManage())return '';
  if(x.servant_id===S.p.id)return `<button class="s" data-a="unclaim" data-id="${x.id}">شيل نفسي</button>`;
  if(!x.servant_id)return `<button class="s on" data-a="claim" data-id="${x.id}">أنا المسئول</button>`;
  return '';
}
function addSvCard(){
  if(canManage()||!acid())return '';
  return `<div class="card"><h2>إضافة مخدوم لفصلي</h2><p class="empty" style="margin:0 0 8px">اللي عليه * بس إجباري: الاسم (ثنائي) والفصل. الباقي اختياري وتقدر تكمّله بعدين من «تعديل». هتتسجّل أنت الخادم المسئول عنه.</p><input id="sn" placeholder="الاسم (ثنائي) *"><div class="two"><input id="sfp" type="tel" placeholder="رقم هاتف الأب (اختياري)" dir="ltr"><input id="smp" type="tel" placeholder="رقم هاتف الأم (اختياري)" dir="ltr"></div><input id="sp" type="tel" placeholder="رقم هاتف المخدوم (اختياري)" dir="ltr"><label class="empty" style="display:block;margin:6px 0 2px">تاريخ الميلاد (اختياري)</label><input id="sb" type="date" aria-label="تاريخ الميلاد"><input id="sa" placeholder="العنوان (اختياري)"><input id="ssch" placeholder="اسم المدرسة (اختياري)"><input id="scf" placeholder="أب الاعتراف (اختياري)"><textarea id="sno" rows="2" placeholder="ملاحظات (اختياري)"></textarea><button class="p" data-a="addServee">إضافة المخدوم</button></div>`;
}
function vMyClass(){return myPage('cl')}
function vMyServees(){return myPage('sv')}
function vMyParents(){return myPage('pr')}
/* ---------- ملف المخدوم ---------- */
async function openProfile(id){
  S.pf=id;S.pfPar=null;S.fuf=null;S.pft='info';render();window.scrollTo(0,0);
  const [r]=await Promise.all([sb.rpc('kh_servee_parents',{p_servee:id}),S.pr===null?loadComp():null,ensureHist(90),ensureMass()]);
  if(S.pf!==id)return;
  S.pfPar=r.error?[]:(r.data||[]);render();
}
const MISS=[['father_phone','mother_phone','تليفون الأب أو الأم'],['birth_date','','تاريخ الميلاد'],['address','','العنوان'],['school','','المدرسة'],['confession_father','','أب الاعتراف']];
const missingOf=x=>MISS.filter(([a,b])=>!x[a]&&!(b&&x[b])).map(m=>m[2]);
function profInfo(x){
  const ln=(t,val,ph)=>val?`<div class="row"><div>${t}<small${ph?' dir="ltr" style="text-align:right"':''}>${esc(val)}</small></div>${ph?`<div class="acts">${qc(val,'')}</div>`:''}</div>`:'';
  const miss=canManage()?missingOf(x):[];
  const mk=canManage()&&(x.father_phone||x.mother_phone)?`<button class="s" data-a="mkParents" data-id="${x.id}" style="margin-top:8px">إنشاء/ربط حساب ولي الأمر</button>`:'';
  return mk+ln('هاتف الأب',x.father_phone,1)+ln('هاتف الأم',x.mother_phone,1)+ln('العنوان',x.address)+ln('المدرسة',x.school)+ln('أب الاعتراف',x.confession_father)
    +(miss.length?`<p class="empty" style="color:var(--red)">بيانات ناقصة: ${miss.join('، ')}</p>`:'');
}
function vProfile(){
  const x=S.servees.find(y=>y.id===S.pf);
  if(!x)return '<main><div class="card"><div class="empty">المخدوم مش موجود.</div><button class="s" data-a="pfBack">رجوع</button></div></main>';
  const H=histInfo(90),st=servStat(x,H),m=H.byS[x.id]||{},ds=[...(H.datesByC[x.class_id]||[])].sort().reverse().slice(0,12),
    fu=(S.fu||[]).filter(f=>f.servee_id===x.id),par=S.pfPar,
    pr=S.pr===null?null:(S.pr||[]).filter(p=>p.servee_id===x.id),tot=pr?pr.reduce((a,p)=>a+p.points,0):0,
    nb=x.birth_date?nextBday(x.birth_date):null,
    age=x.birth_date?Math.floor((Date.now()-new Date(x.birth_date+'T00:00:00'))/31557600000):null,
    sd=d=>new Date(d+'T00:00:00').toLocaleDateString('ar-EG',{day:'numeric',month:'numeric'}),
    cmpName=id=>(S.cmp||[]).find(c=>c.id===id);
  const st90=st.sessions?st.pct+'%':'—',pt=['info','att','fu','pts'].includes(S.pft)?S.pft:'info';
  return `<main>${uiHead(esc(x.full_name),{n:st90,nl:'حضور 90 يوم',act:'<!--pf-act--><button class="ah-b" data-a="pfBack" aria-label="رجوع">→ رجوع</button>'})}${parCredCard()}${S.fuf===x.id?fuForm(x):''}${uiTabs([['info','📄 البيانات'],['att','✅ الحضور'],['fu','📞 الافتقاد ('+fu.length+')'],['pts','🏆 النقاط']],pt,'pfTab','g2')}${pt==='info'?`
  <div class="card"><div class="who">${av(x,72)}<div><b style="font-size:19px">${esc(x.full_name)}</b>${badge(x.section)}${x.active?'':'<span class="bd" style="background:#f3d6d2">مؤرشف</span>'}<small>${esc(cname(x.class_id))}</small></div></div>
  ${x.phone?`<div class="acts" style="justify-content:flex-start;margin-top:10px"><span dir="ltr" style="align-self:center">${esc(x.phone)}</span>${qc(x.phone,'')}</div>
  <div class="acts" style="justify-content:flex-start;margin-top:8px">${tpl(x.phone,MSG,x)}</div>`:'<p class="empty">مفيش رقم تليفون للمخدوم.</p>'}
  ${profInfo(x)}
  ${canManage()?`<button class="s" data-a="editServee" data-id="${x.id}" style="margin-top:10px">تعديل البيانات</button>`:''}</div>
  ${canManage()?(()=>{const sv=svServants(x),gd=S.pl.filter(l=>l.servee_id===x.id).map(l=>S.profiles.find(p=>p.id===l.parent_id)).filter(Boolean),ln=p=>{const ph=p.contact_phone||p.phone;return `<div class="row"><div>${esc(p.full_name||'بدون اسم')}${ph?`<small dir="ltr" style="text-align:right">${esc(ph)}</small>`:''}</div><div class="cnt" style="margin:0">${contactLinks(ph)}</div></div>`};return `<div class="card"><h2>${svAssigned(x)?'الخادم المسئول':'خدام الفصل ('+sv.length+')'}</h2>${sv.map(ln).join('')||'<div class="empty">'+(x.class_id?'مفيش خادم مربوط بفصله.':'المخدوم ملوش فصل.')+'</div>'}${x.class_id?assignSel(x):''}<h2 style="margin-top:14px">حساب ولي الأمر في التطبيق</h2>${gd.map(ln).join('')||'<div class="empty">مفيش حساب ولي أمر مربوط.</div>'}</div>`})():''}

  <div class="card"><h2>البيانات</h2><div class="cnt" style="flex-direction:column;gap:2px">
    <span>الميلاد: ${x.birth_date?esc(x.birth_date)+(age!==null&&age>=0?' · '+age+' سنة':'')+(nb&&nb.days<=30?' · عيد ميلاده '+(nb.days===0?'النهارده':nb.days===1?'بكرة':'بعد '+nb.days+' يوم'):''):'—'}</span>
    <span>العنوان: ${esc(x.address||'—')}</span><span>ملاحظات: ${esc(x.notes||'—')}</span></div></div>
  <div class="card"><h2>ولي الأمر · تواصل ورسايل</h2>${par===null?'<div class="empty">جاري التحميل...</div>':par.map(q=>{const ph=q.contact_phone||q.phone;return `<div class="row" style="align-items:flex-start"><div>${esc(q.name||'بدون اسم')}<small dir="ltr" style="text-align:right">${esc(ph||'')}</small></div><div class="acts">${qc(ph,MSGP.abs(x))}</div></div>${normPhone(ph||'')?`<div class="acts" style="justify-content:flex-start;margin-bottom:6px">${tpl(ph,MSGP,x)}</div>`:''}`}).join('')||'<div class="empty">مفيش ولي أمر مربوط بحساب في التطبيق. اعمل له دعوة من تبويب المخدومين.</div>'}${par&&par.length?`<div class="acts" style="justify-content:flex-start;margin-top:8px">${[['غياب','abs'],['تهنئة بعيد الميلاد','bd'],['تذكير بالاجتماع','rem']].map(([l,k])=>nb({s:x.id,m:MSGP[k](x)},'أولياء أمور '+x.full_name,'','🔔 '+l)).join('')}</div>`:''}</div>
  `:pt==='att'?`<div class="card"><h2>الحضور (آخر 90 يوم)</h2><div class="cnt">${st.sessions?`<span>حاضر ${st.present}</span><span>غايب ${st.absent}</span><span>نسبة الحضور ${st.pct}%</span>`:'<span>لسه مفيش حضور متسجّل</span>'}</div>
    ${st.sessions?`<div class="cnt"><span${st.streak>=ABS_TH?' style="color:var(--red);font-weight:700"':''}>غياب متتالي: ${st.streak}</span>${st.last?`<span>آخر حضور ${fdate(st.last)}</span>`:''}</div>
    <div class="pfl">${ds.map(d=>`<span class="chip ${m[d]==='present'?'ok':'no'}">${m[d]==='present'?'✓':'✗'} ${sd(d)}</span>`).join('')}</div>`:''}</div>
  ${massProfileCard(x)}
  `:pt==='fu'?`<div class="card"><h2>الافتقاد (${fu.length})</h2><button class="s on" data-a="fuOpen" data-id="${x.id}" style="margin-bottom:8px">تسجيل افتقاد</button>${fu.slice(0,8).map(f=>`<div class="row"><div>${FK[f.kind]||esc(f.kind)} · ${fdate(f.followup_date)}${fwho(f)}<small>${esc(f.note||'')}</small></div><div class="acts"><span class="bd">${FS[f.status]||esc(f.status)}</span>${f.status==='open'?`<button class="s" data-a="fuDone" data-id="${f.id}">تم</button>`:''}</div></div>`).join('')||'<div class="empty">لسه ما اتفتقدش.</div>'}</div>`:`<div class="card"><h2>النقاط</h2>${pr===null?'<div class="empty">جاري التحميل...</div>':`<div class="cnt"><span>إجمالي النقاط ${tot}</span></div>${pr.slice(0,6).map(p=>{const c=cmpName(p.competition_id);return `<div class="row"><div>${esc(p.reason||'نقاط')}<small>${c?esc(c.title)+' · ':''}${new Date(p.created_at).toLocaleDateString('ar-EG')}</small></div><b style="color:${p.points>0?'#1b7a43':'var(--red)'}">${p.points>0?'+':''}${p.points}</b></div>`}).join('')||'<div class="empty">لسه مفيش نقاط.</div>'}`}</div>
  `}</main>`;
}

/* زراير بتكتب في القاعدة: بتتقفل لحد ما الطلب يخلص (الضغط المزدوج كان بيعمل نسختين أو بيلغي التسجيل) */
const ONCE=new Set(['attScope','excGo','promoteGo','roleGo','givePts','saveFu','fuQuick','compAdd','annSend','msgSend','spAdd','dutyAdd','saveServee','saveClass','prepSave','prepEval','replySend','srvSave','mkInv','tplSave','addClass','addCS','addPL','srvAddCS','dutyRe','dutyNudge','mark','mmark','smark','smmark','samark','restAbs','satRest','dutySt','togUser','fuDone','spDone','spReopen']);
/* لو فيه كلام مكتوب ومش متحفظ، التنقّل بيسأل الأول */
const LEAVE=new Set(['tab','more','bsX','attChip','prepOpen','pfBack','chip','compSel','mbox','repTab','repCls','repDays','fuCls','fuTh','pplRole','pf','sec','cancelEdit','srvCancel']);
const leaveOK=()=>!S._dirty||confirm('فيه كلام مكتوب ومش متحفظ. تسيبه وتكمّل؟');
app.addEventListener('input',e=>{const t=e.target;if(!t||!t.matches)return;if(t.matches('textarea:not([data-a=rpdraft]),input[type=text],input:not([type]),input[type=tel]')&&!t.dataset.sf&&!t.dataset.a&&t.id!=='x_q')S._dirty=true});
app.addEventListener('click',async e=>{
  const b=e.target.closest('[data-a]');if(!b||b.tagName==='SELECT'||b.tagName==='INPUT')return;
  if(LEAVE.has(b.dataset.a)&&S._dirty){if(!leaveOK()){e.preventDefault();e.stopImmediatePropagation();return}S._dirty=false}
  if(!ONCE.has(b.dataset.a))return onClick(e,b);
  if(b.dataset.busy){e.preventDefault();return}
  b.dataset.busy='1';b.setAttribute('aria-busy','true');
  try{await onClick(e,b)}finally{delete b.dataset.busy;b.removeAttribute('aria-busy')}
});
async function onClick(e,b){
  const a=b.dataset.a,id=b.dataset.id;e.preventDefault();
  if(a==='login'){
    const em=toEmail(v('em'));
    const {error}=em?await sb.auth.signInWithPassword({email:em,password:document.getElementById('pw').value}):{error:1};
    if(error)return document.getElementById('err').textContent='الرقم أو الباسورد غلط، جرّب تاني.';
    return boot();
  }
  if(a==='setpw'){
    const n1=document.getElementById('n1').value,n2=document.getElementById('n2').value,er=document.getElementById('err');
    if(n1.length<8)return er.textContent='الباسورد لازم يكون 8 حروف على الأقل.';
    if(n1!==n2)return er.textContent='الباسورد مش متطابق.';
    const {error}=await sb.auth.updateUser({password:n1,data:{must_change:false}});
    if(error)return er.textContent='حصل خطأ: '+error.message;
    return boot();
  }
  if(a==='mk'){S.mk=id==='mass'?'mass':'meeting';return render()}
  if(a==='dutyDay'){S.dd=id;return render()}
  if(a==='promoteGo'){
    const f=S.classes.find(x=>x.id===id);if(!f)return;const to=S.classes.find(x=>x.id===v('prto')&&x.section===f.section&&x.id!==id);
    if(!to)return toast('اختار الفصل اللي هيترقّوا له');if(!confirm('نقل كل مخدومين «'+f.name+'» إلى «'+to.name+'»؟'))return;
    const r=await sb.rpc('kh_promote_class',{p_from:id,p_to:to.id});if(!ok(r))return;S.edc=null;S.bs=null;await load();render();return toast('تم نقل '+r.data+' مخدوم');
  }
  if(a==='roleGo'){
    const u=S.profiles.find(x=>x.id===id);if(!u||!isAdmin())return;const role=v('rl_r'),sec=v('rl_s');
    if(role===u.role&&(role!=='secretary'||sec===(u.section||'')))return toast('مفيش تغيير');
    if(id===S.p.id&&role!=='admin'&&!confirm('هتشيل الأدمن من حسابك. متأكد؟'))return;
    const upd={role};if(role==='secretary'){if(!sec)return toast('اختار قسم أمين الخدمة (بنين أو بنات)');upd.section=sec}
    const cid=role==='servant'&&!S.cs.some(x=>x.servant_id===id)?(v('rl_c')||null):null;
    if(!ok(await sb.from('profiles').update(upd).eq('id',id)))return;
    if(cid&&!ok(await sb.from('class_servants').insert({servant_id:id,class_id:cid})))return;
    await load();render();return toast('تم تغيير الدور');
  }
  if(a==='toToday'){if(S.tab==='secatt'){S.sad=today();return render()}S.date=today();await loadAtt();return render()}
  if(a==='pfTab'){S.pft=id;return render()}
  if(a==='attScope'){
    if(!isAdmin()||!['class','section','all'].includes(id)||S.attScope===id)return;
    const L={class:'فصلها بس',section:'كل فصول قسمها',all:'أي فصل في الخدمة'};
    if(!confirm('تغيير صلاحية تسجيل الحضور لكل الخدام إلى: «'+L[id]+'»؟'))return;
    const r=await sb.from('app_settings').upsert({key:'att_scope',value:id},{onConflict:'key'});if(!ok(r))return;
    S.attScope=id;render();return toast('اتغيّرت. الخدام هياخدوها أول ما يفتحوا البرنامج');
  }
  if(a==='attChip'){S.ac=id;if(['mycls','mypr'].includes(S.tab))await loadMates();return render()}
  if(a==='chip'){const i=String(id).indexOf('|'),k=id.slice(0,i),val=id.slice(i+1),K={bdc:1,sps:1,spk:1,rd:2,st:1,sfc:1,regN:2};if(!K[k])return;S[k]=K[k]===2?+val:val;if(k==='st')S.lim=50;return render()}
  if(a==='compSel'){S.pc=id;return render()}
  if(a==='pplRole'){S.pfr=id;return render()}
  if(a==='repTab'){S.rtab=id;return render()}
  if(a==='repCls'){S.rc=id;return render()}
  if(a==='repDays'){S.rd=+id;return render()}
  if(a==='bdp'){S.bdp=id;return render()}
  if(a==='mmark'||a==='mark'){
    const M=a==='mmark',[sid,st]=id.split('|'),cur=((M?S.matt:S.att).find(x=>x.servee_id===sid)||{}).status;
    if(st==='excused'&&cur!=='excused'){S.bs={k:'exc',id:(M?'m':'a')+'|'+sid};return render()}
    return attSet(M,sid,cur===st?'clear':st,null);
  }
  if(a==='excGo'){
    if(!S.bs||S.bs.k!=='exc')return;const[k,sid]=S.bs.id.split('|'),note=id==='_'?v('exc_t'):id;
    if(id==='_'&&!note)return toast('اكتب السبب أو اختار من فوق');
    S.bs=null;return attSet(k==='m',sid,'excused',note||null);
  }
  if(a==='scan')return openScan();
  if(a==='restAbs'){
    if(!confirm('تسجيل كل اللي لسه ما اتحضروش كغايبين؟'))return;
    const mm=isMass(),had=new Set((mm?S.matt:S.att).map(x=>x.servee_id)),undoIds=(attAll()?attServees('all'):attServees(attAcid())).filter(x=>!had.has(x.id)).map(x=>x.id),dt=S.date;let data=0,error=null;
    for(const c of (attAll()?aCl():[{id:attAcid()}])){const r=await sb.rpc(mm?'kh_mass_mark_rest':'kh_mark_rest',{p_class:c.id,p_date:S.date});if(r.error){error=r.error;break}data+=(+r.data||0)}
    if(error)return toast(mm?mErr(error):rpcErr(error));
    await loadAtt();render();
    return toastUndo('اتسجّل غياب '+data+' مخدوم.',async()=>{const now=new Map((mm?S.matt:S.att).map(x=>[x.servee_id,x.status]));const ids=undoIds.filter(i=>now.get(i)==='absent');await Promise.all(ids.map(i=>sb.rpc(mm?'kh_mass_mark':'kh_mark',mm?{p_servee:i,p_date:dt,p_status:'clear',p_note:null}:{p_servee:i,p_date:dt,p_status:'clear'})));await loadAtt();render();toast('اتلغى غياب '+ids.length)});
  }
  if(a==='cards'){S.cards=svFiltered().filter(x=>x.active).map(x=>x.id);return render()}
  if(a==='card'){S.cards=[id];return render()}
  if(a==='back'){S.cards=null;return render()}
  if(a==='print')return window.print();
  if(a==='photo'){S.pu=id;S.pk='';return document.getElementById('pf').click()}
  if(a==='sphoto'){S.pu=id;S.pk='p';return document.getElementById('pf').click()}
  if(a==='dismiss'){S.created=null;return render()}
  if(a==='out'){if(!confirm('تسجيل الخروج من الجهاز ده؟'))return;await KV.clear();await sb.auth.signOut();return login()}
  if(a==='claim'||a==='unclaim'){
    const r=await sb.rpc('kh_servant_claim_servee',{p_servee:id,p_claim:a==='claim'});
    if(r.error){const m=JSON.stringify(r.error);return toast(/TAKEN/.test(m)?'فيه خادم تاني مسئول عن المخدوم ده، اطلب من الأدمن يغيّره':/PGRST202|kh_servant_claim/.test(m)?'محتاج تشغّل ملف 43_servant_claim_servee.sql على Supabase':'مش مسموح لك')}
    const sv=S.servees.find(x=>x.id===id);if(sv)sv.servant_id=a==='claim'?S.p.id:null;S._cms=null;
    render();return toast(a==='claim'?'بقيت الخادم المسئول عنه':'اتشلت من المسئولية');
  }
  if(a==='parDone'){S.pcreds=null;return render()}
  if(a==='parCsv')return parCsv();
  if(a==='mkParents'){await autoParents([id]);await load();return render()}
  if(a==='health')return loadHealth();
  if(a==='clrCache'){await KV.clear();S.ahDays=0;S.mahDays=0;render();return toast('اتمسح الكاش وهيتحمّل من جديد')}
  if(a==='diag'){if(S.bs){S.bs=null;paint()}return diagOpen()}
  if(a==='gfStaff'){const p=S.profiles.find(x=>x.id===id);if(!p)return;S.bs=null;if(p.role==='parent'){S.tab='people';S.pfr='parent'}else{S.tab='srv';S.sq=p.full_name||'';S.sfc=''}return render()}
  if(a==='nt')return ntOpen(b);
  if(a==='bsX'){if(S.bs&&S.bs.k==='cls')S.edc=null;S.bs=null;return paint()}
  if(a==='bs'){const i=String(id||'').indexOf('|');return i<0?bsOpen(id,''):bsOpen(id.slice(0,i),id.slice(i+1))}
  if(a==='more'){S.more=!S.more;S.bs=null;return render()}if(a==='moreX'){S.more=false;return render()}if(a==='tab'){S.more=false;S.bs=null;S.tab=id;if(id==='audit')await loadAudit();if(['mycls','mypr'].includes(id))await loadMates();if(id==='comp')await loadComp();if(id==='duty')await loadDuty();if(id==='ann')await loadAnn();if(id==='msg')await loadMsg();if(id==='pst')await loadPst();if(id==='set'){S.pushSt=await pushState();await loadTpl()}if(id==='notif'){S.pushSt=await pushState();await loadNotifs()}return render()}
  if(a==='joinGo')return joinGo();
  if(a==='joinhome'){history.replaceState(null,'',location.pathname);return boot()}
  if(a==='mkInv')return mkInv();
  if(a==='parInv'){S.bs=null;return mkParInv(id)}
  if(a==='fuServee'){
    const k=b.dataset.k,x=S.servees.find(z=>z.id===id);if(!x)return;
    if(b.dataset.busy)return;b.dataset.busy='1';
    const keep=()=>{const nb=document.querySelector('[data-a="fuServee"][data-id="'+id+'"]');const d=nb&&nb.closest('details');if(d)d.open=true};
    const had=fuTodayRows(id,k);
    if(had.length){ /* مسجّل النهارده -> إلغاء */
      const r=await sb.from('followups').delete().in('id',had.map(z=>z.id)).select('id');
      if(!ok(r)){delete b.dataset.busy;return}
      if(!(r.data||[]).length){delete b.dataset.busy;return toast('معرفتش ألغي الافتقاد (مفيش صلاحية)')}
      await loadFu();render();keep();return toast('اتلغى افتقاد '+FK[k]);
    }
    const r=await sb.from('followups').insert({servee_id:id,servant_id:S.p.id,kind:k,status:'done',note:null,followup_date:today()});
    if(!ok(r)){delete b.dataset.busy;return}
    await sb.from('followups').update({status:'done'}).eq('servee_id',id).eq('status','open').like('note','[تلقائي]%');
    await loadFu();render();keep();return toast('اتسجّل افتقاد '+FK[k]);
  }
  if(a==='sfToggle'){S.sfo=!S.sfo;return render()}
  if(a==='fuSrv'){
    const k=b.dataset.k,p=S.profiles.find(z=>z.id===id);if(!p||b.dataset.busy)return;b.dataset.busy='1';
    const had=sfTodayRows(id,k);
    if(had.length){const r=await sb.from('servant_followups').delete().in('id',had.map(z=>z.id)).select('id');
      if(!ok(r)){delete b.dataset.busy;return}if(!(r.data||[]).length){delete b.dataset.busy;return toast('معرفتش ألغي الافتقاد (مفيش صلاحية)')}
      await loadSFu();render();return toast('اتلغى افتقاد '+FK[k]);}
    const r=await sb.from('servant_followups').insert({servant_id:id,by_id:S.p.id,kind:k,followup_date:today()});
    if(!ok(r)){delete b.dataset.busy;return}
    await loadSFu();render();return toast('اتسجّل افتقاد '+FK[k]+' لـ '+fst(p.full_name));
  }
  if(a==='copyInv'){try{await navigator.clipboard.writeText(S.invLink.url);toast('اتنسخ')}catch(_){toast('انسخ اللينك يدويًا')}return}
  if(a==='dismissInv'){S.invLink=null;return render()}
  if(a==='revInv'){if(!confirm('إلغاء الدعوة دي؟'))return;const r=await sb.from('invites').update({revoked:true}).eq('id',id);if(!ok(r))return;await load();render();return toast('اتلغت')}
  if(a==='editServee'){S.pf=null;S.bs=null;S.ed=id;S.edc=null;S.tab='servees';render();return window.scrollTo(0,0)}
  if(a==='editClass'){S.edc=id;S.ed=null;S.bs={k:'cls',id};return render()}
  if(a==='cancelEdit'){S.ed=null;S.edc=null;S.fuf=null;return render()}
  if(a==='saveServee'){
    const sv=S.servees.find(x=>x.id===S.ed);if(!sv)return;if(!v('en'))return toast('اكتب الاسم');
    const chg=(id,old)=>{const x=v(id);if(!x)return{val:null};if(x===String(old||''))return{val:x};const q=normPhone(x);return q?{val:q}:{bad:true}},P=[['ep','phone','تليفون المخدوم'],['efp','father_phone','تليفون الأب'],['emp','mother_phone','تليفون الأم']].map(([id,k,l])=>({k,l,...chg(id,sv[k])})),pb=P.find(x=>x.bad);
    if(pb)return toast(pb.l+' غلط: '+PH_MSG);
    {const dup=S.servees.find(x=>x.id!==sv.id&&((P[0].val&&normPhone(x.phone||'')===P[0].val)||nz(x.full_name)===nz(v('en'))));if(dup)return toast('مكرر: فيه مخدوم تاني بنفس الاسم أو التليفون ('+dup.full_name+(dup.class_id?' · '+cname(dup.class_id):'')+(dup.active?'':' · مؤرشف')+').')}
    const r=await sb.from('servees').update({full_name:v('en'),phone:P[0].val,father_phone:P[1].val,mother_phone:P[2].val,school:v('esch')||null,confession_father:v('ecf')||null,birth_date:v('eb')||null,class_id:v('ec')||null,address:v('ea')||null,notes:v('eno')||null,...(document.getElementById('esv')?{servant_id:v('esv')||null}:{})}).eq('id',sv.id);
    if(!ok(r))return;
    if((P[1].val&&P[1].val!==sv.father_phone)||(P[2].val&&P[2].val!==sv.mother_phone))await autoParents([sv.id]);
    S.ed=null;await load();render();return toast('تم الحفظ');
  }
  if(a==='saveClass'){
    const c=S.classes.find(x=>x.id===S.edc);if(!c)return;if(!v('ecn'))return toast('اكتب اسم الفصل');
    const upd={name:v('ecn'),stage:v('ecs')||null};
    if(isAdmin()){if(!v('ecsec'))return toast('اختار القسم');upd.section=v('ecsec')}
    const r=await sb.from('classes').update(upd).eq('id',c.id);
    if(!ok(r))return;S.edc=null;await load();render();return toast('تم الحفظ');
  }
  if(a==='renameUser'){
    const u=S.profiles.find(x=>x.id===id);if(!u)return;
    const n=(prompt('الاسم الجديد',u.full_name||'')||'').trim();if(!n||n===u.full_name)return;
    const r=await sb.from('profiles').update({full_name:n}).eq('id',id);
    if(!ok(r))return;await load();render();return toast('تم');
  }
  if(a==='csvCancel'){S.imp=null;return render()}
  if(a==='csvGo'){
    const m=S.imp;if(!m||!m.ok.length)return;
    const b=document.querySelector('[data-a=csvGo]');if(b)b.disabled=true;
    const ids=[];
    for(let i=0;i<m.ok.length;i+=200){const r=await sb.from('servees').insert(m.ok.slice(i,i+200)).select('id');if(!ok(r)){await load();render();return}(r.data||[]).forEach(x=>ids.push(x.id))}
    const n=m.ok.length;S.imp=null;await autoParents(ids);await load();render();return toast('اتضاف '+n+' مخدوم');
  }
  if(a==='fuPick'){const sid=v('fupick');if(!sid)return toast('اختار المخدوم');S.fuf=sid;S.bs=null;render();return window.scrollTo(0,0)}
  if(a==='fuCls'){S.f=id;S.lim=50;return render()}
  if(a==='fuTh'){S.th=+id;return render()}
  if(a==='fuQuick'){
    const sid=v('fupick');if(!sid)return toast('اختار المخدوم');
    const r=await sb.from('followups').insert({servee_id:sid,servant_id:(canManage()&&v('fupw'))||S.p.id,kind:v('fupk'),status:'done',note:(document.getElementById('fupn').value||'').trim()||null,followup_date:today()});
    if(!ok(r))return;await sb.from('followups').update({status:'done'}).eq('servee_id',sid).eq('status','open').like('note','[تلقائي]%');
    await loadFu();render();return toast('اتسجّل');
  }
  if(a==='monthPdf'){return monthReport()}
  if(a==='regCopy'){const t=regText();try{await navigator.clipboard.writeText(t);toast('اتنسخ التقرير')}catch(_){toast('مقدرتش أنسخ، استخدم واتساب أو التصدير')}return}
  if(a==='regCsv'){const D=regData(),rows=[['الفصل','م','الاسم','اجتماعات ورا بعض','آخر حضور','مواظبين الفصل','إجمالي الفصل']];D.cls.forEach(o=>o.L.forEach((r,i)=>rows.push([cLabel(o.c),i+1,r.x.full_name,r.n,r.last||'',o.L.length,o.total])));if(rows.length===1)return toast('مفيش حد مواظب بالمعيار ده');dl('مواظبة-'+D.N+'-'+today()+'.csv',rows);return}
  if(a==='fuOpen'){S.fuf=id;S.bs=null;render();return window.scrollTo(0,0)}
  if(a==='saveFu'){
    const r=await sb.from('followups').insert({servee_id:S.fuf,servant_id:(canManage()&&v('fw'))||S.p.id,kind:v('fk'),status:v('fs'),note:document.getElementById('fn').value.trim()||null,followup_date:v('fd')||today()});
    if(!ok(r))return;if(v('fs')==='done')await sb.from('followups').update({status:'done'}).eq('servee_id',S.fuf).eq('status','open').like('note','[تلقائي]%');S.fuf=null;await loadFu();render();return toast('اتسجّل');
  }
  if(a==='fuRep'){S.furBusy=true;render();const r=await sb.rpc('kh_followup_report_text',{p_section:isAdmin()?(S.sec||''):''});S.furBusy=false;if(r.error){render();return toast('تعذّر عمل التقرير (شغّل ملف 30 في Supabase؟)')}S.fur=r.data||'';return render()}
  if(a==='fuRepX'){S.fur=null;return render()}
  if(a==='fuRepCopy'){try{await navigator.clipboard.writeText(S.fur||'');toast('اتنسخ')}catch(_){toast('مقدرتش أنسخ، حدّد النص وانسخه يدوي')}return}
  if(a==='fuDone'){const r=await sb.from('followups').update({status:'done'}).eq('id',id);if(!ok(r))return;await loadFu();return render()}
  if(a==='exp'){
    const H=histInfo(S.rd||56),d=today();
    if(id==='dups'){
      const rows=[['رقم المجموعة','النوع','الاسم','الفصل','التليفون','الحالة','الدور المقترح']];
      dupGroups(S.servees,dupIgn()).forEach((g,i)=>{const k=dupKeepOf(g);g.list.forEach(x=>rows.push([i+1,g.sure?'نفس الاسم (فرق إملاء)':'أسماء متشابهة',x.full_name,cname(x.class_id),x.phone||x.father_phone||x.mother_phone||'',x.active?'شغّال':'مؤرشف',x.id===k.id?'الباقي':'يتدمج فيه']))});
      if(rows.length===1)return toast('مفيش أسماء مكررة');dl('duplicates-'+d+'.csv',rows);return;
    }
    if(id==='weekly'){dl('weekly-report-'+d+'.csv',weeklyRows(S.rd||56));return}
    if(id==='weeklyNames'){dl('weekly-names-'+d+'.csv',weeklyNameRows(S.rd||56));return}
    if(id==='servees'){
      const rows=[['الاسم','الفصل','التليفون','اجتماعات','حاضر','غايب','نسبة الحضور %','غياب متتالي','آخر حضور']];
      S.servees.filter(x=>x.active&&x.class_id&&(!S.rc||x.class_id===S.rc)).forEach(x=>{const t=servStat(x,H);rows.push([x.full_name,cname(x.class_id),x.phone||'',t.sessions,t.present,t.absent,t.pct===null?'':t.pct,t.streak,t.last||''])});
      dl('attendance-servees-'+d+'.csv',rows);
    }else{
      const d0=new Date(Date.now()-(S.rd||56)*864e5).toISOString().slice(0,10),rows=[['الخادم','حاضر','غايب','معتذر','نسبة الحضور %']];
      servList().forEach(p=>{const r=S.sa.filter(x=>x.servant_id===p.id&&x.att_date>=d0),pr=r.filter(x=>x.status==='present').length;rows.push([p.full_name||'',pr,r.filter(x=>x.status==='absent').length,r.filter(x=>x.status==='excused').length,r.length?Math.round(pr*100/r.length):''])});
      dl('attendance-servants-'+d+'.csv',rows);
    }
    return;
  }
  if(a==='outAll'){if(!confirm('تسجيل الخروج من كل الأجهزة (بما فيها دي)؟'))return;await KV.clear();await sb.auth.signOut({scope:'global'});return location.reload()}
  if(a==='pushOn'){await pushEnable();S.pushSt=await pushState();return paint()}
  if(a==='pushOff'){await pushDisable();S.pushSt=await pushState();return paint()}
  if(a==='bell'){S.bs=null;S.pushSt=await pushState();await loadNotifs();if(S.p.role==='parent')S.pbell=!S.pbell;else S.tab='notif';return paint()}
  if(a==='mbox'){S.mbox=id;S.rpn=null;return render()}
  if(a==='replyOpen'){S.rpn=S.rpn===id?null:id;S.rpd='';return paint()}
  if(a==='replySend'){
    const body=document.getElementById('rp_b').value.trim();if(!body)return toast('اكتب الرد');
    const {error}=await sb.rpc('kh_reply',{p_notification:id,p_body:body});
    if(error)return toast(MSGERR[error.message]||('حصل خطأ: '+error.message));
    await sb.from('notifications').update({is_read:true}).eq('id',id);
    S.rpn=null;S.rpd='';await loadMsg();toast('اتبعت الرد');return paint();
  }
  if(a==='readAll'){const r=await sb.from('notifications').update({is_read:true}).eq('user_id',S.p.id).eq('is_read',false);if(!ok(r))return;await loadNotifs();return paint()}
  if(a==='readN'){const r=await sb.from('notifications').update({is_read:true}).eq('id',id);if(!ok(r))return;await loadNotifs();return paint()}
  if(a==='annSend'){
    const sc=v('asc'),title=v('at'),body=document.getElementById('ab').value.trim(),cl=sc==='class'?v('acl'):null,sec=(sc==='section'&&isAdmin())?v('asec'):null;
    if(!title)return toast('اكتب عنوان الإعلان');
    if(sc==='class'&&!cl)return toast('اختار الفصل');
    if(sc==='section'&&isAdmin()&&!sec)return toast('اختار القسم');
    if(!confirm('إرسال الإعلان دلوقتي؟'))return;
    const {data,error}=await sb.rpc('kh_announce',{p_title:title,p_body:body||null,p_scope:sc,p_class:cl,p_section:sec});
    if(error)return toast(error.message==='FORBIDDEN'?'مش مسموح لك بالإرسال ده':rpcErr(error));
    toast('اتبعت لـ '+data+' شخص');await loadAnn();return render();
  }
  if(a==='msgSend'){
    const au=v('sm_au'),title=v('sm_t'),body=document.getElementById('sm_b').value.trim();
    if(!body)return toast('اكتب نص الرسالة');
    let fn,args;
    if(au==='secs'){
      const tg=v('sm_st'),us=tg==='selected'?[...document.querySelectorAll('.smsec:checked')].map(x=>x.value):null;
      if(tg==='selected'&&!us.length)return toast('اختار أمين واحد على الأقل');
      fn='kh_msg_secretaries';args={p_title:title||null,p_body:body,p_target:tg,p_users:tg==='selected'?us:null,p_section:S.sec||null};
    }else if(au==='servants'){
      const tg=v('sm_tg'),cl=tg==='class'?v('sm_cl'):null,us=tg==='selected'?[...document.querySelectorAll('.smchk:checked')].map(x=>x.value):null;
      if(tg==='class'&&!cl)return toast('اختار الفصل');
      if(tg==='selected'&&!us.length)return toast('اختار خادم واحد على الأقل');
      fn='kh_msg_servants';args={p_title:title||null,p_body:body,p_target:tg,p_class:cl,p_users:us,p_section:(isAdmin()&&S.sec)||null};
    }else{
      const tg=v('sm_pt'),cl=tg==='class'?v('sm_pcl'):null,sv=tg==='servee'?v('sm_ps'):null,us=tg==='one'?v('sm_pu'):null;
      if(tg==='class'&&!cl)return toast('اختار الفصل');
      if(tg==='servee'&&!sv)return toast('اختار المخدوم');
      if(tg==='one'&&!us)return toast('اختار ولي الأمر');
      fn='kh_msg_parents';args={p_title:title||null,p_body:body,p_target:tg,p_class:cl,p_servee:sv,p_user:us,p_section:(isAdmin()&&S.sec)||null};
    }
    if(!confirm('إرسال الرسالة دلوقتي؟'))return;
    const {data,error}=await sb.rpc(fn,args);
    if(error)return toast(MSGERR[error.message]||('حصل خطأ: '+error.message));
    toast('اتبعتت لـ '+data+(au==='parents'?' ولي أمر':au==='secs'?' أمين':' خادم'));S.msgOpen=null;await loadMsg();return render();
  }
  if(a==='msgOpen'){
    if(S.msgOpen===id){S.msgOpen=null;return render()}
    const r=await sb.rpc('kh_msg_status',{p_msg:id});
    if(r.error)return toast('تعذّر تحميل التفاصيل: '+r.error.message);
    S.msgOpen=id;S.msgSt=r.data||[];return render();
  }
  if(a==='tplPrev'){
    const el=document.getElementById('tp_pv_'+id);
    const vars={name:'كيرلس عادل',servee:'مريم جورج',class:'أولى',age:'13'};
    el.textContent='معاينة:\n'+tplRender(document.getElementById('tp_t_'+id).value,vars)+'\n'+tplRender(document.getElementById('tp_b_'+id).value,vars);return;
  }
  if(a==='tplSave'){
    const en=document.getElementById('tp_en_'+id),row={title:v('tp_t_'+id),body:document.getElementById('tp_b_'+id).value};
    if(!row.title)return toast('اكتب العنوان');
    if(en)row.enabled=en.checked;
    if(ok(await sb.from('message_templates').update(row).eq('key',id))){toast('اتحفظت');await loadTpl();return render()}
    return;
  }
  if(a==='tplReset'){
    const t=tplOf(id);if(!t||!confirm('ترجّع النص الافتراضي؟ التعديلات هتتمسح.'))return;
    if(ok(await sb.from('message_templates').update({title:t.default_title,body:t.default_body}).eq('key',id))){toast('اترجّع الافتراضي');await loadTpl();return render()}
    return;
  }
  if(a==='compAdd'){
    if(!v('mt'))return toast('اكتب اسم المسابقة');if(!v('mc'))return toast('اختار الفصل');
    if(v('me')&&v('me')<v('ms'))return toast('تاريخ النهاية قبل البداية');
    const r=await sb.from('competitions').insert({title:v('mt'),class_id:v('mc'),starts_on:v('ms')||today(),ends_on:v('me')||null});
    if(!ok(r))return;S.bs=null;await loadComp();render();return toast('اتضافت');
  }
  if(a==='compDel'){const c=S.cmp.find(x=>x.id===id);if(!c||!(isAdmin()||(isSec()&&c.class_id)))return;if(!confirm('حذف المسابقة «'+c.title+'» ونقاطها؟'))return;const r=await sb.from('competitions').delete().eq('id',id);if(!ok(r))return;S.pc='';S.bs=null;await loadComp();return render()}
  if(a==='givePts'){
    const c=S.cmp.find(x=>x.id===S.pc)||S.cmp.filter(x=>!x.ends_on||x.ends_on>=today())[0]||S.cmp[0];
    if(!c)return;if(!v('pcs'))return toast('اختار المخدوم');
    const r=await sb.from('points').insert({servee_id:v('pcs'),competition_id:c.id,points:parseInt(v('pv'),10),reason:v('pr')||null});
    if(r.error)return toast(rpcErr(r.error));
    S.pc=c.id;await loadComp();render();return toast('اتسجّلت');
  }
  if(a==='ptDel'){if(!canManage()||!confirm('حذف عملية النقاط دي؟'))return;const r=await sb.from('points').delete().eq('id',id);if(!ok(r))return;await loadComp();return render()}
  if(a==='smmark'){
    const[uid,st]=id.split('|'),cur=(S.sma.find(x=>x.servant_id===uid&&x.att_date===S.date)||{}).status;
    const r=cur===st?await sb.from('servant_mass_attendance').delete().eq('servant_id',uid).eq('att_date',S.date):await sb.from('servant_mass_attendance').upsert({servant_id:uid,att_date:S.date,status:st},{onConflict:'servant_id,att_date'});
    if(!ok(r))return;S.sma=S.sma.filter(x=>!(x.servant_id===uid&&x.att_date===S.date));if(cur!==st)S.sma.push({servant_id:uid,att_date:S.date,status:st});return render();
  }
  if(a==='smark'){
    const[uid,st]=id.split('|'),cur=(S.sa.find(x=>x.servant_id===uid&&x.att_date===S.date)||{}).status;
    const r=cur===st?await sb.from('servant_attendance').delete().eq('servant_id',uid).eq('att_date',S.date):await sb.from('servant_attendance').upsert({servant_id:uid,att_date:S.date,status:st},{onConflict:'servant_id,att_date'});
    if(!ok(r))return;S.sa=S.sa.filter(x=>!(x.servant_id===uid&&x.att_date===S.date));if(cur!==st)S.sa.push({servant_id:uid,att_date:S.date,status:st});return render();
  }
  if(a==='satRest'){
    if(!confirm('تسجيل كل اللي لسه ما اتحضروش كغايبين؟'))return;
    const mm=isMass(),done=new Set((mm?S.sma:S.sa).filter(x=>x.att_date===S.date).map(x=>x.servant_id));
    const rows=attList().filter(p=>!done.has(p.id)).map(p=>({servant_id:p.id,att_date:S.date,status:'absent'}));
    if(!rows.length)return toast('الكل متسجّل');
    const r=await sb.from(mm?'servant_mass_attendance':'servant_attendance').upsert(rows,{onConflict:'servant_id,att_date'});
    if(!ok(r))return;await loadExtra();render();
    return toastUndo('اتسجّل غياب '+rows.length+' (خدام وأمناء).',async()=>{const d=await sb.from(mm?'servant_mass_attendance':'servant_attendance').delete().eq('att_date',rows[0].att_date).eq('status','absent').in('servant_id',rows.map(x=>x.servant_id));if(!ok(d))return;await loadExtra();render();toast('اتلغى')});
  }
  if(a==='prepSave'){
    const cid=acid();if(!cid)return;
    if(!v('pt'))return toast('اكتب عنوان الدرس');
    const row={class_id:cid,prep_date:S.pd,topic:v('pt'),notes:document.getElementById('pn').value.trim()||null,status:v('ps')};
    PF.forEach(([id,k])=>row[k]=document.getElementById(id).value.trim()||null);
    if(row.status==='ready'){const m=PF.filter(([,k])=>!row[k]).map(([,,lb])=>lb);if(m.length)return toast('كمّل قبل «جاهز»: '+m.join('، '))}
    const r=await sb.from('lesson_prep').upsert(row,{onConflict:'class_id,prep_date'});
    if(!ok(r))return;await loadExtra();render();return toast('تم الحفظ');
  }
  if(a==='prepEval'){
    const r=await sb.from('lesson_prep').update({father_eval:document.getElementById('pe').value.trim()||null}).eq('id',id);
    if(!ok(r))return;await loadExtra();render();return toast('اتحفظ التقييم وبعتناه لخدام الفصل');
  }
  if(a==='prepOpen'){S.pd=id;render();return window.scrollTo(0,0)}
  if(a==='prepApp'){
    const p=S.lp.find(x=>x.id===id);if(!p)return;
    const r=await sb.from('lesson_prep').update({approved:!p.approved}).eq('id',id);
    if(!ok(r))return;await loadExtra();return render();
  }
  if(a==='dutyAdd'){
    const svs=[...document.querySelectorAll('.duck:checked')].map(x=>x.value),t=v('du_t'),d=v('du_d'),h=v('du_h'),k=v('du_k');
    if(!svs.length)return toast('اختار خادم واحد على الأقل');if(!t)return toast(k==='lesson'?'اكتب اسم الدرس':'اكتب المطلوب');if(!d)return toast('اختار تاريخ الاجتماع');if(!h)return toast('اختار ساعة الاجتماع');
    const det=document.getElementById('du_n').value.trim()||null,cl=v('du_c')||null;
    const r=await sb.from('duties').insert(svs.map(sv=>({assigned_to:sv,kind:k,title:t,details:det,class_id:cl,meet_date:d,meet_time:h})));
    if(!ok(r))return;try{localStorage.setItem('khedma_dtime',h)}catch(_){}
    S.dd=d;S.bs=null;await loadDuty();render();return toast(svs.length>1?'اتوزّعت على '+svs.length+' خدام، وبعتنا إشعار لكل واحد':'اتوزّعت، وبعتنا إشعار للخادم');
  }
  if(a==='dutyAll'||a==='dutyNone'){document.querySelectorAll('.duck').forEach(x=>{if(a==='dutyNone'||x.closest('.smlbl').style.display!=='none')x.checked=a==='dutyAll'});const c=document.getElementById('du_cnt');if(c)c.textContent='اختار الخدام ('+document.querySelectorAll('.duck:checked').length+')';return}
  if(a==='dutySt'){
    const[did,st]=id.split('|');let reason=null;
    if(st==='declined'){reason=prompt('اكتب سبب الاعتذار (هيوصل لأبونا ولأمين الخدمة):');if(reason===null)return;if(!reason.trim())return toast('لازم تكتب السبب');}
    const r=await sb.from('duties').update({status:st,decline_reason:reason?reason.trim():null}).eq('id',did);
    if(!ok(r))return;await loadDuty();render();return toast(st==='done'?'تمام، اتعلّمت خلّصت':st==='declined'?'اتبعت اعتذارك للأمين':'تم');
  }
  if(a==='dutyRe'){
    const el=document.getElementById('du_re_'+id);if(!el||!el.value)return toast('اختار الخادم اللي هتسندها له');
    const r=await sb.from('duties').update({assigned_to:el.value}).eq('id',id);
    if(!ok(r))return;await loadDuty();render();return toast('اتسندت وبعتنا إشعار للخادم');
  }
  if(a==='dutyDel'){
    if(!confirm('حذف المهمة دي من التوزيعة؟'))return;
    const r=await sb.from('duties').delete().eq('id',id);
    if(!ok(r))return;await loadDuty();render();return toast('اتحذفت');
  }
  if(a==='dutyNudge'){
    const {data,error}=await sb.rpc('kh_duty_nudge',{p_date:S.dd});
    if(error)return toast('حصل خطأ: '+error.message);
    return toast(data?'اتبعت تذكير لـ '+data+' خادم':'الكل اتذكّر من أقل من ساعتين');
  }
  if(a==='dutyRefresh'){await loadDuty();render();return toast('اتحدّث')}
  if(a==='srvEdit'){S.bs=null;S.sed=id;S.sso=id;render();return window.scrollTo(0,0)}
  if(a==='srvCancel'){S.sed=null;return render()}
  if(a==='srvSave'){
    const n=v('xn');if(!n)return toast('اكتب اسم الخادم');
    const cp=v('xp'),np=cp?normPhone(cp):null;if(cp&&!np)return toast('رقم التواصل مش صحيح');
    const r=await sb.from('profiles').update({full_name:n,contact_phone:np,birth_date:v('xb')||null,address:v('xa')||null,notes:v('xo')||null}).eq('id',S.sed);
    if(!ok(r))return;S.sed=null;await load();render();return toast('تم الحفظ');
  }
  if(a==='classOpen'){S.cso=S.cso===id?null:id;return render()}
  if(a==='srvNames'){S.sno=S.sno||{};S.sno[id]=!S.sno[id];return render()}
  if(a==='srvOpen'){S.sso=S.sso===id?null:id;return render()}
  if(a==='sec'){
    if(!isAdmin()||S.sec===id)return;
    S.sec=id;try{localStorage.setItem('khedma_sec',id)}catch(_){}
    S.bs=null;S.f='';S.rc='';S.ac=null;S.sfc='';S.ssec='';S.sf='';S.ed=null;S.edc=null;S.sed=null;S.sso=null;S.pf=null;S.pfPar=null;S.fuf=null;S.cards=null;S.lim=50;
    await load();if(S.cmp!==null)await loadComp();if(S.an!==null)await loadAnn();
    render();return toast(id==='boys'?'خدمة بنين':id==='girls'?'خدمة بنات':'الكل: بنين وبنات');
  }
  if(a==='dupKeep'){const[g,k]=id.split('|');(S.dk=S.dk||{})[g]=k;return render()}
  if(a==='dupNo'){
    const g=dupGroups(S.servees,dupIgn()).find(x=>x.id===id);if(!g)return;
    const s=dupIgn();for(let i=0;i<g.list.length;i++)for(let j=i+1;j<g.list.length;j++)s.add(dupPair(g.list[i].id,g.list[j].id));
    try{localStorage.setItem('khedma_dup_ok',JSON.stringify([...s]))}catch(_){}
    return render();
  }
  if(a==='mergeAll'){
    if(!canManage())return;const g=dupGroups(S.servees,dupIgn()).find(x=>x.id===id);if(!g)return;
    const k=dupKeepOf(g),ds=g.list.filter(x=>x.id!==k.id);
    if(!confirm('دمج '+ds.length+' ملف في ملف واحد؟\nهيفضل: '+k.full_name+' ('+cname(k.class_id)+')\nوالباقي هيتمسح بعد نقل حضورهم وبياناتهم. مينفعش يتراجع عنه.'))return;
    let n=0;
    for(const d of ds){const r=await sb.rpc('kh_merge_servees',{p_keep:k.id,p_dup:d.id});if(r.error){if(n){await load();render()}return toast(mergeErr(r.error))}n++}
    await load();render();return toast('تم دمج '+n+' ✓');
  }
  if(a==='spAdd'){
    const sid=v('spsv');if(!sid)return toast('اختار المخدوم');
    const r=await sb.from('special_cases').insert({servee_id:sid,kind:v('spkd')||'other',note:v('spn')||null});
    if(!ok(r))return;S.bs=null;await loadSc();render();return toast('اتضافت');
  }
  if(a==='spDone'||a==='spReopen'){
    const r=await sb.from('special_cases').update(a==='spDone'?{status:'closed',closed_at:new Date().toISOString()}:{status:'open',closed_at:null}).eq('id',id);
    if(!ok(r))return;await loadSc();return render();
  }
  if(a==='spDel'){if(!confirm('حذف الحالة دي نهائي؟'))return;const r=await sb.from('special_cases').delete().eq('id',id);if(!ok(r))return;await loadSc();return render()}
  if(a==='samark'){
    if(!canManage())return;
    const[uid,st]=id.split('|'),d=S.sad||today(),cur=(S.sar||[]).find(x=>x.servant_id===uid&&x.att_date===d);
    const r=cur&&cur.status===st?await sb.from('servant_attendance').delete().eq('servant_id',uid).eq('att_date',d):await sb.from('servant_attendance').upsert({servant_id:uid,att_date:d,status:st},{onConflict:'servant_id,att_date'});
    if(!ok(r))return;
    S.sa=(S.sa||[]).filter(x=>!(x.servant_id===uid&&x.att_date===d));if(!(cur&&cur.status===st))S.sa.push({servant_id:uid,att_date:d,status:st});
    await loadSecAtt();return render();
  }
  if(a==='pf'){S.bs=null;return openProfile(id)}
  if(a==='pfBack'){S.pf=null;S.pfPar=null;S.fuf=null;return render()}
  return run(a,id);
}
app.addEventListener('change',async e=>{
  const b=e.target.closest('[data-a]');if(!b)return;
  if(b.dataset.a==='newrole'){
    document.getElementById('uc').style.display=b.value==='servant'?'':'none';
    document.getElementById('usc').style.display=b.value==='secretary'?'':'none';
    document.getElementById('ue').style.display=b.value==='parent'?'':'none';return;
  }
  if(b.dataset.a==='invrole'){document.getElementById('isec').style.display=b.value==='secretary'?'':'none';document.getElementById('icl').style.display=b.value==='servant'?'':'none';return}
  if(b.dataset.a==='satDate'){S.date=b.value||today();await loadAtt();return render()}
  if(b.dataset.a==='prepDate'){S.pd=b.value||today();return render()}
  if(b.dataset.a==='dutyKind'){const t=document.getElementById('du_t');if(t)t.placeholder=b.value==='lesson'?'اسم الدرس':'المطلوب (مثال: فقرة قصة القديس مار مينا)';return}
  if(b.dataset.a==='dutyCk'){const c=document.getElementById('du_cnt');if(c)c.textContent='اختار الخدام ('+document.querySelectorAll('.duck:checked').length+')';return}
  if(b.dataset.a==='attDate'){S.date=b.value||today();await loadAtt();return render()}
  if(b.dataset.a==='annscope'){const x=b.value;const w=document.getElementById('ascw'),c=document.getElementById('aclw');if(w)w.style.display=(x==='section'&&isAdmin())?'block':'none';if(c)c.style.display=x==='class'?'block':'none';return}
  if(b.dataset.a==='msgau'){const x=b.value,sv=document.getElementById('sm_sv'),pa=document.getElementById('sm_pa'),bd=document.getElementById('sm_b'),ti=document.getElementById('sm_t');sv.style.display=x==='servants'?'block':'none';pa.style.display=x==='parents'?'block':'none';const se=document.getElementById('sm_se');if(se)se.style.display=x==='secs'?'block':'none';const t=tplOf(x==='parents'?'parent_msg':'servant_msg'),o=tplOf(x==='parents'?'servant_msg':'parent_msg');if(t&&(!bd.value.trim()||(o&&bd.value===o.body))){bd.value=t.body;ti.value=t.title}return}
  if(b.dataset.a==='scChange'){const e=document.getElementById('ssv');if(e)e.innerHTML=esvOpts(b.value,null);return}
  if(b.dataset.a==='ecChange'){const e=document.getElementById('esv');if(e)e.innerHTML=esvOpts(b.value,null);return}
  if(b.dataset.a==='assignSv'){
    const x=S.servees.find(y=>y.id===b.dataset.id);if(!x)return;
    const val=b.value||null,r=await sb.from('servees').update({servant_id:val}).eq('id',x.id);
    if(!ok(r))return render();
    x.servant_id=val;toast(val?'اتربط بالخادم':'اتفك الربط');return render();
  }
  if(b.dataset.a==='msgst'){const w=document.getElementById('sm_sew');if(w)w.style.display=b.value==='selected'?'block':'none';return}
  if(b.dataset.a==='msgtgt'){const x=b.value,c=document.getElementById('sm_cw'),w=document.getElementById('sm_sw');if(c)c.style.display=x==='class'?'block':'none';if(w)w.style.display=x==='selected'?'block':'none';return}
  if(b.dataset.a==='msgpt'){const x=b.value;for(const [k,id] of [['class','sm_pcw'],['servee','sm_psw'],['one','sm_puw']]){const e=document.getElementById(id);if(e)e.style.display=x===k?'block':'none'}return}
  if(b.dataset.a==='pstf'){S.pstR=b.value;return render()}
  if(b.dataset.a==='psts'){S.pstS=b.value;return render()}
  if(b.dataset.a==='tkth'){S.tkth=+b.value;return render()}
  if(b.dataset.a==='rday'){S.rdy=S.rdy||{};S.rdy[isMass()?'mass':'meeting']=b.value||today();return render()}
  if(b.dataset.a==='saDate'){S.sad=b.value||today();return render()}
  if(b.dataset.a==='auditf'){S.af=b.value;return render()}
  if(b.dataset.a==='csvPick'){
    const f=b.files&&b.files[0],cid=document.getElementById('icl2').value;
    if(!f)return;if(!cid){b.value='';return toast('اختار الفصل الأول')}
    let m;
    try{
      if(/\.xlsx$/i.test(f.name)){if(typeof xlsxRows!=='function')throw new Error('NO_XLSX');m=buildImport(await xlsxRows(await f.arrayBuffer()),cid)}
      else if(/\.xls$/i.test(f.name)){b.value='';return toast('ملف xls القديم مش مدعوم. احفظه كـ xlsx من Excel (حفظ باسم) وارفعه تاني')}
      else m=buildImport(await f.text(),cid);
    }catch(e){b.value='';return toast(e&&e.message==='NO_DECOMP'?'المتصفح ده قديم على قراءة Excel. حدّثه أو احفظ الملف CSV':'مقدرتش أقرا الملف. اتأكد إنه xlsx سليم أو استخدم النموذج')}
    b.value='';
    if(!m)return toast('الملف فاضي أو مش مقروء');
    S.imp=m;S.bs=null;render();return window.scrollTo(0,0);
  }

});
try{new MutationObserver(()=>{clearTimeout(S._pht);S._pht=setTimeout(hydratePhotos,120)}).observe(app,{childList:true,subtree:true})}catch(_){}
document.getElementById('pf').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f||!S.pu)return;
  toast('بنرفع الصورة...');
  try{
    const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=URL.createObjectURL(f)});
    const sq=(z,q)=>{const cv=document.createElement('canvas');cv.width=cv.height=z;const m=Math.min(im.width,im.height);cv.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,z,z);return new Promise(r=>cv.toBlob(r,'image/jpeg',q))};
    const blob=await sq(320,.8),tblob=await sq(112,.75),path=S.pu+'.jpg',tpath=thumbOf(path);
    if(S.pk==='p'){
      let r=await sb.storage.from('servant-photos').upload(path,blob,{upsert:true,contentType:'image/jpeg'});
      if(!ok(r))return;
      await sb.storage.from('servant-photos').upload(tpath,tblob,{upsert:true,contentType:'image/jpeg'});
      r=await sb.rpc('kh_set_servant_photo',{p_id:S.pu,p_path:path});if(!ok(r))return;
      const t=(S.profiles||[]).find(x=>x.id===S.pu);if(t)t.photo_path=path;if(S.p&&S.p.id===S.pu)S.p.photo_path=path;
      await loadPhotos();render();return toast('تم رفع الصورة');
    }
    let r=await sb.storage.from('servee-photos').upload(path,blob,{upsert:true,contentType:'image/jpeg'});
    if(!ok(r))return;
    await sb.storage.from('servee-photos').upload(tpath,tblob,{upsert:true,contentType:'image/jpeg'});
    r=await sb.from('servees').update({photo_path:path}).eq('id',S.pu);if(!ok(r))return;
    const t=S.servees.find(x=>x.id===S.pu);if(t){t.photo_path=path;delete S.photos[t.id];if(S.phFail)S.phFail.delete(t.id);await signList([t],'servee-photos')}
    render();toast('تم رفع الصورة');
  }catch(_){toast('الصورة دي مش مقبولة، جرّب صورة تانية')}
});
app.addEventListener('input',e=>{
  {const t=e.target;if(t&&t.dataset&&t.dataset.sf){const sel=document.getElementById(t.dataset.sf);if(sel){
    if(!sel._all)sel._all=[...sel.options].map(o=>({v:o.value,t:o.textContent}));
    const k=nz(t.value||'').trim(),keep=sel.value,L=sel._all.filter((o,i)=>i===0||!k||nz(o.t).includes(k)),m=L.slice(1);
    sel.innerHTML=L.map((o,i)=>`<option value="${esc(o.v)}"${(i===0&&!m.length&&k)?'':''}>${i===0&&k?(m.length?'اختار ('+m.length+' نتيجة)':'مفيش نتيجة'):esc(o.t)}</option>`).join('');
    sel.value=m.length===1?m[0].v:(L.some(o=>o.v===keep)?keep:'');return}}}
  {const t=e.target;if(t&&t.dataset&&t.dataset.a==='spfind'){const sel=document.getElementById('spsv');if(sel)sel.innerHTML=spOpts(t.value);return}}
  const b=e.target;if(b&&b.dataset&&b.dataset.a==='rpdraft'){S.rpd=b.value;return}
  if(b&&b.dataset&&b.dataset.a==='msgfind'){const q=nz(b.value);document.querySelectorAll('.smlbl').forEach(l=>l.style.display=(!q||l.dataset.n.includes(q))?'flex':'none');return}
  if(b&&b.dataset&&b.dataset.a==='srvsearch'){clearTimeout(S.qt);S.qt=setTimeout(()=>{S.sq=b.value;const l=document.getElementById('srl');if(l)l.innerHTML=srvList()},150);return}
  if(!b||!b.dataset||b.dataset.a!=='search')return;
  clearTimeout(S.qt);S.qt=setTimeout(()=>{S.q=b.value;S.lim=50;const l=document.getElementById('sl');if(l)l.innerHTML=svList()},150);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S.p&&(S.bs||S.more)&&leaveOK()){if(S.bs&&S.bs.k==='cls')S.edc=null;S.bs=null;S.more=false;paint()}});
/* عناصر role=button (زي صف بيفتح شيت) تشتغل بالكيبورد كمان */
app.addEventListener('keydown',e=>{const t=e.target;if((e.key==='Enter'||e.key===' ')&&t&&t.getAttribute&&t.getAttribute('role')==='button'&&t.dataset.a){e.preventDefault();t.click()}});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
// إشعارات فاتت وإنت قافل التطبيق أو النت كان قاطع: بتتحمّل أول ما ترجع، وبتوصل لحظيًا وإنت فاتح
let _live=null,_liveUid=null,_busy=false,_rt=false;
async function catchUp(){
  if(!S.p||_busy)return;_busy=true;
  try{
    if(S.nt==null){await loadNotifs();return}
    const seen=new Set(S.nt.map(x=>x.id));
    await loadNotifs();
    const fresh=S.nt.filter(x=>!x.is_read&&!seen.has(x.id));
    if(fresh.length){
      const f=fresh[0];
      toast(fresh.length===1?'🔔 '+f.title:'🔔 عندك '+fresh.length+' إشعارات جديدة');
      if(navigator.vibrate)navigator.vibrate(80);
      if(document.hidden&&'Notification' in window&&Notification.permission==='granted'&&await pushState()!=='on'){
        try{const reg=await navigator.serviceWorker.ready;reg.showNotification(f.title||'خدمة إعدادي',{body:String(f.body||'').slice(0,200),icon:'icon-192.png',dir:'rtl',lang:'ar',tag:'nt-'+f.id,data:{url:f.url||'./#tab=notif'}})}catch(_){}
      }
    }
    const hd=document.querySelector('header');
    if(hd){const t=document.createElement('div');t.innerHTML=head();if(t.firstElementChild)hd.replaceWith(t.firstElementChild)}
    if(S.tab==='notif'||S.pbell)paint();
  }catch(_){}finally{_busy=false}
}
function startLive(){
  if(!S.p||_liveUid===S.p.id)return;
  try{
    if(_live)sb.removeChannel(_live);
    _liveUid=S.p.id;_rt=false;
    _live=sb.channel('nt-'+S.p.id).on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:'user_id=eq.'+S.p.id},()=>catchUp()).subscribe(st=>{_rt=st==='SUBSCRIBED'});
  }catch(_){_liveUid=null}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.p){catchUp();startLive();touchSeen()}});
window.addEventListener('online',()=>{if(S.p){catchUp();startLive()}});
window.addEventListener('focus',()=>{if(S.p)catchUp()});
setInterval(()=>{if(S.p&&!document.hidden)startLive()},20000);
// لو الاتصال اللحظي مش شغّال لأي سبب، نفحص كل دقيقة
setInterval(()=>{if(S.p&&!_rt)catchUp()},60000);

boot();
