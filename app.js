const places = [
  {id:"thessalonica", name:"Thessalonica", country:"Greece", icon:"Θ", region:"MACEDONIA · GREECE", latitude:40.6401, longitude:22.9444, color:"#d8e8dd", story:"Paul and Silas teach in the city; some believe, and a new church begins.", passage:"Acts 17:1–9", letter:"1 Thessalonians 1:1–10", prompt:"What did the people in Thessalonica do when they heard the message?", mapQuery:"Thessaloniki Greece"},
  {id:"berea", name:"Berea", country:"Greece", icon:"Β", region:"MACEDONIA · GREECE", latitude:40.5244, longitude:22.2026, color:"#e9dfc8", story:"The Bereans listen carefully and examine the Scriptures each day.", passage:"Acts 17:10–15", prompt:"What made the Bereans’ way of listening special?", mapQuery:"Berea Greece"},
  {id:"philippi", name:"Philippi", country:"Greece", icon:"Φ", region:"MACEDONIA · GREECE", latitude:41.0143, longitude:24.2864, color:"#d9e5ed", story:"Paul and Silas meet Lydia, are jailed, and share the good news with a jailer.", passage:"Acts 16:11–40", prompt:"Who did Paul meet, and what happened in the jail?", mapQuery:"Philippi Greece"},
  {id:"athens", name:"Athens", country:"Greece", icon:"Α", region:"ATTICA · GREECE", latitude:37.9838, longitude:23.7275, color:"#e9d9d1", story:"Paul speaks about the one true God at the Areopagus.", passage:"Acts 17:16–34", prompt:"How did Paul connect his message with what people already knew?", mapQuery:"Athens Greece"},
  {id:"rome", name:"Rome", country:"Italy", icon:"R", region:"ITALY", latitude:41.9028, longitude:12.4964, color:"#eddfc8", story:"After a storm and shipwreck, Paul arrives in Rome and teaches while under guard.", passage:"Acts 27:1–28:31", prompt:"What happened on Paul’s voyage, and how did he keep teaching?", mapQuery:"Rome Italy"},
  {id:"jerusalem", name:"Jerusalem", country:"Judea", icon:"✦", region:"JUDEA", latitude:31.7683, longitude:35.2137, color:"#e8d8c8", story:"Jesus’ followers gather, and the good news is shared at Pentecost.", passage:"Acts 1:4–12; 2:1–41", prompt:"What happened at Pentecost, and how did the crowd respond?", mapQuery:"Jerusalem"},
  {id:"corinth", name:"Corinth", country:"Greece", icon:"Κ", region:"CORINTHIA · GREECE", latitude:37.904935, longitude:22.878805, color:"#eddfc8", story:"Paul stays in Corinth, teaches, and helps a church grow in this busy city.", passage:"Acts 18:1–18", letter:"1 Corinthians 1:1–2", prompt:"What work did Paul do in Corinth, and how long did he stay?", mapQuery:"Ancient Corinth Greece"},
  {id:"ephesus", name:"Ephesus", country:"Türkiye", icon:"Ε", region:"IONIA · ASIA MINOR", latitude:37.941389, longitude:27.340556, color:"#d9e5ed", story:"Paul teaches in Ephesus, and many people hear the message about Jesus.", passage:"Acts 19:1–20; 19:23–41", prompt:"How did the message spread in Ephesus, and why did some people oppose it?", mapQuery:"Ephesus Türkiye"},
  {id:"derbe", name:"Derbe", country:"Türkiye", icon:"Δ", region:"LYCAONIA · ASIA MINOR", latitude:37.348025, longitude:33.362018, color:"#e9dfc8", story:"Paul and Barnabas preach in Derbe and make many disciples.", passage:"Acts 14:20–21; 16:1", prompt:"What did Paul and Barnabas do after they arrived in Derbe?", mapQuery:"Derbe Kerti Hoyuk Türkiye"},
  {id:"cyprus", name:"Cyprus (Paphos)", country:"Cyprus", icon:"Κ", region:"PAPHOS · CYPRUS", latitude:34.758333, longitude:32.405556, color:"#d8e8dd", story:"Paul and Barnabas share the message on Cyprus; the governor Sergius Paulus believes.", passage:"Acts 13:4–12", prompt:"Who listened to Paul and Barnabas at Paphos?", mapQuery:"Paphos Cyprus"},
  {id:"crete", name:"Crete (Fair Havens)", country:"Greece", icon:"Κ", region:"SOUTHERN CRETE · GREECE", latitude:34.929694, longitude:24.800306, color:"#e9d9d1", story:"On the voyage to Rome, Paul’s ship stops at Fair Havens on Crete.", passage:"Acts 27:7–13", prompt:"What warning did Paul give while the ship was at Fair Havens?", mapQuery:"Fair Havens Crete Greece"},
  {id:"malta", name:"Malta", country:"Malta", icon:"Μ", region:"MEDITERRANEAN ISLAND", latitude:35.948333, longitude:14.400556, color:"#e8d8c8", story:"After a shipwreck, Paul and the others reach Malta, where the islanders welcome them.", passage:"Acts 28:1–10", prompt:"How did the people of Malta treat Paul and his companions?", mapQuery:"St Paul’s Bay Malta"}
];
const storageKey = "waynesville-holy-lands-travel-guide-v1";
const defaultState = {selected:["thessalonica"], order:["thessalonica"], tripType:"cruise", title:"", notes:{}};
let state = loadState();
const grid = document.querySelector("#destination-grid");
const list = document.querySelector("#itinerary-list");
const empty = document.querySelector("#empty-itinerary");
const titleInput = document.querySelector("#trip-title");
const printPlan = document.createElement("section");
printPlan.id = "print-plan-content";
printPlan.className = "print-plan";
printPlan.setAttribute("aria-label", "Printable trip plan");
document.querySelector(".planner-section").append(printPlan);
function loadState(){
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(!saved || typeof saved!=="object") return structuredClone(defaultState);
    const valid=places.map(p=>p.id);
    const selected=Array.isArray(saved.selected)?saved.selected.filter(id=>valid.includes(id)):defaultState.selected;
    const order=Array.isArray(saved.order)?saved.order.filter((id,i,a)=>valid.includes(id)&&selected.includes(id)&&a.indexOf(id)===i):selected;
    for(const id of selected) if(!order.includes(id)) order.push(id);
    return {selected,order,tripType:saved.tripType==="land"?"land":"cruise",title:typeof saved.title==="string"?saved.title.slice(0,60):"",notes:saved.notes&&typeof saved.notes==="object"?saved.notes:{}};
  }catch{return structuredClone(defaultState)}
}
function saveState(message="Your plan saves on this device"){
  try{localStorage.setItem(storageKey,JSON.stringify(state));document.querySelector("#save-message").textContent=message;}
  catch{document.querySelector("#save-message").textContent="This browser cannot save the plan";}
}
function escapeAttr(value){return String(value??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;")}

function renderPlaces(){
  grid.innerHTML="";
  for(const place of places){
    const card=document.createElement("article");card.className="destination-card";
    card.innerHTML=`<div class="card-top" style="--card-color:${place.color}"><span class="card-icon" aria-hidden="true">${place.icon}</span><span class="card-region">${place.region}</span></div>
      <div class="card-content"><h3>${place.name}</h3><p class="card-lead">${place.story}</p>
      <div class="bible-ref"><strong>Read in your Bible</strong><span>${place.passage}</span></div>${place.letter?`<div class="bible-ref"><strong>Related letter</strong><span>${place.letter}</span></div>`:""}
      <p class="guide-question"><strong>Guide question:</strong> ${place.prompt}</p>
      <label class="research-label" for="note-${place.id}">My tour-guide notes</label><textarea class="research-note" id="note-${place.id}" data-note="${place.id}" maxlength="600" placeholder="Write the Bible story in your own words…">${escapeAttr(state.notes[place.id]||"")}</textarea>
      <div class="card-footer"><label class="checked-label"><input type="checkbox" data-place="${place.id}" ${state.selected.includes(place.id)?"checked":""}><span>Add this stop</span></label><a class="place-link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.mapQuery)}" target="_blank" rel="noreferrer" aria-label="Find ${place.name} on a map">Find on map</a></div></div>`;
    grid.append(card);
  }
}

function renderItinerary(){
  list.innerHTML="";
  const selectedOrder=state.order.filter(id=>state.selected.includes(id));
  empty.hidden=selectedOrder.length!==0;
  document.querySelector("#stop-count").textContent=`${selectedOrder.length} ${selectedOrder.length===1?"stop":"stops"}`;
  for(const [index,id] of selectedOrder.entries()){
    const place=places.find(p=>p.id===id);if(!place) continue;
    const li=document.createElement("li");
    const text=document.createElement("div");text.innerHTML=`<span class="stop-name">${place.name}</span><br><span class="stop-meta">${place.country} · ${place.passage}</span>`;li.append(text);
    const controls=document.createElement("div");controls.className="stop-buttons";
    const up=document.createElement("button");up.className="icon-button";up.type="button";up.textContent="↑";up.setAttribute("aria-label",`Move ${place.name} earlier`);up.disabled=index===0;up.addEventListener("click",()=>moveStop(id,-1));
    const down=document.createElement("button");down.className="icon-button";down.type="button";down.textContent="↓";down.setAttribute("aria-label",`Move ${place.name} later`);down.disabled=index===selectedOrder.length-1;down.addEventListener("click",()=>moveStop(id,1));
    const remove=document.createElement("button");remove.className="icon-button remove";remove.type="button";remove.textContent="×";remove.setAttribute("aria-label",`Remove ${place.name}`);remove.addEventListener("click",()=>togglePlace(id,false));
    controls.append(up,down,remove);li.append(controls);list.append(li);
  }
  titleInput.value=state.title;
  document.querySelector("#route-title").textContent=state.title.trim()||"OUR CLASS JOURNEY";
  document.querySelectorAll("[data-place]").forEach(input=>{input.checked=state.selected.includes(input.dataset.place)});
  renderMap(selectedOrder);
}
function moveStop(id,delta){const arr=state.order.filter(x=>state.selected.includes(x));const i=arr.indexOf(id),j=i+delta;if(j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]];state.order=arr;renderItinerary();saveState();}
function togglePlace(id,checked){
  if(checked&&!state.selected.includes(id)){state.selected.push(id);state.order.push(id)}
  if(!checked){state.selected=state.selected.filter(x=>x!==id);state.order=state.order.filter(x=>x!==id)}
  renderItinerary();saveState();
}
let mapInstance;
let routeLine;
function initMap(){
  mapInstance=L.map("interactive-map",{scrollWheelZoom:false}).setView([38.8,23.7],5);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>'}).addTo(mapInstance);
  routeLine=L.polyline([],{color:"#e76f51",weight:3,dashArray:"5 8",opacity:.9}).addTo(mapInstance);
  mapInstance.fitBounds(L.latLngBounds(places.map(p=>[p.latitude,p.longitude])).pad(.14));
}
function renderMap(ids){
  if(!mapInstance)return;
  const chosen=ids.map(id=>places.find(p=>p.id===id)).filter(Boolean);
  routeLine.setLatLngs(chosen.map(p=>[p.latitude,p.longitude]));
  document.querySelectorAll(".student-map-marker").forEach(marker=>marker.remove());
  for(const place of places){
    const n=ids.indexOf(place.id), selected=n!==-1;
    const icon=L.divIcon({className:"student-map-marker",html:`<span class="map-marker${selected?" is-selected":""}" aria-label="${place.name}${selected?", stop "+(n+1):""}">${selected?n+1:"•"}</span>`,iconSize:[30,38],iconAnchor:[15,34]});
    const marker=L.marker([place.latitude,place.longitude],{icon,title:place.name}).addTo(mapInstance);
    marker.bindTooltip(place.name,{direction:"top",offset:[0,-27]});
    const popup=document.createElement("div");popup.className="map-popup";
    const h=document.createElement("strong");h.textContent=place.name;
    const region=document.createElement("span");region.textContent=place.region;
    const read=document.createElement("span");read.textContent="Read: "+place.passage;
    const button=document.createElement("button");button.type="button";button.className="map-popup-button";button.textContent=selected?"Remove this stop":"Add this stop";
    button.addEventListener("click",()=>togglePlace(place.id,!state.selected.includes(place.id)));
    popup.append(h,region,read,button);marker.bindPopup(popup);
  }
}
grid.addEventListener("change",event=>{const input=event.target.closest("[data-place]");if(input)togglePlace(input.dataset.place,input.checked)});
grid.addEventListener("input",event=>{const input=event.target.closest("[data-note]");if(!input)return;state.notes[input.dataset.note]=input.value;saveState()});
document.querySelectorAll('input[name="tripType"]').forEach(input=>{input.checked=input.value===state.tripType;input.addEventListener("change",()=>{state.tripType=input.value;document.querySelector("#route-type-label").textContent=input.value==="cruise"?"CRUISE PLAN":"LAND JOURNEY";saveState()})});
titleInput.addEventListener("input",()=>{state.title=titleInput.value.slice(0,60);document.querySelector("#route-title").textContent=state.title.trim()||"OUR CLASS JOURNEY";saveState()});
document.querySelector("#print-plan").addEventListener("click",()=>{if(!state.selected.length){empty.focus?.();return}window.print()});
document.querySelector("#clear-plan").addEventListener("click",()=>{state=structuredClone(defaultState);renderPlaces();renderItinerary();document.querySelector('input[name="tripType"][value="cruise"]').checked=true;document.querySelector("#route-type-label").textContent="CRUISE PLAN";saveState("A fresh trip plan is ready")});
initMap();renderPlaces();renderItinerary();document.querySelector("#route-type-label").textContent=state.tripType==="cruise"?"CRUISE PLAN":"LAND JOURNEY";saveState();


function renderPrintPlan(){
  printPlan.replaceChildren();
  const selectedOrder=state.order.filter(id=>state.selected.includes(id));
  const heading=document.createElement("h2");
  heading.textContent=state.title.trim()||"Our class journey";
  printPlan.append(heading);
  const meta=document.createElement("p");
  meta.className="print-plan-meta";
  meta.textContent=`${state.tripType==="cruise"?"Cruise plan":"Land journey"} · ${selectedOrder.length} ${selectedOrder.length===1?"stop":"stops"}`;
  printPlan.append(meta);
  selectedOrder.forEach((id,index)=>{
    const place=places.find(item=>item.id===id);
    if(!place)return;
    const article=document.createElement("article");
    article.className="print-stop";
    const name=document.createElement("h3");
    name.textContent=`${index+1}. ${place.name}`;
    const reading=document.createElement("p");
    reading.className="print-reading";
    reading.textContent=`Bible reading: ${place.passage}${place.letter?` · Related letter: ${place.letter}`:""}`;
    const story=document.createElement("p");
    story.className="print-story";
    story.textContent=place.story;
    const notesHeading=document.createElement("strong");
    notesHeading.textContent="Student tour-guide notes";
    const notes=document.createElement("p");
    notes.className="print-student-text";
    notes.textContent=String(state.notes[place.id]||"").trim()||"No tour-guide notes entered for this stop.";
    article.append(name,reading,story,notesHeading,notes);
    printPlan.append(article);
  });
}
document.querySelector("#print-plan").addEventListener("click",renderPrintPlan,true);
