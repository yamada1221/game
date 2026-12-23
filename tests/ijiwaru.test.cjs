// 全20面に解があることと、表の解が裏面で通用しないことを確かめる
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../ijiwaru/index.html'), 'utf8');
const src = html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const { start, step, getter, STAGES } = new Function(src + ';return{start,step,getter,STAGES}')();
const clone = s => { const { get, ...rest } = s; const c = structuredClone(rest); getter(c); return c; };
const HOLD = 6;
function solve(i) {
  let queue = [[start(i), []]], count = 0; const seen = new Set();
  while (queue.length && count < 400000) {
    const next = [];
    for (const [s, moves] of queue) for (const dir of [1, 0, -1]) for (const jump of [false, true]) {
      count++; const c = clone(s);
      for (let k = 0; k < HOLD; k++) step(c, dir, jump);
      if (c.win) return [...moves, [dir, jump]];
      if (c.dead) continue;
      const key = [c.p.x / 6 | 0, c.p.y / 6 | 0, c.p.vy / 2 | 0, c.pj, c.air < 5, JSON.stringify(c.f), c.door.x / 40 | 0, c.jumped, c.solids.map(o => o.y / 20 | 0)].join();
      if (!seen.has(key)) { seen.add(key); next.push([c, [...moves, [dir, jump]]]); }
    }
    queue = next;
  }
  return null;
}
const solutions = [];
STAGES.forEach((stage, i) => test(`${i + 1} ${stage.name}: クリアできる`, () => {
  solutions[i] = solve(i); assert.ok(solutions[i]);
  if (i >= 8 && i < 16) {
    const s = start(i);
    for (const [dir, jump] of solutions[i - 8]) for (let k = 0; k < HOLD; k++) step(s, dir, jump);
    assert.equal(s.win, false, '表の解が裏面で通ってしまう');
  }
}));
