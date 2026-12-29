'use strict';
/* Page de la famille : appui de 3 secondes sur la date, puis un petit calcul. */
const fam=$('#famille');
function porte(){tais();const a=3+Math.random()*6|0,b=4+Math.random()*5|0;const r=prompt(`Page de la famille.\nCombien font ${a} + ${b} ?`);if(r!==null&&+r===a+b)famille();else accueil()}
async function sauve(){try{await garde();prochain=0;rapide=Date.now()+6e5;return true}catch(e){alert('Enregistrement impossible sur cet iPad. Rien n’est perdu à l’écran, mais fermez puis rouvrez l’application avant de continuer.');return false}}
function famille(){va('famille');app.innerHTML='';fam.hidden=false;apparence();
  const seul=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
  const jrs=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return `${d.toLocaleDateString('fr-FR',{weekday:'short'})} ${E.journal[cleJour(d)]||0}`}).join(' · ');
  const auj=cleJour(new Date());const futures=E.visites.filter(v=>v.semaine||v.date>=auj).sort((a,b)=>a.date.localeCompare(b.date));
  fam.innerHTML=`<div class="tete"><h1>Page de la famille</h1><button id="f-fin">Terminé</button></div>
  ${seul?'':'<section class="avis"><b>À faire d’abord :</b> dans Safari, touchez Partager puis « Sur l’écran d’accueil », et ouvrez l’application depuis sa nouvelle icône. Les photos ajoutées ici, dans Safari, n’y seraient pas.</section>'}
  <section><h2>Les personnes</h2><small>Un visage par photo, en gros plan. Il faut au moins 2 personnes ; en dessous, le jeu montre des dessins d’exemple.</small>
   ${E.personnes.map((p,i)=>`<div class="l">${p.photos[0]?`<img src="${src(p.photos[0])}" alt="">`:''}<div><b>${esc(p.nom)}</b><br><small>${esc(p.lien)} · ${p.photos.length} photo${p.photos.length>1?'s':''}${p.son?' · voix enregistrée':''}</small></div><button class="b2" data-mp="${i}">Modifier</button></div>`).join('')}<br><button id="f-pers">Ajouter une personne</button></section>
  <section><h2>Sa vie</h2><small>Le jeu « Ma vie » : des questions sur elle, son métier, ses maisons, ses goûts. Rien ne quitte cet iPad.</small>
   ${E.vie.map((v,i)=>`<div class="l">${v.photo?`<img src="${src(v.photo)}" alt="">`:''}<div><b>${esc(v.q)}</b><br><small>${esc(v.b)}</small></div><button class="b2" data-mv="${i}">Modifier</button></div>`).join('')}<br><div class="bts"><button id="f-vie">Ajouter une question</button><button class="b2" id="f-vf">Ajouter un fichier reçu</button></div><div id="f-voix"></div></section>
  <section><h2>Visites et rendez-vous</h2><small>Ils s’affichent le jour même, puis disparaissent seuls.</small>
   ${futures.map(v=>`<div class="l"><div><b>${esc(v.texte)}</b><br><small>${v.semaine?'chaque '+nomJour(new Date(v.date+'T12:00')):new Date(v.date+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}${v.heure?' à '+heureEcrite(v.heure):''}</small></div><button class="sup" data-sv="${v.id}">Supprimer</button></div>`).join('')}
   <br><label>Quoi <input id="v-t" maxlength="60" placeholder="Julie vient te voir"></label><label>Date <input id="v-d" type="date" value="${auj}"></label><label>Heure (facultatif) <input id="v-h" type="time"></label><label>Répéter <select id="v-s"><option value="">Une seule fois</option><option value="1">Chaque semaine</option></select></label><button id="v-ok">Ajouter</button></section>
  <section><h2>Ses questions</h2><small>« Quel jour sommes-nous ? » et « Qui vient aujourd’hui ? » répondent toutes seules. « Où suis-je ? » apparaît quand le lieu est rempli plus bas.</small>
   ${E.questions.map((q,i)=>`<div class="l"><div><b>${esc(q.q)}</b><br><small>${esc(q.r)}${q.son?' · voix enregistrée':''}</small></div><button class="b2" data-mq="${i}">Modifier</button></div>`).join('')}<br><button id="f-q">Ajouter une question</button></section>
  <section><h2>Réglages</h2><label>Son prénom <input id="r-p" maxlength="30" value="${esc(E.prenom)}"></label><label>Où elle habite, après « Tu es… » <input id="r-l" maxlength="80" placeholder="à la maison, chez Julie" value="${esc(E.lieu)}"></label>
   <label>L’application lui dit <select id="r-t"><option value="1">tu</option><option value="" ${E.tu?'':'selected'}>vous</option></select></label>
   <label>Difficulté <select id="r-f"><option value="">S’adapte toute seule</option><option value="1" ${E.facile?'selected':''}>Toujours facile</option></select></label>
   <label>Couleurs <select id="r-c"><option value="noir">Fond noir, texte jaune (vue très faible)</option><option value="clair" ${E.couleurs==='clair'?'selected':''}>Fond clair, texte noir</option></select></label><label>Taille <select id="r-g"><option value="1">Très grand, 2 choix à la fois</option><option value="" ${E.geant?'':'selected'}>Grand, jusqu’à 4 choix</option></select></label>
   <label>Voix <select id="r-v"><option value="">Voix naturelle (conseillé)</option>${(synth?synth.getVoices():[]).filter(v=>/^fr/i.test(v.lang)).map(v=>`<option value="${esc(v.voiceURI)}" ${v.voiceURI===E.voix?'selected':''}>${esc(v.name)}</option>`).join('')}</select></label>
   <label>Vitesse de la voix <input id="r-r" type="range" min=".5" max="1" step=".05" value="${E.vitesse}"></label><button class="b2" id="r-e">Écouter</button></section>
  <section><h2>Bilan de la semaine</h2>${bilan()}<p><small>Parties par jour : ${jrs}</small></p></section>
  <section><h2>Les jeux proposés</h2><small>Décochez ceux qui la fatiguent ou l’agacent.</small>${Object.entries(JEUX).map(([k,j])=>`<label class="case"><input type="checkbox" data-jeu="${k}" ${E.caches.includes(k)?'':'checked'}> ${j[0]} ${j[1]}</label>`).join('')}</section>
  <section><h2>Copie de sauvegarde</h2><small>Tout reste sur cet iPad. Gardez une copie : elle contient les photos et les voix.</small><br><br><div class="bts"><button class="b2" id="s-e">Enregistrer une copie</button><button class="b2" id="s-i">Remettre une copie</button><input id="s-f" type="file" accept="application/json,.json" hidden></div></section>`;
  const q=s=>fam.querySelector(s),regle=(s,f)=>q(s).onchange=async e=>{f(e.target.value);await sauve();apparence()};
  q('#f-fin').onclick=()=>{fam.hidden=true;fam.innerHTML='';accueil()};
  q('#f-pers').onclick=()=>fichePersonne(null);fam.querySelectorAll('[data-mp]').forEach(b=>b.onclick=()=>fichePersonne(+b.dataset.mp));
  peintVoix();q('#f-vie').onclick=()=>ficheVie(null);q('#f-vf').onclick=()=>q('#s-f').click();fam.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>ficheVie(+b.dataset.mv));
  q('#f-q').onclick=()=>ficheQuestion(null);fam.querySelectorAll('[data-mq]').forEach(b=>b.onclick=()=>ficheQuestion(+b.dataset.mq));
  fam.querySelectorAll('[data-sv]').forEach(b=>b.onclick=async()=>{if(!confirm('Supprimer cette visite ?'))return;E.visites=E.visites.filter(v=>v.id!==b.dataset.sv);await sauve();famille()});
  q('#v-ok').onclick=async()=>{const t=q('#v-t').value.trim(),d=q('#v-d').value;if(!t||!d)return alert('Il manque le texte ou la date.');E.visites=E.visites.filter(v=>v.semaine||v.date>=auj);E.visites.push({id:ident(),texte:t,date:d,heure:q('#v-h').value,semaine:!!q('#v-s').value});if(await sauve())famille()};
  regle('#r-p',v=>E.prenom=v.trim());regle('#r-l',v=>E.lieu=v.trim().replace(/[.\s]+$/,''));regle('#r-t',v=>E.tu=!!v);regle('#r-f',v=>E.facile=!!v);regle('#r-c',v=>E.couleurs=v);regle('#r-g',v=>E.geant=!!v);regle('#r-v',v=>E.voix=v);regle('#r-r',v=>E.vitesse=+v);
  fam.querySelectorAll('[data-jeu]').forEach(c=>c.onchange=async()=>{const k=c.dataset.jeu;if(!c.checked&&actifs().length<=1){c.checked=true;return alert('Il faut garder au moins un jeu.')}E.caches=E.caches.filter(x=>x!==k);if(!c.checked)E.caches.push(k);await sauve()});
  q('#r-e').onclick=()=>dis(direJour());q('#s-e').onclick=exporte;q('#s-i').onclick=()=>q('#s-f').click();q('#s-f').onchange=e=>e.target.files[0]&&importe(e.target.files[0]);
  fam.scrollTop=0}

