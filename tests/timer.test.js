import test from 'node:test';import assert from 'node:assert/strict';import {newTimer,elapsed,adjust,crossed} from '../assets/timer.js';
const marks=[[20,'a'],[25,'b']];
test('timer uses elapsed wall time and pause',()=>{const t=newTimer();t.start=1000;assert.equal(elapsed(t,2500),1500);t.elapsed=elapsed(t,2500);t.start=0;assert.equal(elapsed(t,10000),1500);});
test('late start correction advances elapsed and reverse correction clamps at zero',()=>{const t=newTimer();t.start=1000;adjust(t,1,marks,1500);assert.equal(elapsed(t,1500),1500);assert.equal(elapsed(t,2000),2000);adjust(t,-3,marks,2000);assert.equal(elapsed(t,2000),0);});
test('marker sounds only once until rewound or reset',()=>{const t=newTimer();assert.deepEqual(crossed(t,marks,19999),[]);assert.deepEqual(crossed(t,marks,20000),[0]);assert.deepEqual(crossed(t,marks,25000),[1]);assert.deepEqual(crossed(t,marks,26000),[]);t.elapsed=26000;adjust(t,-7,marks);assert.deepEqual(crossed(t,marks,25000),[0,1]);});
