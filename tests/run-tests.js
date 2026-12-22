// Extracts the pure logic core from index.html and tests it.
// Run: node tests/run-tests.js
const fs = require("fs");
const path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const core = html.split("// CORE-START")[1].split("// CORE-END")[0];
const api = new Function(core + `
return {gcd,reduceFraction,fractionStr,pctStr,ratioStr,sortedCounts,normalizePair,
gametesMono,crossMono,phenotypeMono,phenotypeCountsMono,isCarrier,possibleOtherParent,
gametesDi,combineDi,phenotypeDi,crossDi,BLOOD_GENOTYPES,bloodPhenotype,bloodCross,
sexLinkedCross,binom,binomProb,atLeastOne,noneOf,allOf,expectedCount,
unaffectedCarrierChance,lnGamma,gammaP,gammaQ,chiSquare,mulberry32,simulateCross,QUIZ};`)();

let pass = 0, fail = 0;
function eq(actual, expected, name) {
  const a = String(actual), e = String(expected);
  if (a === e) { pass++; } else { fail++; console.log("FAIL:", name, "\n  got:", a, "\n  want:", e); }
}
function ok(cond, name) { eq(!!cond, true, name); }
function near(actual, expected, tol, name) {
  if (Math.abs(actual - expected) <= tol) { pass++; }
  else { fail++; console.log("FAIL:", name, "\n  got:", actual, "\n  want:", expected, "±", tol); }
}
const J = o => JSON.stringify(o);

// --- fractions / ratios ---
eq(api.gcd(12, 18), 6, "gcd 12,18");
eq(api.gcd(7, 13), 1, "gcd coprime");
eq(J(api.reduceFraction(6, 16)), "[3,8]", "6/16 reduces to 3/8");
eq(api.fractionStr(2, 4), "1/2", "2/4 = 1/2");
eq(api.fractionStr(4, 4), "1", "4/4 = 1");
eq(api.fractionStr(1, 4), "1/4", "1/4 stays");
eq(api.pctStr(1, 4), "25%", "1/4 = 25%");
eq(api.pctStr(1, 3), "33.3%", "1/3 = 33.3%");
eq(api.pctStr(3, 16), "18.8%", "3/16 = 18.8% (18.75 rounds)");
eq(api.ratioStr([2, 2]), "1 : 1", "2:2 reduces to 1:1");
eq(api.ratioStr([9, 3, 3, 1]), "9 : 3 : 3 : 1", "9:3:3:1 already reduced");
eq(api.ratioStr([12, 4]), "3 : 1", "12:4 = 3:1");
eq(api.ratioStr([1, 2, 1]), "1 : 2 : 1", "1:2:1 stays");
eq(api.ratioStr([4]), "1", "single group ratio is 1");
eq(api.ratioStr([0, 0]), "—", "empty ratio is dash");

// --- one gene: the textbook crosses ---
let c = api.crossMono("Aa", "Aa");
eq(J(c.genotypeCounts), J({ AA: 1, Aa: 2, aa: 1 }), "Aa x Aa genotypes 1:2:1");
eq(c.total, 4, "monohybrid total 4");
eq(J(api.phenotypeCountsMono(c.genotypeCounts, "complete")), J({ dom: 3, rec: 1 }),
  "Aa x Aa phenotypes 3:1");
eq(api.ratioStr([3, 1]), "3 : 1", "phenotype ratio string 3 : 1");
c = api.crossMono("AA", "aa");
eq(J(c.genotypeCounts), J({ Aa: 4 }), "AA x aa = all Aa");
eq(api.phenotypeCountsMono(c.genotypeCounts, "complete").dom, 4, "AA x aa all show strong");
c = api.crossMono("Aa", "aa"); // test cross
eq(J(c.genotypeCounts), J({ Aa: 2, aa: 2 }), "test cross Aa x aa = 1:1");
eq(J(api.phenotypeCountsMono(c.genotypeCounts, "complete")), J({ dom: 2, rec: 2 }),
  "test cross phenotypes 1:1");
