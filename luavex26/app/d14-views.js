import {esc,btn,link,select,input,date,kv,heading,icon} from "./ui.js";

export const profiles={
 Velocity:"A compact preset for small, frequent builds.",
 Balanced:"The default for everyday Luau projects.",
 Fortress:"Use the release preset, with optional extra integrity checks.",
 Phantom:"Choose this profile for larger scripts. Advanced settings are optional.",
 Custom:"Adjust the available build settings yourself.",
};
export const brand='<a href="#/" class="brand dc-brand" aria-label="LuaVex home"><span class="dc-mark"><img src="./assets/logo-mark.png" alt="" width="34" height="23"></span><img class="dc-wordmark" src="./assets/logo-wordmark.png" width="95" height="24" alt="LuaVex"></a>';
export const title=(name,desc="")=>heading("",name,desc);
export const empty=(message)=>'<div class="panel dc-empty">'+esc(message)+'</div>';
export const bytes=value=>!Number.isFinite(value)||value<0?"Unavailable":value<1024?value+" B":
 value<1048576?(value/1024).toFixed(1)+" KiB":value<1073741824?(value/1048576).toFixed(1)+" MiB":(value/1073741824).toFixed(1)+" GiB";
export function table(labels,rows,emptyText="No records."){
 if(!rows.length)return empty(emptyText);
 return '<div class="panel dc-table" tabindex="0" role="region" aria-label="Records"><table><thead><tr>'+
  labels.map(label=>'<th scope="col">'+esc(label)+'</th>').join("")+"</tr></thead><tbody>"+
  rows.map(row=>"<tr>"+row.map(cell=>"<td>"+cell+"</td>").join("")+"</tr>").join("")+"</tbody></table></div>";
}
export const json=(detail)=>"<pre class='dc-json'>"+esc(JSON.stringify(detail,null,2))+"</pre>";
export const when=value=>value?date(value):"—";
export const nav=()=>'<header class="top">'+brand+
 '<nav class="navlinks" aria-label="Public navigation">'+
 [["Home",""],["Features","features"],["Documentation","docs"],["Pricing","pricing"],["Status","status"],["Discord","discord"]]
 .map(([label,path])=>link(label,path)).join("")+
 '</nav><div class="navactions">'+link("Sign in","signin","signin")+link("Get started","studio","primary")+
 btn("Menu","menu","secondary mobile")+'</div></header>';
export const landing=()=>'<section class="hero dc-hero"><canvas data-scene="hero" aria-hidden="true"></canvas>'+
 '<div class="herocopy"><h1>Your code.<br><b>Your control.</b></h1><p>Protect, manage and distribute your Luau scripts.</p>'+
 '<div class="actions">'+link("Get started","studio","primary")+link("Explore LuaVex","features","secondary")+'</div></div>'+
 '<div class="dc-planet" aria-hidden="true"><img src="./assets/ringed-planet-still.png" width="500" height="500" alt=""></div></section>'+
 '<section id="features" class="section dc-features"><h2>From source to release.</h2><div class="dc-feature-grid">'+
 [["Obfuscate your scripts","Paste Luau code or upload a file and choose a profile."],
  ["Manage your scripts","Find, update and organize your scripts in one place."],
  ["Daily credits","Your plan automatically adds credits for builds and extra storage."],
  ["Control script access","Disable a script when it should no longer be delivered."]]
 .map(([name,text])=>"<article><h3>"+name+"</h3><p>"+text+"</p></article>").join("")+"</div></section>";
export const auth=(session,failed=false)=>session.production||failed?
 '<section class="auth panel dc-auth">'+title("Sign in","Connect your Discord account to access LuaVex.")+
 (failed?'<p role="alert">Discord sign-in did not complete. Please try again.</p>':"")+
 '<a class="primary btn" href="/auth/discord">Continue with Discord</a></section>':
 '<section class="auth panel dc-auth">'+title("Sign in","Local development account")+
 (session.operator?'<div class="actions">'+
 [["Free account","owner"],["Premium account","member"],["Administrator","admin"],["Auditor","auditor"]]
 .map(([label,id])=>btn(label,"local-account","secondary",id)).join("")+'</div>':
 '<p>Open LuaVex with the Windows launcher to choose a local account.</p><details><summary>Use a test code</summary>'+
 '<form data-form="login">'+input("One-time test code","",'name="code" type="password" required maxlength="43" autocomplete="off"')+
 '<button class="primary" type="submit">Sign in</button></form></details>')+
 '<p class="muted">Discord sign-in is unavailable in this local environment.</p></section>';

