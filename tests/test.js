const test = require('node:test'), ok = require('node:assert');
const P = require('../docs/people.js'), F = require('../docs/formulas.js');
const near = (a, b, d) => ok.ok(Math.abs(a - b) <= d, `${a} is not within ${d} of ${b}`);
test('there are nine people', () => ok.equal(P.length, 9));
test('the average misses match the ones printed in 1916 (3.3, 2.2 and 1.7%)', () => {
  near(F.score(P, 1 / 3).miss, 3.3, .05); near(F.score(P, 1 / 2).miss, 2.2, .05); near(F.score(P, .425).miss, 1.7, .05);
});
test("each person's factor C matches the printed one to half a percent", () => {
  for (const p of P) near(p.area / (p.kg ** .425 * p.cm ** .725) / p.C, 1, .005);
});
test("the paper's own example: 150 cm and 60 kg gives 1.55 square meters", () => near(F.dubois(60, 150), 1.55, .005));
test('the computer refit beats the hand fit, but barely', () => {
  const f = F.fit(P); ok.ok(f.miss < F.score(P, .425).miss); near(f.miss, 1.67, .01); near(f.x, .441, .001);
});
test('losing one person moves an average adult by about 1% or less, but a large adult by over 3%', () => {
  let [a, b] = F.spread(P, 70, 170); const d = F.dubois(70, 170); ok.ok(a > d * .99 && b < d * 1.01);
  [a, b] = F.spread(P, 120, 175); ok.ok(b / F.dubois(120, 175) > 1.03);
});
test('Mrs. McK. is the one who matters for a large adult', () => {
  const w = F.without(P).map(f => Math.abs(F.area(f, 120, 175) - F.dubois(120, 175)));
  ok.equal(P[w.indexOf(Math.max(...w))].id, 'mck');
});
test('two people fit perfectly and one gives no formula', () => {
  near(F.fit([P[0], P[4]]).miss, 0, .1); ok.equal(F.fit([P[0]]), null);
});
test('both QT formulas agree at 60 beats, and Bazett reads higher above it', () => {
  near(F.bazett(400, 60), F.fridericia(400, 60), 1e-9); ok.ok(F.bazett(320, 100) > F.fridericia(320, 100));
});
test('the two maximum heart rate formulas cross at 40', () => near(F.old220(40), F.tanaka(40), 1e-9));
