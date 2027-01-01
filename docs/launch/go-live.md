# Go-live guide

Follow this from top to bottom to put Setwise on the internet. It assumes you've never done it before. Provider screens were checked against their own help pages on 26 December 2026, but nobody has yet run these steps against real accounts, so a button may have moved.

You can stop after part 2 and run a free pilot. Payments and Google Classroom can come later without redoing anything.

| Part | What you get | Roughly how long |
| --- | --- | --- |
| 1. Accounts | Everything you need to sign up for | An hour, plus waiting for the domain |
| 2. The live site | Teachers can sign in and make real papers for free | Two hours |
| 3. Google and Microsoft | One-press sign-in and posting to Classroom | An hour, plus Google's review |
| 4. Payments | Teachers and schools can buy a plan | Two hours |
| 5. Opening day | The final checks | An hour |

**Three rules**

- Keep every key in a password manager. Never put one in GitHub, an email or a chat. The code is in a public repository.
- A change to a setting in Vercel does nothing until you deploy again: **Deployments**, the three dots beside the newest one, **Redeploy**.
- Once the site is live, everything merged into `main` goes live by itself within minutes.

## 1. Accounts

| Service | What for | Plan |
| --- | --- | --- |
| A domain seller | Your web address | Any |
| [Neon](https://neon.com) | The database | **Launch** before real teachers use it. Pay for what you use. Free keeps only 6 hours of history and pauses the database if you pass its monthly limit. |
| [Vercel](https://vercel.com) | Runs the site | **Pro**, about $20 to $25 a month. Hobby is for non-commercial use and has no data agreement. |
| [Claude Console](https://platform.claude.com) | Writes the papers | Prepaid credit. It isn't refundable, so start small. |
| [Resend](https://resend.com) | Sends email | Free covers 100 emails a day, and every sign-in link counts. Move to a paid plan before a public launch. |
| [Stripe](https://stripe.com) | Payments, part 4 only | A fee on each payment |

Turn on two-step sign-in for all of them.

**Legal.** Before real teachers use the site, finish the steps in your compliance pack, including registering with the ICO and the solicitor's review. The site shows its terms and privacy notice as drafts, and nobody can buy a plan, until the legal settings in step 2.5 are filled in.

## 2. The live site

### 2.1 Database

1. In Neon, choose **New project**. Name it `setwise`. Choose the **London** region (AWS Europe West 2), which is where Vercel will run the site.
2. Open **Connect**. Turn **Connection pooling** off and copy the connection string. Save it as "Setwise database, direct".
3. Turn **Connection pooling** on and copy it again. Its address contains `-pooler`. Save it as "Setwise database, pooled".
4. In the project's settings, set the history or restore window to 7 days.
5. Open **Backup & Restore**. Turn on **Enhanced view**, choose **Edit schedule** and pick **Daily**. Keep backups for 30 days at most, because the privacy notice promises deleted data leaves the backups within 30 days.

### 2.2 Create the tables

This runs once now, and again whenever an update adds to the database. On a Windows PC:

1. Install the LTS version of Node.js from [nodejs.org](https://nodejs.org).
2. On the repository's GitHub page, choose **Code**, then **Download ZIP**. Unzip it.
3. Open the unzipped folder that contains `package.json`. Click the address bar, type `cmd` and press Enter. A black window opens.
4. Type each line and press Enter, putting the **direct** connection string between the equals sign and the last quote mark:

```bat
npm ci
set "DATABASE_URL=postgresql://..."
npm run db:migrate
```

It should finish with `migrations applied successfully`. Close the window, which forgets the connection string.

### 2.3 Email

1. In Resend, open **Domains**, choose **Add Domain** and enter a subdomain such as `mail.your-domain.co.uk`. Choose the Ireland region.
2. Copy each record it shows into the DNS page at your domain seller, exactly as written. If you use Cloudflare, turn the orange cloud off for them.
3. Wait for **Verified**. It's often 15 minutes and can take up to 72 hours.
4. Add a DMARC record. Type `TXT`, name `_dmarc`, value `v=DMARC1; p=none;`. If your domain already has one, leave it.
5. Leave open and click tracking off. Click tracking changes the sign-in links.
6. Open **API Keys** and create one that can only send. Save it.

You also need an inbox people can write to, such as `help@your-domain.co.uk`. Resend only sends, so get one from your domain seller or an email provider.

### 2.4 Claude

1. In the Claude Console, open **Billing** and buy a small amount of credit. Leave auto-reload off until you know what a normal week costs.
2. Open **Spend limits** and set a **Monthly spend limit**. This is your real safety net. Setwise's own daily limit works from an estimate.
3. Create an API key called `setwise-live`. Save it.

New accounts can have lower speed limits. If the smoke test shows "The writer is busy", check your limits in the Console.

### 2.5 Vercel

1. Choose **Add New**, then **Project**, and import the Setwise repository. Vercel recognises Next.js by itself. Don't deploy yet.
2. Add these under **Environment Variables**, for **Production** only. For the two random strings, let your password manager make 40 letters and numbers. Use a different one for each.

| Name | Value |
| --- | --- |
| `DATABASE_URL` | The **pooled** connection string |
| `BETTER_AUTH_SECRET` | Random string 1. If it ever changes, everyone is signed out and must reconnect Google. |
| `CRON_SECRET` | Random string 2 |
| `BETTER_AUTH_URL` | `https://your-domain.co.uk`, with no slash at the end |
| `NEXT_PUBLIC_APP_URL` | The same address |
| `ANTHROPIC_API_KEY` | From 2.4 |
| `AI_DAILY_LIMIT_PENCE` | `1000` means £10 a day |
| `RESEND_API_KEY` | From 2.3 |
| `EMAIL_FROM` | `Setwise <hello@mail.your-domain.co.uk>`, on the domain Resend verified |
| `ADMIN_EMAILS` | The address you sign in with. It opens the admin pages and gets the alerts. |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | The inbox from 2.3 |
| `PUSH_PUBLIC_KEY`, `PUSH_PRIVATE_KEY` | Phone notifications. In the black window from 2.2, type `npx web-push generate-vapid-keys` and copy the two keys. Keep the same pair for good, or every phone has to turn notifications on again. |
| `LEGAL_NAME`, `LEGAL_ADDRESS`, `LEGAL_PHONE`, `LEGAL_ICO_NUMBER` | Who runs Setwise. These are shown to the public. |
| `LEGAL_DATABASE_HOST` | `Neon` |
| `LEGAL_DATABASE_REGION` | `London, United Kingdom` |

Leave `TEACHER_NETWORK` out. Sharing between schools stays off until the steps in [safety.md](../legal/safety.md) are done.

3. Choose **Deploy**.
4. Under **Domains**, add your domain and copy the records it shows to your domain seller. Pick one main address, with or without `www`, and use exactly that in both address settings.
5. In the project's Git settings, set the **Ignored Build Step** to build production only. Otherwise Vercel tries to build a preview for every pull request and fails, because previews have no database. Never give previews the live keys.

### 2.6 Check it

1. Open your site and sign in with the address in `ADMIN_EMAILS`.
2. Go to `https://your-domain.co.uk/admin/status`. Everything should say **Ready** or **Optional**, except the two scheduled jobs, which first run overnight.
3. Press **Send me a test alert** and check it arrives.
4. Open `https://your-domain.co.uk/api/health`. It should start with `{"ok":true`.
5. Do the [smoke test](#smoke-test).
6. The next day, look at `/admin/status` again. Both jobs should show a time. If they don't, open **Observability**, **Schedules**, **Cron Jobs** in Vercel and choose **View Logs**. A 401 means `CRON_SECRET` has a stray space or wasn't there when you deployed.

### 2.7 Watch it from outside

Setwise can't email you if the whole site is down, so ask something else to look. Set up an uptime checker (UptimeRobot is one) to open `https://your-domain.co.uk/api/health` **once an hour** and email you if the answer isn't 200. It turns red if the database is down, a database update was missed, or a scheduled job hasn't run for 26 hours.

Hourly matters. The database sleeps after five quiet minutes and you pay only while it's awake. A check every five minutes would keep it awake all month.

## 3. Google and Microsoft

### Google

1. In [Google Cloud Console](https://console.cloud.google.com), create a project called Setwise. Enable the **Google Classroom API** and the **Google Drive API**.
2. Open **Google Auth Platform**. Fill in the branding: name, support email, home page, `/privacy` and `/terms`. Choose **External** as the audience.
3. Under **Data access**, add `classroom.courses.readonly`, `classroom.coursework.students`, `classroom.courseworkmaterials` and `drive.file`.
4. Under **Clients**, create a **Web application** with the redirect address `https://your-domain.co.uk/api/auth/callback/google`.
5. Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in Vercel and deploy again.
6. In [Search Console](https://search.google.com/search-console), add your site and choose the HTML tag method. Put the code in `GOOGLE_SITE_VERIFICATION`, deploy again and press **Verify**. Use the same Google account as the Cloud project.
7. Try sign-in and one Classroom post yourself while the app is in **Testing**. Add your address as a test user first.
8. Under **Audience**, choose **Publish app**. In **Testing**, only the test users you list can sign in, and their connection runs out after seven days.
9. Apply for verification. Google wants a reason for each permission and an unlisted YouTube video, in English, showing the permission screen, the client ID in the address bar and Setwise using each permission. Google says this can take up to 10 days.

Until Google approves the Classroom permissions, teachers who connect Classroom see an "unverified app" warning, and only 100 people can ever get past it. Ordinary Google sign-in isn't affected.

A school's Google admin may still need to allow Setwise. The steps to send them are in the [support guide](support.md#for-school-it-teams).

### Microsoft

1. In the [Entra admin center](https://entra.microsoft.com), open **App registrations**, then **New registration**. Choose **Accounts in any organizational directory and personal Microsoft accounts**.
2. Under **Authentication**, add a **Web** platform with `https://your-domain.co.uk/api/auth/callback/microsoft`.
3. Under **Certificates & secrets**, make a client secret and copy its **Value** straight away.
4. Add `MICROSOFT_CLIENT_ID` (the **Application (client) ID**) and `MICROSOFT_CLIENT_SECRET` in Vercel and deploy again.
5. Under **Token configuration**, choose **Add optional claim**, then **ID**. Add `email` and `xms_edov`. If `xms_edov` isn't in the list, add it to `optionalClaims` in the **Manifest**. It tells Setwise that the school really owns the address. Without it, a teacher who already has an account must sign in with an email link instead.
6. Leave the app's setting for unverified email addresses alone. Never set `removeUnverifiedEmailClaim` to `false`.
7. Put the secret's end date in your calendar with a reminder two weeks before. It lasts two years at most, and Microsoft sign-in stops working the day it ends.

Test with a real school account. Many schools make their IT team approve a new app first.

## 4. Payments

Rehearse everything in a Stripe **sandbox** first, before you tell anyone about the site. While sandbox keys are on the live site, anyone can use a test card to get Pro for free.

1. In a sandbox, create three monthly prices in pounds: **Pro** at £9.99, **Tutor** at £14.99 and **School seat** at £5. Copy each **price ID**. It starts with `price_`, not `prod_`.
2. Open [Webhooks](https://dashboard.stripe.com/webhooks) and choose **Create new destination**. Pick **Events on your account** and these six events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `customer.subscription.paused`
   - `customer.subscription.resumed`
3. Choose **Webhook** and the address `https://your-domain.co.uk/api/stripe/webhook`. Copy the signing secret.
4. In the [customer portal settings](https://dashboard.stripe.com/settings/billing/portal), let customers cancel **at the end of the billing period**. Leave **Switch plan** and **Pause subscriptions** off, because Setwise has its own pause. Turn **Update quantities** on for the **School seat** product only, so a department can add places. A Pro or Tutor plan must always have a quantity of 1.
5. In [email settings](https://dashboard.stripe.com/settings/emails), turn on emails for successful payments.
6. Add `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO`, `STRIPE_PRICE_TUTOR` and `STRIPE_PRICE_SCHOOL_SEAT` in Vercel and deploy again.
7. Make a **spare Setwise account** for the rehearsal, not your own. With Stripe's test card `4242 4242 4242 4242`, buy Pro and check:
   - `/plans` says you're on Pro, and the order email arrives
   - every delivery in Stripe's Webhooks page says **Delivered**
   - **Cancel today and get my money back** refunds the payment in Stripe and sends the email
   - buying Tutor instead, once Pro has ended, shows Tutor on `/plans`
   - buying again works, and pausing and ordinary cancelling do what they say
8. While it's on Pro, open **Card and receipts** and check there's no way to change the quantity. If there is, turn **Update quantities** off and change a school's places yourself in Stripe.
9. Make a second spare account. Set up a department, buy a School plan, add a place with **Manage billing** and then cancel.
10. End every sandbox subscription and don't use the spare accounts again. Their sandbox customers don't exist in live Stripe, so they could never buy a real plan.
11. Switch Stripe to live mode and repeat steps 1 to 6 with live keys. Nothing copies across by itself.
12. Buy Pro with your own card, then use the 14-day refund.

Prices also appear in `src/lib/legal/offer.ts`. Change both together, and give the notice that the terms promise.

**Free Pro for pilot teachers.** In Stripe, create a subscription for them at the Pro price, with a free trial up to a set date and set to cancel on that date. Give it `referenceType` set to `user` and `referenceId` set to their Setwise user ID, in its metadata. The ID is in the `user` table in Neon. Don't use a discount code that later turns into a paid plan.

## 5. Opening day

- [ ] `/admin/status` shows nothing left to do
- [ ] Smoke test passed today
- [ ] A test restore has been done on the real database ([below](#restore-the-database)) and you wrote down how long it took
- [ ] A teacher of each subject you're promoting has read a real paper in it
- [ ] Someone on a C2k computer has signed in by email and downloaded a paper
- [ ] You know your cost per paper from `/admin` and are happy with the daily limit
- [ ] A 40-mark paper costs you about 25p or less on average. The allowances in `src/lib/credits-plans.ts` were set on an estimate of about 12p a credit. If real papers cost much more, lower the allowances there before you open sales
- [ ] The support inbox works, and you've read the [support guide](support.md)

## Smoke test

Do this after the first deploy and after any big change. It uses 2 credits and a small amount of Claude credit.

1. In a private window, open the site and sign in by email. The email should arrive within a minute.
2. Sign up as a teacher and follow the guide to a **10-minute quiz**. It should finish within five minutes and have no "sample paper" notice.
3. Read it. The questions should suit the topic, and the marks should add up.
4. Download it as PDF and Word, and open both.
5. Change the wording of a question, then go back in **Version history**.
6. Remake one question. The credits should go down by 1.
7. On an iPhone and an Android phone, add Setwise to the home screen and sign in with the code. Open the paper from **All papers**. Turn on airplane mode, open Setwise again and check the paper and its mark scheme still open. If notifications are on, press **Send a test** in **Settings**, **On your phone**.
8. If they're on: sign in with Google and Microsoft, and post a draft to a test Classroom.
9. In Settings, open **Download or delete**, download your data, then delete this test account.
10. As the admin, open `/admin/status`. Press **Pause paper writing** and check that a new paper is refused. Turn it back on.

## When something goes wrong

Start at `/admin/status`, then Vercel's **Logs**.

| What you see | Do this first |
| --- | --- |
| Papers are wrong, or spending looks odd | Press **Pause paper writing** on `/admin/status`. It works at once, and saved papers still open. |
| It broke straight after an update | [Go back to the last version](#go-back-to-the-last-version) |
| Papers or accounts have disappeared | Pause paper writing, then [restore the database](#restore-the-database) |
| You can't open the admin page | Set `AI_DISABLED` to `1` in Vercel and deploy again |
| Every paper fails | Check Claude's credit, spend limit and [status page](https://status.claude.com) |
| Nobody can sign in by email | Check Resend's **Emails** page and your daily limit |
| A key has leaked | Make a new one at that provider, change it in Vercel, deploy, then delete the old one |

If personal data may have been seen, lost or changed, follow the breach plan in your compliance pack. You may have only 72 hours to tell the ICO.

### Alerts you may get

Alerts go to `ADMIN_EMAILS`, at most once a day for each problem.

| Alert | What it means |
| --- | --- |
| 80% of today's AI limit | A busy day, or someone overusing it. Look at `/admin`. |
| Reached today's AI limit | No more papers until midnight. Raise `AI_DAILY_LIMIT_PENCE` and deploy to allow more. |
| Can't write papers | The daily limit setting is wrong |
| Can't use its Claude account | Out of credit, over the monthly limit, or a wrong key or model name |
| Several papers have failed | Three or more in an hour. Often a Claude outage. |
| Couldn't process a Stripe update | Someone's plan may be wrong. Stripe retries for three days. |
| A 14-day refund is still owed | Finish it in Stripe. The law sets the deadline. |
| A plan email hasn't been sent | Check Resend. Setwise tries again each day. |
| A scheduled job failed or hasn't run | Look at its log in Vercel |

### Go back to the last version

1. In Vercel, open the project and choose **Instant Rollback** on the production tile.
2. Pick the last version that worked, then **Continue** and **Confirm Rollback**. It takes seconds.
3. New updates now stop going live. When the fix is ready, choose **Manage** on the same tile and promote the fixed version.

This brings back that version's settings too. It doesn't touch the database. Database updates so far only add things, so the older version can still use a newer database.

### Restore the database

This puts the whole database back to an earlier minute. Anything teachers did after that minute is lost, so choose the latest safe time.

1. Pause paper writing, and in Vercel choose **Disable Cron Jobs**.
2. Write down the time just before the problem.
3. In Neon, open the branch, then **Backup & Restore**. Pick the time and choose **Restore**. Neon keeps the broken copy as a branch with `_old_` in its name. Delete it once you're sure, and within 30 days.
4. The connection string doesn't change. Check `/admin/status` and open a few papers.
5. In Stripe, open **Webhooks**, then **Event deliveries**, and resend every event since the time you chose. Otherwise people who paid after it lose their plan.
6. Turn cron jobs and paper writing back on. Tell the teachers affected.

**Practise it before opening day.** In Neon, create a branch from an hour ago. In the **SQL Editor**, run this on the new branch and on the main one, and check the numbers make sense. Then delete the new branch.

```sql
select (select count(*) from "user") as teachers,
       (select count(*) from paper) as papers,
       (select count(*) from paper_version) as versions,
       (select count(*) from credit_event) as credits;
```

## Later updates

1. Check that GitHub's tests are green.
2. If the change adds a file to the `drizzle` folder, do [2.2](#22-create-the-tables) with the new code **before** it's merged.
3. Merge it. Vercel deploys it.
4. Open `/admin/status` and make one quiz.

Once on Vercel Pro, you can rescue stopped papers faster by changing the first schedule in `vercel.json` from `0 4 * * *` to `0 * * * *`, which is hourly. The Hobby plan refuses to deploy that.
