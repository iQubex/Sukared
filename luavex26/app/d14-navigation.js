import {esc,icon} from "./ui.js";

const groups={
 studio:[["More","settings",["credits","build-history","upgrade","docs"]]],
};
const adminGroups={
 credits:{label:"Credits",items:[["Summary","credits"],["Credit History","credit-history"],["Adjust Credits","credit-adjust"],["Daily Rules","daily-rules"]]},
 settings:{label:"Settings",items:[["General","settings"],["Discord","discord-connection"],["Community","community"]],
  related:["economy","changelog"]},
 advanced:{label:"Advanced",items:[["Builds","builds"],["Modules","runtime-modules"],["Hosted Scripts","hosted-artifacts"],
  ["Reward Providers","reward-providers"],["Audit Logs","audit-logs"],["Tools","sample-generator"]]},
};
const primary={
 studio:["overview","obfuscate","my-scripts","daily-credits","storage","changelog","community","settings"],
 admin:["overview","users","credits","storage","system-health","settings","advanced"],
};
const icons={overview:"overview",obfuscate:"obfuscator","my-scripts":"scripts","build-history":"history",storage:"storage",
 "daily-credits":"credits",credits:"wallet",settings:"settings",upgrade:"purchase",docs:"docs",users:"users",builds:"compiler",
 "runtime-modules":"modules",economy:"settings","reward-providers":"credits","sample-generator":"samples","hosted-artifacts":"artifacts",
 "audit-logs":"audit","system-health":"health",changelog:"history",community:"users",advanced:"settings",
 "credit-history":"history","credit-adjust":"update","daily-rules":"credits","discord-connection":"discord"};
const adminParent=page=>Object.entries(adminGroups).find(([,group])=>
 group.items.some(([,key])=>key===page)||group.related?.includes(page));
export function adminBreadcrumb(page){
 const entry=adminParent(page);
 if(!entry)return "";
 const [,group]=entry;
 return '<p class="dc-admin-breadcrumb">'+esc(group.label)+' <span aria-hidden="true">/</span> '+
  esc(group.items.find(([,key])=>key===page)?.[0]??"General")+'</p>';
}
let preferences={};
try{preferences=JSON.parse(localStorage.getItem("lvx-nav-d14")??"{}")??{};}catch{}
if(typeof preferences!=="object"||Array.isArray(preferences))preferences={};
let lastRoute;
let adminExpanded;
function disclosure(button,expanded){
 button.setAttribute("aria-expanded",String(expanded));
 const group=document.getElementById(button.getAttribute("aria-controls"));
 group.inert=!expanded;
 group.dataset.expanded=String(expanded);
}
export function toggleGroup(button){
 const expanded=button.getAttribute("aria-expanded")!=="true";
 if(button.dataset.adminGroup){
  adminExpanded=expanded?button.dataset.adminGroup:undefined;
  for(const parent of button.closest("nav").querySelectorAll("[data-admin-group]"))
   disclosure(parent,parent.dataset.adminGroup===adminExpanded);
  return;
 }
 disclosure(button,expanded);
 preferences[button.dataset.value]=expanded;
 try{localStorage.setItem("lvx-nav-d14",JSON.stringify(preferences));}catch{}
}
export function navigation(area,page,pages,selected){
 const current=page==="script"?"my-scripts":page,
  route=area+"/"+page,changed=route!==lastRoute;
 lastRoute=route;
 const byKey=new Map(pages.map(([label,key])=>[key,label]));
 const entry=key=>byKey.has(key)?'<a class="'+(current===key?'current':'')+'" '+(current===key?'aria-current="page" ':'')+
  'href="#/'+area+'/'+key+'">'+icon(icons[key])+esc(byKey.get(key))+'</a>':'';
 if(area==="admin"){
  const parent=adminParent(page)?.[0];
  if(changed)adminExpanded=parent;
  return primary.admin.map(key=>{
   const config=adminGroups[key];
   if(!config)return entry(key);
   const open=adminExpanded===key,id="nav-admin-"+key;
   return '<div class="nav-group"><button type="button" class="nav-toggle '+(parent===key?'parent-current':'')+
    '" data-do="nav-group" data-admin-group="'+key+'" aria-expanded="'+open+'" aria-controls="'+id+'">'+icon(icons[key])+
    '<span>'+esc(config.label)+'</span>'+icon("chevron-right")+'</button><div class="nav-children" id="'+id+
    '" data-expanded="'+open+'" '+(open?'':'inert')+'><div>'+config.items.map(([label,route])=>{
     const account=key==="credits"&&parent==="credits"&&page!=="daily-rules"&&route!=="daily-rules"&&selected?
      "/"+encodeURIComponent(selected):"";
     return '<a class="'+(page===route?'current':'')+'" '+(page===route?'aria-current="page" ':'')+
      'href="#/admin/'+route+account+'">'+icon(route==="credits"?"overview":icons[route])+esc(label)+'</a>';
    }).join("")+'</div></div></div>';
  }).join("");
 }
 return primary[area].map(entry).join("")+groups[area].map(([label,symbol,children],index)=>{
  if(!children.some(key=>byKey.has(key)))return "";
  const key=area+"-"+index,id="nav-"+key;
  if(changed&&children.includes(current))preferences[key]=true;
  const open=preferences[key]===true;
  return '<div class="nav-group"><button type="button" class="nav-toggle" data-do="nav-group" data-value="'+key+
   '" aria-expanded="'+open+'" aria-controls="'+id+'">'+icon(symbol)+'<span>'+esc(label)+'</span>'+icon("chevron-right")+
   '</button><div class="nav-children" id="'+id+'" data-expanded="'+open+'" '+(open?'':'inert')+
   '><div>'+children.map(entry).join("")+'</div></div></div>';
 }).join("");
}

