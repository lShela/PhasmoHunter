import test from 'node:test';
import assert from 'node:assert/strict';
import {categories, ghosts, tests} from '../assets/data.js';
import {clean, evaluate, recommendations} from '../assets/engine.js';

const category = 'Экспериментальные';
const experiments = tests.filter(t => t.category === category);
const suggested = s => recommendations(s, evaluate(s).filter(g => !g.reasons.length)).map(t => t.id);

test('experimental category follows timer and survives contract reload', () => {
  assert.deepEqual(categories.slice(-2), ['Таймер', category]);
  assert.equal(clean({category}).category, category);
  assert.equal(clean({category:'unknown'}).category, 'Все');
  assert.equal(new Set(tests.map(t => t.id)).size, tests.length);
  assert.equal(experiments.length, ghosts.length);
  assert.deepEqual(experiments.map(t => t.targets[0]).sort(), ghosts.map(g => g.id).sort());
  assert.equal(new Set(tests.map(t => t.title)).size, tests.length);
});

test('each experiment boosts only its target, preserves all candidates and can be undone', () => {
  for (const t of experiments) {
    const s = clean({difficulty:'professional'});
    assert.ok(suggested(s).includes(t.id));
    s.results[t.id] = 0;
    const restored = clean(s);
    assert.ok(!suggested(restored).includes(t.id));
    for (const ghost of evaluate(restored)) {
      assert.deepEqual(ghost.reasons, []);
      assert.equal(ghost.score, t.targets.includes(ghost.id) ? 2 : 0);
    }
    delete restored.results[t.id];
    assert.ok(suggested(restored).includes(t.id));
  }
});

test('recommendations skip unavailable spirit box and excluded targets', () => {
  const s = clean({count:0});
  s.manual.push('banshee');
  const ids = suggested(s);
  assert.ok(!ids.includes('deogen-breath'));
  assert.ok(!ids.includes('banshee-target'));
  assert.ok(ids.includes('thaye-board'));
});

test('experimental evidence requirements respect hidden, spent and excluded slots', () => {
  for (const [count, expected] of [26, 28, 29, 30].entries()) {
    const ids = suggested(clean({count}));
    assert.equal(experiments.filter(t => ids.includes(t.id)).length, expected);
    assert.equal(ids.includes('spirit-triad'), count === 3);
    assert.equal(ids.includes('mimic-print'), count >= 2);
    assert.equal(ids.includes('obake-fade'), count >= 1);
  }
  for (const evidence of [{uv:-1}, {box:1,freeze:1}]) {
    assert.ok(!suggested(clean({count:2,evidence})).includes('mimic-print'));
  }
  for (const evidence of [{uv:1,box:1}, {uv:1,freeze:1,orb:1}]) {
    assert.ok(suggested(clean({count:2,evidence})).includes('mimic-print'));
  }
});

test('saved evidence-dependent observations stop scoring if settings change', () => {
  const results = {'mimic-print':0};
  const score = count => evaluate(clean({count,results})).find(g => g.id==='mimic').score;
  assert.equal(score(2), 2);
  assert.equal(score(1), 0);
});
