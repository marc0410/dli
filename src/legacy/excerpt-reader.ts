/* eslint @typescript-eslint/ban-ts-comment: off -- tracked legacy migration boundary */
// @ts-nocheck -- Legacy DOM templates need their React conversion before strict typing.
import {safeStorage} from './storage';
import {journeys} from './fiction-journeys';

export function initialize(main: HTMLElement) {
const works={
  'atonement':{title:'Atonement',author:'Ian McEwan',year:2001,theme:'Amour brisé et regrets éternels',
    fragments:[['How can a novelist achieve atonement','Comment une romancière peut-elle obtenir le pardon ?'],['with her absolute power of deciding outcomes','avec son pouvoir absolu de décider des issues'],['she is also God?','est-elle aussi Dieu ?']],
    easy:'Briony can change the ending of her story, but she cannot change the real past. Writing gives her power, not forgiveness.',
    note:'Briony découvre que la fiction peut offrir une fin, mais pas effacer le mal qu’elle a causé.',
    words:[['can','pouvoir','I can try again.'],['change','changer','People can change.'],['past','passé','We cannot change the past.'],['story','histoire','Tell me your story.']],
    source:'https://www.yorknotes.com/alevel/english-literature/atonement-2017/study/critical-quotations/02000000_critical-quotations'},
  'normal-people':{title:'Normal People',author:'Sally Rooney',year:2018,theme:'Attachement, séparation et incompréhension',
    fragments:[['Oh, hey.','Oh, salut.'],['Come on in.','Entre.'],['The intensity of the privacy between them is very severe.','L’intensité de leur intimité devient presque insoutenable.']],
    easy:'Connell and Marianne say very little. Their silence shows a strong connection that neither of them knows how to explain.',
    note:'Chez eux, les mots les plus simples cachent toujours ce qu’ils n’arrivent pas à se dire.',
    words:[['say','dire','Say what you feel.'],['between','entre','Something changed between us.'],['very','très','It is very hard.'],['know','savoir','I do not know why.']],
    source:'https://thebookerprizes.com/the-booker-library/features/an-extract-from-normal-people-by-sally-rooney'},
  'the-end-of-the-affair':{title:'The End of the Affair',author:'Graham Greene',year:1951,theme:'Rupture, jalousie et obsession',
    fragments:[['I want ordinary','Je veux un amour ordinaire'],['corrupt human love.','humain, imparfait.'],['What do we do in the desert if we lose each other?','Que faisons-nous dans le désert si nous nous perdons ?']],
    easy:'Sarah does not want a perfect love. She wants a human love. Without it, the world feels empty, like a desert.',
    note:'La perte de l’autre transforme ici le monde entier en un lieu vide où l’on ne sait plus vivre.',
    words:[['want','vouloir','I want you to stay.'],['love','amour / aimer','I still love you.'],['lose','perdre','I do not want to lose you.'],['each other','l’un l’autre','We need each other.']],
    source:'https://bpb-us-e1.wpmucdn.com/blogs.massart.edu/dist/7/2343/files/2021/03/greene_-_end_of_the_affair.pdf'},
  'the-notebook':{title:'The Notebook',author:'Nicholas Sparks',year:1996,theme:'Amour inconditionnel',
    fragments:[["I’ve loved another",'J’ai aimé une personne'],['with all my heart and soul,','de tout mon cœur et de toute mon âme,'],['and to me, this has always been enough.','et pour moi, cela a toujours suffi.']],
    easy:'Noah does not measure his life by success or money. Loving Allie completely is enough to give his life meaning.',
    note:'Toute une vie est résumée par une seule certitude : avoir aimé entièrement.',
    words:[['always','toujours','I will always remember.'],['heart','cœur','You broke my heart.'],['enough','assez / suffisant','Love was not enough.'],['another','un autre','She chose another life.']],
    source:'https://nicholassparks.com/wp-content/uploads/2022/09/excerpt-1.1996.10-the-notebook.pdf'},
  'one-day':{title:'One Day',author:'David Nicholls',year:2009,theme:'Amour et mauvais timing',
    fragments:[['I can imagine','Je peux t’imaginer'],['you','toi'],['at forty.','à quarante ans.']],
    easy:'Emma already sees Dexter in her future. They have only one day together, but she imagines many years.',
    note:'Une phrase minuscule ouvre un avenir immense qu’ils passeront pourtant des années à manquer.',
    words:[['imagine','imaginer','Imagine us in ten years.'],['you','toi / vous','I still think about you.'],['at','à','We met at twenty.'],['future','avenir','I saw a future with you.']],
    source:'https://www.hodder.co.uk/titles/david-nicholls/one-day/9781848949768/'},
  'the-english-patient':{title:'The English Patient',author:'Michael Ondaatje',year:1992,theme:'Passion interdite et tragédie',
    fragments:[['When you leave me,','Quand tu me quitteras,'],['forget','oublie'],['me.','moi.']],
    easy:'He asks to be forgotten, but the request proves how deeply he wants to be remembered. Love and loss are inside the same sentence.',
    note:'Demander l’oubli devient ici la manière la plus douloureuse de supplier l’autre de se souvenir.',
    words:[['when','quand','Call me when you arrive.'],['leave','partir / quitter','Please do not leave.'],['forget','oublier','I cannot forget you.'],['me','moi','Stay with me.']],
    source:'https://www.litcharts.com/lit/the-english-patient/themes/love'},
  'call-me-by-your-name':{title:'Call Me by Your Name',author:'André Aciman',year:2007,theme:'Premier amour et nostalgie',
    fragments:[['It is the first thing I remember about him,','C’est la première chose dont je me souviens de lui,'],['and I can hear it still','et je l’entends encore'],['today.','aujourd’hui.']],
    easy:'A small word from Oliver stays in Elio’s memory for years. The love begins inside a sound that already feels like goodbye.',
    note:'Avant même l’histoire, un simple mot devient un souvenir qui survivra à tout le reste.',
    words:[['first','premier','It was my first love.'],['remember','se souvenir','I remember that summer.'],['hear','entendre','I can still hear your voice.'],['today','aujourd’hui','I miss you today.']],
    source:'https://us.macmillan.com/books/9780374707729/callmebyyourname/'},
  'me-before-you':{title:'Me Before You',author:'Jojo Moyes',year:2012,theme:'Amour et impuissance',
    fragments:[['This is awful.','C’est affreux.'],['He hates','Il me déteste.'],['me.','Moi.']],
    easy:'Lou thinks Will hates her. Their first connection is uncomfortable, but this difficult beginning will change both of them.',
    note:'Avant la tendresse, il y a la gêne, le rejet et l’impression que rien ne pourra commencer.',
    words:[['this','ceci / ça','This is not easy.'],['hate','détester','I hate goodbyes.'],['think','penser','I think about you.'],['change','changer','You changed my life.']],
    source:'https://penguinblogposts.wordpress.com/2015/07/30/extract-me-before-you-jojo-moyes/'},
  'the-time-travelers-wife':{title:'The Time Traveler’s Wife',author:'Audrey Niffenegger',year:2003,theme:'Amour confronté à l’absence',
    fragments:[["It’s hard being left behind.",'C’est difficile d’être laissée derrière.'],['I wait for Henry.','J’attends Henry.'],['Why is love intensified by absence?','Pourquoi l’absence rend-elle l’amour plus intense ?']],
    easy:'Henry disappears through time. Clare stays and waits. Their love becomes stronger because she never knows when he will return.',
    note:'Le voyage dans le temps devient une image très simple : aimer quelqu’un qui disparaît sans cesse.',
    words:[['wait','attendre','I will wait for you.'],['hard','difficile','It is hard without you.'],['behind','derrière','Do not leave me behind.'],['return','revenir','Will you return?']],
    source:'https://www.readinggroupguides.com/reviews/the-time-travelers-wife/excerpt'},
  'never-let-me-go':{title:'Never Let Me Go',author:'Kazuo Ishiguro',year:2005,theme:'Amour, mémoire et destin imposé',
    fragments:[['One day,','Un jour,'],['maybe not so long from now,','peut-être pas si lointain,'],["you’ll get to know how it feels.",'tu découvriras ce que cela fait.']],
    easy:'The children feel that a difficult truth is waiting for them. They do not understand it yet, but it is already shaping their lives.',
    note:'La menace est dite doucement, comme un secret d’enfance — et cette douceur la rend dévastatrice.',
    words:[['day','jour','One day, I will tell you.'],['maybe','peut-être','Maybe we were too young.'],['know','savoir','You already know.'],['feel','ressentir','I know how you feel.']],
    source:'https://www.faber.co.uk/journal/never-let-me-go-by-kazuo-ishiguro-a-study-guide/'}
};

const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const params=new URLSearchParams(location.search),slug=params.get('book')||'atonement',work=works[slug];
const moments=work?[{kind:'quote',title:'Citation authentique',en:work.fragments.map(x=>x[0]).join(' '),fr:work.fragments.map(x=>x[1]).join(' '),source:true},...(journeys[slug]||[]).flatMap(([title,en,fr,pulse,pulseFr])=>[{kind:'scene',title,en,fr},{kind:'pulse',title:'Écho émotionnel',en:pulse,fr:pulseFr}])]:[];
let mode=safeStorage.getItem('dli-excerpt-translation')||'hand';
let fragmentIndex=Math.max(0,Math.min((moments.length||1)-1,Number(params.get('piece')||1)-1));
function rememberPiece(){const url=new URL(location.href);url.searchParams.set('piece',fragmentIndex+1);history.replaceState({},'',url)}
function render(){
  if(!work){main.innerHTML='<section class="section-page"><h1>Roman introuvable</h1><a href="fiction.html#catalog">Retour à la collection</a></section>';return}
  document.title=`${work.title} — DLI`;
  const keys=Object.keys(works),index=keys.indexOf(slug),next=keys[(index+1)%keys.length],moment=moments[fragmentIndex],last=fragmentIndex===moments.length-1;
  main.innerHTML=`<div class="excerpt-shell"><div class="excerpt-toolbar"><a class="tag-button" href="fiction.html#catalog">Collection</a><div><button class="tag-button" data-act="random-fragment">Au hasard</button><button class="tag-button" data-act="translation">${mode==='hand'?'Manuscrite':'Classique'}</button><button class="tag-button excerpt-fullscreen" data-act="fullscreen">Plein écran</button></div></div><article class="excerpt-content"><header><p class="eyebrow">${escape(work.author)} · ${work.year}</p><h1 lang="en">${escape(work.title)}</h1><p class="excerpt-theme">${escape(work.theme)}</p><div class="fragment-progress" aria-label="Moment ${fragmentIndex+1} sur ${moments.length}"><strong>Moment ${fragmentIndex+1} / ${moments.length}</strong><span>${moments.map((_,i)=>`<i class="${i===fragmentIndex?'active':''}"></i>`).join('')}</span></div></header><div class="fragment-sequence single" aria-live="polite"><section class="fragment-card current ${moment.kind}" style="--fragment:0"><span>${String(fragmentIndex+1).padStart(2,'0')}</span><div><p class="moment-kind">${escape(moment.title)}${moment.kind==='quote'?' · mots de l’auteur':' · narration DLI'}</p><blockquote lang="en">${escape(moment.en)}</blockquote><p class="fragment-fr ${mode==='hand'?'hand':''}">${escape(moment.fr)}</p></div></section></div><nav class="fragment-nav" aria-label="Navigation entre les moments"><button class="button secondary" data-act="previous-fragment" ${fragmentIndex===0?'disabled':''}>Moment précédent</button>${last?`<a class="button" href="excerpt.html?book=${next}">Roman suivant</a>`:`<button class="button" data-act="next-fragment">Moment suivant</button>`}</nav><section class="easy-reading"><p class="eyebrow">Understand the story · English A2</p><p lang="en">${escape(work.easy)}</p><details><summary>Comprendre en français</summary><p>${escape(work.note)}</p></details></section><section class="excerpt-language"><p class="eyebrow">Essential words · à réutiliser</p><div>${work.words.map(([word,translation,example])=>`<article><strong lang="en">${escape(word)}</strong><span>${escape(translation)}</span><small lang="en">${escape(example)}</small></article>`).join('')}</div></section><footer><a href="${work.source}" target="_blank" rel="noopener">Source de la citation authentique</a><span>Les autres moments sont des narrations originales DLI.</span></footer></article></div>`;
  rememberPiece();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;if(b.dataset.act==='random-fragment'){let pick=fragmentIndex;while(moments.length>1&&pick===fragmentIndex)pick=Math.floor(Math.random()*moments.length);fragmentIndex=pick;render()}if(b.dataset.act==='next-fragment'&&fragmentIndex<moments.length-1){fragmentIndex++;render()}if(b.dataset.act==='previous-fragment'&&fragmentIndex>0){fragmentIndex--;render()}if(b.dataset.act==='translation'){mode=mode==='hand'?'normal':'hand';safeStorage.setItem('dli-excerpt-translation',mode);render()}if(b.dataset.act==='fullscreen'){const shell=document.querySelector('.excerpt-shell');if(document.fullscreenElement)document.exitFullscreen();else shell.requestFullscreen?.()}});
document.addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&fragmentIndex<moments.length-1){fragmentIndex++;render()}if(e.key==='ArrowLeft'&&fragmentIndex>0){fragmentIndex--;render()}});
document.addEventListener('fullscreenchange',()=>{const b=document.querySelector('.excerpt-fullscreen');if(b)b.textContent=document.fullscreenElement?'Quitter le plein écran':'Plein écran'});
render();

}