c = api.crossMono("AA", "Aa");
eq(J(c.genotypeCounts), J({ AA: 2, Aa: 2 }), "AA x Aa = half AA half Aa");
eq(api.phenotypeCountsMono(c.genotypeCounts, "complete").rec || 0, 0, "AA x Aa no quiet child");
c = api.crossMono("aa", "aa");
eq(J(c.genotypeCounts), J({ aa: 4 }), "aa x aa = all aa");
eq(api.normalizePair("a", "A"), "Aa", "strong copy written first");
eq(api.normalizePair("t", "T"), "Tt", "normalize Tt");
eq(J(api.gametesMono("Aa")), '["A","a"]', "gametes of Aa");
eq(api.isCarrier("Aa"), true, "Aa is a carrier");
eq(api.isCarrier("AA"), false, "AA is not a carrier");
eq(api.isCarrier("aa"), false, "aa is not a carrier");
// every monohybrid combo: counts sum to 4, phenotypes sum to 4
for (const p1 of ["AA", "Aa", "aa"]) for (const p2 of ["AA", "Aa", "aa"]) {
  const x = api.crossMono(p1, p2);
  eq(Object.values(x.genotypeCounts).reduce((s, v) => s + v, 0), 4, `${p1}x${p2} sums to 4`);
  for (const model of ["complete", "incomplete", "codominant"]) {
    const ph = api.phenotypeCountsMono(x.genotypeCounts, model);
    eq(Object.values(ph).reduce((s, v) => s + v, 0), 4, `${p1}x${p2} ${model} phenotypes sum to 4`);
  }
  // symmetry: swapping parents changes nothing
  eq(J(api.sortedCounts(x.genotypeCounts)),
     J(api.sortedCounts(api.crossMono(p2, p1).genotypeCounts)), `${p1}x${p2} symmetric`);
}

// --- incomplete dominance (snapdragon) ---
c = api.crossMono("Rr", "Rr");
eq(J(api.phenotypeCountsMono(c.genotypeCounts, "incomplete")),
   J({ dom: 1, mid: 2, rec: 1 }), "Rr x Rr = 1 red : 2 pink : 1 white");
c = api.crossMono("RR", "rr");
eq(J(api.phenotypeCountsMono(c.genotypeCounts, "incomplete")), J({ mid: 4 }),
  "red x white = all pink");
eq(api.phenotypeMono("Rr", "incomplete"), "mid", "Rr is the middle look");
eq(api.phenotypeMono("Rr", "codominant"), "both", "Rr codominant shows both");
eq(api.phenotypeMono("RR", "codominant"), "dom", "RR codominant is dom");
eq(api.phenotypeMono("rr", "complete"), "rec", "rr is rec");

// --- mystery parent deduction ---
eq(J(api.possibleOtherParent("AA", "rec", "A")), "[]",
  "AA parent can never have a quiet-trait child");
eq(J(api.possibleOtherParent("Aa", "rec", "A")), '["Aa","aa"]',
  "quiet child of Aa means other parent carries a");
eq(J(api.possibleOtherParent("aa", "dom", "A")), '["AA","Aa"]',
  "strong child of aa means other parent gave A");
eq(J(api.possibleOtherParent("aa", "rec", "A")), '["AA","Aa","aa"]'.replace('"AA",', ""),
  "quiet child of aa: other parent is Aa or aa");
eq(J(api.possibleOtherParent("AA", "dom", "A")), '["AA","Aa","aa"]',
  "strong child of AA tells nothing about other parent");

// --- two genes: Mendel 9:3:3:1 ---
eq(J(api.gametesDi("AaBb")), '["AB","Ab","aB","ab"]', "dihybrid gametes");
eq(api.combineDi("Ab", "aB"), "AaBb", "combine gametes");
eq(api.combineDi("ab", "ab"), "aabb", "combine quiet gametes");
let d = api.crossDi("AaBb", "AaBb");
eq(d.total, 16, "dihybrid total 16");
eq(J(d.phenotypeCounts), J({ "dom-dom": 9, "dom-rec": 3, "rec-dom": 3, "rec-rec": 1 }),
  "AaBb x AaBb = 9:3:3:1");
