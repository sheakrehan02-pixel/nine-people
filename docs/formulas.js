(function (root) {
  const DU = { x: 0.425, y: 0.725, C: 71.84 };
  const area = (f, kg, cm) => f.C * kg ** f.x * cm ** f.y / 1e4;          // square meters
  const dubois = (kg, cm) => area(DU, kg, cm);
  const haycock = (kg, cm) => 0.024265 * kg ** 0.5378 * cm ** 0.3964;     // Haycock 1978, 81 people

  // The 1916 method. Weight stands for volume, so area = C * W^x * H^(2-3x) keeps the units right.
  // C is the average of everyone's own C. The score is the average percentage miss.
  function score(people, x) {
    const c = people.map(p => p.area / (p.kg ** x * p.cm ** (2 - 3 * x)));
    const C = c.reduce((a, b) => a + b) / c.length;
    return { x, y: 2 - 3 * x, C, miss: c.reduce((a, b) => a + Math.abs(b / C - 1), 0) / c.length * 100 };
  }
  function fit(people) {
    if (people.length < 2) return null;
    let best = null;
    for (let i = 0; i <= 1900; i++) { const s = score(people, i * 0.0005); if (!best || s.miss < best.miss - 1e-9) best = s; }
    return best;
  }
  // Leave each person out in turn and see how far the answer for one body moves.
  let kept;
  function without(people) { return people.map(p => fit(people.filter(q => q !== p))); }
  function spread(people, kg, cm) {
    kept = kept || without(people);
    const a = kept.map(f => area(f, kg, cm)); return [Math.min(...a), Math.max(...a)];
  }
  const bazett = (qt, bpm) => qt / Math.sqrt(60 / bpm);
  const fridericia = (qt, bpm) => qt / Math.cbrt(60 / bpm);
  const old220 = age => 220 - age, tanaka = age => 208 - 0.7 * age;
  const api = { DU, area, dubois, haycock, score, fit, without, spread, bazett, fridericia, old220, tanaka };
  if (typeof module !== 'undefined') module.exports = api; else root.F = api;
})(this);
