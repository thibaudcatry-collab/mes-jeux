'use strict';
const $=s=>document.querySelector(s), app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const melange=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const maj=s=>s.charAt(0).toUpperCase()+s.slice(1);
const cleJour=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const ident=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* ---------- mémoire (reste sur l'iPad) ---------- */
let E={v:1,prenom:'',lieu:'',tu:true,vitesse:.8,voix:'',sombre:false,facile:false,personnes:[],visites:[],questions:[],niv:{},journal:{},bilan:{},humeur:{},caches:[],couleurs:'noir',geant:true,vie:[],clips:{}};
let base=null;
const ouvre=()=>new Promise((ok,ko)=>{const r=indexedDB.open('mesjeux',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
async function charge(){try{base=await ouvre();const v=await new Promise((ok,ko)=>{const q=base.transaction('kv').objectStore('kv').get('etat');q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)});if(v)E={...E,...v}}catch(e){console.warn('mémoire',e)}}
function garde(){return new Promise((ok,ko)=>{if(!base)return ko(new Error('mémoire indisponible'));const t=base.transaction('kv','readwrite');t.objectStore('kv').put(E,'etat');t.oncomplete=()=>ok();t.onerror=t.onabort=()=>ko(t.error)})}
const gardeDoux=()=>garde().catch(()=>{});
const urls=new Map();
const src=p=>{if(typeof p==='string')return p;if(!urls.has(p))urls.set(p,URL.createObjectURL(new Blob([p],{type:'image/jpeg'})));return urls.get(p)};
const gens=()=>{const v=E.personnes.filter(p=>p.photos.length);return v.length>=2?v:EXEMPLES};
const apparence=()=>{document.body.classList.toggle('noir',E.couleurs==='noir');document.body.classList.toggle('geant',!!E.geant)};
const T=(tu,vous)=>E.tu?tu:vous;

/* ---------- voix ---------- */
let parole=0,ac=null,source=null,enonce=null;
const synth=window.speechSynthesis;
/* Après un passage par une autre application, un choix de fichier ou le micro, l'iPad peut laisser une sortie audio muette qui se dit pourtant en marche :
   on en prend une neuve au toucher suivant, et pendant la lecture si l'horloge du son n'avance pas. */
let suspect=false;
const canal=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch(e){}};
function refait(){const v=ac;ac=null;volume=null;suspect=false;try{v&&v.close().catch(()=>{})}catch(e){}canal('playback');try{ac=new (window.AudioContext||window.webkitAudioContext)();const a=ac;a.onstatechange=()=>{if(a===ac&&a.state==='interrupted')suspect=true};a.resume().catch(()=>{})}catch(e){}}
function reveille(geste){if(!ac||geste&&suspect)return refait();if(ac.state!=='running')ac.resume().catch(()=>{})}
function tais(){parole++;try{synth&&synth.cancel()}catch(e){}if(source){try{source.stop()}catch(e){}source=null}}
function voixFr(){const v=(synth?synth.getVoices():[]).filter(v=>/^fr/i.test(v.lang));if(!v.length)return null;
  return v.find(x=>x.voiceURI===E.voix)||v.find(x=>/premium|enhanced|amélior/i.test(x.name+x.voiceURI)&&/FR/i.test(x.lang))||v.find(x=>/audrey|aur[ée]lie|marie|thomas/i.test(x.name))||v.find(x=>/fr[-_]FR/i.test(x.lang))||v[0]}
/* Voix enregistrée : voix.bin contient les phrases, voix.json dit où chacune commence. */
let index=null,paquet=null;
const cleVoix=t=>t.toLowerCase().replace(/[«»"…]/g,'').replace(/[’]/g,"'").replace(/[\s\u00a0]+/g,' ').replace(/^[\s,:;.!?]+|[\s,:;.!?]+$/g,'');
async function chargeVoix(){try{const[a,b]=await Promise.all([fetch('voix.json'),fetch('voix.bin')]);if(a.ok&&b.ok){paquet=await b.arrayBuffer();index=await a.json()}}catch(e){console.warn('voix',e)}}
/* Phrase entière si elle existe, sinon ses morceaux, à condition de les avoir tous : jamais deux voix dans une même phrase. */
const clip=k=>E.clips[k]||index?.[k];
function morceaux(t){if(E.voix)return null;const k=cleVoix(t);if(clip(k))return[clip(k)];
  const m=t.split(/[.!?:,…]+(?:[\s\u00a0]+|$)/).map(cleVoix).filter(Boolean);return m.length&&m.every(clip)?m.map(clip):null}
let volume=null;
/* Ralentit sans changer le timbre : on recolle de petits morceaux de son là où ils se ressemblent le plus. */
function ralentis(b,v){if(Math.abs(v-1)<.02)return b;const x=b.getChannelData(0),sr=b.sampleRate,N=Math.round(sr*.034)&~1,H=N/2,S=Math.round(sr*.009),nb=Math.floor((x.length-N-S)/(H*v));if(nb<2)return b;
  const y=new Float32Array(nb*H+N),w=new Float32Array(N);for(let i=0;i<N;i++)w[i]=.5-.5*Math.cos(2*Math.PI*i/N);
  let p=0;for(let k=0;k<nb;k++){if(k){const but=Math.round(k*H*v),suite=p+H;let m=-Infinity,mp=but;for(let d=-S;d<=S;d+=3){const q=but+d;if(q<0||q+N>x.length||suite+H>x.length)continue;let c=0,e=1e-6;for(let i=0;i<H;i+=4){c+=x[q+i]*x[suite+i];e+=x[q+i]*x[q+i]}c/=Math.sqrt(e);if(c>m){m=c;mp=q}}p=mp}
    for(let i=0;i<N&&p+i<x.length;i++)y[k*H+i]+=x[p+i]*(k===0&&i<H?1:w[i])}
  const o=ac.createBuffer(1,y.length,sr);o.copyToChannel(y,0);return o}
/* Joue un son ; rend false si la sortie est restée muette ou a été remplacée. */
const sonne=(b,a)=>new Promise(fin=>{const s=source=a.createBufferSource();s.buffer=b;if(!volume){volume=a.createGain();volume.gain.value=1.25;const c=a.createDynamicsCompressor();volume.connect(c).connect(a.destination)}s.connect(volume);
  let t=a.currentTime,vu=Date.now();const g=setInterval(()=>{if(a!==ac)return bout(false);if(a.currentTime!==t){t=a.currentTime;vu=Date.now()}else if(Date.now()-vu>800)bout(false)},100),bout=x=>{clearInterval(g);clearTimeout(z);fin(x)},z=setTimeout(()=>bout(true),b.duration*1000+900);
  s.onended=()=>bout(a===ac);s.start()});
async function enregistre(l,n){reveille();if(!ac)return false;try{if(ac.state!=='running')await Promise.race([ac.resume(),pause(400)]);if(ac.state!=='running')return false;
  for(const c of l){let b=null;
    for(let essai=0;;essai++){const a=ac;
      if(!b){const d=await Promise.race([a.decodeAudioData(c instanceof ArrayBuffer?c.slice(0):paquet.slice(c[0],c[0]+c[1])),pause(4000)]);if(n!==parole)return true;if(d)b=ralentis(d,E.vitesse*1.08)}
      if(b&&await sonne(b,a))break;if(n!==parole)return true;if(essai>1)return false;
      if(ac===a)refait();if(ac.state!=='running')await Promise.race([ac.resume(),pause(400)]);if(ac.state!=='running')return false}
    if(n!==parole)return true;await pause(220)}
  return true}catch(e){console.warn('voix',e);return false}}
/* Rend true si la phrase est allée au bout, false si on l'a coupée. */
async function phrase(t,n){
  if(!t)return n===parole;const l=morceaux(t);if(l){(window.enreg=window.enreg||[]).push(t);if(window.MUET||await enregistre(l,n))return n===parole}
  (window.robot=window.robot||[]).push(t);if(!synth)return n===parole;
  await pause(70);if(n!==parole)return false;
  await new Promise(fin=>{const u=enonce=new SpeechSynthesisUtterance(t);u.lang='fr-FR';const v=voixFr();if(v)u.voice=v;u.rate=E.vitesse;u.volume=1;u.onend=u.onerror=fin;
    synth.speak(u);setTimeout(fin,2500+t.length*130/E.vitesse);
    const g=setInterval(()=>{if(n!==parole){clearInterval(g);fin()}},80);u.addEventListener('end',()=>clearInterval(g))});
  return n===parole}
async function dis(...ts){tais();const n=parole;for(const t of ts)if(!await phrase(t,n))return false;return true}
async function joue(buf,n){reveille();if(!ac||!buf)return;try{const b=await ac.decodeAudioData(buf.slice(0));if(n!==parole)return;
  await new Promise(fin=>{const s=source=ac.createBufferSource(),g=ac.createGain(),c=ac.createDynamicsCompressor();g.gain.value=2.2;s.buffer=b;s.connect(g).connect(c).connect(ac.destination);s.onended=fin;s.start();setTimeout(fin,b.duration*1000+800)})}catch(e){console.warn('son',e)}}
function carillon(){if(!ac||ac.state!=='running')return;[523,659,784].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.13;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.65)})}

/* ---------- la journée ---------- */
const moment=d=>{const h=d.getHours();return h<6||h>=22?'nuit':h<12?'matin':h<18?'après-midi':'soir'};
const heureDite=t=>{const[h,m]=t.split(':').map(Number);return `${h===0?'minuit':h===12?'midi':`${h} heure${h>1?'s':''}`}${m?', '+m:''}`};
const heureEcrite=t=>{const[h,m]=t.split(':');return `${+h} h${m==='00'?'':' '+m}`};
/* Une visite passée disparaît seule, une heure après son début. */
function visitesDu(d){const c=cleJour(d),jr=d.getDay(),lim=new Date(d.getTime()-36e5),h=cleJour(lim)===c?`${String(lim.getHours()).padStart(2,'0')}:${String(lim.getMinutes()).padStart(2,'0')}`:'00:00';
  return E.visites.filter(v=>v.semaine?new Date(v.date+'T12:00').getDay()===jr&&v.date<=c:v.date===c).filter(v=>!v.heure||v.heure>=h).sort((a,b)=>(a.heure||'').localeCompare(b.heure||''))}
function dateLongue(d){const n=d.getDate();return `${n===1?'1er':n} ${d.toLocaleDateString('fr-FR',{month:'long'})}`}
const nomJour=d=>d.toLocaleDateString('fr-FR',{weekday:'long'});
function direJour(d=new Date()){const m=moment(d);return `Nous sommes ${nomJour(d)}, ${dateLongue(d)}. ${m==='nuit'?'C’est la nuit':m==='matin'?'C’est le matin':m==='soir'?'C’est le soir':'C’est l’après-midi'}. Il est ${heureDite(d.getHours()+':'+d.getMinutes())}.`}
const sansPause=t=>t.replace(/^(Nous sommes \S+),/,'$1').replace(/( heures?| midi| minuit), (\d)/g,'$1 $2');
const direVisites=(d=new Date())=>{const v=visitesDu(d);return v.length?'Aujourd’hui : '+v.map(x=>x.texte+(x.heure?`, à ${heureDite(x.heure)}`:'')).join('. ')+'.':''};

/* ---------- écrans ---------- */
let ecran='accueil',tour=0,minuteurs=[],dernier=Date.now();
const oublie=()=>{minuteurs.forEach(clearTimeout);minuteurs=[]};
const plusTard=(f,ms)=>minuteurs.push(setTimeout(f,ms));
/* Texte toujours entier : si un appareil dessine les lettres plus larges (texte en gras), on réduit juste ce qu'il faut. */
function ajuste(){const z=document.createRange();app.querySelectorAll('button,.question,.tourde,.reponse,.ingr>div').forEach(e=>{if(!e.clientWidth||!e.textContent.trim()||e.matches('.ballon')||e.querySelector('img,svg'))return;
  const titre=e.matches('.question');if(titre)e.childNodes.forEach(n=>{if(n.nodeType===3&&/ [?!:»]|(petite?|belle|beau)-/i.test(n.data))n.data=n.data.replace(/ (?=[?!:»])/g,'\u00a0').replace(/(petite?|belle|beau)-(?=fil|m[èe]re|p[èe]re|fr[èe]re|s)/gi,'$1\u2011')});
  const trop=()=>{z.selectNodeContents(e);const r=z.getBoundingClientRect(),marge=e.tagName==='BUTTON'?10:0;return r.width>e.clientWidth-marge+1||e.scrollWidth>e.clientWidth+1||!titre&&(e.scrollHeight>e.clientHeight+2||r.height>e.clientHeight+2)};
  for(let i=0;i<12&&trop();i++)[e,...e.querySelectorAll('*')].map(x=>[x,parseFloat(getComputedStyle(x).fontSize)]).forEach(([x,t])=>x.style.fontSize=t*.95+'px')});
  app.querySelectorAll('.choix:not(.haut)').forEach(c=>{const b=[...c.querySelectorAll('button')];if(!b.some(x=>x.style.fontSize))return;const t=Math.min(...b.map(x=>parseFloat(getComputedStyle(x).fontSize)));b.forEach(x=>x.style.fontSize=t+'px')})}
new MutationObserver(ajuste).observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
addEventListener('resize',()=>{app.querySelectorAll('[style*="font-size"]').forEach(x=>x.style.fontSize='');ajuste()});
function va(nom){tais();oublie();tour++;ecran=nom;app.className=''}
const barre=(retour='accueil')=>`<div class="barre"><button id="b-acc">🏠 Accueil</button><button id="b-rep">🔊 Répéter</button></div>${seance?.duo?`<div class="tourde ${seance.i%2?'autre':''}">À ${T('toi','vous')}, ${esc(joueur())}</div>`:''}`;
function brancheBarre(rep){$('#b-acc').onclick=accueil;$('#b-rep').onclick=rep}

let seance=null;
const joueur=()=>seance.i%2?seance.duo:(E.prenom||'première joueuse');
function accueil(){seance=null;va('accueil');
  app.innerHTML=`<button id="jour"></button><button id="b-jouer" class="gros plein">🧩 Jouer</button><button id="b-q" class="gros deux">💬 Mes questions</button>`;
  peintJour();$('#b-jouer').onclick=()=>menu();$('#b-q').onclick=()=>questions();
  const j=$('#jour');let t=null,long=false;
  j.onpointerdown=()=>{long=false;t=setTimeout(()=>{long=true;porte()},3000)};
  j.onpointerup=j.onpointerleave=j.onpointercancel=()=>clearTimeout(t);
  j.oncontextmenu=e=>e.preventDefault();
  j.onclick=()=>{if(!long)dis(direJour(),direVisites())}}
function peintJour(){const j=$('#jour');if(!j)return;const d=new Date(),m=moment(d),v=visitesDu(d);j.classList.toggle('nuit',m==='nuit');
  const html=`<span class="j">${maj(nomJour(d))}</span><span class="d">${m==='nuit'?'C’est la nuit':m==='après-midi'?'Après-midi':maj(m)} · ${dateLongue(d).replace(/\s/g,'\u00a0')}</span><span class="h">${d.getHours()} h ${String(d.getMinutes()).padStart(2,'0')}</span>`+
   (v.length?v.slice(0,2).map(x=>`<span class="e">${x.heure?heureEcrite(x.heure)+' : ':''}${esc(x.texte)}</span>`).join(''):m==='nuit'?`<span class="e">C’est l’heure de dormir</span>`:E.prenom?`<span class="e">Bonjour ${esc(E.prenom)} !</span>`:'');
  if(j.dataset.h!==html){j.innerHTML=html;j.dataset.h=html}}
setInterval(()=>{if(ecran==='accueil')peintJour();else if(ecran!=='famille'&&Date.now()-dernier>24e4)accueil()},5000);

function listeQuestions(){return [
  {q:'Quel jour sommes-nous ?',r:()=>direJour()},
  {q:'Qui vient aujourd’hui ?',r:()=>direVisites()||T('Rien n’est noté pour aujourd’hui. Ta famille pense à toi.','Rien n’est noté pour aujourd’hui. Votre famille pense à vous.')},
  ...(E.lieu?[{q:'Où suis-je ?',r:()=>`${T('Tu es','Vous êtes')} ${E.lieu}. Tout va bien.`}]:[]),
  ...E.questions.map(x=>({q:x.q,r:()=>x.r,son:x.son}))]}
function questions(page=0){va('questions');const tt=listeQuestions(),pp=E.geant?3:4,nb=Math.ceil(tt.length/pp);if(page>=nb)page=0;const l=tt.slice(page*pp,page*pp+pp);
  app.innerHTML=barre()+`<div class="liste">${l.map((x,i)=>`<button data-i="${i}">${esc(x.q)}</button>`).join('')}</div>${nb>1?'<button class="gros deux autres" id="q-p">Autres questions ➜</button>':''}`;if(nb>1)$('#q-p').onclick=()=>questions(page+1);
  const lire=()=>dis(T('Touche une question.','Touchez une question.'));brancheBarre(lire);
  app.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>reponse(l[b.dataset.i]))}
