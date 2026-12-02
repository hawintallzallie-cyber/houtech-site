# houtech-site

The portfolio website. Astro 7, static output, no framework components and no
Tailwind. Workspace-wide rules are in `PRINTER\CLAUDE.md`; this file covers
only what is specific to the site.

## Development

Start the dev server through the preview tool against `.claude\launch.json` —
the entry is `houtech-dev` on port 4322. Never start it with a shell command.

`npm run build` must pass before anything is called finished. It renders every
route, so a broken import or a missing export fails the build rather than one
page.

## Where the content lives

Pages are generated from data files, not hand-written one per route.

| File | Generates |
|---|---|
| `src/data/panels.ts` | The root doors, via `src/pages/[panel].astro` |
| `src/data/writeups.ts` | Long-form build write-ups, via `src/pages/documentation/[doc].astro` |
| `src/data/projectList.ts` | Rows on the projects index |
| `src/data/home.ts` | The landing board |

`src/pages/[panel]/[section].astro` generates sub-pages only for panels with
`kind: 'build'`, so a `reference` panel's folder is a free namespace.

`src/layouts/PanelArticle.astro` is the article layout shared by panel
write-ups and documentation write-ups. A build write-up and a panel write-up
are the same reading problem, so they use one layout.

## Diagrams

A diagram on the site is an inline `.astro` component under
`src/components/diagrams/`, registered in the `diagrams` map in
`PanelArticle.astro`. Never `<img src="*.svg">`: an external SVG cannot read
the page's custom properties, so its colours drift from `tokens.css`, and it
does not inherit the document's web fonts.

Size text inside an SVG in user units, not `rem`. The drawing scales with its
column, so a `rem` grows while the drawing around it stays put.

Wrap long SVG labels by hand into `<tspan>` elements. `foreignObject` does not
render in every context and drags the document's whole CSS cascade into the
drawing.

## Design rules

- No filler badges. Empty space stays empty.
- No redundant labels — a heading that repeats the section name is cut.
- Be wary of pill-shaped buttons. They multiply, and a page of capsules reads
  as a dashboard rather than a document.
- Align by eye against the rendered page, not by matching numbers in the CSS.
- Colours, spacing and type come from `tokens.css` only. No literal hex values
  in a component.
- Monospace is for code. Not for labels, dates or figures.

The type scale is golden: base 17px, ratio the cube root of phi (1.1740).
`--text-xs` through `--text-hero` are defined in `src/styles/tokens.css`. Add a
step there rather than writing a one-off size.

## A JSX whitespace trap

In an `.astro` template, `</strong>` followed by a newline and then text
compiles with no space between them, so a caption renders as
`never directly.Six networks`. Insert an explicit `{' '}`:

```astro
<strong>Staging is automatic; production is not.</strong>{' '}
The same plan runs against both servers.
```

This has bitten two diagram captions. Check any caption that opens with bold
lead-in text.

## Writing

Any prose read by someone other than us goes through at least one of the
skills below before it lands: page copy, figure captions, callout notes,
taglines, briefs, and explanations written in chat when the point is to teach.

| When | Skill |
|---|---|
| Explaining, teaching, documenting. Page prose, captions, code comments, commit bodies, any walkthrough in chat. | `technical-writing-voice` |
| Anything that ships on the site, or any draft that came out of a vault note. | `humanize-writing` |
| Interface copy: button and link labels, empty states, form errors, settings labels. | `bora-better-writing` |
| A page that makes a claim traceable to a source. | `ccs-fact-check` |

`technical-writing-voice` and `humanize-writing` do different jobs: the first
governs whether a sentence carries its point, the second removes the
statistical fingerprints of generated text. Run both on anything long.

The `blog-*` family is installed and is opt-in only. It optimises for search
ranking and AI citation, which is a different goal from this site's, and
invited onto a page it will reshape it into key-takeaway boxes and FAQ blocks.
Name one explicitly or it stays out of the way.

### Translating a vault note into a page

The `houtech-page` skill carries this procedure in full. In short: read the
note and its `Log\YYYY-MM-DD.md` entry, draft only from what the vault says,
run the draft through both writing skills, scrub, and leave the one line that
belongs in the user's voice as a visible `[placeholder: ...]`.

## Checking the rendered result

"Check markup" means read the newest pair in `markup\` — the `.png` and its
matching `.json` — and report against the design rules above.
