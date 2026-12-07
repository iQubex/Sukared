import {esc,btn,input,select,kv,link} from "./ui.js";
import {bytes,empty,json,table,title,when} from "./d14-views.js";

const reasons={
 "operator-request":"No additional reason",
 "test-credit":"Test credits",
 "policy-violation":"Policy issue",
 "synthetic-evaluation":"Test evaluation",
 "test-reconciliation":"Test balance correction",
};
const options=labels=>Object.entries(labels).map(([value,label])=>'<option value="'+esc(value)+'">'+esc(label)+'</option>').join("");
const reason=(label="Reason")=>'<label>'+esc(label)+'<select name="reason">'+options(reasons)+'</select></label>';
const button=text=>'<button class="primary" type="submit">'+text+'</button>';
const form=(kind,fields,label)=>'<form class="panel dc-form" data-form="'+kind+'">'+fields+reason()+button(label)+'</form>';
const field=(label,name,value="",attrs="")=>input(label,value,'name="'+name+'" '+attrs);
const text=(name,label)=>'<label>'+label+'<textarea name="'+name+'" required rows="5"></textarea></label>';
const pageNav=(offset,count)=>'<div class="actions">'+(offset>0?btn("Previous","page","secondary",offset-20):"")+
 (count===20?btn("Next","page","secondary",offset+20):"")+'</div>';
const profileList=["Velocity","Balanced","Fortress","Phantom","Custom"];
const advanced=content=>'<details class="panel dc-details"><summary>Advanced details</summary>'+content+'</details>';
const cards=(values,overview=false)=>'<div class="metrics dc-admin-metrics'+(overview?" dc-admin-overview":"")+'">'+Object.entries(values).map(([label,value])=>
 '<div class="panel"><small>'+esc(label)+'</small><strong>'+esc(value??"Unavailable")+'</strong></div>').join("")+'</div>';
const creditActions={add:"Add credits",remove:"Remove credits",refund:"Refund a build"};
const creditEvents={seed:"Initial credits",initial:"Initial credits",daily_allowance:"Daily credits",
 promo:"Promo credits",adjust:"Admin adjustment",refund:"Build refund",reserve:"Build reservation",charge:"Build completed",
 release:"Reservation released",storage_purchase:"Extra storage",payment:"Payment",reward:"Reward credits",legacy25_balance:"Transferred balance"};
const eventName=kind=>creditEvents[kind]??kind.replaceAll("_"," ");
const signed=amount=>amount>0?"+"+amount:String(amount);
const creditLookup=id=>'<form class="dc-inline-form" data-form="lookup">'+
 field("Account","id",id,'required maxlength="96"')+button("View account")+'</form>';
const creditSummary=(account,latest)=>account?kv({Account:account.id,Plan:account.tier,"Available credits":account.available,
 "Latest activity":latest?eventName(latest.kind)+" · "+when(latest.at):"No credit activity yet"}):'<p>Account not found.</p>';
const moduleProfiles={
 Velocity:["Velocity","Use for modules intended for Velocity builds."],
 Balanced:["Balanced","Use for modules intended for the standard Balanced profile."],
 Fortress:["Fortress","Use for modules intended for Fortress builds."],
 Phantom:["Phantom","Choose this only if the module is intended for Phantom builds."],
 Custom:["Custom","Choose this for modules intended for builds using a custom profile."],
};