function reponse(x){va('reponse');const r=x.r();app.innerHTML=barre()+`<div class="reponse"><div>${esc(sansPause(r))}</div></div><button class="suite" id="b-ok">D’accord</button>`;
  const lire=async()=>{tais();if(x.son)await joue(x.son,parole);else await dis(r)};brancheBarre(lire);$('#b-ok').onclick=()=>questions();lire()}

/* ---------- jeux ---------- */
const JEUX={qui:['👪','Qui est-ce ?',jeuQui],vie:['💛','Ma vie',jeuVie],paires:['🍎🍎','Les paires',jeuPaires],puzzle:['🧩','Le puzzle',jeuPuzzle],quiz:['❓','Le quiz',jeuQuiz],gym:['🙆','Gym douce',jeuGym],proverbes:['📜','Les proverbes',jeuProverbes],recette:['🍲','La recette',jeuRecette],coloriage:['🎨','Le coloriage',jeuColoriage],ballons:['🎈','Les ballons',jeuBallons],image:['🔎','Trouve l’image',jeuImage],ensemble:['🤝','Qui va avec ?',jeuEnsemble],intrus:['🤔','L’intrus',jeuIntrus],compter:['🔢','Compter',jeuCompter]};
const actifs=()=>Object.keys(JEUX).filter(k=>!E.caches.includes(k)&&(k!=='vie'||E.vie.length));
function menu(page=0){seance=null;parties=0;va('menu');const ks=actifs().filter(k=>k!=='gym'),pp=E.geant?4:6,nb=Math.ceil(ks.length/pp);if(page>=nb)page=0;
  app.innerHTML=barre()+`<div class="modes"><button id="m-s">☀️ Séance du jour</button><button id="m-d">👥 À deux</button></div><div class="grille">${ks.slice(page*pp,page*pp+pp).map(k=>`<button class="tuile" data-k="${k}"><span>${JEUX[k][0]}</span>${JEUX[k][1]}</button>`).join('')}</div>${nb>1?'<button class="gros deux autres" id="m-p">Autres jeux ➜</button>':''}`;
  const lire=()=>dis(T('Choisis un jeu.','Choisissez un jeu.'));brancheBarre(lire);
  $('#m-s').onclick=commence;$('#m-d').onclick=avecQui;if(nb>1)$('#m-p').onclick=()=>menu(page+1);
  app.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>lance(b.dataset.k));lire()}
