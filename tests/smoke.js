// Smoke test: runs the page's whole script against a minimal DOM stub.
// Catches syntax errors and crashes in first paint. It does NOT replace
// opening the page in a real browser.
// Run: node tests/smoke.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const script = html.split("<script>")[1].split("</script>")[0];

// Default input values, mirroring the HTML defaults.
const defaults = {
  "trait": "pea", "custom-letter": "A", "model": "complete",
  "x-mother": "Aa", "x-father": "A",
  "f-p": "0.25", "f-n": "4"
};
function makeEl(id) {
  return {
    id, value: defaults[id] !== undefined ? defaults[id] : "",
    textContent: "", innerHTML: "", className: "", style: {}, dataset: {},
    classList: { add() {}, remove() {} },
    addEventListener() {},
    getAttribute() { return "0"; }
  };
}
const els = {};
const sandbox = {
  console,
  document: {
    getElementById: id => (els[id] = els[id] || makeEl(id)),
    querySelectorAll: () => []
  }
};
vm.createContext(sandbox);
vm.runInContext(script, sandbox);

const checks = [
  ["mono default Tt x Tt phenotype ratio 3 : 1", els["mono-ph-ratio"].textContent === "3 : 1"],
  ["mono genotype ratio 1 : 2 : 1", els["mono-gt-ratio"].textContent === "1 : 2 : 1"],
  ["mono grid shows tt short child", els["mono-grid"].innerHTML.includes("tt") &&
    els["mono-grid"].innerHTML.includes("Short")],
  ["mono plain words mention hidden quiet copy",
    els["mono-plain"].innerHTML.includes("hides a quiet copy")],
  ["dihybrid default ratio 9 : 3 : 3 : 1", els["di-ph-ratio"].textContent === "9 : 3 : 3 : 1"],
  ["dihybrid grid has 16 child cells",
    (els["di-grid"].innerHTML.match(/<td/g) || []).length === 16],
  ["blood AO x BO shows all four types",
    ["Type A", "Type B", "Type AB", "Type O"].every(t => els["blood-bars"].innerHTML.includes(t))],
  ["sex-linked summary shows colour-blind sons",
    els["x-summary"].innerHTML.includes("Colour-blind") &&
    els["x-plain"].innerHTML.includes("never passes this trait to his son")],
  ["family at-least-one of 4 at 1/4 is 68.4%", els["family-kpis"].innerHTML.includes("68.4%")],
  ["family plain words show 2/3 carrier chance", els["family-plain"].innerHTML.includes("2/3")],
  ["learn section rendered", els["learn-list"].innerHTML.includes("Test cross")],
  ["quiz rendered 6 questions", (els["quiz"].innerHTML.match(/quiz-q/g) || []).length === 6]
];
let fail = 0;
checks.forEach(([name, ok]) => { console.log((ok ? "ok  " : "FAIL") + " " + name); if (!ok) fail++; });
console.log(fail ? "\nSMOKE FAILED" : "\nSMOKE OK (" + checks.length + " checks, zero errors)");
process.exit(fail ? 1 : 0);
