
"use strict";
const $ = id => document.getElementById(id);
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const icons = {
 equipo:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m0-14a3 3 0 0 1 0 6m2 3a5 5 0 0 1 4 5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18"/>',
 panel:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 tareas:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m7 9 1 1 2-3m3 2h4M7 15h3m3 0h4"/>',
 revision:'<path d="M9 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m8 14 3 3 5-6"/>',
 entrega:'<path d="M7 21V3m0 1c4-3 6 2 11 0v9c-5 2-7-3-11 0"/>',
 historial:'<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l3 2"/>',
 ayuda:'<circle cx="12" cy="12" r="9"/><path d="M9.8 9a2.3 2.3 0 1 1 3.5 2.1c-1.1.6-1.3 1.2-1.3 2.4M12 17h.01"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',plus:'<path d="M12 5v14M5 12h14"/>',
 todo:'<circle cx="12" cy="12" r="8"/>',progress:'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
 review:'<path d="M2 12s3.7-7 10-7 10 7 10 7-3.7 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="2.4"/>',
 done:'<circle cx="12" cy="12" r="8"/><path d="m8 12 3 3 5-6"/>',
 file:'<path d="M13 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9Zm0 0v6h6M8 13h8m-8 4h5"/>',
 back:'<path d="m14 6-6 6 6 6"/>',edit:'<path d="m4 16 12-12 4 4L8 20l-5 1zM14 6l4 4"/>'
};
const icon = name => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${icons[name]||""}</svg>`;
const names={equipo:"Equipo",panel:"Panel del proyecto",tareas:"Actividades",revision:"Revisiones",entrega:"Entrega final",historial:"Historial",ayuda:"Ayuda",crear:"Crear actividad",actividad:"Detalle de actividad",editar:"Editar actividad"};

const labels={todo:"Pendiente",progress:"En desarrollo",review:"En revisión",done:"Aprobada"};
const plural={todo:"Pendientes",progress:"En desarrollo",review:"En revisión",done:"Aprobadas"};

const dateFormat=new Intl.DateTimeFormat("es-CL",{day:"numeric",month:"short",year:"numeric"});
const timeFormat=new Intl.DateTimeFormat("es-CL",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
function dateISO(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}

const showDate=s=>dateFormat.format(new Date(s+"T12:00:00"));
function avatar(n){if(!n)return "";const i=Math.max(0,members.indexOf(n))%4;return `<span class="avatar a${i}" aria-hidden="true">${escapeHTML(n.split(" ").slice(0,2).map(w=>w[0]).join(""))}</span>`}
function pill(s){return `<span class="pill ${s}">${labels[s]}</span>`}
function statusIcon(s){return `<span class="status-icon ${s}">${icon(s)}</span>`}
function button(to,label,style="light",glyph=""){return `<a href="#${to}" class="btn ${style}">${glyph?icon(glyph):""}${label}</a>`}


const key="groupflow.espacio.v4";
let events=[],members=[],projectName="",workspaceId=crypto.randomUUID(),storageOK=true;
let tasks=[],ready=false;
function useWorkspace(data){
 events=data.events;members=data.members;projectName=data.name;workspaceId=data.id;
}
function writeWorkspace(changes){
 const state={id:workspaceId,events,members,name:projectName,...changes};
 if(storageOK)localStorage.setItem(key,JSON.stringify(state));
 useWorkspace(state);project();
}
try{
 const saved=localStorage.getItem(key);
 if(saved)useWorkspace(JSON.parse(saved));
 else{
  const v3=localStorage.getItem("groupflow.proyecto.v3");
  if(v3)events=JSON.parse(v3);
  else{
   const old=JSON.parse(localStorage.getItem("groupflow.proyecto.v2")||"[]");
   const used=new Set(old.filter(e=>!/^(seed|initial)-/.test(e.uid)).map(e=>e.id));
   events=old.filter(e=>used.has(e.id));
  }
  const team=JSON.parse(localStorage.getItem("groupflow.equipo.v1")||"null");
  members=team?.members||[...new Set(events.flatMap(e=>[e.before?.owner,e.after?.owner]).filter(Boolean))];
  projectName=team?.name||"";
  writeWorkspace({});
 }
}catch{storageOK=false}

function project(){const map=new Map();ready=false;for(const e of events){if(e.id==="delivery"){ready=e.after;continue}ready=false;if(e.after)map.set(e.id,e.after);else map.delete(e.id)}tasks=[...map.values()]}
const last=id=>events.findLast(e=>e.id===id);
const route=()=>location.hash.slice(1).split("/");
const taskBy=id=>tasks.find(t=>t.id===id);
const allApproved=()=>tasks.length>0&&tasks.every(t=>t.status==="done");
function go(path){if(location.hash==="#"+path)render();else location.hash=path}
const notice=$("notice");
const noticeDurationMs=5000;
let noticeTimer,noticeTransient=false;
function dismissNotice(){
 clearTimeout(noticeTimer);
 notice.hidden=true;
}
function scheduleDismissal(){
 clearTimeout(noticeTimer);
 if(!notice.hidden&&noticeTransient&&!notice.contains(document.activeElement)){
  noticeTimer=setTimeout(dismissNotice,noticeDurationMs);
 }
}
function flash(msg,undoId="",transient=Boolean(undoId)){
 noticeTransient=transient;
 $("notice-text").textContent=msg;
 $("undo").hidden=!undoId;
 $("undo").dataset.uid=undoId;
 notice.hidden=false;
 scheduleDismissal();
}
notice.addEventListener("focusin",()=>clearTimeout(noticeTimer));
notice.addEventListener("focusout",()=>queueMicrotask(scheduleDismissal));
function closeMenu(){$("sidebar").classList.remove("open");$("menu").setAttribute("aria-expanded","false");$("scrim").hidden=true}

function refreshStored(){
 if(storageOK){const raw=localStorage.getItem(key);if(raw)useWorkspace(JSON.parse(raw))}
 project();
}
async function changeWorkspace(apply){
 const expectedWorkspace=workspaceId;
 const write=()=>{
  refreshStored();
  if(workspaceId!==expectedWorkspace){render();flash("El proyecto cambió en otra pestaña.");return}
  apply();
 };
 try{if(navigator.locks)await navigator.locks.request(key,write);else write()}
 catch{flash("No se pudo guardar el cambio en este navegador.")}
}
function makeEvent(id,before,after,action){
 return {uid:crypto.randomUUID(),id,at:Date.now(),before,after,action};
}
function finished(){return ready==="finished"}
function commit(id,expected,after,action,destination){
 return changeWorkspace(()=>{
  const delivery=id==="delivery";
  if((last(id)?.uid||"")!==expected||(delivery&&after&&!allApproved())||(after==="finished"&&ready!==true)||(!delivery&&finished())){
   render();flash("El proyecto cambió. Revisa su estado antes de continuar.");return;
  }
  // Restoring an old version must not assign work to a removed member.
  if(!delivery&&after?.owner&&!members.includes(after.owner))after={...after,owner:""};
  const event=makeEvent(id,delivery?ready:taskBy(id)||null,after,action);
  writeWorkspace({events:[...events,event]});if(destination)go(destination);render();
  flash(action+"."+(storageOK?"":" Solo en esta sesión."),event.uid);
 });
}
function canUndo(e){
 if(!e||last(e.id)?.uid!==e.uid||/^(seed|initial)-/.test(e.uid))return false;
 if(e.id==="delivery")return allApproved()&&ready===e.after;
 return !finished();
}
function undo(uid){
 const e=events.find(v=>v.uid===uid);
 if(!canUndo(e)){render();flash("Revisa el estado actual del proyecto en el historial.");return}
 commit(e.id,e.uid,e.before,"Cambio deshecho",e.id==="delivery"?"entrega":e.before?"actividad/"+e.id:"tareas");
}

const initialFilters=()=>({q:"",owner:"",status:"",date:""});
let filters=initialFilters(),currentPage="";
const pageTop=(title,sub="",action="")=>`<div class="pagehead"><div><h1>${escapeHTML(title)}</h1>${sub?`<p>${escapeHTML(sub)}</p>`:""}</div>${action}</div>`;
const backLink=(href,label)=>`<a class="back" href="#${href}">${icon("back")}${label}</a>`;
function nav(active){
 const link=(id,count="")=>`<a href="#${id}" class="navitem ${active===id?"on":""}" ${active===id?'aria-current="page"':""}>${icon(id)}${names[id]}${count!==""?`<span class="navcount">${count}</span>`:""}</a>`;
 $("nav").innerHTML=`<div class="navsection">Proyecto</div>${link("panel")}${link("tareas")}${link("equipo")}${link("revision",tasks.filter(t=>t.status==="review").length)}${link("entrega")}<div class="navsection">Seguimiento</div>${link("historial")}`;
 $("help-link").innerHTML=icon("ayuda")+"Centro de ayuda";$("help-link").classList.toggle("on",active==="ayuda");$("menu").innerHTML=icon("menu");$("tophelp").innerHTML=icon("ayuda");
}
function timeline(list){if(!list.length)return '<p class="quiet-empty">Aquí aparecerán los cambios que registres.</p>';return `<ol class="timeline">${list.map(e=>{const t=e.after||e.before;const s=e.id==="delivery"?"done":t.status;const href=e.id==="delivery"?"entrega":taskBy(e.id)?"actividad/"+e.id:"historial";return `<li>${statusIcon(s)}<a class="eventlink" href="#${href}"><strong>${escapeHTML(e.action)}</strong><small>${escapeHTML(t.title||"Entrega final")}</small><small>${timeFormat.format(e.at)}</small></a></li>`}).join("")}</ol>`}
function overview(){
 const good=tasks.filter(t=>t.status==="done").length;
 const pct=tasks.length?Math.round(100*good/tasks.length):0;
 return `<section class="hero"><div class="hero-copy"><span class="hero-tag">${finished()?"Proyecto finalizado":ready?"Entrega preparada":"Proyecto activo"}</span><h1>${escapeHTML(projectName||"Mi proyecto")}</h1><p>Organiza las actividades del equipo, registra avances y revisa las entregas.</p><div class="teamline">${members.length?`<span class="avatars">${members.slice(0,5).map(avatar).join("")}</span><a href="#equipo">${members.length} ${members.length===1?"integrante":"integrantes"} · Ver equipo</a>`:'<a class="setup-team" href="#equipo">Configurar mi equipo</a>'}</div></div><div class="hero-art" aria-hidden="true"><div class="art-stack"><span class="sheet"></span><span class="sheet"></span><span class="sheet"><i></i><i></i><i></i><i></i></span></div></div></section>
 <div class="blockhead"><h2>Resumen del proyecto</h2><span>${tasks.length} actividades</span></div>
 <div class="metrics">${Object.keys(labels).map(s=>`<a href="#tareas/${s}" class="metric"><strong>${tasks.filter(t=>t.status===s).length}</strong>${statusIcon(s)}<span class="caption">${plural[s]}</span></a>`).join("")}</div>
 <div class="dashboard"><section class="card"><div class="cardhead"><h2>Actividades <span class="count">${tasks.length}</span></h2>${(finished()?"":button("crear","Crear actividad","","plus"))}</div>
 ${tasks.slice(0,5).map(t=>`<a class="panel-row" href="#actividad/${t.id}" aria-label="Ver o actualizar ${escapeHTML(t.title)}"><span class="task-title"><span class="fileicon">${icon("file")}</span><span><strong>${escapeHTML(t.title)}</strong><small>${escapeHTML(t.evidence||"Aún sin avances registrados")}</small></span></span>${pill(t.status)}</a>`).join("")||'<p class="empty">Crea la primera actividad del proyecto.</p>'}
 <div class="cardfoot"><a class="link" href="#tareas">Ver todas las actividades</a></div></section>
 <div class="sidecards"><section class="card"><div class="cardhead"><h2>Actividad reciente</h2></div>${timeline(events.slice(-3).reverse())}<div class="cardfoot"><a class="link" href="#historial">Ver historial</a></div></section>
 <section class="card progress-card"><div class="between"><h2>Preparación de entrega</h2><span class="percent">${pct}%</span></div><div class="bar"><i style="width:${pct}%"></i></div><small>${good} de ${tasks.length} actividades aprobadas</small><div class="quickline"><a class="link" href="#${allApproved()?"entrega":"revision"}">${finished()?"Ver cierre del proyecto":ready?"Continuar entrega":allApproved()?"Preparar entrega":"Revisar actividades"}</a></div></section></div></div>`;
}

const options=(values,selected)=>values.map(([v,n])=>`<option value="${escapeHTML(v)}" ${v===selected?"selected":""}>${escapeHTML(n)}</option>`).join("");
function listPage(){return pageTop("Actividades","Consulta los plazos, responsables y últimos avances del equipo.",(finished()?"":button("crear","Crear actividad","","plus")))+`<section class="card"><div class="filters"><label>Buscar actividad<input type="search" placeholder="Nombre o avance" id="query" value="${escapeHTML(filters.q)}"></label><label>Responsable<select id="f-owner">${options([["","Todos"],...members.map(m=>[m,m])],filters.owner)}</select></label><label>Estado<select id="f-status">${options([["","Todos"],...Object.entries(labels)],filters.status)}</select></label><div class="filter-date"><span class="field">Plazo de entrega</span>${dateControl("f-date",filters.date)}</div><button type="button" class="textbtn" data-action="clear">Limpiar</button></div><div id="results"></div></section>`}
const normalized=v=>v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function results(){
 if(!tasks.length){$("results").innerHTML='<div class="empty"><h3>Aún no hay actividades</h3><p>Crea la primera actividad y asígnale un responsable.</p></div>';return}
 const list=tasks.filter(t=>(!filters.owner||t.owner===filters.owner)&&(!filters.status||t.status===filters.status)&&(!filters.date||t.date===filters.date)&&normalized(t.title+" "+t.evidence).includes(normalized(filters.q.trim())));
 $("results").innerHTML=`<p class="listmeta" role="status">${list.length} de ${tasks.length} actividades</p>`+(list.length?`<div class="taskgrid tablehead" aria-hidden="true"><span>Actividad y último avance</span><span>Responsable</span><span>Plazo de entrega</span><span>Estado</span><span>Acción</span></div>`+list.map(t=>`<article class="taskgrid"><div class="taskname"><strong>${escapeHTML(t.title)}</strong><small>${escapeHTML(t.evidence||"Sin avances registrados")}</small></div><span class="owner">${avatar(t.owner)}${escapeHTML(t.owner||"Sin asignar")}</span><time class="due" datetime="${t.date}">${showDate(t.date)}</time><span>${pill(t.status)}</span><div class="row-actions"><a class="link" aria-label="${finished()?"Ver actividad":"Ver o actualizar"} ${escapeHTML(t.title)}" href="#actividad/${t.id}">${finished()?"Ver actividad":"Ver o actualizar"}</a>${finished()?"":`<button class="textbtn danger-text" aria-label="Eliminar ${escapeHTML(t.title)}" data-action="delete-task" data-id="${t.id}">Eliminar</button>`}</div></article>`).join(""):`<div class="empty"><h3>Sin coincidencias</h3><p>Prueba con otro nombre o cambia los filtros.</p><button class="btn light" data-action="clear">Limpiar filtros</button></div>`);
}

function dates(today=new Date()){
 const y=today.getFullYear()+2, m=today.getMonth();
 const finalDay=Math.min(today.getDate(),new Date(y,m+1,0).getDate());
 return {min:dateISO(today),max:dateISO(new Date(y,m,finalDay,12))};
}
function realDate(value){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const parsed=new Date(value+"T12:00:00");
 return Number.isFinite(parsed.getTime())&&dateISO(parsed)===value;
}
function allowedDate(value){
 const {min,max}=dates();
 return realDate(value)&&value>=min&&value<=max;
}
function dateControl(id,value){
 return `<button type="button" class="date-control" id="${id}-picker" data-action="pick-date" data-field="${id}" aria-haspopup="dialog" aria-label="Seleccionar plazo de entrega${value?", "+showDate(value):""}">${icon("calendar")}<span>${value?showDate(value):"Seleccionar fecha"}</span></button><input type="hidden" id="${id}" name="${id}" value="${escapeHTML(value)}">`;
}
function openDatePicker(id){
 const field=$(id), trigger=$(id+"-picker"), chosen=field.value;
 const {min,max}=dates();
 const monthFormat=new Intl.DateTimeFormat("es-CL",{month:"long"});
 let year="",month="";
 const pad=n=>String(n).padStart(2,"0");
 function finish(value){
  if(value&&!allowedDate(value))return;
  field.value=value;
  trigger.querySelector("span").textContent=value?showDate(value):"Seleccionar fecha";
  trigger.setAttribute("aria-label","Seleccionar plazo de entrega"+(value?", "+showDate(value):""));
  if(id==="f-date"){filters.date=value;results()}
  else if($("date-error"))$("date-error").hidden=true;
  dialog.close();trigger.focus();
 }
 function choice(value,label,step,selected){
  return `<button type="button" data-${step}="${value}" aria-pressed="${selected}">${label}</button>`;
 }
 function draw(){
  const step=!year?"year":!month?"month":"day";
  const titles={year:"Selecciona el año",month:"Selecciona el mes",day:"Selecciona el día"};
  let context="",choices=[];
  if(step==="year"){
   context=`Del ${showDate(min)} al ${showDate(max)}.`;
   for(let y=Number(min.slice(0,4));y<=Number(max.slice(0,4));y++){
    choices.push(choice(y,y,step,String(y)===chosen.slice(0,4)));
   }
  }else if(step==="month"){
   context=year;
   for(let m=1;m<=12;m++){
    const prefix=year+"-"+pad(m);
    if(prefix<min.slice(0,7)||prefix>max.slice(0,7))continue;
    choices.push(choice(pad(m),monthFormat.format(new Date(prefix+"-01T12:00:00")),step,prefix===chosen.slice(0,7)));
   }
  }else{
   const prefix=year+"-"+month;
   context=monthFormat.format(new Date(prefix+"-01T12:00:00"))+" de "+year;
   const lastDay=new Date(Number(year),Number(month),0).getDate();
   for(let d=1;d<=lastDay;d++){
    const date=prefix+"-"+pad(d);
    if(date>=min&&date<=max)choices.push(choice(date,d,step,date===chosen));
   }
  }
  $("dialog-body").innerHTML=`<div class="dialogwrap date-steps"><h2 id="dialog-title" tabindex="-1">${titles[step]}</h2><p class="date-context">${context}</p><div class="date-choices ${step}" id="date-choices" role="group" aria-labelledby="dialog-title">${choices.join("")}</div><div class="actions">${year?'<button type="button" class="btn light" id="back-date">Volver</button>':""}<button type="button" class="btn light" id="cancel-date">Cancelar</button>${id==="f-date"&&chosen?'<button type="button" class="textbtn" id="clear-date">Quitar fecha</button>':""}</div></div>`;
  $("date-choices").onclick=e=>{
   const item=e.target.closest("button");if(!item)return;
   if(step==="day"){finish(item.dataset.day);return}
   if(step==="year")year=item.dataset.year;
   else month=item.dataset.month;
   draw();
  };
  if(year)$("back-date").onclick=()=>{if(month)month="";else year="";draw()};
  $("cancel-date").onclick=()=>dialog.close();
  if($("clear-date"))$("clear-date").onclick=()=>finish("");
  $("dialog-title").focus();
 }
 draw();dialog.showModal();$("dialog-title").focus();
}
function teamPage(){
 const rows=members.map(name=>{
  const count=tasks.filter(t=>t.owner===name).length;
  return `<div class="checkrow"><span class="owner">${avatar(name)}${escapeHTML(name)}</span><div class="manage-actions"><small>${count} ${count===1?"actividad":"actividades"}</small>${finished()?"":`<button class="textbtn danger-text" aria-label="Eliminar a ${escapeHTML(name)}" data-action="remove-member" data-name="${escapeHTML(name)}">Eliminar</button>`}</div></div>`;
 }).join("");
 return pageTop("Equipo","Gestiona el proyecto, sus integrantes y las responsabilidades del equipo.")+`<div class="detail-grid"><section class="card pad"><div class="between"><h2>Integrantes <span class="count">${members.length}</span></h2>${finished()?"":'<button class="btn" data-action="add-member">'+icon("plus")+'Añadir integrante</button>'}</div>${rows||'<p class="team-empty">Añade al primer integrante para asignarle actividades.</p>'}</section><section class="card pad"><h2>Proyecto</h2>${finished()?`<p>${escapeHTML(projectName||"Mi proyecto")} · Finalizado</p>`:`<form id="project-form"><label for="project-name">Nombre del proyecto</label><input id="project-name" maxlength="80" required value="${escapeHTML(projectName)}" placeholder="Nombre del proyecto"><div class="actions"><button class="btn light">Guardar nombre</button></div></form>`}${projectName||members.length||events.length?'<div class="quickline"><button class="textbtn danger-text" data-action="remove-project">Eliminar proyecto</button></div>':""}</section></div>`;
}

function saveTeam(update,done){
 return changeWorkspace(()=>{
  if(finished()){render();flash("Reabre el proyecto desde Entrega final para editar el equipo.");return}
  const data={name:projectName,members:[...members]};
  if(!update(data))return;
  writeWorkspace(data);done();
 });
}
function removeMember(name){
 const assigned=tasks.filter(t=>t.owner===name);
 const summary=assigned.length===1?"Tiene una actividad asignada.":`Tiene ${assigned.length} actividades asignadas.`;
 $("dialog-body").innerHTML=`<div class="dialogwrap"><h2 id="dialog-title">¿Eliminar a ${escapeHTML(name)} del equipo?</h2><p>${assigned.length?summary+" Elige quién se hará cargo o deja el trabajo sin asignar.":"Este integrante no tiene actividades asignadas."}</p><form id="remove-member-form">${assigned.length?`<label for="replacement">Nuevo responsable</label><select id="replacement">${options([["","Dejar sin asignar"],...members.filter(m=>m!==name).map(m=>[m,m])],"")}</select>`:""}<div class="actions"><button type="button" id="cancel-member-removal" class="btn light" autofocus>Cancelar</button><button class="btn destructive">Eliminar integrante</button></div></form></div>`;
 dialog.showModal();$("cancel-member-removal").onclick=()=>dialog.close();
 const expected=assigned.map(t=>last(t.id).uid).join(",");
 $("remove-member-form").onsubmit=e=>{
  e.preventDefault();
  const replacement=$("replacement")?.value||"";
  dialog.close();
  changeWorkspace(()=>{
   const current=tasks.filter(t=>t.owner===name);
   if(finished()||!members.includes(name)||(replacement&&!members.includes(replacement))||current.map(t=>last(t.id).uid).join(",")!==expected){
    render();flash("El equipo cambió. Revisa las asignaciones antes de continuar.");return;
   }
   const changes=current.map(t=>makeEvent(t.id,t,{...t,owner:replacement},replacement?"Responsable reasignado":"Actividad sin responsable"));
   writeWorkspace({members:members.filter(m=>m!==name),events:[...events,...changes]});
   render();flash("Integrante eliminado.", "", true);
  });
 };
}
function removeProject(){
 const stamp=JSON.stringify([workspaceId,projectName,members,events.at(-1)?.uid]);
 confirmAction("¿Eliminar el proyecto?",`Se eliminará «${projectName||"Mi proyecto"}» de este navegador, junto con sus actividades, integrantes e historial. Esta acción es definitiva.`,"Eliminar proyecto",()=>{
  changeWorkspace(()=>{
   if(JSON.stringify([workspaceId,projectName,members,events.at(-1)?.uid])!==stamp){render();flash("El proyecto cambió. Revisa sus datos antes de eliminarlo.");return}
   writeWorkspace({id:crypto.randomUUID(),name:"",members:[],events:[]});
   if(storageOK)for(const oldKey of ["groupflow.proyecto.v2","groupflow.proyecto.v3","groupflow.equipo.v1"])localStorage.removeItem(oldKey);
   filters=initialFilters();dismissNotice();go("panel");render();flash("Proyecto eliminado.", "", true);
  });
 });
}

function addMember(){
 $("dialog-body").innerHTML=`<div class="dialogwrap"><h2 id="dialog-title">Añadir integrante</h2><p>El nombre aparecerá en la lista de responsables.</p><form id="member-form"><label for="member-name">Nombre del integrante</label><input id="member-name" maxlength="70" autocomplete="off" required><div class="actions"><button type="button" id="cancel-member" class="btn light">Cancelar</button><button class="btn">Añadir integrante</button></div></form></div>`;
 dialog.showModal();$("member-name").focus();$("cancel-member").onclick=()=>dialog.close();
 $("member-form").onsubmit=e=>{e.preventDefault();const input=$("member-name");if(!nonBlank(input))return;
  const name=input.value.trim().replace(/\s+/g," ");
  saveTeam(data=>{
   if(data.members.some(m=>normalized(m)===normalized(name))){input.setCustomValidity("Este integrante ya pertenece al equipo.");input.reportValidity();return false}
   data.members.push(name);return true;
  },()=>{
   dialog.close();
   if($("task-form")){$("owner").innerHTML=options([["","Selecciona un integrante"],...members.map(m=>[m,m])],name);$("owner").focus()}
   else render();flash("Integrante añadido.");
  });
 };
}

function formPage(t){
 const range=dates();
 const hint=`Elige un día entre hoy y el ${showDate(range.max)}.`;
 return backLink(t?"actividad/"+t.id:"tareas",t?"Volver a la actividad":"Volver a actividades")+pageTop(t?"Editar actividad":"Crear actividad","Acuerda un responsable, un plazo y el resultado que espera el equipo.")+
 `<section class="card pad readable"><form id="task-form" data-id="${t?.id||""}" data-version="${t?last(t.id).uid:""}"><div class="field"><label for="title">Nombre de la actividad</label><input id="title" name="title" required maxlength="110" placeholder="Ej. Documentar los resultados" value="${escapeHTML(t?.title)}"></div>
 <div class="formrow"><div class="field"><label for="owner">Responsable</label><select id="owner" name="owner" required>${options([["","Selecciona un integrante"],...members.map(m=>[m,m])],t?.owner)}</select><button type="button" class="textbtn inline-add" data-action="add-member">${icon("plus")} Añadir integrante</button></div>
 <div class="field"><label for="date-picker">Plazo de entrega</label>${dateControl("date",t?.date||"")}<p id="date-error" class="error" role="alert" hidden>Elige el año, el mes y el día para guardar.</p><small class="hint" id="date-help">${hint}</small></div></div>
 <div class="field"><label for="note">Indicaciones <small>(opcional)</small></label><textarea name="note" id="note" maxlength="2000" placeholder="¿Qué debe incluir el trabajo terminado?">${escapeHTML(t?.note)}</textarea></div><div class="actions"><button class="btn">${t?"Guardar cambios":"Crear actividad"}</button>${button(t?"actividad/"+t.id:"tareas","Cancelar")}</div></form></section>`;
}
function taskVersions(id){return events.filter(e=>e.id===id).reverse()}
function versionList(t){
 const list=taskVersions(t.id);
 return `<section class="card pad history"><h2>Historial de versiones</h2>${canUndo(list[0])&&list[0].before?`<button class="textbtn" data-action="undo" data-uid="${list[0].uid}">Deshacer último cambio</button>`:""}${list.map((e,i)=>`<article><div class="between"><strong>${escapeHTML(e.action)}</strong>${i===0?'<span class="count">Actual</span>':""}</div><small>${timeFormat.format(e.at)}</small><details><summary>Ver versión</summary>${e.after?`<p>${escapeHTML(e.after.title)} · ${labels[e.after.status]}<br>${escapeHTML(e.after.owner||"Sin asignar")} · ${showDate(e.after.date)}</p><p>${escapeHTML(e.after.note||"Sin indicaciones.")}</p><p>${escapeHTML(e.after.evidence||"Sin avance registrado.")}</p>${e.after.feedback?`<p>Corrección: ${escapeHTML(e.after.feedback)}</p>`:""}${i&&!finished()?`<button class="textbtn" data-action="restore" data-uid="${e.uid}">Restaurar esta versión</button>`:""}`:"<p>La actividad se retiró del proyecto.</p>"}</details></article>`).join("")}</section>`;
}
function detail(t){return backLink("tareas","Volver a actividades")+`<div class="pagehead"><div>${pill(t.status)}<h1>${escapeHTML(t.title)}</h1></div>${finished()?button("entrega","Ver cierre"): `<div class="manage-actions">${button("editar/"+t.id,"Editar actividad","light","edit")}<button class="btn light danger-text" data-action="delete-task" data-id="${t.id}">Eliminar actividad</button></div>`}</div><div class="detail-grid"><div class="stack"><section class="card pad"><h2>Ficha de la actividad</h2><div class="formrow"><div><span class="meta-label">Responsable</span><span class="owner">${avatar(t.owner)}${escapeHTML(t.owner||"Sin asignar")}</span></div><div><span class="meta-label">Plazo de entrega</span><time datetime="${t.date}">${showDate(t.date)}</time></div></div>${t.note?`<p class="evidence">${escapeHTML(t.note)}</p>`:""}<h3 class="subhead">Último avance</h3><p class="evidence">${escapeHTML(t.evidence||"Aún no se ha registrado un avance.")}</p>${t.feedback?`<p class="note">Corrección solicitada: ${escapeHTML(t.feedback)}</p>`:""}</section>
 ${finished()?"":`<section class="card pad"><h2>Registrar avance</h2><form id="update-form" data-id="${t.id}" data-version="${last(t.id).uid}"><div class="field"><label for="evidence">Resumen o enlace del avance</label><textarea id="evidence" name="evidence" maxlength="3000" required placeholder="Describe qué cambió y dónde puede revisarlo el equipo."></textarea></div><div class="field"><label for="new-status">Estado después del registro</label><select name="status" id="new-status">${options([["progress","En desarrollo"],["review","En revisión"]],t.status==="review"?"review":"progress")}</select></div>${t.status==="done"?'<p class="note">Un nuevo avance reabre esta actividad y requiere otra aprobación.</p>':""}<div class="actions"><button class="btn">Registrar avance</button>${t.status==="review"?button("revision","Ir a revisiones"):""}</div></form></section>`}</div>${versionList(t)}</div>`}
function reviews(){
 const list=tasks.filter(t=>t.status==="review");return pageTop("Revisiones","Revisa el último avance antes de aprobar una actividad o pedir cambios.")+`<div class="stack readable">${list.length?list.map(t=>`<section class="card pad"><div class="evidence-head"><h2>${escapeHTML(t.title)}</h2>${pill(t.status)}</div><div class="owner">${avatar(t.owner)}${escapeHTML(t.owner||"Sin asignar")}</div><p class="evidence">${escapeHTML(t.evidence)}</p><div class="quickline"><a class="link" href="#actividad/${t.id}">Ver actividad e historial</a></div><div class="split-actions"><button class="btn" data-action="approve" data-id="${t.id}">${icon("done")} Aprobar actividad</button><button class="btn caution" data-action="correct" data-id="${t.id}">Solicitar corrección</button></div></section>`).join(""):`<div class="card empty"><h3>Revisiones al día</h3><p>Las actividades enviadas a revisión aparecerán aquí.</p>${button("tareas","Ver actividades")}</div>`}</div>`;
}
function delivery(){
 const remaining=tasks.filter(t=>t.status!=="done").length;
 let message,actions;
 if(finished()){
  message="Proyecto finalizado. Las actividades y su historial siguen disponibles para consulta.";
  actions='<button class="btn light" data-action="reopen">Reabrir proyecto</button>';
 }else if(ready){
  message="Preparación confirmada. Cuando hayas entregado el trabajo, puedes finalizar el proyecto.";
  actions='<button class="btn" data-action="finish">Finalizar proyecto</button><button class="btn light" data-action="unprepare">Deshacer preparación</button>';
 }else{
  message=!tasks.length?"Crea al menos una actividad para preparar la entrega.":remaining?`${remaining===1?"Queda 1 actividad pendiente de aprobación.":`Quedan ${remaining} actividades pendientes de aprobación.`}`:"Todas las actividades están aprobadas. Puedes confirmar la preparación.";
  actions=`<button class="btn" data-action="deliver" ${allApproved()?"":"disabled"}>Confirmar preparación</button>${button("revision","Ir a revisiones")}`;
 }
 return pageTop("Entrega final","Comprueba los aportes del equipo y registra el cierre del proyecto.")+`<div class="detail-grid"><section class="card pad"><h2>Lista de comprobación</h2>${tasks.map(t=>`<div class="checkrow"><a href="#actividad/${t.id}">${escapeHTML(t.title)}</a>${pill(t.status)}</div>`).join("")}<p class="${ready||allApproved()?"evidence":"note"}">${message}</p><div class="actions">${actions}</div></section><section class="card pad"><h2>Documento final</h2><p>Entrega el archivo por el canal indicado por la docente. Después, registra aquí que el proyecto terminó.</p></section></div>`;
}
function historyPage(){
 return pageTop("Historial","Consulta los cambios del proyecto, del más reciente al más antiguo.")+`<section class="card pad history readable"><h2>Registro del proyecto</h2>${events.length?"":"<p>El historial comenzará cuando crees la primera actividad.</p>"}${events.slice().reverse().map(e=>{const t=e.after||e.before;const existing=taskBy(e.id);return `<article><div class="between"><strong>${escapeHTML(e.action)}</strong><small>${timeFormat.format(e.at)}</small></div><p>${escapeHTML(t?.title||"Entrega final")}${e.after?.status?` · ${labels[e.after.status]}`:""}</p><div class="quickline">${existing?`<a class="link" href="#actividad/${e.id}">Ver actividad</a>`:""}${canUndo(e)?`<button class="textbtn" data-action="undo" data-uid="${e.uid}">${e.after===null?"Restaurar actividad":"Deshacer cambio"}</button>`:""}</div></article>`}).join("")}</section>`;
}
function help(){return pageTop("Centro de ayuda","Cómo coordinar el proyecto en GroupFlow.")+`<section class="card pad readable help"><h2>Guía del equipo</h2>${[
 ["¿Por dónde empiezo?","En Equipo puedes dar nombre al proyecto y añadir integrantes. Después, crea una actividad, selecciona su responsable y elige el año, el mes y el día del plazo. También puedes añadir un integrante desde el formulario de la actividad."],
 ["¿Cómo encuentro una actividad y su plazo?","En Actividades puedes buscar por nombre o avance y combinar filtros de responsable, estado y plazo. El plazo de entrega es el último día acordado para completar la actividad."],
 ["¿Qué significa cada estado?","Pendiente indica que aún no comenzó. En desarrollo indica trabajo en curso. En revisión señala que el equipo debe evaluar el último avance. Aprobada indica que ese avance fue aceptado."],
 ["¿Cómo registro o reviso un avance?","Elige Ver o actualizar en Actividades. Escribe el resumen, selecciona el estado y pulsa Registrar avance. Si eliges En revisión, aparecerá en Revisiones, donde puedes aprobarla o solicitar una corrección con una observación."],
 ["¿Puedo corregir una decisión?","Usa Deshacer en el aviso de confirmación o en Historial. La ficha de cada actividad conserva sus versiones. Abre una versión anterior y elige Restaurar esta versión para recuperarla."],
 ["¿Cómo elimino una actividad, un integrante o el proyecto?","En Actividades, usa Eliminar junto a la actividad. Puedes recuperarla en Historial con Restaurar actividad. En Equipo puedes eliminar integrantes, reasignar sus actividades y eliminar el proyecto completo con su historial."],
 ["¿Dónde quedan guardados los cambios?","Cada navegador guarda su propia copia del proyecto en este dispositivo. Puedes recargar la página y continuar donde estabas. Otros visitantes trabajan sobre su propia copia."],
 ["¿Cómo se prepara la entrega?","En Entrega final, comprueba el estado de cada actividad. Cuando todas estén aprobadas podrás confirmar la preparación y entregar el informe por el canal de la asignatura. Después, selecciona Finalizar proyecto. Para hacer cambios más adelante, selecciona Reabrir proyecto."]
 ].map(([q,a],i)=>`<details ${i===0?"open":""}><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>`}
function render(){
 project();$("workspace-title").textContent=projectName||"Mi proyecto";const [page="panel",id]=route();const p=page||"panel";const t=taskBy(id);
 const active=["actividad","crear","editar"].includes(p)?"tareas":p;nav(active);
 const screens={equipo:teamPage,panel:overview,tareas:listPage,revision:reviews,entrega:delivery,historial:historyPage,ayuda:help,crear:()=>formPage(null)};
 let html;
 if(finished()&&(p==="crear"||p==="editar"))html=pageTop("Proyecto finalizado","Reabre el proyecto desde Entrega final para hacer cambios.",button("entrega","Ver cierre"));
 else if(p==="actividad"||p==="editar")html=t?(p==="editar"?formPage(t):detail(t)):pageTop("Actividad no disponible","Puedes volver a la lista para consultar las actividades actuales.",button("tareas","Ver actividades"));
 else html=Object.hasOwn(screens,p)?screens[p]():pageTop("Página no disponible","Puedes continuar desde el panel del proyecto.",button("panel","Volver al panel"));
 $("crumb").textContent=names[p]||"Página no disponible";$("contenido").innerHTML=html;document.title=`${t&&p==="actividad"?t.title:names[p]||"Página no disponible"} · GroupFlow`;
 if(p==="tareas")results();currentPage=p;
}

const dialog=$("dialog");
function confirmAction(title,description,buttonLabel,callback,askNote=false){
 $("dialog-body").innerHTML=`<div class="dialogwrap"><h2 id="dialog-title">${escapeHTML(title)}</h2><p>${escapeHTML(description)}</p><form id="confirm-form">${askNote?'<label for="correction">¿Qué debe corregir el responsable?</label><textarea id="correction" name="correction" required maxlength="2000"></textarea>':""}<div class="actions"><button type="button" id="cancel-dialog" class="btn light" autofocus>Cancelar</button><button class="btn" type="submit">${escapeHTML(buttonLabel)}</button></div></form></div>`;
 dialog.showModal();$("cancel-dialog").onclick=()=>dialog.close();
 $("confirm-form").onsubmit=e=>{e.preventDefault();const note=$("correction");if(note&&!nonBlank(note))return;dialog.close();callback(note?.value.trim()||"")};
}
function nonBlank(field){if(field.value.trim())return true;field.setCustomValidity("Escribe un texto para continuar.");field.reportValidity();return false}
document.addEventListener("input",e=>{if(e.target.setCustomValidity)e.target.setCustomValidity("");if(e.target.id==="query"){filters.q=e.target.value;results()}});
document.addEventListener("change",e=>{const prop={"f-owner":"owner","f-status":"status","f-date":"date"}[e.target.id];if(prop){filters[prop]=e.target.value;results()}});
document.addEventListener("submit",e=>{
 const form=e.target;
 if(form.id==="project-form"){e.preventDefault();const field=$("project-name");if(!nonBlank(field))return;const value=field.value.trim();saveTeam(data=>{data.name=value;return true},()=>{render();flash("Nombre del proyecto guardado.")});return}
 if(!["task-form","update-form"].includes(form.id))return;e.preventDefault();
 const t=taskBy(form.dataset.id),v=form.dataset.version;
 if(form.id==="task-form"){
  const f=form.elements;
  if(!nonBlank(f.title))return;
  if(!allowedDate(f.date.value)&&!(t&&t.date===f.date.value&&realDate(t.date)&&t.date<dates().min)){$("date-error").hidden=false;$("date-picker").focus();return}
  if(!members.includes(f.owner.value)){flash("Selecciona un integrante del equipo.");return}
  const id=t?.id||crypto.randomUUID();const after={...(t||{id,status:"todo",evidence:"",feedback:""}),title:f.title.value.trim(),owner:f.owner.value,date:f.date.value,note:f.note.value.trim()};
  commit(id,v,after,t?"Actividad editada":"Actividad creada","actividad/"+id);
 }else{
  if(!t||!nonBlank(form.elements.evidence))return;
  const after={...t,status:form.elements.status.value,evidence:form.elements.evidence.value.trim(),feedback:""};
  const save=()=>commit(t.id,v,after,after.status==="review"?"Revisión solicitada":"Avance registrado");
  if(t.status==="done")confirmAction("¿Reabrir esta actividad?",`El nuevo avance de «${t.title}» pasará a ${labels[after.status].toLowerCase()} y requerirá otra aprobación.`,"Reabrir y guardar",save);else save();
 }
});
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-action]");if(!b)return;
 const action=b.dataset.action,t=taskBy(b.dataset.id),version=t?last(t.id).uid:"";
 if(action==="pick-date"){openDatePicker(b.dataset.field);return}
 if(action==="add-member"){addMember();return}
 if(action==="clear"){filters=initialFilters();if(route()[1])go("tareas");else render();return}
 if(action==="undo"){undo(b.dataset.uid);return}
 if(action==="restore"){
  const target=events.find(event=>event.uid===b.dataset.uid);if(!target?.after)return;const expected=last(target.id).uid;
  confirmAction("¿Restaurar esta versión?",`Se recuperarán los datos de «${target.after.title}» del ${timeFormat.format(target.at)}. La versión actual seguirá en el historial.`,"Restaurar versión",()=>commit(target.id,expected,target.after,"Versión restaurada"));return;
 }
 if(action==="delete-task"&&t&&!finished()){
  confirmAction("¿Eliminar esta actividad?",`«${t.title}» se retirará del proyecto. Puedes restaurarla desde el historial.`,"Eliminar actividad",()=>commit(t.id,version,null,"Actividad eliminada","tareas"));return
 }
 if(action==="remove-member"&&!finished()){removeMember(b.dataset.name);return}
 if(action==="remove-project"){removeProject();return}
 if(["finish","reopen","unprepare"].includes(action)){
  const expected=last("delivery")?.uid||"";
  if(action==="finish"&&ready===true)confirmAction("¿Finalizar el proyecto?","Las actividades y el historial quedarán disponibles para consulta. Puedes reabrirlo desde Entrega final.","Finalizar proyecto",()=>commit("delivery",expected,"finished","Proyecto finalizado","entrega"));
  if(action==="reopen"&&finished())confirmAction("¿Reabrir el proyecto?","Podrás volver a editar el equipo y las actividades.","Reabrir proyecto",()=>commit("delivery",expected,true,"Proyecto reabierto","entrega"));
  if(action==="unprepare"&&ready===true)confirmAction("¿Deshacer la preparación?","El equipo podrá revisar las actividades antes de confirmar la preparación nuevamente.","Deshacer preparación",()=>commit("delivery",expected,false,"Preparación anulada","entrega"));
  return
 }
 if(action==="deliver"){const expected=last("delivery")?.uid||"";confirmAction("¿Confirmar la preparación?","Se registrará que el equipo revisó y aprobó todas las actividades del proyecto.","Confirmar preparación",()=>commit("delivery",expected,true,"Preparación confirmada"));return}
 if(!t||t.status!=="review")return;
 if(action==="approve")confirmAction("¿Aprobar esta actividad?",`«${t.title}» quedará aprobada y contará para la entrega final.`,"Confirmar aprobación",()=>commit(t.id,version,{...t,status:"done",feedback:""},"Actividad aprobada"));
 if(action==="correct")confirmAction("¿Solicitar una corrección?",`«${t.title}» volverá a En desarrollo. ${t.owner||"El equipo"} podrá consultar tu observación en la actividad.`,"Confirmar corrección",note=>commit(t.id,version,{...t,status:"progress",feedback:note},"Corrección solicitada"),true);
});
$("skip").onclick=e=>{e.preventDefault();$("contenido").focus()};
$("menu").onclick=()=>{$("sidebar").classList.add("open");$("menu").setAttribute("aria-expanded","true");$("scrim").hidden=false;$("sidebar").querySelector("a").focus()};
$("scrim").onclick=()=>{closeMenu();$("menu").focus()};
$("sidebar").addEventListener("click",e=>{if(e.target.closest("a"))closeMenu()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("sidebar").classList.contains("open")){closeMenu();$("menu").focus()}});
$("dismiss").onclick=dismissNotice;$("undo").onclick=()=>undo($("undo").dataset.uid);
function onRoute(){if(dialog.open)dialog.close();closeMenu();const [p,s]=route();if(p==="tareas"&&(s||currentPage!=="tareas")){filters=initialFilters();filters.status=Object.hasOwn(labels,s)?s:""}else if(p==="tareas"&&!s)filters.status="";render();window.scrollTo(0,0);$("contenido").focus({preventScroll:true})}
window.addEventListener("hashchange",onRoute);
window.addEventListener("storage",e=>{
 if(e.key!==key||!e.newValue)return;
 const previous=workspaceId,wasFinished=finished(),editing=$("task-form")||$("update-form")||$("project-form");
 refreshStored();
 if(previous!==workspaceId||wasFinished!==finished()){
  if(dialog.open)dialog.close();dismissNotice();filters=initialFilters();
  if(previous!==workspaceId)go("panel");render();return
 }
 if(dialog.open||editing){
  if($("owner")){const selected=$("owner").value;$("owner").innerHTML=options([["","Selecciona un integrante"],...members.map(m=>[m,m])],selected)}
  flash("Otra pestaña actualizó el proyecto.");return
 }
 render();
});
onRoute();if(!storageOK)flash("El navegador no permite guardar datos. Los cambios durarán esta sesión.");

