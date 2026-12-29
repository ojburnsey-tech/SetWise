import { contactLine, legalIdentity, whoWeAre } from "./identity";
import { PRICE_NOTICE_DAYS } from "./offer";

export function termsText(id = legalIdentity()) {
  return `
## 1. Who we are and what these terms cover

${whoWeAre(id)} ${contactLine(id)}

These terms are the contract between you and us when you create a Setwise account. In them, "Setwise" means the website and app, "paper" means anything Setwise makes for you, including mark schemes and model answers, and "we" means the business named above.

If you buy Pro or Tutor, the prices, payment dates and cancellation details you see before you pay are part of this contract too. If a school buys the School plan, the [School terms](/school-terms) and the [school data agreement](/school-data-agreement) apply between us and the school. These terms still apply to each teacher who uses it.

## 2. Who can use Setwise

You can use Setwise if you are 18 or over and work or train in education, for example as a teacher, tutor or member of school staff. It isn't for pupils, and pupils must not have accounts.

Setwise is offered to people in the United Kingdom.

If you use Setwise for a school, your school may have its own rules about AI tools, online accounts and sharing files. Please follow them.

## 3. Your account

Give us accurate details, keep your email account and sign-in links secure, and don't let anyone else use your account. Tell us straight away if you think someone has got in. You aren't responsible for what someone else does with your account if you took reasonable care of it.

## 4. What Setwise does, and what it doesn't

Setwise uses artificial intelligence to write practice papers and mark schemes. We use reasonable care and skill to run it, and automatic checks look for problems such as marks that don't add up. Even so, AI makes mistakes. A paper can contain a wrong fact, a wrong answer, an unfair question, an unsuitable context or a mark scheme that doesn't fit the question. It can also look like material that already exists.

**Read every paper and mark scheme before you use it with pupils, and correct anything that's wrong.** You decide whether a paper is right for your class.

Don't rely on a Setwise paper as the only evidence for a decision that matters to a pupil, such as a predicted or reported grade, entry to a course or tier, or access arrangements. Don't use Setwise to write or mark work that counts towards a qualification, such as controlled assessment or coursework.

## 5. Setwise is independent

Setwise is not run, approved or endorsed by CCEA or any other awarding body. We use exam board names, subject names and unit codes only to say which course a paper is meant to help with. Setwise papers are not official exam papers. Don't present them as official, and don't remove the line at the foot of a paper that says so.

## 6. Your papers and what you can do with them

As between you and us, you own whatever rights exist in the papers Setwise makes for you. If any of those rights belong to us, we transfer them to you when the paper is made. Your contract of employment may mean that they belong to your school instead.

The law on who owns work made by AI is unsettled, and some papers may not be protected by copyright at all. Setwise can also produce similar questions for different teachers. We can't promise that a paper is unique or that nobody else can use something like it.

You can print, copy, change and share your papers for teaching, with your pupils, your colleagues and your school, including in lessons you charge for and through Google Classroom. You can also send copies to teachers at other schools through Setwise, as section 19 explains. You agree not to:

- sell papers, or publish them as a collection or a question bank
- use papers or Setwise to build or train a competing product or an AI model
- pass a paper off as an official exam paper.

You give us permission to store, copy, change and display your papers and settings only so that we can run Setwise for you, keep it secure and look into problems you report. That permission ends when they are deleted, apart from copies in backups, which are removed on the timetable in our [privacy notice](/privacy).

## 7. What you put into Setwise

You're responsible for what you type or upload, such as class names, titles, notes, tags, comments, edits, pictures and a school crest. Only add material you have the right to use. Get your school's permission before you add its crest. Don't add photos of pupils.

**Never enter information about a pupil**, such as a name, initials, a candidate number, results, health or special educational needs. Setwise doesn't need it.

## 8. Fair use

You agree not to:

- break the law, or use Setwise to harass, deceive or discriminate against anyone
- copy exam papers, textbooks or other people's work into Setwise without permission
- try to get around credit limits, for example with several accounts
- share your account, or resell access to it
- use scripts, scrapers or bots to use Setwise or collect its content
- try to break, overload, reverse engineer or get unauthorised access to Setwise, except where the law allows it. If you find a security problem, please tell us and give us a reasonable time to fix it.

## 9. Free accounts and credits

Free accounts cost nothing and need no card. Credits measure how much writing a paper takes. They aren't money, can't be exchanged or passed on, and don't carry over when an allowance resets. If a paper fails to finish, its credits go back to your allowance.

We can change what a free account includes. If a change makes it noticeably worse, we'll email you at least 14 days before.

## 10. Pro and Tutor: price, payment and renewal

Pro and Tutor are our plans for one person paying for themselves. They have different prices and credits. Everything else these terms say about Pro applies to Tutor in the same way.

The price, what Pro includes and the payment dates are shown before you subscribe. Your contract for Pro starts when your payment goes through, and we email you a confirmation with these terms.

Pro renews every month, and we take the payment from your card on the same date each month, until you end it. Stripe handles the payment and we never see your full card number. If a payment fails, we may try it again. If it still fails we may move you to the free plan. We don't charge late fees.

From May to August you can pause Pro until 1 September. Pro stays on until the end of the month you've already paid for. After that your account works as a free account and we don't take payments. Payments start again on the first payment date after the pause ends, and we email you before that. You can start Pro again sooner from Plans. If the pause has begun, we take a payment that day and it becomes your new payment date.

We may change the price of Pro if our costs, taxes or the features we offer change. We'll email you at least ${PRICE_NOTICE_DAYS} days before a new price applies. It never affects a month you've already paid for, and you can cancel before it starts.

## 11. Ending Pro or Tutor and getting your money back

**Any time:** open Plans, choose Cancel Pro or Cancel Tutor and confirm. You keep Pro until the end of the month you've paid for, and we don't charge you again.

**In the first 14 days:** you can cancel for any reason and get back everything you've paid, even if you've used Pro. The 14 days start on the day after you subscribe. The cancel page offers this choice, or you can tell us in any other clear way, such as by email. Pro ends straight away. We send the refund to the card you paid with, as soon as we can and within 14 days.

**If something goes wrong:** section 13 explains your rights. You may be entitled to money back at any time.

We email you to confirm the date Pro ends. Your papers, classes and templates stay in your account when you move to the free plan. The [cancelling page](/cancelling) sets all of this out, with a form you can use if you like.

## 12. Changes and availability

We can change Setwise to add or improve features, meet legal or security requirements, or replace a supplier. We aim to keep Setwise working all the time but can't promise it will never be interrupted.

If a change makes Pro noticeably worse for you, or we stop offering Pro, we'll email you at least 30 days before, unless the law or a security risk means we must act sooner. You can then end Pro straight away, and we'll refund the part of the month you haven't used.

We can change these terms for the same reasons, or to make them clearer. If you have a paid plan or the change affects your rights, we'll email you at least 30 days before. If you don't agree, you can close your account before the change starts, and we'll refund the unused part of any month you've paid for.

## 13. Your legal rights if something goes wrong

If you're a consumer, the Consumer Rights Act 2015 says that digital content must be of satisfactory quality, fit for its purpose and as described, and that services must be carried out with reasonable care and skill. If they aren't, you may be entitled to a repair, a repeat of the service, a reduction in price or a refund. Nothing in these terms takes away your legal rights. Advice Northern Ireland, Consumerline and Citizens Advice can tell you more about them.

## 14. Our responsibility to you

**We never limit our responsibility for** death or personal injury caused by our negligence, fraud, or anything else that the law doesn't allow us to limit, including your legal rights as a consumer.

If we break this contract or don't use reasonable care and skill, we're responsible for loss you suffer that was a foreseeable result. Loss is foreseeable if it's obvious that it will happen, or if we both knew when the contract was made that it might happen.

We aren't responsible for:

- loss that wasn't foreseeable
- mistakes in a paper that a reasonable check before use would have found, unless the law says we are
- loss of profit, business or contracts, because individual accounts aren't meant for running a business
- delays or failures caused by something outside our reasonable control. We'll tell you if that happens and do what we can to reduce the effect.

## 15. Suspending or closing accounts

You can close your account at any time from Settings. End any paid plan first, so that you aren't charged again.

We can suspend or close your account if you seriously or repeatedly break these terms, if you don't pay, if the law requires it, or if we need to protect Setwise or other people. We'll tell you why and give you a chance to put things right first, unless that would be unlawful or unsafe. If we close your account and you haven't broken these terms, we'll refund any paid time you haven't used. You can ask us to look at the decision again.

Sections 5, 6, 8, 13, 14, 17 and 19 carry on after your account closes.

## 16. If you think Setwise has copied something

If you believe a paper or a page on Setwise uses your work without permission, or is unlawful in another way, email us with:

- your name and contact details
- what the original work is, and that you own it or act for the owner
- where you saw the material on Setwise, or a copy of it
- why you think it isn't allowed.

We'll acknowledge it within two working days, look into it, and remove or block material where we should. Teachers who find a question that looks like a real exam question should press Report a problem.

## 17. Complaints, law and courts

If you're unhappy, email us and say what happened and what you'd like us to do. We'll acknowledge your complaint within five working days and aim to give you a full answer within 20 working days. Complaints about personal data are covered in our [privacy notice](/privacy).

We aren't a member of an alternative dispute resolution scheme.

The law of Northern Ireland applies to these terms, and you can bring a claim in the courts of Northern Ireland. If you're a consumer who lives in England, Wales or Scotland, you can also use your local courts, and you keep any protection that your local law gives you.

## 18. Other things you should know

We can transfer this contract to another business that takes over Setwise. We'll tell you first, and it won't reduce your rights. You need our agreement to transfer your account to someone else. Nobody else has rights under this contract. If a court finds that part of it is unlawful, the rest still applies. If we don't enforce something straight away, we can still do so later. The contract is in English.

## 19. Connecting and sharing with other teachers

This section applies where teacher profiles and connections are switched on in Setwise. Using them is your choice.

**Your profile.** Use your real name and true details. Don't pretend to be someone else or claim a job or school that isn't yours. We don't check who teachers are, so take care before you connect with someone you don't know.

**What you send.** Only send papers and questions that you have the right to share, and follow your school's rules. If your employer owns a paper, you need its permission. You let each teacher you send something to keep, change, print and use their copy for teaching. You give us permission to make and deliver those copies. Once a teacher has saved a copy, you can't take it back, and it stays with them if you disconnect or close your account.

**What you receive.** You can use your copy for teaching, but you can't send it to teachers at other schools, sell it or publish it. Check it before you use it. Its author isn't responsible to you for mistakes in it.

**What isn't allowed.** You must not use a profile, connection, list or shared item for:

- anything illegal, including terrorism, child sexual abuse or exploitation, threats, stalking, hate, fraud, or selling illegal goods
- abuse, harassment, sexual content, or anything that encourages suicide, self-harm or violence
- a pupil's details, or anyone else's private information
- spam, advertising, or web addresses and contact details added to get round these rules
- copied exam papers or other people's work.

**How we deal with it.** There are no messages, comments or public posts. We limit how many requests and items each person can send. We don't use automatic tools to look for illegal content. A person reads each report. If a report is right, we can remove the item, including copies that teachers have saved, pause your sharing or close your account. We remove illegal content quickly once we know about it, and tell the police or the National Crime Agency where we should. If three teachers report the same person within 30 days, that person's sharing pauses automatically until we've checked.

**Appeals and complaints.** If we remove something of yours or pause your sharing, we'll tell you why, and you can appeal once in Setwise. Anyone can complain to us about illegal content, a report we got wrong, or how we follow the law on online safety. We weigh people's freedom to share teaching material, and their privacy, before we act. If we remove your content or stop you using Setwise in a way that breaks these terms, you can bring a claim against us for breach of contract.

The [sharing safely](/safety) page explains how to block, report and appeal.
`;
}
