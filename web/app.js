const $=i=>document.getElementById(i),load=(k,d)=>{try{return JSON.parse(localStorage[k])}catch(e){return d}},save=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch(e){}};
const uid=()=>Math.random().toString(36).slice(2,10),me=load('me',uid());save('me',me);
let N,pos=load('pos',null),msgs=load('msgs',[]),peers={},events=[],map,layer,manual=false;
function el(p,text,cls='c'){const d=document.createElement('div');d.className=cls;d.textContent=text;p.appendChild(d);return d}
['Alerts','Map','Mesh','Safety'].forEach(n=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>tab(n);document.querySelector('nav').appendChild(b)});
function tab(n){document.querySelectorAll('section').forEach(s=>s.className=s.id==n?'on':'');if(n=='Map'&&map){map.invalidateSize();draw()}}
const SAFE={Earthquake:'DROP, COVER, HOLD ON under a sturdy table or beside an inner wall. Stay away from glass. Once shaking stops, move to open ground. No lifts.',
Tsunami:'Go NOW to high ground or far inland. If you cannot, climb to an upper floor of a strong concrete building. Strong shaking or a receding sea is your warning. Do not return until officials say so.',
Flood:'Move to higher ground or an upper floor. Never walk or drive through moving water. Switch off power if safe. Avoid closed attics where you can be trapped.',
Cyclone:'Stay in a strong building, in an inner room away from windows. Leave if told to evacuate or if in a surge zone. The calm eye is not the end.'};
for(const k in SAFE)el($('Safety'),k+'\n'+SAFE[k]);el($('Safety'),'India emergency number: 112');
function km(a,b,c,d){const r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))}
// ---- mesh ----
function packet(type,text){return{p:'DRMESH2',id:uid()+uid(),node:me,name:$('nm').value||me,type,text,ts:Date.now(),hops:0,lat:pos&&pos[0],lon:pos&&pos[1]}}
function tx(o){N.send(JSON.stringify(o))}
function keep(o){msgs.push(o);msgs=msgs.filter(m=>Date.now()-m.ts<864e5).slice(-100);save('msgs',msgs);show()}
function send(text,type='chat'){const o=packet(type,text);o.acks=[];keep(o);tx(o)}
function say(){const t=$('tx').value.trim();if(t){send(t.slice(0,500));$('tx').value=''}}
function sos(){if(confirm('Send SOS with your location to everyone on this network?'))send('SOS: I need help','sos')}
window.rx=s=>{let o;try{o=JSON.parse(s)}catch(e){return}if(o.p!='DRMESH2'||o.node==me)return;
 const fresh=!peers[o.node];if(o.type=='hello'){peers[o.node]={name:o.name,t:Date.now()};if(fresh)msgs.slice(-30).forEach((m,i)=>setTimeout(()=>tx(m),i*60));return showPeers()}
 if(o.type=='ack'){const m=msgs.find(m=>m.id==o.ref);if(m&&m.node==me&&!m.acks.includes(o.name)){m.acks.push(o.name);save('msgs',msgs);show()}return}
 if(o.type=='sos'){const a=packet('ack','');a.ref=o.id;tx(a)}
 if(msgs.some(m=>m.id==o.id))return;o.acks=[];keep(o);if(o.type=='sos')N.alarm();
 if(o.hops<4){o.hops++;tx(o)}};
