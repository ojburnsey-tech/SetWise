import type { DesignSample } from "../types";

export const skylineSample: DesignSample = {
  levelLabel: "AS",
  subjectLabel: "Economics",
  request: {
    subject: "ccea-economics",
    level: "AS",
    unit: "AS 2",
    kind: "class-test"
  },
  content: {
    title: "Growth, jobs and prices",
    unitLabel: "AS 2: Managing the National Economy",
    minutes: 45,
    totalMarks: 37,
    instructions: ["Answer all five questions.", "Describe diagrams in words where they help your answer."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Circular flow and national income",
        commandWord: "Explain",
        parts: [
          {
            label: "(a)",
            topic: "Circular flow and national income",
            commandWord: "Explain",
            marks: 4,
            answerLines: 7,
            text: "Explain, with an example of each, the difference between an injection and a withdrawal."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: ["An injection is spending that enters the circular flow from outside households [1]", "Example, such as government spending, investment or exports [1]", "A withdrawal is income that is not passed on [1]", "Example, such as saving, taxes or imports [1]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Unemployment",
        commandWord: "Calculate",
        stem: "The invented country of Norland has a labour force of 2.5 million people.",
        parts: [
          {
            label: "(a)",
            topic: "Unemployment",
            commandWord: "Calculate",
            marks: 2,
            answerLines: 3,
            text: "Calculate the unemployment rate when 150 000 people are unemployed."
          },
          {
            label: "(b)",
            topic: "Unemployment",
            commandWord: "Explain",
            marks: 4,
            answerLines: 7,
            text: "Explain one cause of structural unemployment."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["150 000 ÷ 2 500 000 × 100 [1]", "6% [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Identifies a cause, such as a long-term fall in demand for an industry [1]", "Up to three marks for a developed explanation [3]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Inflation",
        commandWord: "Calculate",
        tables: [
          {
            caption: "Consumer price index in Norland",
            columns: ["Year", "1", "2", "3"],
            rows: [
              ["Index", "100", "104", "107.1"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Inflation",
            commandWord: "Calculate",
            marks: 3,
            answerLines: 4,
            text: "Calculate the rate of inflation between year 2 and year 3. Give your answer to 1 decimal place."
          },
          {
            label: "(b)",
            topic: "Inflation",
            commandWord: "Explain",
            marks: 3,
            answerLines: 5,
            text: "Explain why prices were still rising in year 3 even though inflation had fallen."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["107.1 − 104 = 3.1 [1]", "÷ 104 × 100 [1]", "3.0% [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["Inflation measures how fast prices rise [1]", "The rate is lower but still above zero [1]", "so the price level goes on rising, more slowly [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Aggregate demand and supply",
        commandWord: "Analyse",
        parts: [
          {
            label: "(a)",
            topic: "Aggregate demand and supply",
            commandWord: "Analyse",
            marks: 6,
            answerLines: 10,
            text: "Analyse how a cut in interest rates could affect aggregate demand."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 6,
            guidance: ["Links lower rates to cheaper borrowing or less reward for saving [2]", "Links this to consumption and investment [2]", "Links these to aggregate demand, and to output or the price level [2]"]
          }
        ]
      },
      {
        number: 5,
        topic: "Economic growth",
        commandWord: "Evaluate",
        parts: [
          {
            label: "(a)",
            topic: "Economic growth",
            commandWord: "Evaluate",
            marks: 15,
            answerLines: 24,
            text: "Evaluate the view that economic growth always improves living standards."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 15,
            guidance: ["Possible content: higher incomes and jobs, tax revenue for services, inequality, pollution, working hours, inflation, how growth is shared."],
            levels: [
              {
                level: "Level 3",
                marks: "11-15",
                descriptor: "Balanced analysis with a well supported judgement."
              },
              {
                level: "Level 2",
                marks: "6-10",
                descriptor: "Some analysis of both sides with limited judgement."
              },
              {
                level: "Level 1",
                marks: "1-5",
                descriptor: "Basic points about growth or living standards."
              }
            ]
          }
        ]
      }
    ]
  }
};
