import {esc,btn,link,select,input,kv,notice,modal,download} from "./ui.js";
import {startScene,stopScene} from "./digital-background.js";
import {mount,dispose} from "./editor.js";
import {adminView} from "./d14-admin.js";
import {adminBreadcrumb,navigation,toggleGroup,openMenu,closeMenu} from "./d14-navigation.js";
import {scriptPath,scriptMenu,viewerMarkup,available} from "./d14-source-viewer.js";
import * as views from "./d14-views.js?v=b3a542d";

const root=document.querySelector("#app"),dialog=document.querySelector("#modal");
const userPages=[["Dashboard","overview"],["Obfuscate","obfuscate"],["My Scripts","my-scripts"],
 ["Storage","storage"],["Script History","build-history"],["Credit History","credits"],
 ["Daily Credits","daily-credits"],["Changelog","changelog"],["Join Discord","community"],["Settings","settings"],
 ["Upgrade Plan","upgrade"],["Documentation","docs"]];
const adminPages=[["Overview","overview"],["Users","users"],["Builds","builds"],["Credits","credits"],
 ["Credit History","credit-history"],["Adjust Credits","credit-adjust"],["Daily Rules","daily-rules"],
 ["Plan Settings","economy"],["Storage","storage"],["Reward Providers","reward-providers"],["Modules","runtime-modules"],["Sample Generator","sample-generator"],
 ["Hosted Scripts","hosted-artifacts"],["Audit Logs","audit-logs"],["Server","system-health"],["Settings","settings"],
 ["Changelog","changelog"],["Discord","discord-connection"],["Discord Community","community"]];
const message={
 STAGING_UNAVAILABLE:"Could not reach local staging. Check the staging service and try again.",
 AUTH_REQUIRED:"Your session expired. Sign in again.", OAUTH_STATE:"The sign-in session expired or was invalid. Try again.",
 FIXTURE_CODE:"This code is invalid, expired or already used.", FIXTURE_UNAVAILABLE:"A local staging connection is required.",
 CREDIT_LIMIT:"You do not have enough available credits.", COMPILER_REJECTED:"The compiler rejected this source. Review its syntax and supported Luau features.",
 BODY_LIMIT:"The request is too large.", SOURCE_LIMIT:"This source exceeds the selected profile limit.",
 TIER_SOURCE_LIMIT:"This source exceeds your plan limit.", QUEUE_FULL:"The compiler queue is full. Try again shortly.",
 RATE_LIMITED:"Too many requests. Wait briefly before retrying.", MODULE_CONFLICT:"A newer revision or review is already present. Refresh and retry.",
 BUILD_TIMEOUT:"The build took too long. Its reservation will be reconciled by staging.",
 ACCOUNT_UNAVAILABLE:"This staging account is suspended or unavailable.",
 BUILD_RELEASED:"The previous request was released. Start a new build.",
 STORAGE_FULL:"Your script storage is full. Delete a script or purchase an extra slot.",
 STORAGE_MAX:"You have reached your plan’s storage limit.", PRICE_CHANGED:"The offer changed. Refresh to review the new price.",
 SCRIPT_NAME:"Enter a script name of up to 80 characters.", REVISION_LIMIT:"The saved revision limit has been reached.",
 SCRIPT_NOT_FOUND:"This script is unavailable.", REVISION_NOT_FOUND:"This revision is unavailable.",
 SOURCE_UNAVAILABLE:"Original source is unavailable for this revision.", SOURCE_INTEGRITY:"The saved source could not be verified.",
 SOURCE_STORAGE_LIMIT:"Your original source storage limit was reached.", BUILD_NOT_FOUND:"Output is unavailable for this revision.",
 SCRIPT_DISABLED:"This script is disabled.", SCRIPT_BUSY:"A script update is already in progress.",
 LOCAL_ACCESS:"This local sign-in link expired. Open LuaVex again using the Windows launcher.",
 ADMIN_PERMISSION:"Your account does not have permission for this operation.",
 DAILY_CREDIT_CONFIG:"Enter valid daily credit amounts and an effective date.",
 DAILY_CREDIT_DATE:"Choose a future UTC date within the next year.",
 DAILY_CREDIT_DATE_CONFLICT:"An allowance policy is already scheduled for that date.",
 PROVIDER_EVIDENCE:"Work.ink could not verify this completion token for the LuaVex reward link.",
 PROVIDER_DISABLED:"Work.ink rewards are currently unavailable.",
 PROVIDER_UNAVAILABLE:"Work.ink could not be reached. Try again shortly.",
 PROVIDER_BUSY:"Too many verification requests. Try again shortly.",
 PROVIDER_TIMEOUT:"Work.ink did not respond in time. Try again shortly.",
 REWARD_REPLAY:"This token has already been redeemed.",
 REWARD_CONSUMED:"This reward has already been redeemed.",
 REWARD_LIMIT:"You reached today’s reward limit. Try again after midnight UTC.",
 REWARD_EXPIRED:"This reward session expired. Start a new reward to try again.",
 REWARD_SESSION:"This reward session is unavailable. Start a new reward to try again.",
};
let session={},area="",page="",routeId=0,selected="",search="",offset=0,confirmAction,planetCleanup,batchPoll,attempt,space,list=[],scriptSearch="",purchaseAttempt,viewer;
const prefs={theme:"Dark",motion:"System",size:14,tabs:4,minimap:false,wrap:false};
try{
 const values=JSON.parse(localStorage.getItem("lvx-d14-prefs")??"{}");
 if(["Dark","Light","System"].includes(values.theme))prefs.theme=values.theme;
 if(["System","Reduced"].includes(values.motion))prefs.motion=values.motion;
 if(Number.isInteger(values.size)&&values.size>=12&&values.size<=22)prefs.size=values.size;
}catch{}
const edit={source:"",name:"",profile:"Balanced",scriptId:null,
 seed:2600001,integrity:false,busy:false,result:null,error:""};