export function pricing(tiers){
 return title("Pricing","Compare available plans.")+
 (tiers?table(["Plan","Script slots","Source limit","Storage"],Object.entries(tiers).map(([name,t])=>
 [esc(name),esc(t.slots),esc(t.sourceKiB)+" KiB",esc(t.storageMiB)+" MiB"])):
 empty("Plan details are currently unavailable."));
}
export const docs=()=>title("Documentation","How it works")+
 '<section class="panel dc-doc"><h2>Obfuscate a script</h2><p>Give the script a name, paste or upload Luau, choose a profile and select Obfuscate.</p>'+
 '<h2>Manage your scripts</h2><p>Find, update, disable or delete saved scripts. Edit the saved input or submit a replacement source to make a new revision.</p>'+
 '<h2>Run a script</h2><p>Script execution requires a supported, authorized host. Roblox client and Studio are unverified.</p>'+
 '<h2>Credits</h2><p>Credits cover builds and extra storage. Failed builds release reserved credits.</p></section>';
export function providers(offer,started,lootLabsStarted){
 const active=offer?.enabled===true&&offer.provider==="workink"&&offer.link==="https://work.ink/3dsU/luavex-credits";
 const loot=offer?.lootlabs?.synthetic===true&&offer.lootlabs.enabled?offer.lootlabs:null;
 return title("Earn credits")+((active||loot)?'<p>Shared UTC daily limits: 10 completions and 50 credits. Individual providers may have lower limits.</p>':'')+
  '<div class="dc-feature-grid"><article class="panel"><h3>Work.ink</h3>'+
  (active?'<p>Earn '+esc(offer.credits)+' credits per verified completion.</p>'+
   (started?'<p>Complete the task on Work.ink, then paste your completion token here.</p>'+
    '<a class="btn" href="'+esc(offer.link)+'" target="_blank" rel="noopener noreferrer">Open Work.ink</a>'+
    '<form method="post" action="/api/rewards/redeem" data-form="reward-redeem"><label>Completion token <input type="password" name="token" required maxlength="36" autocomplete="off" spellcheck="false"></label>'+
    '<button class="primary" type="submit">Redeem credits</button></form>':
    '<form data-form="reward-start"><button class="primary" type="submit">Start reward</button></form>'):
   '<p>Rewards are currently unavailable.</p>')+'</article>'+
  '<article class="panel"><h3>LootLabs</h3>'+
  (loot?'<p>Local callback test. Ad traffic is disabled.</p>'+
   (lootLabsStarted?'<form data-form="lootlabs-status"><button class="primary" type="submit">Check reward status</button></form>':
    '<form data-form="lootlabs-start"><button class="primary" type="submit">Start test reward</button></form>'):
   '<p>Rewards are unavailable pending verified LootLabs postbacks.</p>')+'</article></div>';
}
export const state=(ready)=>title("Service status","Local staging readiness.")+
 (ready?'<div class="panel">'+kv({"Staging gateway":"Reachable","Compiler queue":ready.workers?.pending??"Unknown",
  "Active compiler workers":ready.workers?.active??"Unknown","Roblox client":"Not verified","Public release":"Not approved"})+"</div>":
 empty("Staging readiness could not be confirmed."));

