const $ = (q, base = document) => base.querySelector(q);
const $$ = (q, base = document) => [...base.querySelectorAll(q)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.remove('no-js');
const menu = $('.menu-toggle');
const nav = $('#main-nav');
function closeMenu(focus = false) { const open=menu?.getAttribute('aria-expanded')==='true'; menu?.setAttribute('aria-expanded','false'); nav?.classList.remove('open'); if(focus&&open)menu.focus(); }
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});
$$('a', nav || document.createElement('div')).forEach(a=>a.addEventListener('click',()=>closeMenu()));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu(true);});
document.addEventListener('click',e=>{if(nav&&!nav.contains(e.target)&&!menu.contains(e.target))closeMenu();});
matchMedia('(min-width:701px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
if($('#year'))$('#year').textContent=new Date().getFullYear();

// Native scrolling remains in control. Progress is a passive enhancement.
let scrollQueued=false;
function updateProgress(){scrollQueued=false;const height=document.documentElement.scrollHeight-innerHeight;const ratio=height>0?scrollY/height:0;const progress=$('.reading-progress i');if(progress)progress.style.transform=`scaleX(${ratio})`;if(scrollLinked&&film){const hero=$('#home');const range=Math.max(1,hero.offsetHeight-innerHeight*.35);film.seek(Math.min(24,Math.max(0,scrollY/range*24)));}}
addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(updateProgress);}},{passive:true});

// All professional copy is visible without observation or JavaScript.
if('IntersectionObserver'in window&&!reduced.matches){const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}},{threshold:.1});$$('.reveal').forEach(e=>observer.observe(e));}

const platforms=$$('#tech-grid [data-category]');
const filters=$$('[data-tech]');
platforms.forEach(button=>{button.setAttribute('aria-pressed','false');button.addEventListener('click',()=>{platforms.forEach(p=>{p.classList.toggle('selected',p===button);p.setAttribute('aria-pressed',String(p===button));});$('#tech-name').textContent=$('strong',button).textContent;$('#tech-description').textContent=button.dataset.description;});});
filters.forEach(button=>button.addEventListener('click',()=>{filters.forEach(f=>{f.classList.toggle('active',f===button);f.setAttribute('aria-pressed',String(f===button));});platforms.forEach(p=>{p.hidden=button.dataset.tech!=='all'&&p.dataset.category!==button.dataset.tech;if(p.hidden){p.classList.remove('selected');p.setAttribute('aria-pressed','false');}});$('#tech-name').textContent='Technology-independent expertise.';$('#tech-description').textContent='Select a platform to explore its role in the workflow.';}));

// The inquiry is composed locally and handed to the visitor's mail application.
$('#inquiry-form')?.addEventListener('submit',event=>{event.preventDefault();const organization=$('#organization').value.trim();const challenge=$('#challenge').value.trim();const body=`Hello Aseef,\n\nOrganization: ${organization}\nHealthcare services: ${$('#service-type').value}\nCurrent challenge and desired support: ${challenge}\nPreferred contact method: ${$('#contact-method').value}\n\n`;const mailto=`mailto:saiyad.aseef@gmail.com?subject=${encodeURIComponent('Revenue cycle consulting inquiry')}&body=${encodeURIComponent(body)}`;const status=$('#inquiry-status');status.replaceChildren(document.createTextNode('Your email draft is ready. Review it in your email app before sending. '));const link=document.createElement('a');link.href=mailto;link.textContent='Open the draft again';link.style.textDecoration='underline';status.append(link);location.href=mailto;});

// Original procedural film, loaded only near its viewport. No external renderer.
let film=null,playing=false,scrollLinked=false,initializing=null;
const stage=$('#film-stage'),canvas=$('#brand-canvas');
const chapterNames=['Fragmentation','Investigation','Intelligence','Resolution','Prevention','Identity'];
const playButton=$('#film-play'),seek=$('#film-seek');
async function initializeFilm(){if(film)return film;if(initializing)return initializing;initializing=(async()=>{try{const {mountFilm}=await import('./film/film.js');film=mountFilm(canvas,{onChapter:(chapter)=>{const index=typeof chapter==='number'?chapter:chapter?.index;$('#film-chapter').textContent=typeof chapter==='string'?chapter:chapterNames[index??0];},onTime:(seconds)=>{const time=typeof seconds==='number'?seconds:seconds?.time||0;seek.value=String(time);$('#film-time').textContent=`${String(Math.floor(time)).padStart(2,'0')} / 24 s`;},onState:(state)=>{playing=state==='playing'||state?.playing===true;playButton.textContent=playing?'Pause film':'Play film';}});film.seek(18.4);stage.classList.add('is-ready');return film;}catch{playButton.textContent='Open film player';playButton.addEventListener('click',()=>{location.href='film.html';},{once:true});return null;}})();return initializing;}
async function playFilm(restart=false){const firstPlay=!film;const f=await initializeFilm();if(!f)return;scrollLinked=false;$('#film-scroll').setAttribute('aria-pressed','false');if(restart||firstPlay)f.seek(0);f.play();playing=true;playButton.textContent='Pause film';}
playButton?.addEventListener('click',async()=>{if(playing){film?.pause();playing=false;playButton.textContent='Play film';}else await playFilm();});
$('#film-replay')?.addEventListener('click',()=>playFilm(true));
seek?.addEventListener('input',async()=>{const requestedTime=Number(seek.value);const f=await initializeFilm();if(f){f.pause();playing=false;playButton.textContent='Play film';f.seek(requestedTime);}});
$('#film-scroll')?.addEventListener('click',async()=>{const f=await initializeFilm();if(!f)return;scrollLinked=!scrollLinked;$('#film-scroll').setAttribute('aria-pressed',String(scrollLinked));f.pause();playing=false;playButton.textContent='Play film';if(scrollLinked)updateProgress();});
if(stage&&'IntersectionObserver'in window){const observer=new IntersectionObserver(async entries=>{const entry=entries[0];if(entry.isIntersecting){if(!film&&!reduced.matches&&innerWidth>700){await playFilm(true);}}else{film?.pause();playing=false;playButton.textContent='Play film';}},{threshold:.12});observer.observe(stage);}
document.addEventListener('visibilitychange',()=>{if(document.hidden){film?.pause();playing=false;if(playButton)playButton.textContent='Play film';}});
reduced.addEventListener('change',event=>{if(event.matches){film?.pause();playing=false;scrollLinked=false;playButton.textContent='Play film';$('#film-scroll').setAttribute('aria-pressed','false');}});
addEventListener('pagehide',event=>{if(event.persisted)film?.pause();else film?.destroy();});




