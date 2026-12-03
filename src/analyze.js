import {activityStats} from './activity.js';

export const categories = {
  'Code & creation': /\b(code|coding|app|javascript|python|react|website|debug|software|api|game)\b/gi,
  'Design & making': /\b(design|cad|3d|print|makerworld|model|robot|bracket|enclosure|glasses)\b/gi,
  'Words & ideas': /\b(write|writing|essay|story|email|rewrite|brainstorm|poem|draft)\b/gi,
  'Life admin': /\b(plan|travel|schedule|recipe|cook|budget|organize|calendar|trip)\b/gi,
  'Learning rabbit holes': /\b(explain|learn|why|how|science|math|history|teach|understand)\b/gi,
};
const textOf = ({content}) => {
 if (Array.isArray(content?.parts)) return content.parts.filter(part => typeof part === 'string').join('\n');
 return typeof content?.text === 'string' ? content.text : '';
};
export function normalize(data) {
 const list=Array.isArray(data)?data:data?.conversations;
 if(!Array.isArray(list)) throw new Error('This file does not contain a conversations array. Choose conversations.json from your ChatGPT export.');
 const seen = new Set();
 return list.filter(c=>{if(!c || typeof c !== 'object')return false;const id=c.id||c.conversation_id;if(id&&seen.has(id))return false;if(id)seen.add(id);return true;}).map(c=>{
  let nodes=[];
  if(c.mapping && typeof c.mapping==='object') {
   // Follow the selected branch; alternate edits and regenerated replies are not double-counted.
   if(c.current_node && c.mapping[c.current_node]) {
    let id=c.current_node; const visited=new Set();
    while(id && c.mapping[id] && !visited.has(id)){visited.add(id);nodes.push(c.mapping[id]);id=c.mapping[id].parent;}
    nodes.reverse();
   } else nodes=Object.values(c.mapping);
  } else if(Array.isArray(c.messages))nodes=c.messages.map(message=>({message}));
  return {title:typeof c.title==='string'?c.title:'Untitled chat',date:c.create_time,messages:nodes.map(n=>n?.message).filter(m=>m && !m.metadata?.is_visually_hidden_from_conversation && (!m.recipient || m.recipient === 'all') && ['user','assistant'].includes(m.author?.role||m.role)).map(m=>({role:m.author?.role||m.role,text:textOf(m),date:m.create_time})).filter(m=>m.text.trim())};
 });
}
function dateOf(value) { if(value==null || value==='' || !['number','string'].includes(typeof value))return null;const d=new Date(typeof value==='number'?value*1000:value);return Number.isFinite(d.getTime())?d:null; }
export function yearsOf(chats) {
 const years = new Set();
 for (const chat of chats) {
  const created = dateOf(chat.date);
  if (created) years.add(created.getFullYear());
  for (const message of chat.messages) {
   const sent = dateOf(message.date);
   if (sent) years.add(sent.getFullYear());
  }
 }
 return [...years].sort((a,b) => b-a);
}

export function analyze(chats, year='all') {
 const allTime = year === 'all';
 const inPeriod = value => allTime || dateOf(value)?.getFullYear() === Number(year);
 const topics = Object.keys(categories).map(name => ({name, count:0}));
 const active = [];
 let undatedMessages = 0;
 let followUps = 0;
 for (const chat of chats) {
  let previousPrompt = false;
  const messages = [];
  for (const message of chat.messages) {
   const include = inPeriod(message.date);
   if (!dateOf(message.date)) undatedMessages++;
   if (include) messages.push(message);
   if (message.role === 'user') {
    if (include && previousPrompt) followUps++;
    previousPrompt = true;
   }
  }
  if (messages.length) active.push({...chat, messages});
 }
 const messages = active.flatMap(chat => chat.messages);
 const prompts = messages.filter(message => message.role === 'user');
 const hours = Array(24).fill(0);
 const months = Array(12).fill(0);
 const days = new Set();
 for (const {text,date} of prompts) {
  for (const topic of topics) if (text.match(categories[topic.name])) topic.count++;
  const sent = dateOf(date);
  if (!sent) continue;
  days.add(sent.toLocaleDateString('en-CA'));
  hours[sent.getHours()]++;
  months[sent.getMonth()]++;
 }
 const peak = hours.some(Boolean) ? hours.indexOf(Math.max(...hours)) : null;
 const deepest = active.reduce((best,chat) => {
  const turns = chat.messages.filter(message => message.role === 'user').length;
  return turns > best.turns ? {turns,title:chat.title} : best;
 }, {turns:0,title:null});
 return {
  ...activityStats(active,prompts,dateOf), followUps, year, source:'import', peak, months, deepest,
  threads:chats.filter(chat => inPeriod(chat.date)).length, activeThreads:active.length,
  undatedThreads:chats.filter(chat => !dateOf(chat.date)).length, undatedMessages,
  messages:messages.length, prompts:prompts.length, days:days.size,
  topics:topics.filter(topic => topic.count).sort((a,b) => b.count-a.count),
 };
}

export const demo = {
 threads:247, activeThreads:260, undatedThreads:0, undatedMessages:0,
 messages:3862, prompts:1804, days:136, peak:23, longestWords:684, streak:17,
 busiestMonth:'October 2026', busiestMonthCount:342,
 months:[74,91,133,143,176,150,121,178,201,342,164,31],
 deepest:{turns:61,title:'Can I build my own arcade cabinet?'},
 followUps:1544, year:2026, source:'demo',
 topics:[{name:'Code & creation',count:432},{name:'Design & making',count:306},{name:'Learning rabbit holes',count:198},{name:'Words & ideas',count:124}],
};
export function contextPreview(names) {
 const topics = Object.entries(categories).map(([name, pattern]) => ({
  name,
  count: names.filter(title => Boolean(title.match(pattern))).length,
 })).filter(topic => topic.count).sort((a, b) => b.count - a.count);
 return {...analyze([]), days:null, threads:null, messages:null, prompts:null, tokens:null, topics, source:'preview'};
}
