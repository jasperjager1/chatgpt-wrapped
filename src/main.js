import { calendarIn, deviceTimeZone } from './time-zone.js';
import { readExport } from './import-data.js';
import {analyze,yearsOf,demo,contextPreview} from './analyze.js';
import './style.css';
let stats={...demo},chats=null,index=0,playing=false,timer=null,view='home',loadId=0;
const app=document.querySelector('#app');
const fmt = new Intl.NumberFormat('en-US').format;
let timeZone = deviceTimeZone;
const currentYear = () => calendarIn(timeZone)(Date.now()/1000).getUTCFullYear();
const reportYears = () => [...new Set([currentYear(), ...yearsOf(chats, timeZone)])].sort((a,b)=>b-a);
const report = (year = currentYear()) => analyze(chats, year, timeZone);
const zoneOptions = [...new Set([deviceTimeZone, 'UTC', ...(Intl.supportedValuesOf?.('timeZone') ?? [])])];

const icon=`<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 2v28M2 16h28M6 6l20 20M6 26L26 6" stroke="currentColor" stroke-width="5"/></svg>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const source=()=>stats.source==='demo'?'DEMO · FICTIONAL DATA':stats.source==='preview'?'PREVIEW · PROJECT CONTEXT ONLY':'YOUR IMPORT · LOCAL DATA';
function shell(body){app.innerHTML=`<header><a href="#" class="brand" aria-label="Wrapped home">${icon}<span>wrapped</span><span class="for">for ChatGPT</span></a><nav><button data-action="method">How it works ↗</button><span class="nav-year">THE ${new Date().getFullYear()} EDITION</span><button class="import-small" data-action="import">Import your chats <span>↗</span></button></nav></header>${body}<input id="file" type="file" multiple accept=".json,.zip,application/json,application/zip" hidden><div id="toast" role="status" aria-live="polite"></div><footer><span>YOUR PROMPTS. YOUR PLOT TWIST.</span><span>Independent project. Not affiliated with OpenAI or Spotify.</span><button data-action="clear">Clear imported data ↗</button></footer>`;bind();}
function home(){view='home';document.body.classList.remove('in-story');stop();shell(`<main class="landing"><div class="eyebrow"><span class="live-dot"></span> YOU HAD QUESTIONS. A LOT OF THEM.</div><div class="hero-layout"><section class="hero-copy"><h1>Your year.<br>Your prompts.<br><em>Your lore.</em></h1><p>See the chats you started, the streaks you kept and the rabbit holes you went down.</p><div class="cta-row"><button class="primary" data-action="${chats?'resume':'import'}">${chats?'Resume my Wrapped':'Get my Wrapped'} <span>↗</span></button><button class="text-button" data-action="demo">Take a peek <span>→</span></button></div><div class="privacy"><span>⌁</span> Just you and your data. Processed in your browser.</div></section><section class="art" aria-label="Illustrated demo Wrapped card"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="floating-pill">a little curious. a lot of tabs.</div><div class="wrapped-card"><div class="card-top"><span>YOUR ${new Date().getFullYear()}<br>IN CHATGPT</span>${icon}</div><div class="card-title">Curiosity<br>had a <i>year.</i></div><div class="star-art">✳</div><div class="card-bottom"><span>247 <small>CONVERSATIONS</small></span><span class="mini-tag">DEMO<br>EDITION ↗</span></div></div><span class="art-caption">THE RECAP YOU DIDN’T KNOW YOU NEEDED.</span><div class="spark spark-one">✦</div><div class="spark spark-two">✳</div></section></div><div class="feature-strip"><div><span>01 / THE RECEIPTS</span><h3>Every “quick question.”</h3><p>Conversations, prompts, and your peak hours.</p></div><div><span>02 / THE OBSESSIONS</span><h3>Your personal rabbit holes.</h3><p>The topics that kept you coming back.</p></div><div><span>03 / THE MAIN CHARACTER</span><h3>A very you kind of recap.</h3><p>Big stats. Small roasts. Zero judgment. Mostly.</p></div><button class="preview-link" data-action="preview">Preview with your own<br>project names ↗</button></div></main>`);}
function slides() {
 const year = stats.year === 'all' ? 'All time' : String(stats.year);
 if (stats.source === 'preview') {
  return [{theme:'heat', title:'Your project mix.', topics:true, note:'Theme guesses from the project names you entered.'}];
 }
 const chapters = [
  {theme:'electric', title:'Your year<br>in prompts.', big:year, kind:'intro',
   note:stats.source === 'demo' ? 'A fictional year in ChatGPT.' : 'A recap of the chat history you imported.'},
  {theme:'orchid', title:'It started with<br>a new chat.', big:fmt(stats.threads), label:'new chats started',
   note:stats.undatedThreads && stats.year !== 'all' ? `${fmt(stats.undatedThreads)} chats without dates are included only in All time.` : 'Counted by the creation date in your export.'},
 ];
 if (stats.prompts) chapters.push(
  {theme:'acid', title:'You had<br>questions.', big:fmt(stats.prompts), label:'text prompts you sent',
   note:`${fmt(stats.followUps)} were follow-ups. “One more thing” was doing a lot of work.`},
 );
 if (stats.streak) chapters.push(
  {theme:'electric', title:'Back tomorrow.<br>And tomorrow.', big:fmt(stats.streak), label:'days in your longest prompt streak',
   note:`You sent text prompts on ${fmt(stats.days)} different days in this period.`},
  {theme:'heat', title:'When curiosity<br>peaked.', big:stats.busiestMonth, kind:'month', label:`${fmt(stats.busiestMonthCount)} prompts in your busiest month`,
   chart:stats.year !== 'all', note:`Your busiest hour started at ${hourLabel(stats.peak)} ${stats.timeZone ? 'in ' + stats.timeZone : 'local time'}.`},
 );
 if (stats.deepest.turns) chapters.push(
  {theme:'orchid', title:'This chat<br>had seasons.', big:fmt(stats.deepest.turns), label:'prompts in one conversation',
   note:stats.deepest.title || 'Your deepest thread in this period.'},
  {theme:'heat', title:'You sent<br>the brief.', big:fmt(stats.longestWords), label:'words in your longest text prompt',
   note:'A word count from the text you sent.'},
 );
 if (stats.topics.length) chapters.push(
  {theme:'acid', title:'Your recurring<br>rabbit holes.', topics:true,
   note:'Theme guesses. Each prompt counts once per matching theme and can match several themes.'},
 );
 chapters.push({theme:'electric', title:'Your Wrapped.', summary:true,
  note:stats.prompts || stats.threads ? 'Your recap card contains totals and leaves out conversation titles.' : 'No dated chat activity found in this period. Try All time or another year.'});
 return chapters;
}

function hourLabel(hour) {
 return hour === null ? 'an unknown time' : `${hour % 12 || 12}:00 ${hour < 12 ? 'AM' : 'PM'}`;
}

function monthChart() {
 const max = Math.max(...stats.months,1);
 return `<div class="month-chart" role="img" aria-label="${stats.months.map((count, month) => `${month+1}: ${count} prompts`).join(', ')}">${stats.months.map((count, month) => `<div title="${count} prompts"><i style="--height:${100*count/max}%"></i><span>${'JFMAMJJASOND'[month]}</span></div>`).join('')}</div>`;
}

function story() {
 view = 'story';
 document.body.classList.add('in-story');
 const all = slides();
 index = Math.min(index, all.length - 1);
 const chapter = all[index];
 const imported = stats.source === 'import';
 shell(`<main class="story-wrap ${chapter.theme}">
  <div class="story-toolbar"><button data-action="home" aria-label="Exit story">×</button><span class="source-badge">${source()}</span>
  ${imported ? `<div class="report-settings"><button class="zone-button" data-action="time-zone" aria-label="Change time zone" title="${esc(timeZone)}">Time zone</button><label class="year-label"><span class="sr-only">Period</span><select id="year"><option value="all">All time</option>${reportYears().map(year=>`<option>${year}</option>`).join('')}</select></label></div>` : '<button data-action="method" aria-label="How it works">?</button>'}</div>
  <div class="progress" aria-label="Slide navigation">${all.map((_,i)=>`<button aria-label="Go to slide ${i+1}" aria-current="${i===index?'step':'false'}" data-slide="${i}" class="${i<index?'seen':i===index?(playing?'current ticking':'current'):''}"></button>`).join('')}</div>
  <section class="story ${chapter.kind ?? ''}" tabindex="0" aria-label="Slide ${index+1} of ${all.length}">
   <div class="story-pattern" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
   <div class="slide-content"><h1>${chapter.title}</h1>
   ${chapter.big ? `<div class="metric" aria-live="polite">${esc(chapter.big)}</div>` : ''}
   ${chapter.label ? `<p class="metric-label">${esc(chapter.label)}</p>` : ''}
   ${chapter.chart ? monthChart() : ''}
   ${chapter.topics ? `<ol class="rank-list">${stats.topics.map(topic => `<li><strong>${esc(topic.name)}</strong><span>${fmt(topic.count)} ${stats.source==='preview'?'projects':'prompts'}</span></li>`).join('') || '<li>No matching themes found.</li>'}</ol>` : ''}
   ${chapter.summary ? `<div class="summary-grid"><div><b>${fmt(stats.threads)}</b><span>new chats</span></div><div><b>${fmt(stats.prompts)}</b><span>text prompts</span></div><div><b>${fmt(stats.days)}</b><span>prompt days</span></div></div><div class="save-actions"><button class="dark-button" data-action="card">Save recap image ↓</button><button data-action="download">Text recap</button></div>` : ''}
   <p class="slide-note">${esc(chapter.note)}</p></div>
  </section>
  <div class="story-controls"><button data-action="prev" aria-label="Previous slide" ${index===0?'disabled':''}>←</button><button data-action="play" aria-label="${playing?'Pause':'Play'} slideshow">${playing?'Ⅱ':'▷'}</button><button data-action="next" aria-label="Next slide" ${index===all.length-1?'disabled':''}>→</button></div>
 </main>`);
 if (imported) document.querySelector('#year').value = stats.year;
 bindStoryGestures();
 if (playing) scheduleAdvance();
}

function saveCard() {
 const canvas = document.createElement('canvas');
 canvas.width = 1080;
 canvas.height = 1350;
 const ctx = canvas.getContext('2d');
 ctx.fillStyle = '#4122e8';
 ctx.fillRect(0,0,1080,1350);
 ctx.strokeStyle = '#cafe42';
 ctx.lineWidth = 24;
 for (const radius of [310,365,420]) {
  ctx.beginPath(); ctx.arc(1000,100, radius,0,Math.PI*2); ctx.stroke();
 }
 ctx.fillStyle = '#ffffff';
 ctx.font = 'bold 44px system-ui';
 ctx.fillText(stats.source === 'demo' ? 'FICTIONAL DEMO' : 'CHATGPT WRAPPED',80,130);
 ctx.font = 'bold 126px system-ui';
 ctx.fillText(String(stats.year === 'all' ? 'All time' : stats.year),75,340);
 const rows = [[stats.threads,'new chats'],[stats.prompts,'text prompts'],[stats.days,'prompt days']];
 for (const [i,[value,label]] of rows.entries()) {
  const y = 540 + i * 230;
  ctx.fillStyle = '#cafe42'; ctx.font = 'bold 105px system-ui'; ctx.fillText(fmt(value),75,y);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 39px system-ui'; ctx.fillText(label,80,y+58);
 }
 ctx.font = '30px system-ui';
 ctx.fillText(stats.source === 'demo' ? 'Illustrative numbers' : `Chat history · ${stats.timeZone}`,80,1250);
 canvas.toBlob(blob => {
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = 'chatgpt-wrapped.png'; link.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
 }, 'image/png');
}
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
 card.addEventListener('click', event => {
  if (!event.detail || event.target.closest('button,a,input,select') || window.getSelection()?.toString()) return;
  const rect = card.getBoundingClientRect();
  const side = (event.clientX - rect.left) / rect.width;
  if (side < .25 || side > .75) move(side < .25 ? -1 : 1);
 });
 card.addEventListener('touchend', event => {
  if (!touch) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - touch.clientX;
  const dy = end.clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(dy)) move(dx < 0 ? 1 : -1);
 }, {passive:true});
}

function stop(){playing=false;clearTimeout(timer);}
function move(n){index=Math.max(0,Math.min(slides().length-1,index+n));if(index===slides().length-1)stop();story();}
function start(data) {
 stop();
 stats = {...data};
 index = 0;
 if (data.source !== 'preview' && !matchMedia('(prefers-reduced-motion: reduce)').matches) play();
 else story();
}
function play() {
 playing = true;
 story();
}
function scheduleAdvance() {
 clearTimeout(timer);
 timer = setTimeout(() => {
  if (document.hidden || document.querySelector('dialog') || document.activeElement.matches('input,select')) {
   scheduleAdvance();
   return;
  }
  move(1);
 }, 8000);
}
function toast(msg){const el=document.querySelector('#toast');el.textContent=msg;el.classList.add('visible');setTimeout(()=>el?.classList.remove('visible'),7000);}
function showImportGuide(showDetails = false) {
 stop();
 if (view === 'story') story();
 const dialog = document.createElement('dialog');
 dialog.className = 'import-guide';
 dialog.innerHTML = `
  <button class="close" aria-label="Close">×</button>
  <h2 id="import-title">Make your Wrapped</h2>
  <ol>
   <li><strong>Request your ChatGPT export.</strong> In ChatGPT, go to <b>Settings → Data controls → Export data</b>. <a href="https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data" target="_blank" rel="noreferrer">See the export guide ↗</a></li>
   <li><strong>Download it when it’s ready.</strong> Use the ZIP as downloaded, or choose the conversations JSON files inside it.</li>
  </ol>
  <div class="cta-row import-actions">
   <button class="primary" id="choose-export">Choose export file</button>
   <button id="try-demo">Try the demo instead →</button>
  </div>
  <p>Your export is processed in this browser tab.</p>
  <details ${showDetails ? 'open' : ''}>
   <summary>How the stats are counted</summary>
   <p>New chats use creation dates. Prompts and activity use message dates in the time zone you select. Undated records are included in All time. Counts reflect the chat history in your files. Topic labels are keyword guesses.</p>
  </details>`;
 dialog.setAttribute('aria-labelledby', 'import-title');
 document.body.append(dialog);
 dialog.querySelector('.close').onclick = () => dialog.close();
 dialog.onclose = () => dialog.remove();
 dialog.querySelector('#choose-export').onclick = () => {
  dialog.close();
  document.querySelector('#file').click();
 };
 dialog.querySelector('#try-demo').onclick = () => {
  dialog.close();
  start(demo);
 };
 dialog.showModal();
}
function chooseTimeZone(afterImport) {
 stop();
 if (!afterImport) story();
 const dialog = document.createElement('dialog');
 dialog.innerHTML = `<form><h2>Choose your time zone</h2><p>Dates, busiest hours, months, and streaks all use this zone.</p>
  <label>Time zone <select name="zone">${zoneOptions.map(zone => `<option value="${esc(zone)}">${esc(zone.replaceAll('_',' '))}${zone === deviceTimeZone ? ' (device)' : ''}</option>`).join('')}</select></label>
  <div class="cta-row"><button class="primary">${afterImport ? 'Start my recap' : 'Apply time zone'}</button><button type="button" data-cancel>${afterImport ? 'Use current setting' : 'Cancel'}</button></div></form>`;
 document.body.append(dialog);
 const form = dialog.querySelector('form');
 form.elements.zone.value = timeZone;
 let accepted = false;
 form.onsubmit = event => {
  event.preventDefault();
  timeZone = form.elements.zone.value;
  accepted = true;
  dialog.close();
 };
 form.querySelector('[data-cancel]').onclick = () => dialog.close();
 dialog.onclose = () => {
  dialog.remove();
  if (afterImport) start(report());
  else if (accepted) {
   const year = stats.year === 'all' || reportYears().includes(Number(stats.year)) ? stats.year : currentYear();
   const chapter = slides()[index].title;
   stats = report(year);
   index = Math.max(0, slides().findIndex(slide => slide.title === chapter));
   story();
  }
 };
 dialog.showModal();
}

async function importFile(selection) {
 const files = [...selection];
 if (!files.length) return;
 document.querySelector('dialog.import-guide[open]')?.close();
 const request = ++loadId;
 stop();
 toast('Reading your export locally…');
 try {
  const parsed = await readExport(files);
  if (request !== loadId) return;
  chats = parsed;
  chooseTimeZone(true);
 } catch (error) {
  if (request !== loadId) return;
  document.querySelector('#file').value = '';
  toast(error instanceof SyntaxError ? 'That file contains invalid JSON. Choose the original ChatGPT export files.' : error.message);
 }
}

function download() {
 const s = stats;
 const lines = [
  `CHATGPT WRAPPED · ${s.year === 'all' ? 'All time' : s.year}`, source(),
  ...(s.timeZone ? [`Time zone: ${s.timeZone}`] : []),
  '', `New chats: ${fmt(s.threads)}`, `Text prompts: ${fmt(s.prompts)}`,
  `Prompt days: ${fmt(s.days)}`, `Follow-ups: ${fmt(s.followUps)}`,
 ];
 if (s.streak) lines.push(`Longest streak: ${fmt(s.streak)} days`);
 if (s.busiestMonth) lines.push(`Busiest month: ${s.busiestMonth}`);
 if (s.busiestWeekday) lines.push(`Busiest weekday: ${s.busiestWeekday}`);
 if (s.deepest.turns) lines.push(`Deepest chat: ${fmt(s.deepest.turns)} prompts`);
 if (s.longestWords) lines.push(`Longest prompt: ${fmt(s.longestWords)} words`);
 if (s.topics.length) lines.push(`Leading theme guess: ${s.topics[0].name}`);
 lines.push('', 'New chats use creation dates. Prompt stats use message dates. Counts cover the imported files.');
 const blob = new Blob([lines.join('\n')], {type:'text/plain'});
 const link = document.createElement('a');
 link.href = URL.createObjectURL(blob);
 link.download = 'my-chatgpt-wrapped.txt';
 link.click();
 setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function bind(){document.querySelector('.brand').onclick=e=>{e.preventDefault();home();};document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{switch(b.dataset.action){case 'import':showImportGuide();break;case 'resume':start(report());break;case 'time-zone':chooseTimeZone(false);break;case 'demo':start(demo);break;case 'preview':showContextPreview();break;case 'method':showImportGuide(true);break;case 'home':home();break;case 'prev':move(-1);break;case 'next':move(1);break;case 'card':saveCard();break;case 'download':download();break;case 'clear':loadId++;chats=null;stats={...demo};home();toast('Imported data cleared from this experience.');break;case 'play':if(playing){stop();story();}else{if(index===slides().length-1)index=0;play();}break;}});document.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>{move(+b.dataset.slide-index);});document.querySelector('#file').onchange=e=>importFile(e.target.files);document.querySelector('#year')?.addEventListener('change',e=>{start(report(e.target.value));});}
document.addEventListener('keydown',e=>{if(view!=='story'||document.querySelector('dialog')||e.target.matches('input,select,textarea'))return;if(e.key==='ArrowRight'){e.preventDefault();move(1);}if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}if(e.code==='Space'&&!e.target.matches('button,a')){e.preventDefault();document.querySelector('[data-action=play]').click();}});
document.addEventListener('dragover',e=>e.preventDefault());document.addEventListener('drop',e=>{e.preventDefault();importFile(e.dataTransfer.files);});
home();
