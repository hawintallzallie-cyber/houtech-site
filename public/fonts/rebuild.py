import os, subprocess, sys

# This file's own directory, so the script runs from any checkout.
OUT = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT, exist_ok=True)

# Latin-1 plus the dashes, quotes, ellipsis and arrows this site actually sets.
#
# 2026-11-24: U+2000-206F (the whole General Punctuation block), U+2190-21FF
# (every arrow) and U+25A0-25FF (geometric shapes) came out. The site sets
# about eight characters from those three blocks; it was carrying several
# hundred outlines to get them.
UNICODES = ("U+0020-007E,U+00A0-00FF,U+2010-2015,U+2018-201D,U+2026,"
            "U+2190-2193,U+2212,U+00B7")

# kern/liga/calt rather than every layout feature. `*` keeps the small-caps,
# fractions, ordinals, alternates and positional forms the site never asks
# for - on Science Gothic that alone was 19 KB of the 52.
FEATURES = "kern,liga,calt"

JOBS = [
    # (source, pinned/clipped axes, output name)
    #
    # Axis RANGES, not just pins. An axis clipped to the span the CSS actually
    # uses throws away every master outside it. Science Gothic ships 50-200%
    # width and 100-900 weight; this site sets 100-125% and 700-800.
    # Keep these in step with the @font-face blocks in src/styles/fonts.css.
    ("Science_Gothic/ScienceGothic-VariableFont_CTRS,slnt,wdth,wght.ttf",
     ["slnt=0", "CTRS=0", "wdth=100:125", "wght=600:900"], "science-gothic.woff2"),
    ("Google_Sans/GoogleSans-VariableFont_GRAD,opsz,wght.ttf",
     ["GRAD=0", "wght=400:700"], "google-sans.woff2"),
]

for src, pins, out in JOBS:
    tmp = "pinned-" + os.path.basename(out).replace(".woff2", ".ttf")
    if pins:
        subprocess.run([sys.executable, "-m", "fontTools.varLib.instancer",
                        src, *pins, "-o", tmp], check=True)
    else:
        tmp = src
    dest = os.path.join(OUT, out)
    subprocess.run([sys.executable, "-m", "fontTools.subset", tmp,
                    f"--unicodes={UNICODES}",
                    f"--layout-features={FEATURES}",
                    "--flavor=woff2",
                    "--desubroutinize",
                    f"--output-file={dest}"], check=True)
    print(out, f"{os.path.getsize(dest)/1024:.0f} KB")
