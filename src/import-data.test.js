import {test} from 'node:test';
import assert from 'node:assert/strict';
import {zipSync, strToU8} from 'fflate';
import {readExport} from './import-data.js';

test('imports split export files together and deduplicates overlapping chats', async () => {
  const archive = zipSync({
    'export/conversations-000.json': strToU8('[{"id":"1"}]'),
    'export/conversations-001.json': strToU8('[{"id":"2"},{"id":"1"}]'),
    'export/account.json': strToU8('ignored'),
  });
  const zip = new File([archive], 'chatgpt.zip');
  const json = new File(['{"conversations":[{"id":"3"}]}'], 'conversations.json');
  assert.equal((await readExport([zip, json])).length, 3);
  await assert.rejects(readExport([new File(['{broken'], 'bad.json')]), SyntaxError);
});
