# Coursepack

**A reading list students can actually open.** Paste your course's DOIs, week by week. Coursepack formats each
citation (APA 7, Chicago author-date or IEEE) and checks whether students can read it free: the published version,
the author's accepted manuscript, only a preprint, or nothing. It makes:

- a reading list (PDF, A4): week by week, each citation, how students can read it with a link to the free copy, and
  a closing list of the readings with no free copy, for the library
- an email for students: every reading linked to a copy they can open
- a week card (PNG, 1200 × 630) for the course page or the class announcement

Built with [Hyper Elements](https://github.com/hyper-elements/hyper-elements) for the Hyper Elements Template Challenge.

**Live:** https://coursepack.rohitkashyapmrt.workers.dev

![Coursepack with a six-week course: each reading's APA citation and whether students can read it free](media/desk.png)

## Why this exists

On campus the library's subscriptions open most links without anyone noticing; students elsewhere don't always get
the same access. "The article to do an assignment in class is paywalled … The librarian was like nahh don't pay. Just
find a similar article and let your professor know. Professor let it slide but still insisted it was free"
([r/mildlyinfuriating](https://www.reddit.com/r/mildlyinfuriating/comments/1caad4v/)). From the other side: "If it's
behind a paywall for you, it was probably behind a paywall for them"
([r/Professors](https://www.reddit.com/r/Professors/comments/1xlhg43/)). And a free copy that's only a preprint isn't
quite the paper you assigned.

**A real course.** Eleven classic machine learning papers over six weeks, checked against OpenAlex on 29 November
2026: Breiman's *Random Forests* and Jobin, Ienca and Vayena's AI ethics review are free in their published form, and
Rudin's paper as the accepted manuscript (on arXiv); LeCun, Bengio and Hinton's *Deep learning* and three more are free
only as preprints; AlphaGo, ResNet and Jordan and Mitchell's review have no free copy found.

| Reading list (page 1) | Email | Week card |
|---|---|---|
| ![Reading list](media/list.png) | ![Email](media/note.png) | ![Card](media/card.png) |

The landing page (7 sections with an FAQ): [media/landing.jpg](media/landing.jpg). On a phone:
[media/mobile.png](media/mobile.png). The sample reading list: [public/landing/list.pdf](public/landing/list.pdf).

## How it works

| Step | What happens (`templates/_shared/pack.ts`) |
|---|---|
| **Read** | `parseList()`: DOIs in any form (bare, doi.org links, `doi:`), weeks from lines starting "#" or "Week …", a note after "\|". |
| **Access** | The OpenAlex API (`/works?filter=doi:a\|b`, 50 at a time). OpenAlex counts a work as open access when there's a URL where anyone can read the full text without paying or logging in, and picks the best free copy: publisher before repository, then published before accepted before submitted ([OpenAlex, Open access](https://help.openalex.org/data/works/open-access/)). `fromWork()` turns that into free / accepted manuscript / preprint only / no free copy, with where it's hosted. |
| **Cite** | doi.org content negotiation (`Accept: text/x-bibliography; style=apa`) hands each DOI to its registrar (Crossref, DataCite), which formats it with the CSL style. Three at a time, each tried twice, because Crossref rate-limits bursts. Harvard and MLA came back with an empty "Edited by ," from Crossref, so they aren't offered. |
| **Share** | Notes ("optional", "skim the first half") stay with their reading; a card week is chosen in the app. |

## How Hyper Elements is used

The three outputs are **Hyper Elements templates** in `templates/`. The app renders them in the browser
(`src/lib/render-route.ts`, so the site runs on Cloudflare as static files), and the CLI renders the same files.

- **Typed fields with rules:** weeks of readings as nested lists, each reading's access a `prop.choice` of four, free
  copies and DOIs as `prop.link`, the counts a typed object, the card's week an index.
- **Email lint caught a real problem:** one repository's free copy came back as an `http:` handle.net link
  (`email/lint-link-target`), so free-copy links are now upgraded to `https:`.
- **`<Document>` + `renderPdf()`** for the A4 list in Newsreader and Public Sans: access chips sized to their word,
  `Link`s to each free copy, week headings and readings as separate blocks put onto pages by estimated height, and a
  closing list for the library.
- **`<Email>`** for students, with lint (`lang`, `contrast`, `link-text`), email client checks and preview text required.
- **`<Canvas>` + `renderImage()`** for the week card, with `fit` on the course, the week title, each reading and each
  chip, and `image/overflow`, `image/glyph` and `image/fit` required.
- **Values files + CLI:** `npm run sheets` turns `docs/sample.json` into values files with `hyper-elements design new`,
  then renders all three with `hyper-elements render`.

## Run it

Needs Node 22.6+.

```bash
npm install
npm run dev            # http://localhost:3000 (landing) and /readings (the app)
```

```bash
npm test               # list parsing, access from OpenAlex, citation clean-up, values (4 tests)
npm run check          # check the three templates with their example
npm run sheets         # docs/sample.json → renders/docs/ (reading list PDF, email, card PNG)
npm run sample         # rebuild docs/sample.json from public/samples/
npm run preview:email  # the email as each email client draws it
npm run build && npx wrangler dev   # the static site, served the way Cloudflare does
```

## Sample data

`public/samples/openalex.json` is OpenAlex's answer for the eleven DOIs (OpenAlex data is CC0) and
`public/samples/citations-apa.json` the APA citations doi.org returned, both read 29 November 2026. The course, its
code and the lecturer are made up; the papers are real. "No free copy found" means none on the open web that OpenAlex
knows of; a library may still give access.

## License

MIT for the code. Fonts: Newsreader and Public Sans, SIL Open Font License 1.1.
