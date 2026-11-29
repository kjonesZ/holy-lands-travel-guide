const places = [
  {id:"thessalonica", name:"Thessalonica", country:"Greece", icon:"Θ", region:"MACEDONIA · GREECE", latitude:40.6401, longitude:22.9444, color:"#d8e8dd", story:"Paul and Silas teach in the city; some believe, and a new church begins.", passage:"Acts 17:1–9", letter:"1 Thessalonians 1:1–10", prompt:"What did the people in Thessalonica do when they heard the message?", mapQuery:"Thessaloniki Greece"},
  {id:"berea", name:"Berea", country:"Greece", icon:"Β", region:"MACEDONIA · GREECE", latitude:40.5244, longitude:22.2026, color:"#e9dfc8", story:"The Bereans listen carefully and examine the Scriptures each day.", passage:"Acts 17:10–15", prompt:"What made the Bereans’ way of listening special?", mapQuery:"Berea Greece"},
  {id:"philippi", name:"Philippi", country:"Greece", icon:"Φ", region:"MACEDONIA · GREECE", latitude:41.0143, longitude:24.2864, color:"#d9e5ed", story:"Paul and Silas meet Lydia, are jailed, and share the good news with a jailer.", passage:"Acts 16:11–40", prompt:"Who did Paul meet, and what happened in the jail?", mapQuery:"Philippi Greece"},
  {id:"athens", name:"Athens", country:"Greece", icon:"Α", region:"ATTICA · GREECE", latitude:37.9838, longitude:23.7275, color:"#e9d9d1", story:"Paul speaks about the one true God at the Areopagus.", passage:"Acts 17:16–34", prompt:"How did Paul connect his message with what people already knew?", mapQuery:"Athens Greece"},
  {id:"rome", name:"Rome", country:"Italy", icon:"R", region:"ITALY", latitude:41.9028, longitude:12.4964, color:"#eddfc8", story:"After a storm and shipwreck, Paul arrives in Rome and teaches while under guard.", passage:"Acts 27:1–28:31", prompt:"What happened on Paul’s voyage, and how did he keep teaching?", mapQuery:"Rome Italy"},
  {id:"jerusalem", name:"Jerusalem", country:"Judea", icon:"✦", region:"JUDEA", latitude:31.7683, longitude:35.2137, color:"#e8d8c8", story:"Jesus’ followers gather, and the good news is shared at Pentecost.", passage:"Acts 1:4–12; 2:1–41", prompt:"What happened at Pentecost, and how did the crowd respond?", mapQuery:"Jerusalem"}
];

const storageKey = "waynesville-holy-lands-travel-guide-v1";
const defaultState = {selected:["thessalonica"], order:["thessalonica"], tripType:"cruise", title:"", notes:{}};
let state = loadState();
const grid = document.querySelector("#destination-grid");
const list = document.querySelector("#itinerary-list");
const empty = document.querySelector("#empty-itinerary");
const titleInput = document.querySelector("#trip-title");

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
