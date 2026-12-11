/* eslint @typescript-eslint/ban-ts-comment: off -- tracked legacy migration boundary */
// @ts-nocheck -- Legacy DOM templates need their React conversion before strict typing.
import {safeStorage} from './storage';

export async function initialize(area: 'keats' | 'fiction', main: HTMLElement, dialog: HTMLDialogElement, lookup: HTMLElement) {
const fictionMode=area==='fiction';
let letters, glossary, study;
if(fictionMode) ({letters, glossary, study}=await import('./fiction-data'));
else ({letters, glossary, study}=await import('./content'));
const fiction=fictionMode?(await import('./fiction')):null;
const correspondence=fictionMode?(await import('./fiction-correspondence')).correspondence:null;

const icons = {
  book:'book-open', clock:'clock', sliders:'setting-2', menu:'menu', list:'task-square',
  audio:'headphone', bookmark:'bookmark', quill:'edit-2', languages:'translate',
  info:'info-circle', x:'close-circle', check:'tick-circle', lock:'lock', keyboard:'keyboard',
  fullscreen:'maximize'
};
const icon = n => '<iconsax-icon name="'+(icons[n] || 'info-circle')+'" type="linear" size="20" aria-hidden="true"></iconsax-icon>';
const html = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const formatter = new Intl.NumberFormat('fr-FR');
const dateFormat = new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',year:'numeric'});
const wordList = s => String(s).match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) || [];
const count = s => wordList(s).length;
const normalize = s => s.normalize('NFKC').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').trim();
const wordKey = s => normalize(s).toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu,'');
const briefDate = s => s ? dateFormat.format(new Date(s+'T12:00:00')) : 'À définir';
const day = (d = new Date()) => new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const addDays = (s,n) => {const d=new Date(s+'T12:00:00'); d.setDate(d.getDate()+n); return day(d);};
const number = n => formatter.format(Math.round(n));
const duration = n => {const m=Math.round(n);return m<60?number(m)+' min':Math.floor(m/60)+' h'+(m%60?' '+number(m%60)+' min':'');};
const seconds = n => String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const uid = () => globalThis.crypto?.randomUUID?.() || String(Date.now())+Math.random();
const classicKey='dli-keats-letters-v1';
const key=fictionMode?'dli-essential-fiction-v1':classicKey;
const unitLabel=fictionMode?'Chapitre':'Lettre';
const defaults = {
  started:false, current:0, complete:{}, positions:{}, seen:{}, drafts:{}, activities:[], vocab:[], entries:[], answers:{},
  plan:null, units:{}, tests:{}, guidance:'guided', translationSupport:'full', supportChecks:{english:0,assisted:0}, translationReveals:0, prefs:{mode:'interlinear',translationStyle:'standard',correspondence:true,font:'literary',size:31,line:1.33,width:790,inactive:0,voice:.9},
  session:{target:25,elapsed:0,active:false,reading:0,typing:0,other:0,passages:0,words:0}
};
let storageFailure=false;
function load() {
  try {
    const source=JSON.parse(safeStorage.getItem(key) || '{}');
    const inherited=fictionMode?JSON.parse(safeStorage.getItem(classicKey)||'{}').prefs:null;
    const shared=JSON.parse(safeStorage.getItem('dli-reading-preferences')||'{}');
    return {...structuredClone(defaults),...source,prefs:{...defaults.prefs,...inherited,...source.prefs,...shared},session:{...defaults.session,...source.session,active:false}};
  } catch {storageFailure=true;return structuredClone(defaults);}
}
const state=load();
let toastTimeout, exercise=null, activeLook=null, observation=null, positionTimer, sessionTick=0, lastInput=Date.now(), cachedDictionary;
let tab='book', reveal=new Set(), practiceConfig={mode:'copy',scope:'excerpt'};
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const touchInput=matchMedia('(pointer: coarse)');
let copyAdvanceTimer;
const months = {I:'3 juillet 1819 · cachet postal',II:'8 juillet 1819','II-bis':'15 juillet 1819 ? · date proposée',III:'27 juillet 1819 · cachet postal',IV:'9 août 1819 · cachet postal',V:'Août 1819 · dates discordantes dans l’édition',VI:'14 septembre 1819 · cachet postal',VII:'11 octobre 1819 · cachet postal',VIII:'13 octobre 1819 · cachet postal',IX:'19 octobre 1819 · cachet postal',XXXIII:'1820 · date incertaine',XXXIV:'1820 · mardi après-midi','XXXIV-bis':'1820 · mardi matin, position approximative',XXXV:'1820 · mercredi matin'};
const titleFor = l => fictionMode?l.frTitle:months[l.id] || '1820 · date précise incertaine';
const current = () => letters[state.current] || letters[0];
const totalWords = letters.reduce((sum,l)=>sum+l.blocks.reduce((n,b)=>n+count(b.en),0),0);
const completed = () => Object.keys(state.complete).length;
const limit = () => letters.findIndex((_,i)=>!state.complete[i]) < 0 ? letters.length-1 : letters.findIndex((_,i)=>!state.complete[i]);
const pageUrl = l => 'assets/edition-forman.pdf#page='+l.scan;
const firstSentence = letters[0].blocks.find(b=>b.kind==='body').sentences[0];
const highlight = !fictionMode&&letters[0].blocks.flatMap(b=>b.sentences || []).find(p=>p[0].includes('butterflies')) || firstSentence;

