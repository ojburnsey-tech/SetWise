import type { PaperContent } from "@/lib/papers/types";

export const SAMPLE_PDF = "/samples/setandmark-sample-as1-class-test.pdf";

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
      commandWord: "Evaluate",
      parts: [
        {
          label: "(a)",
          text: "Using the data, calculate the labour turnover rate at Ballyrowan Bakehouse Ltd for this year. Show your working.",
          marks: 4,
          answerLines: 6,
        },
        {
          label: "(b)",
          text: "Analyse two effects of Gráinne Shields' leadership style on staff at Ballyrowan Bakehouse Ltd.",
          marks: 8,
          answerLines: 14,
        },
        {
          label: "(c)",
          text: "Using Herzberg's two-factor theory, analyse three reasons why output per worker may have fallen at Ballyrowan Bakehouse Ltd.",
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
            "Gráinne uses an authoritarian (autocratic) style: she sets targets herself, checks the work and rarely asks for views.",
            "Lower motivation: staff have no say, so they feel undervalued and put in less effort, which fits the fall in trays per worker from 62 to 55.",
            "Higher labour turnover: staff whose ideas are ignored look for work elsewhere, as the exit interviews show, so leavers rose from 4 to 11.",
            "Rising absence: dissatisfied staff take more days off, up from 210 to 320, which disrupts shifts.",
            "Possible benefit: clear instructions and quick decisions can keep a busy production line consistent. Credit this if it is applied to the bakery.",
            "Exactly two effects are needed. Credit the best two if more are given.",
          ],
          levels: [
            {
              level: "Level 3",
              marks: "7–8",
              descriptor: "Good knowledge of the style, applied to the bakery, with two developed chains of analysis showing how it affects staff.",
            },
            {
              level: "Level 2",
              marks: "4–6",
              descriptor: "Some knowledge with some application. Analysis is limited, or only one effect is developed.",
            },
            {
              level: "Level 1",
              marks: "1–3",
              descriptor: "Limited knowledge of leadership styles with little or no application to the case.",
            },
          ],
        },
        {
          label: "(c)",
          marks: 10,
          guidance: [
            "Hygiene factors, such as pay and working conditions, prevent dissatisfaction but do not motivate. Staff say pay is fair, so pay is unlikely to be the cause.",
            "Missing motivators, such as recognition and responsibility: ideas are ignored, so staff have no reason to do more than the minimum.",
            "The work itself has become repetitive, another missing motivator, so effort and care fall and trays per worker drop from 62 to 55.",
            "Rising absence (210 to 320 days) and turnover suggest growing dissatisfaction, which disrupts shifts and lowers output.",
            "New staff replacing leavers need training and are slower at first, which also lowers output per worker.",
            "Exactly three reasons are needed. Credit the best three if more are given.",
          ],
          levels: [
            {
              level: "Level 3",
              marks: "8–10",
              descriptor: "Good knowledge of Herzberg's theory, well applied to the bakery, with three developed chains of analysis linking it to falling output. Uses the data.",
            },
            {
              level: "Level 2",
              marks: "4–7",
              descriptor: "Some knowledge of the theory with some application. Analysis is limited, fewer than three reasons are developed, or the data is not used.",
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
            "Team working, against: Gráinne must change her leadership style and give up some control; training and planning time cost money; benefits take longer to appear; some staff may prefer clear instructions.",
            "A justified judgement is needed for Level 4, for example that team working better addresses the evidence in the case, perhaps with a team-based bonus, or that piece rate gives a faster boost if quality checks are in place.",
          ],
          levels: [
            {
              level: "Level 4",
              marks: "14–18",
              descriptor: "Good knowledge of both options, well applied to the bakery. Balanced analysis of each and a clear, justified judgement that follows from the argument. Quality of written communication is excellent.",
            },
            {
              level: "Level 3",
              marks: "10–13",
              descriptor: "Good knowledge and application, with analysis of both options. A judgement is reached but is only partly supported. Quality of written communication is good.",
            },
            {
              level: "Level 2",
              marks: "6–9",
              descriptor: "Some knowledge and application. Analysis favours one option and any judgement is weak. Quality of written communication is satisfactory.",
            },
            {
              level: "Level 1",
              marks: "1–5",
              descriptor: "Limited knowledge with little application to the case and no real judgement. Quality of written communication is basic.",
            },
          ],
        },
      ],
    },
  ],
};
