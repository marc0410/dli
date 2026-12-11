/* eslint @typescript-eslint/ban-ts-comment: off -- tracked legacy migration boundary */
// @ts-nocheck -- Legacy DOM templates need their React conversion before strict typing.
import {safeStorage} from './storage';

export function initialize(main: HTMLElement) {
const books={
  'wuthering-heights':{title:'Wuthering Heights',author:'Emily Brontë',year:1847,theme:'Amour obsessionnel et destructeur',file:'books/wuthering-heights.txt',source:'https://www.gutenberg.org/ebooks/768'},
  'the-great-gatsby':{title:'The Great Gatsby',author:'F. Scott Fitzgerald',year:1925,theme:'Amour perdu et obsession du passé',file:'books/the-great-gatsby.txt',source:'https://www.gutenberg.org/ebooks/64317'},
  'jane-eyre':{title:'Jane Eyre',author:'Charlotte Brontë',year:1847,theme:'Passion et dignité personnelle',file:'books/jane-eyre.txt',source:'https://www.gutenberg.org/ebooks/1260'},
  'persuasion':{title:'Persuasion',author:'Jane Austen',year:1817,theme:'Amour perdu et seconde chance',file:'books/persuasion.txt',source:'https://www.gutenberg.org/ebooks/105'},
  'the-age-of-innocence':{title:'The Age of Innocence',author:'Edith Wharton',year:1920,theme:'Renoncement et amour impossible',file:'books/the-age-of-innocence.txt',source:'https://www.gutenberg.org/ebooks/541'}
};
const params=new URLSearchParams(location.search),slug=params.get('book')||'wuthering-heights',book=books[slug];
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storageKey='dli-classic-'+slug;
const notebookKey='dli-classic-notebook-v1',translationKey='dli-classic-translations-v1';
let state={chapter:0,size:27};
try{state={...state,...JSON.parse(safeStorage.getItem(storageKey)||'{}')}}catch{}
let translationsVisible=safeStorage.getItem('dli-classic-translations-visible')==='true';
let notebook=[];try{notebook=JSON.parse(safeStorage.getItem(notebookKey)||'[]')}catch{}
let translationCache={};try{translationCache=JSON.parse(safeStorage.getItem(translationKey)||'{}')}catch{}
let chapters=[];
function clean(raw){
  let text=raw.replace(/\r/g,'');
  const start=text.search(/\*\*\* START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK/i),end=text.search(/\*\*\* END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK/i);
  if(start>=0)text=text.slice(text.indexOf('\n',start)+1);
  if(end>=0)text=text.slice(0,end);
  return text.trim();
}
function parse(text){
  const lines=clean(text).split('\n');
  const found=[];
  for(let i=0;i<lines.length;i++){
    const t=lines[i].trim();
    if(/^CHAPTER\s+(?:[IVXLCDM]+|\d+)(?:\.|\s|$)/i.test(t))found.push(i);
  }
  if(!found.length)return [{title:'The Book',text:clean(text)}];
  return found.map((start,index)=>{
    const stop=found[index+1]??lines.length;
    const title=lines[start].trim().replace(/\s+/g,' ');
    return {title,text:lines.slice(start+1,stop).join('\n').trim()};
  });
}
function paragraphs(text){
  return text.split(/\n\s*\n/).map(p=>p.replace(/\n+/g,' ').replace(/\s+/g,' ').trim()).filter(Boolean).map((p,i)=>{const id=`p-${state.chapter}-${i}`,fr=translationCache[`${slug}:${state.chapter}:${i}`];return `<div class="classic-paragraph"><p data-paragraph="${id}" lang="en">${escape(p)}</p><button class="classic-translate" data-translate="${id}" data-index="${i}" aria-label="Traduire ce paragraphe en français">Traduire</button>${fr?`<p class="classic-translation ${translationsVisible?'':'is-hidden'}" lang="fr">${escape(fr)}</p>`:''}</div>`}).join('');
}
function save(){try{safeStorage.setItem(storageKey,JSON.stringify(state))}catch{}}
function saveNotebook(){try{safeStorage.setItem(notebookKey,JSON.stringify(notebook))}catch{}}
function saveTranslations(){try{safeStorage.setItem(translationKey,JSON.stringify(translationCache))}catch{}}
function render(){
  const chapter=chapters[state.chapter],percent=Math.round((state.chapter+1)*100/chapters.length);
  document.title=`${book.title} — DLI`;
  main.innerHTML=`<div class="classic-shell"><div class="classic-toolbar"><div><a class="tag-button" href="fiction.html#catalog">Collection</a><button class="tag-button" data-act="contents">Sommaire</button><span>${state.chapter+1} / ${chapters.length}</span></div><div class="classic-tools"><button class="tag-button" data-act="notebook">Carnet · ${notebook.length}</button><button class="tag-button" data-act="translations" aria-pressed="${translationsVisible}">Traductions ${translationsVisible?'visibles':'masquées'}</button><button class="tag-button" data-act="smaller" aria-label="Réduire le texte">A−</button><button class="tag-button" data-act="larger" aria-label="Agrandir le texte">A+</button><button class="tag-button classic-fullscreen" data-act="fullscreen">Plein écran</button></div><progress max="100" value="${percent}" aria-label="Progression"></progress></div><article class="classic-content" style="--classic-size:${state.size}px"><header><p class="eyebrow">${escape(book.author)} · ${book.year}</p><h1>${escape(book.title)}</h1><p class="classic-theme">${escape(book.theme)}</p><span class="fleur" aria-hidden="true">❧</span><p class="chapter-kicker">Chapter ${state.chapter+1}</p><h2>${escape(chapter.title)}</h2><p class="classic-hint">Sélectionnez un mot ou une phrase pour l’enregistrer ou l’annoter. Les traductions se demandent paragraphe par paragraphe et restent masquables.</p></header><div class="classic-prose" lang="en">${paragraphs(chapter.text)}</div><footer><button class="button secondary" data-act="prev" ${state.chapter===0?'disabled':''}>Chapitre précédent</button><button class="button" data-act="next" ${state.chapter===chapters.length-1?'disabled':''}>Chapitre suivant</button><a href="${book.source}" target="_blank" rel="noopener">Source Project Gutenberg</a><small class="classic-translation-note">Traduction automatique en ligne · quota gratuit limité à 5 000 caractères par jour.</small></footer></article><div class="classic-selection" hidden><span></span><button data-save-selection="word">Garder le mot</button><button data-save-selection="phrase">Garder la phrase</button><button data-save-selection="annotate">Annoter</button></div></div>`;
  document.querySelectorAll('.classic-translation').forEach(el=>el.classList.toggle('is-hidden',!translationsVisible));
  scrollTo({top:0,behavior:'instant'});
}
function contents(){
  const dialog=document.createElement('dialog');dialog.className='classic-dialog';dialog.innerHTML=`<div><button class="dialog-x" aria-label="Fermer"><iconsax-icon name="close-circle" type="linear" size="20" aria-hidden="true"></iconsax-icon></button><p class="eyebrow">${escape(book.title)}</p><h2>Sommaire</h2><nav>${chapters.map((c,i)=>`<button data-chapter="${i}" ${i===state.chapter?'aria-current="page"':''}><span>${String(i+1).padStart(2,'0')}</span>${escape(c.title)}</button>`).join('')}</nav></div>`;document.body.append(dialog);dialog.showModal();dialog.querySelector('.dialog-x').onclick=()=>dialog.close();dialog.onclick=e=>{const b=e.target.closest('[data-chapter]');if(!b)return;state.chapter=+b.dataset.chapter;save();dialog.close();render()};dialog.onclose=()=>dialog.remove();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const act=b.dataset.act;if(act==='contents')contents();if(act==='prev'&&state.chapter>0){state.chapter--;save();render()}if(act==='next'&&state.chapter<chapters.length-1){state.chapter++;save();render()}if(act==='smaller'){state.size=Math.max(20,state.size-2);save();render()}if(act==='larger'){state.size=Math.min(42,state.size+2);save();render()}if(act==='fullscreen'){const shell=document.querySelector('.classic-shell');if(document.fullscreenElement)document.exitFullscreen();else shell.requestFullscreen?.()}});
