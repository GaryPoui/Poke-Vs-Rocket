import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

function read(path) {
  return readFileSync(new URL(path, import.meta.url), 'utf8');
}

test('Kanto has 15 unique missions with a four-mission vertical slice', () => {
  const catalog = read('../docs/LEVEL_CATALOG.md');
  const ids = [...catalog.matchAll(/^\| (\d{2}) \|/gm)].map((match) => Number(match[1]));

  assert.deepEqual(ids, Array.from({ length: 15 }, (_, index) => index + 1));
  assert.match(catalog, /Los cuatro primeros forman el corte vertical/);
  assert.match(catalog, /^\| 04 \|.*Jefe/m);
});

test('the nine regional ranges cover the declared 135 missions without gaps', () => {
  const catalog = read('../docs/LEVEL_CATALOG.md');
  const ranges = [...catalog.matchAll(/^\| [^|]+ \| (\d{2,3})–(\d{2,3}) \|/gm)];
  assert.equal(ranges.length, 9);

  for (const [index, [, first, last]] of ranges.entries()) {
    assert.equal(Number(first), index * 15 + 1);
    assert.equal(Number(last), (index + 1) * 15);
  }
});

test('each battle requirement has a task and tasks use unique IDs', () => {
  const spec = read('../specs/002-combat-simulation/spec.md');
  const tasks = read('../specs/002-combat-simulation/tasks.md');
  const requirements = [...spec.matchAll(/^- \*\*((?:N?FR|SC)-\d{3})\*\*/gm)];
  assert.equal(requirements.length, 17);

  for (const [, id] of requirements) {
    assert.match(tasks, new RegExp(`\\b${id}\\b`));
  }

  const ids = [...tasks.matchAll(/^- \[[ x]\] (T\d{3})/gm)].map((match) => match[1]);
  assert.equal(ids.length, 15);
  assert.equal(new Set(ids).size, ids.length);
});

test('battle wireframe includes 5 lanes with a gate and 8 cells each', () => {
  const wireframe = read('../docs/wireframes/index.html');
  const lanes = [...wireframe.matchAll(/<div class="lane">(.*?)<\/div>/g)];
  assert.equal(lanes.length, 5);

  for (const [, lane] of lanes) {
    assert.equal([...lane.matchAll(/<span\b/g)].length, 9);
    assert.equal([...lane.matchAll(/class="gate(?: |")/g)].length, 1);
  }

  const ids = new Set([...wireframe.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  for (const [, target] of wireframe.matchAll(/\bhref="#([^"]+)"/g)) {
    assert.ok(ids.has(target), `Missing section: ${target}`);
  }
});

test('the reward wireframe reflects the proposed weight distribution', () => {
  const economy = read('../docs/ECONOMY_SYSTEM.md');
  const wireframe = read('../docs/wireframes/index.html');
  const proposal = economy.match(/(\d+) para recompensas comunes, (\d+) poco comunes y (\d+) raras/);
  assert.ok(proposal);

  const weights = proposal.slice(1).map(Number);
  assert.equal(weights.reduce((sum, weight) => sum + weight, 0), 10_000);
  const displayed = wireframe.match(/Común (\d+)% · Poco común (\d+)% · Raro (\d+)%/);
  assert.ok(displayed);
  assert.deepEqual(displayed.slice(1).map(Number), weights.map((weight) => weight / 100));
});