eq(api.ratioStr([9, 3, 3, 1]), "9 : 3 : 3 : 1", "ratio string 9:3:3:1");
eq(Object.keys(d.genotypeCounts).length, 9, "9 different genotypes in dihybrid F2");
eq(d.genotypeCounts["AaBb"], 4, "AaBb appears 4 times");
eq(d.genotypeCounts["AABB"], 1, "AABB appears once");
eq(d.genotypeCounts["aabb"], 1, "aabb appears once");
eq(Object.values(d.genotypeCounts).reduce((s, v) => s + v, 0), 16, "dihybrid genotypes sum 16");
d = api.crossDi("AaBb", "aabb"); // dihybrid test cross
eq(J(d.phenotypeCounts), J({ "dom-dom": 4, "dom-rec": 4, "rec-dom": 4, "rec-rec": 4 }),
  "dihybrid test cross = 1:1:1:1");
eq(api.ratioStr([4, 4, 4, 4]), "1 : 1 : 1 : 1", "test cross ratio 1:1:1:1");
d = api.crossDi("AABB", "aabb");
eq(J(d.genotypeCounts), J({ AaBb: 16 }), "AABB x aabb = all AaBb");
d = api.crossDi("AaBB", "AaBB"); // one gene fixed strong
eq(J(d.phenotypeCounts), J({ "dom-dom": 12, "rec-dom": 4 }),
  "AaBB x AaBB: only gene A varies, 3:1 of 16");
// independence: P(both quiet) = 1/4 x 1/4 = 1/16
d = api.crossDi("AaBb", "AaBb");
eq(d.phenotypeCounts["rec-rec"] / 16, 0.25 * 0.25, "independence: 1/16 = 1/4 x 1/4");

// --- blood type ---
eq(api.bloodPhenotype("AO"), "A", "AO shows as A");
eq(api.bloodPhenotype("BO"), "B", "BO shows as B");
eq(api.bloodPhenotype("AB"), "AB", "AB shows as AB");
eq(api.bloodPhenotype("OO"), "O", "OO shows as O");
let b = api.bloodCross("AO", "BO");
eq(J(b.phenotypeCounts), J({ AB: 1, A: 1, B: 1, O: 1 }),
  "AO x BO can give all four types, 1 each");
b = api.bloodCross("AB", "OO");
eq(J(b.phenotypeCounts), J({ A: 2, B: 2 }), "AB x O = half A half B, never AB or O");
b = api.bloodCross("AO", "AO");
eq(J(b.phenotypeCounts), J({ A: 3, O: 1 }), "two type-A carriers: 1 in 4 type O");
b = api.bloodCross("OO", "OO");
eq(J(b.phenotypeCounts), J({ O: 4 }), "O x O = all O");
b = api.bloodCross("AA", "BB");
eq(J(b.phenotypeCounts), J({ AB: 4 }), "AA x BB = all AB");
for (const p1 of api.BLOOD_GENOTYPES) for (const p2 of api.BLOOD_GENOTYPES) {
  const x = api.bloodCross(p1, p2);
  eq(Object.values(x.phenotypeCounts).reduce((s, v) => s + v, 0), 4,
    `blood ${p1}x${p2} sums to 4`);
  if (p1 === "OO" || p2 === "OO")
    eq(x.phenotypeCounts["AB"] || 0, 0, `blood ${p1}x${p2} with an O parent: no AB child`);
}

