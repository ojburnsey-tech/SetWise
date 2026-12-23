import type { DesignSample } from "../types";

export const routeSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Geography",
  request: { subject: "ccea-gcse-geography", level: "GCSE", unit: "Unit 1", kind: "booklet" },
  content: {
    title: "Rivers, coasts and weather",
    unitLabel: "Unit 1: Understanding Our Natural World",
    minutes: 45,
    totalMarks: 45,
    instructions: ["Work through the stops in order, or start with the topic you need most.", "Use facts and figures from the tables in your answers.", "Stop when you reach each time and check what you have written."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "River environments",
        commandWord: "Explain",
        stem: "A class measured the River Tarsna, an invented river, at four sites between its source and its mouth.",
        tables: [
          {
            caption: "Fieldwork results for the River Tarsna",
            columns: ["Site", "Distance from source (km)", "Width (m)", "Mean depth (m)", "Mean load size (cm)"],
            rows: [["1", "2", "1.8", "0.12", "21"], ["2", "7", "4.6", "0.25", "14"], ["3", "15", "9.1", "0.48", "8"], ["4", "26", "17.5", "0.90", "3"]],
          },
        ],
        parts: [
          { label: "(a)", topic: "River environments", commandWord: "Describe", marks: 3, answerLines: 5, text: "Describe how the width of the river changes downstream. Use figures from the table." },
          { label: "(b)", topic: "River environments", commandWord: "Explain", marks: 4, answerLines: 7, text: "Explain why the mean load size gets smaller between site 1 and site 4." },
        ],
        markScheme: [
          { label: "(a)", marks: 3, guidance: ["Width increases downstream [1]", "Figures quoted from two sites, such as 1.8 m at site 1 and 17.5 m at site 4 [1]", "Change described, such as an increase of 15.7 m, or growth at every site [1]", "Do not credit figures without units more than once."] },
          { label: "(b)", marks: 4, guidance: ["Attrition: stones knock together as they are carried [1]", "so pieces break off and they become smaller and rounder [1]", "Abrasion: stones scrape along the bed and banks [1]", "and the further they travel, the more they are worn down [1]", "Do not credit a named process with no explanation for more than 1 mark."] },
        ],
      },
      {
        number: 2,
        topic: "River management",
        commandWord: "Evaluate",
        parts: [
          { label: "(a)", topic: "River management", commandWord: "State", marks: 2, answerLines: 2, text: "State the meaning of the term hard engineering." },
          { label: "(b)", topic: "River management", commandWord: "Evaluate", marks: 6, answerLines: 12, text: "Evaluate the use of flood walls to protect a town beside a river." },
        ],
        markScheme: [
          { label: "(a)", marks: 2, guidance: ["Building structures [1]", "to control a river or natural process [1]"] },
          {
            label: "(b)",
            marks: 6,
            guidance: ["Benefits: protects homes and businesses straight away; lasts for decades; can be built in a narrow space.", "Costs: expensive to build and maintain; can send more water to places downstream; may spoil access to the river.", "Reward a judgement that says when flood walls are a sensible choice.", "Do not credit a list of advantages alone above Level 2."],
            levels: [
              { level: "Level 3", marks: "5–6", descriptor: "Explains benefits and costs of flood walls and reaches a supported judgement." },
              { level: "Level 2", marks: "3–4", descriptor: "Explains at least one benefit or cost. The other side is brief, or there is no clear judgement." },
              { level: "Level 1", marks: "1–2", descriptor: "Makes simple statements about flooding or walls." },
            ],
          },
        ],
        modelAnswer: "(a) Building structures to control a river.\n(b) Flood walls protect homes and shops as soon as they are finished, and they take up little room, which matters in a town centre. However, they are expensive, and because the water cannot spread out it moves on faster and can flood places downstream. Overall, flood walls make sense where many homes are at risk and there is no space for a wider river, but they work best alongside measures upstream that slow the water.",
      },
      {
        number: 3,
        topic: "Coastal environments",
        commandWord: "Explain",
        parts: [
          { label: "(a)", topic: "Coastal environments", commandWord: "Identify", marks: 1, answerLines: 1, text: "Identify the landform created by deposition.\nA Arch\nB Cliff\nC Spit\nD Wave-cut platform" },
          { label: "(b)", topic: "Coastal environments", commandWord: "Explain", marks: 6, answerLines: 11, text: "Explain how a crack in a headland can become a stack. You may draw a labelled diagram to help your answer." },
        ],
        markScheme: [
          { label: "(a)", marks: 1, guidance: ["C, spit [1]"] },
          { label: "(b)", marks: 6, guidance: ["Waves attack a weakness or crack in the headland [1]", "Hydraulic action forces air into the crack and widens it [1]", "Abrasion wears it into a cave [1]", "The cave is worn through the headland to form an arch [1]", "The roof loses its support and collapses [1]", "A separate pillar of rock, the stack, is left standing [1]", "Do not credit landforms in the wrong order. Accept full marks from an annotated diagram."] },
        ],
      },
      {
        number: 4,
        topic: "Coastal management",
        commandWord: "Explain",
        parts: [{ label: "(a)", topic: "Coastal management", commandWord: "Explain", marks: 4, answerLines: 8, text: "Explain one advantage and one disadvantage of beach nourishment." }],
        markScheme: [{ label: "(a)", marks: 4, guidance: ["2 marks for each developed point. An answer with only an advantage or only a disadvantage earns no more than 2.", "Advantage: a wider beach absorbs wave energy, so cliffs behind it are eroded more slowly.", "Disadvantage: sand is washed away, so the work must be repeated and the cost continues.", "Do not credit \"it looks nice\" without a link to visitors or income."] }],
      },
      {
        number: 5,
        topic: "Measuring weather and climate",
        commandWord: "Calculate",
        stem: "A school weather station recorded these readings for one week in March.",
        tables: [
          {
            caption: "School weather station, one week",
            columns: ["", "Mon", "Tue", "Wed", "Thu", "Fri"],
            rows: [["Maximum (°C)", "9", "13", "12", "8", "10"], ["Minimum (°C)", "2", "4", "6", "1", "3"], ["Rainfall (mm)", "0", "6", "11", "2", "0"]],
          },
        ],
        parts: [
          { label: "(a)", topic: "Measuring weather and climate", commandWord: "Calculate", marks: 2, answerLines: 3, text: "Calculate the mean maximum temperature for the five days." },
          { label: "(b)", topic: "Measuring weather and climate", commandWord: "Identify", marks: 1, answerLines: 1, text: "Identify the day with the largest temperature range." },
          { label: "(c)", topic: "Measuring weather and climate", commandWord: "Explain", marks: 4, answerLines: 7, text: "Explain two reasons why a rain gauge should be placed in open ground." },
        ],
        markScheme: [
          { label: "(a)", marks: 2, guidance: ["(9 + 13 + 12 + 8 + 10) ÷ 5 = 52 ÷ 5 [1]", "10.4 °C [1]"] },
          { label: "(b)", marks: 1, guidance: ["Tuesday, with a range of 9 °C [1]"] },
          { label: "(c)", marks: 4, guidance: ["Buildings and trees can shelter the gauge [1]", "so less rain is caught than really fell [1]", "Water can drip from branches or roofs into the gauge [1]", "so the reading is too high [1]", "Do not credit \"to make it accurate\" on its own."] },
        ],
      },
      {
        number: 6,
        topic: "Weather systems",
        commandWord: "Explain",
        parts: [
          { label: "(a)", topic: "Weather systems", commandWord: "Describe", marks: 4, answerLines: 7, text: "Describe the weather that a winter anticyclone usually brings to the British Isles." },
          { label: "(b)", topic: "Weather systems", commandWord: "Explain", marks: 8, answerLines: 16, text: "Explain the changes in the weather as a depression passes over Northern Ireland." },
        ],
        markScheme: [
          { label: "(a)", marks: 4, guidance: ["Cold temperatures, with frost at night [1]", "Dry weather [1]", "Light winds or calm conditions [1]", "Clear skies, or fog that is slow to clear [1]", "Do not credit \"hot and sunny\", which describes summer."] },
          {
            label: "(b)",
            marks: 8,
            guidance: ["Warm front: cloud thickens and steady rain falls as warm air rises slowly over cold air.", "Warm sector: milder, with cloud or drizzle.", "Cold front: a short spell of heavy rain and strong wind as cold air undercuts the warm air.", "Behind the cold front: colder, brighter, with showers.", "Do not credit descriptions of each stage alone above Level 2. Reasons are needed."],
            levels: [
              { level: "Level 3", marks: "6–8", descriptor: "Explains the changes in the right order, linking the weather at each front to rising air. Uses accurate terms." },
              { level: "Level 2", marks: "3–5", descriptor: "Describes several changes with some reasons. One front may be missing or confused." },
              { level: "Level 1", marks: "1–2", descriptor: "Gives simple statements about rain or wind." },
            ],
          },
        ],
      },
    ],
  },
};
