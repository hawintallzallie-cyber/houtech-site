# Fonts

Two variable faces, served from here rather than from a CDN.

| file | family | axes kept | size |
|---|---|---|---|
| `science-gothic.woff2` | Science Gothic (display) | `wght` 100-900, `wdth` 50-200 | 170 KB |
| `google-sans.woff2` | Google Sans (body) | `wght` 400-700, `opsz` 17-18 | 78 KB |

Both are SIL Open Font License 1.1; the licence texts are beside them and
must stay with the files.

## Rebuilding

`rebuild.py` takes the original Google Fonts download, pins the axes nothing
uses (`slnt` and `CTRS` on Science Gothic, `GRAD` on Google Sans), subsets to
Latin + Latin Extended-A plus the arrows, dashes and bullets this site sets,
and writes woff2 into this folder. It needs `fonttools` and `brotli`.

Run it from the folder holding the unzipped `Science_Gothic/` and
`Google_Sans/` directories:

    py rebuild.py

The sources are 2.7 MB and 5.0 MB. Almost all of that is language coverage
this site does not set; if a page ever needs Greek, Cyrillic or Vietnamese,
widen the `UNICODES` string rather than shipping the whole font.

Montserrat and Raleway came in the same download and are not used. See the
type notes in `src/styles/tokens.css` for why.
