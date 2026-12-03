import { unzipSync, strFromU8 } from 'fflate';
import { normalize } from './analyze.js';

const limit = 200 * 1024 * 1024;
const conversationFile = /(^|\/)conversations(?:[-_]\d+)?\.json$/i;

function conversationList(value) {
  const list = Array.isArray(value) ? value : value?.conversations;
  if (!Array.isArray(list)) throw new Error('Choose a conversations JSON file from your ChatGPT export.');
  return list;
}

export async function readExport(files) {
  let expanded = 0;
  const all = [];
  for (const file of files) {
    if (file.size > limit) throw new Error('This file exceeds 200 MB. Try importing the individual conversations JSON files.');
    if (file.name.toLowerCase().endsWith('.zip')) {
      const archive = unzipSync(new Uint8Array(await file.arrayBuffer()), {
        filter(entry) {
          if (!conversationFile.test(entry.name) || entry.name.startsWith('__MACOSX/')) return false;
          expanded += entry.originalSize;
          if (expanded > limit) throw new Error('The conversations in this ZIP exceed 200 MB uncompressed.');
          return true;
        },
      });
      const matches = Object.values(archive);
      if (!matches.length) throw new Error('No conversations JSON found. Extract the ZIP and select its conversations JSON files.');
      for (const bytes of matches) {
        for (const chat of conversationList(JSON.parse(strFromU8(bytes)))) all.push(chat);
      }
    } else {
      expanded += file.size;
      if (expanded > limit) throw new Error('The selected files exceed 200 MB combined.');
      for (const chat of conversationList(JSON.parse(await file.text()))) all.push(chat);
    }
  }
  const chats = normalize(all);
  if (!chats.length) throw new Error('No conversations found in this export.');
  return chats;
}
