# SEO and AI search audit

Run on 19 December 2026 against a local production build (`npm run build && npm start`), before launch. Four skill sets were used:

- **seo-1** (Open SEO, Ryze): Search Console, GA4 and Ads workflows
- **seo-2** (GEO Optimizer): the `geo` CLI, version 4.33.0
- **seo-3** (GEO-SEO): citability scorer, crawler, llms.txt, schema, technical and content checks
- **seo-4** (Marketing skills): the seo-audit, ai-seo, schema, site-architecture, programmatic-seo and content-strategy playbooks

## Scores

GEO score from `geo audit` (0 to 100; 68 to 85 is "good"):

| Page | Before | After |
|---|---|---|
| `/` | 69 | 77 |
| `/pricing` | 60 | 76 |
| `/help` | 65 | 78 |
| `/ccea-business` | 63 | 78 |
| `/ccea-business/as-1` (new) | – | 73 |
| `/ccea-business/a2-2` (new) | – | 74 |
| `/about` (new) | – | 82 |
| `/privacy`, `/terms` | 54 | 58 |

Average citability score from seo-3 (0 to 100, passage-level):

| Page | Before | After |
|---|---|---|
| `/` | 37.8 | 43.2 |
| `/pricing` | 28.5 | 36.2 |
| `/help` | 46.0 | 41.3 (11 passages, up from 1) |
| `/ccea-business` | 34.0 | 38.2 |

## What was fixed

**Technical**
- Home page had no canonical URL; every page lacked `og:url`. Added both through one `pageMeta()` helper.
- Home meta description was 212 characters; cut to 155. Privacy and terms reused the home description; each now has its own.
- Weak titles: "Pricing", "Help". Now "Pricing: Free, Pro at £7.99 a month, and School plans" and "Help and FAQs".
- `robots.txt` had a `Host:` line with a full URL, which is invalid. Removed.
- Sitemap had no `lastmod`. Added, along with the new pages.
- Support and invoice emails were hard-coded as `example.com` on public pages. They now come from `NEXT_PUBLIC_SUPPORT_EMAIL` and `NEXT_PUBLIC_SCHOOLS_EMAIL` and are hidden when unset.
- Google Search Console and Bing verification tags can be set from the environment.
- Lists on the CCEA pages had lost their bullets. Restored.

**Structured data**
- Home: one `Organization` (with `@id`), a `WebSite`, and `SoftwareApplication` with all three plans.
- Pricing: replaced an incomplete `Product` with `SoftwareApplication` offers, each with a description.
- `BreadcrumbList` on every inner page; `dateModified` and an organisation `author` on the content pages; `AboutPage` on About.
- FAQ schema kept on Help. Google no longer shows FAQ rich results, but other engines read it.

**Content (for AI answers and search)**
- Home: a "What is SetAndMark?" section that answers the question in one self-contained paragraph and links to every unit.
- Pricing: plain-language summary of the plans, a "What a credit buys" table, and billing questions. The page had 132 words and was flagged as thin.
- CCEA Business: how the A level is examined (four units, all external, AS 40% and A2 60%, synoptic at A2), with a link to the CCEA specification as the source.
- Four new unit pages (`/ccea-business/as-1` and so on): exam format, topics, the papers you can make, and an original example question. Each targets a search teachers make, such as "CCEA A2 1 Strategic Decision Making".
- New About page: how a paper is written, what SetAndMark won't do, contact. Linked from the footer.
- Help: questions grouped under headings, three new answers on paper types, credits and cancelling.
- `llms.txt` now lists the unit pages and About. New `/pricing.md` gives plans and credit costs in plain text for AI agents.

## What could not run, and why

- **seo-1, all eight workflows.** They need Search Console, GA4 or Google Ads data through the Ryze connector, and the site has no traffic yet. Run them about a month after launch.
- **`geo citations` and the brand-mention scanner.** These query live AI engines and public sites about the brand. They mean nothing before launch.
- **Core Web Vitals.** These need the live site in PageSpeed Insights.

## Left as is, on purpose

- **AI training crawlers** (`GPTBot`, `ClaudeBot`, `Google-Extended`) are allowed, like every other bot. Blocking them is a policy choice and doesn't affect AI search; decide before launch.
- **`/.well-known/ai.txt`, `/ai/*.json` and WebMCP attributes** were suggested by `geo`. They are the tool's own conventions with no adoption by search engines, so they weren't added.
- **"Keyword stuffing" warnings** on `business`, `paper` and `credits` are false positives: "Business" is the subject's name and appears in every unit name.
- **No `sameAs` links** in the organisation schema, because SetAndMark has no public profiles yet.
- **Unknown unit URLs** show the not-found page with `noindex`, but return status 200 because the page streams. Search engines treat this as a soft 404, which is fine.

## Before and after launch

1. Set `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPPORT_EMAIL` and the two verification codes, then add the site to Google Search Console and Bing Webmaster Tools and submit the sitemap. ChatGPT and Copilot draw on Bing's index.
2. Add cookie-free analytics (for example Vercel Web Analytics or Plausible) so AI referral traffic can be measured. GA4 would need a cookie banner in the UK.
3. When public profiles exist (LinkedIn, a teacher community listing), add them as `sameAs` in `organizationLd()` in `src/lib/site.ts`.
4. Content plan, in order of likely value: a guide to CCEA Business command words; how levels-based marking works at AS and A2; one revision guide per topic, built from the same curriculum data. Each should be genuinely useful on its own, not a thin template.
5. Get mentioned where Northern Ireland Business teachers already look, such as TES and teacher groups online. Third-party mentions are what AI engines use to recommend one tool over another.
6. A month after launch, run seo-1's `seo-audit`, `rank-tracking` and `ai-visibility`, and `geo audit` against the live URL, and compare with this report.
