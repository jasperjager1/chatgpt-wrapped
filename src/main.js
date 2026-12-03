import { readExport } from './import-data.js';
import {analyze,yearsOf,demo,contextPreview} from './analyze.js';
import './style.css';
let stats={...demo},chats=null,index=0,playing=false,timer=null,view='home',loadId=0;
const app=document.querySelector('#app');
const fmt=n=>n==null?'Unavailable':new Intl.NumberFormat('en-US').format(n);
const reportYears=()=>[...new Set([new Date().getFullYear(), ...yearsOf(chats)])].sort((a,b)=>b-a);
const icon=`<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 2v28M2 16h28M6 6l20 20M6 26L26 6" stroke="currentColor" stroke-width="5"/></svg>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const source=()=>stats.source==='demo'?'DEMO · FICTIONAL DATA':stats.source==='preview'?'PREVIEW · PROJECT CONTEXT ONLY':'YOUR IMPORT · LOCAL DATA';
function shell(body){app.innerHTML=`<header><a href="#" class="brand" aria-label="Wrapped home">${icon}<span>wrapped</span><span class="for">for ChatGPT</span></a><nav><button data-action="method">How it works ↗</button><span class="nav-year">THE ${new Date().getFullYear()} EDITION</span><button class="import-small" data-action="import">Import your chats <span>↗</span></button></nav></header>${body}<input id="file" type="file" multiple accept=".json,.zip,application/json,application/zip" hidden><div id="toast" role="status" aria-live="polite"></div><footer><span>YOUR PROMPTS. YOUR PLOT TWIST.</span><span>Independent project. Not affiliated with OpenAI or Spotify.</span><button data-action="clear">Clear imported data ↗</button></footer>`;bind();}
function home(){view='home';stop();shell(`<main class="landing"><div class="eyebrow"><span class="live-dot"></span> YOU HAD QUESTIONS. A LOT OF THEM.</div><div class="hero-layout"><section class="hero-copy"><h1>Your year.<br>Your prompts.<br><em>Your lore.</em></h1><p>The big ideas. The tiny spirals. The “one last question”<br class="desktop"> that became 47. Meet your year in ChatGPT.</p><div class="cta-row"><button class="primary" data-action="${chats?'resume':'import'}">${chats?'Resume my Wrapped':'Get my Wrapped'} <span>↗</span></button><button class="text-button" data-action="demo">Take a peek <span>→</span></button></div><div class="privacy"><span>⌁</span> Just you and your data. Processed in your browser.</div></section><section class="art" aria-label="Illustrated demo Wrapped card"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="floating-pill">a little curious. a lot of tabs.</div><div class="wrapped-card"><div class="card-top"><span>YOUR ${new Date().getFullYear()}<br>IN CHATGPT</span>${icon}</div><div class="card-title">Curiosity<br>had a <i>year.</i></div><div class="star-art">✳</div><div class="card-bottom"><span>247 <small>CONVERSATIONS</small></span><span class="mini-tag">DEMO<br>EDITION ↗</span></div></div><span class="art-caption">THE RECAP YOU DIDN’T KNOW YOU NEEDED.</span><div class="spark spark-one">✦</div><div class="spark spark-two">✳</div></section></div><div class="feature-strip"><div><span>01 / THE RECEIPTS</span><h3>Every “quick question.”</h3><p>Conversations, prompts, and your peak hours.</p></div><div><span>02 / THE OBSESSIONS</span><h3>Your personal rabbit holes.</h3><p>The topics that kept you coming back.</p></div><div><span>03 / THE MAIN CHARACTER</span><h3>A very you kind of recap.</h3><p>Big stats. Small roasts. Zero judgment. Mostly.</p></div><button class="preview-link" data-action="preview">Preview with your own<br>project names ↗</button></div></main>`);}
function slides(){
 const top=stats.topics[0]?.name||'Uncharted territory';
 const privatePreview=stats.source==='preview';
 const chapters = [
 {theme:'lime',tag:'THE OPENING CREDITS',title:'You and AI.<br>A whole <i>thing.</i>',sub:'Some years have a soundtrack. Yours had a prompt history.',metric:stats.source==='preview'?'Your project mix':String(stats.year==='all'?'All time':stats.year),foot:'Let’s revisit the rabbit holes. ↓',art:'✳'},
 {theme:'purple',tag:'COUNTED FROM CHAT HISTORY',title:stats.year==='all'?'Every new chat.':`New chats<br><i>in ${esc(stats.year)}.</i>`,metric:fmt(stats.threads),label:'new chats in this period',sub:stats.source==='demo'?'Narrator: it was rarely just one.':'Counted from the conversations in your export.',foot:stats.source==='demo'?'Fictional demo data.':stats.year==='all'?'Includes chats without a usable creation date.':`Uses conversation creation dates in your local timezone. ${stats.undatedThreads ? fmt(stats.undatedThreads)+' undated chats appear under All time.' : 'Coverage depends on which chats are in your export.'}`,art:'↗'},
 {theme:'orange',tag:'02 / YOUR PERSONAL RABBIT HOLES',title:'You had<br><i>interests.</i>',sub:`Your leading theme: ${top}. A casual interest with a very full calendar.`,topics:true,foot:stats.source==='preview'?'Themes estimated from project names you entered.':'Themes estimated with keyword matches in your prompts. Topics can overlap.',art:'✦'},
 {theme:'blue',tag:'TOTAL CHATGPT TOKENS',title:'How many<br><i>tokens?</i>',label:'Exact account total unavailable',sub:'Your conversation export contains chat history. It does not provide a complete token ledger for your ChatGPT account.',foot:'An exact total needs account-level usage records.',art:'≋'},
 {theme:'ink',tag:'WEB + APP TIME',title:'How long<br><i>were you here?</i>',label:'Exact minutes unavailable',sub:'Message timestamps show when activity happened. Total time also needs recorded intervals across the website and app.',foot:'This export does not contain a complete record of foreground time.',art:'◷'},
 {theme:'pink',tag:'04 / YOUR PROMPT PERSONALITY',title:stats.peak===null?'Time is<br>a mystery.':stats.peak>=22||stats.peak<5?'The midnight<br><i>“what if.”</i>':'Curiosity<br>kept office hours.',metric:stats.peak===null?'No timestamp data':`${stats.peak===0?12:stats.peak>12?stats.peak-12:stats.peak}${stats.peak>=12?'pm':'am'}`,label:'busiest hour for prompts',sub:stats.peak===null?'Import chats with timestamps to discover your peak hour.':'Apparently, this is when your brain opens its 38th tab.',foot:'Based on user message timestamps in this browser’s local timezone.',art:'☾'},
 {theme:'acid',tag:'THE FOLLOW-UPS',title:'And another<br><i>thing.</i>',metric:fmt(stats.followUps),label:'follow-up prompts',sub:`${fmt(stats.messages)} visible messages in total. ${stats.averagePrompts==null?'':stats.averagePrompts.toFixed(1)+' prompts per chat in conversations you prompted.'}`,foot:'Every user text message after the first one in its conversation counts as a follow-up.',art:'↻'},
 {theme:'ink',tag:'THE MARATHON',title:'Some chats<br><i>had seasons.</i>',metric:fmt(stats.longestThread),label:'prompts in your deepest thread',sub:'At some point, this became a series.',foot:'Selected conversation branches and visible user text only.',art:'∞'},
 {theme:'orange',tag:'THE BUSIEST MONTH',title:'You were really<br><i>in your era.</i>',metric:stats.busiestMonth??'—',label:'your busiest month',sub:stats.busiestMonthCount==null?'Prompt timestamps are unavailable.':`${fmt(stats.busiestMonthCount)} prompts that month. Your busiest day of the week was ${stats.busiestWeekday}.`,foot:'Months and weekdays use the browser’s timezone.',art:'▦',smallMetric:true},
 {theme:'blue',tag:'THE STREAK',title:'Back at it.<br><i>Again.</i>',metric:fmt(stats.streak),label:'days in your longest prompt streak',sub:'The calendar says you made this a habit.',foot:'Consecutive local dates with at least one visible text prompt.',art:'⚡'},
 {theme:'purple',tag:'THE ESSAY',title:'You sent<br><i>the brief.</i>',metric:fmt(stats.longestWords),label:'words in your longest prompt',sub:`${fmt(stats.questionPrompts)} of your prompts contained a question mark. The rest still had opinions.`,foot:'Words are counted by whitespace. A question mark is a punctuation count.',art:'¶'},
 {theme:'cream',tag:'WITHOUT A SUBSCRIPTION',title:'What would<br><i>it cost?</i>',metric:'$0',label:'ChatGPT Free subscription fee',sub:'The exact cost of replicating your paid-plan usage is unavailable. ChatGPT Free has different limits and features, and API usage is billed separately.',foot:'The $0 figure is the Free plan fee.',art:'$'},
 {theme:'lime',tag:'THE FINAL RECEIPT',title:'Stay curious.<br><i>Get weirder.</i>',sub:'Same brain. Bigger rabbit holes. See you in the next chat.',summary:true,foot:'Your year in prompts. Independently wrapped.',art:'✳'}];
 return privatePreview ? [chapters[0], chapters[2]] : chapters;
}
function story(){view='story';const all=slides(),s=all[index];shell(`<main class="story-wrap"><div class="story-toolbar"><button data-action="home">← Back</button><span class="source-badge">${source()}</span>${chats&&stats.source==='import'?`<label class="year-label">Period <select id="year"><option value="all">All time</option>${reportYears().map(y=>`<option ${String(stats.year)===String(y)?'selected':''}>${y}</option>`).join('')}</select></label>`:'<span>YOUR YEAR, REPLAYED</span>'}</div><div class="progress" aria-label="Slide navigation">${all.map((_,i)=>`<button aria-label="Go to slide ${i+1}" aria-current="${i===index?'step':'false'}" data-slide="${i}" class="${i<index?'seen':i===index?(playing?'current ticking':'current'):''}"></button>`).join('')}</div><section class="story ${s.theme}" data-chapter="${index}" tabindex="0" aria-label="Slide ${index+1} of ${all.length}"><div class="slide-content"><div class="eyebrow">${s.tag}</div><h1>${s.title}</h1>${s.metric?`<div class="metric ${s.smallMetric?'metric-text':''}">${esc(s.metric)}</div>`:''}${s.label?`<div class="metric-label">${esc(s.label)}</div>`:''}<p class="slide-sub">${esc(s.sub)}</p>${s.topics?`<div class="topics">${stats.topics.length?stats.topics.slice(0,4).map((t,i)=>`<div><span>0${i+1}</span><strong>${esc(t.name)}</strong><div class="bar"><i style="width:${100*t.count/stats.topics[0].count}%"></i></div><small>${fmt(t.count)} ${stats.source==='preview'?'projects':'matches'}</small></div>`).join(''):'No topic keywords found. Your curiosity refuses to be categorized.'}</div>`:''}${s.summary?`<div class="summary-grid"><div><b>${fmt(stats.threads)}</b><span>chats</span></div><div><b>${fmt(stats.prompts)}</b><span>prompts</span></div><div><b>${fmt(stats.days)}</b><span>active days</span></div></div><button class="dark-button" data-action="download">Save my recap ↓</button>`:''}<div class="slide-note">${s.foot}</div></div><div class="slide-art" aria-hidden="true">${s.art}</div><span class="slide-brand">wrapped <small>for ChatGPT</small></span></section><div class="story-controls"><span>${String(index+1).padStart(2,'0')} <small>/ ${String(all.length).padStart(2,'0')}</small></span><span class="keyboard-hint">← → to explore · space to play or pause</span><div><button data-action="prev" aria-label="Previous slide" ${index===0?'disabled':''}>←</button><button data-action="play" aria-label="${playing?'Pause':'Play'} slideshow">${playing?'Ⅱ':'▷'}</button><button data-action="next" aria-label="Next slide" ${index===all.length-1?'disabled':''}>→</button></div></div></main>`);bindStoryGestures();if(chats&&stats.source==='import')document.querySelector('#year').value=stats.year;}
function showContextPreview() {
 const dialog = document.createElement('dialog');
 dialog.innerHTML = `<form><h2>Preview your project mix</h2><label>One project name per line<textarea required rows="5" maxlength="4000" placeholder="Python game\n3D printing ideas"></textarea></label><div class="cta-row"><button class="primary">See my preview</button><button type="button" data-close>Cancel</button></div></form>`;
 document.body.append(dialog);
 dialog.onclose = () => dialog.remove();
 dialog.querySelector('[data-close]').onclick = () => dialog.close();
 dialog.querySelector('form').onsubmit = event => {
  event.preventDefault();
  const names = dialog.querySelector('textarea').value.split(/\n/).map(name => name.trim()).filter(Boolean);
  if (!names.length) return;
  dialog.close();
  start(contextPreview(names));
 };
 dialog.showModal();
}

function bindStoryGestures() {
 const card = document.querySelector('.story');
 let touch;
 card.addEventListener('touchstart', event => {
  const point = event.changedTouches[0];
  touch = event.target.closest('button,input,select') ? null : point;
 }, {passive:true});
 card.addEventListener('touchend', event => {
  if (!touch) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - touch.clientX;
  const dy = end.clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(dy)) move(dx < 0 ? 1 : -1);
 }, {passive:true});
}

function stop(){playing=false;clearInterval(timer);}
function move(n){index=Math.max(0,Math.min(slides().length-1,index+n));if(index===slides().length-1)stop();story();}
function start(data){stop();stats={...data};index=0;story();}
function toast(msg){const el=document.querySelector('#toast');el.textContent=msg;el.classList.add('visible');setTimeout(()=>el?.classList.remove('visible'),7000);}
function method(){stop();const dialog=document.createElement('dialog');dialog.innerHTML=`<button class="close" aria-label="Close">×</button><div class="eyebrow">A LITTLE TRANSPARENCY</div><h2>Bring the chats.<br>We’ll bring the confetti.</h2><ol><li>Request a data export from <a href="https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data" target="_blank" rel="noreferrer">ChatGPT’s data controls</a>.</li><li>Choose the downloaded ZIP or the extracted <b>conversations JSON</b> files.</li><li>Explore your recap. Imported text stays in memory in this browser tab.</li></ol><h3>What the export can verify</h3><p>Thread and visible text-message counts come from the export. When available, the selected conversation branch is used; otherwise all exported nodes are counted. A year filter selects chats created in that year, including their messages. Topic matches are a simple keyword estimate. Hours use your browser’s timezone.</p><p>Exact account tokens and time spent on the web and app are unavailable from conversation history. ChatGPT Free has a $0 subscription fee with its own limits. Recreating paid-plan usage has no exact price in the export.</p><p>The demo uses fictional numbers. The optional project preview uses the project names you enter. No imported content is sent to a server or stored persistently.</p><button class="primary" id="dialog-import">Import my export ↗</button>`;document.body.append(dialog);dialog.showModal();dialog.querySelector('.close').onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();dialog.querySelector('#dialog-import').onclick=()=>{dialog.close();document.querySelector('#file').click();};}
async function importFile(selection) {
 const files = [...selection];
 if (!files.length) return;
 const request = ++loadId;
 stop();
 toast('Reading your export locally…');
 try {
  const parsed = await readExport(files);
  if (request !== loadId) return;
  chats = parsed;
  start(analyze(chats, new Date().getFullYear()));
  toast(`${fmt(chats.length)} conversations imported. Your recap is ready.`);
 } catch (error) {
  if (request !== loadId) return;
  document.querySelector('#file').value = '';
  toast(error instanceof SyntaxError ? 'That file contains invalid JSON. Choose the original ChatGPT export files.' : error.message);
 }
}

function download(){const s=stats;const lines=[`CHATGPT WRAPPED · ${s.year}`,source(),'',`Conversations: ${fmt(s.threads)}`,`Prompts: ${fmt(s.prompts)}`,`Active days: ${fmt(s.days)}`,`Longest streak: ${fmt(s.streak)} days`,`Busiest month: ${s.busiestMonth??'Unavailable'}`,`Busiest weekday: ${s.busiestWeekday??'Unavailable'}`,`Follow-ups: ${fmt(s.followUps)}`,`Deepest chat: ${fmt(s.longestThread)} prompts`,`Longest prompt: ${fmt(s.longestWords)} words`,'Total ChatGPT tokens: Unavailable from conversation export','Total time on web and app: Unavailable from conversation export','ChatGPT Free subscription fee: $0','Cost to replicate paid-plan usage: Unavailable',`Leading theme: ${s.topics[0]?.name||'Unclassified'}`,'','Topics use keyword estimates. New-chat counts cover the imported export. Import counts reflect available selected branches. Demo numbers are fictional; project-preview counts are unavailable.'];const blob=new Blob([lines.join('\n')],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='my-chatgpt-wrapped.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('Recap saved. It includes the data and estimate labels.');}
function bind(){document.querySelector('.brand').onclick=e=>{e.preventDefault();home();};document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{switch(b.dataset.action){case 'import':document.querySelector('#file').click();break;case 'resume':start(analyze(chats,new Date().getFullYear()));break;case 'demo':start(demo);break;case 'preview':showContextPreview();break;case 'method':method();break;case 'home':home();break;case 'prev':move(-1);break;case 'next':move(1);break;case 'download':download();break;case 'clear':loadId++;chats=null;stats={...demo};home();toast('Imported data cleared from this experience.');break;case 'play':if(playing){stop();story();}else{if(index===slides().length-1)index=0;playing=true;story();timer=setInterval(()=>{if(!document.hidden&&!document.querySelector('dialog')&&!document.activeElement.matches('input,select'))move(1);},8000);}break;}});document.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>{move(+b.dataset.slide-index);});document.querySelector('#file').onchange=e=>importFile(e.target.files);document.querySelector('#year')?.addEventListener('change',e=>{stop();stats=analyze(chats,e.target.value);story();});}
document.addEventListener('keydown',e=>{if(view!=='story'||document.querySelector('dialog')||e.target.matches('input,select,textarea'))return;if(e.key==='ArrowRight'){e.preventDefault();move(1);}if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}if(e.code==='Space'&&!e.target.matches('button,a')){e.preventDefault();document.querySelector('[data-action=play]').click();}});
document.addEventListener('dragover',e=>e.preventDefault());document.addEventListener('drop',e=>{e.preventDefault();importFile(e.dataTransfer.files);});
home();
