import type { PaperContent } from "@/lib/papers/types";

export const SAMPLE_PDF = "/samples/setwise-sample-as1-class-test.pdf";

export const SAMPLE_PAPER: PaperContent = {
  title: "Motivation and leadership class test",
  unitLabel: "Assessment Unit AS 1: Introduction to Business",
  instructions: [
    "Answer all parts of the question.",
    "Write your answers in the spaces provided.",
    "The marks for each part are shown in brackets.",
    "Quality of written communication is assessed in part (d).",
  ],
  minutes: 45,
  totalMarks: 40,
  caseStudies: [
    {
      title: "Ballyrowan Bakehouse Ltd",
      body: [
        "Ballyrowan Bakehouse Ltd makes bread, scones and traybakes in a bakery outside Ballymena. It sells to 140 independent shops and cafés across Northern Ireland and employs 48 production staff on two shifts.",
        "Owner Gráinne Shields has always made the decisions herself. She sets each shift's targets, checks the work and expects staff to follow instructions closely. Supervisors say she rarely asks for their views.",
        "Over the last two years output per worker has fallen and staff turnover has risen. In exit interviews, several bakers said the pay was fair but that they felt their ideas were ignored and that the work had become repetitive.",
        "Gráinne is considering two changes. The first is a piece-rate bonus of 4p for every tray produced above a shift target. The second is to split each shift into teams of six, with each team planning its own work and rotating between tasks.",
      ],
      data: {
        caption: "Selected staff figures for Ballyrowan Bakehouse Ltd",
        columns: ["", "Two years ago", "Last year", "This year"],
        rows: [
          ["Production staff (average)", "50", "49", "48"],
          ["Staff who left during the year", "4", "7", "11"],
          ["Trays produced per worker per shift", "62", "58", "55"],
          ["Days lost to absence", "210", "265", "320"],
        ],
      },
    },
  ],
  questions: [
    {
      number: 1,
      topic: "Motivation",
      commandWord: "Explain",
      parts: [
        {
          label: "(a)",
          text: "Using the data, calculate the labour turnover rate at Ballyrowan Bakehouse Ltd for this year. Show your working.",
          marks: 4,
          answerLines: 6,
        },
        {
          label: "(b)",
          text: "Explain two features of the leadership style Gráinne Shields uses.",
          marks: 8,
          answerLines: 14,
        },
        {
          label: "(c)",
          text: "Using Herzberg's two-factor theory, analyse why output per worker may have fallen at Ballyrowan Bakehouse Ltd.",
          marks: 10,
          answerLines: 18,
        },
        {
          label: "(d)",
          text: "Evaluate whether a piece-rate bonus or team working would be the better way for Gráinne to improve productivity at Ballyrowan Bakehouse Ltd.",
          marks: 18,
          answerLines: 30,
        },
      ],
      markScheme: [
        {
          label: "(a)",
          marks: 4,
          guidance: [
            "Labour turnover = staff leaving ÷ average number of staff × 100 [1].",
            "11 ÷ 48 [1] × 100 [1] = 22.9% [1].",
            "Award 4 marks for a correct answer with or without working. Accept 22.92% or 23%.",
            "Own figure rule: if the wrong figures are used but the method is correct, award up to 2 marks.",
          ],
        },
        {
          label: "(b)",
          marks: 8,
          guidance: [
            "Up to 4 marks for each feature: 1 mark for identifying the feature, 1 for describing it, and up to 2 for applying it to Ballyrowan Bakehouse.",
            "Decisions are made by the leader alone: Gráinne sets each shift's targets herself and rarely asks supervisors for their views.",
            "Close supervision and control: she checks the work and expects staff to follow instructions closely.",
            "One-way communication: staff ideas are ignored, as the exit interviews show.",
            "Accept a valid feature of an authoritarian (autocratic) style, such as clear lines of authority or quick decisions, if it is applied to the case.",
            "Answers that only name the style without explaining features score a maximum of 2 marks.",
          ],
        },
        {
          label: "(c)",
          marks: 10,
          guidance: [
            "Hygiene factors, such as pay and working conditions, prevent dissatisfaction but do not motivate. Staff say pay is fair, so pay is unlikely to be the cause.",
            "Motivators, such as recognition, responsibility and the work itself, are missing: ideas are ignored and the work has become repetitive.",
            "Without motivators, staff do the minimum, so trays per worker fell from 62 to 55.",
            "Rising absence (210 to 320 days) and turnover suggest growing dissatisfaction, which disrupts shifts and lowers output.",
            "New staff replacing leavers need training and are slower at first, which also lowers output per worker.",
          ],
          levels: [
            {
              level: "Level 3",
              marks: "7–10",
              descriptor: "Good knowledge of Herzberg's theory, well applied to the bakery, with developed chains of analysis linking missing motivators to falling output. Uses the data.",
            },
            {
              level: "Level 2",
              marks: "4–6",
              descriptor: "Some knowledge of the theory with some application. Analysis is limited or one-sided, or the data is not used.",
            },
            {
              level: "Level 1",
              marks: "1–3",
              descriptor: "Limited knowledge of the theory, with little or no application to the case.",
            },
          ],
        },
        {
          label: "(d)",
          marks: 18,
          guidance: [
            "Piece rate, for: links pay directly to output, so staff have a clear reason to produce more trays; easy to measure in a bakery; costs rise only when output rises.",
            "Piece rate, against: staff already say pay is fair, so money may not address the cause; staff may rush and quality may fall, which matters for a food business selling to cafés; it does nothing about repetitive work or ignored ideas.",
            "Team working, for: gives staff responsibility and variety (Herzberg's motivators), which addresses the reasons given in exit interviews; may cut absence and turnover; teams may suggest better ways of working.",
            "Team working, against: Gráinne must change her leadership style and give up control; training and planning time cost money; benefits take longer to appear; some staff may prefer clear instructions.",
            "A justified judgement is needed for Level 3, for example that team working better addresses the evidence in the case, possibly combined with a team-based bonus, or that piece rate gives a faster boost if quality checks are in place.",
          ],
          levels: [
            {
              level: "Level 3",
              marks: "13–18",
              descriptor: "Good knowledge of both options, well applied to the bakery. Balanced analysis of each and a clear, justified judgement that follows from the argument. Quality of written communication is excellent.",
            },
            {
              level: "Level 2",
              marks: "7–12",
              descriptor: "Some knowledge and application. Analysis may favour one option, and any judgement is weakly supported. Quality of written communication is good.",
            },
            {
              level: "Level 1",
              marks: "1–6",
              descriptor: "Limited knowledge with little application to the case and no real judgement. Quality of written communication is basic.",
            },
          ],
        },
      ],
    },
  ],
};
