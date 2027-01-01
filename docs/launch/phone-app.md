# Setwise on your phone

Setwise is an app you add to your home screen from the browser. There's nothing to download from an app store. It needs Setwise to be on the internet at an `https` address, because a phone can't open `localhost` on your PC.

This page gets it onto **your own** phone for free, with no domain and no Claude credit. It's for trying it yourself, not for other teachers. When you're ready for them, follow the [go-live guide](go-live.md).

Nobody has run these steps against real accounts yet, so a button may have moved.

## What works on the free version

- The whole app, without real AI writing, payments, or Google and Microsoft sign-in. Papers come from the built-in samples and say so.
- Only you can sign in. Without your own domain, Resend sends email only to the address on your Resend account.
- Vercel's free plan is for non-commercial use. Move to Pro before you take money or invite teachers.

## Put it online, about an hour

Keep every key in a password manager. The code is in a public repository, so never put a key in GitHub.

1. **Database.** Make a free [Neon](https://neon.com) account and follow steps 1 to 3 of [2.1](go-live.md#21-database), then all of [2.2](go-live.md#22-create-the-tables).
2. **Email.** Make a free [Resend](https://resend.com) account with the email address you'll sign in with. Create an API key. Skip the domain.
3. **Notification keys, optional.** In the same black window as step 1, type `npx web-push generate-vapid-keys` and keep both keys.
4. **Site.** Make a free [Vercel](https://vercel.com) account. Choose **Add New**, then **Project**, and import the Setwise repository. Before you deploy, add these for **Production**:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | The **pooled** connection string from Neon |
| `BETTER_AUTH_SECRET` | 40 random letters and numbers |
| `CRON_SECRET` | 40 different random letters and numbers |
| `BETTER_AUTH_URL` | The address Vercel will give you, such as `https://setwise-abc.vercel.app`, with no slash at the end |
| `NEXT_PUBLIC_APP_URL` | The same address |
| `ANTHROPIC_API_KEY` | `sk-ant-dummy-replace-me`, which keeps it on sample papers |
| `RESEND_API_KEY` | From step 2 |
| `EMAIL_FROM` | `Setwise <onboarding@resend.dev>` |
| `ADMIN_EMAILS` | The address you sign in with |
| `PUSH_PUBLIC_KEY`, `PUSH_PRIVATE_KEY` | From step 3, if you did it |

5. Choose **Deploy**. Look at the address under **Domains**. If it isn't the one you typed, correct both address settings and choose **Redeploy**.

## Add it to your phone

**iPhone or iPad**

1. Open your address in Safari.
2. Press **Share**. On newer iPhones it may be behind the three dots.
3. Choose **Add to Home Screen**. If you see **Open as Web App**, leave it on. Press **Add**.
4. Open the new icon, enter your email and type the six-digit code from the email. Don't press the link in the email, because it opens Safari and not the app.

**Android**

1. Open your address in Chrome.
2. Press the three dots, then **Add to home screen** or **Install app**.
3. Open the new icon.

Then open **Settings**, **On your phone** to turn on notifications and see which papers are saved.

## Try these on a real phone

Everything here passed on simulated phones in Chrome. None of it has been tried on a real iPhone or in Safari.

- [ ] The icon and the opening screen look right, and nothing sits under the notch or the bar at the bottom
- [ ] The code signs you in, and you're still signed in the next day
- [ ] Airplane mode: open the app, then a paper, its mark scheme and **One question at a time**
- [ ] Turn on notifications, press **Send a test**, then start a paper, leave the app and wait for the message
- [ ] Download a PDF and save it to Files, then get back to the paper
- [ ] Typing in a box doesn't zoom the page, and the keyboard doesn't cover it

## Change the name or icon

The name comes from `SITE.name` in `src/lib/site.ts`. The icon is `src/app/icon.svg`. After changing it, run `npm run app:icons` to redraw every size and the opening screens. Phones that already have the app may need it removed and added again.

## How it behaves

- The 20 newest finished papers, up to 12 MB, are saved each time the app opens with internet. Signing out removes them.
- Without internet you can read papers, mark schemes and the board view. Making and editing papers needs internet.
- Updates arrive by themselves. There's nothing to reinstall.
- `scripts/phone-app.mjs` walks through all of this in Chrome, with a stalled server too, on every pull request.