/* ---------- séance guidée et jeu à deux ---------- */
const EN_SEANCE=['qui','vie','quiz','image','proverbes','ensemble','puzzle','recette','paires','intrus','compter'],A_DEUX=['qui','quiz','proverbes','ensemble','image','intrus','compter'];
function programme(liste,n){const ok=liste.filter(k=>actifs().includes(k)),b=ok.length?ok:['image'];let r=[];while(r.length<n){const m=melange(b);if(r.length&&m.length>1&&m[0]===r.at(-1))m.push(m.shift());r.push(...m)}return r.slice(0,n)}
/* On finit toujours en bougeant un peu ; hors séance, un exercice vient après cinq parties. */
const avecGym=l=>actifs().includes('gym')?[...l,'gym']:l;
let parties=0,avantGym='';
function commence(){va('humeur');app.innerHTML=barre()+`<div class="question">${T('Comment te sens-tu ?','Comment vous sentez-vous ?')}</div><div class="liste humeur">${[['😊','Bien'],['😐','Moyen'],['😔','Pas très bien']].map((h,i)=>`<button data-h="${i}"><span>${h[0]}</span>${h[1]}</button>`).join('')}</div>`;
  const lire=()=>dis(T('Comment te sens-tu aujourd’hui ?','Comment vous sentez-vous aujourd’hui ?'));brancheBarre(lire);lire();
  app.querySelectorAll('[data-h]').forEach(b=>b.onclick=async()=>{const h=+b.dataset.h;E.humeur[cleJour(new Date())]=h;const ks=Object.keys(E.humeur).sort();while(ks.length>60)delete E.humeur[ks.shift()];gardeDoux();b.classList.add('oui');
    app.querySelectorAll('[data-h]').forEach(x=>x.onclick=null);const n0=tour;await dis(['Très bien ! On va jouer.','D’accord. On va jouer tranquillement.',T('Je suis désolé. Si tu as mal, dis-le à quelqu’un. On va jouer doucement.','Je suis désolé. Si vous avez mal, dites-le à quelqu’un. On va jouer doucement.')][h]);if(n0!==tour)return;
    seance={duo:'',i:0,liste:avecGym(programme(EN_SEANCE,6))};lance(seance.liste[0])})}
