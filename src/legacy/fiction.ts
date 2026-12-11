/* eslint @typescript-eslint/ban-ts-comment: off -- tracked legacy migration boundary */
// @ts-nocheck -- Legacy DOM templates need their React conversion before strict typing.
import {units} from './fiction-data';
import {forms} from './fiction-assessments';

let a;
const byId=new Map(units.map(u=>[u.id,u]));
const tiers=['Essential Core','Everyday Fluency','Natural Expression','Expressive English'];
const states=['Jamais rencontrée','Rencontrée','Reconnue','Comprise','Restituée','Réutilisée','Retenue','Maîtrisée'];
const intervals=[1,3,7,14,30];
const filters={query:'',category:'',level:'',register:'',tier:'',frequency:'',stage:'',chapter:'',difficulty:'',page:0};
const normalize=s=>String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’‘]/g,"'").replace(/[^a-z0-9' +]+/g,' ').replace(/\s+/g,' ').trim();

export function init(services){a=services;document.addEventListener('change',e=>{if(e.target.closest('#library-filters'))updateFilters(e);});}
const record=id=>a.state.units[id]||{};
const atLeast=(id,level)=>Number(record(id).stage||0)>=level;
const introduced=u=>atLeast(u.id,1);
const dueUnits=()=>units.filter(u=>record(u.id).due&&record(u.id).due<=a.day()).sort((x,y)=>(record(y.id).errors||0)-(record(x.id).errors||0)||record(x.id).due.localeCompare(record(y.id).due));
const availableChapter=n=>n<=a.limit()+1;
const chapterName=()=>a.current().title;
const chapterNumber=()=>a.state.current+1;
function observed(n,p){return a.state.seen[(n-1)+'/'+p]||a.state.complete[n-1];}
function rowText(n,p){return a.letters[n-1].blocks[p];}
function unitButton(label,act,id,className='button secondary',extra=''){
  return a.button(label,act,'data-unit="'+id+'" '+extra,className);
}

export function home(){
  const {button,revealWords,number,duration,completed,briefDate,state,planDetails}=a;
  planDetails();
  const learned=units.filter(introduced).length;
  const totalWords=a.letters.reduce((n,chapter)=>n+chapter.blocks.reduce((m,b)=>m+a.count(b.en),0),0);
  return `<div class="section-width home fiction-home">
    <section class="fiction-hero">
      <div class="fiction-lead">
        <p class="eyebrow rule">The Essential 1000 · English through fiction</p>
        <h1 lang="en">${revealWords('The Last Letter')}<em>${revealWords('I Wrote for Her',3)}</em></h1>
        <p class="fiction-deck">La dernière lettre qu’Eli écrira pour Nora sera celle qu’elle lira à l’autel, devant un autre homme. Mais avant ce mariage, avant Boston et avant leur adieu, il y a eu un cinéma, un amour immense et une erreur qu’aucun des deux ne savait réparer.</p>
        <div class="actions">${button(a.icon('book')+(state.started?'Reprendre le roman':'Commencer le roman'),'begin','','button hero-cta')}<a href="#assessment" class="edition-link">Évaluer mon anglais</a></div>
      </div>
    <figure class="fiction-cover"><img src="assets/fiction/cover.webp" width="850" height="1275" alt="Façade d’un cinéma de nuit, sous la pluie"><div class="fiction-cover-type" aria-hidden="true"><span>DLI · ROMAN</span><strong>The Last Letter<br><i>I Wrote for Her</i></strong></div></figure>
    </section>
    <section class="fiction-stats" aria-label="Votre parcours"><div class="metric-grid">${a.stats([['Chapitres',completed()+' / '+a.letters.length],['Unités rencontrées',number(learned)+' / 1 000'],['Mots du roman',number(totalWords)],['Lecture estimée',duration(totalWords/70)]])}</div></section>
    <section class="fiction-home-foot"><a class="text-button" href="#library">Bibliothèque des 1 000 unités</a><a class="text-button" href="#insights">Mon suivi</a>${a.button('Programme'+(state.plan?' · fin le '+briefDate(state.plan.deadline):''),'plan','','text-button')}${button('Sources et méthode','source','','text-button')}</section>
  </div>`;
}
export function menu(){
  a.dialogOpen('Votre bibliothèque','<nav class="menu-list"><a href="#book" data-close>Le roman</a><a href="#read" data-close>Lecture</a><a href="#practice" data-close>À la plume</a><a href="#catalog" data-close>Collection · 15 romans</a><a href="correspondence.html">Correspondances · 10 relations</a><a href="#library" data-close>Bibliothèque · 1 000 unités</a><a href="#vocab" data-close>Carnet de vocabulaire</a><a href="#notebook" data-close>Carnet d’écriture</a><a href="#insights" data-close>Progression</a><a href="#assessment" data-close>Évaluations</a><a href="index.html">Classic Literature · John Keats</a>'+a.button('Réglages','settings','','')+'</nav>');
}

const novels=[
  ['Wuthering Heights','Emily Brontë',1847,'Amour obsessionnel et destructeur','wuthering-heights'],
  ['The Great Gatsby','F. Scott Fitzgerald',1925,'Amour perdu et obsession du passé','the-great-gatsby'],
  ['Atonement','Ian McEwan',2001,'Amour brisé et regrets éternels','excerpt:atonement'],
  ['Normal People','Sally Rooney',2018,'Attachement, séparation et incompréhension','excerpt:normal-people'],
  ['The End of the Affair','Graham Greene',1951,'Rupture, jalousie et obsession','excerpt:the-end-of-the-affair'],
  ['Jane Eyre','Charlotte Brontë',1847,'Passion et dignité personnelle','jane-eyre'],
  ['The Notebook','Nicholas Sparks',1996,'Amour inconditionnel','excerpt:the-notebook'],
  ['One Day','David Nicholls',2009,'Amour et mauvais timing','excerpt:one-day'],
  ['The English Patient','Michael Ondaatje',1992,'Passion interdite et tragédie','excerpt:the-english-patient'],
  ['Call Me by Your Name','André Aciman',2007,'Premier amour et nostalgie','excerpt:call-me-by-your-name'],
  ['Me Before You','Jojo Moyes',2012,'Amour et impuissance','excerpt:me-before-you'],
  ["The Time Traveler’s Wife",'Audrey Niffenegger',2003,"Amour confronté à l’absence",'excerpt:the-time-travelers-wife'],
  ['Persuasion','Jane Austen',1817,'Amour perdu et seconde chance','persuasion'],
  ['The Age of Innocence','Edith Wharton',1920,'Renoncement et amour impossible','the-age-of-innocence'],
  ['Never Let Me Go','Kazuo Ishiguro',2005,'Amour, mémoire et destin imposé','excerpt:never-let-me-go']
];
export function catalog(){
  const cards=novels.map((n,i)=>{const excerpt=String(n[4]||'').startsWith('excerpt:'),slug=excerpt?n[4].slice(8):n[4];return `<article class="novel-card"><div class="novel-number">${String(i+1).padStart(2,'0')}</div><div class="novel-copy"><p class="eyebrow">${a.html(n[1])} · ${n[2]}</p><h2 lang="en">${a.html(n[0])}</h2><p>${a.html(n[3])}</p></div><div class="novel-access">${excerpt?`<span class="access-badge excerpt">Bribes marquantes</span><a class="button secondary" href="excerpt.html?book=${slug}">Entrer dans le roman</a><small>Bribes · sens · mots essentiels</small>`:`<span class="access-badge available">Roman complet</span><a class="button secondary" href="classic.html?book=${slug}">Lire dans DLI</a>`}</div></article>`}).join('');
  return `<section class="section-page novel-catalog">${a.title('DLI · Emotional Classics','Romans','Quinze histoires d’amour qui laissent une trace. Cinq classiques sont disponibles en intégralité ; dix œuvres contemporaines se découvrent à travers plusieurs bribes poignantes expliquées en anglais simple.')}<div class="catalog-note"><strong>15 œuvres à vivre dans DLI</strong><span>5 romans complets · 10 parcours émotionnels par fragments.</span></div><div class="novel-grid">${cards}</div></section>`;
}
export function source(){
  a.dialogOpen('Sources et édition','<div class="stack"><p><i>The Last Letter I Wrote for Her</i> est un roman original écrit pour DLI. L’anglais est contemporain et l’édition française a été produite avec une traduction locale assistée puis relue par échantillons.</p><p>Les fréquences proviennent des listes et corpus indiqués dans chaque fiche. Le score DLI est un outil de priorité. Les occurrences dans le roman sont des repérages de formes dont le sens peut varier avec la scène.</p><div class="menu-list"><a href="assets/fiction/methodologie.md" target="_blank" rel="noopener">Dossier de recherche et méthode</a><a href="assets/fiction/controle.md" target="_blank" rel="noopener">Contrôle qualité</a><a href="assets/dictionary-sources/credits.txt" target="_blank" rel="noopener">Crédits lexicographiques</a></div></div>');
}
export function index(){
  a.dialogOpen('Sommaire','<div class="index-list">'+a.letters.map((l,i)=>a.button('Chapitre '+(i+1)+'<small>'+(availableChapter(i+1)?a.html(l.title):'Verrouillé')+'</small>','letter','data-index="'+i+'" '+(availableChapter(i+1)?'':'disabled'),'index-item'+(i===a.state.current?' current':''))).join('')+'</div>');
}
export function guidance(){
  const choice=(value,label,data,active)=>a.button(label,'fiction-option','data-'+data+'="'+value+'" aria-pressed="'+String(active===value)+'"','');
  const c=a.state.supportChecks;
  const suggestion=c.english>=3&&c.english>=c.assisted?'Vous avez répondu juste plusieurs fois en anglais seul. Vous pouvez essayer la traduction à la demande.':'Les questions sur des textes inédits permettent de tester votre compréhension avec moins d’aide.';
  a.dialogOpen('Immersion',`<div class="stack">
  <div><p class="eyebrow">Annotations</p><div class="segments">${[['pure','Pure Story'],['guided','Guided Immersion'],['deep','Deep Study']].map(([v,n])=>choice(v,n,'guidance',a.state.guidance)).join('')}</div></div>
  <div><p class="eyebrow">Aide à la lecture</p><div class="segments">${[['full','Traduction visible'],['partial','À la demande'],['independent','Anglais seul']].map(([v,n])=>choice(v,n,'support',a.state.translationSupport)).join('')}</div></div>
  <p class="fine">${suggestion}</p><a href="#assessment" class="text-button" data-close>Lire un passage inédit</a></div>`);
}
export function annotate(text,terms,row){
  if(a.state.guidance==='pure')return a.markText(text);
  const mode=a.state.guidance;
  const matches=terms.filter(([,,id])=>{
    const u=byId.get(id), first=u.locations[0];
    return mode==='deep'||(u.category!=='W'&&u.manual&&first[0]===chapterNumber()&&first[1]===row);
  });
  // Longest match at an identical offset, with a single clickable label for overlapping units.
  matches.sort((x,y)=>x[0]-y[0]||(y[1]-y[0])-(x[1]-x[0]));
  let offset=0, output='';
  for(const [start,end,id] of matches){
    if(start<offset)continue;
    output+=a.markText(text.slice(offset,start))+unitButton(a.html(text.slice(start,end)),'fiction-unit',id,'in-text-unit','data-row="'+row+'"');
    offset=end;
  }
  return output+a.markText(text.slice(offset));
}
export function encounter(row){
  const unitsInRow=new Set(a.readerBlocks(a.current())[row]?.terms.map(t=>t[2])||[]);
  for(const id of unitsInRow) if(!a.state.units[id])a.state.units[id]={stage:1,first:a.day()};
}
function promote(id,stage){
  const r=a.state.units[id]||{stage:1,first:a.day()};
  r.stage=Math.max(stage,r.stage);a.state.units[id]=r;
  if(stage>=3&&!r.due)r.due=a.addDays(a.day(),1);
  return r;
}
function unitDialog(u,row){
  const {html,dialogOpen}=a;
  const location=Number.isInteger(row)?[chapterNumber(),row]:u.locations.find(([n,p])=>availableChapter(n)&&observed(n,p));
  const passage=location?rowText(...location):null;
  if(Number.isInteger(row)){promote(u.id,1);a.save();}
  const showDetail=a.state.guidance==='deep'||!Number.isInteger(row);
  const extra=`<div class="stack"><div><p class="eyebrow">Structure et emploi</p><p>${html(u.structure||'Voir l’emploi dans son passage.')}</p><p class="fine">${html(u.note||'')}</p></div>
  ${u.example?'<div><p class="eyebrow">'+(u.exampleType==='WordNet'?'Exemple lexicographique · WordNet':'Réutilisation')+'</p><p lang="en">'+html(u.example)+'</p></div>':''}
  ${Object.entries(u.reuseExamples||{}).map(([context,ex])=>'<div><p class="eyebrow">'+html(context)+'</p><p lang="en">'+html(ex)+'</p></div>').join('')}
  <p class="fine">Priorité ${u.tier} · score pédagogique ${u.score}/100 · ${html(u.levelSource)}</p>
  <p class="fine">${Object.entries(u.sources).map(([name,rank])=>html(name)+' · '+html(rank)).join(' / ')}</p></div>`;
  const contexts=u.locations.filter(([n,p])=>availableChapter(n)&&observed(n,p)).slice(0,12);
  dialogOpen(u.form,`<div class="stack">
  <p class="term-meta">${html(u.label)} · ${html(u.registr)} · ${html(u.level)}${u.ipa?' · '+html(u.ipa):''}</p>
  <p><strong>${html(u.fr)}</strong></p>${u.definition?'<p lang="en">'+html(u.definition)+'</p>':''}
  ${passage?'<div class="quote-panel"><blockquote lang="en">'+html(passage.en)+'</blockquote><p>'+html(passage.fr)+'</p></div>':''}
  ${showDetail?extra:'<details><summary>Structure et réutilisation</summary>'+extra+'</details>'}
  ${contexts.length?'<details><summary>Occurrences dans les passages lus</summary><div class="menu-list">'+contexts.map(([n,p])=>a.button('Chapitre '+n+' · '+html(rowText(n,p).en.slice(0,57))+'…','letter','data-index="'+(n-1)+'" data-row="'+p+'"','')).join('')+'</div></details>':''}
  <div class="actions">${unitButton(a.icon('audio')+' Prononcer','fiction-say',u.id)}${unitButton('J’ai compris','fiction-understood',u.id,'button')}${unitButton('Ajouter aux révisions','fiction-queue',u.id)}</div></div>`);
}
const options=(choices,first)=>'<option value="">'+first+'</option>'+choices.map(([val,text])=>'<option value="'+a.html(val)+'">'+a.html(text)+'</option>').join('');
function select(name,label,choices,first){return '<label class="field">'+label+'<select name="'+name+'">'+options(choices,first)+'</select></label>';}
const pairs=items=>items.map(x=>[x,x]);
function selectedUnits(){
  const f=filters, q=normalize(f.query);
  const paragraphCap=a.limit()+1;
  const get=u=>record(u.id);
  return units.filter(u=>
    (!q||normalize(u.form+' '+u.fr+' '+u.variants.join(' ')).includes(q))&&
    (!f.category||u.category===f.category)&&(!f.level||u.level===f.level)&&(!f.register||u.registr===f.register)&&
    (!f.tier||u.tier===Number(f.tier))&&(!f.stage||(get(u).stage||0)===Number(f.stage))&&
    (!f.chapter||(Number(f.chapter)<=paragraphCap&&u.locations.some(([n,p])=>n===Number(f.chapter)&&observed(n,p))))&&
    (!f.difficulty||(f.difficulty==='hard'?(get(u).errors||0)>0:!(get(u).errors||0)))&&
    (!f.frequency||(f.frequency==='documented'?u.rank:f.frequency==='high'?u.rank&&u.rank<=500:!u.rank))
  );
}
function libraryRows(){
  const results=selectedUnits(), page=filters.page, pageSize=28;
  const rows=results.slice(page*pageSize,(page+1)*pageSize);
  return `<div class="library-status"><p class="fine" role="status">${a.number(results.length)} résultat${results.length===1?'':'s'}</p><div class="actions">${a.button('Précédent','fiction-page','data-turn="-1" '+(!page?'disabled':''),'button secondary')}${a.button('Suivant','fiction-page','data-turn="1" '+((page+1)*pageSize>=results.length?'disabled':''),'button secondary')}</div></div>
  <div class="library-rows">${rows.map(u=>unitButton('<span lang="en">'+a.html(u.form)+'</span><span>'+a.html(u.fr)+'</span><small>'+a.html(u.label)+' · '+a.html(u.level)+'</small><small>'+a.html(states[record(u.id).stage||0])+'</small>','fiction-unit',u.id,'library-row')).join('')||'<p class="muted">Aucune unité ne correspond aux filtres.</p>'}</div>`;
}
export function library(){
  const categories=[['W','Mots'],['P','Phrasal verbs'],['E','Expressions'],['C','Collocations'],['G','Constructions'],['I','Idiomes']];
  const fields=select('category','Catégorie',categories,'Toutes')+select('level','Niveau',pairs(['A1','A2','B1','B2','C1']),'Tous')+
    select('register','Registre',pairs([...new Set(units.map(u=>u.registr))].sort()),'Tous')+
    select('tier','Priorité',tiers.map((x,i)=>[i+1,x]),'Toutes')+
    select('frequency','Fréquence',[['high','Rang de 1 à 500'],['documented','Rang documenté'],['unknown','Rang indisponible']],'Toutes')+
    select('stage','Maîtrise',states.map((x,i)=>[i,x]),'Tous les états')+
    select('chapter','Chapitre lu',a.letters.filter((_,i)=>availableChapter(i+1)&&observed(i+1,0)).map((l)=>[l.roman,'Chapitre '+l.roman]),'Tous')+
    select('difficulty','Difficulté',[['hard','Déjà manquée'],['easy','Sans erreur enregistrée']],'Toutes');
  return '<section class="section-page fiction-library">'+a.title('The Essential 1000','Bibliothèque','Retrouvez les unités et leurs occurrences dans les passages déjà lus.')+
    '<form id="library-filters" class="paper-card stack"><label class="field">Rechercher<input name="query" value="'+a.html(filters.query)+'" placeholder="Ex. figure out" autocomplete="off"></label><div class="library-filters">'+fields+'</div></form>'+
    '<div id="library-results">'+libraryRows()+'</div></section>';
}
function updateFilters(event){
  const f=event.target.closest('#library-filters');
  Object.assign(filters,Object.fromEntries(new FormData(f)),{page:0});
  a.main.querySelector('#library-results').innerHTML=libraryRows();
}
export function restoreFilters(){
  const f=a.main.querySelector('#library-filters');
  if(!f)return;
  for(const el of f.elements)if(el.name&&el.name in filters)el.value=filters[el.name];
}
export function input(event){if(event.target.name==='query'&&event.target.closest('#library-filters'))updateFilters(event);}

function review(u=dueUnits()[0], scene=false){
  if(!u){a.dialogOpen('Révisions','<p>Aucune unité arrivée à échéance. Les fiches comprises ou ajoutées à la file reviennent au prochain intervalle.</p>');return;}
  const generic=u.category==='G';
  const example=u.exampleType==='Original'?u.example:null;
  const form=normalize(u.form);
  const known=[form,...u.variants.map(normalize)];
  const candidate=example&&known.find(v=>v&&normalize(example).includes(v));
  a.dialogOpen(scene?'Rappel contextuel':'Révision espacée',`<form class="stack" id="fiction-review" data-unit="${u.id}" data-scene="${scene?'yes':'no'}">
    <p class="eyebrow">${a.html(u.label)} · Réponse en anglais</p><h3>${a.html(u.fr)}</h3>
    ${u.definition?'<p class="fine" lang="en">'+a.html(u.definition)+'</p>':''}
    ${candidate?'<p lang="en">'+a.html(example.replace(new RegExp(candidate.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i'),'[…]'))+'</p>':''}
    <label class="field">${generic?'Une forme qui correspond à la construction':'Mot ou expression'}<input name="answer" required autocomplete="off" lang="en"></label>
    <button class="button" type="submit">Vérifier</button></form>`);
}
function recognize(u){
  const alternatives=units.filter(other=>other.id!==u.id&&other.category===u.category&&other.fr!==u.fr);
  const start=Number(u.id.slice(1))%alternatives.length;
  const options=[u,alternatives[start],alternatives[(start+7)%alternatives.length]].sort((x,y)=>x.fr.localeCompare(y.fr,'fr'));
  a.dialogOpen('Reconnaître le sens','<div class="stack"><h3 lang="en">'+a.html(u.form)+'</h3><p>Choisissez le sens travaillé dans le chapitre.</p><div class="menu-list">'+options.map(o=>unitButton(a.html(o.fr),'fiction-recognition-answer',u.id,'','data-choice="'+o.id+'"')).join('')+'</div></div>');
}
function storeReview(id,correct,scene){
  const u=byId.get(id);
  const before=record(id), delayed=before.lastCorrect&&a.day()>=a.addDays(before.lastCorrect,7);
  const mature=before.firstCorrect&&a.day()>=a.addDays(before.firstCorrect,14);
  const r=promote(id,correct?4:1);
  if(correct){
    r.successDays=[...new Set([...(r.successDays||[]),a.day()])];r.understood=true;r.recalled=true;
    r.firstCorrect||=a.day();r.lastCorrect=a.day();
    if(delayed){r.stage=Math.max(r.stage,6);r.retained=true;}
    if(delayed&&mature&&r.successDays.length>=3&&r.applied)r.stage=7;
    r.step=Math.min(intervals.length, (r.step||0)+1);
    r.due=a.addDays(a.day(),intervals[r.step-1]);
  }else{
    r.errors=(r.errors||0)+1;
    r.step=0;r.due=a.addDays(a.day(),1);
  }
  a.save();
  a.dialogOpen(correct?'Réponse reconnue':'À revoir','<div class="stack"><p><strong lang="en">'+a.html(u.form)+'</strong> · '+a.html(u.fr)+'</p>'+(u.example?'<p lang="en">'+a.html(u.example)+'</p>':'')+'<p class="fine">Prochaine révision le '+a.briefDate(r.due)+'.</p><div class="actions">'+(scene?'':a.button('Unité suivante','fiction-review-next'))+a.button('Fermer','close','','button secondary')+'</div></div>');
}
export function ritual(){
  const s=a.study[a.current().id], id=a.current().id;
  const answers=a.state.answers[id]||{};
  const prompt=(name,text,value)=>'<label class="field" lang="en">'+a.html(text)+'<textarea name="'+name+'" rows="2" lang="en">'+a.html(value||'')+'</textarea></label>';
  const done=a.state.complete[a.state.current];
  return '<section class="section-page">'+a.title('Chapitre '+chapterNumber(),'Chapter Learning Ritual',a.html(chapterName()))+
    '<div class="ritual-grid"><div class="paper-card stack"><p class="eyebrow">Copie</p><h3>'+(done?'Extrait validé':'Recopier l’extrait')+'</h3><p class="muted">La copie ouvre le chapitre suivant. Vous pouvez faire les activités ci-dessous quand vous le souhaitez.</p><div class="actions">'+a.button(done?'Revoir la copie':'Commencer la copie','practice')+(done&&chapterNumber()<a.letters.length?a.button('Chapitre suivant','letter','data-index="'+chapterNumber()+'"','button secondary'):'')+'</div></div>'+
    '<form class="paper-card stack" id="fiction-reflect"><p class="eyebrow">Emotional Recall</p><h3>Comprendre et ressentir</h3>'+prompt('reading',s.question,answers.reading)+prompt('emotion',s.emotion,answers.emotion)+'<button class="button" type="submit">Enregistrer mes réponses</button>'+(answers.reading?'<div class="dialog-note"><p>Exemple</p><p lang="en">'+a.html(s.model)+'</p></div>':'')+'</form>'+
    '<div class="paper-card stack"><p class="eyebrow">Contextual Recall</p><h3>Retrouver les expressions</h3><div class="actions">'+s.terms.map(id=>'<div class="stack"><span lang="en">'+a.html(byId.get(id).form)+'</span><div class="actions">'+unitButton('Reconnaître le sens','fiction-recognize',id)+unitButton('Rappel écrit','fiction-review-scene',id)+'</div></div>').join('')+'</div></div>'+
    '<form class="paper-card stack" id="fiction-transfer"><p class="eyebrow">Transfer Challenge</p><h3>Employer l’anglais ailleurs</h3><p lang="en">'+a.html(s.transfer)+'</p><div class="segments">'+s.terms.map(id=>unitButton(a.html(byId.get(id).form),'fiction-unit',id,'')).join('')+'</div>'+prompt('transfer','Write your response in English.',answers.transfer)+'<button class="button" type="submit">Vérifier le réemploi</button>'+(answers.transfer?'<p class="fine">'+a.html(a.writingFeedback(answers.transfer))+'</p>':'')+'</form>'+
    '<form class="paper-card stack" id="fiction-write"><p class="eyebrow">Free Writing · Facultatif</p><h3>Écrire à votre façon</h3>'+prompt('free','Write a line you would send to one of the characters after this chapter.',answers.free)+'<button class="button" type="submit">Enregistrer</button></form></div></section>';
}
export function dashboard(){
  const {state,completed,planDetails,stats,duration,briefDate,activityDays}=a;
  const seen=units.filter(introduced).length, p=planDetails(), dates=Object.values(activityDays());
  const spent=(kind)=>dates.reduce((n,d)=>n+(d[kind]||0),0)/60;
  const progressBy=(prop,values)=>values.map(([key,label])=>{
    const group=units.filter(u=>u[prop]===key);
    const met=group.filter(introduced).length;
    return '<div class="fiction-metric"><div><strong>'+a.html(label)+'</strong><span>'+met+' / '+group.length+'</span></div>'+a.progress(met*100/Math.max(1,group.length))+'</div>';
  }).join('');
  const metrics=[['Référentiel','1 000'],['Rencontrées',seen],['Reconnues',units.filter(u=>record(u.id).recognized).length],['Comprises',units.filter(u=>record(u.id).understood).length],['Restituées',units.filter(u=>record(u.id).recalled).length],['Réutilisées',units.filter(u=>record(u.id).applied).length],['Retenues',units.filter(u=>record(u.id).retained).length],['Maîtrisées',units.filter(u=>atLeast(u.id,7)).length],['À réviser',dueUnits().length],['Chapitres terminés',completed()+' / '+a.letters.length],['Lecture chronométrée',duration(spent('read'))],['Temps de copie',duration(spent('type'))],['Apprentissage chronométré',duration(spent('total'))],['Traductions ouvertes',state.translationReveals],['Textes inédits réussis sans aide',state.supportChecks.english],['Fin du roman',state.plan?briefDate(state.plan.deadline):'À définir'],['Consolidation estimée',state.plan?briefDate(a.addDays(state.plan.deadline,30)):'À définir'],['Objectif du jour',state.plan?duration(p.daily):'À définir']];
  return '<section class="section-page">'+a.title('The Essential 1000','Progression','Les rencontres sont comptées pendant la lecture. La maîtrise se démontre lors des révisions et du réemploi.')+
    '<div class="paper-card stack"><div class="metric-grid">'+stats(metrics)+'</div><div class="actions">'+a.button('Réviser maintenant','fiction-review-next')+a.button('Modifier le programme','plan','','button secondary')+'<a class="button secondary" href="#assessment">Évaluations</a></div></div>'+
    '<div class="member-grid fiction-breakdown"><div class="paper-card stack"><h3>Couverture par catégorie</h3>'+progressBy('category',[['W','Mots'],['P','Phrasal verbs'],['E','Expressions'],['C','Collocations'],['G','Constructions'],['I','Idiomes']])+'</div><div class="paper-card stack"><h3>Couverture par priorité</h3>'+progressBy('tier',tiers.map((x,i)=>[i+1,x]))+'</div></div></section>';
}

function assessmentSlots(){
  const start=a.state.plan?.start||a.state.tests.before?.day;
  const last=a.state.complete[a.letters.length-1]?.date;
  const slots=[['before','Avant le roman',0]];
  if(start)for(let week=1;week<=8;week++){const due=a.addDays(start,week*7);if(!last||due<=last)slots.push(['week'+week,'Semaine '+week,4+(week-1)%6,due]);}
  slots.push(['after','Après le roman',1,last],['later7','Rétention à 7 jours',2,last&&a.addDays(last,7)],['later30','Rétention à 30 jours',3,last&&a.addDays(last,30)]);
  return slots;
}
export function assessment(){
  const cards=assessmentSlots().map(([id,label,,due])=>{
    const result=a.state.tests[id], ready=id==='before'||(due&&due<=a.day());
    return '<article class="entry"><h3>'+label+'</h3><p class="fine">'+(result?('Résultat '+result.score+' / 5 · '+a.briefDate(result.day)):due?('Disponible le '+a.briefDate(due)):'Après la dernière copie validée')+'</p><div class="actions">'+a.button(result?'Consulter':ready?'Commencer':'À venir','fiction-assess','data-slot="'+id+'" '+(!result&&!ready?'disabled':''),'button secondary')+'</div></article>';
  });
  return '<section class="section-page">'+a.title('Compréhension et transfert','Évaluations','Des textes inédits et des réponses nouvelles pour suivre les progrès. La production libre reste à relire avec les exemples.')+'<div class="member-grid">'+cards.join('')+'</div></section>';
}
function assessmentDialog(id){
  const slot=assessmentSlots().find(x=>x[0]===id);if(!slot)return;
  const [,label,set]=slot, f=forms[set], prior=a.state.tests[id];
  if(prior){
    a.dialogOpen(label,'<div class="stack"><p><strong>'+prior.score+' / 5</strong> · '+(prior.assisted?'Avec traduction consultée':'Anglais seul')+'</p>'+f.questions.map((q,i)=>'<div><p lang="en">'+a.html(q[0])+'</p><p class="fine">'+(prior.correct[i]?'Juste · ':'Réponse attendue · ')+a.html(q[1][0])+'</p></div>').join('')+'<div class="dialog-note"><strong>Production · comparaison</strong><p lang="en">'+a.html(prior.writing||'Aucune réponse saisie')+'</p><p lang="en">'+a.html(f.model)+'</p><p class="fine">'+a.html(a.writingFeedback(prior.writing||''))+'</p></div></div>');
    return;
  }
  a.dialogOpen(label,`<form class="stack" id="fiction-assess" data-slot="${id}"><div class="quote-panel"><blockquote lang="en">${a.html(f.en)}</blockquote><details id="assess-translation"><summary>Traduction si nécessaire</summary><p>${a.html(f.fr)}</p></details></div>
  ${f.questions.map((q,i)=>'<label class="field" lang="en">'+a.html(q[0])+'<input name="q'+i+'" required autocomplete="off"></label>').join('')}
  <label class="field" lang="en">${a.html(f.writing)}<textarea name="writing" required></textarea></label><button class="button" type="submit">Évaluer mes réponses</button></form>`);
}
export function action(b){
  const {act,unit,row,guidance:mode,support,turn,slot}=b.dataset;
  if(!act.startsWith('fiction-'))return false;
  const u=byId.get(unit);
  switch(act){
    case 'fiction-option':{
      if(mode)a.state.guidance=mode;
      if(support){a.state.translationSupport=support;a.state.prefs.mode=support==='full'?'interlinear':'immersive';}
      const anchor=a.readerAnchor();a.save();a.dialog.close();a.render(false);
      if(anchor)a.scrollToRow(anchor.row,anchor.offset);
      break;
    }
    case 'fiction-unit':if(u)unitDialog(u,row===undefined?undefined:Number(row));break;
    case 'fiction-say':if(u)a.speak(u.form);break;
    case 'fiction-understood':
      if(u){promote(unit,3).understood=true;a.save();a.notify('Unité comprise · révision prévue demain.');a.dialog.close();a.render(false);}
      break;
    case 'fiction-queue':
      if(u){const r=promote(unit,1);r.due=a.day();a.save();a.notify('Unité ajoutée aux révisions.');a.dialog.close();}
      break;
    case 'fiction-review-next':review();break;
    case 'fiction-recognize':if(u)recognize(u);break;
    case 'fiction-recognition-answer':
      if(u){
        const right=b.dataset.choice===u.id;
        if(right){promote(unit,2).recognized=true;a.save();}
        a.dialogOpen(right?'Sens reconnu':'Sens à revoir','<div class="stack"><p>'+a.html(u.form)+' · '+a.html(u.fr)+'</p>'+unitButton('Essayer le rappel écrit','fiction-review-scene',u.id)+'</div>');
      }
      break;
    case 'fiction-review-scene':if(u)review(u,true);break;
    case 'fiction-page':
      filters.page+=Number(turn);
      a.main.querySelector('#library-results').innerHTML=libraryRows();
      break;
    case 'fiction-assess':assessmentDialog(slot);break;
  }
  return true;
}
export function submit(e){
  const form=e.target;
  if(form.id==='library-filters'){e.preventDefault();return true;}
  if(!form.id.startsWith('fiction-'))return false;
  e.preventDefault();
  const data=Object.fromEntries(new FormData(form));
  if(form.id==='fiction-assess'){
    const id=form.dataset.slot, slot=assessmentSlots().find(x=>x[0]===id);
    const f=forms[slot[2]];
    const correct=f.questions.map((q,i)=>q[1].some(expected=>normalize(data['q'+i])===normalize(expected)));
    const assisted=form.dataset.assisted==='yes'||form.querySelector('details').open;
    const score=correct.filter(Boolean).length;
    a.state.tests[id]={score,correct,assisted,writing:data.writing,day:a.day()};
    if(correct[0])a.state.supportChecks[assisted?'assisted':'english']++;
    a.save();assessmentDialog(id);return true;
  }
  if(form.id==='fiction-review'){
    const u=byId.get(form.dataset.unit);
    const accepted=[u.form,...u.variants].map(normalize);
    const scene=form.dataset.scene==='yes';
    storeReview(u.id,accepted.includes(normalize(data.answer)),scene);
    return true;
  }
  const chapter=a.current().id;
  const contact=a.state.answers[chapter]||{};
  a.state.answers[chapter]={...contact,...data};
  if(data.transfer&&a.count(data.transfer)>=6){
    const answer=' '+normalize(data.transfer)+' ';
    const s=a.study[chapter];
    const applied=s.terms.filter(id=>{
      const u=byId.get(id), candidates=[u.form,...u.variants].map(normalize);
      return normalize(u.example)!==normalize(data.transfer)&&candidates.some(text=>text&&answer.includes(' '+text+' '));
    });
    for(const id of applied){const r=promote(id,5);r.applied=true;}
    a.notify(applied.length?'Réemploi repéré dans votre réponse. Relisez le sens et la syntaxe.':'Réponse enregistrée. Aucune forme cible reconnue.');
  }else a.notify('Réponse enregistrée.');
  a.save();a.render(false);return true;
}
document.addEventListener('toggle',e=>{
  if(e.target.id==='assess-translation'&&e.target.open)e.target.closest('form').dataset.assisted='yes';
},true);
