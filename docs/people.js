// Table 3 of Du Bois & Du Bois, Arch Intern Med 1916;17:863-871 (weight kg, height cm, area cm2, their factor C).
// Ages and notes: the same authors' 1915 paper, and the table in Lusk's Elements of the Science of Nutrition.
(function (root) {
  const people = [
    { id: 'benny', name: 'Benny L.', who: '36', kg: 24.2, cm: 110.3, area: 8473, C: 72.30, heads: 6,
      note: 'He was 36 and stood three foot seven. He had been born without enough thyroid hormone, which had stopped his growth. The Du Bois cousins measured the right and left halves of his body separately, and the two agreed to within half a percent.' },
    { id: 'morris', name: 'Morris S.', who: '21', kg: 64.0, cm: 164.3, area: 16720, C: 70.65, heads: 7.3,
      note: 'He had spent three and a half months in hospital with severe typhoid fever. They measured him three months after he went home, when he had put back more weight than he lost.' },
    { id: 'rhh', name: 'R. H. H.', who: '22', kg: 64.1, cm: 178.0, area: 18375, C: 73.22, heads: 7.8,
      note: 'A chemist, tall and thin. He weighed the same as Morris S. to within a few ounces, but he was 14 cm taller and had 10% more skin. That gap is why the formula needs height as well as weight.' },
    { id: 'efdb', name: 'E. F. D. B.', who: '32', kg: 74.1, cm: 179.2, area: 19000, C: 70.85, heads: 7.6,
      note: 'Almost certainly the author. Eugene F. Du Bois has the same initials and turned 32 in the year of the measurements, and a colleague wrote that he never asked anyone to be a subject until he had been one himself.' },
    { id: 'mck', name: 'Mrs. McK.', who: '48', kg: 93.0, cm: 149.7, area: 18592, C: 71.70, heads: 7,
      note: 'The only heavy person of the nine. She was measured in Boston, and the paper mold of her body was sent to New York. Take her out and nothing is left to tell the formula what happens in larger bodies.' },
    { id: 'gerald', name: 'Gerald S.', who: '17 or 18', kg: 45.2, cm: 171.8, area: 14901, C: 70.36, heads: 7.6,
      note: 'He had diabetes in 1914, seven years before insulin. The hospital kept him for eleven days with almost no food, only whisky. They made his mold shortly after the fast.' },
    { id: 'anna', name: 'Anna M.', who: '2', kg: 6.27, cm: 73.2, area: 3699, C: 75.54, heads: 4.7,
      note: 'The only small child, and very small for two. The formula misses her by more than anyone else: it gives her about 5% less skin than she had. She is the only evidence it has about babies and toddlers.' },
    { id: 'emma', name: 'Emma W.', who: '26', kg: 57.6, cm: 164.8, area: 16451, C: 72.56, heads: 7.5,
      note: 'One of only two women. The records call her “normal” and say nothing else about her.' },
    { id: 'rhs', name: 'R. H. S.', who: '21', kg: 63.0, cm: 184.2, area: 17981, C: 70.58, heads: 7.9,
      note: 'The tallest of the nine, at just over six feet. The records call him “normal” too.' }
  ];
  if (typeof module !== 'undefined') module.exports = people; else root.PEOPLE = people;
})(this);