function avecQui(){va('avec');const l=[...new Set(E.personnes.map(p=>p.nom))].slice(0,5);app.innerHTML=barre()+`<div class="question">Avec qui ?</div><div class="liste">${[...l,'Mon ami'].map(n=>`<button>${esc(n)}</button>`).join('')}</div>`;
  const lire=()=>dis(T('Avec qui joues-tu ?','Avec qui jouez-vous ?'));brancheBarre(lire);lire();
  app.querySelectorAll('.liste button').forEach((b,i)=>b.onclick=()=>{seance={duo:l[i]||'l’ami',i:0,liste:avecGym(programme(A_DEUX,8))};lance(seance.liste[0])})}
function suivant(k){if(!seance){if(k==='gym')return avantGym?lance(avantGym):menu();if(++parties%5===0&&actifs().includes('gym')){avantGym=k;return lance('gym')}return lance(k)}if(++seance.i<seance.liste.length)return lance(seance.liste[seance.i]);finSeance()}
function finSeance(){const duo=seance.duo;seance=null;va('fin');const p=E.prenom?` ${E.prenom}`:'';
  const conseil=melange([T('Et si tu buvais un verre d’eau ?','Et si vous buviez un verre d’eau ?'),T('Et si tu regardais un peu par la fenêtre ?','Et si vous regardiez un peu par la fenêtre ?'),T('Repose-toi un peu, tu l’as bien mérité.','Reposez-vous un peu, vous l’avez bien mérité.'),T('Étire doucement tes mains et tes épaules.','Étirez doucement vos mains et vos épaules.')])[0];
  const t=duo?`Bravo à tous les deux !`:`Bravo${p&&','+p} ! ${T('Tu as bien joué.','Vous avez bien joué.')}`;
  app.innerHTML=barre()+`<div class="reponse"><div>🌸<br>${esc(t)}<br><small>${esc(conseil)}</small></div></div><button class="suite" id="b-re">Rejouer</button>`;
  const lire=()=>dis(t,conseil);brancheBarre(lire);$('#b-re').onclick=()=>menu();carillon();lire()}