export async function adminView(page,{api,query,offset,selected,writable,session}){
 const call=(route,params={})=>api("/admin/"+route+(Object.keys(params).length?"?"+new URLSearchParams(params):""));
 const pages={limit:20,offset};
 switch(page){
  case "discord-connection":
   return title("Discord","Check the Discord connection for this account.")+
    '<section class="panel dc-admin-section"><h2>Account connection</h2>'+
    kv({Account:session.account,"Discord connection":session.discordConnected?"Connected":session.production?"Not connected":"Unavailable in local preview"})+
    (session.production&&!session.discordConnected?'<a class="btn primary" href="/auth/discord">Connect Discord</a>':"")+'</section>';
  case "changelog":{
   const {items}=await call("changelog");
   const release=items.find(row=>row.version===selected),isDraft=release?.status==="draft";
   const notes=release?.notes??{};
   const edit=writable&&(!release||isDraft)?'<form class="panel dc-form" data-form="release-save">'+
    '<input type="hidden" name="operation" value="'+(release?"edit":"create")+'">'+
    field("Version","version",release?.version??"",release?'required readonly':'required maxlength="14"')+
    field("Release date","date",release?.date??"",'type="date"')+
    ["New","Improved","Fixed","Security"].map(category=>'<label>'+category+
     '<textarea name="'+category+'" rows="2" maxlength="2880" placeholder="One note per line">'+
     esc(notes[category]?.join("\n")??"")+'</textarea></label>').join("")+button("Save draft")+'</form>':"";
   const locked=/^2\.6(?:\.|$)/.test(release?.version??"");
   const publication=writable&&release&&(!isDraft||!locked)?'<form class="actions" data-form="release-status">'+
    '<input type="hidden" name="version" value="'+esc(release.version)+'">'+
    '<input type="hidden" name="operation" value="'+(isDraft?"publish":"unpublish")+'">'+button(isDraft?"Publish release":"Unpublish release")+'</form>':"";
   return title("Changelog","Create drafts and manage published release notes.")+
    table(["Version","Release date","Status","Action"],items.map(row=>[esc(row.version),esc(row.date??"—"),
     row.status==="draft"?"Draft":"Published",btn("Open release","inspect","secondary",row.version)]))+
    (writable&&release?'<div class="actions">'+btn("Create release","inspect","secondary","")+'</div>':"")+
    (release?'<h2>Version '+esc(release.version)+'</h2>':writable?"<h2>Create release</h2>":"")+
    (locked&&isDraft?'<p>LuaVex 2.6 stays in draft until deployment is approved and verified.</p>':"")+
    edit+(release&&!isDraft?advanced(kv(Object.fromEntries(Object.entries(notes).map(([key,value])=>[key,value.join(" • ")])))):"")+
    publication+(writable&&isDraft?btn("Delete draft","release-delete","secondary",release.version):"");
  }
  case "community":{
   const {settings,authorized,verified}=await call("community");
   return title("Discord Community","Offer an optional invitation to the LuaVex server.")+
    cards({"Connection status":verified?"Verified invite":authorized?"Disabled":"Server not configured"})+
    (writable?'<form class="panel dc-form" data-form="community"><label class="dc-check"><input type="checkbox" name="enabled" '+
     (settings?.enabled?'checked':'')+'> Enable Community Join</label>'+
     field("Server ID","guildId",settings?.guildId??"",'inputmode="numeric" maxlength="20"')+
     field("Invite link","invite",settings?.invite??"",'type="url" maxlength="96"')+button("Save community settings")+'</form>':"");
  }
  case "users":{
   const {items}=await call("users",{...pages,search:query});
   return title("Users","Find accounts and manage access.")+
    '<form class="panel dc-form" data-form="search">'+field("Search accounts","search",query)+button("Search")+"</form>"+
    table(["Account","Plan","Available","Reserved","Status","Details"],items.map(x=>[esc(x.id),esc(x.tier),esc(x.available),
     esc(x.reserved),x.suspended_until>Date.now()?"Suspended":"Active",btn("View account","user-details","secondary",x.id)]))+
    pageNav(offset,items.length)+(writable?form("suspension",field("Account","id",selected,'required maxlength="96"')+
     field("Suspend for minutes (0 to reactivate)","minutes","0",'type="number" min="0" max="1440" required'),"Apply account status"):"");
  }
  case "economy":{
   const {config,ledger,providers}=await call("economy");
   const number=(label,name,value,min=0)=>field(label,name,value,'type="number" step="1" min="'+min+'" required');
   const group=(label,name)=>'<fieldset><legend>'+label+'</legend>'+
    Object.entries(config[name]).map(([key,value])=>number(key,name+"."+key,value,name==="rewardDaily"?0:1)).join("")+"</fieldset>";
   return title("Plan Settings","Set script limits, build prices and daily credits.")+
    advanced(kv({Version:config.version,"Pending credit reservations":ledger.pending,"Completed builds":ledger.completed,
     "Verified rewards":providers.credited,"Work.ink":providers.live.workink,"LootLabs":providers.live.lootlabs}))+
    (writable?form("economy",group("Base script slots","slots")+group("Daily build attempts","daily")+
     number("Free maximum slots","freeMax",config.freeMax,1)+
     field("Extra slot prices (comma-separated)","prices",config.prices.join(", "))+
     group("Credits per build","buildCosts")+number("Initial credits for new accounts","initialCredits",config.initialCredits)+
     number("Daily promotional credit limit per account","promoLimit",config.promoLimit)+
     group("Daily reward limits (0 disables a provider)","rewardDaily")+group("Credits per verified reward","rewardCredits")+
     field("Configuration version","expectedVersion",config.version,"readonly"),"Save economy settings"):
     json(config));
  }
  case "daily-rules":{
   const daily=await call("daily-credits");
   return title("Daily Credit Rules","Set how many credits each plan receives per day.")+
    '<div class="panel">'+kv({"Total issued":daily.totals.credits,
      Allocations:daily.totals.allocations})+'</div>'+
    (writable?form("daily-credits",field("Effective date (UTC)","effectiveDate","",'type="date" required')+
     select("Daily allowance",["Enabled","Disabled"],daily.current.enabled?"Enabled":"Disabled",'name="enabled"')+
     Object.entries(daily.current.rates).map(([plan,amount])=>field(plan+" daily allowance",plan,amount,'type="number" min="0" step="1" required')).join(""),
     "Schedule daily allowance"):"")+
    '<h3>Allowance policies</h3>'+table(["Effective date (UTC)","Status","Free","Premium","Developer","Enterprise"],
     daily.policies.map(policy=>[esc(policy.effectiveDate),policy.enabled?"Enabled":"Disabled",...Object.values(policy.rates).map(esc)]))+
    '<h3>Daily allocation history</h3>'+table(["Date (UTC)","Allocations","Issued credits"],daily.history.map(row=>[
     new Date(row.day).toISOString().slice(0,10),esc(row.allocations),esc(row.credits)]));
  }
  case "storage":{
   const id=selected||"owner";
   const [{storage:v,purchases},health,{config}]=await Promise.all([call("storage",{id}),call("health"),call("economy")]);
   return title("Storage","View account limits, purchased slots and storage prices.")+
    cards({"Purchased slots":health.overview?.purchasedSlots,"Deleted scripts":health.overview?.deletedScripts})+
    '<form class="panel dc-form" data-form="lookup">'+field("Account","id",id,'required maxlength="96"')+button("View storage")+"</form>"+
    '<div class="panel">'+kv({Plan:v.tier,"Storage limit":v.capacity,"Base slots":v.base,"Purchased slots":v.purchased,
     "Saved scripts":v.used,"Storage used":bytes(v.storedBytes),"Storage prices":config.prices.join(" / ")+" credits"})+"</div>"+
    table(["Date","Slots","Credits"],purchases.map(item=>[when(item.at),esc(item.slots),esc(item.price)]))+
    advanced(kv({"Reserved slots":v.reserved,"Source size":bytes(v.sourceBytes),"Protected script size":bytes(v.artifactBytes),
     "Active scripts":v.activeScripts,Disabled:v.disabled,Revisions:v.revisions,"Pending builds":v.pending})+
     table(["Date","Transaction ID"],purchases.map(item=>[when(item.at),esc(item.transactionId)])))+
    (writable?form("tier",field("Account","id",id,'required readonly')+
     select("Plan",["Free","Premium","Developer","Enterprise"],v.tier,'name="tier"'),"Change plan"):"");
  }
  case "credits":
  case "credit-history":
  case "credit-adjust":{
   const id=selected||"member";
   const {account,items}=await call("credits",{id,...(page==="credit-history"?pages:{limit:1,offset:0})});
   const summary='<section class="panel dc-admin-section dc-credit-panel"><h2>Account summary</h2>'+
    creditLookup(id)+creditSummary(account,items[0])+'</section>';
   if(page==="credits")return title("Credit Summary","Check an account’s balance and latest activity.")+summary+
    '<div class="actions">'+link("Credit history","admin/credit-history/"+encodeURIComponent(id),"secondary")+
    (writable&&account?link("Adjust credits","admin/credit-adjust/"+encodeURIComponent(id),"secondary"):"")+'</div>';
   if(page==="credit-history")return title("Credit History","View credits earned, spent or adjusted.")+
    '<section class="panel dc-credit-panel">'+creditLookup(id)+'</section>'+
    table(["Date","Activity","Credits"],items.map(x=>[when(x.at),esc(eventName(x.kind)),esc(signed(x.delta))]),"No credit activity yet.")+
    (items.length?advanced(table(["Date","Transaction reference"],items.map(x=>[when(x.at),esc(x.id)]))):"")+pageNav(offset,items.length);
   return title("Adjust Credits","Review changes before updating an account balance.")+'<div class="dc-credit-adjust-layout">'+summary+
    (writable&&account?'<form class="panel dc-form dc-admin-form dc-credit-panel" data-form="adjust"><h2>Change credits</h2>'+
     '<input type="hidden" name="id" value="'+esc(account.id)+'">'+
     '<div class="dc-admin-field"><label for="credit-edit-action">Action</label><select id="credit-edit-action" name="action" data-credit-action>'+
     options(creditActions)+'</select></div>'+
     field("Amount","amount","1",'type="number" min="1" max="1000" step="1" required aria-describedby="credit-amount-hint"')+
     '<p class="dc-field-hint" id="credit-amount-hint" data-credit-hint>Choose how many credits to add to this account.</p>'+
     '<div data-refund hidden>'+field("Build ID to refund","buildId","",'maxlength="36" disabled')+'</div>'+
     reason("Why are you making this change? (optional)")+
     '<details data-credit-add><summary>Advanced details</summary><label>Credit type<select name="addType">'+
     options({promo:"Promotional credits",adjust:"Manual adjustment"})+'</select></label></details>'+
     '<input type="hidden" name="key" value="'+crypto.randomUUID()+'">'+button("Review changes")+'</form>':"")+'</div>';
  }
  case "builds":{
   const data=selected?await call("builds",{id:selected}):null;
   return title("Builds","Inspect a specific build by ID.")+
    '<form class="panel dc-form" data-form="lookup">'+field("Build ID","id",selected,'required maxlength="36"')+
    button("Find build")+"</form>"+(data?.build?
     '<div class="panel">'+kv({Status:data.build.status,Profile:data.build.profile??"Unavailable"})+"</div>"+advanced(json(data.build)):
     empty(selected?"No build found with this ID.":"Enter a build ID to look up its status."));
  }
  case "sample-generator":
  case "hosted-artifacts":{
   const {items}=await call("batches",pages);
   const batch=selected?await call("batches",{id:selected}):null;
   const hosted=page==="hosted-artifacts";
   return title(hosted?"Hosted Scripts":"Sample Generator",hosted?"Browse hosted samples and control who can retrieve them.":
    "Generate the approved 30-sample batch or a single position from it. 15 standalone and 15 hosted.")+
    (writable&&!hosted?form("batch-start",field("Recipient account","recipient","member",'required maxlength="96"')+
     field("Single sample position (optional)","position","",'type="number" min="1" max="30"')+
     field("Access window (minutes)","windowMinutes","240",'type="number" min="1" max="1440"')+
     '<input type="hidden" name="idempotencyKey" value="'+crypto.randomUUID()+'">',"Start generation"):"")+
    table(["Batch","Status","Samples","Action"],items.map(x=>[esc(x.id),esc(x.status),esc(x.total),
     btn("Open batch","inspect","secondary",x.id)]),hosted?"Hosted samples appear here after a batch has been generated.":"No sample batches yet.")+pageNav(offset,items.length)+
    (batch?'<div class="panel" '+(batch.status==="running"?'data-batch-running':'')+'>'+kv({Batch:batch.id,Status:batch.status,Progress:batch.samples.length+" of "+batch.total})+
     btn("Refresh","refresh","secondary")+(writable&&batch.status==="running"?btn("Cancel batch","cancel-batch","secondary",batch.id):"")+
     "</div>"+table(["Sample","Profile","Output","Status","Artifact","SHA-256"],batch.samples.filter(x=>!hosted||x.mode==="hosted")
     .map(x=>[esc(x.sampleId),esc(x.profile),esc(x.mode),esc(x.status),writable&&x.mode==="hosted"&&x.status==="available"?
      btn("Disable script","revoke","secondary",x.artifactId):esc(x.artifactId),esc(x.artifactSha256)])):"");
  }
  case "runtime-modules":{
   const {items,global}=await call("modules",pages);
   const details=selected?await call("modules",{id:selected}):null;
   const list=table(["Module","Version","Review status",""],items.map(x=>[esc(x.name),esc(x.version),esc(x.validation),
    btn("Open module","inspect","secondary",x.id)]),"No modules have been uploaded.")+pageNav(offset,items.length);
   const profileOptions=profiles=>profiles.map(value=>
    '<label class="dc-module-preset"><input type="radio" name="profile" value="'+value+'" data-module-profile '+
    (value==="Balanced"?"checked":"")+'><span><strong>'+esc(moduleProfiles[value][0])+'</strong>'+
    (moduleProfiles[value][0]===value?"":"<small>"+esc(value)+"</small>")+'</span></label>').join("");
   const profileHelp=Object.entries(moduleProfiles).map(([key,[,message]])=>'data-'+key.toLowerCase()+'="'+esc(message)+'"').join(" ");
   const metadata='<details class="dc-module-options"><summary>Advanced options</summary>'+
    '<h3>Module library metadata</h3><p>These settings apply to the whole module library.</p>'+
    form("module-metadata",field("Library label","label",global.label,'maxlength="96"')+
     field("Expected settings version","expectedVersion",global.version,'type="number" min="0" required'),"Save library settings")+'</details>';
   const upload='<form class="panel dc-form dc-admin-form dc-module-form" data-form="module-upload">'+
    '<h2>Upload a revision</h2><p>Save a new module or update an existing one. Each upload starts in review.</p>'+
    '<fieldset><legend>Basic details</legend>'+field("Name","name","",'required maxlength="100"')+
     field("Version","version","1.0.0",'required maxlength="40" pattern="[0-9]+\\.[0-9]+\\.[0-9]+(-[a-zA-Z0-9.\\-]+)?" title="Use a version like 1.0.0"')+
    field("Description (optional)","description","",'maxlength="512"')+'</fieldset>'+
    '<fieldset><legend>Compatibility</legend><p class="dc-field-hint">Modules are reviewed for the Native Luau host. Select the intended build profile below.</p></fieldset>'+
    '<fieldset><legend>Module source</legend>'+text("source","Luau source")+
    '<p class="dc-field-hint">Paste the source for this revision. Uploading sends it for review.</p></fieldset>'+
    '<fieldset><legend>Build profile</legend><p class="dc-field-hint">This records compatibility. Integrity checks are set by the build’s protection settings.</p>'+
    '<div class="dc-module-presets">'+profileOptions(["Velocity","Balanced","Fortress"])+'</div>'+
    '<p class="dc-field-hint" data-profile-help '+profileHelp+'>'+esc(moduleProfiles.Balanced[1])+'</p>'+
    '<details><summary>Advanced options</summary><div class="dc-module-presets">'+profileOptions(["Phantom","Custom"])+'</div>'+
    field("Existing module ID (optional)","id",selected,'maxlength="96"')+reason()+'</details></fieldset>'+
    '<p class="dc-field-hint">Save the revision for review before approving or activating it.</p>'+
    '<p class="dc-error" data-form-feedback role="status"></p>'+button("Save for review")+'</form>';
   const revisionPanel=details?'<section class="panel dc-admin-section"><h2>Selected module</h2>'+
    kv({Module:selected,"Active profile assignments":details.assignments.length})+
    table(["Revision","Version","Validation","Approval"],details.revisions.map(x=>
     [esc(x.revision),esc(x.version),esc(x.validation),esc(x.approval)]))+
    advanced(table(["Revision","Integrity digest"],details.revisions.map(x=>[esc(x.revision),esc(x.digest)]))+
     table(["Date","Action","Administrator"],details.audit.map(x=>[when(x.at),esc(x.action),esc(x.actor)])))+'</section>':"";
   const actions=writable&&details?form("module-action",'<h2>Manage a revision</h2>'+
    field("Module ID","id",selected,'required readonly')+
    field("Revision","revision",details.revisions[0]?.revision??1,'type="number" min="1" required')+
    '<label>What do you want to do?<select name="operation">'+options({review:"Record a review",approve:"Approve revision",
     activate:"Make revision active",disable:"Disable revision",rollback:"Restore an earlier revision"})+'</select></label>'+
    select("Review result",["valid","invalid"],"valid",'name="validation"')+
    select("Build profile",profileList,"Balanced",'name="profile"')+
    '<details><summary>Advanced details</summary>'+field("Expected active revision (blank if none)","expectedRevision","",'type="number" min="1"')+'</details>',
    "Save revision change"):"";
   return title("Modules","Modules are reusable Luau components that can be reviewed before use with a build profile.")+
    '<div class="dc-module-layout"><div><section class="panel dc-admin-section"><h2>Module library</h2>'+list+
    (writable?metadata:"")+'</section>'+revisionPanel+actions+'</div>'+(writable?upload:"")+'</div>';
  }
  case "reward-providers":{
   const health=await call("reward-health");
   return title("Reward Providers","Review services that can award credits after a verified task.")+
    '<div class="panel">'+kv({LootLabs:health.live.lootlabs,"Work.ink":health.live.workink,
     "LootLabs test postbacks":health.lootLabsSyntheticPostbacks?"Enabled":"Disabled",
     "Default provider":health.defaultProvider??"None",Pending:health.pending,Verified:health.credited,Rejected:health.rejected})+
    '<p><a href="#/admin/economy">Open reward settings</a></p></div>';
  }
  case "audit-logs":{
   const {items}=await call("audit",pages);
   return title("Audit logs","See who made a change, when it happened and what it affected.")+
    table(["Date","Actor","Operation","Target","Outcome","Reason"],items.map(x=>[
     when(x.at),esc(x.actor),esc(x.operation),esc(x.target),esc(x.result),esc(x.reason)]),"No administrative actions recorded.")+pageNav(offset,items.length);
  }
  case "settings":
   return title("General Settings","Manage plan settings and review operational tools.")+
    '<div class="panel"><h2>General settings</h2><p>Environment settings are managed by the server operator.</p>'+
    '<div class="actions">'+link("Plan settings","admin/economy","secondary")+link("Changelog","admin/changelog","secondary")+
    link("Discord Community","admin/community","secondary")+'</div></div>'+
    '<div class="panel"><h2>Maintenance and backups</h2><p>Maintenance and restore run on the server.</p>'+
    link("Server status","admin/system-health","secondary")+'</div>'+
    advanced(link("Audit logs","admin/audit-logs","secondary")+link("Modules","admin/runtime-modules","secondary"));
  default:{
   const [data,ready]=await Promise.all([call("health"),api("/health").catch(()=>null)]);
   const status=ready?"Ready":"Unavailable";
   const {disk,overview,process:usage}=data;
   if(page==="system-health"){
    const used=disk?.totalBytes>0?bytes(disk.totalBytes-disk.availableBytes)+" / "+bytes(disk.totalBytes):"Unavailable";
    return title("Server","Activity and resource usage for this environment.")+
     cards({"Server status":status,"Active jobs":data.queue.active,"Waiting jobs":data.queue.pending,
      "Average process CPU":Number.isFinite(usage?.cpuAveragePercent)?usage.cpuAveragePercent.toFixed(1)+"%":null,
      "Process memory":bytes(usage?.rssBytes),"Disk usage":used})+
     '<div class="actions">'+link("View audit logs","admin/audit-logs","secondary")+'</div>'+
     '<h2>Error history</h2>'+table(["Date","HTTP status","Error"],(data.errors??[]).map(row=>[when(row.at),esc(row.status),
     '<details><summary>Server error</summary>'+esc(row.code)+'</details>']),"No server errors recorded since startup.")+
     advanced(kv({"Pending reservations":data.ledger.pending,"Completed builds":data.ledger.completed,
     "Pending source cleanup":data.ledger.sourcePurgePending,"Active batch":data.activeBatch??"None"}));
   }
   return title("Admin overview","Users, scripts and server activity.")+
    cards({"Total users":overview?.users,"Accounts with access":overview?.enabledUsers,"Total scripts":overview?.scripts,
     "Builds today (UTC)":overview?.buildsToday,"Server status":status,"Storage used":bytes(data.ledger.bytes+data.ledger.sourceBytes)},true)+
    '<div class="actions">'+link("Manage users","admin/users","primary")+link("Credit history","admin/credit-history","secondary")+'</div>';
  }
 }
}