function save() {
  try {
    if(!safeStorage.setItem(key,JSON.stringify(state))&&!storageFailure) {
      notify('Le stockage local est indisponible. Votre progression ne sera pas conservée après fermeture.');
      storageFailure=true;
    }
  }
  catch {if(!storageFailure) notify('Le stockage du navigateur est indisponible.'); storageFailure=true;}
}
function notify(message) {
  document.querySelector('#toast').textContent=message;
  clearTimeout(toastTimeout);
  toastTimeout=setTimeout(()=>{document.querySelector('#toast').textContent='';},2800);
}
function dialogOpen(title,content,label) {
  lookup.hidden=true;
  dialog.innerHTML='<div class="dialog-head"><div>'+(label?'<p class="eyebrow">'+html(label)+'</p>':'')+'<h2 id="dialog-title">'+html(title)+'</h2></div><button class="icon-button" data-act="close" aria-label="Fermer">'+icon('x')+'</button></div>'+content;
  if(!dialog.open) dialog.showModal();
}
function openTab(name) {
  if(location.hash==='#'+name) route();
  else location.hash=name;
}
function button(label,action,extra='',className='button') {
  return '<button type="button" class="'+className+'" data-act="'+action+'" '+extra+'>'+label+'</button>';
}
function stats(data) {
  return data.map(([label,value])=>'<div class="metric"><span>'+html(label)+'</span><strong>'+html(value)+'</strong></div>').join('');
}
function title(kicker,heading,sub='') {
  return '<header class="page-head"><p class="eyebrow rule">'+kicker+'</p><h1>'+heading+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</header>';
}
function progress(p) {
  return '<div class="progress-line" role="progressbar" aria-label="Progression" aria-valuenow="'+Math.round(p)+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+Math.round(p)+'%"></span></div>';
}
function activityDays() {
  const map={};
  for(const a of state.activities) {
    const d=map[a.date] ||= {read:0,type:0,other:0,total:0};
    d[a.kind]+=a.seconds;
    d.total+=a.seconds;
  }
  return map;
}
function addActivity(kind,n,date=day()) {
  if(n<=0) return;
  let entry=state.activities.find(a=>a.date===date && a.kind===kind);
  if(!entry){entry={date,kind,seconds:0};state.activities.push(entry);}
  entry.seconds+=n;
}
function planDetails(deadline=state.plan?.deadline,slot=state.plan?.slot || 25) {
  const pending=letters.filter((_,i)=>!state.complete[i]);
  const blocks=pending.flatMap(l=>l.blocks);
  const remainingWords=blocks.reduce((n,b)=>n+count(b.en),0);
  const activity=activityDays();
  const used=Object.values(activity).reduce((n,a)=>n+a.read,0);
  const seen=Object.values(state.seen).reduce((n,c)=>n+c.words,0);
  const rate=used>=480 && seen>=450 ? Math.max(30,Math.min(145,seen/(used/60))) : 70;
  const typed=Object.values(state.complete).reduce((n,c)=>n+c.words,0);
  const typedTime=Object.values(state.complete).reduce((n,c)=>n+c.seconds,0);
  const pace=typed>=150 && typedTime>0 ? Math.max(8,Math.min(70,typed/(typedTime/60))) : 22;
  const typeWords=pending.reduce((n,l)=>n+l.practice.reduce((sum,p)=>sum+count(p[0]),0),0);
  const read=remainingWords/rate, type=typeWords/pace, recall=pending.length*3, review=pending.length*2;
  const total=read+type+recall+review;
  const days=deadline ? Math.max(1,Math.round((new Date(deadline+'T12:00:00')-new Date(day()+'T12:00:00'))/86400000)+1) : 1;
  const today=Math.round((activity[day()]?.total || 0)/60);
  const daily=Math.max(0,Math.ceil((total+today)/days));
  return {read,type,recall,review,total,days,daily,today,left:Math.max(0,daily-today),sessions:Math.ceil(daily/slot),quota:pending.length/days,pending:pending.length,rate,adapted:used>=480 && seen>=450};
}
function revealWords(text, start=0) {
  let index=start;
  return text.split(/(\s+)/).map(part=>!part||/^\s+$/.test(part)?html(part):'<span class="ink-word" style="--word:'+index+++'">'+html(part)+'</span>').join('');
}
function home() {
  if(fiction)return fiction.home();
  const p=planDetails();
  const stat=(name,value,unit='')=>'<div class="book-stat"><span>'+name+'</span><strong>'+value+'</strong>'+(unit?'<small>'+unit+'</small>':'')+'</div>';
  return '<div class="section-width home"><section class="hero"><div><p class="eyebrow rule">La correspondance · 1819–1820</p><h1 lang="en">'+revealWords('Letters to')+'<em>'+revealWords('Fanny Brawne',2)+'</em></h1><p class="byline">John Keats</p><p class="intro">Dans ses lettres à Fanny Brawne, le poète anglais laisse entrevoir ce que la distance fait à l’amour. Lisez ses mots en anglais et en français, écoutez-les, puis exercez-vous à écrire les vôtres.</p><div class="actions">'+button(icon('book')+(state.started?'Continue Reading':'Begin the Journey'),'begin','lang="en"','button hero-cta')+button('Voir l’édition','source','','edition-link')+'</div></div><figure class="art" aria-label="Couverture de lecture avec la silhouette de Fanny Brawne"><img class="paper-sheet" src="assets/first-letter.webp" alt=""><div class="cover-art" aria-hidden="true"><div class="cover-inner"><span class="cover-author">JOHN KEATS</span><span class="cover-title">Letters to<br>Fanny Brawne</span><div class="cover-oval"><img src="assets/fanny-silhouette.webp" alt=""></div><span class="cover-date">1819 &nbsp;·&nbsp; 1820</span></div></div><figcaption>Silhouette de Fanny Brawne par Édouart · édition numérisée</figcaption></figure></section><section class="book-stats" aria-label="À propos du livre">'+stat('Correspondance',letters.length,'lettres')+stat('Texte original',number(totalWords),'mots')+stat('Anglais littéraire','C1–C2','estimé')+stat('Lecture bilingue',duration(p.read || totalWords/70))+stat('Votre progression',Math.round(completed()*100/letters.length)+' %',state.plan?'':'achevé')+'</section><section class="home-excerpt"><div><p class="eyebrow">Shanklin · 1819</p><h2>La première lettre</h2><p class="muted">À l’été 1819, Keats écrit depuis l’île de Wight. Harry Buxton Forman a publié cette correspondance d’après les manuscrits. L’édition numérisée contient 37 lettres numérotées et deux lettres supplémentaires.</p>'+(state.plan?'<p class="fine" style="margin-top:10px">Fin prévue le '+briefDate(state.plan.deadline)+' · <button class="text-button" data-act="plan">Modifier le programme</button></p>':'')+'</div><div class="quote-panel"><blockquote lang="en">'+html(highlight[0])+'</blockquote><p>'+html(highlight[1])+'</p></div></section></div>';
}
function markText(s) {
  const hits=state.entries.filter(e=>e.kind==='highlight'&&e.letter===current().id);
  if(!hits.length) return html(s);
  const escaped=hits.map(e=>e.quote).filter(q=>q&&s.includes(q)).sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&'));
  if(!escaped.length) return html(s);
  return s.split(new RegExp('('+escaped.join('|')+')','g')).map((part,i)=>i%2?'<mark>'+html(part)+'</mark>':html(part)).join('');
}
function readerBlocks(letter) {
  const salutation=letter.blocks.find(b=>b.kind==='greeting');
  const rows=[];
  for(const [original,block] of letter.blocks.entries()){
    if(block===salutation) continue;
    const groups=block.groups || [block.sentences || [[block.en,block.fr]]];
    for(const [part,group] of groups.entries()){
      const separator=block.kind==='verse'?'\n':' ';
      rows.push({original,group,part,kind:block.kind,message:block.message,terms:block.terms,en:block.groupTexts?.[part]||block.en,fr:group.map(x=>x[1]).join(separator)});
    }
  }
  return rows;
}
function splitSentences(text,lang) {
  if(!globalThis.Intl?.Segmenter)return [text];
  return Array.from(new Intl.Segmenter(lang,{granularity:'sentence'}).segment(text),part=>part.segment).filter(s=>s.trim());
}
function reading() {
  const letter=current();
  const mode=state.prefs.mode;
  const salutation=letter.blocks.find(b=>b.kind==='greeting');
  const p=planDetails();
  const rows=readerBlocks(letter);
  const firstBody=rows.findIndex(b=>b.kind==='body');
  const percent=completed()*100/letters.length;
  const rowHtml=rows.map((b,i)=>{
    const shown=mode!=='immersive'||reveal.has(i);
    const tools=(b.kind==='body'||b.kind==='verse')?'<div class="line-tools">'+(mode==='immersive'&&(!fictionMode||state.translationSupport!=='independent')?button(shown?'Masquer la traduction':'Traduire ce passage','reveal','data-row="'+i+'" aria-expanded="'+shown+'"',''):'')+(!fictionMode||state.guidance==='deep'?button('Comprendre le passage','passage','data-row="'+i+'"',''):'')+'</div>':'';
    let passage;
    if(fictionMode&&state.prefs.translationStyle==='handwritten'&&shown&&b.kind==='body'){
      const enParts=splitSentences(b.en,'en'),frParts=splitSentences(b.fr,'fr');
      if(enParts.length===frParts.length){
        let offset=0;
        passage='<div class="handwritten-pairs">'+enParts.map((sentence,j)=>{
          const start=b.en.indexOf(sentence,offset);offset=Math.max(offset,start)+sentence.length;
          const terms=(b.terms||[]).filter(([a,z])=>a>=start&&z<=start+sentence.length).map(([a,z,id])=>[a-start,z-start,id]);
          return '<div class="sentence-pair"><p class="en" lang="en">'+(fiction?fiction.annotate(sentence,terms,i):markText(sentence))+'</p><p class="fr handwritten" lang="fr">'+html(frParts[j])+'</p></div>';
        }).join('')+'</div>';
      }
    }
    if(!passage)passage='<p class="en" lang="en">'+(fiction?fiction.annotate(b.en,b.terms||[],i):markText(b.en))+'</p>'+(shown?'<p class="fr'+(fictionMode&&state.prefs.translationStyle==='handwritten'?' handwritten':'')+'" lang="fr">'+html(b.fr)+'</p>':'');
    return '<section id="para-'+i+'" class="paragraph '+b.kind+(b.message?' fiction-message':'')+(i===firstBody?' drop':'')+(mode==='parallel'?' parallel-block':'')+'" data-para="'+i+'" data-words="'+(b.kind==='body'||b.kind==='verse'?count(b.en):0)+'">'+passage+tools+'</section>';
  }).join('');
  const props='--reading-size:'+state.prefs.size+'px;--reading-line:'+state.prefs.line+';--reading-width:'+state.prefs.width+'px;--reading-font:'+(state.prefs.font==='hand'?'var(--hand)':state.prefs.font==='classic'?'Georgia,serif':'var(--serif)');
  const controls=(i,label,act,extra='')=>button(icon(i)+'<span>'+label+'</span>',act,'title="'+label+'" aria-label="'+label+'" '+extra,'tag-button'+(act==='fullscreen'?' fullscreen-toggle':''));
  const next=state.complete[state.current]&&state.current<letters.length-1 ? button(unitLabel+' suivant'+(fictionMode?'':'e'),'letter','data-index="'+(state.current+1)+'"') : '';
  const fictionFrame=fictionMode&&state.current===0?'<aside class="fiction-prologue"><p class="eyebrow">A letter from the end</p><p lang="en">The last letter Eli wrote for Nora was the one she read to another man at the altar.</p><span>La dernière lettre qu’Eli écrivit pour Nora fut celle qu’elle lut à l’autel, devant un autre homme.</span><small>Three years earlier · Trois ans plus tôt</small></aside>':'';
  const fictionCoda=fictionMode&&state.current===letters.length-1?'<aside class="fiction-coda"><p class="eyebrow">Three years later · Trois ans plus tard</p><p>Un mois après leur dernier message, Eli lui écrivit une seule lettre. Il ne lui demandait pas de revenir. Il lui disait que l’avoir aimée ne lui donnait aucun droit sur son avenir.</p><div class="letter-slip"><p lang="en">My dearest Nora,<br>I was wrong when I thought loving you gave me a claim on you. I hope the life you choose is kind to you, even in the rooms where I cannot follow. I won’t ask you to stay.<br><span>Love,<br>Eli</span></p><p lang="fr">Ma très chère Nora,<br>Je me trompais en croyant que mon amour me donnait des droits sur toi. J’espère que la vie que tu choisiras sera douce, même dans les pièces où je ne pourrai pas te suivre. Je ne te demanderai pas de rester.<br><span>Je t’aime,<br>Eli</span></p></div><p>Le jour de son mariage, Nora lut cette lettre à l’homme qu’elle avait choisi. Elle ne lui demanda pas d’effacer le passé. Elle lui demanda s’il pouvait aimer la femme qu’elle était devenue après avoir aimé Eli. Il écouta jusqu’au bout. Puis elle lui prit la main et lui dit oui.</p><p>Eli n’était pas là. C’était la dernière chose tendre qu’il avait faite pour elle : lui laisser un avenir où il n’avait plus besoin d’être invité.</p></aside>':'';
  const note=fictionMode&&state.prefs.correspondence!==false?correspondence?.[state.current]:null;
  const letterFrame=note?'<aside class="chapter-letter"><p class="eyebrow">Unsent letter · Lettre jamais envoyée</p><p class="letter-address" lang="en">My dearest '+html(note[1])+',</p><p class="letter-en" lang="en">'+html(note[2])+'</p><p class="letter-fr" lang="fr">'+html(note[3])+'</p><p class="letter-sign">'+html(note[0])+'</p><div class="memory-divider"><span>The memory as it happened</span><small>Le souvenir tel qu’il s’est passé</small></div></aside>':'';
  return '<div class="reader-shell"><div class="reader-toolbar"><div class="group">'+controls('list','Sommaire','index')+'<span class="minor">'+unitLabel+' '+html(letter.roman)+' · '+Math.round(percent)+' %</span></div><div class="group">'+(fictionMode?button(state.prefs.correspondence===false?'Afficher la lettre':'Masquer la lettre','correspondence','aria-pressed="'+(state.prefs.correspondence!==false)+'"','tag-button correspondence-switch')+button('Traductions : '+(state.prefs.translationStyle==='handwritten'?'manuscrites':'normales'),'translation-style','aria-pressed="'+(state.prefs.translationStyle==='handwritten')+'"','tag-button translation-switch'):'')+controls('fullscreen',document.body.classList.contains('reading-fullscreen')?'Quitter le plein écran':'Plein écran','fullscreen','aria-pressed="'+document.body.classList.contains('reading-fullscreen')+'"')+controls('audio','Écouter','audio')+controls('bookmark','Marquer la page','bookmark')+controls('languages','Modes de lecture','reading-settings')+controls('info',fictionMode?'Immersion':'Comprendre la lettre','context')+'</div>'+progress(percent)+'</div><article class="reader-content '+mode+(fictionMode?' fiction-reader':'')+'" style="'+props+'"><header class="letter-head"><p class="eyebrow">'+(fictionMode?'Chapter ':'Letter ')+html(letter.roman)+' · '+html(letter.period)+'</p><h1 lang="en">'+revealWords(letter.title||salutation?.en||'Letter '+letter.roman)+'</h1><p class="dateline">'+html(titleFor(letter))+'</p>'+(salutation && mode!=='immersive'?'<p class="fine">'+html(salutation.fr)+'</p>':'')+'<span class="fleur" aria-hidden="true">❧</span></header>'+fictionFrame+letterFrame+rowHtml+fictionCoda+'<div class="end-letter"><p class="eyebrow">Atelier d’écriture</p><h2>'+(fictionMode?'Chapter Learning Ritual':'À vous de reprendre la plume.')+'</h2><p class="muted">'+(state.complete[state.current]?'La copie a été validée.':fictionMode?'Recopiez un extrait pour ouvrir la suite.':'Recopiez un extrait pour ouvrir la lettre suivante.')+'</p><div class="actions">'+button(icon('keyboard')+' '+(state.complete[state.current]?'Revoir la copie':'Commencer la copie'),'practice')+next+(fictionMode?button('Compréhension et écriture','recall','','button secondary'):button('Contexte littéraire','context','','button secondary'))+'</div></div><div class="reader-progress"><span>Aujourd’hui<strong id="read-today">'+duration(p.today)+'</strong></span><span>Objectif<strong>'+ (state.plan?duration(p.daily):'À définir')+'</strong></span><span>Restant<strong id="read-left">'+(state.plan?duration(p.left):'—')+'</strong></span></div></article></div>';
}
function settings(readingOnly=false) {
  const p=state.prefs;
  const options=(vals,currentValue)=>vals.map(([v,label])=>'<option value="'+v+'"'+(String(v)===String(currentValue)?' selected':'')+'>'+label+'</option>').join('');
  dialogOpen(readingOnly?'Modes de lecture':'Réglages','<form id="prefs" class="stack"><div class="form-grid"><label class="field">Affichage<select name="mode">'+options([['interlinear','Interlinéaire · EN puis FR'],['parallel','Parallèle · EN et FR'],['immersive','Immersif · anglais seul']],p.mode)+'</select></label><label class="field">Police<select name="font">'+options([['literary','Cormorant Garamond'],['classic','Georgia'],['hand','Manuscrite · Caveat']],p.font)+'</select></label><label class="field">Taille du texte<select name="size">'+options([[24,'Petite'],[28,'Moyenne'],[31,'Normale'],[36,'Grande'],[42,'Très grande']],p.size)+'</select></label><label class="field">Interligne<select name="line">'+options([[1.2,'Resserré'],[1.33,'Normal'],[1.55,'Aéré']],p.line)+'</select></label><label class="field">Largeur de lecture<select name="width">'+options([[640,'Étroite'],[790,'Classique'],[930,'Large']],p.width)+'</select></label><label class="field">Vitesse de la voix<select name="voice">'+options([[.7,'Lente'],[.9,'Modérée'],[1.05,'Naturelle']],p.voice)+'</select></label><label class="field">Pause après inactivité<select name="inactive">'+options([[0,'Désactivée'],[180,'3 min'],[300,'5 min'],[600,'10 min']],p.inactive)+'</select></label></div><p class="fine">Le chronomètre se met toujours en pause quand l’onglet est masqué. Les réglages et la progression résident dans ce navigateur.</p><div class="actions"><button class="button" type="submit">Appliquer</button>'+(!readingOnly?button('Programme de lecture','plan','','button secondary'):'')+'</div></form>');
}
const planOptions=[10,15,20,25,30,45,60];
let initialPlan=false;
function planDialog(begin=false) {
  initialPlan=begin;
  const deadline=state.plan?.deadline||addDays(day(),29);
  const slot=state.plan?.slot||25;
  dialogOpen('Votre programme','<form id="plan-form" class="stack"><p class="muted">Quand souhaitez-vous terminer le livre ? Les premières estimations tiennent compte de la lecture bilingue à votre niveau A2.</p><div class="segments" aria-label="Durées proposées">'+(fictionMode?[14,21,30,45,60]:[7,14,21,30,60]).map(n=>button(n+' jours','plan-days','data-days="'+n+'" aria-pressed="'+(deadline===addDays(day(),n-1))+'"','')).join('')+'</div><div class="form-grid"><label class="field">Date de fin<input name="deadline" type="date" min="'+day()+'" value="'+(deadline<day()?day():deadline)+'" required></label><label class="field">Durée d’une session<select name="slot">'+planOptions.map(n=>'<option value="'+n+'"'+(slot===n?' selected':'')+'>'+n+' minutes</option>').join('')+'</select></label></div><div class="metric-grid" id="plan-estimates"></div><p class="fine" id="plan-note"></p><div class="actions"><button type="submit" class="button">'+(begin?(fictionMode?'Ouvrir le premier chapitre':'Ouvrir la première lettre'):'Enregistrer le programme')+'</button></div></form>','Planning');
  showEstimates();
}
function showEstimates() {
  const form=document.querySelector('#plan-form');
  if(!form) return;
  const p=planDetails(form.elements.deadline.value,Number(form.elements.slot.value));
  document.querySelector('#plan-estimates').innerHTML=stats([['Temps restant estimé',duration(p.total)],['Par jour',duration(p.daily)],[fictionMode?'Chapitres par jour':'Lettres par jour',Number(p.quota.toFixed(1)).toLocaleString('fr-FR')],['Sessions par jour',p.sessions],['Lecture',duration(p.read)],['Copie',duration(p.type)],['Compréhension',duration(p.recall)],['Révision',duration(p.review)]]);
  document.querySelector('#plan-note').textContent=(fictionMode?'Consolidation estimée vers le '+briefDate(addDays(form.elements.deadline.value||day(),30))+'. ':'')+(p.adapted?'Estimation ajustée à votre rythme observé ('+Math.round(p.rate)+' mots/min).':'Estimation initiale à 70 mots/min en lecture bilingue. L’objectif est recalculé selon les unités de lecture et les jours restants.');
}
function source() {
  if(fiction){fiction.source();return;}
  dialogOpen('Édition et sources','<div class="stack"><p>John Keats, <em lang="en">Letters of John Keats to Fanny Brawne</em>, édité par Harry Buxton Forman. L’exemplaire fourni réunit 37 lettres numérotées et deux ajouts. Le parcours place II bis après II et XXXIV bis après XXXIV, avec une datation incertaine.</p><div class="source-images"><img src="assets/cover-original.webp" alt="Couverture de reliure de l’exemplaire numérisé"><img src="assets/title-original.webp" alt="Page de titre de l’édition numérisée"></div><p class="fine">Texte anglais issu de la transcription relue du Project Gutenberg, comparée à l’exemplaire fourni. Certaines planches et pages de garde ne contiennent pas de texte exploitable par OCR. Les notes de l’éditeur sont consultables dans le PDF. Les traductions françaises sont expérimentales. Les deux premières lettres ont été révisées intégralement et plusieurs extraits ont fait l’objet d’une révision supplémentaire. Les lettres sont conservées dans leur langue et leur orthographe d’époque. <a class="text-button" href="assets/dictionary-sources/credits.txt" target="_blank" rel="noopener">Crédits des dictionnaires</a>.</p><div class="actions"><a class="button" href="assets/edition-forman.pdf" target="_blank" rel="noopener">Consulter le PDF original</a><a class="button secondary" href="https://www.gutenberg.org/ebooks/60433" target="_blank" rel="noopener">Transcription de l’édition</a></div></div>');
}
function indexDialog() {
  if(fiction){fiction.index();return;}
  dialogOpen('Sommaire','<p class="muted">Les lettres s’ouvrent dans l’ordre, après la copie de la précédente.</p><div class="index-list">'+letters.map((l,i)=>button((state.complete[i]?icon('check')+' ':'')+'Lettre '+html(l.roman)+'<small>'+(state.complete[i]?'Terminée':i<=limit()?html(titleFor(l).split(' · ')[0]):'Verrouillée')+'</small>','letter','data-index="'+i+'"'+(i>limit()?' disabled':'')+(i===state.current?' aria-current="true"':''),'index-item'+(i===state.current?' current':''))).join('')+'</div>');
}
function contextDialog() {
  if(fiction){fiction.guidance();return;}
  const l=current(), c=study[l.id];
  dialogOpen('Comprendre la lettre','<div class="stack"><div><p class="eyebrow">Faits et contexte</p><p>'+html(c?.context || l.period+' · '+titleFor(l))+'</p></div><div><p class="eyebrow">Lecture littéraire</p><p>'+html(c?.reading || '')+'</p></div><div class="quote-panel"><blockquote lang="en">'+html(l.practice[0][0])+'</blockquote><p>'+html(l.practice[0][1])+'</p></div><div class="actions"><a class="button secondary" href="'+pageUrl(l)+'" target="_blank" rel="noopener">Lire la page dans le PDF</a>'+button('Journal de lecture','journal','','button secondary')+'</div></div>','Lettre '+l.roman);
}
function typePairs(l,scope) {
  if(scope==='excerpt') return l.practice;
  return l.blocks.filter(b=>b.kind!=='heading').flatMap(b=>b.kind==='signature'?[[b.en,b.fr]]:b.sentences);
}
const typeKey=()=>[state.current,practiceConfig.mode,practiceConfig.scope].join('/');
function getExercise() {
  const id=typeKey();
  if(exercise?.id!==id){
    exercise={id,step:0,value:'',strokes:0,good:0,errors:{},seconds:0,words:0,done:false,...state.drafts[id]};
    exercise.tick=0;
  }
  return exercise;
}
function saveExercise() {
  if(!exercise) return;
  const data={...exercise};
  delete data.tick;
  state.drafts[exercise.id]=data;
  save();
}
function typeClock() {
  if(!exercise?.tick) return;
  const now=Date.now();
  const elapsed=Math.floor((now-exercise.tick)/1000);
  if(elapsed<=0) return;
  exercise.tick+=elapsed*1000;
  if(elapsed>45){exercise.tick=0;return;}
  exercise.seconds+=elapsed;
  if(!state.session.active || tab!=='practice') addActivity('type',elapsed);
}
function typeStats() {
  const e=getExercise();
  const accuracy=e.strokes?Math.round(e.good*100/e.strokes):0;
  return [['Temps de frappe',seconds(e.seconds)],['Mots recopiés',e.words],['Précision',e.strokes?accuracy+' %':'—'],['Vitesse',e.seconds?Math.round(60*e.words/e.seconds)+' mots/min':'—']];
}
function typeVisible() {
  const pairs=typePairs(current(),practiceConfig.scope);
  const e=getExercise();
  const p=pairs[e.step];
  if(!p) return '';
  if(practiceConfig.mode==='translate'&&!e.checked) return '';
  if(practiceConfig.mode==='memory'&&!e.checked&&!e.memorize) return '<p class="muted">Écrivez la phrase de mémoire.</p>';
  const expected=Array.from(p[0].replace(/\n/g,' ')), typed=Array.from(e.value);
  return expected.map((ch,i)=>{
    const stateName=i===typed.length?'current':i<typed.length?(normalizeChar(ch)===normalizeChar(typed[i])?'correct':'error'):'';
    return '<span'+(stateName?' class="'+stateName+'"':'')+'>'+html(ch)+'</span>';
  }).join('');
}
function normalizeChar(c) {return c?.normalize('NFKC').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-');}
function typeNormalize(s){return normalize(s).replace(/[–—]/g,'-');}
function copyGlyphs(p,e,fresh=-1) {
  const text=copyText(p);
  const typed=Array.from(e.value);
  const chars=Array.from(text).map((expected,i)=>{
    const status=i>=typed.length?'pending':normalizeChar(expected)===normalizeChar(typed[i])?'correct':'error';
    const glyph=status==='error'&&expected!==' '&&typed[i]!==' '?typed[i]:expected;
    return '<span class="'+status+(i===fresh?' fresh':'')+'">'+html(glyph)+'</span>';
  });
  for(const extra of typed.slice(chars.length))chars.push('<span class="error">'+html(extra)+'</span>');
  chars.push('<span class="copy-end" aria-hidden="true">&#8203;</span>');
  return chars.join('');
}
const copyText=p=>p[0].replace(/\n/g,' ');
const copyMatches=(p,value)=>normalizeChar(copyText(p))===normalizeChar(value);
function copyProgress(e,p,total) {
  const expected=copyText(p);
  let correct=0;
  while(correct<e.value.length && normalizeChar(e.value[correct])===normalizeChar(expected[correct]))correct++;
  return (e.step+correct/expected.length)*100/total;
}
function copyExercise(p,e,total) {
  const instruction=touchInput.matches?'Touchez la phrase pour commencer.':'Tapez directement sur la phrase.';
  return `<div class="practice-card copy-card">
    <div class="copy-meta"><p class="eyebrow" id="copy-step">Passage ${e.step+1} sur ${total}</p><span class="fine" id="copy-size">${count(p[0])} mots</span></div>
    ${progress(copyProgress(e,p,total))}
    <div class="copy-passage">
      <p id="copy-help" class="copy-help">${icon('keyboard')}<span>${instruction}</span></p>
      <div class="typing-surface">
        <div class="typing-window">
          <div id="type-display" class="type-display" lang="en" aria-hidden="true"><span id="copy-glyphs">${copyGlyphs(p,e)}</span><span id="copy-caret" class="copy-caret"></span></div>
        </div>
        <p class="sr-only" id="copy-prompt" lang="en">${html(copyText(p))}</p>
        <textarea id="type-input" class="inline-copy-input" cols="1" rows="1" lang="en" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" aria-label="Recopier le passage en anglais" aria-describedby="copy-help copy-prompt" data-copy="true">${html(e.value)}</textarea>
      </div>
      <p class="type-fr" id="copy-translation">${html(p[1])}</p>
      <p class="sr-only" id="type-message" role="status"></p>
    </div>
    <div class="copy-footer"><div class="type-stats" id="type-stats">${stats(typeStats())}</div>${button('Reprendre la lecture','return-reading','','text-button')}</div>
  </div>`;
}
function practice() {
  const letter=current();
  const e=getExercise(), pairs=typePairs(letter,practiceConfig.scope), p=pairs[e.step];
  let content='';
  if(e.done || !p){
    const errors=Object.entries(e.errors).sort((a,b)=>b[1]-a[1]).slice(0,12);
    const next=state.current<letters.length-1?button(unitLabel+' suivant'+(fictionMode?'':'e'),'letter','data-index="'+(state.current+1)+'"'):'<a class="button" href="#insights">Voir la progression</a>';
    const isCopy=practiceConfig.mode==='copy';
    content='<div class="paper-card stack"><p class="eyebrow">'+(isCopy?'Copie validée':'Exercice terminé')+'</p><h2>'+(isCopy?(fictionMode?'Le chapitre est terminé.':'La lettre est terminée.'):'Vous avez terminé cet exercice.')+'</h2><div class="metric-grid">'+stats(typeStats())+'</div>'+(errors.length?'<p class="muted">Mots difficiles · '+errors.map(([w,n])=>html(w)+' ('+n+')').join(', ')+'</p>':'')+'<div class="actions">'+(state.complete[state.current]?button(fictionMode?'Rituel du chapitre':'Compréhension active','recall')+next:button('Faire la copie obligatoire','type-mode','data-mode="copy"'))+button('Recommencer','type-reset','','button secondary')+'</div></div>';
  } else if(practiceConfig.mode==='copy') {
    content=copyExercise(p,e,pairs.length);
  } else {
    const modes=practiceConfig.mode;
    const memoryStart=modes==='memory' && e.memorize;
    const checked=e.checked;
    const instructions=modes==='memory'?'Mémorisez la phrase, masquez-la, puis reproduisez-la en anglais.':'Écrivez votre version en anglais. Comparez-la ensuite avec le texte de Keats.';
    content='<div class="practice-card"><div class="practice-top"><p class="eyebrow">Passage '+(e.step+1)+' sur '+pairs.length+'</p><span class="fine">'+count(p[0])+' mots</span></div>'+progress(e.step*100/pairs.length)+'<div id="type-display" class="type-display" lang="en">'+typeVisible()+'</div><p class="type-fr">'+html(p[1])+'</p><p class="fine" id="type-help">'+instructions+'</p>'+(memoryStart?'<div class="actions" style="margin-top:12px">'+button('Masquer et écrire','memory-hide')+'</div>':checked?'<div class="dialog-note"><p>Votre version</p><p lang="en">'+html(e.value)+'</p><p class="fine">La formulation de Keats apparaît au-dessus. Vérifiez le sens, les temps et l’ordre des mots.</p></div>':'<textarea id="type-input" class="type-input" lang="en" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Votre saisie en anglais" aria-describedby="type-help" placeholder="Écrivez en anglais ici…">'+html(e.value)+'</textarea>')+'<div id="type-message" class="fine" role="status"></div><div class="type-stats" id="type-stats">'+stats(typeStats())+'</div><div class="actions" style="margin-top:12px">'+(!memoryStart?button(modes==='translate'&&!checked?'Comparer avec l’original':e.step===pairs.length-1?'Terminer l’exercice':'Passage suivant','type-next'):'')+button('Reprendre la lecture','return-reading','','button secondary')+'</div></div>';
  }
  return '<section class="section-page practice-page">'+title('Atelier · '+unitLabel+' '+html(letter.roman),'À la plume')+'<div class="practice-top"><div class="segments" aria-label="Mode d’exercice">'+[['copy','Copie'],['memory','Mémoire'],['translate','Traduction']].map(([v,n])=>button(n,'type-mode','data-mode="'+v+'" aria-pressed="'+(v===practiceConfig.mode)+'"','')).join('')+'</div><div class="segments" aria-label="Longueur de l’exercice">'+[['excerpt','Extraits'],['full',fictionMode?'Chapitre intégral':'Lettre intégrale']].map(([v,n])=>button(n,'type-scope','data-scope="'+v+'" aria-pressed="'+(v===practiceConfig.scope)+'"','')).join('')+'</div></div>'+content+'</section>';
}
function updateType(el) {
  const e=getExercise(), p=typePairs(current(),practiceConfig.scope)[e.step];
  if(!p || e.value===el.value) return;
  const before=e.value, next=el.value;
  let fresh=-1;
  if(!e.tick) e.tick=Date.now();
  if(practiceConfig.mode==='copy'){
    const expected=copyText(p);
    let prefix=0;
    while(prefix<before.length && prefix<next.length && before[prefix]===next[prefix]) prefix++;
    let suffix=0;
    while(suffix<before.length-prefix && suffix<next.length-prefix && before[before.length-1-suffix]===next[next.length-1-suffix]) suffix++;
    if(next.length>before.length)fresh=next.length-suffix-1;
    for(let i=prefix;i<next.length-suffix;i++){
      e.strokes++;
      if(normalizeChar(next[i])===normalizeChar(expected[i])) e.good++;
      else{
        const left=expected.slice(0,i+1).match(/[\p{L}’'-]*$/u)?.[0]||'';
        const right=expected.slice(i+1).match(/^[\p{L}’'-]+/u)?.[0]||'';
        const w=wordKey(left+right);
        if(w)e.errors[w]=(e.errors[w]||0)+1;
      }
    }
  }
  e.value=next;
  if(el.dataset.copy) {
    main.querySelector('#copy-glyphs').innerHTML=copyGlyphs(p,e,fresh);
    paintCopyCaret();
    const total=typePairs(current(),practiceConfig.scope).length;
    paintCopyProgress(copyProgress(e,p,total));
    queueCopyAdvance(p,e);
  } else {
    const target=main.querySelector('#type-display');
    if(target)target.innerHTML=typeVisible();
  }
  main.querySelector('#type-stats').innerHTML=stats(typeStats());
  main.querySelector('#type-message').textContent='';
  saveExercise();
}
function paintCopyProgress(value) {
  const line=main.querySelector('.copy-card .progress-line');
  line.setAttribute('aria-valuenow',String(Math.round(value)));
  line.firstElementChild.style.width=value+'%';
}
function paintCopyCaret() {
  const input=main.querySelector('.inline-copy-input');
  if(!input)return;
  const display=main.querySelector('#type-display');
  const caret=main.querySelector('#copy-caret');
  const position=Array.from(input.value.slice(0,input.selectionEnd)).length;
  const marker=main.querySelector('#copy-glyphs').children[position];
  if(!marker)return;
  const viewport=display.parentElement;
  const a=display.getBoundingClientRect(), b=marker.getBoundingClientRect();
  const y=b.top-a.top;
  caret.style.setProperty('--caret-x',b.left-a.left+'px');
  caret.style.setProperty('--caret-y',y+'px');
  caret.style.height=b.height+'px';
  if(y<viewport.scrollTop || y+b.height>viewport.scrollTop+viewport.clientHeight){
    viewport.scrollTop=y;
  }
}
function queueCopyAdvance(p,e) {
  clearTimeout(copyAdvanceTimer);
  const surface=main.querySelector('.typing-surface');
  const matches=copyMatches(p,e.value);
  surface.classList.toggle('is-complete',matches);
  if(!matches)return;
  const step=e.step;
  copyAdvanceTimer=setTimeout(()=>{
    if(location.hash==='#practice'&&exercise===e&&e.step===step&&copyMatches(p,e.value)) advanceType();
  },reducedMotion.matches?0:275);
}
function showCopyPassage(p,e,total) {
  const input=main.querySelector('#type-input');
  input.value=e.value;
  main.querySelector('#copy-step').textContent='Passage '+(e.step+1)+' sur '+total;
  main.querySelector('#copy-size').textContent=count(p[0])+' mots';
  main.querySelector('#copy-prompt').textContent=copyText(p);
  main.querySelector('#copy-translation').textContent=p[1];
  main.querySelector('#copy-glyphs').innerHTML=copyGlyphs(p,e);
  main.querySelector('#type-stats').innerHTML=stats(typeStats());
  main.querySelector('.typing-surface').classList.remove('is-complete');
  main.querySelector('.typing-window').scrollTop=0;
  main.querySelector('#type-message').textContent='Passage '+(e.step+1)+' sur '+total+'.';
  paintCopyProgress(copyProgress(e,p,total));
  paintCopyCaret();
  const passage=main.querySelector('.copy-passage');
  if(!reducedMotion.matches)passage.animate([{opacity:.42,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:360,easing:'ease-out'});
}
function focusCopy() {
  const input=main.querySelector('.inline-copy-input');
  if(!input)return;
  input.setSelectionRange(input.value.length,input.value.length);
  input.focus({preventScroll:true});
  paintCopyCaret();
}
function advanceType() {
  const e=getExercise(), pairs=typePairs(current(),practiceConfig.scope), p=pairs[e.step], mode=practiceConfig.mode;
  if(!p || e.done) return;
  clearTimeout(copyAdvanceTimer);
  typeClock();
  e.tick=0;
  if(mode==='copy'&&!copyMatches(p,e.value))return;
  if(mode==='memory' && typeNormalize(e.value)!==typeNormalize(p[0])){
    document.querySelector('#type-message').textContent='La phrase doit correspondre à l’original. Relisez la ponctuation et corrigez les écarts.';
    document.querySelector('#type-input')?.focus();
    return;
  }
  if(mode==='translate'&&!e.checked) {
    if(count(e.value)<2){document.querySelector('#type-message').textContent='Écrivez d’abord votre proposition en anglais.';return;}
    e.checked=true;
    saveExercise();
    render(false);
    return;
  }
  e.words+=count(p[0]);
  e.step++;
  e.value='';
  e.checked=false;
  e.memorize=mode==='memory';
  if(e.step>=pairs.length){
    e.done=true;
    if(mode==='copy') {
      state.complete[state.current]={date:fictionMode?(state.complete[state.current]?.date||day()):day(),words:Math.max(state.complete[state.current]?.words||0,e.words),seconds:e.seconds,accuracy:e.strokes?Math.round(e.good*100/e.strokes):100};
    }
  }
  saveExercise();
  if(mode==='copy'&&!e.done){
    showCopyPassage(pairs[e.step],e,pairs.length);
  } else {
    render(false);
    if(mode==='copy'&&e.done)main.querySelector('.practice-page .paper-card .button')?.focus({preventScroll:true});
    else main.querySelector('#type-input')?.focus();
  }
}
function recall() {
  if(fiction)return fiction.ritual();
  if(!state.complete[state.current]) return '<section class="section-page">'+title('Compréhension','Active Recall')+'<div class="paper-card stack"><p>Terminez la copie de la lettre '+html(current().roman)+' pour accéder aux exercices.</p>'+button('Aller à la copie','practice')+'</div></section>';
  const c=study[current().id];
  const a=state.answers[current().id]||{};
  const questions=[c.question,'How does Keats feel? Use one detail from the letter.','Write two sentences about a feeling in this letter. Use your own words.'];
  return '<section class="section-page">'+title('Atelier · Lettre '+html(current().roman),'Écrire de mémoire','Répondez en anglais avec des phrases simples. Le dernier exercice est facultatif.')+'<form id="recall-form" class="paper-card stack">'+questions.map((q,i)=>'<label class="field" lang="en">'+html(q)+'<textarea name="r'+i+'" lang="en" spellcheck="true" '+(i<2?'required':'')+'>'+html(a['r'+i]||'')+'</textarea></label>').join('')+'<div class="actions"><button class="button" type="submit">Comparer mes réponses</button>'+button('Ouvrir le carnet','new-entry','','button secondary')+'</div>'+(a.r0?'<div class="dialog-note"><h3>Exemple de réponse A2–B1</h3><p lang="en">'+html(c.model)+'</p><p lang="en">'+html(c.feeling)+'</p></div><div class="stack"><p class="eyebrow">Pistes de correction</p>'+Object.entries(a).filter(([k,v])=>/^r[0-2]$/.test(k)&&v).map(([k,v])=>'<div><strong>Réponse '+(Number(k.slice(1))+1)+'</strong><p>'+html(writingFeedback(v))+'</p></div>').join('')+'</div>':'')+'</form></section>';
}
function writingFeedback(s) {
  const suggestions=[];
  if(/(^|\s)i(?=\s|[’'])/.test(s)) suggestions.push('Écrivez « I » avec une majuscule.');
  if(/\b(he|she|it) (feel|want|write|go|have|say|think|seem|need)\b/i.test(s)) suggestions.push('À la troisième personne au présent, vérifiez le -s du verbe ou utilisez « has » pour « have ».');
  if(/\b(he|she|it) (don't|don’t)\b/i.test(s)) suggestions.push('Utilisez « doesn’t » après « he », « she » ou « it ».');
  if(/\b(he|she|keats) are\b/i.test(s)) suggestions.push('Utilisez « is » avec un sujet singulier.');
  if(/\b(feel me|write to her a letter|make a letter)\b/i.test(s)) suggestions.push('Essayez « I feel … » ou « write her a letter », selon le sens voulu.');
  if(!/[.!?]$/.test(s.trim())) suggestions.push('Terminez votre phrase par un signe de ponctuation.');
  if(count(s)<5) suggestions.push('Ajoutez un détail avec « because » ou « for example ».');
  return suggestions.join(' ') || 'Les vérifications locales ont terminé. Comparez votre choix de mots et l’appui sur le texte avec l’exemple proposé.';
}
function notebook() {
  const entries=[...state.entries].reverse();
  return '<section class="section-page">'+title('Carnet personnel','Writer’s Notebook','Retrouvez vos passages, vos annotations et vos propres lettres.')+'<div class="actions notebook-nav">'+button(icon('quill')+' Écrire une note','new-entry')+button('Écrire une lettre','new-entry','data-kind="letter"','button secondary')+'<a class="button secondary" href="#vocab">Vocabulaire</a><a class="button secondary" href="#journal">Journal de lecture</a></div><div class="stack">'+(entries.length?entries.map(e=>'<article class="entry"><p class="eyebrow">'+html(e.kind==='letter'?'Lettre personnelle':e.kind==='highlight'?'Surlignage':e.kind==='bookmark'?'Marque-page':'Annotation')+(e.letter?' · '+html(e.letter):'')+'</p><h3>'+html(e.title || 'Passage conservé')+'</h3>'+(e.quote?'<blockquote lang="en">'+html(e.quote)+'</blockquote>':'')+(e.text?'<p>'+html(e.text)+'</p>':'')+'<div class="actions">'+button('Modifier','edit-entry','data-id="'+e.id+'"','text-button')+(e.letter?button('Ouvrir la lettre','letter','data-index="'+letters.findIndex(l=>l.id===e.letter)+'" data-row="'+(e.row??0)+'"','text-button'):'')+button('Supprimer','delete-entry','data-id="'+e.id+'"','text-button')+'</div></article>').join(''):'<div class="paper-card"><h3>Votre carnet est ouvert.</h3><p class="muted">Sélectionnez une phrase dans le lecteur pour la surligner ou l’annoter. Vous pouvez aussi écrire librement ici.</p></div>')+'</div></section>';
}
function entryDialog(kind='note', existing=null, selection=null) {
  const e=existing||{};
  const quote=e.quote||selection?.chosen||'';
  dialogOpen(kind==='letter'?'Votre lettre':'Votre annotation','<form id="entry-form" class="stack" data-id="'+html(e.id||'')+'" data-kind="'+html(kind)+'" data-letter="'+html(e.letter||selection?.letter||'')+'" data-row="'+(e.row??selection?.row??0)+'">'+(quote?'<blockquote class="dialog-note" lang="en">'+html(quote)+'</blockquote><input type="hidden" name="quote" value="'+html(quote)+'">':'')+'<label class="field">Titre<input name="title" maxlength="100" value="'+html(e.title||'')+'" placeholder="Titre facultatif"></label><label class="field">Texte<textarea name="text" rows="6" maxlength="16000" '+(!quote?'required':'')+'>'+html(e.text||'')+'</textarea></label><p id="entry-feedback" class="fine"></p><div class="actions"><button type="submit" class="button">Enregistrer</button>'+button('Vérifier mon anglais','entry-feedback','','button secondary')+'</div></form>');
}
function journal() {
  const list=letters.map((l,i)=>[l,i]).filter(([,i])=>state.complete[i]);
  const synthesis=list.map(([l])=>study[l.id]?.thread).filter(Boolean);
  return '<section class="section-page">'+title('Au fil des pages','Journal de lecture','Votre mémoire de l’œuvre se construit à partir des lettres que vous avez terminées.')+'<div class="stack">'+(list.length?'<section class="paper-card"><h3>La relation au fil des lettres</h3><p>'+html(synthesis.slice(-5).join(' '))+'</p></section>'+list.map(([l,i])=>'<article class="entry"><p class="eyebrow">Lettre '+html(l.roman)+' · '+briefDate(state.complete[i].date)+'</p><h3>'+html(study[l.id].label)+'</h3><p>'+html(study[l.id].reading)+'</p><div class="actions">'+button('Relire','letter','data-index="'+i+'"','text-button')+'</div></article>').join(''):'<div class="paper-card"><h3>Votre première lettre vous attend.</h3><p class="muted">Les lettres apparaissent ici après la validation de leur copie.</p><div class="actions" style="margin-top:12px">'+button('Reprendre la lecture','begin')+'</div></div>')+'</div></section>';
}
function insights() {
  if(fiction)return fiction.dashboard();
  const a=activityDays(), days=Array.from({length:28},(_,i)=>addDays(day(),i-27));
  const sums=Object.values(a).reduce((o,v)=>({read:o.read+v.read,type:o.type+v.type,total:o.total+v.total}),{read:0,type:0,total:0});
  const week=days.slice(-7), w=week.reduce((n,d)=>n+(a[d]?.read||0),0);
  const max=Math.max(1,...week.map(d=>a[d]?.total||0));
  const p=planDetails(), seen=Object.values(state.seen), seenWords=seen.reduce((n,x)=>n+x.words,0);
  const speedByWeek=[0,7,14,21].reverse().map(offset=>{
    const end=addDays(day(),-offset), start=addDays(end,-6);
    const read=Object.entries(a).filter(([d])=>d>=start&&d<=end).reduce((n,[,value])=>n+value.read,0);
    const words=seen.filter(x=>x.date>=start&&x.date<=end).reduce((n,x)=>n+x.words,0);
    return [start,read>=120&&words>0?Math.round(words*60/read):null];
  });
  const entries=[['Lecture aujourd’hui',duration((a[day()]?.read||0)/60)],['Lecture sur 7 jours',duration(w/60)],['Lecture totale',duration(sums.read/60)],['Temps de frappe',duration(sums.type/60)],['Apprentissage',duration(sums.total/60)],['Lettres terminées',completed()+' / '+letters.length],['Lettres restantes',letters.length-completed()],['Mots parcourus',number(seenWords)],['Mots recopiés',number(Object.values(state.complete).reduce((n,x)=>n+x.words,0))],['Mots enregistrés',state.vocab.length],['Vocabulaire maîtrisé',state.vocab.filter(v=>v.level>=4).length],['Compréhensions rédigées',Object.keys(state.answers).length],['Fin du programme',state.plan?briefDate(state.plan.deadline):'À définir']];
  return '<section class="section-page">'+title('Reading Insights','Progression','Les données se mettent à jour avec vos sessions, vos exercices et les passages que vous consultez.')+'<div class="paper-card stack"><div><h2>'+Math.round(completed()*100/letters.length)+' % du livre</h2>'+progress(completed()*100/letters.length)+'</div><div class="metric-grid">'+stats(entries)+'</div><div class="actions">'+button(state.plan?'Ajuster le programme':'Définir un programme','plan','','button secondary')+button('Chronomètre','session','','button secondary')+'</div></div><div class="member-grid" style="margin-top:15px"><div class="paper-card"><h3>Les sept derniers jours</h3><p class="fine">Temps d’apprentissage enregistré</p>'+week.map(d=>'<div class="bar-row"><span>'+new Date(d+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'short'})+'</span><span class="bar-track"><i style="width:'+((a[d]?.total||0)/max*100)+'%"></i></span><span>'+duration((a[d]?.total||0)/60)+'</span></div>').join('')+'</div><div class="paper-card"><h3>Calendrier de lecture</h3><p class="fine">Les 28 derniers jours</p><div class="calendar">'+days.map(d=>'<span class="cal-cell'+(a[d]?.read?' active':'')+'" title="'+briefDate(d)+' · '+duration((a[d]?.read||0)/60)+'">'+Number(d.slice(-2))+'</span>').join('')+'</div></div><div class="paper-card"><h3>Vitesse bilingue estimée</h3><p class="fine">'+(p.adapted?'Rythme observé : '+Math.round(p.rate)+' mots/min.':'Une première estimation personnalisée apparaîtra après huit minutes de lecture et 450 mots parcourus.')+'</p>'+speedByWeek.map(([d,r])=>'<div class="metric"><span>Semaine du '+briefDate(d)+'</span><strong>'+(r?r+' mots/min':'—')+'</strong></div>').join('')+'</div><div class="paper-card"><h3>Compréhension</h3>'+ (Object.keys(state.answers).length?Object.keys(state.answers).map(id=>'<div class="metric"><strong>Lettre '+html(id.replace('-',' '))+'</strong><span>Réponses enregistrées · retour dans l’atelier</span></div>').join(''):'<p class="muted">Les exercices s’affichent après votre première réponse.</p>')+'</div></div></section>';
}
const readButtons = ['read','practice','recall','vocab','notebook','journal','insights','book',...(fictionMode?['library','catalog','assessment']:[])];
function menu() {
  if(fiction){fiction.menu();return;}
  const labels={book:'Le livre',read:'Salle de lecture',practice:'Atelier d’écriture',recall:'Compréhension active',vocab:'Vocabulaire',notebook:'Writer’s Notebook',journal:'Journal de lecture',insights:'Progression'};
  dialogOpen('Votre bibliothèque','<nav class="menu-list">'+['book','read','practice','recall','vocab','notebook','journal','insights'].map(p=>'<a href="#'+p+'" data-close>'+labels[p]+'</a>').join('')+'<a href="correspondence.html">Correspondances</a><a href="fiction.html">The Essential 1000</a>'+button('Réglages','settings','','')+'</nav>');
}
let selectionGeneration=0;
function selectedLookup() {
  const selection=window.getSelection();
  if(tab!=='read'||!selection||selection.isCollapsed) return;
  const node=selection.anchorNode?.parentElement?.closest('.en');
  const end=selection.focusNode?.parentElement?.closest('.en');
  const chosen=selection.toString().trim();
  if(!node || node!==end || !chosen || chosen.length>530) return;
  const row=Number(node.closest('[data-para]').dataset.para);
  const line=readerBlocks(current())[row];
  if(!line) return;
  const pairs=line.group.filter(p=>p[0].includes(chosen)||p[0].toLowerCase().includes(chosen.toLowerCase()));
  const pair=pairs[0]||[line.en,line.fr];
  const rect=selection.getRangeAt(0).getBoundingClientRect();
  const token=++selectionGeneration;
  const term=wordKey(chosen);
  activeLook={chosen,term,row,letter:current().id,pair,line,detail:glossary[term]||null};
  lookup.style.left=Math.max(12,Math.min(rect.left,innerWidth-377))+'px';
  lookup.style.top=Math.min(Math.max(10,rect.bottom+9),Math.max(10,innerHeight-285))+'px';
  lookup.hidden=false;
  paintLookup();
  if(!activeLook.detail && count(chosen)<=3){
    cachedDictionary??=import('./dictionary.json').then(module=>module.default).catch(()=>({}));
    cachedDictionary.then(dict=>{
      if(token!==selectionGeneration||!activeLook) return;
      activeLook.detail=dict[term]||null;
      if(!lookup.hidden) paintLookup();
    });
  }
}
function paintLookup() {
  const v=activeLook, d=v.detail;
  const exactSentence=normalize(v.chosen)===normalize(v.pair[0]);
  lookup.innerHTML=button(icon('x'),'lookup-close','aria-label="Fermer la définition"','icon-button dismiss')+'<h3 lang="en">'+html(v.chosen)+'</h3>'+(d?.pos||d?.register?'<p class="term-meta">'+[d.pos,d.register].filter(Boolean).map(html).join(' · ')+'</p>':'')+'<p><strong>'+html(d?.fr || (exactSentence?v.pair[1]:'Traduction dans la phrase'))+'</strong></p>'+(d?.def?'<p lang="en">'+html(d.def)+'</p>':'')+(d?.ipa?'<p class="fine">'+html(d.ipa)+'</p>':'')+(d?.context?'<p>'+html(d.context)+'</p>':'')+(d?.example?'<p class="fine" lang="en">Example · '+html(d.example)+'</p>':'')+(d?.syn?'<p class="fine" lang="en">Synonyms · '+html(d.syn)+'</p>':'')+(!exactSentence?'<details><summary class="fine">Phrase et traduction en contexte</summary><p lang="en">'+html(v.pair[0])+'</p><p>'+html(v.pair[1])+'</p></details>':'')+'<div class="actions">'+button(icon('audio'),'lookup-audio','aria-label="Écouter la sélection" title="Écouter la sélection"','icon-button')+button('Vocabulaire','lookup-save','','button secondary')+button('Surligner','lookup-highlight','','button secondary')+button('Annoter','lookup-note','','text-button')+'</div>';
}
function audioDialog() {
  const letter=current();
  const file=(fictionMode?'assets/fiction/':'assets/audio/')+letter.id.toLowerCase()+'.mp3';
  dialogOpen(fictionMode?'Écouter le chapitre':'Écouter la lettre','<div class="stack"><p class="muted">Enregistrement de synthèse en anglais · '+unitLabel+' '+html(letter.roman)+'</p><audio id="letter-audio" controls preload="metadata" src="'+file+'" style="width:100%"></audio><label class="field">Vitesse de lecture<select id="audio-speed"><option value="0.75">0,75×</option><option value="0.9">0,9×</option><option value="1">1×</option><option value="1.15">1,15×</option></select></label><div class="actions">'+button('Écouter le passage actif','active-audio','','button secondary')+'</div><p class="fine">La lecture du passage utilise la voix anglaise de votre appareil.</p></div>');
  const speed=document.querySelector('#audio-speed');
  const mappedSpeed=state.prefs.voice===1.05?1:state.prefs.voice===.7 ? .75 : .9;
  speed.value=String(mappedSpeed);
  document.querySelector('#letter-audio').playbackRate=+speed.value;
}
let spoken=false;
function speak(text) {
  if(!('speechSynthesis' in window)){notify('La lecture audio dépend des voix installées dans votre navigateur.');return;}
  const s=window.speechSynthesis;
  if(spoken) {s.cancel();spoken=false;return;}
  const u=new SpeechSynthesisUtterance(text);
  u.lang=fictionMode?'en-US':'en-GB';
  const voices=s.getVoices();
  const voice=voices.find(v=>v.lang===u.lang)||voices.find(v=>v.lang.startsWith('en'));
  if(voice)u.voice=voice;
  u.rate=state.prefs.voice;
  u.onend=()=>{spoken=false;};
  u.onerror=event=>{spoken=false;if(!['canceled','interrupted'].includes(event.error)) notify('Activez une voix anglaise dans les réglages audio de votre appareil.');};
  spoken=true;
  s.speak(u);
}
function passageDialog(row) {
  const p=readerBlocks(current())[row];
  if(!p) return;
  const custom=study[current().id]?.passage;
  const editorial=custom && p.en.toLowerCase().includes(custom[0].toLowerCase());
  const simple=editorial?custom[2]:p.simple;
  const modern=editorial?custom[1]:p.modern;
  dialogOpen('Comprendre le passage','<div class="stack"><div><p class="eyebrow">Original English</p><p lang="en">'+html(p.en)+'</p></div><div><p class="eyebrow">Traduction française</p><p>'+html(p.fr)+'</p></div>'+(modern?'<div><p class="eyebrow">Modern English</p><p lang="en">'+html(modern)+'</p></div>':'')+(simple?'<div><p class="eyebrow">Simple English · A2–B1</p><p lang="en">'+html(simple)+'</p></div>':'<p class="fine">Les paraphrases pédagogiques sont proposées sur une sélection de passages clés. Sélectionnez une expression dans le texte pour consulter le vocabulaire.</p>')+'<div class="actions">'+button(icon('audio')+' Écouter','passage-audio','data-row="'+row+'"','button secondary')+'</div></div>');
}
function saveWord() {
  const s=activeLook;
  if(!s) return;
  const term=s.chosen;
  if (state.vocab.some(v=>wordKey(v.term)===wordKey(term))) {notify('Déjà dans votre vocabulaire.');return;}
  const v=s.detail || {};
  if(!v.fr && normalize(s.chosen)!==normalize(s.pair[0])){
    dialogOpen('Enregistrer une expression','<form id="word-form" class="stack"><p lang="en">'+html(s.chosen)+'</p><p class="fine">Traduction du passage : '+html(s.pair[1])+'</p><label class="field">Traduction personnelle<input name="translation" required maxlength="250"></label><div class="actions"><button class="button" type="submit">Enregistrer</button></div></form>');
    return;
  }
  addWord(v.fr||s.pair[1]);
}
function addWord(fr) {
  const s=activeLook;
  if(!s)return;
  if(state.vocab.some(v=>wordKey(v.term)===wordKey(s.chosen)))return;
  state.vocab.push({id:uid(),term:s.chosen,letter:s.letter,quote:s.pair[0],level:0,due:day(),...s.detail,fr});
  state.session.words++;
  lookup.hidden=true;
  save();
  notify('Expression ajoutée au vocabulaire.');
}
function vocabulary() {
  const due=state.vocab.filter(v=>v.due<=day()).length;
  return '<section class="section-page">'+title('Carnet de mots','Vocabulaire','Conservez les expressions de la correspondance et révisez-les à quelques jours d’intervalle.')+'<div class="actions notebook-nav">'+button('Réviser · '+due+' à revoir','review','data-review="translation" '+(!due?'disabled':''))+(due?button('Orthographe','review','data-review="spelling"','button secondary')+button('Construire une phrase','review','data-review="sentence"','button secondary'):'')+'<a href="#read" class="button secondary">Ouvrir le lecteur</a></div><div class="stack">'+(state.vocab.length?[...state.vocab].reverse().map(v=>'<article class="entry"><p class="eyebrow">Lettre '+html(v.letter)+' · '+(v.level>=4?'Maîtrisé':'Niveau '+v.level)+'</p><h3 lang="en">'+html(v.term)+'</h3><p><strong>'+html(v.fr)+'</strong>'+ (v.ipa?' · '+html(v.ipa):'')+'</p>'+(v.def?'<p lang="en">'+html(v.def)+'</p>':'')+'<blockquote lang="en">'+html(v.quote)+'</blockquote>'+(v.example?'<p class="fine" lang="en">Example · '+html(v.example)+'</p>':'')+'<div class="actions">'+button(icon('audio'),'vocab-audio','data-id="'+v.id+'" aria-label="Écouter"','icon-button')+'<span class="fine">À revoir le '+briefDate(v.due)+'</span></div></article>').join(''):'<div class="paper-card"><h3>Aucun mot enregistré.</h3><p class="muted">Sélectionnez un mot ou une phrase pendant la lecture pour l’ajouter.</p></div>')+'</div></section>';
}
let reviewState=null;
function review(kind=reviewState?.kind||'translation') {
  const v=state.vocab.find(w=>w.due<=day());
  if(!v){reviewState=null;dialogOpen('Révision terminée','<p>Votre vocabulaire du jour a été revu.</p>');return;}
  reviewState={kind,id:v.id};
  const prompt=kind==='translation'?'Traduisez ce mot en français.':kind==='spelling'?'Écrivez le mot anglais correspondant.':'Utilisez ce mot dans une phrase en anglais.';
  const cue=kind==='spelling'?v.fr:v.term;
  dialogOpen('Révision du vocabulaire','<form id="review-form" class="stack"><p class="muted">'+prompt+'</p><h3 lang="'+(kind==='spelling'?'fr':'en')+'">'+html(cue)+'</h3><label class="field">Votre réponse<input name="answer" required autocomplete="off" lang="'+(kind==='translation'?'fr':'en')+'" maxlength="300"></label><div class="actions"><button type="submit" class="button">Vérifier</button></div></form>');
}
function gradeReview(answer) {
  const v=state.vocab.find(w=>w.id===reviewState.id);
  const {kind}=reviewState;
  const plain=s=>normalize(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\s'-]/gu,'');
  const exact=kind==='spelling'?plain(answer)===plain(v.term):v.fr.split(/[;,/]/).some(s=>plain(answer)===plain(s.trim()));
  const constructive=kind==='sentence'&&count(answer)>=4&&plain(answer).includes(plain(v.term));
  reviewState.pass=exact||constructive;
  dialogOpen('Votre réponse','<div class="stack"><p>'+html(answer)+'</p><div class="dialog-note"><p><strong>'+html(v.term)+'</strong> · '+html(v.fr)+'</p>'+(v.example?'<p lang="en">'+html(v.example)+'</p>':'')+(kind==='sentence'?'<p>'+html(writingFeedback(answer))+'</p>':'')+'</div><p class="fine">'+(kind==='sentence'?'Vérifiez si la phrase emploie le mot dans le sens souhaité.':exact?'Réponse reconnue.':'Comparez votre réponse avec les sens proposés.')+'</p><div class="actions">'+button('Je le connais','review-grade','data-grade="true"')+button('À revoir','review-grade','data-grade="false"','button secondary')+'</div></div>');
}
function finishReview(pass) {
  const v=state.vocab.find(w=>w.id===reviewState.id);
  if(!v)return;
  v.level=pass?Math.min(6,v.level+1):Math.max(0,v.level-1);
  v.due=addDays(day(),pass?[1,1,3,7,14,30,60][v.level]:1);
  save();
  render(false);
  review();
}
function readerAnchor() {
  const before=[...main.querySelectorAll('[data-para]')].find(el=>el.getBoundingClientRect().bottom>160);
  return before?{row:Number(before.dataset.para),offset:before.getBoundingClientRect().top}:null;
}
function rememberPosition() {
  if(tab!=='read') return;
  const a=readerAnchor();
  if(a){state.positions[state.current]=a;save();}
}
function scrollToRow(row,offset=140) {
  const el=document.querySelector('#para-'+row);
  if(el) window.scrollTo(0,Math.max(0,scrollY+el.getBoundingClientRect().top-offset));
}
function observeReader() {
  const seenTimers=new Map();
  observation=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      const idx=Number(target.dataset.para);
      const k=state.current+'/'+idx;
      if(!isIntersecting){clearTimeout(seenTimers.get(k));seenTimers.delete(k);continue;}
      if(state.seen[k]||seenTimers.has(k)) continue;
      const words=Number(target.dataset.words);
      if(!words)continue;
      seenTimers.set(k,setTimeout(()=>{
        if(!document.hidden&&target.isConnected&&!state.seen[k]){
          state.seen[k]={words,date:day()};
          if(fiction)fiction.encounter(Number(target.dataset.para));
          if(state.session.active)state.session.passages++;
          save();
        }
        seenTimers.delete(k);
      },2000));
    }
  },{rootMargin:'-20% 0px -27% 0px'});
  for(const p of main.querySelectorAll('[data-para]')) observation.observe(p);
}
function paintSession() {
  const s=state.session, p=planDetails();
  document.querySelector('#head-time').textContent=s.active||s.elapsed?seconds(s.elapsed):'Session';
  for(const [id,txt] of [['#timer-live',seconds(s.elapsed)],['#timer-left',seconds(Math.max(0,s.target*60-s.elapsed))],['#read-today',duration(p.today)],['#read-left',state.plan?duration(p.left):'—']]){
    const e=document.querySelector(id);
    if(e)e.textContent=txt;
  }
}
function sessionDialog() {
  const s=state.session, p=planDetails();
  dialogOpen('Votre session','<div class="stack"><div><p class="timer-display" id="timer-live">'+seconds(s.elapsed)+'</p><p class="muted">Temps restant · <span id="timer-left">'+seconds(Math.max(0,s.target*60-s.elapsed))+'</span></p></div><div class="metric-grid">'+stats([['Aujourd’hui',duration(p.today)],['Objectif',state.plan?duration(p.daily):'À définir'],['Restant',state.plan?duration(p.left):'—']])+'</div><label class="field">Durée de la session<select id="session-target">'+planOptions.map(n=>'<option value="'+n+'"'+(s.target===n?' selected':'')+'>'+n+' minutes</option>').join('')+'</select></label><div class="actions">'+button(s.active?'Mettre en pause':s.elapsed?'Reprendre':'Démarrer',s.active?'session-pause':'session-start')+button('Terminer','session-end','', 'button secondary')+'</div><p class="fine">Le temps se met en pause dès que vous masquez l’onglet.</p></div>');
}
function tickSession(now=Date.now()) {
  const s=state.session;
  if(!s.active)return;
  const elapsed=Math.min(15,Math.floor((now-sessionTick)/1000));
  if(elapsed>0){
    sessionTick=now;
    const kind=tab==='read'?'read':tab==='practice'?'type':'other';
    s.elapsed+=elapsed;s[kind==='read'?'reading':kind==='type'?'typing':'other']+=elapsed;
    addActivity(kind,elapsed);
    save();
  }
}
function pauseSession(message) {
  if(!state.session.active)return;
  tickSession();
  state.session.active=false;
  save();
  paintSession();
  if(message)notify(message);
}
function sessionSummary() {
  pauseSession();
  const s=state.session, p=planDetails();
  const metrics=stats([['Lecture',seconds(s.reading)],['Passages parcourus',s.passages],['Mots ajoutés',s.words],['Objectif atteint',state.plan?Math.min(100,Math.round(p.today*100/Math.max(1,p.daily)))+' %':'—'],['Temps restant aujourd’hui',state.plan?duration(p.left):'—']]);
  state.session={...structuredClone(defaults.session),target:s.target};
  save();
  paintSession();
  dialogOpen('Bilan de la session','<div class="stack"><p class="muted">Votre session est enregistrée.</p><div class="metric-grid">'+metrics+'</div><div><a class="button" href="#insights" data-close>Voir ma progression</a></div></div>');
}
function gotoLetter(i,row) {
  if(!Number.isInteger(i)||i<0||i>limit()||!letters[i]) return;
  rememberPosition();
  if(exercise){typeClock();exercise.tick=0;saveExercise();}
  state.current=i;
  exercise=null;
  if(row!==undefined)state.positions[i]={row:Number(row),offset:145};
  reveal=new Set();
  state.started=true;
  save();
  dialog.close();
  if(tab==='read'&&location.hash==='#read')render(true);else openTab('read');
}
function render(reset=false) {
  if(observation){observation.disconnect();observation=null;}
  lookup.hidden=true;
  const pages={book:home,read:reading,practice,recall,vocab:vocabulary,notebook,journal,insights,library:fiction?.library,catalog:fiction?.catalog,assessment:fiction?.assessment};
  main.innerHTML=pages[tab]();
  if(tab==='library')fiction.restoreFilters();
  for(const link of document.querySelectorAll('.masthead nav a')){
    const open=link.getAttribute('href') === '#'+tab || (tab==='recall'&&link.hash==='#practice') || (['vocab','journal'].includes(tab)&&link.hash==='#notebook');
    if(open)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
  }
  if(reset) {
    window.scrollTo(0,0);
    if(tab==='read'&&state.positions[state.current]){
      const {row,offset}=state.positions[state.current];
      scrollToRow(row,offset);
    }
  }
  if(reset&&tab==='book')main.querySelector('.home')?.classList.add('book-opens');
  if(tab==='read'){
    if(reset&&scrollY<220)main.querySelector('.reader-content')?.classList.add('letter-opens');
    observeReader();
  }
  const copyInput=main.querySelector('.inline-copy-input');
  if(copyInput){
    if(reset&&!touchInput.matches)focusCopy();
    paintCopyCaret();
    document.fonts.ready.then(paintCopyCaret);
    const e=getExercise();
    queueCopyAdvance(typePairs(current(),practiceConfig.scope)[e.step],e);
  }
  paintSession();
}
function route() {
  clearTimeout(copyAdvanceTimer);
  tickSession();
  if(tab==='practice'&&exercise){typeClock();exercise.tick=0;saveExercise();}
  rememberPosition();
  const next=location.hash.slice(1);
  tab=readButtons.includes(next)?next:'book';
  const needsPlan=(tab==='read'||tab==='practice')&&!state.started&&!state.plan;
  if(needsPlan)tab='book';
  render(true);
  if(needsPlan)planDialog(true);
}
window.addEventListener('hashchange',route);
window.addEventListener('scroll',()=>{
  if(tab!=='read')return;
  clearTimeout(positionTimer);
  positionTimer=setTimeout(rememberPosition,220);
},{passive:true});
for(const event of ['pointerdown','keydown','wheel','touchstart']) addEventListener(event,()=>{lastInput=Date.now();},{passive:true});
let selectTimer;
document.addEventListener('selectionchange',()=>{
  clearTimeout(selectTimer);
  selectTimer=setTimeout(selectedLookup,220);
});
document.addEventListener('pointerdown',event=>{
  if(!lookup.hidden&&!lookup.contains(event.target)&&!event.target.closest('.en'))lookup.hidden=true;
});
document.addEventListener('paste',event=>{
  if(event.target.id==='type-input'&&event.target.dataset.copy){event.preventDefault();notify('Recopiez le passage directement au clavier.');}
});
document.addEventListener('drop',event=>{
  if(event.target.id==='type-input'&&event.target.dataset.copy)event.preventDefault();
});
document.addEventListener('beforeinput',event=>{
  if(event.target.dataset.copy && event.inputType==='insertText' && event.target.parentElement.classList.contains('is-complete')){
    event.preventDefault();
  }
});
document.addEventListener('input',event=>{
  if(fiction)fiction.input(event);
  if(event.target.id==='type-input'&&!event.isComposing)updateType(event.target);
  if(event.target.closest('#plan-form'))showEstimates();
  if(event.target.id==='audio-speed'){document.querySelector('#letter-audio').playbackRate=+event.target.value;}
  if(event.target.id==='session-target'){
    state.session.target=Number(event.target.value);save();paintSession();
  }
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!lookup.hidden){lookup.hidden=true;return;}
  if(event.target.id==='type-input'&&event.key==='Enter'&&!event.isComposing){
    if(event.target.dataset.copy)event.preventDefault();
    else if(!event.shiftKey){event.preventDefault();advanceType();}
  }
});
document.addEventListener('compositionend',event=>{
  if(event.target.id==='type-input')updateType(event.target);
});
document.addEventListener('selectionchange',()=>{
  if(document.activeElement?.classList.contains('inline-copy-input'))paintCopyCaret();
});
function syncFullscreenControl(){
  const active=document.body.classList.contains('reading-fullscreen');
  const control=document.querySelector('.fullscreen-toggle');
  if(!control)return;
  const label=active?'Quitter le plein écran':'Plein écran';
  const text=control.querySelector('span');
  if(text)text.textContent=label;
  control.setAttribute('aria-label',label);
  control.setAttribute('title',label);
  control.setAttribute('aria-pressed',String(active));
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('reading-fullscreen');syncFullscreenControl();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!document.fullscreenElement){document.body.classList.remove('reading-fullscreen');syncFullscreenControl();}});
document.addEventListener('click',event=>{
  if(event.target.classList.contains('inline-copy-input'))focusCopy();
});
window.addEventListener('resize',paintCopyCaret,{passive:true});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)return;
  pauseSession('Session mise en pause.');
  if(exercise){typeClock();exercise.tick=0;saveExercise();}
  rememberPosition();
});
window.addEventListener('pagehide',()=>{
  pauseSession();
  if(exercise){typeClock();exercise.tick=0;saveExercise();}
  rememberPosition();save();
});
setInterval(()=>{
  if(state.session.active){
    tickSession();
    const inactive=state.prefs.inactive;
    if(state.session.elapsed>=state.session.target*60) {sessionSummary();return;}
    if(inactive&&Date.now()-lastInput>inactive*1000){pauseSession('Session mise en pause après inactivité.');if(dialog.open&&document.querySelector('#timer-live'))sessionDialog();}
    paintSession();
  }
  if(tab==='practice'&&exercise?.tick){
    typeClock();
    const el=document.querySelector('#type-stats');
    if(el)el.innerHTML=stats(typeStats());
    saveExercise();
  }
},1000);

document.addEventListener('click',event=>{
  const closeLink=event.target.closest('[data-close]');
  if(closeLink){dialog.close();return;}
  const b=event.target.closest('[data-act]');
  if(!b||b.disabled)return;
  if(fiction&&fiction.action(b))return;
  const {act,index,row,id,kind,mode,scope,days}=b.dataset;
  switch(act){
    case 'menu':menu();break;
    case 'close':dialog.close();break;
    case 'settings':settings();break;
    case 'reading-settings':settings(true);break;
    case 'source':source();break;
    case 'plan':planDialog();break;
    case 'plan-days':{
      const date=document.querySelector('#plan-form').elements.deadline;
      date.value=addDays(day(),Number(days)-1);
      for(const v of dialog.querySelectorAll('[data-days]'))v.setAttribute('aria-pressed',String(v===b));
      showEstimates();break;
    }
    case 'begin':if(state.started&&state.plan){dialog.close();openTab('read');}else planDialog(true);break;
    case 'index':indexDialog();break;
    case 'letter':gotoLetter(Number(index),row);break;
    case 'translation-style':{
      const anchor=readerAnchor();
      state.prefs.translationStyle=state.prefs.translationStyle==='handwritten'?'standard':'handwritten';
      save();render(false);
      if(anchor)scrollToRow(anchor.row,anchor.offset);
      break;
    }
    case 'correspondence':{
      state.prefs.correspondence=state.prefs.correspondence===false;
      save();render(false);
      break;
    }
    case 'fullscreen':{
      const active=document.body.classList.contains('reading-fullscreen');
      if(active){
        document.body.classList.remove('reading-fullscreen');
        if(document.fullscreenElement)document.exitFullscreen?.().catch?.(()=>{});
      }else{
        document.body.classList.add('reading-fullscreen');
        document.querySelector('.reader-shell')?.requestFullscreen?.().catch(()=>{});
      }
      syncFullscreenControl();
      break;
    }
    case 'context':contextDialog();break;
    case 'session':sessionDialog();break;
    case 'session-start':state.session.active=true;sessionTick=lastInput=Date.now();save();sessionDialog();break;
    case 'session-pause':pauseSession();sessionDialog();break;
    case 'session-end':sessionSummary();break;
    case 'reveal':{
      const n=Number(row), anchor=readerAnchor();
      if(reveal.has(n))reveal.delete(n);else{reveal.add(n);if(fictionMode){state.translationReveals++;save();}}
      render(false);
      if(anchor)scrollToRow(anchor.row,anchor.offset);
      break;
    }
    case 'bookmark':{
      const n=readerAnchor()?.row||0;
      const content=readerBlocks(current())[n];
      const letter=current().id;
      if(!state.entries.some(e=>e.kind==='bookmark'&&e.letter===letter&&e.row===n)){
        state.entries.push({id:uid(),kind:'bookmark',letter,row:n,quote:content?.group[0][0]||'',title:'Marque-page'});
        save();
      }
      notify('Marque-page conservé dans le carnet.');break;
    }
    case 'audio':audioDialog();break;
    case 'active-audio':document.querySelector('#letter-audio')?.pause();speak(readerBlocks(current())[readerAnchor()?.row||0]?.en||current().blocks[0].en);break;
    case 'passage':passageDialog(Number(row));break;
    case 'passage-audio':speak(readerBlocks(current())[Number(row)]?.en||'');break;
    case 'practice':dialog.close();openTab('practice');break;
    case 'return-reading':openTab('read');break;
    case 'journal':dialog.close();openTab('journal');break;
    case 'recall':openTab('recall');break;
    case 'type-mode':
    case 'type-scope':{
      if(exercise){typeClock();exercise.tick=0;saveExercise();}
      practiceConfig={mode:mode||practiceConfig.mode,scope:scope||practiceConfig.scope};
      const e=getExercise();
      if(practiceConfig.mode==='memory'&&typeof e.memorize==='undefined')e.memorize=true;
      render(false);
      if(!touchInput.matches)focusCopy();
      break;
    }
    case 'type-next':advanceType();break;
    case 'type-reset':delete state.drafts[typeKey()];exercise=null;if(practiceConfig.mode==='memory')getExercise().memorize=true;save();render(false);if(!touchInput.matches)focusCopy();break;
    case 'memory-hide':getExercise().memorize=false;saveExercise();render(false);document.querySelector('#type-input')?.focus();break;
    case 'lookup-close':lookup.hidden=true;break;
    case 'lookup-audio':if(activeLook)speak(activeLook.chosen);break;
    case 'lookup-save':saveWord();break;
    case 'lookup-highlight':{
      if(!activeLook)break;
      const s=activeLook;
      if(!state.entries.some(e=>e.kind==='highlight'&&e.letter===s.letter&&e.quote===s.chosen)){
        state.entries.push({id:uid(),kind:'highlight',letter:s.letter,row:s.row,quote:s.chosen,title:'Passage surligné'});save();
      }
      const anchor=readerAnchor();
      window.getSelection()?.removeAllRanges();
      render(false);
      if(anchor)scrollToRow(anchor.row,anchor.offset);
      notify('Passage surligné et conservé.');break;
    }
    case 'lookup-note':if(activeLook)entryDialog('note',null,activeLook);break;
    case 'new-entry':entryDialog(kind);break;
    case 'edit-entry':{
      const e=state.entries.find(x=>x.id===id);if(e)entryDialog(e.kind,e);break;
    }
    case 'delete-entry':
      dialogOpen('Supprimer cette entrée ?','<div class="actions">'+button('Supprimer','confirm-delete','data-id="'+id+'"')+button('Annuler','close','','button secondary')+'</div>');break;
    case 'confirm-delete':state.entries=state.entries.filter(e=>e.id!==id);save();dialog.close();render(false);break;
    case 'entry-feedback':document.querySelector('#entry-feedback').textContent=writingFeedback(document.querySelector('#entry-form').elements.text.value);break;
    case 'vocab-audio':{const v=state.vocab.find(e=>e.id===id);if(v)speak(v.term);break;}
    case 'review':review(b.dataset.review);break;
    case 'review-grade':finishReview(b.dataset.grade==='true');break;
  }
});
document.addEventListener('submit',event=>{
  const form=event.target;
  if(fiction&&fiction.submit(event))return;
  if(!['prefs','plan-form','entry-form','word-form','recall-form','review-form'].includes(form.id))return;
  event.preventDefault();
  const values=Object.fromEntries(new FormData(form));
  switch(form.id){
    case 'prefs':{
      const anchor=readerAnchor();
      state.prefs={...values,translationStyle:state.prefs.translationStyle||'standard',correspondence:state.prefs.correspondence!==false,size:+values.size,line:+values.line,width:+values.width,inactive:+values.inactive,voice:+values.voice};
      const {font,size,line,width,inactive,voice}=state.prefs;
      try {safeStorage.setItem('dli-reading-preferences',JSON.stringify({font,size,line,width,inactive,voice}));} catch {}
      if(fictionMode&&values.mode!=='immersive')state.translationSupport='full';
      if(fictionMode&&values.mode==='immersive'&&state.translationSupport==='full')state.translationSupport='partial';
      save();dialog.close();render(false);
      if(anchor)scrollToRow(anchor.row,anchor.offset);break;
    }
    case 'plan-form':
      state.plan={deadline:values.deadline,slot:+values.slot,...(fictionMode?{start:state.plan?.start||day()}:{} )};
      if(!state.session.active)state.session.target=+values.slot;
      if(initialPlan)state.started=true;
      save();dialog.close();
      if(initialPlan)openTab('read');else{render(false);notify('Programme enregistré.');}break;
    case 'entry-form':{
      const e={...values,id:form.dataset.id||uid(),kind:form.dataset.kind,letter:form.dataset.letter,row:+form.dataset.row};
      const index=state.entries.findIndex(x=>x.id===e.id);
      if(index<0)state.entries.push(e);else state.entries[index]=e;
      save();dialog.close();if(tab==='notebook')render(false);notify('Entrée enregistrée.');break;
    }
    case 'word-form':addWord(values.translation);dialog.close();break;
    case 'recall-form':state.answers[current().id]=values;save();render(false);break;
    case 'review-form':gradeReview(values.answer);break;
  }
});
dialog.addEventListener('close',()=>{dialog.querySelector('audio')?.pause();});
dialog.addEventListener('click',e=>{if(e.target===dialog){const box=dialog.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close();}});
if(fiction)fiction.init({state,letters,study,current,readerBlocks,main,dialog,html,icon,button,title,stats,progress,revealWords,day,addDays,briefDate,number,duration,completed,limit,notify,dialogOpen,openTab,render,save,speak,markText,readerAnchor,scrollToRow,planDetails,activityDays,writingFeedback,count});
route();

}