let menu,anchor;
export function closeMenu(restore=false){
 menu?.remove();menu=null;
 anchor?.setAttribute("aria-expanded","false");
 if(restore)anchor?.focus({preventScroll:true});
 anchor=null;
}
export function openMenu(trigger,actions){
 if(anchor===trigger){closeMenu(true);return;}
 closeMenu();
 anchor=trigger;
 anchor.setAttribute("aria-expanded","true");
 menu=document.createElement("div");
 menu.className="script-menu";
 menu.setAttribute("role","menu");
 menu.setAttribute("aria-label","Script actions");
 menu.innerHTML=actions.map(([label,action,symbol,value,danger])=>'<button type="button" role="menuitem" tabindex="-1" class="'+
  (danger?'script-danger':'')+'" data-do="'+action+'" data-value="'+esc(value??"")+'">'+icon(symbol)+esc(label)+'</button>').join("");
 document.body.append(menu);
 positionMenu();
 menu.querySelector("button")?.focus({preventScroll:true});
}
function positionMenu(){
 if(!menu||!anchor)return;
 const rect=anchor.getBoundingClientRect();
 menu.style.left=Math.max(8,Math.min(rect.right-menu.offsetWidth,innerWidth-menu.offsetWidth-8))+"px";
 menu.style.top=Math.max(8,Math.min(rect.bottom+5,innerHeight-menu.offsetHeight-8))+"px";
}
document.addEventListener("pointerdown",event=>{
 if(menu&&!menu.contains(event.target)&&!anchor.contains(event.target))closeMenu();
});
document.addEventListener("keydown",event=>{
 if(!menu)return;
 if(event.key==="Escape"){event.preventDefault();closeMenu(true);return;}
 if(event.key==="Tab"){closeMenu(true);return;}
 if(!["ArrowDown","ArrowUp","Home","End"].includes(event.key))return;
 event.preventDefault();
 const items=[...menu.querySelectorAll("button")],i=items.indexOf(document.activeElement);
 const n=event.key==="Home"?0:event.key==="End"?items.length-1:(i+(event.key==="ArrowDown"?1:-1)+items.length)%items.length;
 items[n]?.focus();
});
window.addEventListener("resize",positionMenu);
window.addEventListener("scroll",event=>{if(!menu?.contains(event.target))positionMenu();},true);
