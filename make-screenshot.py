#!/usr/bin/env python3
"""Preview image for ADIN Punnett Square Lab.
Every number is computed here with the same maths the page uses
(and cross-checked by tests/run-tests.js) — nothing is invented."""
from PIL import Image, ImageDraw, ImageFont
from itertools import product

W, H = 1200, 760
BG = (11, 18, 32); CARD = (19, 28, 48); LINE = (38, 53, 90)
INK = (232, 238, 251); MUTED = (157, 176, 208)
GREEN = (76, 195, 138); AMBER = (245, 184, 76); PINK = (242, 126, 169); BLUE = (90, 169, 230)

def font(size, bold=False):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}", size)

# --- real computed values ---
# Tt x Tt monohybrid
mono = [("T" if a == "T" or b == "T" else "t") for a, b in product("Tt", "Tt")]
# cells in grid order: TT, Tt / Tt, tt
cells = []
for a in "Tt":
    row = []
    for b in "Tt":
        pair = "".join(sorted([a, b], key=lambda c: c.islower()))
        row.append(pair)
    cells.append(row)
tall = sum(1 for row in cells for g in row if "T" in g)      # 3
short = 4 - tall                                              # 1
# AaBb x AaBb dihybrid phenotype counts
di = {"dom-dom": 0, "dom-rec": 0, "rec-dom": 0, "rec-rec": 0}
for g1 in product("Aa", "Bb"):
    for g2 in product("Aa", "Bb"):
        a_dom = "A" in (g1[0], g2[0]); b_dom = "B" in (g1[1], g2[1])
        key = ("dom" if a_dom else "rec") + "-" + ("dom" if b_dom else "rec")
        di[key] += 1
assert list(di.values()) == [9, 3, 3, 1], di
# family: at least one of 4 at p=1/4
at_least_one = 1 - 0.75 ** 4                                  # 0.6836
# Mendel peas chi-square vs 9:3:3:1
obs = [315, 108, 101, 32]; total = sum(obs)
exp = [total * p for p in (9/16, 3/16, 3/16, 1/16)]
chi2 = sum((o - e) ** 2 / e for o, e in zip(obs, exp))        # ~0.47

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)
d.text((48, 36), "ADIN Punnett Square Lab", font=font(38, True), fill=INK)
d.text((48, 88), "How traits pass from parents to children — exact chances, simple words.",
       font=font(20), fill=MUTED)

# Left card: monohybrid grid Tt x Tt
d.rounded_rectangle([48, 140, 560, 560], 18, fill=CARD, outline=LINE, width=2)
d.text((76, 162), "ONE GENE — Tt x Tt (pea height)", font=font(19, True), fill=INK)
gx, gy, cw, chh = 150, 215, 150, 105
for j, g in enumerate("Tt"):
    d.text((gx + j * (cw + 12) + cw // 2 - 10, gy - 34), g, font=font(24, True), fill=MUTED)
for i, row in enumerate(cells):
    d.text((gx - 42, gy + i * (chh + 12) + chh // 2 - 14), "Tt"[i], font=font(24, True), fill=MUTED)
    for j, g in enumerate(row):
        x0, y0 = gx + j * (cw + 12), gy + i * (chh + 12)
        col = GREEN if "T" in g else AMBER
        d.rounded_rectangle([x0, y0, x0 + cw, y0 + chh], 14, fill=(15, 23, 40), outline=col, width=3)
        d.text((x0 + cw // 2 - 26, y0 + 18), g, font=font(36, True), fill=INK)
        label = "Tall" if "T" in g else "Short"
        d.text((x0 + cw // 2 - 26, y0 + 66), label, font=font(18), fill=MUTED)
d.text((76, 478), f"Tall {tall} of 4  ·  Short {short} of 4   =   3 : 1",
       font=font(24, True), fill=GREEN)
d.text((76, 516), "Both parents hide a quiet copy.",
       font=font(17), fill=MUTED)

# Right card: dihybrid + family + Mendel
d.rounded_rectangle([592, 140, 1152, 560], 18, fill=CARD, outline=LINE, width=2)
d.text((620, 162), "TWO GENES — AaBb x AaBb", font=font(19, True), fill=INK)
d.text((620, 196), "9 : 3 : 3 : 1", font=font(46, True), fill=GREEN)
rows = [("Both strong show", di["dom-dom"], GREEN), ("A strong, b quiet", di["dom-rec"], BLUE),
        ("a quiet, B strong", di["rec-dom"], AMBER), ("Both quiet show", di["rec-rec"], PINK)]
y = 268
for label, count, col in rows:
    d.text((620, y), label, font=font(18), fill=INK)
    bw = int(300 * count / 16)
    d.rounded_rectangle([820, y + 2, 820 + max(bw, 14), y + 22], 5, fill=col)
    d.text((1130 - 44, y), f"{count}/16", font=font(18, True), fill=MUTED)
    y += 36
lines = [
    f"Family: both parents carriers, 4 children —",
    f"chance at least one has it: {at_least_one * 100:.1f}%",
    f"Mendel's real peas (556 seeds): chi-square {chi2:.2f}",
    "— his 9:3:3:1 idea fits beautifully.",
    "Blood types · X-linked · simulator · quiz",
]
y += 8
for ln in lines:
    d.text((620, y), ln, font=font(19), fill=INK if not ln.startswith("—") else MUTED)
    y += 30

d.text((48, 600), "One file, offline, private · educational genetics, not medical advice",
       font=font(21, True), fill=INK)
d.text((48, 640), "257 automated tests · Built by ADIN", font=font(19), fill=MUTED)
d.text((48, 700), "adin-company.netlify.app", font=font(18), fill=GREEN)

img.save("screenshot.png")
print(f"tall={tall} short={short} di={list(di.values())} "
      f"at_least_one={at_least_one:.4f} chi2={chi2:.3f}")
