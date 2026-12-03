import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalize,analyze,yearsOf} from './analyze.js';
const time=Date.UTC(2026,5,10,12)/1000;
const message=(role,text)=>({author:{role},content:{parts:[text]},create_time:time});
const fixture=[{id:'1',title:'App',create_time:time,current_node:'b',mapping:{root:{parent:null,message:null},a:{parent:'root',message:message('user','write code for a website')},b:{parent:'a',message:message('assistant','Sure, here is the code.')},alternate:{parent:'a',message:message('assistant','unused alternate reply')}}}];
test('selected branch excludes regenerated replies and duplicate conversations',()=>{const chats=normalize([...fixture,...fixture]);assert.equal(chats.length,1);assert.equal(chats[0].messages.length,2);const s=analyze(chats);assert.equal(s.threads,1);assert.equal(s.prompts,1);assert.equal(s.messages,2);assert.equal(s.days,1);assert.equal(s.topics[0].name,'Code & creation');});
test('year filter and available years use conversation creation date',()=>{const chats=normalize(fixture);assert.deepEqual(yearsOf(chats),[2026]);assert.equal(analyze(chats,'2025').threads,0);assert.equal(analyze(chats,'2026').threads,1);});
test('invalid schema and empty exports are distinct',()=>{assert.throws(()=>normalize({foo:[]}));assert.deepEqual(normalize([]),[]);assert.deepEqual(normalize({conversations:[]}),[]);});
test('missing timestamps and multimodal parts do not fabricate counts',()=>{const s=analyze(normalize([{messages:[{role:'user',content:{parts:[{image:'x'},'how does this work?']}}]}]));assert.equal(s.peak,null);assert.equal(s.days,0);assert.equal(s.prompts,1);});
test('cyclic mappings terminate safely',()=>{const data=[{current_node:'a',mapping:{a:{parent:'b',message:message('user','hello')},b:{parent:'a',message:message('assistant','hi')}}}];assert.equal(normalize(data)[0].messages.length,2);});
test('null timestamps stay unavailable and only appear in All time',()=>{const chats=normalize([{create_time:null,messages:[{role:'user',create_time:null,content:{parts:['hello']}}]}]);assert.deepEqual(yearsOf(chats),[]);const stats=analyze(chats);assert.equal(stats.threads,1);assert.equal(stats.undatedThreads,1);assert.equal(stats.days,0);assert.equal(stats.peak,null);assert.equal(analyze(chats,'1969').threads,0);assert.equal(analyze(chats,'1970').threads,0);});

test('activity counts local-date streaks and follow-ups independently', () => {
  const date = day => new Date(2026, 5, day, 12).getTime() / 1000;
  const prompt = (text, day) => ({role:'user', text, date:date(day)});
  const stats = analyze([
    {messages:[prompt('Why?', 1), prompt('Tell me more', 2), prompt('And more still', 2)]},
    {messages:[prompt('And then?', 4)]},
  ]);
  assert.equal(stats.streak, 2);
  assert.equal(stats.longestThread, 3);
  assert.equal(stats.followUps, 2);
  assert.equal(stats.busiestMonthCount, 4);
  assert.equal(stats.questionPrompts, 2);
  assert.equal(stats.longestWords, 3);
});

test('annual activity follows message dates, including follow-ups in older chats', () => {
  const date = (year, month, day) => new Date(year, month, day, 12).getTime() / 1000;
  const old = date(2025, 11, 31), next = date(2026, 0, 1);
  const chats = [
    {title:'An older chat',date:old,messages:[{role:'user',text:'hello',date:old},{role:'user',text:'more code, code, code',date:next}]},
    {title:'An empty new chat',date:next,messages:[]},
  ];
  const stats = analyze(chats, 2026);
  assert.equal(stats.threads, 1);
  assert.equal(stats.prompts, 1);
  assert.equal(stats.followUps, 1);
  assert.equal(stats.deepest.title, 'An older chat');
  assert.equal(stats.topics[0].count, 1);
  assert.equal(stats.months[0], 1);
  assert.deepEqual(yearsOf(chats.slice(0, 1)), [2026, 2025]);
});

test('a selected time zone sets the year boundary, peak hour and DST streak', () => {
  const dates = ['2026-01-01T02:00:00Z', '2026-03-07T16:00:00Z', '2026-03-08T15:00:00Z'];
  const chats = dates.map(date => ({date, messages:[{role:'user',text:'hello',date}]}));
  const eastern = analyze(chats, 2026, 'America/New_York');
  assert.deepEqual(yearsOf(chats, 'America/New_York'), [2026, 2025]);
  assert.equal(eastern.threads, 2);
  assert.equal(eastern.prompts, 2);
  assert.equal(eastern.peak, 11);
  assert.equal(eastern.streak, 2);
  assert.equal(analyze(chats, 2025, 'America/New_York').busiestMonth, 'December 2025');
  assert.equal(analyze(chats, 2026, 'UTC').threads, 3);
});
