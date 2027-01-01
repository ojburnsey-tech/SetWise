# Support guide

The 20 problems teachers are most likely to write in about. Each has a reply you can paste and, where it helps, what to check first. These are predictions, because no teacher has used the live site yet. Update the list after the pilot.

**Before you reply**

- Aim to answer within two working days, which is what the help page says.
- Never ask for a password, a sign-in link, a sign-in code or pupils' details. If someone sends pupil details, delete the message and ask them to send it again without them.
- Look at `/admin/status` first. If several people report the same thing, it's probably Setwise.
- Reply to the address on the account. Don't discuss an account with anyone else, including a colleague or head.

## Signing in

### 1. "The sign-in email hasn't come"

**Check:** search for their address on Resend's **Emails** page. **Delivered** means their school is holding it. **Bounced** usually means a typing mistake. Nothing there means it was never asked for, or they've asked for more than five links in an hour.

> Sorry about that. Please check your junk folder first. School email systems sometimes hold messages from new senders. If it isn't there, use Continue with Google or Continue with Microsoft on the sign-in page with the same school address, and you'll go straight to your account.

Leave out the Google and Microsoft sentence if those buttons aren't on.

### 2. "The link says it has expired or was already used"

**Check:** did they use an older email, or wait more than 15 minutes? If it happens on the first click every time, their school's email scanner may be opening the link before they do. Tell whoever looks after the code, because that needs a change to Setwise. The six-digit code in the same email isn't used up by a scanner, so it usually gets them in straight away.

> Each link works once and lasts 15 minutes, and only the newest one is worth trying. Please ask for a new one, then type the six-digit code from that email instead of pressing the link. If it happens again, tell me and I'll look into it. You can also sign in with Google or Microsoft instead.

### 3. "It says my school hasn't allowed Setwise"

> Your school's IT team decides which apps staff can sign in to. I've put what they need below, so you can forward this email. Until then, choose Email me a sign-in link, which doesn't need their approval.