function bilan(){const som=(de,a)=>{const t={};for(let i=de;i<a;i++){const d=new Date();d.setDate(d.getDate()-i);for(const[k,v]of Object.entries(E.bilan[cleJour(d)]||{})){t[k]=t[k]||[0,0];t[k][0]+=v[0];t[k][1]+=v[1]}}return t};
  const s=som(0,7),av=som(7,14),l=Object.entries(s).filter(([k])=>JEUX[k]).sort((a,b)=>b[1][0]-a[1][0]);if(!l.length)return '<small>Rien cette semaine pour l’instant.</small>';
  const tot=o=>Object.values(o).reduce((a,v)=>a+v[0],0);
  const hs=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const h=E.humeur[cleJour(d)];return h===undefined?'':`${d.toLocaleDateString('fr-FR',{weekday:'short'})} ${['😊','😐','😔'][h]}`}).filter(Boolean).join(' · ');
  return `<p><b>${tot(s)} parties</b> cette semaine${tot(av)?`, ${tot(av)} la semaine d’avant`:''}. Le plus joué : <b>${JEUX[l[0][0]][1]}</b>.</p>${hs?`<p>Humeur : ${hs}</p>`:''}${l.map(([k,v])=>`<div class="l"><div>${JEUX[k][0]} ${JEUX[k][1]}</div><small>${v[0]} partie${v[0]>1?'s':''}${['ballons','coloriage','gym'].includes(k)?'':` · ${v[1]} sans aide`}</small></div>`).join('')}<p><small>Un repère pour la famille, pas un avis médical.</small></p>`}

