export type FaqGroup = "Papers" | "Classes and Google Classroom" | "Plans and credits" | "Your data";

export const FAQ_GROUPS: FaqGroup[] = ["Papers", "Classes and Google Classroom", "Plans and credits", "Your data"];

export const FAQ: { q: string; a: string; group: FaqGroup }[] = [
  {
    group: "Papers",
    q: "Are the questions copied from CCEA past papers?",
    a: "No. Setwise writes new questions in the style of CCEA papers, using the same command words, mark splits and case-study format, with its own fictional businesses and figures. Nothing is copied or reworded from real papers.",
  },
  {
    group: "Papers",
    q: "Which subjects and exam boards does Setwise cover?",
    a: "CCEA GCE Business Studies at AS and A2, across all four units: AS 1, AS 2, A2 1 and A2 2. More CCEA subjects are being added. You can see every topic on the CCEA Business page.",
  },
  {
    group: "Papers",
    q: "How long does it take to make a paper?",
    a: "A class test usually takes about two minutes. You can watch each step as it happens, and you can leave the page: we'll email you when it's ready.",
  },
  {
    group: "Papers",
    q: "Can I edit a paper before I print it?",
    a: "Yes. You can remake any single question, make it easier or harder, go back to an earlier version, and download a Word file to edit however you like.",
  },
  {
    group: "Papers",
    q: "What kinds of paper can Setwise make?",
    a: "A 10-minute quiz, a class test, a full mock paper in the length and mark total of the real unit exam, and a revision booklet. Every paper comes with a mark scheme, and you can add model answers.",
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
    a: "Setwise costs nothing to start, with 20 credits a week, enough for about 10 class tests. Pro is £7.99 a month for 120 credits a week. Schools pay £5 per teacher a month for a shared department pool, by card or invoice.",
  },
  {
    group: "Plans and credits",
    q: "What is a credit?",
    a: "Credits measure how much writing a paper takes. A quiz uses 1 credit, a class test 2, a mock paper 4 and a revision booklet 6. Remaking one question or making a Version B uses 1. If a paper fails, the credits go back.",
  },
  {
    group: "Plans and credits",
    q: "Can I cancel or pause Pro?",
    a: "Yes. You can cancel in two clicks and keep Pro until the end of the month you've paid for. You can also pause billing over the summer holidays and pick up again in September.",
  },
  {
    group: "Your data",
    q: "Is my data used to train AI?",
    a: "No. Your papers and classes are not used to train AI models. You can download everything or delete your account at any time.",
  },
];
