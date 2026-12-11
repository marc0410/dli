/* eslint @typescript-eslint/ban-ts-comment: off -- tracked legacy migration boundary */
// @ts-nocheck -- Legacy DOM templates need their React conversion before strict typing.
import {safeStorage} from './storage';
const letters={
  'kafka-milena':{name:'Kafka — Letters to Milena',author:'Franz Kafka & Milena Jesenská',score:10,tone:'Désir et manque',
    fragments:[['Written kisses never arrive at their destination; the ghosts drink them up along the way.','Les baisers écrits n’arrivent jamais à destination ; les fantômes les boivent en chemin.']],
    easy:'Kafka believes a letter cannot truly carry a person’s love. Distance changes every kiss into a ghost.',words:[['write','écrire'],['kiss','baiser'],['never','jamais'],['way','chemin']],source:'https://www.kkoworld.com/kitablar/frans_kafka_milenaya_mektublar-eng.pdf'},
  'camus-casares':{name:'Camus — Maria Casarès',author:'Albert Camus & Maria Casarès',score:10,tone:'Passion et amour profond',
    fragments:[['I need your letters to live.','J’ai besoin de tes lettres pour vivre.']],
    easy:'Camus says Maria did not simply enter his life. She changed his way of accepting life itself.',words:[['before','avant'],['belong','appartenir'],['nothing','rien'],['life','vie']],source:'https://www.theparisreview.org/blog/2018/04/11/illicit-love-letters-albert-camus-and-maria-casares/'},
  'wilde-de-profundis':{name:'Wilde — De Profundis',author:'Oscar Wilde & Lord Alfred Douglas',score:10,tone:'Amour et désillusion',
    fragments:[['It is a wound that bleeds when any hand but that of love touches it, and even then must bleed again.','C’est une blessure qui saigne quand une main autre que celle de l’amour la touche, et même alors, elle doit saigner encore.']],
    easy:'Wilde sees love as the only hand allowed to touch his pain. Even love cannot remove the wound completely.',words:[['wound','blessure'],['bleed','saigner'],['hand','main'],['again','encore']],source:'https://www.gutenberg.org/files/921/921-h/921-h.htm'},
  'joyce-nora':{name:'Joyce — Letters to Nora',author:'James Joyce & Nora Barnacle',score:9,tone:'Passion charnelle',
    fragments:[['No word is tender enough to be your name.','Aucun mot n’est assez tendre pour être ton nom.']],
    easy:'Joyce feels that ordinary language is too weak for Nora. Her name needs a tenderness that words cannot hold.',words:[['word','mot'],['tender','tendre'],['enough','assez'],['name','nom']],source:'https://ricorso.net/rx/az-data/authors/j/Joyce_JA/quots/quots5.htm'},
  'hugo-juliette':{name:'Hugo — Juliette Drouet',author:'Victor Hugo & Juliette Drouet',score:9,tone:'Dévouement',
    fragments:[['I love you, Victor, I love you, my darling Toto.','Je t’aime, Victor, je t’aime, mon cher Toto.']],
    easy:'For Juliette, love is attention. Her surviving letters speak plainly and return again and again to devotion.',words:[['see','voir'],['happy','heureux'],['eyes','yeux'],['leave','quitter']],source:'https://www.gutenberg.org/files/44034/44034-h/44034-h.htm'},
  'beauvoir-algren':{name:'Beauvoir — Nelson Algren',author:'Simone de Beauvoir & Nelson Algren',score:9,tone:'Distance et nostalgie',
    fragments:[['I was so happy with you,','J’étais si heureuse avec toi,'],['I loved you so much,','je t’aimais tellement,'],['and you are far away.','et tu es si loin.']],
    easy:'Beauvoir chooses her work and her life in Paris, but distance does not make her love smaller. It makes the loss visible.',words:[['with','avec'],['love','aimer'],['far','loin'],['away','au loin']],source:'https://www.newyorker.com/magazine/1997/08/25/letter-from-simone-de-beauvoir-to-nelson-algren'},
  'rilke-lou':{name:'Rilke — Lou Andreas-Salomé',author:'Rainer Maria Rilke & Lou Andreas-Salomé',score:9,tone:'Amour philosophique',
    fragments:[['But I stand ever so crooked.','Mais je me tiens si penché.']],
    easy:'Rilke admits that the page catches him at an angle. The image makes his uncertainty visible and physical.',words:[['stand','se tenir'],['crooked','de travers'],['page','page'],['write','écrire']],source:'https://theamericanreader.com/31-october-1925-rainer-maria-rilke-to-lou-andreas-salome/'},
  'kafka-felice':{name:'Kafka — Letters to Felice',author:'Franz Kafka & Felice Bauer',score:9,tone:'Tourment amoureux',
    fragments:[['I have no literary interest; I am made of literature.','Je n’ai pas d’intérêt littéraire ; je suis fait de littérature.']],
    easy:'Kafka wants love and marriage, but writing occupies his whole identity. Felice is competing with literature itself.',words:[['made of','fait de'],['nothing','rien'],['else','d’autre'],['write','écrire']],source:'https://www.kafka.ir/en/books/letters-to-felice'},
  'woolf-vita':{name:'Woolf — Vita',author:'Virginia Woolf & Vita Sackville-West',score:9,tone:'Manque et fascination',
    fragments:[['I just miss you, in a quite simple desperate human way.','Tu me manques, d’une manière très simple, désespérée et humaine.']],
    easy:'Vita stops trying to sound clever. Missing Virginia reduces her to one direct and deeply human need.',words:[['miss','manquer'],['simple','simple'],['human','humain'],['want','vouloir']],source:'https://www.theparisreview.org/blog/2016/03/09/a-thing-that-wants-virginia/'},
  'keats':{name:'Keats — Letters to Fanny Brawne',author:'John Keats & Fanny Brawne',score:10,tone:'Amour tragique',
    fragments:[['I cannot exist without you.','Je ne peux pas exister sans toi.']],
    easy:'Keats wrote this to Fanny in October 1819. The sentence joins love to a frightening dependence, while illness and distance shape their future.',words:[['exist','exister'],['without','sans'],['forgetful','qui oublie'],['further','plus loin']],source:'https://www.gutenberg.org/files/60433/60433-h/60433-h.htm'}
};
const order=['kafka-milena','camus-casares','keats','wilde-de-profundis','joyce-nora','hugo-juliette','beauvoir-algren','rilke-lou','kafka-felice','woolf-vita'];
import {journeys} from './correspondence-journeys';

