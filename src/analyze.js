import {activityStats} from './activity.js';

export const categories = {
  'Code & creation': /\b(code|coding|app|javascript|python|react|website|debug|software|api|game)\b/gi,
  'Design & making': /\b(design|cad|3d|print|makerworld|model|robot|bracket|enclosure|glasses)\b/gi,
  'Words & ideas': /\b(write|writing|essay|story|email|rewrite|brainstorm|poem|draft)\b/gi,
  'Life admin': /\b(plan|travel|schedule|recipe|cook|budget|organize|calendar|trip)\b/gi,
  'Learning rabbit holes': /\b(explain|learn|why|how|science|math|history|teach|understand)\b/gi,
};
const textOf = m => (m?.content?.parts ?? []).filter(p=>typeof p==='string').join('\n') || (typeof m?.content?.text === 'string' ? m.content.text : '');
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
    while(id && c.mapping[id] && !visited.has(id)){visited.add(id);nodes.unshift(c.mapping[id]);id=c.mapping[id].parent;}
   } else nodes=Object.values(c.mapping);
  } else if(Array.isArray(c.messages))nodes=c.messages.map(message=>({message}));
  return {title:typeof c.title==='string'?c.title:'Untitled chat',date:c.create_time,messages:nodes.map(n=>n.message).filter(m=>m && ['user','assistant'].includes(m.author?.role||m.role)).map(m=>({role:m.author?.role||m.role,text:textOf(m),date:m.create_time,usage:m.metadata?.usage||m.usage})).filter(m=>m.text.trim())};
 });
}
function dateOf(value) { if(value==null || value==='' || !['number','string'].includes(typeof value))return null;const d=new Date(typeof value==='number'?value*1000:value);return Number.isFinite(d.getTime())?d:null; }
export function yearsOf(chats){return [...new Set(chats.map(c=>dateOf(c.date)?.getFullYear()).filter(Boolean))].sort((a,b)=>b-a);}
export function analyze(chats,year='all') {
 const selected=chats.filter(c=>year==='all'||String(dateOf(c.date)?.getFullYear())===String(year));
 const messages=selected.flatMap(c=>c.messages),prompts=messages.filter(m=>m.role==='user');
 const inputChars=prompts.reduce((n,m)=>n+m.text.length,0),outputChars=messages.filter(m=>m.role==='assistant').reduce((n,m)=>n+m.text.length,0);
 const topicText=prompts.map(m=>m.text).join('\n');
 const topics=Object.entries(categories).map(([name,re])=>({name,count:(topicText.match(re)||[]).length})).filter(t=>t.count).sort((a,b)=>b.count-a.count);
 const days=new Set(messages.map(m=>dateOf(m.date)?.toLocaleDateString('en-CA')).filter(Boolean));
 const hours=Array(24).fill(0);prompts.forEach(m=>{const d=dateOf(m.date);if(d)hours[d.getHours()]++;});
 const peak=hours.some(Boolean)?hours.indexOf(Math.max(...hours)):null;
 return {threads:selected.length,messages:messages.length,prompts:prompts.length,days:days.size,peak,topics,...activityStats(selected,prompts,dateOf),inputTokens:Math.ceil(inputChars/4),outputTokens:Math.ceil(outputChars/4),tokens:Math.ceil(inputChars/4)+Math.ceil(outputChars/4),year,source:'import'};
}
export function costEstimate(stats,inputRate,outputRate,monthlyPrice){return {cost:(stats.inputTokens*inputRate+stats.outputTokens*outputRate)/1e6,months:monthlyPrice>0?((stats.inputTokens*inputRate+stats.outputTokens*outputRate)/1e6)/monthlyPrice:null};}
export const demo={threads:247,messages:3862,prompts:1804,days:136,peak:23,topics:[{name:'Code & creation',count:432},{name:'Design & making',count:306},{name:'Learning rabbit holes',count:198},{name:'Words & ideas',count:124}],longestWords:684,streak:17,busiestMonth:'October 2026',busiestMonthCount:342,busiestWeekday:'Tuesday',longestThread:61,followUps:1557,averagePrompts:7.3,questionPrompts:961,inputTokens:184200,outputTokens:642800,tokens:827000,year:2026,source:'demo'};
export function contextPreview(names) {
 const topics = Object.entries(categories).map(([name, pattern]) => ({
  name,
  count: names.filter(title => Boolean(title.match(pattern))).length,
 })).filter(topic => topic.count).sort((a, b) => b.count - a.count);
 return {...analyze([]), days:null, threads:null, messages:null, prompts:null, tokens:null, topics, source:'preview'};
}