function show(){$('log').textContent='';[...msgs].sort((a,b)=>b.ts-a.ts).forEach(m=>el($('log'),`${m.node==me?'You':m.name} · ${new Date(m.ts).toLocaleTimeString()}\n${m.text}`+(m.type=='sos'&&m.lat!=null?`\n📍 ${(+m.lat).toFixed(5)}, ${(+m.lon).toFixed(5)}`:'')+(m.acks&&m.acks.length?'\nReceived by '+m.acks.join(', '):''),m.type=='sos'?'c a':'c'))}
function showPeers(){for(const k in peers)if(Date.now()-peers[k].t>20000)delete peers[k];const n=Object.values(peers).map(p=>p.name);$('pe').textContent=n.length?n.length+' nearby: '+n.join(', '):'No peers yet. Join the same Wi-Fi or hotspot and keep the app open.'}
// ---- data ----
async function J(u,o){const c=new AbortController;setTimeout(()=>c.abort(),20000);const r=await fetch(u,{...o,signal:c.signal});if(!r.ok)throw Error(r.status);return r.json()}
const waits={};window.got=(id,t)=>{waits[id]&&waits[id](t)};
const nget=u=>new Promise((ok,no)=>{const id=uid();waits[id]=t=>{try{ok(JSON.parse(t))}catch(e){no(e)}};setTimeout(()=>no('timeout'),20000);N.get(id,u)});
window.gps=(a,b)=>{if(manual)return;const first=!pos||km(pos[0],pos[1],a,b)>5;pos=[a,b];save('pos',pos);if(first)refresh()};
async function find(){try{const d=await J('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q='+encodeURIComponent($('q').value));manual=true;pos=[+d[0].lat,+d[0].lon];save('pos',pos);refresh()}catch(e){alert('Place not found, or no internet')}}
async function refresh(){if(!pos){$('st').textContent='Waiting for location (or set a place)';return}const [a,b]=pos,bad=[];$('st').textContent='Updating…';let ev=[];
 try{(await J('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson')).features.forEach(f=>{const[lon,lat]=f.geometry.coordinates,p=f.properties,d=km(a,b,lat,lon),ts=p.tsunami&&d<3000;if(d<500||ts)ev.push({type:ts?'Tsunami':'Earthquake',title:p.title+(ts?' (USGS tsunami flag: check INCOIS)':''),lat,lon,d})})}catch(e){bad.push('USGS')}
 try{(await nget('https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?eventlist=TC;FL')).features.forEach(f=>{const p=f.properties,type={TC:'Cyclone',FL:'Flood'}[p.eventtype];if(!type||String(p.iscurrent)!='true')return;const[lon,lat]=f.geometry.coordinates,d=km(a,b,lat,lon);if(d<1000)ev.push({type,title:(p.name||type)+' ['+p.alertlevel+' alert]',lat,lon,d})})}catch(e){bad.push('GDACS')}
 events=ev.sort((x,y)=>x.d-y.d);$('al').textContent='';
 if(!ev.length)el($('al'),bad.length?'Could not check every feed. This does NOT mean you are safe.':'No matching events in these feeds. Still follow official IMD / INCOIS warnings.');
 ev.forEach(x=>el($('al'),`${x.type} · ${x.d.toFixed(0)} km\n${x.title}\n\n${SAFE[x.type]}`,'c a'));
 $('st').textContent=`${a.toFixed(3)}, ${b.toFixed(3)} · ${new Date().toLocaleTimeString()}`+(bad.length?' · UNAVAILABLE: '+bad.join(', '):'');draw();places()}
async function places(){const[a,b]=pos;try{const d=await J('https://overpass-api.de/api/interpreter',{method:'POST',body:new URLSearchParams({data:`[out:json][timeout:15];nwr(around:10000,${a},${b})[amenity~"^(hospital|police|fire_station|shelter|clinic)$"];out center 80;`})});
 const p=d.elements.map(e=>{const lat=e.lat||e.center.lat,lon=e.lon||e.center.lon;return{name:(e.tags.name||'Unnamed')+' ('+e.tags.amenity+')',lat,lon,d:km(a,b,lat,lon)}}).sort((x,y)=>x.d-y.d).slice(0,20);save('places',p)}catch(e){}draw()}
async function route(p){try{const r=(await J(`https://router.project-osrm.org/route/v1/driving/${pos[1]},${pos[0]};${p.lon},${p.lat}?overview=full&geometries=geojson`)).routes[0];draw(r.geometry);alert(`${(r.distance/1000).toFixed(1)} km, about ${Math.ceil(r.duration/60)} min by road. Hazards and closures are NOT checked.`)}catch(e){alert('Routing needs internet')}}
function draw(geo){const P=load('places',[]);$('pl').textContent='';P.forEach(p=>el($('pl'),`${p.name} · ${p.d.toFixed(1)} km (tap for route)`).onclick=()=>route(p));
 if(!map||!pos)return;layer.clearLayers();const dot=(x,c)=>L.circleMarker(x,{color:c}).addTo(layer);map.setView(pos,12);dot(pos,'blue');events.forEach(e=>dot([e.lat,e.lon],'red'));P.forEach(p=>dot([p.lat,p.lon],'green'));msgs.forEach(m=>m.type=='sos'&&m.lat!=null&&dot([m.lat,m.lon],'orange'));if(geo)map.fitBounds(L.geoJSON(geo).addTo(layer).getBounds())}
function start(n){N=n;map=L.map('m').setView([22,79],4);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors'}).addTo(map);layer=L.layerGroup().addTo(map);
 $('nm').value=load('name','');$('nm').onchange=()=>save('name',$('nm').value);tab('Alerts');show();showPeers();
 const hello=()=>{tx(packet('hello',''));showPeers()};hello();setInterval(hello,5000);refresh();setInterval(refresh,300000);N.ready()}
if(window.Android)start(Android);
