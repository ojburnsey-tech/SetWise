export const NEWS = [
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
