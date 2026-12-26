import { contactLine, legalIdentity } from "./identity";

export function safetyText(id = legalIdentity()) {
  return `
## 1. How sharing works

This page covers teacher profiles, connections and sending papers to teachers at other schools, where they're switched on in SetAndMark. The full rules are in section 19 of the [terms of use](/terms).

- Your profile is off until you switch it on. Only signed-in teachers who show their own profile can see it.
- Both of you must agree before either can send anything.
- There are no messages, comments, photos or public posts.
- Each teacher gets their own copy, and you choose whether to include the mark scheme.

**We don't check who teachers are.** Before you accept someone you don't know, check with their school or ask them to send a link from their school email.

## 2. What isn't allowed

- Anything illegal, including terrorism, child sexual abuse, threats, stalking, hate and fraud
- Abuse, harassment or sexual content, or anything that encourages suicide, self-harm or violence
- Pretending to be someone else, or giving a false job or school
- Pupils using SetAndMark, or anyone sharing a pupil's details
- Spam and advertising
- Copied exam papers or other people's work.

## 3. Block someone

Open their name in Teachers and choose Block. They can't find you, connect with you or send you anything, and items they sent that you haven't saved disappear. We don't tell them. You can unblock them from the Teachers page.

## 4. Report something

Open the teacher or the item they sent and choose Report. Tell us what's wrong, and choose whether to block them too. We don't tell them who reported them.

You can also report something without an account. ${contactLine(id)}

**If someone is in immediate danger, call 999.** If you're worried about a child, follow your school's safeguarding procedure as well.

## 5. What happens next

A person reads every report. We put anything about a child, a threat or other illegal content first, and act on it as quickly as we can. We aim to decide other reports within five working days.

We may remove the item, including copies teachers have saved, pause the person's sharing, close their account, or tell the police or the National Crime Agency. We'll email you when we've decided. If you disagree, reply and we'll look again.

If three teachers report the same person within 30 days, that person's sharing pauses until we've checked.

## 6. If we act on something of yours

We'll email you the reason. You can appeal once, from Teachers, by telling us why you think we're wrong. If we agree, we'll undo it.

## 7. Complain about how we handle this

You can complain if you think we've missed illegal content, taken down something we shouldn't have, or not met our duties on online safety. ${contactLine(id)} We'll acknowledge it within five working days and aim to answer within 20.

Ofcom regulates online safety in the UK. It doesn't settle individual complaints, but you can [tell Ofcom about a problem](https://www.ofcom.org.uk/make-a-complaint/).
`;
}