document.addEventListener('click',async e=>{
  const translate=e.target.closest('[data-translate]');if(translate){await translateParagraph(translate);return}
  const choice=e.target.closest('[data-save-selection]');if(choice){saveSelection(choice.dataset.saveSelection);return}
  const act=e.target.closest('[data-act]')?.dataset.act;
  if(act==='translations'){translationsVisible=!translationsVisible;safeStorage.setItem('dli-classic-translations-visible',String(translationsVisible));document.querySelectorAll('.classic-translation').forEach(el=>el.classList.toggle('is-hidden',!translationsVisible));const b=document.querySelector('[data-act="translations"]');b.textContent=`Traductions ${translationsVisible?'visibles':'masquées'}`;b.setAttribute('aria-pressed',String(translationsVisible));return}
  if(act==='notebook'){showNotebook();return}
});
document.addEventListener('selectionchange',()=>{const sel=getSelection(),text=sel?.toString().trim(),range=sel?.rangeCount?sel.getRangeAt(0):null,host=range?.commonAncestorContainer?.parentElement?.closest?.('.classic-prose');const menu=document.querySelector('.classic-selection');if(!menu)return;if(!text||!host){menu.hidden=true;return}const rect=range.getBoundingClientRect();menu.querySelector('span').textContent=text.length>60?text.slice(0,57)+'…':text;menu.style.left=`${Math.max(10,Math.min(innerWidth-300,rect.left))}px`;menu.style.top=`${Math.min(innerHeight-70,rect.bottom+8)}px`;menu.hidden=false;menu.dataset.text=text;menu.dataset.chapter=String(state.chapter);});
function saveSelection(kind){const menu=document.querySelector('.classic-selection'),quote=menu?.dataset.text;if(!quote)return;const entry={id:crypto.randomUUID?.()||String(Date.now()),book:slug,title:book.title,chapter:+menu.dataset.chapter+1,kind,quote,note:'',createdAt:new Date().toISOString()};if(kind==='annotate'){const dialog=document.createElement('dialog');dialog.className='classic-dialog';dialog.innerHTML=`<div><button class="dialog-x" aria-label="Fermer"><iconsax-icon name="close-circle" type="linear" size="20" aria-hidden="true"></iconsax-icon></button><p class="eyebrow">${escape(book.title)} · Chapter ${entry.chapter}</p><h2>Votre annotation</h2><blockquote class="saved-quote">${escape(quote)}</blockquote><label class="field">Votre note<textarea rows="5" maxlength="2000" placeholder="Pourquoi voulez-vous garder ce passage ?"></textarea></label><div class="actions"><button class="button" data-save-note>Enregistrer</button></div></div>`;document.body.append(dialog);dialog.showModal();dialog.querySelector('.dialog-x').onclick=()=>dialog.close();dialog.querySelector('[data-save-note]').onclick=()=>{entry.note=dialog.querySelector('textarea').value.trim();entry.kind='annotation';notebook.push(entry);saveNotebook();dialog.close();render()};dialog.onclose=()=>dialog.remove();}else{notebook.push(entry);saveNotebook();render()}if(menu)menu.hidden=true;}
function showNotebook(){const dialog=document.createElement('dialog');dialog.className='classic-dialog';dialog.innerHTML=`<div><button class="dialog-x" aria-label="Fermer"><iconsax-icon name="close-circle" type="linear" size="20" aria-hidden="true"></iconsax-icon></button><p class="eyebrow">Votre carnet de lecture</p><h2>Passages sauvegardés</h2>${notebook.length?`<div class="classic-saved-list">${[...notebook].reverse().map(e=>`<article><p class="eyebrow">${escape(e.title)} · Chapter ${e.chapter} · ${e.kind==='word'?'Mot':e.kind==='phrase'?'Phrase':'Annotation'}</p><blockquote lang="en">${escape(e.quote)}</blockquote>${e.note?`<p>${escape(e.note)}</p>`:''}<button class="text-button" data-delete-saved="${escape(e.id)}">Supprimer</button></article>`).join('')}</div>`:'<p class="muted">Votre carnet est vide. Sélectionnez un mot ou une phrase dans le texte pour l’ajouter.</p>'}</div>`;document.body.append(dialog);dialog.showModal();dialog.querySelector('.dialog-x').onclick=()=>dialog.close();dialog.onclick=e=>{const b=e.target.closest('[data-delete-saved]');if(!b)return;notebook=notebook.filter(n=>n.id!==b.dataset.deleteSaved);saveNotebook();dialog.close();render();showNotebook()};dialog.onclose=()=>dialog.remove();}
function sentenceChunks(text){const sentences=text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[text],chunks=[];for(let s of sentences){s=s.trim();while(new TextEncoder().encode(s).length>470){let cut=s.lastIndexOf(' ',430);if(cut<1)cut=430;chunks.push(s.slice(0,cut));s=s.slice(cut).trim()}if(s)chunks.push(s)}return chunks;}
async function translateParagraph(button){const index=+button.dataset.index,key=`${slug}:${state.chapter}:${index}`,node=document.querySelector(`[data-paragraph="${button.dataset.translate}"]`),text=node?.textContent.trim();if(!text)return;button.disabled=true;button.textContent='Traduction…';try{const parts=sentenceChunks(text),out=[];for(const part of parts){const url=new URL('https://api.mymemory.translated.net/get');url.searchParams.set('q',part);url.searchParams.set('langpair','en|fr');const response=await fetch(url);if(!response.ok)throw new Error('Service indisponible');const data=await response.json();if(!data.responseData?.translatedText)throw new Error('Traduction indisponible');out.push(data.responseData.translatedText)}translationCache[key]=out.join(' ');saveTranslations();translationsVisible=true;render()}catch{button.disabled=false;button.textContent='Réessayer';button.title='Service temporairement indisponible ou quota quotidien atteint.'}}
document.addEventListener('fullscreenchange',()=>{const b=document.querySelector('.classic-fullscreen');if(b)b.textContent=document.fullscreenElement?'Quitter le plein écran':'Plein écran'});
if(!book){main.innerHTML='<section class="section-page"><h1>Roman introuvable</h1><a href="fiction.html#catalog">Retour à la collection</a></section>'}else fetch(book.file).then(r=>r.text()).then(text=>{chapters=parse(text);state.chapter=Math.min(state.chapter,chapters.length-1);render()}).catch(()=>{main.innerHTML='<section class="section-page"><h1>Le texte ne peut pas être ouvert.</h1><a href="fiction.html#catalog">Retour à la collection</a></section>'});

}
