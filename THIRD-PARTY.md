# Third-party assets

## Typefaces

| family | role | licence | where |
|---|---|---|---|
| Google Sans | display + body | SIL Open Font License 1.1 | `public/fonts/google-sans.woff2` |
| Science Gothic | the AI Cyber Range only | SIL Open Font License 1.1 | `public/fonts/science-gothic.woff2` |
| JetBrains Mono | code | SIL Open Font License 1.1 | npm `@fontsource-variable/jetbrains-mono` |

Licence texts ship beside the font files. See `public/fonts/README.md` for how
the subsets are rebuilt.

## Icons

Material Symbols (Rounded, 24px) from
[google/material-design-icons](https://github.com/google/material-design-icons),
**Apache License 2.0**. Path data is copied verbatim into
`src/components/Icon.astro`; the files were fetched from the repository and
compared byte for byte rather than retyped.

Icons used: `mail`, `call`, `arrow_forward`.

The LinkedIn and Facebook marks in that component are **not** Material - the
set contains no brand logos. They are drawn here to match the optical weight of
the Material outlines, and should be replaced with the official brand assets
before either row is published as a live link.