// --- sex-linked recessive ---
let x = api.sexLinkedCross("Aa", "A"); // carrier mother, normal father
eq(J(x.sons), J({ normal: 1, affected: 1 }), "carrier mother: half of sons affected");
eq(J(x.daughters), J({ normal: 1, carrier: 1 }), "carrier mother: half of daughters carriers");
eq(x.daughters.affected || 0, 0, "carrier mother + normal father: no affected daughter");
x = api.sexLinkedCross("AA", "a"); // normal mother, affected father
eq(J(x.daughters), J({ carrier: 2 }), "affected father: all daughters carriers");
eq(J(x.sons), J({ normal: 2 }), "affected father: sons get mother's X, all normal here");
x = api.sexLinkedCross("aa", "A"); // affected mother
eq(J(x.sons), J({ affected: 2 }), "affected mother: all sons affected");
eq(J(x.daughters), J({ carrier: 2 }), "affected mother + normal father: daughters carriers");
x = api.sexLinkedCross("Aa", "a");
eq(J(x.daughters), J({ carrier: 1, affected: 1 }), "carrier mother + affected father: half daughters affected");
eq(J(x.sons), J({ normal: 1, affected: 1 }), "sons still depend only on mother");
x = api.sexLinkedCross("AA", "A");
eq(J(x.sons), J({ normal: 2 }), "both normal: sons normal");
eq(J(x.daughters), J({ normal: 2 }), "both normal: daughters normal");

// --- family probability ---
eq(api.binom(4, 2), 6, "C(4,2)=6");
eq(api.binom(10, 0), 1, "C(10,0)=1");
eq(api.binom(10, 10), 1, "C(10,10)=1");
eq(api.binom(52, 5), 2598960, "C(52,5) poker hands");
near(api.binomProb(0.5, 2, 1), 0.5, 1e-12, "exactly 1 head in 2 tosses = 1/2");
near(api.atLeastOne(0.25, 4), 175 / 256, 1e-12, "at least one of 4 at 1/4 = 175/256");
near(api.atLeastOne(0.25, 4), 0.6836, 0.0001, "at least one of 4 carriers' children ~68.4%");
near(api.noneOf(0.25, 4), 81 / 256, 1e-12, "none of 4 = 81/256");
near(api.allOf(0.25, 2), 1 / 16, 1e-12, "both children = 1/16");
near(api.atLeastOne(0.5, 1), 0.5, 1e-12, "one child at 1/2");
near(api.atLeastOne(0.25, 1), 0.25, 1e-12, "one child at 1/4");
eq(api.expectedCount(0.25, 4), 1, "expected 1 of 4 at 1/4");
near(api.unaffectedCarrierChance(), 2 / 3, 1e-12, "unaffected child of carriers: 2/3 carrier");
// binomial probabilities sum to 1
for (const p of [0.25, 0.5, 0.75, 0.0625]) for (const n of [1, 4, 10]) {
  let s = 0; for (let k = 0; k <= n; k++) s += api.binomProb(p, n, k);
  near(s, 1, 1e-9, `binomial sums to 1 (p=${p}, n=${n})`);
  near(api.atLeastOne(p, n) + api.noneOf(p, n), 1, 1e-12, `atLeastOne+none=1 (p=${p}, n=${n})`);
}

// --- chi-square + gamma ---
near(api.lnGamma(5), Math.log(24), 1e-9, "lnGamma(5) = ln(4!)");
near(api.lnGamma(1), 0, 1e-9, "lnGamma(1) = 0");
near(api.gammaP(1, 1), 1 - Math.exp(-1), 1e-9, "gammaP(1,1) = 1 - e^-1");
near(api.gammaQ(1, 1), Math.exp(-1), 1e-9, "gammaQ(1,1) = e^-1");
near(api.gammaP(2.5, 3) + api.gammaQ(2.5, 3), 1, 1e-9, "P + Q = 1");
// Mendel's dihybrid peas: 315, 108, 101, 32 vs 9:3:3:1 -> chi2 ~ 0.47, p ~ 0.925
let fit = api.chiSquare([315, 108, 101, 32], [9 / 16, 3 / 16, 3 / 16, 1 / 16]);
near(fit.stat, 0.470, 0.002, "Mendel peas chi-square = 0.47");
eq(fit.df, 3, "Mendel df = 3");
near(fit.p, 0.925, 0.005, "Mendel peas p ~ 0.925 (great fit)");
near(fit.expected[0], 312.75, 1e-9, "Mendel expected round-yellow 312.75");
eq(fit.total, 556, "Mendel total 556");
// perfect fit
fit = api.chiSquare([300, 100], [0.75, 0.25]);
near(fit.stat, 0, 1e-12, "perfect 3:1 chi-square = 0");
near(fit.p, 1, 1e-9, "perfect fit p = 1");
// terrible fit: 200/200 against 3:1
fit = api.chiSquare([200, 200], [0.75, 0.25]);
near(fit.stat, 133.33, 0.01, "200/200 vs 3:1 chi-square = 133.3");
ok(fit.p < 0.001, "terrible fit p < 0.001");
// known critical value: df=1, chi2=3.841 -> p=0.05
fit = api.chiSquare([0, 0], [0.5, 0.5]); // placeholder shape check only
eq(fit.df, 1, "two groups df = 1");
near(api.gammaQ(0.5, 3.841 / 2), 0.05, 0.001, "chi2 df1 critical 3.841 -> p 0.05");
near(api.gammaQ(1.5, 7.815 / 2), 0.05, 0.001, "chi2 df3 critical 7.815 -> p 0.05");

