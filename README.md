# Nine People

Many chemotherapy doses are set by how much skin a patient has. Nobody measures it. It is worked out from height and weight, often with a formula published in 1916 by Eugene and Delafield Du Bois.

That formula was built from nine people. This page introduces all nine, and lets you take any of them out and rerun the 1916 method on whoever is left.

Open `docs/index.html` in a browser. There is nothing to install.

## What's on the page

- The nine people, drawn to height and wrapped in the paper tape used to measure them. One of them is almost certainly Eugene Du Bois himself.
- A map of heights and weights showing where the 1916 formula agrees with a 1978 one made from 81 people, and where it doesn't.
- How the measuring worked. They wrapped people in gummed paper, cut it off, made sun prints of the pieces, and weighed the prints.
- Four more medical numbers and the crowds behind them, from nobody at all to 25,000 people.

## Does the math hold up?

The weights, heights and areas are from Table 3 of the 1916 paper, checked against the scan. Run the tests with `npm test`. They check that:

- the average misses for the three formulas in the paper come out as printed: 3.3%, 2.2% and 1.7%
- each person's constant matches the printed one to within half a percent
- the paper's own worked example (150 cm, 60 kg) gives 1.55 square meters
- leaving out any one person moves a 70 kg adult by less than 1%, but can move a 120 kg adult by more than 3%

So nine people were nearly enough for average adults. They weren't enough for babies or large adults.

## Limits

- The bodies are worked out from height and weight. They are not likenesses.
- The map shows where two formulas disagree. Away from the newborn range, that doesn't prove which one is right.
- This is for reading, not for medical use. Don't work out a dose with it.

## Files

| File | What it does |
|---|---|
| `docs/people.js` | The nine people and their measurements |
| `docs/formulas.js` | The 1916 method and the formulas it's compared with |
| `docs/figure.js` | Draws a person in paper tape |
| `docs/page.js` | Everything you can click or drag |
| `tests/test.js` | The checks above |

Sources are listed at the bottom of the page. The type is Goudy Bookletter 1911 and Libre Franklin, both under the Open Font License.

Made by Rehan Sheak. MIT license.