/* Enregistreur de voix : l'iPad ne garde que ce qu'on a validé. */
function enregistreur(zone,actuel,change){let rec=null;const peint=()=>{zone.innerHTML=`<div class="bts"><button class="b2" data-r>${rec?'⏹ Arrêter':actuel?'Réenregistrer la voix':'🎤 Enregistrer une voix'}</button>${actuel&&!rec?'<button class="b2" data-e>Écouter</button><button class="sup" data-s>Supprimer la voix</button>':''}</div>`;
    zone.querySelector('[data-r]').onclick=async()=>{if(rec){rec.stop();return}
      let flux;canal('auto');try{flux=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){canal('playback');return alert('Le micro n’est pas autorisé. Réglages → Safari → Micro.')}
      const m=[];rec=new MediaRecorder(flux);rec.ondataavailable=e=>e.data.size&&m.push(e.data);rec.onstop=async()=>{flux.getTracks().forEach(t=>t.stop());rec=null;refait();actuel=await new Blob(m).arrayBuffer();change(actuel);peint()};rec.start();const r=rec;setTimeout(()=>r.state==='recording'&&r.stop(),20000);peint()};
    const e=zone.querySelector('[data-e]');if(e){e.onclick=()=>{tais();joue(actuel,parole)};zone.querySelector('[data-s]').onclick=()=>{actuel=null;change(null);peint()}}};peint()}

