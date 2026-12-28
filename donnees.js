'use strict';
const IMAGES=[['🐱','le chat'],['🐶','le chien'],['🐴','le cheval'],['🐮','la vache'],['🐔','la poule'],['🐰','le lapin'],['🐟','le poisson'],['🦋','le papillon'],['🍎','la pomme'],['🍌','la banane'],['🍓','la fraise'],['🍒','les cerises'],['🥕','la carotte'],['🍞','le pain'],['🧀','le fromage'],['🥚','l’œuf'],['☕','le café'],['🍰','le gâteau'],['🌹','la rose'],['🌻','le tournesol'],['🌳','l’arbre'],['☀️','le soleil'],['🌙','la lune'],['☂️','le parapluie'],['🏠','la maison'],['🚗','la voiture'],['🚲','le vélo'],['🚂','le train'],['⛵','le bateau'],['✂️','les ciseaux'],['🔑','la clé'],['👓','les lunettes'],['👒','le chapeau'],['👗','la robe'],['📖','le livre'],['☎️','le téléphone'],['⏰','le réveil'],['🎁','le cadeau']];
const ENSEMBLE=[['🐶','Le chien','🦴','l’os'],['🐰','Le lapin','🥕','la carotte'],['🐭','La souris','🧀','le fromage'],['🐝','L’abeille','🍯','le miel'],['🐔','La poule','🥚','l’œuf'],['🌧️','La pluie','☂️','le parapluie'],['🔒','Le cadenas','🔑','la clé'],['🪡','L’aiguille','🧵','le fil'],['✉️','La lettre','📮','la boîte aux lettres'],['👶','Le bébé','🍼','le biberon'],['🎂','L’anniversaire','🎁','le cadeau'],['🎄','Noël','🎅','le Père Noël'],['🐟','Le poisson','🎣','la canne à pêche'],['☕','Le café','🥐','le croissant'],['✏️','Le crayon','📓','le cahier'],['🛁','Le bain','🧼','le savon'],['👑','La couronne','👸','la reine'],['🐒','Le singe','🍌','la banane']];
const PROVERBES=[['Après la pluie,','le beau temps'],['Tel père,','tel fils'],['Qui vole un œuf','vole un bœuf'],['Petit à petit,','l’oiseau fait son nid'],['L’appétit vient','en mangeant'],['Loin des yeux,','loin du cœur'],['Mieux vaut tard','que jamais'],['L’habit ne fait pas','le moine'],['Tout ce qui brille','n’est pas or'],['Pierre qui roule','n’amasse pas mousse'],['Quand le chat n’est pas là,','les souris dansent'],['Rira bien','qui rira le dernier'],['Une hirondelle ne fait pas','le printemps'],['C’est en forgeant','qu’on devient forgeron'],['Chat échaudé','craint l’eau froide'],['Qui se ressemble','s’assemble'],['La nuit,','tous les chats sont gris'],['Noël au balcon,','Pâques au tison'],['En avril,','ne te découvre pas d’un fil'],['Il n’y a pas de fumée','sans feu'],['Les bons comptes','font les bons amis'],['La nuit','porte conseil'],['Qui dort','dîne'],['Impossible','n’est pas français'],['Il faut battre le fer','tant qu’il est chaud'],['Chose promise,','chose due']];
/* Dessins d'exemple, remplacés par les vraies photos dès que la famille en ajoute deux. */
function visage(fond,peau,cheveux,habit,long,lun){return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="${fond}"/>${long?`<path d="M150 480V250a150 160 0 0 1 300 0v230z" fill="${cheveux}"/>`:''}<path d="M90 600c0-120 90-160 210-160s210 40 210 160z" fill="${habit}"/><rect x="255" y="380" width="90" height="90" rx="40" fill="${peau}"/><ellipse cx="300" cy="280" rx="118" ry="140" fill="${peau}"/><path d="M178 270c-10-110 50-160 122-160s132 50 122 160c-30-60-70-80-122-80s-92 20-122 80z" fill="${cheveux}"/><circle cx="255" cy="285" r="13" fill="#222"/><circle cx="345" cy="285" r="13" fill="#222"/>${lun?'<g fill="none" stroke="#222" stroke-width="8"><circle cx="255" cy="285" r="38"/><circle cx="345" cy="285" r="38"/><path d="M293 280h14"/></g>':''}<path d="M250 345q50 48 100 0" fill="none" stroke="#a33" stroke-width="12" stroke-linecap="round"/></svg>`)}
const EXEMPLES=[{id:'e1',nom:'Marie',lien:'exemple',photos:[visage('#bfe3ff','#f3cfb3','#6b3f1d','#c2185b',1)]},{id:'e2',nom:'Paul',lien:'exemple',photos:[visage('#ffe3a8','#f0c4a0','#777','#1b5e9e',0,1)]},{id:'e3',nom:'Julie',lien:'exemple',photos:[visage('#d5f0c8','#f7d8c2','#d9a441','#6a3fa0',1)]},{id:'e4',nom:'Louis',lien:'exemple',photos:[visage('#f6cfd8','#e8b98f','#2b2020','#2e7d32',0)]}];
const TABLEAUX=[['joconde','La Joconde, de Léonard de Vinci'],['perle','La Jeune Fille à la perle, de Vermeer'],['etoiles','La Nuit étoilée, de Van Gogh'],['coquelicots','Les Coquelicots, de Claude Monet'],['tournesols','Les Tournesols, de Van Gogh']];
/* question, bonne réponse, mauvaises réponses, phrase de fin */
const QUIZ=[
['Quelle est la capitale de la France ?','Paris',['Rome','Madrid'],'Paris est la capitale de la France.'],
['Qui chantait La Vie en rose ?','Édith Piaf',['Fernandel','Bourvil'],'C’était Édith Piaf.'],
['Qui chantait La Mer ?','Charles Trenet',['Édith Piaf','Fernandel'],'C’était Charles Trenet.'],
['Qui chantait Petit Papa Noël ?','Tino Rossi',['Jacques Brel','Louis de Funès'],'C’était Tino Rossi.'],
['Qui chantait Ne me quitte pas ?','Jacques Brel',['Tino Rossi','Fernandel'],'C’était Jacques Brel.'],
['Qui jouait Don Camillo au cinéma ?','Fernandel',['Louis de Funès','Tino Rossi'],'C’était Fernandel.'],
['Qui jouait le gendarme de Saint-Tropez ?','Louis de Funès',['Fernandel','Jacques Brel'],'C’était Louis de Funès.'],
['Qui a lancé l’appel du 18 juin ?','Le général de Gaulle',['Napoléon','Louis XIV'],'C’était le général de Gaulle, en 1940.'],
['Quelle fleur offre-t-on le 1er mai ?','Le muguet',['La rose','Le tournesol'],'Le muguet porte bonheur.'],
['Que fête-t-on le 14 juillet ?','La fête nationale',['Noël','Pâques'],'C’est la fête nationale.'],
['Quel monument en fer est à Paris ?','La tour Eiffel',['Le mont Blanc','Le pont du Gard'],'C’est la tour Eiffel.'],
['Quel fleuve traverse Paris ?','La Seine',['Le Rhône','Le Nil'],'C’est la Seine.'],
['Quelles sont les couleurs du drapeau français ?','Bleu, blanc, rouge',['Vert et jaune','Noir et blanc'],'Bleu, blanc, rouge.'],
['Quel oiseau est l’emblème de la France ?','Le coq',['La poule','Le canard'],'C’est le coq.'],
['Avec quoi fait-on le vin ?','Le raisin',['La pomme','La carotte'],'Le vin se fait avec du raisin.'],
['Avec quoi fait-on le cidre ?','La pomme',['Le raisin','Le citron'],'Le cidre se fait avec des pommes.'],
['Que fabrique le boulanger ?','Le pain',['Le fromage','Les chaussures'],'Le boulanger fait le pain.'],
['Qui répare les chaussures ?','Le cordonnier',['Le boucher','Le facteur'],'C’est le cordonnier.'],
['Qui apporte le courrier ?','Le facteur',['Le boulanger','Le coiffeur'],'C’est le facteur.'],
['Quel animal donne du lait ?','La vache',['Le chien','Le poisson'],'La vache donne du lait.'],
['Qui fabrique le miel ?','L’abeille',['La fourmi','L’araignée'],'C’est l’abeille.'],
['Quel animal aboie ?','Le chien',['Le chat','La poule'],'Le chien aboie.'],
['Combien de pattes a un chat ?','Quatre',['Deux','Dix'],'Un chat a quatre pattes.'],
['Quelle saison vient après l’hiver ?','Le printemps',['L’automne','L’été'],'C’est le printemps.'],
['En quel mois fête-t-on Noël ?','Décembre',['Juillet','Mars'],'Noël est en décembre.'],
['Quel jour vient après mardi ?','Mercredi',['Dimanche','Lundi'],'Après mardi, c’est mercredi.'],
['Combien y a-t-il de jours dans une semaine ?','Sept',['Trois','Douze'],'Il y a sept jours.'],
['De quelle couleur est un citron mûr ?','Jaune',['Bleu','Violet'],'Le citron est jaune.'],
['Que perd Cendrillon en partant du bal ?','Sa pantoufle',['Son chapeau','Son parapluie'],'Elle perd sa pantoufle de verre.'],
['Dans le conte, qui veut manger le Petit Chaperon rouge ?','Le loup',['Le lapin','Le cheval'],'C’est le grand méchant loup.'],
['Qui avait une canne, un chapeau melon et une moustache ?','Charlot',['Tarzan','Zorro'],'C’était Charlot.'],
['Que fait-on avec une aiguille et du fil ?','De la couture',['Du jardinage','De la cuisine'],'On fait de la couture.'],
['Que mange-t-on à la Chandeleur ?','Des crêpes',['Des huîtres','Du poisson'],'On mange des crêpes.'],
['Que cherche-t-on à Pâques dans le jardin ?','Des œufs',['Des clés','Des champignons'],'On cherche des œufs en chocolat.'],
['Avec quel véhicule fait-on le Tour de France ?','Le vélo',['Le bateau','L’avion'],'On fait le Tour de France à vélo.']];
const RECETTES=[['la soupe de légumes',[['🥕','la carotte'],['🥔','la pomme de terre'],['🧅','l’oignon']]],['l’omelette',[['🥚','les œufs'],['🧀','le fromage'],['🧈','le beurre']]],['la salade de fruits',[['🍎','la pomme'],['🍌','la banane'],['🍊','l’orange']]],['les crêpes',[['🥚','les œufs'],['🥛','le lait'],['🧈','le beurre']]],['la ratatouille',[['🍅','la tomate'],['🍆','l’aubergine'],['🧄','l’ail']]],['la quiche',[['🥓','les lardons'],['🥚','les œufs'],['🥛','le lait']]],['la tarte aux fraises',[['🍓','les fraises'],['🥚','les œufs'],['🧈','le beurre']]]];
const PAS_CUISINE=[['🔑','la clé'],['🧦','les chaussettes'],['👓','les lunettes'],['🔨','le marteau'],['☂️','le parapluie'],['👒','le chapeau'],['✂️','les ciseaux']];
const FAMILLES=[['des animaux',['🐱','🐶','🐴','🐮','🐰','🐷'],['le chat','le chien','le cheval','la vache','le lapin','le cochon']],['des fruits',['🍎','🍌','🍓','🍒','🍐','🍇'],['la pomme','la banane','la fraise','la cerise','la poire','le raisin']],['des fleurs',['🌹','🌻','🌷','🌼'],['la rose','le tournesol','la tulipe','la marguerite']],['des véhicules',['🚗','🚂','🚌','🚜'],['la voiture','le train','l’autobus','le tracteur']],['des vêtements',['👗','👖','🧦','🧥'],['la robe','le pantalon','les chaussettes','le manteau']]];
/* Dessins à colorier : chaque zone porte data-z. */
const dz=(f,a)=>`<${f} data-z ${a} fill="#fff" stroke="#111" stroke-width="7" stroke-linejoin="round"/>`;
const DESSINS=[
[dz('rect','x="0" y="0" width="600" height="420"'),dz('rect','x="0" y="420" width="600" height="180"'),dz('circle','cx="500" cy="95" r="65"'),dz('rect','x="130" y="260" width="280" height="230"'),dz('path','d="M90 270l180-170 180 170z"'),dz('rect','x="220" y="350" width="100" height="140"')],
[dz('rect','x="0" y="0" width="600" height="600"'),dz('path','d="M282 330h36v270h-36z"'),dz('path','d="M282 520q-150 10-170-110 150-10 170 110zM318 520q150 10 170-110-150-10-170 110z"'),...[0,60,120,180,240,300].map(a=>dz('ellipse',`cx="300" cy="125" rx="62" ry="90" transform="rotate(${a} 300 225)"`)),dz('circle','cx="300" cy="225" r="62"')],
[dz('rect','x="0" y="0" width="600" height="600"'),dz('path','d="M400 300l150-120v240z"'),dz('ellipse','cx="260" cy="300" rx="200" ry="140"'),dz('path','d="M200 172q60-110 160 20z"'),dz('path','d="M250 270q80 40 0 90z"'),'<circle cx="140" cy="270" r="18" fill="#111"/>'],
[dz('rect','x="0" y="0" width="600" height="600"'),dz('path','d="M285 270q-60-190-200-150-90 90 20 200 90 20 180-30z"'),dz('path','d="M315 270q60-190 200-150 90 90-20 200-90 20-180-30z"'),dz('path','d="M285 310q-170 0-180 110 60 130 170 40z"'),dz('path','d="M315 310q170 0 180 110-60 130-170 40z"'),dz('ellipse','cx="300" cy="330" rx="26" ry="150"')]];
const COULEURS=[['#e53935','rouge'],['#ffd600','jaune'],['#1e88e5','bleu'],['#43a047','vert'],['#fb8c00','orange'],['#f48fb1','rose']];
const LIENS=['ta fille','ton fils','ta petite-fille','ton petit-fils','ton arrière-petite-fille','ton arrière-petit-fils','ta sœur','ton frère','ton mari','ta belle-fille','ton gendre','ta nièce','ton neveu','ta cousine','ton cousin','ton amie','ton ami','ta voisine','ton voisin','ton infirmière','ton infirmier','ton aide à domicile','la femme de ton petit-fils','le mari de ta petite-fille','la compagne de ton petit-fils','le compagnon de ta petite-fille'];
