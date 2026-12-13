# Palestine Thanks You Changelog

<!-- https://keepachangelog.com/en/1.0.0/ -->

## [2026.12.13] 2026-12-13
### Added
- Add Snapchat to the share row. It is an ordinary link like the other seven:
  `https://www.snapchat.com/share?link=` is Snap's own documented Share Sheet
  API, a plain anchor with no SDK, no app id and no domain to register. `link`
  is its only parameter, so unlike the rest it carries no sentence — the card
  comes from the `og:` tags, as it does for Facebook and LinkedIn

- Add Instagram and TikTok through the device's share sheet, because neither
  can be reached any other way. Neither publishes a web share endpoint: Meta's
  documented Instagram intents carry media rather than a page, and TikTok's
  Share Kit is a native SDK wanting an app id and a verified domain. So those
  two call `navigator.share`, which opens the sheet the phone already has, with
  Instagram and TikTok in it if they are installed. Their titles say the sheet
  is what opens, since a logo that silently did something else would be a small
  lie, and they are not drawn at all where `navigator.share` does not exist —
  most desktop browsers. A share is counted only once the sheet reports one:
  dismissing it rejects, and a dismissal is not a share

### Changed
- Lay the share row out as two rows of six below 560px. Twelve icons cannot
  share one line at any size worth tapping, and left to wrap they broke 9 + 3,
  which reads as an accident rather than a layout — with the common 428px phone
  squarely in the band where that happened. Six at full size need 236px, which
  clears even a 280px phone, so nothing shrinks any more: the two
  shrink-to-fit steps added in 2026.10.24 existed only to force nine onto one
  line, which twelve cannot do, and they are gone

## [2026.11.01] 2026-11-01
### Added
- Add a 💬 Feedback button in the footer, opening a sheet for telling the
  developer something. What is worth hearing about a site whose whole claim is
  a list of dates is mostly one of two things, so those are the first two
  choices and they are in those words — something is wrong (a date, a source
  that no longer loads), something is missing (a state, or a date with no
  source yet) — with "something else" after them. Underneath they are sada's
  own `bug` / `add` / `other`, which is all the collector ever needs to know.
  Everything but the first field is optional, including the email, which is
  only there if someone wants a reply; only what was actually typed travels,
  with the page version for context. An address or a link that does not look
  like one keeps the Send button disabled, because nothing downstream can ask
  the sender what they meant. It is a native `<dialog>` opened with
  `showModal()`, so Escape, the backdrop and focus containment are the
  browser's; a click on the backdrop closes it too. Sending is fire-and-forget
  like every other post to sada, so the thanks says the message was handed to
  the browser rather than claiming it arrived. The button is not drawn at all
  unless sada is configured — a form that silently drops what someone took the
  trouble to write would be worse than no form

## [2026.10.24] 2026-10-24
### Added
- Add the `og:image` generator as a script, `npm run og`. The 1200x630 card was
  drawn by a throwaway script that was never committed, so the only way to
  redraw it after a state was added was to write one again. It now reads
  `public/world.json`, `src/countries.ts` and the colours out of
  `src/index.css`, so the card cannot drift from the map it is a picture of,
  and it throws rather than guessing when a colour it needs is missing.
  `scripts/og-image.mjs` writes the SVG and `scripts/og-image.swift` rasterises
  it through AppKit, which keeps the npm dependencies at none for a project
  that deliberately has almost none, at the cost of running only on macOS.
  Regenerating the card also corrects its subtitle, which the old script had
  hardcoded a shade off `--muted`

- Add three buttons above the country list for the order it is shown in:
  newest first, oldest first, and A–Z by name. Down is newest and up is
  oldest, the way a sorted column reads everywhere else — the arrow runs along
  the dates rather than pointing at where the newest row lands. The pressed
  button is the only thing on the page that says which order you are looking
  at, so it carries `aria-pressed` and the active colour. Both date orders
  break ties A–Z instead of reversing the tie-break as well, which would
  reshuffle the fourteen states of 15 November 1988 for no reason a reader
  could see. Rank comes from the dates alone, so it stays with its state in
  every order — under A–Z it stops counting and starts showing how scattered
  the dates are. The glyphs are drawn rather than set in type: a letter A as
  SVG `<text>` would be at the mercy of the reader's font, the same hazard the
  flag webfont exists to avoid