const recents={};
/* Tire au sort sans reprendre ce qui vient de passer. */
function tire(cle,liste,id=x=>x){const r=recents[cle]=recents[cle]||[],libres=liste.filter(x=>!r.includes(id(x)));const x=melange(libres.length?libres:liste)[0];r.push(id(x));while(r.length>Math.min(12,liste.length-1))r.shift();return x}
const niveau=k=>E.facile?1:(E.niv[k]?.n||1);
/* En très grand, jamais plus de 2 choix : l'image et le mot prennent toute la place. */
const nbFaux=n=>E.geant?1:n;
/* Le niveau suit doucement : 4 réussites sans aide = un cran de plus, 2 hésitations = un cran de moins. */
function note(k,sansFaute){if(seance?.duo&&seance.i%2)return;const c=E.niv[k]=E.niv[k]||{n:1,b:0,m:0};if(sansFaute){c.b++;c.m=0;if(c.b>=4){c.n=Math.min(3,c.n+1);c.b=0}}else{c.m++;c.b=0;if(c.m>=2){c.n=Math.max(1,c.n-1);c.m=0}}
  const j=cleJour(new Date()),bj=E.bilan[j]=E.bilan[j]||{},bk=bj[k]=bj[k]||[0,0];bk[0]++;if(sansFaute)bk[1]++;const bs=Object.keys(E.bilan).sort();while(bs.length>60)delete E.bilan[bs.shift()];E.journal[j]=(E.journal[j]||0)+1;const ks=Object.keys(E.journal).sort();while(ks.length>60)delete E.journal[ks.shift()];gardeDoux()}
function lance(k){va('jeu');JEUX[k][2](k,niveau(k))}
const bravo=()=>{const b=melange(BRAVO)[0],p=seance?.duo?joueur():Math.random()<.4?E.prenom:'';return p?b.replace(/ !$/,`, ${p} !`):b};
const BRAVO=['Bravo !','Très bien !','C’est ça !','Parfait !'];
const PRESQUE=()=>T('Presque. Regarde encore.','Presque. Regardez encore.');
function fini(k,sansFaute,textes,son){oublie();note(k,sansFaute);carillon();const s=$('.suite');s.classList.remove('attend');s.onclick=()=>suivant(k);
  const n0=tour;(async()=>{await pause(350);if(n0!==tour)return;const ok=await dis(bravo(),...textes);if(ok&&son)await joue(son,parole)})()}
const SUITE='<button class="suite attend">Continuer ➜</button>';

function choixUnique(k,o){const n0=tour;let faute=false,termine=false;
  app.innerHTML=barre()+`<div class="question ${o.dire.length>34?'longue':''}">${o.titre}</div><div class="zone">${o.scene?`<div class="scene">${o.scene}</div>`:''}<div class="choix ${o.classe||''} n${o.choix.length}">${o.choix.map((c,i)=>`<button data-i="${i}">${c.html}</button>`).join('')}</div></div>${SUITE}`;
  const bs=[...app.querySelectorAll('.choix button')];
  const lire=async()=>{if(termine)return dis(...o.fin);tais();const n=parole;if(seance?.duo&&!await phrase(`À ${T('toi','vous')}, ${joueur()}.`,n))return;if(!await phrase(o.dire,n))return;
    for(const[i,c]of o.choix.entries())if(c.dire&&!bs[i].classList.contains('non')){bs.forEach(b=>b.classList.remove('lu'));bs[i].classList.add('lu');const ok=await phrase(c.dire,n);bs[i].classList.remove('lu');if(!ok)return}};
  const bon=bs[o.choix.findIndex(c=>c.ok)],aide=()=>bon.classList.add('aide');
  const attente=()=>{oublie();plusTard(()=>{if(n0===tour&&!termine)lire()},25000);plusTard(()=>{if(n0===tour&&!termine){faute=true;aide();lire()}},50000)};
  bs.forEach((b,i)=>b.onclick=()=>{if(termine||b.classList.contains('non'))return;bs.forEach(x=>x.classList.remove('lu'));
    if(o.choix[i].ok){termine=true;b.classList.remove('aide');b.classList.add('oui');bs.forEach(x=>x!==b&&x.classList.add('non'));fini(k,!faute,o.fin,o.son)}
    else{faute=true;b.classList.add('non');aide();dis(PRESQUE());attente()}});
  brancheBarre(()=>{lire();attente()});lire();attente()}

const cEst=p=>p.lien&&p.lien!=='exemple'?`C’est ${p.nom}, ${p.lien}.`:`C’est ${p.nom}.`;
function jeuQui(k,niv){const g=gens(),p=tire('qui',g,x=>x.id),photo=src(melange(p.photos)[0]);
  const autres=melange(g.filter(x=>x!==p&&x.nom!==p.nom)).slice(0,nbFaux(niv>=3?2:1));
  const question=()=>{if(Math.random()<.5)choixUnique(k,{titre:'Qui est-ce ?',dire:'Qui est-ce ?',scene:`<img src="${photo}" alt="">`,classe:niv>=3&&!E.geant?'pile':'',choix:melange([p,...autres]).map(x=>({html:esc(x.nom),dire:x.nom,ok:x===p})),fin:[cEst(p)],son:p.son});
    else choixUnique(k,{titre:`Où est ${esc(p.nom)} ?`,dire:`Où est ${p.nom} ? ${T('Touche la photo.','Touchez la photo.')}`,classe:'haut',choix:melange([p,...autres]).map(x=>({html:`<img class="ph" src="${x===p?photo:src(x.photos[0])}" alt="">`,ok:x===p})),fin:[cEst(p)],son:p.son})};
  if(niv>1)return question();
  /* Au niveau facile, on présente d'abord la personne. */
  app.innerHTML=barre()+`<div class="question">${esc(cEst(p))}</div><div class="scene"><img src="${photo}" alt=""></div>${SUITE.replace(' attend','')}`;
  const lire=async()=>{if(await dis(cEst(p))&&p.son)await joue(p.son,parole)};brancheBarre(lire);$('.suite').onclick=()=>{va('jeu');question()};lire()}

function jeuImage(k,niv){const x=tire('image',IMAGES,i=>i[1]);const ch=melange([x,...melange(IMAGES.filter(i=>i!==x)).slice(0,nbFaux(niv))]);
  const fin=maj(x[1])+'.';choixUnique(k,{titre:`Où est ${x[1]} ?`.replace('Où est les','Où sont les'),dire:`Où est ${x[1]} ?`.replace('Où est les','Où sont les'),classe:'haut',choix:ch.map(i=>({html:`<span class="emo">${i[0]}</span>`,ok:i===x})),fin:[fin]})}
