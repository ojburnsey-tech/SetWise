import { allowance, PLANS } from "@/lib/credits-plans";
import { pounds, PRO_PENCE, SEAT_PENCE, TUTOR_PENCE } from "@/lib/legal/offer";

export type FaqGroup = "Signing in" | "Papers" | "Classes and Google Classroom" | "Plans and credits" | "Your data";

export const FAQ_GROUPS: FaqGroup[] = ["Signing in", "Papers", "Classes and Google Classroom", "Plans and credits", "Your data"];

export const FAQ: { q: string; a: string; group: FaqGroup }[] = [
  {
    group: "Papers",
    q: "Are the questions copied from CCEA past papers?",
    a: "No. Setwise writes new questions in the style of CCEA papers, using the same command words, mark splits and layout, with its own contexts, sources and figures. It is told never to copy or reword real papers. AI can still produce something similar by chance, so report any question that looks familiar and we'll look into it.",
  },
  {
    group: "Papers",
    q: "Which subjects and exam boards does Setwise cover?",
    a: "CCEA subjects at GCSE, AS and A2, from Business Studies and Software Systems Development to the sciences, languages and humanities. The Subjects page lists every unit and topic. Papers are written work only, so listening tests, speaking tests, practicals and coursework aren't included.",
  },
  {
    group: "Papers",
    q: "How long does it take to make a paper?",
    a: "Writing time varies with the paper. A short quiz is a good place to start. You can follow each step or leave the page and come back to your library. Turn on email updates if you want a message when it’s ready.",
  },
  {
    group: "Papers",
    q: "Can I edit a paper before I print it?",
    a: "Yes. Tap anything on the paper to change it. Your changes save as you type, and you can undo them. You can also remake a single question, make it easier or harder, go back to an earlier version, or download a Word file.",
  },
  {
    group: "Papers",
    q: "I deleted a paper by mistake. Can I get it back?",
    a: "Yes, for 30 days. Open All papers, choose Recently deleted and press Put back. Its mark scheme and earlier versions come back too.",
  },
  {
    group: "Papers",
    q: "What is the code at the bottom of a printed paper?",
    a: "It matches the printed pages to their mark scheme. Type it into search and Setwise opens the exact questions and answers from that day, even if you've changed the paper since.",
  },
  {
    group: "Papers",
    q: "What kinds of paper can Setwise make?",
    a: "A 10-minute quiz, a class test, a revision booklet and, where the unit has a written exam Setwise can match, a full mock paper with the same length and mark total. Every paper comes with a mark scheme, and you can add model answers.",
  },
  {
    group: "Classes and Google Classroom",
    q: "Do I need to enter pupils' names?",
    a: "Never. A class in Setwise is just a year group, a level and the topics you've taught. We don't ask for or store pupil names.",
  },
  {
    group: "Classes and Google Classroom",
    q: "Can I post papers to Google Classroom?",
    a: "Yes. Connect your Google account once and you can post a paper as an assignment or material, with the mark scheme kept back until after the due date.",
  },
  {
    group: "Plans and credits",
    q: "How much does it cost?",
    a: `Setwise costs nothing to start, with ${allowance("free")}, enough for a class test and a quiz. Pro is ${pounds(PRO_PENCE)} a month for ${allowance("pro")}, with revision booklets, full mocks, your own templates, your crest and Google Classroom posting. Tutor is ${pounds(TUTOR_PENCE)} a month for private tutors, with ${allowance("tutor")} and everything in Pro. Schools pay £${SEAT_PENCE / 100} per teacher a month, which adds ${PLANS.school.monthlyPerSeat} credits a month to a shared department pool, by card or invoice.`,
  },
  {
    group: "Plans and credits",
    q: "What is a credit?",
    a: "Credits measure how much writing a paper takes. Every 20 marks uses 1 credit, rounded up. A 10-mark quiz uses 1, a 40-mark class test uses 2 and a 120-mark mock uses 6. Remaking one question uses 1, and a Version B uses the same as the original. Editing and downloading are free. If a paper fails, the credits go back.",
  },
  {
    group: "Plans and credits",
    q: "Can I cancel or pause my plan?",
    a: "Yes. You can cancel Pro or Tutor in two clicks and keep it until the end of the month you've paid for. From May to August you can also pause it until September and pay nothing in between.",
  },
  {
    group: "Your data",
    q: "Is my data used to train AI?",
    a: "No. We don't use your papers or classes to train AI models, and Anthropic's commercial terms say it may not train on what we send. You can download everything or delete your account at any time.",
  },
  {
    group: "Signing in",
    q: "My sign-in email hasn't arrived. What should I do?",
    a: "Check your junk or spam folder first. School email systems, including C2k, sometimes hold mail from new senders for a few minutes or quarantine it. Each link lasts 15 minutes and works once, so if it has expired, ask for a new one. The same email has a six-digit code you can type instead. If emails keep going missing, ask your IT team to allow mail from Setwise, or sign in with Google or Microsoft instead.",
  },
  {
    group: "Signing in",
    q: "How do I put Setwise on my phone?",
    a: "On an iPhone, open Setwise in Safari, press Share, then Add to Home Screen. On Android, open it in Chrome, press the three dots, then Add to home screen or Install app. Open Setwise from its new icon and sign in with the six-digit code in your email, because the link in that email opens your browser instead. Your 20 newest papers are then saved on the phone for when there's no internet.",
  },
  {
    group: "Signing in",
    q: "Can I sign in with my C2k or school account?",
    a: "Yes. If your school email runs on Microsoft 365 or Google Workspace, use Continue with Microsoft or Continue with Google. Some schools need their IT team to allow Setwise the first time. If you see a message about permissions, send it to your IT team, or use an email link in the meantime.",
  },
  {
    group: "Signing in",
    q: "Which email address should I use?",
    a: "Use the same school email address each time, so your papers stay in one account. If a colleague invites you to a department, sign in with the address the invite was sent to.",
  },
  {
    group: "Papers",
    q: "What is a Version B paper for?",
    a: "A Version B has the same topics, question types and mark split as the original, with different contexts, figures or examples. Use it to stop pupils copying from the person beside them, for a resit, or for a class that sits the test later. It uses the same number of credits as the original.",
  },
  {
    group: "Papers",
    q: "Can I get a paper in a larger print for access arrangements?",
    a: "Yes. When you download a paper, choose the enlarged copy. It uses bigger text and more space, in both the PDF and the Word file.",
  },
  {
    group: "Classes and Google Classroom",
    q: "How do I connect Google Classroom?",
    a: "Open a paper, choose Share, then Connect Google Classroom and sign in with your school Google account. After that you can pick a class and post the paper as an assignment or material. If Google says Setwise isn't allowed, your school's Google admin needs to allow it.",
  },
];
