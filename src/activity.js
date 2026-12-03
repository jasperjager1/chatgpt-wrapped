function longestStreak(days) {
  const ordered = [...days].sort((a, b) => a - b);
  let best = 0;
  let current = 0;
  let previous = null;
  for (const day of ordered) {
    current = previous !== null && day - previous === 86_400_000 ? current + 1 : 1;
    best = Math.max(best, current);
    previous = day;
  }
  return best;
}

export function activityStats(chats, prompts, dateOf) {
  const dated = prompts.map(prompt => dateOf(prompt.date)).filter(Boolean);
  const promptDays = new Set();
  const months = new Map();
  const weekdays = Array(7).fill(0);
  for (const date of dated) {
    promptDays.add(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    const key = date.getUTCFullYear() * 12 + date.getUTCMonth();
    months.set(key, (months.get(key) || 0) + 1);
    weekdays[date.getUTCDay()]++;
  }
  const busiest = [...months].sort(([ka, a], [kb, b]) => b - a || ka - kb)[0];
  const turns = chats.map(chat => chat.messages.filter(message => message.role === 'user').length);
  const promptChats = turns.filter(Boolean).length;
  const wordCounts = prompts.map(({text}) => text.trim().split(/\s+/u).length);
  return {
    streak: dated.length ? longestStreak(promptDays) : null,
    busiestMonth: busiest ? new Intl.DateTimeFormat('en', {month:'long', year:'numeric', timeZone:'UTC'}).format(Date.UTC(Math.floor(busiest[0] / 12), busiest[0] % 12, 1)) : null,
    busiestMonthCount: busiest?.[1] ?? null,
    busiestWeekday: dated.length ? ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][weekdays.indexOf(Math.max(...weekdays))] : null,
    longestThread: turns.reduce((max, count) => Math.max(max, count), 0),
    followUps: prompts.length - promptChats,
    averagePrompts: promptChats ? prompts.length / promptChats : null,
    longestWords: wordCounts.reduce((max, count) => Math.max(max, count), 0),
    questionPrompts: prompts.filter(({text}) => /[?؟？]/u.test(text)).length,
  };
}