// --- simulator: seeded, sums right, settles near 3:1 ---
let sim = api.simulateCross("Aa", "Aa", 1600, 20261222);
eq(Object.values(sim).reduce((s, v) => s + v, 0), 1600, "sim sums to 1600");
const quietShare = (sim["aa"] || 0) / 1600;
ok(quietShare > 0.20 && quietShare < 0.30,
  "sim quiet share near 25%, got " + quietShare.toFixed(3));
eq(J(api.simulateCross("Aa", "Aa", 100, 42)), J(api.simulateCross("Aa", "Aa", 100, 42)),
  "same seed, same simulation");
sim = api.simulateCross("AA", "aa", 50, 7);
eq(J(sim), J({ Aa: 50 }), "sim AA x aa = all Aa, always");
const rand = api.mulberry32(1);
let inRange = true;
for (let i = 0; i < 1000; i++) { const r = rand(); if (r < 0 || r >= 1) inRange = false; }
ok(inRange, "mulberry32 stays in [0,1)");

// --- quiz answers recomputed, not trusted ---
eq(api.QUIZ.length, 6, "6 quiz questions");
for (const [i, q] of api.QUIZ.entries()) {
  ok(q.answer >= 0 && q.answer < q.options.length, `quiz ${i + 1} answer in range`);
  eq(new Set(q.options).size, q.options.length, `quiz ${i + 1} options distinct`);
  ok(q.why.length > 20, `quiz ${i + 1} has an explanation`);
}
// Q1: quiet share in Aa x Aa is 1 in 4 -> option index 1
eq(api.phenotypeCountsMono(api.crossMono("Aa", "Aa").genotypeCounts, "complete").rec, 1,
  "quiz1 recomputed: 1 of 4 quiet");
eq(api.QUIZ[0].options[api.QUIZ[0].answer], "1 in 4", "quiz1 answer text");
// Q2: test cross half short only when tall parent is Tt
eq(api.phenotypeCountsMono(api.crossMono("Tt", "tt").genotypeCounts, "complete").rec, 2,
  "quiz2 recomputed: Tt x tt half short");
eq(api.phenotypeCountsMono(api.crossMono("TT", "tt").genotypeCounts, "complete").rec || 0, 0,
  "quiz2 recomputed: TT x tt none short");
// Q3: pink x pink 1:2:1
eq(J(api.phenotypeCountsMono(api.crossMono("Rr", "Rr").genotypeCounts, "incomplete")),
   J({ dom: 1, mid: 2, rec: 1 }), "quiz3 recomputed 1:2:1");
// Q4: AB x O -> A or B only
eq(J(Object.keys(api.bloodCross("AB", "OO").phenotypeCounts).sort()), '["A","B"]',
  "quiz4 recomputed: A or B only");
// Q5: next child still 1 in 4 (independence)
near(api.binomProb(0.25, 1, 1), 0.25, 1e-12, "quiz5 recomputed: still 1 in 4");
// Q6: carrier mother, son 1 in 2
eq(api.sexLinkedCross("Aa", "A").sons.affected, 1, "quiz6 recomputed: 1 of 2 sons");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
