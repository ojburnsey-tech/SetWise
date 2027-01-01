import { processorTable } from "@/lib/processors";
import { contactLine, legalIdentity, whoWeAre } from "./identity";

export function privacyText(id = legalIdentity()) {
  return `
## 1. Who we are

${whoWeAre(id)} We are registered with the Information Commission (the ICO) under number ${id.icoNumber ?? "[ICO registration number]"}.

${contactLine(id)} Use the same details for any question, request or complaint about your personal data. We don't have a data protection officer because the law doesn't require us to appoint one.

This notice covers visitors to the website, people with a Setwise account, people invited to join a department, and people who contact us.

## 2. When a school is responsible instead of us

We are the controller for your account, which means we decide how and why your personal data is used.

If your school buys the School plan, the school is the controller for the department it runs in Setwise: who is a member, their roles and limits, and what is shared in the department. We handle that information for the school under our [school data agreement](/school-data-agreement). Ask your school first about it. We remain the controller for signing in, security, billing and your own papers and settings.

## 3. Pupils

Setwise is for adults who work in education. **We don't ask for pupils' names or any other information about pupils, and you must not enter it.** A class is a name you choose, a year group, a level, a pupil count and a list of topics. If we find pupil information in Setwise, we'll delete it or ask you to, and tell the school if we need to.

## 4. What we use and why

| What | Why | Lawful basis |
| --- | --- | --- |
| Name, title, email, role, subjects, settings, and proof that you accepted our terms | To create and run your account | Contract with you. For proof of acceptance, our legitimate interest in showing what was agreed |
| Classes, papers, edits, pictures you add to a paper, versions, an exact copy of each version you print or download, templates, saved questions and their tags, school name and crest | To make, keep, reuse and print your papers | Contract with you |
| Paper choices and generated paper text sent to Anthropic | To write papers and mark schemes | Contract with you |
| Department membership, role, invitations, credit limits, usage and requests | To run a department and its shared credits | Our and the school's legitimate interest in managing the plan the school pays for |
| Department folders, papers sent for review, review decisions and comments, with who made them and when | To let colleagues check a paper before the department uses it | Our and the school's legitimate interest in helping a department check its papers |
| The email address of someone invited to a department | To send the invitation. We get it from the colleague who invites them | Our and the school's legitimate interest in letting colleagues join |
| Plan, payment status, customer and payment references, and the order and notice emails we send | To take payment, give refunds and send notices the law requires | Contract with you, and legal obligations under tax and consumer law |
| Records of past orders, cancellations and notices | To deal with disputes and show that we followed the law | Our legitimate interest in bringing or defending legal claims |
| IP address, browser type, sign-in times and counts of sign-in attempts | To keep accounts secure and stop abuse | Our legitimate interest in the security of Setwise |
| If you turn on phone notifications: the address and keys your browser gives us for that phone | To tell you when a paper is ready | Contract with you |
| Reports about a question, and messages you send us | To fix problems and answer you | Our legitimate interest in improving Setwise and helping you |
| Google or Microsoft account ID, name, email, profile picture and access tokens, if you use them | To sign you in and, if you ask, post to Google Classroom | Contract with you |
| If you use teacher connections: your profile, connections, requests, links, blocks and lists | To let you find, connect with and avoid other teachers | Contract with you |
| Copies you send to other teachers, who they went to, and whether they were saved | To deliver them and let you take back unsaved ones | Contract with you |
| Reports about a teacher or a shared item, a copy of what was reported, our decision and any appeal | To keep people safe, deal with illegal content and treat people fairly | Legal obligations under the Online Safety Act 2023, and our and other teachers' legitimate interest in safe sharing |
| Error reports and visit counts, if switched on | To fix faults and see which pages are useful | Our legitimate interest in running a reliable website |

You need to give us an email address, a name and at least one subject to have an account. Without them we can't provide one. Everything else is optional.

We don't sell personal data, use it for advertising or send marketing emails without your permission. We'll tell you before we use your data for a new purpose.

## 5. Artificial intelligence

Anthropic's Claude models write the papers. We send Anthropic your paper choices and text that Setwise has already written. We don't send your name, email, school, teacher profile, class name, notes, tags, review comments or the wording of your edits. Notes you type about a paper are matched against a fixed list, and only the matches are sent.

Anthropic's commercial terms say that it may not train its models on this content. It normally deletes it within 30 days, and can keep it for longer if it is flagged for breaking its rules or if the law requires it. We don't use your papers or classes to train AI models either.

Setwise doesn't use AI to make decisions about you, and doesn't make any decision about you with legal or similarly serious effects by automated means alone. If three teachers report the same person within 30 days, that person's profile and sharing pause automatically until someone at Setwise has checked. The rest of their account isn't affected.

## 6. Google and Microsoft

If you sign in with Google or Microsoft, we receive your name, email address, account ID and, where there is one, your profile picture.

If you connect Google Classroom, Google asks you for four permissions. We use them only to:

- list the classes you teach, so you can choose one
- create the assignment or material you ask for
- save the PDF you're posting in your Google Drive. We can see only files that Setwise created there.

Google's permission for creating assignments also covers viewing pupils' work and grades, because Google doesn't offer a narrower one. **Setwise never asks Google for pupils' work, grades or class lists.** We don't store your list of classes. For each paper you post, we keep the class it went to, its title, the link, its Google file and post numbers, and when you posted it. This stops it being posted twice and lets you update it.

Setwise's use and transfer of information received from Google APIs to any other app will adhere to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements. We don't send Google user data to Anthropic, use it to train AI models, use it for advertising, or let people read it unless you ask us to, the law requires it or it's needed for security.

You can disconnect Classroom in Settings at any time. You can also remove Setwise from your [Google Account](https://myaccount.google.com/connections). Material you've already posted stays in your Drive and Classroom until you delete it there.

## 7. Who we share it with

These companies work for us, or provide a service that Setwise needs. Stripe also uses some payment data for its own legal duties and to prevent fraud, as an independent controller. Its privacy policy explains this.

${processorTable(id)}

When you use Google or Microsoft features, those companies receive data as independent controllers under their own privacy policies.

If you turn on phone notifications, each one reaches your phone through the company behind your browser: Apple, Google, Mozilla or Microsoft. The title of your paper is encrypted, so only your phone can read it. The company can see that Setwise sent something, and when.

Other people can see some of your information:

- members of your department can see your name, your role and the papers you share
- if you send a paper for review, the department head and admins can see it, its answers unless you're holding them back, and your name. Once a colleague approves it, everyone in the department can. Editing or withdrawing it hides it from them again
- the paper's author and department admins can see comments made during a review. Everyone in the department can see comments made after approval
- department admins can also see your email address, credit use, limits and requests
- people you invite see your name, or your email address if you haven't added a name
- if you switch your teacher profile on, signed-in teachers who show their own profile can see your name, subjects and any school, role and area you add. It's off until you switch it on, and it never shows your email address
- teachers you connect with or send a link or request to can see your name, even if your profile is off
- teachers you send a copy to can see it and your name. If they save it, they keep it. Your class name, notes, tags and school crest aren't sent.

We don't tell someone who reported or blocked them. If a report is about illegal content, we may pass it to the police or the National Crime Agency.

We may also share data with professional advisers, a buyer of the business, or courts, regulators and the police where the law requires or allows it. We'll share only what's needed.

## 8. Sending data outside the UK

Some of these companies use data outside the UK, including in the United States. The table shows what protects it. "Adequacy rules" means that UK regulations have approved the protection in that country or under that scheme. "Standard contract clauses with the UK Addendum" are contract terms approved by the ICO. Email us if you'd like a copy of the safeguards. We may remove commercial details.

## 9. How long we keep it

| What | How long |
| --- | --- |
| Account, profile, classes, papers, saved questions, templates and reports about a question | Until you delete them or close your account |
| Papers you delete | They stay in Recently deleted for 30 days, so you can get them back, and are then removed with their versions, printed copies and Classroom records. You can remove one sooner from there |
| Reviews of a paper, with their decisions and comments | Until the paper or the department is deleted. Withdrawing a paper hides its review. Your comments are deleted if you close your account |
| Department folders | Until the department is deleted |
| Teacher profile, connections, blocks and lists | Until you change or remove them, or close your account. A connection that has ended or been declined is deleted after 90 days, and an unanswered request after 90 days |
| Connection links | 30 days after they expire or are used |
| Copies sent to other teachers | 12 months, or until you close your account. A copy that a teacher has saved stays with them |
| Reports about teachers and shared items | Two years after the decision, or after any appeal ends. This applies even if someone closes their account, because we may need to show how we dealt with it |
| Sign-in records, with IP address and browser | Until you sign out, or up to 30 days after you last used that sign-in. Expired records are removed daily |
| Unused sign-in links and codes | They stop working after 15 minutes and are removed daily |
| Phone notification addresses | Until you turn notifications off, sign out on that phone, remove the app or close your account. If your phone company tells us an address has gone, we delete it |
| Counts of sign-in attempts | About a day |
| Department invitations | About 30 days after they expire |
| Google and Microsoft tokens | Until you disconnect or close your account. They are encrypted |
| Orders, cancellations and notices about paid plans | Six years after the plan ends, which is the usual time limit for a contract claim in Northern Ireland |
| Payment and tax records, including those held by Stripe | Six years after the end of the tax year they belong to, or longer if tax law requires |
| Messages and complaints | Up to two years after they're settled, or six years if they concern a legal claim |
| Backups | Up to 30 days after the live copy is deleted |

When you close your account, we delete it from the live database straight away. Records of paid plans are kept as shown above and used only for tax and legal reasons. After you leave a department, it keeps a total of the credits used that term, without your name.

## 10. How we protect it

We use encrypted connections, encrypted Google and Microsoft tokens, sign-in links and codes that work once, limits on sign-in attempts and checks on who can open each paper. We don't store passwords. Only people who need access to run Setwise have it. No system is completely secure. If a breach is likely to put you at high risk, we'll tell you without undue delay.

## 11. Cookies and similar storage

We use only what Setwise needs to work, so we don't ask for cookie consent.

| Name | What it does | How long |
| --- | --- | --- |
| better-auth.session_token | Keeps you signed in | 30 days, renewed while you use Setwise |
| better-auth.state and similar | Protects sign-in with Google or Microsoft | A few minutes |
| Your 20 newest papers and mark schemes | Saved on your phone when you open Setwise from the home screen, so you can read them without internet | Until you sign out on that phone or remove the app |
| The email address you asked to sign in with | Lets you type the code from your email after switching apps | 15 minutes, or until you sign in |
| Unsaved edits and class averages you type | Kept in your browser tab so a refresh doesn't lose them. Class averages are never sent to us | Until you close the tab |

Browsers may add "__Secure-" to the start of these names. Stripe, Google and Microsoft set their own cookies when you visit their pages. If visit counting is switched on, it uses no cookies and stores nothing on your device.

## 12. Your rights

You have the right to:

- **see your data**, and get a copy
- **correct** anything that's wrong
- **delete** your data
- **restrict** how we use it
- **object** to any use that relies on legitimate interests
- **move** data you gave us to another service.

You can download your data, correct your details or delete your account yourself in Settings. For anything else, email us. It's free. We may need to check who you are. We'll answer within one month. If a request is complex we can take up to two more months, and we'll tell you why within the first month. Some rights have limits, for example where we must keep tax records.

## 13. Complaints

**You have the right to complain to us about how we use your personal data.** Email us with the subject "Data complaint", or phone or write to us using the details in section 1. We'll acknowledge your complaint within 30 days, look into it without undue delay, keep you informed and tell you the outcome.

You can also complain to the ICO, the UK's data protection regulator, at [ico.org.uk/make-a-complaint](https://ico.org.uk/make-a-complaint/) or on 0303 123 1113. The ICO will usually expect you to have contacted us first. You can also go to court.

## 14. Changes to this notice

The date at the top shows the current version. If we make an important change, we'll email account holders before it takes effect. You can ask us for earlier versions.
`;
}