function fichePersonne(i){const p=i===null?{id:ident(),nom:'',lien:'',photos:[],son:null}:{...E.personnes[i],photos:[...E.personnes[i].photos]};
  fam.innerHTML=`<div class="tete"><h1>${i===null?'Nouvelle personne':esc(p.nom)}</h1><button class="b2" id="p-an">Annuler</button></div><section><label>Prénom, comme elle l’appelle <input id="p-n" maxlength="24" value="${esc(p.nom)}"></label><label>Qui est-ce pour elle ? <input id="p-l" maxlength="50" list="liens" placeholder="ta petite-fille" value="${esc(p.lien)}"></label>
  <h2>Photos</h2><div id="p-ph" class="bts"></div><br><button class="b2" id="p-aj">Ajouter une photo</button><input id="p-f" type="file" accept="image/*" hidden><div id="p-c"></div></section>
  <section><h2>Sa voix</h2><small>Par exemple : « Bonjour, c’est Julie, ta petite-fille. Je t’embrasse. » 20 secondes au plus.</small><div id="p-v" style="margin-top:12px"></div></section>
  <section class="bts"><button id="p-ok">Enregistrer</button>${i===null?'':'<button class="sup" id="p-s">Supprimer cette personne</button>'}</section>`;fam.insertAdjacentHTML('beforeend',`<datalist id="liens">${LIENS.map(l=>`<option value="${E.tu?l:l.replace(/^(ton|ta) /,'votre ')}">`).join('')}</datalist>`);fam.scrollTop=0;
  const q=s=>fam.querySelector(s);
  const photos=()=>{q('#p-ph').innerHTML=p.photos.map((x,j)=>`<div><img src="${src(x)}" alt="" style="width:120px;height:120px;border-radius:12px;display:block"><button class="sup" data-j="${j}" style="margin-top:6px;width:120px">Retirer</button></div>`).join('')||'<small>Aucune photo.</small>';q('#p-ph').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{p.photos.splice(+b.dataset.j,1);photos()})};photos();
  enregistreur(q('#p-v'),p.son,s=>p.son=s);
  q('#p-aj').onclick=()=>q('#p-f').click();
  q('#p-f').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)cadre(f,q('#p-c'),b=>{p.photos.push(b);photos()})};
  q('#p-an').onclick=famille;
  q('#p-ok').onclick=async()=>{if(q('#p-c').innerHTML)return alert('Validez d’abord le cadrage de la photo.');p.nom=q('#p-n').value.trim();p.lien=q('#p-l').value.trim().replace(/[.\s]+$/,'');if(!p.nom||!p.photos.length)return alert('Il faut un prénom et au moins une photo.');if(i===null)E.personnes.push(p);else E.personnes[i]=p;if(await sauve())famille()};
  if(i!==null)q('#p-s').onclick=async()=>{if(!confirm(`Supprimer ${p.nom}, ses photos et sa voix ?`))return;E.personnes.splice(i,1);await sauve();famille()}}

/* Cadrage carré : on glisse la photo, on zoome avec la réglette. */
async function cadre(f,zone,ok){const u=URL.createObjectURL(f),im=new Image();im.src=u;try{await im.decode()}catch(e){URL.revokeObjectURL(u);return alert('Cette image ne peut pas être lue.')}
  zone.innerHTML='<p>Glissez la photo pour centrer le visage.</p><canvas width="900" height="900"></canvas><label>Zoom <input type="range" min="1" max="6" step=".05" value="1"></label><div class="bts"><button data-ok>Garder ce cadrage</button><button class="b2" data-non>Annuler</button></div>';
  const c=zone.querySelector('canvas'),x=c.getContext('2d'),z=zone.querySelector('input'),L=900,b0=L/Math.min(im.naturalWidth,im.naturalHeight);let cx=im.naturalWidth/2,cy=im.naturalHeight/2,pt=null;
  const des=()=>{const s=b0*z.value,d=L/s/2;cx=Math.min(im.naturalWidth-d,Math.max(d,cx));cy=Math.min(im.naturalHeight-d,Math.max(d,cy));x.fillStyle='#ddd';x.fillRect(0,0,L,L);x.drawImage(im,cx-d,cy-d,2*d,2*d,0,0,L,L)};des();z.oninput=des;
  c.onpointerdown=e=>{pt=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!pt)return;const r=L/c.clientWidth/(b0*z.value);cx-=(e.clientX-pt[0])*r;cy-=(e.clientY-pt[1])*r;pt=[e.clientX,e.clientY];des()};c.onpointerup=c.onpointercancel=()=>pt=null;
  const ferme=()=>{zone.innerHTML='';URL.revokeObjectURL(u)};zone.querySelector('[data-non]').onclick=ferme;
  zone.querySelector('[data-ok]').onclick=()=>c.toBlob(async b=>{ok(await b.arrayBuffer());ferme()},'image/jpeg',.86);zone.scrollIntoView({block:'center'})}