function jeuEnsemble(k,niv){const x=tire('ens',ENSEMBLE,i=>i[1]),ch=melange([x,...melange(ENSEMBLE.filter(i=>i!==x&&i[2]!==x[2]&&i[2]!==x[0])).slice(0,nbFaux(niv))]).slice(0,4);
  choixUnique(k,{titre:`<span class="gemo">${x[0]}</span><br>${x[1]} va avec…`,dire:`${x[1]} va avec…`,classe:'haut',choix:ch.map(i=>({html:`<span class="emo">${i[2]}</span><b>${maj(i[3])}</b>`,dire:i[3],ok:i===x})),fin:[`${x[1]} va avec ${x[3]}.`]})}
function jeuProverbes(k,niv){const x=tire('prov',PROVERBES,i=>i[1]),ch=melange([x,...melange(PROVERBES.filter(i=>i!==x&&i[0].replace(/,/,'')!==x[0].replace(/,/,''))).slice(0,nbFaux(niv>=3?2:1))]);
  choixUnique(k,{titre:`« ${x[0]} … »`,dire:x[0]+'…',classe:'pile prov',choix:ch.map(i=>({html:i[1],dire:i[1],ok:i===x})),fin:[x[0]+' '+x[1]+'.']})}

function jeuPaires(k,niv){const n0=tour,ouvert=niv===1,nb=niv===2||E.geant?2:3,g=gens();
  const avecPhotos=g!==EXEMPLES&&g.length>=nb&&Math.random()<.7;
  const im=avecPhotos?melange(g).slice(0,nb).map(p=>({id:p.id,html:`<img src="${src(p.photos[0])}" alt="">`,nom:p.nom})):melange(IMAGES).slice(0,nb).map(i=>({id:i[1],html:i[0],nom:i[1]}));
  const cs=melange([...im,...im]),col=nb===2?2:3;
  app.innerHTML=barre()+`<div class="question">${T('Trouve','Trouvez')} les deux pareils</div><div class="cartes" style="grid-template-columns:repeat(${col},minmax(0,1fr));grid-template-rows:repeat(${cs.length/col},minmax(0,1fr))">${cs.map((c,i)=>`<button data-i="${i}" class="${ouvert?'vu':''}">${ouvert?c.html:'?'}</button>`).join('')}</div>${SUITE}`;
  const bs=[...app.querySelectorAll('.cartes button')];let sel=[],fait=0,erreurs=0,bloque=false;
  const lire=()=>dis(T('Touche deux images pareilles.','Touchez deux images pareilles.'));
  const montre=i=>{bs[i].innerHTML=cs[i].html;bs[i].classList.add('vu','sel')},cache=i=>{bs[i].classList.remove('sel');if(!ouvert){bs[i].innerHTML='?';bs[i].classList.remove('vu')}};
  const aider=()=>{const i=sel.length?cs.findIndex((c,j)=>c.id===cs[sel[0]].id&&j!==sel[0]):cs.findIndex((c,j)=>!bs[j].classList.contains('fait'));bs.forEach(b=>b.classList.remove('aide'));if(i>=0)bs[i].classList.add('aide')};
  const attente=()=>{oublie();plusTard(()=>{if(n0===tour&&fait<nb){aider();lire()}},30000)};
  bs.forEach((b,i)=>b.onclick=async()=>{if(bloque||b.classList.contains('fait')||sel.includes(i))return;b.classList.remove('aide');montre(i);sel.push(i);attente();
    if(sel.length<2){dis(cs[i].nom);return}
    const[a,c]=sel;if(cs[a].id===cs[c].id){[a,c].forEach(j=>{bs[j].classList.remove('sel','aide');bs[j].classList.add('fait')});sel=[];if(++fait===nb)fini(k,erreurs<=(ouvert?0:nb),[T('Tu as tout trouvé.','Vous avez tout trouvé.')]);else{carillon();dis('Oui ! '+cs[i].nom)}}
    else{erreurs++;bloque=true;dis(cs[i].nom);await pause(ouvert?1200:2600);if(n0!==tour)return;sel.forEach(cache);sel=[];bloque=false;if(erreurs>nb*2&&!ouvert)aider()}});
  brancheBarre(()=>{lire();attente()});lire();attente()}

const PAYSAGE='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="#8fd0ff"/><circle cx="480" cy="110" r="65" fill="#ffd21f"/><path d="M0 400q150-90 300-20t300-30v250H0z" fill="#58b04a"/><rect x="150" y="280" width="220" height="190" fill="#fff"/><path d="M125 290l135-130 135 130z" fill="#c62828"/><rect x="230" y="370" width="60" height="100" fill="#6d3b1a"/><rect x="170" y="310" width="50" height="50" fill="#1976d2"/><rect x="300" y="310" width="50" height="50" fill="#1976d2"/><rect x="480" y="340" width="26" height="130" fill="#6d3b1a"/><circle cx="493" cy="310" r="75" fill="#1f7a33"/><g fill="#e91e63"><circle cx="70" cy="530" r="24"/><circle cx="420" cy="540" r="24"/></g><g fill="#ffeb3b"><circle cx="190" cy="550" r="24"/><circle cx="540" cy="520" r="24"/></g></svg>');
function jeuPuzzle(k,niv){const n0=tour,g=gens(),p=g===EXEMPLES||Math.random()<.5?null:tire('puz',g,x=>x.id),tab=p?null:niv===1&&Math.random()<.25?['','Une jolie maison']:tire('tab',TABLEAUX.filter(x=>(niv<3&&!E.geant)||x[0]!=='perle'),x=>x[0]),img=p?src(melange(p.photos)[0]):tab[0]?`img/${tab[0]}.jpg`:PAYSAGE,titre=p?cEst(p):tab[1]+'.';
  const n=niv===3&&!E.geant?3:2,tot=n*n,ordre=melange([...Array(tot).keys()]),nbCh=niv===1||E.geant?2:3;let faute=0,etape=0;
  const fond=i=>`background-image:url('${img.replace(/'/g,'%27')}');background-size:${n*100}% ${n*100}%;background-position:${(i%n)*100/(n-1)}% ${(i/n|0)*100/(n-1)}%`;
  app.innerHTML=barre()+`<div class="question">Quel morceau va ici ?</div><div class="zone"><div class="scene"><div class="plateau"><div class="modele" style="background-image:url('${img.replace(/'/g,'%27')}')"></div><div class="cases" style="grid-template-columns:repeat(${n},1fr);grid-template-rows:repeat(${n},1fr)">${'<i></i>'.repeat(tot)}</div></div></div><div class="pieces"></div></div>${SUITE}`;
  const cases=[...app.querySelectorAll('.plateau i')],bac=$('.pieces');
  const lire=()=>dis(etape>=tot?'C’est fini.':T('Quel morceau va dans la case jaune ? Touche-le.','Quel morceau va dans la case jaune ? Touchez-le.'));
  const attente=()=>{oublie();plusTard(()=>{if(n0===tour&&etape<tot){bac.querySelector('[data-ok]')?.classList.add('aide');lire()}},35000)};
  function pose(){const c=ordre[etape];cases[c].className='trou';const ch=melange([c,...melange(ordre.slice(etape+1)).slice(0,nbCh-1)]);
    bac.innerHTML=ch.map(i=>`<button ${i===c?'data-ok':''} style="${fond(i)}"></button>`).join('');
    bac.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.classList.contains('non'))return;
      if('ok'in b.dataset){cases[c].className='';cases[c].style.cssText=fond(c);etape++;if(etape===tot){bac.innerHTML='';$('.cases').style.gap=0;$('.question').textContent=titre;fini(k,faute<2,[titre],p?.son)}else{carillon();pose();attente()}}
      else{faute++;b.classList.add('non');bac.querySelector('[data-ok]').classList.add('aide');dis(PRESQUE());attente()}})}
  pose();brancheBarre(()=>{lire();attente()});lire();attente()}

