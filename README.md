# Setwise

Class tests that look like the real exam. Setwise writes original CCEA-style class tests, quizzes, revision booklets and mock papers, with full mark schemes, for CCEA GCSE and A level teachers in Northern Ireland.

## What works

- **Sign in** with an email link, Google or Microsoft. New teachers go through a two-step onboarding.
- **Classes**: year group, level, pupil count and topics covered, with no pupil names. Tick topics as you teach them. New school year: move classes up or archive them.
- **Making papers** with Claude: honest progress (planning, each question, mark scheme, checking), then review. Remake one question easier, harder or reworded, edit wording, report a problem (one free attempt per question, up to three an hour), version history, and Version B papers.
- **Mark schemes** with levels for extended answers, plus optional model answers.
- **Downloads**: exam-style PDF and editable Word files, for the paper, the mark scheme or both, with an enlarged copy for access arrangements.
- **Templates**: 32 slots with Minimal built in, plus your own (fonts and colours).
- **School branding**: name and crest on papers.
- **Google Classroom**: post a paper as an assignment or material. The mark scheme can be scheduled to appear after the due date.
- **Departments** (Better Auth organisations): invites, roles, a shared library, a shared credit pool for the term, per-teacher limits and requests for more.
- **Payments** with Stripe: Free, Pro, Tutor and School plans. Cancel in two clicks, pause over the summer, and a customer portal for cards and receipts.
- **Limits**: a weekly allowance on Free, a monthly one on Pro and Tutor, or the department's monthly pool. Credits are refunded automatically if a paper fails.
- **Account**: settings, download everything (zip of PDFs, Word files and CSVs) and delete your account.
- **Search** (⌘K), What's new, error pages, an admin dashboard (AI cost per paper and question reports) and phone layouts.
- **SEO and AI search**: static marketing pages, a sitemap, robots.txt, `llms.txt`, JSON-LD (Organization, SoftwareApplication, FAQPage) and a generated share image.

## Stack

| Part | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, Cache Components) | One codebase for the marketing site and the app. Marketing pages are pre-rendered static HTML, which is the best case for Google and AI search. |
| Language | TypeScript | One language from database to UI. |
| Database | Postgres with Drizzle ORM | Standard SQL that runs on any host (Neon, Supabase, RDS). Locally it uses PGlite, so you need no database to start. |
| Sign-in | Better Auth | Open source, self-hosted, with email links, Google, Microsoft and departments built in. |
| AI | Anthropic API (`claude-sonnet-5-6`) | Structured output for papers and prompt caching to keep costs down. |
| Files | `@react-pdf/renderer` and `docx` | Pure JavaScript, so they run on serverless hosts. |
| Payments | Stripe | Checkout, customer portal and webhooks. |
| Email | Resend | Sign-in links, invites and "paper ready" emails. |
| Styling | Tailwind CSS 4 and a WebGL glass engine | The real refractive glass from the design mock-up, with a moving dot background. It falls back to plain panels without WebGL and respects reduced motion. |

## Run it locally

Use Node 20.9 or later.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. With no other settings:

- **Database**: PGlite stores data in `.data/pglite`, and migrations run on start. Only one Setwise can use that folder at a time, because opening it twice can damage every saved paper. A second one stops with a message, and `.data/pglite.lock` records which process has it.
- **Email**: nothing is sent. Sign-in links are shown on the "Check your email" page.
- **AI**: with the dummy key, Setwise runs in **demo mode**. It writes realistic sample papers, without calling Claude, so you can try every screen. Each paper is labelled as a demo. For 42 units, [`src/lib/ai/samples`](src/lib/ai/samples) holds a complete paper that was answered by a second Claude and corrected. Choose the same unit, topics, type, marks and minutes to see it whole. Sixteen of them also have a complete Version B. Other choices use the questions, or first parts of questions, that fit, then placeholders. No teacher has checked these papers.
- **Google, Microsoft and Stripe**: their buttons are hidden or disabled until you add keys.

## Settings

Copy `.env.example` to `.env.local` and fill in what you need.

