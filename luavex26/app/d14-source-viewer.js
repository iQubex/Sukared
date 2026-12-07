import {btn,esc,icon,kv,link} from "./ui.js";
import {empty,table,title,when} from "./d14-views.js";
const path=(script,revision,tab)=>"studio/script/"+script+"/"+revision+"/"+tab;
export const scriptPath=path;
export const available=row=>!row.revoked&&row.accessUntil>Date.now();
export const revisionState=row=>row.revoked?"Disabled":row.accessUntil<=Date.now()?"Access expired":"Available";
const missing="Original source is unavailable for this revision.";

export function scriptMenu(row){
 const actions=[];
 if(row.inputAvailable)actions.push(["View Input","script-input","input",row.id]);
 if(row.state==="retained"&&!row.revoked&&row.retention!=="expired"){
  actions.push(["View Output","script-output","output",row.id],["Copy Script","script-copy","copy",row.id],
   ["Download Script","script-download","download",row.id]);
 }
 actions.push(["Rename","script-rename","rename",row.id]);
 if(row.state==="retained")actions.push(["Update Script","script-update","update",row.id]);
 actions.push(["History","script-history","history",row.id]);
 if(row.state==="retained")actions.push(["Disable","script-disable","disable",row.id,true]);
 actions.push(["Delete","script-delete","delete",row.id,true]);
 return actions;
}

export function viewerMarkup({script,items,revision,tab,data}){
 const current=revision.id===script.buildId;
 const status=script.state==="disabled"?"Disabled":revisionState(revision);
 const base="studio/script/"+script.id+"/"+revision.id+"/";
 let body;
 if(tab==="history"){
  body=table(["Revision","Build date","Profile","Status","Input","Output"],items.map(row=>[
   esc(row.revision),when(row.created),esc(row.profile),revisionState(row),
   row.inputAvailable?link("View Input",path(script.id,row.id,"input"),"secondary"):esc(missing),
   available(row)?link("View Output",path(script.id,row.id,"output"),"secondary")+
    btn("Download Script","history-download","secondary",row.id):"Unavailable"
  ]));
 }else if(tab==="details"){
  body='<div class="panel">'+kv({"Script ID":script.id,Profile:revision.profile,Created:when(script.created),
   Updated:when(script.updated),Revision:revision.revision,Status:status,"Source bytes":revision.sourceBytes??"Unavailable",
   "Artifact bytes":revision.artifactBytes})+'</div>';
 }else if(!data){
  body=empty(tab==="input"?missing:"Output is unavailable for this revision.");
 }else{
  body='<div class="panel code-panel"><div class="actions">'+
   btn(tab==="input"?"Copy Input":"Copy Script","viewer-copy","secondary")+
   btn(tab==="input"?"Download Input":"Download Script","viewer-download","secondary")+
   (tab==="output"?btn("Download manifest","viewer-manifest","secondary"):"")+
   (tab==="input"&&script.state==="retained"?btn("Edit Script","viewer-edit","primary"):"")+
   '</div><div class="source-viewer" id="source-viewer"></div></div>';
 }
 return title(script.name,"Revision "+revision.revision+(current?" · Current":""))+
  '<div class="actions">'+link("My Scripts","studio/my-scripts","secondary")+link("History",base+"history","secondary")+'</div>'+
  '<nav class="viewer-tabs" aria-label="Script tabs">'+
  [["Input","input"],["Output","output"],["Details","details"]].map(([label,key])=>
   '<a href="#/'+base+key+'" '+(tab===key?'aria-current="page"':'')+'>'+icon(key==="details"?"scripts":key)+label+'</a>').join("")+
  '</nav>'+body;
}