/* Le quiz de sa vie : rempli par la famille, ne quitte jamais l'appareil. */
function jeuVie(k,niv){const x=tire('vie',E.vie,i=>i.q);
  choixUnique(k,{titre:esc(x.q).replace(/ \?/,'\u00a0?'),dire:x.q,scene:x.photo?`<img src="${src(x.photo)}" alt="">`:'',classe:x.photo?'':'pile prov',choix:melange([x.b,...melange(x.f).slice(0,nbFaux(niv>=2?2:1))]).map(c=>({html:esc(c),dire:c,ok:c===x.b})),fin:[x.r||x.b+'.'],son:x.son})}
function jeuQuiz(k,niv){const x=tire('quiz',QUIZ,i=>i[0]),q=x[0].replace(/ \?/,' ?');
  choixUnique(k,{titre:q,dire:x[0],classe:'pile prov',choix:melange([x[1],...melange(x[2]).slice(0,nbFaux(niv>=2?2:1))]).map(c=>({html:c,dire:c,ok:c===x[1]})),fin:[x[3]]})}
function jeuRecette(k,niv){const x=tire('rec',RECETTES,i=>i[0]),bon=melange(x[1])[0],noms=x[1].map(i=>i[1]),pour=`Pour ${x[0]}, il faut :`;
  const faux=niv===1?PAS_CUISINE:RECETTES.flatMap(z=>z[1]).filter((i,n,t)=>!noms.includes(i[1])&&t.findIndex(j=>j[1]===i[1])===n);
  app.innerHTML=barre()+`<div class="question">${pour}</div><div class="liste ingr">${x[1].map(i=>`<div><span>${i[0]}</span>${maj(i[1])}</div>`).join('')}</div>${SUITE.replace(' attend','')}`;
  const lire=()=>dis(pour,noms.join(', ')+'.');brancheBarre(lire);lire();const n0=tour;plusTard(()=>n0===tour&&lire(),25000);
  $('.suite').onclick=()=>{va('jeu');const q=`Que faut-il pour ${x[0]} ?`;choixUnique(k,{titre:q.replace(/ \?/,' ?'),dire:q,classe:'haut',choix:melange([bon,...melange(faux).slice(0,nbFaux(niv))]).map(i=>({html:`<span class="emo">${i[0]}</span><b>${maj(i[1])}</b>`,dire:i[1],ok:i===bon})),fin:[`Pour ${x[0]}, il faut ${noms.slice(0,2).join(', ')} et ${noms[2]}.`]})}}
function jeuIntrus(k,niv){const a=tire('int',FAMILLES,i=>i[0]),b=melange(FAMILLES.filter(i=>i!==a))[0],n=b[1].length*Math.random()|0;
  const ia=melange([...a[1].keys()]),memes=niv===1?[ia[0],ia[0],ia[0]]:ia.slice(0,3);
  choixUnique(k,{titre:'Lequel est différent ?',dire:T('Lequel est différent des autres ? Touche-le.','Lequel est différent des autres ? Touchez-le.'),classe:'haut',choix:melange([...memes.map(i=>({html:`<span class="emo">${a[1][i]}</span>`})),{html:`<span class="emo">${b[1][n]}</span>`,ok:true}]),fin:[`${maj(b[2][n])}. Les autres sont ${a[0]}.`.replace(/(chat|chien|cheval|vache|lapin|cochon)\. Les/,'$1. Les')]})}
const NB=['zéro','un','deux','trois','quatre','cinq','six','sept','huit'];
function jeuCompter(k,niv){const max=(E.geant?[3,4,5]:[3,5,8])[niv-1],n=1+Math.random()*max|0,o=tire('cpt',[['🎈','ballon'],['🌹','rose'],['🍎','pomme'],['🐥','poussin'],['⭐','étoile'],['🕯️','bougie']],i=>i[1]);
  const autres=melange([...Array(max+1).keys()].filter(i=>i&&i!==n)).slice(0,nbFaux(niv===1?1:2)),t=`Combien ${/^é/.test(o[1])?'d’':'de '}${o[1]}s ?`;
  const fem=n===1&&/rose|pomme|étoile|bougie/.test(o[1])?'une':NB[n];
  choixUnique(k,{titre:t.replace(/\s\?/,'\u00a0?'),dire:t,scene:`<span class="compte c${n>4?'p':''}">${o[0].repeat(n)}</span>`,classe:'nombres',choix:[n,...autres].sort((a,b)=>a-b).map(i=>({html:String(i),dire:NB[i],ok:i===n})),fin:[`Il y a ${fem} ${o[1]}${n>1?'s':''}.`]})}

