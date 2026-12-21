import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ghosts, tests} from '../assets/data.js';
import {evaluate, fresh, speedClasses} from '../assets/engine.js';
import {huntMarks} from '../assets/modifiers.js';
import {huntLengths} from '../assets/difficulty.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const observe = results => evaluate({...fresh(), results});
const ghost = id => ghosts.find(g => g.id === id);

test('audit accounts for each current check exactly once', () => {
  const ids = [...read('sources.html').matchAll(/data-checks="([^"]+)"/g)]
    .flatMap(m => m[1].split(' '));
  assert.deepEqual(ids.sort(), tests.map(t => t.id).sort());
});

test('common random outcomes do not reward or penalize a ghost', () => {
  const ranked = observe({scream:1, room:1, twin:1});
  assert.ok(ranked.every(g => !g.score && !g.reasons.length));
  assert.equal(observe({breaker:0}).find(g => g.id === 'hantu').score, 0);
});

test('an ambiguous photo does not exclude Phantom and high visibility also fits Deogen', () => {
  assert.deepEqual(observe({photo:1}).find(g => g.id === 'phantom').reasons, []);
  for (const id of ['oni','deogen']) assert.ok(observe({blink:1}).find(g => g.id === id).score > 0);
});

test('mist event rules out Oni and Kormos but preserves Mimic', () => {
  const removed = observe({airball:0}).filter(g => g.reasons.length).map(g => g.id);
  assert.deepEqual(removed.sort(), ['kormos','oni']);
});

test('Aswang line-of-sight acceleration does not count as a fast base speed', () => {
  assert.deepEqual(speedClasses(ghost('aswang')), ['slow']);
  assert.ok(speedClasses(ghost('dayan')).includes('fast'));
});

test('aggressive Obambo takes 80% of the current duration for every map and preset', () => {
  for (const base of Object.values(huntLengths).flatMap(Object.values)) {
    for (const cursed of [true,false]) {
      const [[obambo],[end]] = huntMarks(base,cursed);
      assert.equal(end, base + (cursed ? 20 : 0));
      assert.equal(obambo, end * 4 / 5);
    }
  }
});

test('entry points and all browser imports use the release cached by the worker', () => {
  const {version} = JSON.parse(read('package.json'));
  const worker = read('sw.js');
  assert.ok(worker.includes("const VERSION = '" + version + "'"));
  const seen = new Set();
  function visit(file) {
    if (seen.has(file)) return;
    seen.add(file);
    const source = read(file);
    for (const [,path,query] of source.matchAll(/(?:from |src=|href=)['"]\.\/([\w/]+\.(?:js|css))([^'"]*)['"]/g)) {
      assert.equal(query, '?v=' + version, file + ' imports ' + path);
      const target = file.startsWith('assets/') ? 'assets/' + path : path;
      if (target.endsWith('.js')) assert.ok(worker.includes("'" + target.slice(7,-3) + "'"));
      visit(target);
    }
  }
  visit('index.html');
  visit('sources.html');
  assert.ok(seen.has('assets/data.js'));
});

test('incense windows preserve Mimic, distinguish Demon and never prove Spirit by waiting', () => {
  const active = result => observe({incense:result}).filter(g => !g.reasons.length).map(g => g.id);
  assert.deepEqual(active(0).sort(), ['demon','mimic']);
  assert.deepEqual(ghosts.map(g => g.id).filter(id => !active(1).includes(id)), ['spirit']);
  assert.equal(active(2).length, ghosts.length);
});
