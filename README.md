# ADIN Punnett Square Lab

Students memorize "3 : 1" and "9 : 3 : 3 : 1" without seeing why, and families
hear "1 in 4" without knowing what it means for the next child. This lab shows
every possible child in the square and reads the chances in simple words —
with the maths exact and shown, not rounded away.

![ADIN Punnett Square Lab](screenshot.png)

## What is inside

1. **One gene** — pick a trait (pea height, flower colour, seed shape, or your
   own letter) and both parents' copies. The 2×2 square fills in, with the
   phenotype ratio (what children look like), the genotype ratio (copies
   inside), exact fractions and percents, and a plain-words reading. Three
   mixing rules: strong copy wins, blend in the middle (pink snapdragons,
   1 : 2 : 1), or both show side by side. One tap sets up a test cross.
2. **Two genes at once** — the full 4×4 square for any pair of parents,
   colour-coded by look, with the phenotype ratio out of 16. Two mixed parents
   give Mendel's 9 : 3 : 3 : 1, and the page shows why: each gene's own 3 : 1
   simply multiplies.
3. **Blood type** — all six genotypes (AA, AO, BB, BO, AB, OO). See how two
   type-A parents can have a type-O child, why AB × O gives only A or B, and
   which types are impossible for a given pair.
4. **A gene on the X chromosome** — red–green colour blindness as the example:
   carrier mothers, why half her sons are affected, why an affected father
   passes the copy to all daughters and no sons.
5. **Chances in a real family** — binomial maths in simple words: at least one
   of n children, none, all, and the expected number, for 1-in-4 / 1-in-2 /
   3-in-4 / 1-in-16 per-child chances. Includes the classic result that a
   healthy child of two carriers still has a 2-in-3 chance of being a carrier.
   A seeded simulator runs 16 / 160 / 1,600 children of Aa × Aa and a
   chi-square check (real incomplete-gamma p-value) says whether the result
   fits 3 : 1 — plus Mendel's own 556 peas checked against 9 : 3 : 3 : 1
   (χ² = 0.47, p ≈ 0.925).
6. **Learn + quiz** — seven simple-words ideas and a 6-question quiz whose
   answers are recomputed from the genetics core in the test suite.

## How to use

Open `index.html` in any browser. That is all — one file, fully offline, no
build, no account. Nothing you type leaves the page. Works on phones.

## Tests

```
node tests/run-tests.js   # 257 assertions on the pure logic core
node tests/smoke.js       # 12 first-paint checks against a DOM stub
```

The core tests check textbook values end to end: Aa × Aa = 1 : 2 : 1 genotypes
and 3 : 1 phenotypes, test cross 1 : 1, snapdragon 1 : 2 : 1, dihybrid
9 : 3 : 3 : 1 and test cross 1 : 1 : 1 : 1, AO × BO giving all four blood
types, AB × O never AB or O, carrier-mother sons 1 in 2, at-least-one-of-4 at
1-in-4 = 175/256 ≈ 68.4%, the 2/3 carrier rule derived from the square,
chi-square against Mendel's peas and the df = 1 / df = 3 critical values, and
every quiz answer recomputed rather than trusted. The smoke test is a DOM
stub, not a real browser — stated honestly.

## Honest status

Working educational tool. Punnett squares are exact for one-gene traits; most
human traits come from many genes plus life itself, and the page says so.
This is education, not medical advice — real family health questions belong
with a doctor or genetic counsellor. No users, clients, or results are claimed.

## License

MIT — see `LICENSE`.

Built by ADIN — https://adin-company.netlify.app