const go=path=>{location.hash="#/"+path;};
const errorText=e=>message[e.code]??(e.safe?e.message:"The operation could not be completed.");
const safe=text=>Object.assign(new Error(text),{safe:true});
async function api(path,{body,signal,key}={}){
 const r=await fetch("/api"+path,{method:body?"POST":"GET",credentials:"same-origin",cache:"no-store",signal,
  headers:{...(body?{"Content-Type":"application/json"}:{}),...(key?{"Idempotency-Key":key}:{})},
  ...(body?{body:JSON.stringify(body)}:{})});
 const value=await r.json().catch(()=>({}));
 if(!r.ok)throw Object.assign(new Error("D14_REQUEST"),{code:value.code??"STAGING_UNAVAILABLE",status:r.status});
 return value;
}
const notify=(e)=>notice(errorText(e),"error");
const validId=value=>/^[a-fA-F0-9-]{36}$/.test(value);
function applyTheme(){
 const dark=prefs.theme==="Dark"||(prefs.theme==="System"&&!matchMedia("(prefers-color-scheme: light)").matches);
 document.documentElement.dataset.theme=dark?"dark":"light";
 document.documentElement.dataset.motion=prefs.motion==="Reduced"?"reduced":"system";
 document.documentElement.classList.toggle("reduce",prefs.motion==="Reduced");
}
function animateHero(){
 const planet=root.querySelector(".dc-planet img");
 const wave=root.querySelector("canvas[data-scene]");
 if(wave)startScene(wave,{core:false,reduced:prefs.motion==="Reduced",quality:"Balanced",intensity:28});
 if(!planet)return;
 const media=matchMedia("(prefers-reduced-motion: reduce)");
 let visible=true;
 const sync=()=>{
  const src=visible&&!document.hidden&&!media.matches&&prefs.motion!=="Reduced"?"ringed-planet.gif":"ringed-planet-still.png";
  if(!planet.src.endsWith("/"+src))planet.src="./assets/"+src;
 };
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
 observer.observe(planet);
 media.addEventListener("change",sync);
 document.addEventListener("visibilitychange",sync);
 planetCleanup=()=>{observer.disconnect();media.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);};
 sync();
}
function shell(content){
 const administrative=area==="admin";
 return '<div class="shell"><aside class="rail" id="workspace-menu">'+views.brand+
 '<button type="button" class="mobile secondary dc-drawer-close" data-do="close-menu">Close menu</button>'+
 '<nav class="grouped-nav" aria-label="'+(administrative?"Admin Panel":"Dashboard")+'">'+
 navigation(area,page,administrative?adminPages:userPages,selected)+
 '</nav><div class="railfoot">'+(session.role==="admin"||session.role==="auditor"?
  administrative?link("User workspace","studio"):link("Admin Panel","admin"):"")+
 btn("Sign out","logout","bare")+'</div></aside><div class="shellmain">'+
 '<div class="shelltop"><button type="button" class="mobile secondary" data-do="menu" aria-controls="workspace-menu" aria-expanded="'+
 root.classList.contains("menuopen")+'">Menu</button><span>'+esc(session.account)+
 ' <b>/</b> '+(administrative?"Admin Panel":"Dashboard")+'</span></div>'+
 '<main id="main" tabindex="-1" class="inside">'+content+"</main></div></div>";
}
async function dataFor(areaKey,pageKey){
 if(areaKey==="admin"){
  const view=await adminView(pageKey,{api,selected,query:search,offset,writable:session.role==="admin",session});
  return adminBreadcrumb(pageKey)+view;
 }
 if(areaKey==="studio"){
  if(pageKey==="upgrade")return views.title("Upgrade Plan")+views.empty("Plan upgrades are currently unavailable.")+
   link("Compare plans","pricing","secondary");
  if(pageKey==="script"){
   const [,,id,revisionId,tab]=location.hash.replace(/^#\/?/,"").split("/");
   if(!validId(id)||!validId(revisionId)||!["input","output","details","history"].includes(tab))throw safe("Script link is unavailable.");
   const {script,items}=await api("/scripts/"+id),revision=items.find(row=>row.id===revisionId);
   if(!revision)throw safe("This revision is unavailable.");
   const shouldLoad=tab==="input"?revision.inputAvailable:tab==="output"&&available(revision);
   const data=shouldLoad?await api("/scripts/"+id+"/revisions/"+revisionId+"/"+tab):null;
   return {script,items,revision,tab,data};
  }
  if(pageKey==="daily-credits"){
   const {account}=await api("/me"),{items}=await api("/credits?limit=20&offset="+offset);
   return views.dailyCredits(account,items)+pagination(items.length);
  }
  if(pageKey==="docs")return views.docs();
  if(pageKey==="my-scripts"){
   const [scripts,summary]=await Promise.all([api("/scripts?"+new URLSearchParams({search:scriptSearch,limit:20,offset})),api("/storage")]);
   list=scripts.items;space=summary;
   return views.scriptList(list,scriptSearch,space)+pagination(list.length);
  }
  if(pageKey==="storage"){space=await api("/storage");return views.storage(space);}
  if(pageKey==="changelog")return views.changelog(await api("/changelog"));
  if(pageKey==="community")return views.community(await api("/community"));
  if(pageKey==="settings")return views.title("Settings","Workspace preferences and account connection.")+
   '<form class="panel dc-form" data-form="settings">'+select("Appearance",["Dark","Light","System"],prefs.theme,'name="theme"')+
   select("Motion",["System","Reduced"],prefs.motion,'name="motion"')+
   input("Editor font size",prefs.size,'name="size" type="number" min="12" max="22" required')+
   '<button class="primary" type="submit">Save preferences</button></form>'+
   '<div class="panel"><h2>Discord connection</h2><p>'+(session.discordConnected?"Discord is connected.":"Discord is not connected.")+'</p>'+
   link("Community settings","discord","secondary")+"</div>";
  if(pageKey==="obfuscate"){
   space=await api("/storage");
   return views.workspace(edit,space);
  }
  if(pageKey==="credits"){
   const [{account},{items}]=await Promise.all([api("/me"),api("/credits?limit=20&offset="+offset)]);
   return views.credits(account,items)+pagination(items.length);
  }
  let {items}=await api("/history?limit=20&offset="+offset);
  if(pageKey==="overview"){
   const {account}=await api("/me");
   const community=session.discordConnected?await api("/community").catch(()=>null):null;
   return views.overview(account,items,community);
  }
  return views.title("History","View completed and unsuccessful builds.")+views.history(items,false)+pagination(items.length);
 }
 if(!areaKey||areaKey==="features")return views.landing();
 if(areaKey==="signin")return views.auth(session,new URLSearchParams(location.hash.split("?",2)[1]).get("auth")==="failed");
 if(areaKey==="pricing")return views.pricing((await api("/tiers").catch(()=>null))?.tiers);
 if(areaKey==="status")return views.state(await api("/health").catch(()=>null));
 if(areaKey==="docs")return views.docs();
 if(areaKey==="discord")return views.community(await api("/community").catch(()=>({enabled:false})));
 return views.title("Page unavailable")+link("Home","","secondary");
}
function pagination(count){
 return '<div class="actions">'+(offset>0?btn("Previous","page","secondary",offset-20):"")+
  (count===20?btn("Next","page","secondary",offset+20):"")+"</div>";
}
async function render({focus=false}={}){
 const version=++routeId;
 clearTimeout(batchPoll);
 closeMenu();viewer=null;
 planetCleanup?.();planetCleanup=null;stopScene();dispose();
 applyTheme();
 [area,page="overview"]=location.hash.replace(/^#\/?/,"").split("?",1)[0].split("/");
 if(area==="studio"&&page==="earn-credits"){go("studio/daily-credits");return;}
 const privateView=["studio","admin"].includes(area);
 try{session=await api("/session");}catch{session={};}
 if(version!==routeId)return;
 if(privateView&&!session.authenticated){go("signin");return;}
 if(area==="admin"&&!["admin","auditor"].includes(session.role)){go("studio");return;}
 if(area==="admin"&&page==="advanced"){location.replace("#/admin/builds");return;}
 if(privateView&&!(area==="studio"&&page==="script")&&!(area==="admin"?adminPages:userPages).some(([,key])=>key===page)){
  go(area+"/overview");return;
 }
 if(privateView && (focus||!root.querySelector(".shelltop")))
  root.innerHTML=shell('<p class="panel dc-status" role="status">Loading…</p>');
 let view;
 try{view=await dataFor(area,page);}
 catch(e){
  if(e.status===401){go("signin");return;}
  view=views.title("Service unavailable")+views.empty(errorText(e))+btn("Retry","refresh","secondary");
 }
 if(version!==routeId)return;
 if(typeof view==="object"){viewer=view;view=viewerMarkup(viewer);}
 root.innerHTML=privateView?shell(view):views.nav()+
  '<main id="main" tabindex="-1" class="public '+(!area||area==="features"?"home":"inner")+'">'+view+
  '</main><footer>'+views.brand+'<small>LuaVex 2.6</small>'+link("Documentation","docs")+"</footer>";
 document.title="LuaVex · "+(area==="admin"?"Admin Panel":area==="studio"?userPages.find(([,key])=>key===page)?.[0]??"Dashboard":
   ({signin:"Sign in",pricing:"Pricing",docs:"Documentation",status:"Status",discord:"Discord"}[area]??"Obfuscator"));
 animateHero();
 if(focus)document.querySelector("#main")?.focus({preventScroll:true});
 if(area==="features")requestAnimationFrame(()=>document.querySelector("#features")?.scrollIntoView());
 if(document.querySelector("#monaco")){
  mount(document.querySelector("#monaco"),edit,prefs,()=>void launchBuild(),()=>download(edit.name,edit.source)).catch(notify);
  showResult();
 }
 const sourceViewer=document.querySelector("#source-viewer");
 if(sourceViewer&&viewer?.data)mount(sourceViewer,{source:viewer.data.source??viewer.data.bootstrapper},prefs,null,null,{readOnly:true}).catch(notify);
 if(root.querySelector("[data-batch-running]"))batchPoll=setTimeout(()=>{
  if(!document.hidden&&!dialog.open&&!document.activeElement?.closest("form"))void render();
 },2500);
}
function showResult(){
 const node=document.querySelector("#result"),button=root.querySelector('[data-do="build"]'),cancel=root.querySelector('[data-do="cancel-build"]');
 if(!node)return;
 button.disabled=edit.busy;cancel.disabled=!edit.busy;
 node.innerHTML=edit.busy?'<h3>Build in progress</h3><progress aria-label="Build in progress"></progress>':
  edit.error?'<h3>Build result</h3><p class="dc-error">'+esc(edit.error)+'</p>':
  edit.result?'<h3>Script ready</h3>'+kv({Profile:edit.result.profile})+
   '<div class="actions">'+btn("Copy output","output-copy","secondary")+btn("Download output","output-download","primary")+
   link("My Scripts","studio/my-scripts","secondary")+"</div>":
   "<h3>Build result</h3><p>Output appears after the build completes.</p>";
}
async function launchBuild(){
 if(edit.busy)return;
 const source=edit.source,profile=edit.profile;
 const seed=Number(edit.seed);
 if(!source.trim()||new TextEncoder().encode(source).length>98304||!Number.isInteger(seed)||seed<0||seed>4294967295){
  edit.error="Enter Luau source within 96 KiB and a valid build seed.";edit.result=null;showResult();return;
 }
 const options={};
 if(["Fortress","Phantom","Custom"].includes(profile)&&edit.integrity)options.runtimeIntegrity="tuple-window-v1";
 const body={version:1,capabilityPolicy:8,source,profile,name:edit.name,scriptId:edit.scriptId,seed,options,
  allowExperimental:Boolean(options.runtimeIntegrity)};
 const controller=new AbortController();
 const fingerprint=JSON.stringify(body);
 const key=attempt?.fingerprint===fingerprint?attempt.key:crypto.randomUUID();
 edit.result=null;edit.error="";edit.busy=true;attempt={controller,key,fingerprint};showResult();
 try{
  edit.result=await api("/builds",{body,signal:controller.signal,key});attempt=null;edit.scriptId=edit.result.scriptId;
  space=await api("/storage");
  const node=document.querySelector("#workspace-storage");if(node)node.textContent=space.used+" / "+space.capacity+" scripts";
 }
 catch(e){
  edit.error=controller.signal.aborted?"Request cancelled. Check History for the server outcome.":errorText(e);
  // Retry transport failures with the same idempotency key until staging confirms the outcome.
  if(!controller.signal.aborted&&e.code!=="STAGING_UNAVAILABLE"&&e.status!==undefined)attempt=null;
 }finally{edit.busy=false;showResult();}
}
const fileName=()=>/^[a-zA-Z0-9_. -]{1,80}$/.test(edit.name)?edit.name:"script.luau";
async function copy(text){await navigator.clipboard.writeText(text);notice("Copied to clipboard");}
async function upload(file){
 if(!file||!/\.lua(u)?$/i.test(file.name)||file.size>98304)throw safe("Choose a .lua or .luau file within 96 KiB.");
 const value=new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());
 edit.source=value;edit.name=file.name;edit.result=null;edit.error="";
 await render();
}
function confirm(title,text,fn){
 confirmAction=fn;
 modal(title,"<p>"+esc(text)+"</p><div class='actions'>"+btn("Cancel","close","secondary")+
  btn("Confirm","confirm","primary")+"</div>");
}
const safeFile=name=>name.replace(/[<>:"/\\|?*]/g,"_").replace(/\.lua(u)?$/i,"")||"script";
const outputName=name=>safeFile(name)+".protected.luau";
function startEdit(scriptId,name,profile,source){
 Object.assign(edit,{name,source,scriptId,profile:profile??"Balanced",result:null,error:""});
 go("studio/obfuscate");
}
async function action(name,value,el){
 switch(name){
  case "menu":{
   const open=root.classList.toggle("menuopen");
   el.setAttribute("aria-expanded",String(open));
   if(open&&el.hasAttribute("aria-controls"))root.querySelector(".dc-drawer-close")?.focus();
   return;
  }
  case "close-menu":closeDrawer();return;
  case "close":dialog.close();return;
  case "confirm":{const fn=confirmAction;confirmAction=null;dialog.close();await fn?.();return;}
  case "logout":
   await api("/logout",{body:{}});attempt?.controller.abort();edit.source="";edit.result=null;edit.scriptId=null;edit.name="";attempt=null;purchaseAttempt=null;viewer=null;go("signin");return;
  case "build":return launchBuild();
  case "cancel-build":attempt?.controller.abort();return;
  case "source-copy":return copy(edit.source);
  case "source-download":return download(fileName(),edit.source);
  case "output-copy":return copy(edit.result.bootstrapper);
  case "output-download":return download(fileName().replace(/\.lua(u)?$/i,"")+".protected.luau",edit.result.bootstrapper);
  case "local-account":{
   await api("/auth/local/account",{body:{account:value}});
   const {role}=await api("/session");
   go(["admin","auditor"].includes(role)?"admin":"studio");return;
  }
  case "new-script":
   Object.assign(edit,{name:"",source:"",scriptId:null,result:null,error:""});go("studio/obfuscate");return;
  case "nav-group":toggleGroup(el);return;
  case "script-menu":{
   const row=list.find(item=>item.id===value);
   if(row)openMenu(el,scriptMenu(row));return;
  }
  case "script-update":{
   const row=list.find(item=>item.id===value);if(!row)return;
   const data=row.inputAvailable?await api("/scripts/"+row.id+"/revisions/"+row.buildId+"/input"):null;
   return startEdit(row.id,row.name,row.profile,data?.source??"");
  }
  case "script-input":case "script-output":case "script-history":{
   const row=list.find(item=>item.id===value);if(!row)return;
   go(scriptPath(row.id,row.buildId,name.slice(7)));return;
  }
  case "script-copy":case "script-download":{
   const row=list.find(item=>item.id===value);if(!row)return;
   const data=await api("/scripts/"+row.id+"/revisions/"+row.buildId+"/output");
   return name==="script-copy"?copy(data.bootstrapper):download(outputName(row.name),data.bootstrapper);
  }
  case "history-download":{
   if(!viewer||!validId(value))return;
   const {script}=viewer,data=await api("/scripts/"+script.id+"/revisions/"+value+"/output");
   return download(outputName(script.name),data.bootstrapper);
  }
  case "viewer-copy":if(viewer?.data)return copy(viewer.data.source??viewer.data.bootstrapper);return;
  case "viewer-download":{
   if(!viewer?.data)return;
   const {tab,script,data}=viewer;
   return download(tab==="input"?safeFile(script.name)+".source.luau":outputName(script.name),data.source??data.bootstrapper);
  }
  case "viewer-manifest":if(viewer?.data?.manifest)return download("manifest.json",JSON.stringify({manifest:viewer.data.manifest,signature:viewer.data.signature},null,2));return;
  case "viewer-edit":
   if(viewer?.tab==="input"&&viewer.data&&viewer.script.state==="retained")
    return startEdit(viewer.script.id,viewer.script.name,viewer.revision.profile,viewer.data.source);
   return;
  case "script-rename":{
   const row=list.find(item=>item.id===value);if(!row)return;
   modal("Rename script",'<form data-form="script-rename">'+input("Script name",row.name,'name="name" maxlength="80" required')+
    '<input type="hidden" name="id" value="'+esc(value)+'"><button class="primary" type="submit">Save name</button></form>');return;
  }
  case "script-disable":case "script-delete":{
   if(!validId(value))return;
   const operation=name==="script-disable"?"disable":"delete";
   return confirm(operation==="delete"?"Delete script?":"Disable script?",operation==="delete"?
    "This removes the script from your library and releases its slot. Copies already downloaded remain with their recipients.":
    "Future access will be blocked. This script will still use a storage slot.",
   async()=>{await api("/scripts/"+value+"/change",{body:{operation}});await render();});
  }
  case "buy-storage":{
   const current=await api("/storage");
   if(!current.next){await render();throw safe("No additional slot is available.");}
   const {price,product,version,sequence}=current.next,body={product,version,sequence};
   const fingerprint=JSON.stringify(body);
   const key=purchaseAttempt?.fingerprint===fingerprint?purchaseAttempt.key:crypto.randomUUID();
   return confirm("Purchase one script slot?",price+" credits will be used for a permanent extra slot.",async()=>{
    purchaseAttempt={key,fingerprint};
    const result=await api("/storage/purchase",{body,key});
    purchaseAttempt=null;await render();
    notice(result.replayed?"Purchase already recorded.":"Storage purchase complete.","success");
   });
  }
  case "inspect":selected=value;return render();
  case "refresh":return render();
  case "page":offset=Number(value);return render({focus:true});
  case "user-details":selected=value;location.hash="#/admin/credits/"+encodeURIComponent(value);return;
  case "release-delete":return confirm("Delete this draft?","Version "+value+" will be removed.",async()=>{
   await api("/admin/changelog",{body:{operation:"delete",version:value,confirm:value}});
   selected="";await render();notice("Draft deleted.","success");
  });
  case "revoke":return confirm("Revoke hosted access?","Subsequent deliveries will be denied. Previously downloaded bytes remain with their recipients.",
   async()=>{await api("/admin/revoke",{body:{artifactId:value,reason:"operator-request"}});await render();});
  case "cancel-batch":return confirm("Cancel batch?","Completed samples are retained and pending work is cancelled.",
   async()=>{await api("/admin/batches",{body:{operation:"cancel",id:value,reason:"operator-request"}});await render();});
 }
}
async function submit(form){
 const b=Object.fromEntries(new FormData(form)),kind=form.dataset.form;
 if(kind==="login"){
  const {state}=await api("/auth/fixture/start",{body:{}});
  await api("/auth/fixture/callback",{body:{state,code:b.code.trim()}});
  const result=await api("/session");
  if(!result.authenticated)throw safe("The browser did not retain the staging session.");
  go(result.role==="admin"||result.role==="auditor"?"admin":"studio");return;
 }
 if(kind==="script-search"){scriptSearch=b.search;offset=0;return render();}
 if(kind==="script-rename"){
  await api("/scripts/"+b.id+"/change",{body:{operation:"rename",name:b.name}});
  dialog.close();return render();
 }
 if(kind==="settings"){
  if(!["Dark","Light","System"].includes(b.theme)||!["System","Reduced"].includes(b.motion))throw safe("Invalid preference.");
  const size=Number(b.size);
  if(!Number.isInteger(size)||size<12||size>22)throw safe("Enter a font size between 12 and 22.");
  Object.assign(prefs,{theme:b.theme,motion:b.motion,size});
  localStorage.setItem("lvx-d14-prefs",JSON.stringify(prefs));
  return render();
 }
 if(kind==="search"){search=b.search;offset=0;return render();}
 if(kind==="lookup"){selected=b.id;offset=0;return render();}
 let path,body;
 if(kind==="economy"){
  const {config}=await api("/admin/economy"),{version,...settings}=config;
  if(version!==Number(b.expectedVersion))throw safe("Settings changed. Refresh and try again.");
  for(const group of ["slots","daily","buildCosts","rewardDaily","rewardCredits"])for(const key of Object.keys(settings[group]))settings[group][key]=Number(b[group+"."+key]);
  Object.assign(settings,{freeMax:Number(b.freeMax),prices:b.prices.trim()?b.prices.split(",").map(Number):[],
   initialCredits:Number(b.initialCredits),promoLimit:Number(b.promoLimit)});
  path="economy";body={settings,expectedVersion:version,reason:b.reason};
 }else if(kind==="daily-credits"){
  path="daily-credits";body={effectiveDate:b.effectiveDate,enabled:b.enabled==="Enabled",
   rates:Object.fromEntries(["Free","Premium","Developer","Enterprise"].map(plan=>[plan,Number(b[plan])])),
   reason:b.reason};
 }else if(kind==="release-save"){
  const notes=Object.fromEntries(["New","Improved","Fixed","Security"].map(category=>
   [category,String(b[category]??"").split(/\r?\n/).map(note=>note.trim()).filter(Boolean)]));
  path="changelog";body={operation:b.operation,version:b.version.trim(),date:b.date||null,notes};
 }else if(kind==="release-status"){
  path="changelog";body={operation:b.operation,version:b.version};
 }else if(kind==="community"){
  path="community";body={enabled:b.enabled==="on",guildId:b.guildId.trim(),invite:b.invite.trim()};
 }else if(kind==="tier"){
  path="tier";body={id:b.id,tier:b.tier,reason:b.reason};
 }else if(kind==="suspension"){
  const minutes=Number(b.minutes);
  path="suspension";body={id:b.id,until:minutes?Date.now()+minutes*60000-1000:0,reason:b.reason};
 }else if(kind==="adjust"){
  const amount=Number(b.amount);
  if(!Number.isInteger(amount)||amount<1||amount>1000)throw safe("Enter a credit amount from 1 to 1,000.");
  const operation=b.action;
  if(!["add","remove","refund"].includes(operation))throw safe("Choose a credit action.");
  const id=b.id.trim(),refund=operation==="refund";
  if(refund&&!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(b.buildId??""))throw safe("Enter the build ID to refund.");
  path="credits";body={id,kind:refund?"refund":operation==="add"&&b.addType!=="adjust"?"promo":"adjust",
   key:b.key,reason:b.reason,amount:operation==="remove"?-amount:amount,buildId:refund?b.buildId:null};
 }else if(kind==="batch-start"){
  path="batches";body={operation:"generate",recipient:b.recipient,idempotencyKey:b.idempotencyKey,reason:b.reason,
   windowMinutes:Number(b.windowMinutes),...(b.position?{position:Number(b.position)}:{})};
 }else if(kind==="module-upload"){
  path="modules";body={...b,operation:"upload",id:b.id||undefined,compatibility:{host:"native-luau",profiles:[b.profile]}};
  delete body.profile;
 }else if(kind==="module-action"){
  path="modules";body={...b,revision:Number(b.revision),expectedRevision:b.expectedRevision?Number(b.expectedRevision):null};
 }else if(kind==="module-metadata"){
  path="modules";body={...b,operation:"metadata",expectedVersion:Number(b.expectedVersion)};
 }else return;
 const save=async()=>{
  const result=await api("/admin/"+path,{body});
  if(kind==="batch-start")selected=result.id;
  if(kind==="adjust"){selected=body.id;offset=0;}
  if(kind==="module-upload")selected=result.result.id;
  await render();
  notice("Changes saved.","success");
 };
 if(kind==="adjust")return confirm(({add:"Add credits?",remove:"Remove credits?",refund:"Refund this build?"})[b.action],
  body.id+" · "+(body.amount>0?"+":"")+body.amount+" credits.",save);
 if(kind==="release-status")return confirm(body.operation==="publish"?"Publish this release?":"Unpublish this release?",
  body.operation==="publish"?"Version "+body.version+" will appear in the public changelog.":"Version "+body.version+" will return to drafts.",save);
 if(kind==="community"&&body.enabled)return confirm("Enable the community invite?","Members can choose to open this invitation in Discord.",save);
 if(kind==="tier")return confirm("Change plan?","Set "+body.id+" to "+body.tier+".",save);
 if(kind==="suspension")return confirm(body.until?"Suspend account?":"Restore account access?",
  body.until?body.id+" will lose access temporarily.":body.id+" will regain access.",save);
 return save();
}
document.addEventListener("click",e=>{
 if(e.target.closest(".skip")){
  e.preventDefault();
  const main=document.querySelector("#main");
  if(main){
   root.classList.remove("menuopen");
   root.querySelector("[data-do='menu'][aria-controls='workspace-menu']")?.setAttribute("aria-expanded","false");
   main.focus();
  }
  return;
 }
 if(root.classList.contains("menuopen")&&e.target.closest("#workspace-menu a[href^='#/']"))closeDrawer();
 const el=e.target.closest("[data-do]");
 if(el){
  if(el.closest(".script-menu"))closeMenu(true);
  void action(el.dataset.do,el.dataset.value,el).catch(notify);
 }
});
function closeDrawer(){
 root.classList.remove("menuopen");
 const toggle=root.querySelector("[data-do='menu'][aria-controls='workspace-menu']");
 toggle?.setAttribute("aria-expanded","false");
 toggle?.focus();
}
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&root.classList.contains("menuopen")&&root.querySelector("#workspace-menu"))closeDrawer();
});
document.addEventListener("submit",e=>{
 const form=e.target.closest("[data-form]");
 if(!form)return;
 e.preventDefault();
 const trigger=e.submitter;
 if(trigger)trigger.disabled=true;
 void submit(form).catch(error=>{
  const status=form.querySelector("[data-form-feedback]");
  if(status)status.textContent=errorText(error);
  else notify(error);
 }).finally(()=>{if(trigger)trigger.disabled=false;});
});
document.addEventListener("input",e=>{if(e.target.id==="filename")edit.name=e.target.value;});
document.addEventListener("change",e=>{
 if(e.target.matches("[data-credit-action]")){
  const refund=e.target.value==="refund",add=e.target.value==="add",form=e.target.form;
  form.querySelector("[data-refund]").hidden=!refund;
  form.elements.buildId.disabled=!refund;
  form.elements.buildId.required=refund;
  form.querySelector("[data-credit-add]").hidden=!add;
  form.elements.addType.disabled=!add;
  form.querySelector("[data-credit-hint]").textContent=refund?"Enter the exact charge for the completed build.":
   add?"Choose how many credits to add to this account.":"Choose how many credits to remove from this account.";
  return;
 }
 if(e.target.matches("[data-module-profile]")){
  const help=e.target.form.querySelector("[data-profile-help]");
  help.textContent=help.dataset[e.target.value.toLowerCase()];
  return;
 }
 const {id,value,checked}=e.target;
 if(id==="sourcefile"){void upload(e.target.files[0]).catch(notify);return;}
 if(!["filename","profile","seed","integrity"].includes(id))return;
 const key=id==="filename"?"name":id;
 edit[key]=id==="integrity"?checked:value;
 if(id==="profile"){
  Object.assign(edit,{integrity:false,seed:2600001});
  void render();
 }
});
for(const event of ["dragover","drop"])document.addEventListener(event,e=>{
 if(!e.target.closest("#dropzone"))return;
 e.preventDefault();
 if(event==="drop")void upload(e.dataTransfer.files[0]).catch(notify);
});
const launchMatch=/^#\/local-access\/([A-Za-z0-9_-]{43})$/.exec(location.hash);
if(launchMatch){
 history.replaceState(null,"","#/signin");
 await api("/auth/local/open",{body:{code:launchMatch[1]}}).catch(notify);
}
function loadSelection(){
 const target=location.hash.split("/")[3];
 if(target&&/^[a-zA-Z0-9_-]{1,96}$/.test(target))selected=target;
}
window.addEventListener("hashchange",()=>{
 dialog.close();root.classList.remove("menuopen");selected="";search="";offset=0;
 const target=location.hash.split("/")[3];
 if(target&&/^[a-zA-Z0-9_-]{1,96}$/.test(target))selected=target;
 window.scrollTo(0,0);void render({focus:true});
});
loadSelection();
void render();
