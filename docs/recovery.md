# Recovery and operating limits

## Before a release

Keep the PR in draft until the owner approves release. Use a separate staging database. Drain existing workers before changing versions. Run `npm run db:migrate` against staging, verify the additive 0002 migration and rehearse rollback. Revert application code with the additive columns left intact. Avoid dropping receipts or historical costs. Older workers lack fencing, so never run both versions at once. Never apply schema generation to a live database.

## Resuming work

The credit and queued paper commit in one transaction. [Next after](https://nextjs.org/docs/app/api-reference/functions/after) is a best-effort first wake-up. Any retry must win a database claim. A poll or the authenticated scheduled route can restart an unclaimed queue entry after four minutes. A claimed worker gets six minutes without progress before one replacement is allowed. Old jobs lacking a worker token retain their old timeout. Worker IDs fence all progress, final publication and failure writes. A second abandoned worker fails and the same transaction returns the charge. Interrupted paid remakes are released after six minutes by the sweep. An expired worker cannot publish.

The job restarts from the request, including Version B choices. There is no partial question checkpoint. A crash can waste one attempt's provider tokens. A provider request whose response is lost cannot be priced exactly. The daily reservation remains conservative. No extra service is required. The existing [Vercel cron](https://vercel.com/docs/cron-jobs/usage-and-pricing) runs daily. Without an open paper, recovery can therefore wait until the next run, longer under backlog. A sweep checks 100 papers and starts up to two at once. It starts new batches for 15 seconds. On an existing plan that supports it, a more frequent trigger reduces this delay. Confirm the hosting plan permits the intended commercial use.

## Time and spending

These are planning estimates for an ordinary paper, not measurements of Claude. Budget 40 seconds for the plan, two groups of up to three questions at 55 seconds each, 60 seconds for a single quality repair and 10 seconds for local checks and saving. That makes 220 seconds. The worker shares one 270-second deadline across calls, including any repair and at most one brief retry for throttling or overload. A call gets at most 80 seconds. A run can still time out. Keep the platform [duration](https://vercel.com/docs/functions/configuring-functions/duration) at 300 seconds. Database stalls and cold starts can consume the remaining margin.

Set AI_DISABLED to 1 to stop new provider calls. Existing in-flight responses may finish. AI_DAILY_LIMIT_PENCE defaults to 1000. Each call first reserves an estimate using request bytes, schema overhead and the output cap. Only known usage settles it. The price calculation assumes 79p per dollar, five-minute cache writes at 1.25 times normal input and reads at 0.05 times normal input for Sonnet 5.6 and 5.5. The cap is a local estimate. Reconcile with the provider bill and set an account limit separately. Admins are emailed at 80% of the limit and when it is reached, once a day each. For an immediate stop without a deployment, use **Pause paper writing** on `/admin/status`. It is stored in the database and checked before every provider call. Email delivery has been tested only against a local stand-in for Resend.

## Backup drill

Run `npm test -- tests/restore.test.ts`. It migrates an empty memory database, inserts synthetic records through Drizzle, calls [PGlite dumpDataDir](https://pglite.dev/docs/api), closes the source, restores a separate instance, reapplies migrations and checks the user, paper JSON, history and charge.

For PostgreSQL run `npm run db:drill` with `PGHOST` and `PGPORT` set to a disposable local socket. It fills a new database with synthetic teachers, papers, history and charges, takes a `pg_dump`, damages the original, restores into an empty database, reapplies migrations, then compares every row, index and constraint. CI runs it on each change. On 26 December 2026 it restored 1,295 rows in 37 tables on PostgreSQL 16. Separately, a production build made a paper on PostgreSQL, that database was dumped, restored and deleted, and the paper opened and downloaded as PDF and Word from the restored copy.

For managed Postgres use provider snapshots or a [custom-format dump](https://www.postgresql.org/docs/current/app-pgdump.html). The following rehearsal requires two isolated staging databases and an empty restore target. Keep connection settings in a protected service configuration. Do not use production credentials. Keep the archive private, encrypted and outside the repository.

```sh
pg_dump --format=custom --file=setandmark-rehearsal.dump --dbname=service=setandmark_staging
pg_restore --list setandmark-rehearsal.dump
pg_restore --exit-on-error --single-transaction --no-owner --no-acl --dbname=service=setandmark_empty_restore setandmark-rehearsal.dump
```

Keep the restored site offline with outbound services and cron disabled. Verify migration history, counts, a sample download, version history and net credits. Reconcile Stripe changes and outstanding jobs before any cutover. Retain the original database until an authorised recovery is verified. The [Postgres restore](https://www.postgresql.org/docs/current/app-pgrestore.html) procedure still needs a drill with the intended host. The [go-live guide](launch/go-live.md#restore-the-database) has the steps for Neon.