/* Gym douce : on montre, on dit, on compte lentement. « Continuer » est toujours là, sans obligation. */
function jeuGym(k){const n0=tour,x=tire('gym',GYM,i=>i[0]),dit=E.tu?x[1]:x[2];let vu=false;
  app.innerHTML=barre()+`<div class="question">${x[0]}</div><div class="scene"><div class="gym">${dessinGym(x[3])}<b class="compteur"></b></div></div>${SUITE.replace(' attend','')}`;
  const lire=async()=>{const c=$('.compteur');c.textContent='';tais();const n=parole;if(!await phrase('Reste bien assise.'.replace('Reste',T('Reste','Restez')),n)||!await phrase(dit,n))return;await pause(1500);
    for(let i=1;i<=x[4];i++){if(n!==parole||n0!==tour)return;c.textContent=i;if(!await phrase(maj(NB[i])+'.',n))return;await pause(window.MUET?5:1100)}
    if(x[4]===0)await pause(window.MUET?5:9000);if(n!==parole||n0!==tour)return;c.textContent='';if(!vu){vu=true;note(k,true)}await phrase('Très bien !',n)};
  brancheBarre(lire);$('.suite').onclick=()=>suivant(k);lire()}

/* Plaisir pur : rien à réussir. */
function jeuBallons(k){const n0=tour,cs=['#e53935','#1e88e5','#43a047','#fb8c00','#8e24aa','#f06292'];let reste=6;
  app.innerHTML=barre()+`<div class="question">${T('Touche','Touchez')} les ballons</div><div class="ciel">${melange(cs).map((c,i)=>`<button class="ballon" style="left:${2+(i%3)*33}%;top:${i<3?1:51}%;animation-delay:-${i*1.3}s" aria-label="ballon"><svg viewBox="0 0 100 130"><path d="M50 100q-8 14 2 28" fill="none" stroke="#777" stroke-width="3"/><ellipse cx="50" cy="50" rx="46" ry="50" fill="${c}"/><path d="M42 100h16l-8-9z" fill="${c}"/><ellipse cx="34" cy="30" rx="9" ry="14" fill="#fff" opacity=".6"/></svg></button>`).join('')}</div>${SUITE}`;
  const lire=()=>dis(T('Touche les ballons pour les faire éclater.','Touchez les ballons pour les faire éclater.'));brancheBarre(lire);lire();
  app.querySelectorAll('.ballon').forEach(b=>b.onpointerdown=()=>{if(b.classList.contains('pop'))return;b.classList.add('pop');carillon();reste--;if(reste)dis(reste===1?'Encore un !':maj(NB[6-reste]));else if(n0===tour)fini(k,true,['Tous les ballons ont éclaté.'])})}
function jeuColoriage(k){const d=tire('col',DESSINS,x=>DESSINS.indexOf(x));let c=COULEURS[0];
  app.innerHTML=barre()+`<div class="zone"><div class="scene"><svg class="dessin" viewBox="0 0 600 600">${d.join('')}</svg></div><div class="palette">${COULEURS.map((x,i)=>`<button data-c="${i}" class="${i?'':'pris'}" style="background:${x[0]}" aria-label="${x[1]}"></button>`).join('')}</div></div><button class="suite">Autre dessin ➜</button>`;
  const lire=()=>dis(T('Choisis une couleur, puis touche le dessin.','Choisissez une couleur, puis touchez le dessin.'));brancheBarre(lire);lire();let touche=false;
  app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{c=COULEURS[b.dataset.c];app.querySelectorAll('.pris').forEach(x=>x.classList.remove('pris'));b.classList.add('pris');dis(maj(c[1]))});
  app.querySelectorAll('[data-z]').forEach(z=>z.addEventListener('click',()=>{z.setAttribute('fill',c[0]);if(!touche){touche=true;note(k,true)}}));
  $('.suite').onclick=()=>suivant(k)}

/* ---------- toucher tolérant ----------
   L'iPad ignore un appui qui glisse, qui dure, ou quand un autre doigt repose sur l'écran.
   Ici tout appui compte : on retient le bouton visé (ou le plus proche), et on l'active au lever du doigt ou après une demi-seconde. */
const PROCHE=60,appuis=new Map();let verrou=0,dernierDoigt=0;
function vise(e){const d=e.target.closest?.('button,[data-z]');if(d)return d;let mieux=null,min=PROCHE;
  for(const b of app.querySelectorAll('button')){const r=b.getBoundingClientRect();if(!r.width||getComputedStyle(b).visibility==='hidden')continue;const x=Math.max(r.left-e.clientX,0,e.clientX-r.right),y=Math.max(r.top-e.clientY,0,e.clientY-r.bottom),q=Math.hypot(x,y);if(q<min){min=q;mieux=b}}return mieux}
function active(id){const a=appuis.get(id);if(!a)return;appuis.delete(id);clearTimeout(a.t);a.b.classList.remove('appui');
  if(!a.b.isConnected||Date.now()<verrou)return;const avant=tour;a.b.dispatchEvent(new MouseEvent('click',{bubbles:true}));if(tour!==avant)verrou=Date.now()+(window.GARDE??450)}
app.addEventListener('pointerdown',e=>{dernierDoigt=Date.now();if(e.button>0)return;const b=vise(e);if(!b||Date.now()<verrou)return;b.classList.add('appui');
  /* la date garde son appui long de 3 secondes, réservé à la famille */
  appuis.set(e.pointerId,{b,t:b.id==='jour'?0:setTimeout(()=>active(e.pointerId),500)})});
addEventListener('pointerup',e=>{dernierDoigt=Date.now();reveille(true);active(e.pointerId)});
addEventListener('pointercancel',e=>{dernierDoigt=Date.now();active(e.pointerId)});
app.addEventListener('click',e=>{if(e.isTrusted&&Date.now()-dernierDoigt<1200){e.stopImmediatePropagation();e.preventDefault()}},true);
app.addEventListener('contextmenu',e=>e.preventDefault());
app.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
addEventListener('pointerdown',()=>{dernier=Date.now();reveille()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){tais();suspect=true}else if(ecran!=='famille')accueil()});
if(synth)synth.getVoices();