export function overview(account,items,community){
 return title("Dashboard","Your account and recent builds.")+
 '<div class="metrics">'+[["Available credits",account.available],["Reserved",account.reserved],
  ["Completed builds",account.completed],["Plan",account.tier]]
  .map(([name,value])=>'<div class="panel"><small>'+esc(name)+'</small><strong>'+esc(value)+'</strong></div>').join("")+
 '</div><div class="actions">'+link("Obfuscate","studio/obfuscate","primary")+link("My Scripts","studio/my-scripts","secondary")+
 '</div>'+(community?.enabled?'<div class="panel dc-community"><h2>'+esc(community.name)+'</h2>'+
  '<p>Joining the community is optional.</p>'+link("View Discord invitation","studio/community","secondary")+'</div>':"")+
 '<h2>Recent builds</h2>'+history(items.slice(0,5),false);
}
export function history(items,hosted){
 return table(["Profile","Date","Status","Details",...(hosted?["Access","Download"]:[])],
  items.map(row=>{
   const expired=row.accessUntil&&row.accessUntil<=Date.now();
   const status=row.revoked?"Disabled":row.mode==="hosted"&&expired?"Expired":({released:"Failed",complete:"Complete",pending:"In progress"}[row.status]??row.status);
   return [esc(row.profile??"—"),when(row.created),esc(status),'<details><summary>Build details</summary>'+esc(row.id)+'</details>',...(hosted?[
    "Account-bound · "+when(row.accessUntil),row.revoked||expired||row.status!=="complete"?"—":
     btn("Download","bootstrap","secondary",row.id)]:[])];
  }),"Your recent builds will appear here.");
}
export function credits(account,items){
 return title("Credit history","See how credits were added or spent.")+
 '<div class="panel">'+kv({Available:account.available,Reserved:account.reserved??"—"})+'</div>'+
 table(["Date","Type","Credit change"],items.map(x=>[when(x.at),esc(x.kind.replaceAll("_"," ")),esc(x.delta)]),"No credit activity yet.");
}
export function changelog({current,items}){
 return title("Changelog","What’s new in LuaVex.")+
 (items.length?'<div class="dc-timeline">'+items.map(row=>
  '<article class="panel"><div class="dc-release-heading"><h2>LuaVex '+esc(row.version)+'</h2>'+
  (row.version===current?'<span class="dc-current">Current</span>':'')+'</div>'+
  (row.date?'<time datetime="'+esc(row.date)+'">'+esc(row.date)+'</time>':'<p class="muted">Release date unavailable</p>')+
  ["New","Improved","Fixed","Security"].filter(category=>row.notes[category]?.length).map(category=>
   '<section><h3>'+category+'</h3><ul>'+row.notes[category].map(note=>'<li>'+esc(note)+'</li>').join("")+'</ul></section>').join("")+
  '</article>').join("")+'</div>':empty("Published releases will appear here."));
}
export function community(settings){
 return title("Join Discord","Community membership is optional.")+
 '<div class="panel dc-community">'+(settings.enabled?
  (settings.icon?'<img src="'+esc(settings.icon)+'" width="48" height="48" alt="">':'')+
  '<h2>'+esc(settings.name)+'</h2><p>Open the invite in Discord and choose whether to join. Signing in to LuaVex only shares your Discord identity.</p>'+
  '<div class="actions"><a class="btn primary" target="_blank" rel="noopener noreferrer" href="'+esc(settings.invite)+'">Join LuaVex Discord Server</a>'+
  link("Continue without joining","studio","secondary")+'</div>':
  '<h2>LuaVex Discord</h2><p>There’s no verified invite configured for this environment.</p>'+
  link("Continue without joining","studio","secondary"))+'</div>';
}
export function dailyCredits(account,items){
 const next=account.nextAllocation?new Date(account.nextAllocation).toISOString().slice(0,10)+" at 00:00 UTC":"No allocation currently scheduled";
 const labels={daily_allowance:"Daily allowance",initial:"Starting credits",promo:"Promotional credits",
  storage_purchase:"Storage purchase",reserve:"Build reservation",charge:"Build completed",release:"Reservation released"};
 return title("Daily Credits","Unused credits accumulate automatically and never expire.")+
  '<div class="panel">'+kv({"Current balance":account.available,"Account plan":account.tier,
   "Daily allowance":account.dailyAllowance,"Next daily allocation":next,"Total daily credits earned":account.totalDailyCredits})+'</div>'+
  '<h2>Credit history</h2>'+table(["Date","Type","Credit change"],items.map(entry=>[
   entry.kind==="daily_allowance"?new Date(entry.at).toISOString().slice(0,10)+" UTC":when(entry.at),
   esc(labels[entry.kind]??entry.kind.replaceAll("_"," ")),esc(entry.delta>0?"+"+entry.delta:entry.delta)]));
}
export function workspace(edit,space){
 const {profile}=edit;
 const advanced=["Fortress","Phantom","Custom"].includes(profile);
 return title("Obfuscate",edit.scriptId?"Update your saved script.":"Paste or upload a Luau script to get started.")+
 '<div class="workgrid dc-workgrid"><div><div class="panel editorpanel" id="dropzone"><div class="bar">Source editor <code>LUAU</code></div>'+
 '<div class="toolbar"><label class="filebtn">'+icon("upload")+'Upload <input type="file" accept=".lua,.luau" id="sourcefile"></label>'+
 btn("Copy source","source-copy","bare")+btn("Download source","source-download","bare")+'</div>'+
 '<div class="monacobox"><div id="monaco"></div></div><div class="instrumentfoot"><span>Drop a .lua or .luau file</span><span>Ctrl + Enter to build</span></div></div>'+
 '<div class="panel" id="result" aria-live="polite"></div></div><aside class="panel config"><h2>Build settings</h2>'+
 input("Script name",edit.name,'id="filename" maxlength="80"')+
 select("Protection profile",Object.keys(profiles),profile,'id="profile"')+"<p>"+esc(profiles[profile])+"</p>"+
 (advanced?'<details><summary>Advanced settings</summary>'+
 input("Seed",edit.seed,'type="number" min="0" max="4294967295" id="seed"')+
 '<label class="dc-check"><input type="checkbox" id="integrity" '+(edit.integrity?'checked':'')+'> Additional runtime integrity</label>'+
 "</details>":"")+
 '<p class="muted">Saved scripts retain your original source privately so you can view and edit it later.</p>'+
 '<p>Credit cost · <strong>'+esc(space.buildCosts[profile])+'</strong></p><p id="workspace-storage">'+
 space.used+' / '+space.capacity+' scripts</p>'+link("View storage","studio/storage","secondary")+
 '<div class="actions">'+btn(edit.scriptId?"Update script":"Obfuscate","build","primary")+btn("Cancel","cancel-build","secondary")+"</div></aside></div>";
}