Paste in [the note for IT teams](#for-school-it-teams).

### 4. "My papers have gone"

**Check:** they've almost always signed in with a different address, which makes a second, empty account. In Neon, look for both addresses in the `user` table. If the papers really are missing for several people, follow [Restore the database](go-live.md#restore-the-database).

> Your papers are saved under the email address you first used. Please sign out in Settings, then sign in with your other address. Papers can't be moved between accounts, so it's best to use the same address each time.

## Making papers

### 5. "It's been writing for ages"

**Check:** `/admin/status` for a pause or a used-up limit, then Claude's [status page](https://status.claude.com).

> You can close the page while it writes, and the paper will be in All papers when it's done. If a paper stops part-way, Setwise either tries again or gives your credits back. That can take until the next morning. If it still says it's writing tomorrow, send me its title.

### 6. "This paper couldn't be written"

**Check:** the message on the paper. "Paper writing is paused" means the switch is off or the daily limit has been reached. "The paper did not pass its checks" means Setwise found a fault and wouldn't show it.

> Sorry, that one didn't finish. Your credits have gone back. Setwise checks each paper before showing it, and stops if something doesn't add up. Please try again. If it fails twice, try fewer topics or a shorter paper, and send me the unit and topics so I can look into it.

### 7. "There's a mistake in a question"

**Check:** reports are listed on `/admin`. If a fact is wrong, tell whoever looks after the code, because the same mistake may come up again.

> Thank you for catching that. Open the paper, click the question and choose to report it. Setwise rewrites it for free, once for each question. You can also change the wording yourself at no cost. Please check the mark scheme still fits if you do. AI does get things wrong, so it's always worth reading a paper before pupils see it.

### 8. "This looks like a real past paper question"

**Check:** treat this as urgent. Ask which paper, year and question, then compare them yourself. Keep a note of what you decided. If it is close, tell the teacher not to use it, and check your compliance pack.

> Thank you for telling me. Please don't use that question for now. Which paper, year and question does it remind you of? Setwise is told to write its own questions and never to copy past papers, but AI can produce something similar by chance. I'll compare them and come back to you.

### 9. "It's too easy", "too hard" or "not what we've covered"

> You can change one question without redoing the paper. Click it and choose to make it easier or harder, for 1 credit. To change its topic or marks, open the paper's menu (the three dots) and choose Swap a question. To keep future papers to what you've taught, tick the topics in your class page.

### 10. "Can it do listening, practicals or coursework?"

> Not at the moment. Setwise covers written work only. The Subjects page on the site lists every unit and topic. If there's a written unit you need that isn't there, tell me and I'll add it to the list.

### 11. "I've lost my earlier version"

**Check:** a deleted paper stays in Recently deleted for 30 days, with its history. After that, getting it back means restoring the whole database, which would undo everyone else's work, so don't offer it.

> If the paper was deleted, open All papers, choose Recently deleted and press Put back. That works for 30 days.

> Every change is saved. Open the paper's menu, choose Version history, pick the version you want and choose Go back to this version. It's free, and you can switch back again.

## Downloads and printing

### 12. "The Word file or print-out looks wrong"

**Check:** ask for the paper's title, which file it was and a photo or screenshot. The PDF is the one to trust for layout.

> Please try the PDF, which looks the same on every computer. When you print, choose A4 and 100% or Actual size. Word can move things if your version is older or a font is missing. If the PDF is wrong too, send me a screenshot and the paper's title.

### 13. "I need a version for a pupil with access arrangements"

> There are two ways. When you download, tick Enlarged copy for access arrangements. For more support, open the paper's menu (the three dots) and choose Pupil copies. There you can combine larger print, plainer wording and planning prompts. The marks stay the same, and it doesn't use credits.

### 14. "I can't see the mark scheme a colleague shared"

> Your colleague has chosen to hide it until their class has sat the paper. It appears two weeks after they shared it. If you need it sooner, ask them to change it on the paper's Share page.

## Google Classroom

### 15. "Classroom won't connect" or "Google says the app isn't verified"

**Check:** has Google finished approving the app? See [part 3 of the go-live guide](go-live.md#google). If it has, their school is probably blocking it.

> Your school's Google admin needs to allow Setwise. I've put what they need below, so you can forward this email. In the meantime, download the PDF and add it to Classroom yourself.

Paste in [the note for IT teams](#for-school-it-teams).

### 16. "I'm not sure whether it posted"

> Open the paper's Share page, choose the same class and press the button again. Setwise looks in Classroom first and updates the post if it's there, so your class won't get it twice. If only the mark scheme is missing, pressing the button again adds it.

## Plans and credits

### 17. "I've run out of credits"

**Check:** Free is 3 credits a week, Pro is 40 a month and Tutor is 60 a month. On a School plan the department shares a pool of 40 a month for each paid teacher. Every 20 marks uses 1 credit, so an 80-mark class test needs 4 and never fits on Free.

> Free gives you 3 credits a week, enough for a 40-mark class test and a quiz. They come back on Monday. The Plans page shows how many you've used. Editing wording, downloading and the ten-minute starter quizzes don't use any. If your department has a School plan, your head can raise your share.

### 18. "I paid but I'm still on Free"

**Check:** in Stripe, find the customer by email. If the payment worked, open **Webhooks** and look for a failed delivery, then resend it. If they've paid twice, refund the extra one and cancel its subscription.

> I'm sorry about that. Your payment is safe, and I'm checking it now. Please don't pay again. I'll email you as soon as Pro is on.

### 19. "I want to cancel" or "I want a refund"

**Check:** within 14 days of subscribing, they're owed all their money back even if they've used Pro. If they've asked you by email, that counts as cancelling on the day they wrote, so do it for them in time.

> You can do it in a minute. Open Plans, then Cancel Pro. If you subscribed in the last 14 days, choose Cancel today and get my money back for a full refund. After that, Pro runs until the end of the month you've paid for. Your papers stay either way. If you'd rather I did it, just reply and I will.

To add places to a School plan, the head opens **Plans**, then **Manage billing**. A school that wants an invoice needs you to set it up in Stripe.

## Privacy

### 20. "What do you do with our data?" or "Delete my account"

**Check:** a formal request to see or delete data has a one-month deadline, whether or not it uses the word "GDPR". Write down the day it arrived. Someone who is the only person running a department can't delete their own account, so do that one with them.

> We never ask for pupils' names, and papers aren't used to train AI. The privacy notice lists what we keep, how long for and the companies involved. The school data agreement is on the site for your data protection lead. You can take a copy of everything, or delete your account, in Settings under Download or delete. Cancel any paid plan first.

## For school IT teams

Replace the parts in capitals before you send it. The client IDs are in your Google and Microsoft accounts and aren't secret.

> Setwise writes practice papers and mark schemes for teachers. Only staff use it, and it never asks for pupils' names.
>
> **Email:** please allow messages from SENDING-DOMAIN. Sign-in links work once, so please exclude them from any scanner that opens links.
>
> **Web:** please allow https://YOUR-DOMAIN.
>
> **Google Workspace:** in the Admin console, open Security, Access and data control, API controls, Manage App Access. Choose Configure new app and search for GOOGLE-CLIENT-ID. Allow it for staff only. Teachers who post to Classroom also give it permission to see their classes, create assignments and materials, and add the files Setwise makes to their Drive.
>
> **Microsoft 365:** approve the app with ID MICROSOFT-CLIENT-ID in Entra, under Enterprise applications. It's used only to sign in and read the teacher's name and email address.
>
> **Data protection:** the privacy notice, the list of companies we use and the school data agreement are at https://YOUR-DOMAIN/privacy and https://YOUR-DOMAIN/school-data-agreement.

## When to escalate

| What's been reported | What to do |
| --- | --- |
| Someone can see another person's papers or account | Pause paper writing, save the details and follow the breach plan the same day |
| A pupil is at risk, or shared content may be illegal | Follow [safety.md](../legal/safety.md) |
| A letter from CCEA, a publisher or a solicitor | Don't reply yet. Take advice first. |
| The same fault from three teachers | Treat it as Setwise's fault. Check `/admin/status` and the Vercel logs. |