function ficheQuestion(i){const x=i===null?{q:'',r:'',son:null}:{...E.questions[i]};
  fam.innerHTML=`<div class="tete"><h1>Une question</h1><button class="b2" id="q-an">Annuler</button></div><section><label>Sa question <input id="q-q" maxlength="50" placeholder="Où est mon sac ?" value="${esc(x.q)}"></label><label>La réponse, courte et rassurante <textarea id="q-r" rows="3" maxlength="160">${esc(x.r)}</textarea></label><h2>Avec une voix de la famille</h2><small>Si vous l’enregistrez, elle remplace la voix de l’iPad.</small><div id="q-v" style="margin:12px 0"></div></section><section class="bts"><button id="q-ok">Enregistrer</button>${i===null?'':'<button class="sup" id="q-s">Supprimer</button>'}</section>`;fam.scrollTop=0;
  const q=s=>fam.querySelector(s);enregistreur(q('#q-v'),x.son,s=>x.son=s);q('#q-an').onclick=famille;
  q('#q-ok').onclick=async()=>{x.q=q('#q-q').value.trim();x.r=q('#q-r').value.trim();if(!x.q||!x.r)return alert('Il faut la question et la réponse.');if(i===null)E.questions.push(x);else E.questions[i]=x;if(await sauve())famille()};
  if(i!==null)q('#q-s').onclick=async()=>{if(!confirm('Supprimer cette question ?'))return;E.questions.splice(i,1);await sauve();famille()}}

function ficheVie(i){const x=i===null?{q:'',b:'',f:[],r:'',photo:null,son:null}:{...E.vie[i]};
  fam.innerHTML=`<div class="tete"><h1>Une question sur sa vie</h1><button class="b2" id="l-an">Annuler</button></div><section><label>Question <input id="l-q" maxlength="70" placeholder="Quel était ton métier ?" value="${esc(x.q)}"></label><label>Bonne réponse <input id="l-b" maxlength="34" value="${esc(x.b)}"></label><label>Réponse fausse, bien différente <input id="l-f" maxlength="34" value="${esc(x.f[0]||'')}"></label><label>Autre réponse fausse (facultatif) <input id="l-g" maxlength="34" value="${esc(x.f[1]||'')}"></label><label>Phrase de fin <input id="l-r" maxlength="110" placeholder="Tu étais institutrice." value="${esc(x.r)}"></label>
  <h2>Photo (facultatif)</h2><div id="l-ph"></div><button class="b2" id="l-aj">Choisir une photo</button><input id="l-i" type="file" accept="image/*" hidden><div id="l-c"></div></section><section><h2>Votre voix, après la bonne réponse</h2><div id="l-v"></div></section><section class="bts"><button id="l-ok">Enregistrer</button>${i===null?'':'<button class="sup" id="l-s">Supprimer</button>'}</section>`;fam.scrollTop=0;
  const q=s=>fam.querySelector(s),ph=()=>{q('#l-ph').innerHTML=x.photo?`<img src="${src(x.photo)}" alt="" style="width:140px;border-radius:12px;display:block"><button class="sup" style="margin:6px 0 10px">Retirer</button>`:'';const b=q('#l-ph button');if(b)b.onclick=()=>{x.photo=null;ph()}};ph();
  enregistreur(q('#l-v'),x.son,s=>x.son=s);q('#l-aj').onclick=()=>q('#l-i').click();q('#l-i').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)cadre(f,q('#l-c'),b=>{x.photo=b;ph()})};q('#l-an').onclick=famille;
  q('#l-ok').onclick=async()=>{if(q('#l-c').innerHTML)return alert('Validez d’abord le cadrage de la photo.');const v=s=>q(s).value.trim();x.q=v('#l-q');x.b=v('#l-b');x.f=[v('#l-f'),v('#l-g')].filter(Boolean);x.r=v('#l-r');if(!x.q||!x.b||!x.f.length)return alert('Il faut la question, la bonne réponse et une réponse fausse.');if(x.f.includes(x.b))return alert('La réponse fausse est identique à la bonne.');if(i===null)E.vie.push(x);else E.vie[i]=x;if(await sauve())famille()};
  if(i!==null)q('#l-s').onclick=async()=>{if(!confirm('Supprimer cette question ?'))return;E.vie.splice(i,1);await sauve();famille()}}