| Setting | What it's for |
| --- | --- |
| `BETTER_AUTH_SECRET` | A long random string. Generate one with `openssl rand -hex 32`. |
| `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL` | The site address, such as `https://setwise.co.uk` |
| `NEXT_PUBLIC_SUPPORT_EMAIL`, `NEXT_PUBLIC_SCHOOLS_EMAIL` | Shown on the help, about and plans pages, and in the organisation schema. Leave blank to hide |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` | Codes from Google Search Console and Bing Webmaster Tools, added as meta tags |
| `LEGAL_NAME`, `LEGAL_ADDRESS`, `LEGAL_PHONE`, `LEGAL_ICO_NUMBER`, `LEGAL_DATABASE_HOST`, `LEGAL_DATABASE_REGION` | Who runs Setwise and where its database is. They fill in the terms, privacy notice, school agreements and order emails. Until these and `NEXT_PUBLIC_SUPPORT_EMAIL` are all set, those pages say they are drafts and nobody can buy a plan. The pages are built once, so deploy again after a change |
| `LEGAL_COMPANY_NUMBER`, `LEGAL_VAT_NUMBER` | Set these only if the business is a registered company or is registered for VAT |
| `DATABASE_URL` | A Postgres connection string. Leave it empty locally to use PGlite. Production needs it. |
| `ANTHROPIC_API_KEY` | A real key turns off demo mode. |
| `ANTHROPIC_MODEL` | Defaults to `claude-sonnet-5-6` |
| `AI_DISABLED`, `AI_DAILY_LIMIT_PENCE` | Set the first to `1` to stop provider calls. Estimated daily spend defaults to £10, resetting at London midnight. |
| `AI_SECOND_CHECK` | On unless set to `off`. A second request answers each new question, compares it with the mark scheme and has a wrong one corrected once. It never fails a paper and is skipped when time is short. |
| `AI_FIGURES` | On unless set to `off`. Lets new papers in maths, science and similar subjects print graphs, bar charts, line diagrams, circuits and set-out equations. Turn it off if Claude refuses the larger answer format; papers go back to words and tables. |
| `AI_INPUT_USD_PER_MILLION`, `AI_OUTPUT_USD_PER_MILLION` | Supply both rates for any model other than Sonnet 5.6 or 5.5. Review cache multipliers too. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Real emails. The sending domain must be verified in Resend. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in and Google Classroom |
| `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`, `MICROSOFT_TENANT_ID` | Microsoft sign-in (`common` allows any school) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO`, `STRIPE_PRICE_TUTOR`, `STRIPE_PRICE_SCHOOL_SEAT` | Payments. Nobody can buy until the webhook secret is set, because Setwise learns about payments from it |
| `PUSH_PUBLIC_KEY`, `PUSH_PRIVATE_KEY` | Phone notifications when a paper is ready. Make a pair with `npx web-push generate-vapid-keys`. Leave both blank to turn them off |
| `ADMIN_EMAILS` | Comma-separated emails that can open `/admin` and get alerts |
| `NEXT_PUBLIC_SENTRY_DSN` | Error reports to Sentry. Leave blank to turn them off |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`, `NEXT_PUBLIC_PLAUSIBLE_HOST` | Cookie-free analytics with Plausible, so no cookie banner is needed. The host defaults to `https://plausible.io` |
| `CRON_SECRET` | A long random string. Vercel sends it to `/api/cron/stalled`, which recovers interrupted work and releases failed charges, and to `/api/cron/daily`, which retries refunds and legal emails, sends payment reminders and deletes expired data |

### Google (sign-in and Classroom)

1. In Google Cloud Console, create a project and an OAuth client of type **Web application**.
2. Add the redirect URI `https://YOUR-SITE/api/auth/callback/google`, and `http://localhost:3000/api/auth/callback/google` for local testing.
3. Turn on the **Google Classroom API** and the **Google Drive API**.
4. On the consent screen, add the scopes `classroom.courses.readonly`, `classroom.coursework.students`, `classroom.courseworkmaterials` and `drive.file`. The Classroom scopes are sensitive, so Google must verify the app before anyone outside your test users can connect Classroom. Start verification early.
5. C2k schools may also need their Google admin to allow the app.

### Microsoft

Register an app in Microsoft Entra ID. Use a redirect URI of `https://YOUR-SITE/api/auth/callback/microsoft`, create a client secret, and allow accounts in any organisational directory.

### Stripe

1. Create three recurring prices: **Pro** at £9.99 a month, **Tutor** at £14.99 a month, and **School seat** at £5 a month per teacher.
2. Put their price IDs in `STRIPE_PRICE_PRO`, `STRIPE_PRICE_TUTOR` and `STRIPE_PRICE_SCHOOL_SEAT`. A department can't have more teachers, counting pending invites, than the seats it pays for.
3. Add a webhook to `https://YOUR-SITE/api/stripe/webhook` with these events: `checkout.session.completed` and `customer.subscription.created`, `updated`, `deleted`, `paused` and `resumed`.
4. Turn on the customer portal and Stripe's emailed receipts. Setwise sends its own order confirmations, payment reminders and cancellation emails.
5. In the portal settings, let customers cancel at the end of the period and don't let them switch plans. Allow quantity changes for the School seat product only.
6. For a free pilot, create a subscription in the Stripe dashboard that ends on a set date, with `referenceType` and `referenceId` in its metadata. Don't use a discount code that later turns into a paid plan.

## Deploy

To try Setwise on your own phone for free first, follow [Setwise on your phone](docs/launch/phone-app.md). For the real launch, follow the [go-live guide](docs/launch/go-live.md). It covers every account, setting, check, rollback and restore, click by click. The [support guide](docs/launch/support.md) has replies to the 20 likeliest teacher problems. In short:

