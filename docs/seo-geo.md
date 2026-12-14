# LetrasPro SEO / GEO operating baseline

Adapted for an existing site from [Website-Starter-Standard](https://github.com/chenmu2024/Website-Starter-Standard/tree/942537485ad329a96c592a669d63cf864566b141), especially its SEO/GEO quality gate, project brief and release evidence templates. Reviewed 2026-10-10. The starter is a reference, not a runtime dependency.

## Protected search architecture

This is a Spanish-language text utility for a global Spanish-speaking audience. The primary task is to generate, compare and copy decorative text. Preserve existing owner-approved keywords and all 32 public routes. `scripts/fixtures/seo-baseline.json` is the accepted exact baseline for titles, descriptions, H1, canonicals and route order. Never refresh that fixture merely to make a failed check pass.

The homepage owns the existing general conversion terms, including `conversor de letras bonitas`, `conversor de letras`, `letras bonitas` and `copiar y pegar`. Platform pages own specialized usage; do not automatically move queries away from the homepage because they mention a platform. Private Search Console measurements remain outside the public repository.

| Canonical path | Existing intent / page type | Crawl path |
| --- | --- | --- |
| `/` | General decorative-text conversion / generator | Primary hub |
| `/letras-cursivas` | Cursive Unicode text / generator | Navigation, footer, related tools |
| `/letras-goticas` | Gothic text / generator | Navigation, footer, related tools |
| `/letras-graffiti` | Graffiti-inspired blocks and bubbles / generator | Navigation, footer |
| `/letras-tatuajes` | Phrase composition for tattoo references / generator | Navigation, footer |
| `/letras-tattoo` | Initials, dates and style comparison / generator | Navigation |
| `/letras-amino` | Amino titles and separators / generator | Navigation |
| `/letras-facebook` | Facebook text decoration / generator | Navigation |
| `/letras-para-instagram` | Profile text preparation / generator | Navigation, footer, related tools |
| `/nicks-para-free-fire` | Game nickname preparation / generator | Navigation, footer, related tools |
| `/letras-para-whatsapp` | Message text preparation / generator | Navigation, footer |
| `/letras-para-tiktok` | TikTok text preparation / generator | Navigation, footer |
| `/letras-para-discord` | Discord names and text / generator | Navigation, footer |
| `/repetidor-de-texto` | Repeat text / utility | Navigation |
| `/texto-glitch` | Adjustable combining-mark distortion / utility | Navigation |
| `/texto-invisible` | Copy invisible characters / utility | Navigation, footer |
| `/texto-al-reves` | Reverse/flip text / utility | Navigation |
| `/letras-grandes` | Large text / utility | Navigation |
| `/moldes-de-letras-para-imprimir` | Printable A4 letter molds / visual tool | Navigation, related tools |
| `/generador-de-firmas-bonitas` | Decorative signature graphics / visual tool | Navigation, related tools |
| `/generador-de-texto-curvo` | Curved text graphics / visual tool | Navigation, related tools |
| `/blog` | Editorial guide hub | Navigation |
| `/blog/guia-definitiva-conversor-letras-bonitas-instagram-facebook` | General conversion workflow / article | Blog hub |
| `/blog/letras-para-tatuajes-guia-estilos-goticos-cursivos` | Tattoo style selection / article | Blog hub |
| `/blog/mejores-nicks-free-fire-pubg-graffiti` | Nickname ideas / article | Blog hub |
| `/blog/como-usar-fuentes-bonitas-canva-seguidores-instagram` | Canva design workflow / article | Blog hub |
| `/blog/como-crear-kit-marca-canva-letras-esteticas` | Canva brand-kit workflow / article | Blog hub |
| `/blog/guia-combinacion-tipografica-canva-emparejar-fuentes` | Font pairing / article | Blog hub |
| `/sobre-nosotros` | Project identity and editorial method / support | Navigation, footer, author links |
| `/contacto` | Corrections and contact / support | Navigation, footer |
| `/politica-de-privacidad` | Privacy policy / legal | Footer |
| `/terminos-y-condiciones` | Terms / legal | Footer |

The tattoo routes intentionally remain separate existing destinations. Their guidance distinguishes phrases from initials/date comparisons, but that alone is not proof that search intents cannot overlap. Review query-to-page data before any future consolidation; do not change their URLs or keywords automatically.

All listed routes remain indexable, self-canonical and in the generated sitemap. Only the homepage has a trailing slash. Query parameters do not create new sitemap entries; generator search `?q=` keeps the clean-page canonical. Missing routes and articles return actual 404s with `noindex, follow`. This release does not change redirects or parameter handling.

There are no translated equivalents: use Spanish `inLanguage: es`, with no invented hreflang alternatives. Sitemap dates reflect recorded content changes in `data/contentDates.json`, not the current clock.

## Evidence and extractable content

The 13 generator pages each retain their working tool before explanatory content. The existing usage section now contains a route-specific direct answer, input, an output calculated by `convertText`, the style name, limitations and source/author attribution. This is original tool output, not proof that an external platform accepts it. Do not pad pages to a word count or generate separate AI-query pages.

| Claim or decision | Source | Checked | Refresh / fallback |
| --- | --- | --- | --- |
| Characters and their visual glyphs/fonts are different | [Unicode Consortium font FAQ](https://www.unicode.org/faq/font_keyboard.html) | 2026-10-10 | Recheck when editing technical guidance; omit unsupported new claims if unavailable |
| Example conversion and accent handling | `services/fontMaps.ts`, font tests, initial HTML | Every affected release | Rebuild and test; reject examples that differ from tool behavior |
| Platform usage tips | Editorial recommendations, explicitly limited | 2026-10-10 | Any new claim about platform limits/acceptance requires that platform's current official documentation |
| Standard SEO applies to Google AI Search; no special AI text file/schema required | [Google AI features](https://developers.google.com/search/docs/appearance/ai-features) | 2026-10-10 | Recheck before changing search/crawler policy |
| Publisher identity and logo | Visible footer, About page, owned icon | Every affected release | Do not invent legal registration, address, social profiles or credentials |
| Article author/publisher relationships | [Google Article documentation](https://developers.google.com/search/docs/appearance/structured-data/article), visible author/review date | 2026-10-10 | Preserve publication dates; modified dates must match a substantive review |

The three visual tools explain their initial SVG previews and how to reproduce them, when to use each export format, and which settings affect the output. The conversion FAQs ship their answer text in the initial HTML and remain collapsible. The build checks both the initial SVG sample and the HTML answer text.

## Entity and structured-data model

`data/siteIdentity.ts` defines shared public identities: LetrasPro (`/#organization`), the site Conversor de Letras Bonitas (`/#website`) and Equipo LetrasPro (`/sobre-nosotros#equipo-editorial`). The visible About section identifies the brand/team and describes its editorial process; article bylines link there. There are no fabricated individual authors or testimonials.

Every indexable page has a canonical `#webpage`, Spanish language, site membership and publisher. Generator pages link to their own `#application`; articles link to their own `#article`, author and publisher. About/Contact use their truthful page types. The shared graph stays consistent during client navigation.

Existing FAQ and HowTo describe visible content; their presence does not promise Google rich results. SearchAction describes the real style-search control, without promising a sitelinks search box. Automated graph validation checks syntax, identities, references and visible author/source/example content; it is not Google's Rich Results Test or a ranking guarantee.

## Search and AI policy

Keep existing `robots.txt` search-crawler policy unchanged. Training/product permissions are a separate owner decision. No AI-only duplicate pages, special schema, paid SEO services or new dependencies are introduced. `llms.txt` is optional interoperability metadata, not a prerequisite for Google AI Search, and is not added without a concrete consumer.

## Release gates and monitoring

Run `npm run typecheck`, `npm test`, `npm run build`, `npm run check:pages`, `npm run check:seo`, `npm run check:offline` and `npm run check:http`. The existing CI runs these gates. `check:pages` additionally validates the entity graph, initial-HTML examples/citations, author destinations and crawlable reachability of all 32 routes.

Before merging, visually review desktop/mobile explanation sections, author links and client navigation, and run `npm run check:deployment -- <preview-origin>`. After deployment verify the production release identifier, all 32 routes plus three missing-route cases, raw HTML/schema and referenced assets. Store the dated release evidence and private GSC export outside the public repository.

For subsequent audits compare settled GSC Web query/page periods with the saved private baseline; do not attribute same-day fluctuations to this release. Google AI features are included in overall Web reporting, so those totals alone do not isolate an AI citation effect. Use existing Cloudflare dashboard statistics for errors/performance. No new alerts or recurring automation are enabled here.

Field Core Web Vitals, Google indexing and actual AI citations are external observations, not local test results. Record unavailable measurements as unavailable. If a gate, canonical, route or core tool flow regresses, fix or revert the scoped release before expanding content.

## 2026-12-14 SEO/GEO evidence improvement
- Existing 32-page static SEO baseline and shared drift comparator are reused, not replaced. Eight existing utilities now have explicit truthful WebApplication entities linked to their WebPage and publisher. No fake ratings, screenshots, compatibility claims or new routes. Generator application features describe the actual functionality; duplicate home breadcrumb removed.
- All 13 converters show up to three distinct computed examples from the route's existing font styles, including grapheme groups and actual UTF-16 counts for the same input. Data is generated from the converter, independent of search, favorites and user input. Added Unicode primary guidance on mathematical alphanumeric presentation forms and preserving important plain text. Existing usage and metadata remain intact.
- Source checked: https://www.unicode.org/faq/ligature_digraph.html and https://developers.google.com/search/docs/fundamentals/ai-optimization-guide (standard SEO, non-commodity content; no special AI schema or llms.txt requirement). Structured-data policy: https://developers.google.com/search/docs/appearance/structured-data/sd-policies . No claim of improved rankings or AI citations; actual GSC and GEO referral/citation observations are still required. All 32 routes and exact titles/H1/descriptions/canonicals unchanged.

## 2026-12-14: legacy copy accuracy follow-up
Correct remaining unsupported popularity, verified game compatibility, guaranteed rendering and platform-format claims in visible descriptions and FAQ answers. The WhatsApp Letras Azules map consists of regional indicators (see https://www.unicode.org/reports/tr51/); Discord supports more Markdown features than bold/italic (https://support.discord.com/hc/en-us/articles/210298617-Markdown-Text-101-Chat-Formatting-Bold-Italic-Underline). Both official sources are linked on the relevant pages. No title, H1, meta description, canonical, URL, ad setting, functional implementation or crawler policy changes. Google indexing and actual platform acceptance remain unverified.

## 2026-12-14 functional coverage follow-up
Extend Spanish style-search aliases for actual existing families; preserve route filters, order, IDs and SEO metadata. WhatsApp formatting adds monospace, list, numbering, quote and inline code based on https://faq.whatsapp.com/539178204879377/ ; preserve leading/trailing whitespace and blank lines, no actual client compatibility claim. Added 21 route-specific mobile Chromium interaction probes to existing advisory QA (13 converters: current input/clipboard/favorites; eight tools: representative repeat, invisible, glitch, reverse, ASCII and actual graphic downloads). These are not exhaustive controls, Safari or third-party ad/app acceptance. No new URLs or dependencies. Candidate keyword expansions remain unapproved for launch until real query/competitor evidence is available.

- First actual tool audit (run 49200798666, job 151357649931): 18/21 passed including all 13 converters and 5 text utilities. Three graphics downloaded actual SVG and PNG, but test used logical SVG width rather than raster width. Actual PNG widths 1588, 1800, 1800 match existing 2x implementation in services/visualExport.ts. Correct the test to assert both logical SVG dimensions and both actual PNG dimensions per the existing 2x/cap policy, not change production export resolution. Re-run to validate PNG heights. No new product behavior in this fix.

## Platform workbench follow-up
PR 55: 21/21 representative real tool workflows and 128/128 rendering checks passed (49201101605); verified logical SVG and actual 2x PNG dimensions. Merged 85740583. PR 56 adds optional independent bio and nick workbenches scoped to existing Instagram, TikTok and Free Fire pages, using user-entered fields, name-only conversion, clipboard, Unicode counts and distinct nick variants. Removed prefilled fake city, age, link and player rank from old templates; no new URLs or metadata changes. New unit and browser tests verify copy and mobile expanded layout. No external platform validation, no claim of keyword demand until data arrives.

## Discord and Zalgo follow-up
PR 56 merged 15c7666 after identical tested tree was linked to current main; 21/21 tool and 128/128 page checks, 35/35 production HTTP, PR55 release verified. Discord native formatting uses official https://support.discord.com/hc/en-us/articles/210298617-Markdown-Text-101-Chat-Formatting-Bold-Italic-Underline syntax, scoped to chat; no client acceptance claim. Zalgo cleanup is independent of generator input and approximate: NFC plus removal of this generator's known marks, not a reversible transformation. Ordinary Spanish letters and emoji tested, warns about legitimate marks. Add actual clipboard tests. Existing URLs and metadata unchanged, no new dependencies.

## 2026-12-14: graphic layout follow-up
PR57 merged 486b198 after 21/21 representative interaction and 128/128 page checks; previous production 15c7666 verified. New locally defined 5x7 pixel alphabet (ASCII # and Unicode block variants), adjustable separation and actual width reporting; default outline output preserved. Printable letters: three local font families and outline thickness. Signature: letter spacing. Curved text: four local font families and letter spacing. Extend existing browser probes to inspect new settings in downloaded SVG and verify unchanged PNG dimensions. Existing 32 URLs and metadata unchanged. System fonts are not embedded; SVG rendering may differ across devices. Full circular text and multi-page print remain separate unfinished work.

## Batch printing and circular layout
PR58 merged baf3b60; 21/21 tool workflows, 128/128 rendering, 35/35 production HTTP; previous 486b198 live. Add 27-letter, 10-digit and 37-sheet A4 print sets, selected sheet preview and single-sheet PNG/SVG unchanged. Print CSS uses one sheet per page; tests verify real popup sheet sequence and Chromium PDF page count for digits. Add real full circle SVG path with radius control and existing fit/export. No direct PDF library, no new route or metadata changes; print dialogs and physical paper scale depend on browser and printer. Circle SVG still uses local fonts.
