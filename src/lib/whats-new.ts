export const NEWS = [
  { date: "2027-01-01", title: "Setwise on your phone", body: "Add Setwise to your home screen and it opens full screen like any other app. Your 20 newest papers and mark schemes are saved on the phone, so they open in a classroom with no signal. Sign in by typing the code from your email. Start in Settings, under On your phone." },
  { date: "2026-12-29", title: "A plan for private tutors", body: "Tutor gives you 60 credits a month to use whenever you need them, with your own name and logo on papers and everything in Pro. Find it in Plans." },
  { date: "2026-12-29", title: "Pro credits by the month", body: "Pro now gives you 40 credits a month, about 20 class tests, with no weekly limit. It costs £9.99 a month." },
  { date: "2026-12-27", title: "Homework in three steps", body: "After a test, open What did they find hard? and type your class averages. Setwise can now set out homework on the weakest topics, with easier, usual and harder questions, for you to check before it's written." },
  { date: "2026-12-27", title: "Choose the questions yourself", body: "When you create a paper, press I'll choose to set the marks, command word, topic and difficulty of every part, and how many case studies or sources there are. You see the whole outline and what it costs before you spend a credit. New papers also steer clear of questions your recent papers asked, and Preview points out pages that are mostly empty." },
  { date: "2026-12-27", title: "Papers save as you type", body: "There's no save button any more. If the internet drops, your words are kept and saved when it comes back. Undo and redo work with the buttons at the top or the keyboard." },
  { date: "2026-12-27", title: "A last check before you print", body: "Setwise looks for marks that don't add up, missing mark schemes, repeated questions and cramped answers, and takes you straight to each one." },
  { date: "2026-12-27", title: "A code that finds the right mark scheme", body: "Every printed paper has a short code at the bottom. Type it into search to open the matching mark scheme, even if you've changed the paper since." },
  { date: "2026-12-27", title: "Find it, look at it, get it back", body: "Search now looks inside questions, and typing a topic starts a paper on it. Press the space bar on a paper for a quick look, or right-click to print, copy or rename it. Deleted papers stay in Recently deleted for 30 days." },
  { date: "2026-12-27", title: "Safer Google Classroom posting", body: "Setwise remembers where a paper went, so you can update the post or finish a draft. If Google doesn't answer, press the button again and nothing is posted twice." },
  { date: "2026-12-27", title: "Simpler credits", body: "Every 20 marks now uses 1 credit, whatever kind of paper you make, and the five-hour limit has gone. Editing, downloading and all the built-in designs stay free." },
  { date: "2026-12-27", title: "Tap anything on the paper to change it", body: "Tap a graph to drag its points or type new numbers. You can also edit diagrams, circuits, tables, case studies, instructions and the title, and add 21 new kinds of picture, from pie charts to flow charts and science apparatus. For photos and maps, add your own picture and label it. If a change affects the answers, Setwise shows you which lines to check. Editing is free." },
  { date: "2026-12-23", title: "Seven new teacher tools", body: "Save questions to reuse, change one question, print adapted pupil copies and marking sheets, see which topics a class has been tested on, ask a colleague to review a paper, and start a lesson with a 10-minute quiz." },
  { date: "2026-12-23", title: "Thirty-two new templates", body: "Each one changes the whole page, in PDF and Word. Most suit any subject, from the plain Form and Column to the bold Tartan and Skyline. See them all in Templates." },
  { date: "2026-12-22", title: "GCSE, AS and A2 subjects", body: "Setwise now writes papers for CCEA subjects across GCSE and A level, including Software Systems Development. Pick yours in Settings." },
  { date: "2026-12-19", title: "Setwise is open", body: "Make CCEA Business class tests, revision booklets and mock papers with full mark schemes, then post them to Google Classroom." },
  { date: "2026-12-19", title: "Minimal template and your own templates", body: "Pick fonts and colours once and every paper uses them, including a dyslexia-friendly font." },
  { date: "2026-12-19", title: "Version B papers", body: "Make a matching paper with new questions for pupils who were absent or are resitting." },
];

export function latestNewsDate() {
  return new Date(`${NEWS[0].date}T00:00:00Z`);
}