1. Create a Postgres database in London (Neon has a free tier) and set `DATABASE_URL`. `vercel.json` runs the app in London (`lhr1`). If your database is somewhere else, change `regions` to match, because every page makes several database trips.
2. Run the migrations against it: `DATABASE_URL=... npm run db:migrate`.
3. Import the repo into Vercel and add the settings above.
4. Make sure function timeouts allow 300 seconds. Each worker limits provider time to 270 seconds. Test this on staging.
5. Set `CRON_SECRET`. `vercel.json` runs the stalled-paper sweep and the daily legal job once a day. On Pro, the sweep can run hourly. More often keeps a database that sleeps when idle, such as Neon, awake and costing money. The daily job returns an error if a refund or legal email is still waiting, and `/admin` shows how many.
6. Use Vercel Pro for the live site. The Hobby plan is for non-commercial use, and Vercel's data processing agreement covers only Pro and Enterprise.

### Running it

- `/admin/status` lists what still needs setting up, shows today's AI spending, and has a button that pauses paper writing at once.
- `/api/health` answers 200 when the database, its tables and the scheduled jobs are fine, and 503 when they aren't. Point an uptime checker at it once an hour.
- Alerts go to `ADMIN_EMAILS`, at most once a day for each problem.
- `npm run db:drill` backs up a made-up database, restores it into an empty one and compares every row. It needs a local Postgres socket in `PGHOST` and `PGPORT`, and refuses to run with `DATABASE_URL` set.

## Database changes

Change `src/lib/db/app-schema.ts`, then run:

```bash
npm run db:generate
npm run db:migrate
```

Locally, PGlite applies new migrations when the server starts.

## Paper writing

Read the [research](docs/assessment-evidence.md), [rendered requests](docs/prompt-preview.md), [comparison and score sheet](docs/evaluation.md) and [risk review](docs/hardening.md). Run `npm run evaluate` for the offline pairs. The live comparison needs separate approval.

How marks are won and lost in each subject lives in `src/lib/ai/general/techniques`, in our own words. Each subject has the usual share of marks for each assessment objective, marking conventions for the whole subject, and tips. A tip can be limited to certain units, mark sizes, command words, content, or kind of mark scheme, and the two that fit a part best go into its brief. A level Business keeps the same advice in the `credit` line of each tariff in its profile.

## Checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Before launch

- **Legal**: have a solicitor review the documents in `src/lib/legal`, then fill in the `LEGAL_` settings. When you change a document, change `LEGAL_VERSION` too. Prices and the 14-day, 30-day and reminder periods are in `src/lib/legal/offer.ts` and must match Stripe.
- **Claims to confirm**: the School price and VAT registration.
- **Background jobs** use the Postgres paper row as a queue. Keep the authenticated recovery schedule enabled. See [operations and restore](docs/recovery.md) for worker leases, retries, backups and rollout.
- **Google verification**: needed for the Classroom scopes, as above.
- **Email deliverability**: verify your domain in Resend. School filters hold mail from new senders.

## Project layout

```
src/app/(opening)     the opening page at /: sign in and one line on what Setwise does
src/app/(marketing)   public pages: how it works, pricing, help, CCEA Business, legal
src/app/(auth)        sign-in, check email, onboarding, invites
src/app/(app)         the signed-in app
src/app/actions       server actions
src/app/api           auth, paper status and files, search, export, Stripe webhook
src/lib/ai            prompts, Claude calls, demo papers, the generation pipeline
src/lib/curriculum    subjects, units and topics; catalogue/ holds one definition per subject
src/lib/export        PDF and Word rendering
src/lib/glass         the WebGL glass engine
src/lib/db            Drizzle schema (auth and app tables)
drizzle/              SQL migrations
assets/fonts          paper fonts (Inter, Atkinson Hyperlegible, Lora; SIL Open Font Licence) and DejaVu for symbols and code
```

## Adding a subject

Each subject is one `subject({...})` entry in `src/lib/curriculum/catalogue`: its id, name, exam board, assessment objectives, permitted command words, level bands, rules, and a `unit(...)` for each exam paper. A unit gives the length, total marks, the marks for each part of the live paper, and a short description of what each topic covers in your own words. Add it to `CATALOGUE` in `catalogue/index.ts` and it appears in sign-up, classes, paper creation and the public subject pages.

Then add the subject's marking advice to `TECHNIQUES` in `src/lib/ai/general/techniques/index.ts`. `npm test` fails if a subject has none, or if a tip names a unit or mark size the subject doesn't have. Use `pointMarked` for large parts that live papers mark point by point, such as a design question.

`npm test` checks that every unit's marks add up and that a quiz, class test and mock can be planned for it. Set `mock: false` for units without a written paper Setwise can match. A new board needs only a different `board` value and id prefix. A level Business Studies is the exception: it has its own hand-written profile in `src/lib/ai/profiles`.