export function initialize(main: HTMLElement) {
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ink=s=>String(s).split(/\s+/).map((word,i)=>`<span class="reveal-word" style="--word:${i}">${escape(word)}</span>`).join(' ');
const params=new URLSearchParams(location.search),slug=params.get('letters'),item=letters[slug];
const moments=item?[{kind:'quote',title:'Citation authentique',en:item.fragments[0][0],fr:item.fragments[0][1]},...(journeys[slug]||[]).map(([kind,title,en,fr])=>({kind,title,en,fr}))]:[];
let mode=safeStorage.getItem('dli-correspondence-translation')||'hand';
let fragmentIndex=Math.max(0,Math.min((moments.length||1)-1,Number(params.get('piece')||1)-1));
function rememberPiece(){if(!item)return;const url=new URL(location.href);url.searchParams.set('piece',fragmentIndex+1);history.replaceState({},'',url)}
function catalog(){
  const cards=order.map(id=>{const x=letters[id];return `<article class="correspondence-card"><div class="correspondence-score"><strong>${x.score}</strong><span>/10</span></div><div><p class="eyebrow">${escape(x.tone)}</p><h2>${escape(x.name)}</h2><p>${escape(x.author)}</p></div><a class="button secondary" href="correspondence.html?letters=${id}">Explorer · 10 moments</a></article>`}).join('');
  document.title='Correspondances — DLI';main.innerHTML=`<section class="section-page correspondence-catalog"><header class="correspondence-hero"><p class="eyebrow">DLI · Intimate archives</p><h1>Correspondances</h1><p>Des lettres, des absences et des amours qui débordent la page.</p><p class="correspondence-count">10 correspondances · 100 moments à parcourir</p><button class="button correspondence-surprise" data-act="surprise">Surprenez-moi</button></header><div class="correspondence-grid">${cards}</div></section>`;
}
function detail(){
  const index=order.indexOf(slug),next=order[(index+1)%order.length],moment=moments[fragmentIndex],last=fragmentIndex===moments.length-1;document.title=`${item.name} — DLI`;
  const label=moment.kind==='quote'?'Citation authentique':moment.kind==='context'?'Contexte historique':'Lecture émotionnelle DLI';
  main.innerHTML=`<div class="excerpt-shell correspondence-experience"><div class="excerpt-toolbar"><a class="tag-button" href="correspondence.html">Collection</a><div><button class="tag-button" data-act="random-fragment">Au hasard</button><button class="tag-button" data-act="translation">${mode==='hand'?'Manuscrite':'Classique'}</button><button class="tag-button correspondence-fullscreen" data-act="fullscreen">Plein écran</button></div></div><article class="correspondence-reading"><header><p class="eyebrow">${escape(item.tone)} · Intensité ${item.score}/10</p><h1>${escape(item.name)}</h1><p>${escape(item.author)}</p><p class="correspondence-count">Un parcours de 10 moments · 100 dans la collection</p><div class="fragment-progress"><strong>Moment ${fragmentIndex+1} / ${moments.length}</strong><span>${moments.map((_,i)=>`<i class="${i===fragmentIndex?'active':''}"></i>`).join('')}</span></div></header><section class="correspondence-stage ${moment.kind}" aria-live="polite"><p class="stage-whisper">${label}</p><h2 class="correspondence-moment-title">${escape(moment.title)}</h2><blockquote lang="en">${ink(moment.en)}</blockquote><p class="correspondence-translation ${mode==='hand'?'hand':''}" lang="fr">${escape(moment.fr)}</p>${moment.kind==='quote'?'<small class="quote-note">Mots de la lettre · source en bas de page</small>':'<small class="quote-note">Texte original de lecture DLI</small>'}</section><nav class="fragment-nav"><button class="button secondary" data-act="previous-fragment" ${fragmentIndex===0?'disabled':''}>Moment précédent</button>${last?`<a class="button" href="correspondence.html?letters=${next}">Correspondance suivante</a>`:`<button class="button" data-act="next-fragment">Moment suivant</button>`}</nav><div class="correspondence-after"><details><summary>Après le moment · comprendre</summary><p lang="en">${escape(item.easy)}</p></details><details><summary>Les mots à garder</summary><div class="correspondence-words">${item.words.map(([en,fr])=>`<span><strong lang="en">${escape(en)}</strong>${escape(fr)}</span>`).join('')}</div></details>${slug==='keats'?'<p class="full-letter-link"><a href="index.html">Ouvrir les lettres complètes de Keats</a></p>':''}</div><footer><a href="${item.source}" target="_blank" rel="noopener">Source de la citation</a><span>Flèches gauche et droite pour naviguer.</span></footer></article></div>`;
  rememberPiece();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;if(b.dataset.act==='surprise'){const pick=order[Math.floor(Math.random()*order.length)];window.open(`correspondence.html?letters=${pick}`, '_self')}if(b.dataset.act==='random-fragment'){let pick=fragmentIndex;while(moments.length>1&&pick===fragmentIndex)pick=Math.floor(Math.random()*moments.length);fragmentIndex=pick;detail()}if(b.dataset.act==='next-fragment'&&fragmentIndex<moments.length-1){fragmentIndex++;detail()}if(b.dataset.act==='previous-fragment'&&fragmentIndex>0){fragmentIndex--;detail()}if(b.dataset.act==='translation'){mode=mode==='hand'?'normal':'hand';safeStorage.setItem('dli-correspondence-translation',mode);detail()}if(b.dataset.act==='fullscreen'){const shell=document.querySelector('.excerpt-shell');if(document.fullscreenElement)document.exitFullscreen();else shell.requestFullscreen?.()}});
document.addEventListener('keydown',e=>{if(!item)return;if(e.key==='ArrowRight'&&fragmentIndex<moments.length-1){fragmentIndex++;detail()}if(e.key==='ArrowLeft'&&fragmentIndex>0){fragmentIndex--;detail()}});
document.addEventListener('fullscreenchange',()=>{const b=document.querySelector('.correspondence-fullscreen');if(b)b.textContent=document.fullscreenElement?'Quitter le plein écran':'Plein écran'});
if(item) detail(); else catalog();

}
