import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const forumHtml = await readFile(new URL('../forum/index.html', import.meta.url), 'utf8');
const app = await readFile(new URL('../public/assets/app.js', import.meta.url), 'utf8');

test('keeps the page title in the HTML entrypoint', () => {
  assert.match(forumHtml, /<title>CFO \| Central de Correções<\/title>/);
  assert.doesNotMatch(app, /document\.title\s*=/);
  assert.match(app, /document\.head\.append\(titleElement\)/);
});