const enB64=b=>{const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return{b64:btoa(s)}};
const deB64=o=>Uint8Array.from(atob(o.b64),c=>c.charCodeAt(0)).buffer;
async function exporte(){const t=JSON.stringify({...E,boite:undefined},(k,v)=>v instanceof ArrayBuffer?enB64(v):v),f=new File([t],`sauvegarde-${cleJour(new Date())}.json`,{type:'application/json'});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')alert('Copie impossible.')}}else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()}}
/* Un fichier « ajout » complète l'iPad sans rien effacer. */
/* ---------- la belle voix pour ce que la famille écrit ----------
   Tout ce que l'application aura à dire et qui n'a pas encore d'enregistrement. */
function sansVoix(){if(!index)return[];const v=E.voix;E.voix='';const l=new Map(),coupe=t=>t.split(/[.!?:,…]+(?:[\s\u00a0]+|$)/).filter(x=>cleVoix(x));
  const veut=(t,entier)=>{t=String(t??'').replace(/[\s\u00a0]+/g,' ').trim();if(!t||morceaux(t))return;for(const x of entier&&t.length<=200?[t]:coupe(t)){const k=cleVoix(x);if(k&&!clip(k)&&x.length<=200)l.set(k,x)}};
  for(const x of E.vie)[x.q,x.b,...x.f,x.r].forEach(t=>veut(t,true));
  for(const p of E.personnes){veut(p.nom,true);veut(cEst(p),true);veut(`Où est ${p.nom} ?`,true)}
  veut(E.prenom,true);if(E.lieu)veut(`${T('Tu es','Vous êtes')} ${E.lieu}.`,true);
  for(const x of E.questions)if(!x.son)veut(x.r,true);
  const h=cleJour(new Date());for(const x of E.visites)if(x.semaine||x.date>=h)veut(x.texte+(x.heure?`, à ${heureDite(x.heure)}`:''),false);
  E.voix=v;return [...l.values()]}
/* La boîte est privée : son adresse et sa clé n'existent que sur cet iPad. Seul le texte part ; le son revient et reste ici. */
let occupe=false,etatVoix='',prochain=0,rapide=0;const impossibles=new Set();
async function relais(){if(occupe||!E.boite||!index)return;const l=sansVoix().filter(t=>!impossibles.has(t)).slice(0,30);if(!l.length){etatVoix=impossibles.size?'rate':'';prochain=Date.now()+3e5;return peintVoix()}
  occupe=true;try{const r=await fetch(E.boite.u,{method:'POST',body:JSON.stringify({k:E.boite.k,t:l})}),d=await r.json();if(!d.ok)throw 0;const recu=[];
    for(const[t,b]of Object.entries(d.clips||{}))if(l.includes(t)){E.clips[cleVoix(t)]=deB64({b64:b});recu.push(t)}
    (d.echecs||[]).forEach(t=>impossibles.add(t));
    if(recu.length){await garde();fetch(E.boite.u,{method:'POST',body:JSON.stringify({k:E.boite.k,recu})}).catch(()=>{});rapide=Date.now()+6e5}
    etatVoix=d.mac>600?'dort':'encours'}catch(e){etatVoix='coupe'}
  occupe=false;prochain=Date.now()+(Date.now()<rapide?2e4:3e5);peintVoix()}
setInterval(()=>{if(E.boite&&!document.hidden&&Date.now()>=prochain)relais()},5000);
addEventListener('online',()=>prochain=0);
function peintVoix(){const z=fam.querySelector('#f-voix');if(!z)return;const l=sansVoix();if(!l.length){z.innerHTML=E.boite?'<br><small>✓ La belle voix sait tout dire.</small>':'';return}
  const n=l.length,ouvert=z.querySelector('pre')&&!z.querySelector('pre').hidden,e=!E.boite?'L’iPad les lit avec sa propre voix.':etatVoix==='coupe'?'Pas de connexion pour l’instant : ce sera fait plus tard, tout seul.':etatVoix==='rate'?'L’enregistrement n’a pas réussi. L’iPad les lit avec sa propre voix ; nouvel essai à la prochaine ouverture.':etatVoix==='dort'?'Le Mac ne répond pas pour l’instant : ce sera fait dès son réveil, tout seul.':'Enregistrement en cours, il arrive tout seul en quelques minutes.';
  z.innerHTML=`<br><small>${n} phrase${n>1?'s':''} sans la belle voix. ${e}</small><br><div class="bts"><button class="b2" id="f-sv">Voir ${n>1?'ces phrases':'cette phrase'}</button></div><pre ${ouvert?'':'hidden'} style="white-space:pre-wrap;font:inherit;user-select:text;-webkit-user-select:text">${l.map(esc).join('\n')}</pre>`;
  z.querySelector('#f-sv').onclick=()=>{const p=z.querySelector('pre');p.hidden=!p.hidden}}
async function ajoute(n){if(n.boite&&/^https:\/\/script\.google\.com\//.test(n.boite.u)&&n.boite.k){E.boite={u:n.boite.u,k:n.boite.k};if(!n.vie.length&&!n.clips){if(await sauve()){alert('C’est fait. Les nouvelles phrases auront la belle voix, toutes seules.');famille()}return}}
  const l=n.vie.filter(v=>v&&typeof v.q==='string'&&typeof v.b==='string'&&Array.isArray(v.f)&&v.f.length&&v.f.every(x=>typeof x==='string'));if(!confirm(l.length?`Ajouter ${l.length} questions sur sa vie ? Rien ne sera effacé.`:'Ajouter la belle voix à des phrases ? Rien ne sera effacé.'))return;
  for(const v of l){const i=E.vie.findIndex(x=>x.q===v.q);if(i<0)E.vie.push({r:'',photo:null,son:null,...v});else E.vie[i]={...E.vie[i],...v}}
  for(const[k,b]of Object.entries(n.clips||{}))if(b instanceof ArrayBuffer)E.clips[k]=b;if(await sauve()){alert('C’est ajouté.');famille()}}
async function importe(f){suspect=true;let n;try{n=JSON.parse(await f.text(),(k,v)=>v&&typeof v==='object'&&typeof v.b64==='string'?deB64(v):v);if(n.ajout===1&&Array.isArray(n.vie))return ajoute(n);if(n.v!==1||!Array.isArray(n.personnes)||!Array.isArray(n.visites)||!Array.isArray(n.questions))throw 0}catch(e){return alert('Ce fichier n’est pas une copie de cette application.')}
  if(!confirm('Remplacer tout ce qui est sur cet iPad par cette copie ?'))return;E={...E,...n};if(await sauve())famille()}

chargeVoix();
charge().then(()=>{apparence();if(!E.prenom){E.prenom=(prompt('Première ouverture.\nQuel est le prénom de la personne qui va jouer ?')||'').trim().slice(0,30);if(E.prenom)gardeDoux()}accueil();navigator.storage?.persist?.()});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