### Changed
- Move the share row out of the countries column and centre it under the map,
  where it has the width of the page rather than a third of it, and make the
  icons bigger to match: 22px inside a 36px target, up from 17px inside 27px.
  Nine icons that size no longer fit one line on a phone, so under 420px they
  give back padding and gap, and under 350px three px of size as well. The
  alternative was a row that wrapped 8 + 1, leaving copy-link stranded on a
  line of its own

### Removed
- Remove the share glyph from the left of the row — three joined nodes drawn to
  label what the row was for, with nothing behind them to click. The nine logos
  beside it already say what it is, and the row reads better as nine equal
  things than as a label followed by eight buttons and a ninth. The hidden
  "Share this page:" text it sat next to stays, so screen readers keep the label

## [2026.09.02] 2026-09-02
### Added
- Count two anonymous things through [sada](https://github.com/amerharb/sada),
  the same collector the sawt apps report to: the page was opened, and a
  share was clicked — which network, with Mastodon counted when its server
  form is actually submitted and copy-link only when the copy succeeded. No
  cookies, no identifiers, no URLs; the whole payload is
  `{ site, kind, name? }`, sent fire-and-forget so counting can never break
  the page. Off by default: it turns on only where both `VITE_SADA_ENABLED`
  and `VITE_SADA_URL` are set (Vercel has them, dev builds do not).

## [2026.08.16] 2026-08-16
### Added
- Add share links between the thanks text and the population bar: Mastodon,
  Bluesky, X, Facebook, LinkedIn, Reddit, Telegram, WhatsApp and copy-link, as a
  row of logos behind a share glyph rather than words. Most have a single share
  endpoint and are plain links. Two are not:
  Mastodon has no central host, since a post is composed on the server the
  reader has an account on, so its icon opens a field asking which one and
  remembers it in `localStorage`; and copy-link touches no third party at all,
  writing the URL to the clipboard and showing a tick for two seconds. Both are
  `<button>`s among the links, because they open a form or act in place rather
  than navigating and a link without an href cannot be reached by keyboard —
  they are styled to match. The Mastodon field accepts `mastodon.social`,
  `@me@mastodon.social` or a full URL, and stays disabled until the input looks
  like a host, so a typo cannot open a broken window. The count in the post
  comes from the country data, so it cannot drift from the list. Facebook and
  LinkedIn ignore any text passed to them and build their card only from the
  og: tags. Brand logos are the official marks from simple-icons (CC0); the
  share, copy and tick glyphs are drawn here
- Describe the site for link previews and search: a real
  `<meta name="description">` in place of one that just repeated the title, plus
  `og:` and `twitter:` tags and a canonical URL. These are what Mastodon, Slack
  and WhatsApp build their preview card from, so they are part of the share
  feature rather than separate from it, and a 1200x630 `og:image`
  (`public/og.png`) so the card carries the map rather than being text only.
  The picture is generated from `public/world.json` and `src/countries.ts`, so
  it matches what the site shows — but the count is baked into it, so it needs
  regenerating whenever a state is added

- Add a README covering how to run it, where the data comes from and which two
  dates deliberately depart from the UN annex, how the map geometry was made and
  why it is 50m rather than 110m, and that the link-preview image has the count
  baked in
### Changed
- Adjust the border of MA and EH
- Fix Grammar
- Shorten the web app manifest's `short_name` to 🇵🇸🙏, so it is not truncated
  when the site is added to a home screen


### Removed
- Remove the theme machinery, which never did anything: an inline script in
  `index.html` read a `theme` key out of `localStorage` on every page load, but
  nothing ever wrote that key, so the `:root[data-theme=…]` rules it would have
  triggered were unreachable. Light and dark still follow the OS through
  `color-scheme: light dark`, which needs no JavaScript

## [2026.08.02] 2026-08-02
### Added
- Number each country by its order of recognition, in a column between the flag
  and the name, #1 being the earliest — so the list counts up from the bottom.
  It is a competition ranking: states that recognized on the same date share a
  number and the next one skips past the whole tie, so the fourteen states that
  recognized on 15 November 1988 all hold #1 and the next is #15. Ranks are
  computed from the same sort key the list is ordered by, so the numbers cannot
  drift out of step with the rows
- Record each country's population, which the share bar below is summed from.
  157 come from the World Bank's SP.POP.TOTL indicator, all of them 2025, matched
  to the list by ISO code rather than transcribed. The World Bank covers member
  economies, so the two non-members are estimated separately and are rougher:
  the Holy See at 882 (2024 resident estimate including non-citizens) and the
  Sahrawi Republic at approximately 200,000, a figure that is genuinely disputed
  and split between the territory and the refugee camps in Algeria. The field is
  required, so a country cannot be added without one
- Show what share of humanity those states account for: a bar under the thanks
  text, the width of the column so it lines up with the text above and the
  country list below, filled in the same green the map paints recognizing
  states with and tracked in the same grey it paints the rest of the land.
  Under it, "7.3 B out of 8.2 B people live in a state that recognizes
  Palestine" — 89%. The total is summed from the country data rather than
  stored, so it follows the list; the world figure is the World Bank's World
  aggregate for 2025, the same indicator and year as the per-country numbers,
  so the two sides of the ratio are comparable. The bar itself is `aria-hidden`
  decoration, because the sentence under it already carries the figures and
  marking it up as a progressbar or meter would announce them twice
- Fill Palestine itself red on the map, in `#ce1126` from its flag — the same
  red as the site's favicon — so the subject of the map is distinct from the
  states that recognize it. It is deliberately not counted among them, so the
  green total stays 159
- Draw the flags with the `flags` webfont the sister projects already use
  (`public/flags.woff2`, 94 kB), instead of relying on the system emoji font.
  Windows' Segoe UI Emoji renders regional-indicator pairs as two-letter codes
  rather than flags, so 🇵🇸 appeared as "PS" and the country list became a
  column of letter boxes there. The `@font-face` carries
  `unicode-range: U+1F1E6-1F1FF`, so the family can sit at the front of the body
  stack and cover every flag on the page — the title, the thanks line, all 159
  country rows and the 🇽🇰 credit in the footer — without touching any other
  text, and the file is only fetched when a flag is actually shown. Verified
  that the font covers all 159 flags in the list plus 🇽🇰, and that a line of
  Latin text measures identically with and without it
- Add a source for the states that recognized Palestine on the day it was
  declared, 15 November 1988. The evidence is the annex to
  [A/78/846](https://docs.un.org/en/A/78/846), which lists a recognition date
  for every UN member state and gives that day for thirteen of them: Algeria,
  Bahrain, Indonesia, Iraq, Kuwait, Libya, Malaysia, Mauritania, Morocco,
  Somalia, Tunisia, Türkiye and Yemen. The country list also shows the Sahrawi
  Republic under that date; the entry says so, and notes that the annex covers
  member states only, so it is not evidence for that one

### Changed
- Sort the ranking keys with the same `localeCompare` comparison `byNewest`
  uses, rather than a bare `.sort()`. Both produce the same order for these
  fixed-width ISO dates, but the two code paths were comparing identical data
  two different ways with nothing keeping them in step
- Correct eight recognition dates against the annex to
  [A/78/846](https://docs.un.org/en/A/78/846), which lists a date for all 140
  UN member states that had recognized Palestine by April 2024 and is now the
  authority for this list: Malta 2025-09-22 → 1988-11-16, Mexico 2025-02-05 →
  2023-06-02, the Holy See 2013-02 → 2015-06-26, Brazil 2010-12-01 →
  2011-12-03, Paraguay 2005-03-25 → 2011-01-29, Papua New Guinea 1994-10-04 →
  1995-01-13, Ecuador 2010-12-24 → 2010-12-27 and Uruguay 2011-03-15 →
  2011-03-16. Every other date the annex covers now agrees with it. Two of the
  changes are contested and the sources column says so: Malta's own government
  is reported to consider the annex date wrong, and it conflicts with Malta's
  own announcement in September 2025, which keeps its own entry; Mexico's 2023
  date replaces a February 2025 statement that only restated a standing
  position
- Keep Iran at 1989-02-04 against the annex, which gives 4 February 1988 —
  nine months before the declaration it would be recognizing, so the annex is
  wrong on that row

### Fixed
- Remove a literal tab character from the middle of the A/78/846 entry's
  headline, where it rendered as a stray gap, and punctuate the headline
- Reword the unfinished-section notice, which still read "The sources is not
  finished yet" after the column was renamed from News to Sources
- Drop a stale comment on the A/78/846 entry that still described its date as a
  `0001` sentinel pinning it to the bottom, after it was given a real date

## [2026.07.26] 2026-07-26
### Added
- Lay the home page out in three parts, following the sister site
  [kosovothanksyou.com](https://www.kosovothanksyou.com) that inspired this
  one: a full-width world map on top, then the recognizing countries and the
  sources side by side beneath it. The countries take a third of the width and
  the sources two thirds, with a 300px floor on the countries column — below a
  990px viewport the two stack instead, where the list gets the full width and
  its rows stop wrapping
- Add an interactive world map. Every state that recognizes Palestine is filled
  in and hovering any country shows its name, plus the date where there is one.
  The geometry lives in `public/world.json` (~250 kB, ~90 kB gzipped) and is
  fetched rather than bundled, so the JS payload is unchanged; it is generated
  at build time from the Natural Earth 50m atlas, projected with d3-geo and
  simplified, which is why d3 and topojson are not dependencies of this project.
  The 50m resolution is deliberate: at the usual 110m, nineteen recognizing
  states have no shape at all — every microstate and small island, including
  San Marino, Andorra, Malta and Monaco. Antarctica is omitted and the viewBox
  cropped to the remaining land
- Add every state that recognizes Palestine: all 157 UN member states that have
  done so, plus two non-UN members, the Holy See and the Sahrawi Republic — 159
  in all, each with its flag, name and date of recognition, newest first and
  then A–Z. The data is parsed from the wikitext of Wikipedia's
  [International recognition of Palestine](https://en.wikipedia.org/wiki/International_recognition_of_Palestine)
  rather than transcribed by hand; ISO 3166-1 codes come from ICU region names
  and the flag emoji are derived from those codes. Two entries (the Czech
  Republic and Papua New Guinea) are marked disputed by that source and are
  included without distinction
- Add a Sources column listing each recognition with the document it rests on,
  newest first then A–Z, each headline linking to its source and tagged with the
  publisher. Where a government statement exists it is preferred over press
  coverage. The column is capped at the height of the country list and scrolls
  within it, and a notice is pinned to the bottom while it is incomplete
- Add a thanks section above the country list, in place of a plain heading,
  counting the listed states from the data rather than a hard-coded number
- Prepare country names for more than one language: a `Lang` type in
  `src/lang.ts` and `Country.name` as a total `Record<Lang, string>`, so adding
  a language code makes TypeScript point out every country still missing a name
  for it — the same trick the sister project Flags uses. Only English so far,
  and the list's A–Z ordering follows the language being shown
- Add `src/format.ts` to render a date at whatever precision is documented:
  a day (`22 September 2025`), a month where the day isn't recorded
  (`February 2013` — Equatorial Guinea, Kyrgyzstan and the Holy See), or a bare
  year. No invented days, and month-only dates sort with the rest of their
  month

### Changed
- Replace the placeholder home page with a header carrying just the title, and
  a footer, separated by a rule, holding one line — a personal-project note
  linking to the author's site and to kosovothanksyou.com, and a statement that
  the site is not affiliated with any government or political organization —
  above the "Last update" version line

## [2026.07.25] 2026-07-25
### Added
- Initial project boilerplate: Vite, React 19, TypeScript, Vercel Analytics and
  web-vitals, with light/dark theming via CSS `light-dark()`
- `vercel.json` for the Vercel deployment (framework Vite, output `dist`)
- Home page placeholder: 🇵🇸 title, a 🚧 under-construction notice and a 🇽🇰
  credit linking to the site that inspired this one, kosovothanksyou.com