export const storage=(v)=>title("Storage")+
 '<div class="panel">'+kv({"Plan":v.tier,"Saved scripts":v.used+" / "+v.capacity,"Available slots":v.available,
  "Reserved slots":v.reserved,"Extra slots":v.purchased,"Maximum capacity":v.max,"Available credits":v.credits,
  "Stored bytes":v.storedBytes,"Source bytes":v.sourceBytes,"Artifact bytes":v.artifactBytes})+'</div>'+
 (v.overCapacity?empty("Your scripts exceed your current plan. You can manage them, but new scripts need a free slot."):"")+
 '<div class="panel"><h2>Additional script slot</h2>'+
 (v.next?'<p>'+esc(v.next.price)+' Credits</p>'+btn("Purchase storage","buy-storage","primary"):
  '<p>'+esc(v.tier==="Free"?"You have reached the maximum capacity.":"Slot purchases are available on the Free plan.")+'</p>')+"</div>";

export const scriptList=(items,search,space)=>title("My Scripts")+
 '<div class="actions">'+btn("New script","new-script","primary")+link("View storage","studio/storage","secondary")+
 '<span>'+space.used+' / '+space.capacity+' scripts</span></div>'+
 '<form class="script-search" data-form="script-search"><label>'+icon("search")+
 '<input aria-label="Search scripts" placeholder="Search scripts" name="search" maxlength="80" value="'+esc(search)+'"></label>'+
 '<button class="secondary" type="submit">Search</button></form>'+
 (items.length?table(["Name","Profile","Updated","Status","Revisions","Actions"],items.map(r=>[
  link(r.name,"studio/script/"+r.id+"/"+r.buildId+"/details"),esc(r.profile??"—"),when(r.updated),
  r.state==="disabled"||r.revoked?"Disabled":r.retention==="expired"?"Access expired":"Available",esc(r.revisionCount),
  '<button type="button" class="secondary script-more" aria-label="More Actions" aria-haspopup="menu" aria-expanded="false"'+
   ' data-do="script-menu" data-value="'+esc(r.id)+'">'+icon("more",20)+'</button>'])):
  empty(search?"No scripts match your search.":"Your saved scripts will appear here."));
