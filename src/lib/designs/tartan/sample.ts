import type { DesignSample } from "../types";

export const tartanSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Statistics",
  request: {
    subject: "ccea-gcse-statistics",
    level: "GCSE",
    unit: "Unit 1 Higher",
    kind: "class-test"
  },
  content: {
    title: "Collecting and comparing data",
    unitLabel: "Unit 1 Higher: Statistics Higher Tier",
    minutes: 40,
    totalMarks: 20,
    instructions: ["Answer all five questions.", "Show your working. You may use a calculator."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Planning and collecting data",
        commandWord: "Calculate",
        stem: "A school has 400 junior pupils and 200 senior pupils. A teacher wants a sample of 60 pupils, stratified by junior and senior.",
        parts: [
          {
            label: "(a)",
            topic: "Planning and collecting data",
            commandWord: "Calculate",
            marks: 2,
            answerLines: 3,
            text: "Calculate how many senior pupils should be in the sample."
          },
          {
            label: "(b)",
            topic: "Planning and collecting data",
            commandWord: "Give",
            marks: 2,
            answerLines: 3,
            text: "Give two features of a good question for the teacher’s questionnaire."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["200 ÷ 600 × 60 [1]", "20 [1]"]
          },
          {
            label: "(b)",
            marks: 2,
            guidance: ["Any two, such as not leading, a clear time period, or response boxes that do not overlap [2]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Averages and spread",
        commandWord: "Write down",
        stem: "These are the times, in minutes, that nine pupils took to finish a puzzle.\n12, 15, 15, 18, 20, 21, 24, 27, 46",
        parts: [
          {
            label: "(a)",
            topic: "Averages and spread",
            commandWord: "Write down",
            marks: 1,
            answerLines: 1,
            text: "Write down the median time."
          },
          {
            label: "(b)",
            topic: "Averages and spread",
            commandWord: "Work out",
            marks: 3,
            answerLines: 5,
            text: "Work out the mean time."
          },
          {
            label: "(c)",
            topic: "Averages and spread",
            commandWord: "Explain",
            marks: 2,
            answerLines: 3,
            text: "Explain why the median may be a better average than the mean for these times."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["20 [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["Adds the nine values [1]", "198 ÷ 9 [1]", "22 minutes [1]"]
          },
          {
            label: "(c)",
            marks: 2,
            guidance: ["46 is an outlier, or much larger than the rest [1]", "It pulls the mean up but not the median [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Probability",
        commandWord: "Calculate",
        stem: "A bag holds 5 red counters and 3 blue counters. Two counters are taken at random without being replaced.",
        parts: [
          {
            label: "(a)",
            topic: "Probability",
            commandWord: "Calculate",
            marks: 3,
            answerLines: 5,
            text: "Calculate the probability that both counters are red."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["5/8 [1]", "× 4/7 [1]", "20/56 or 5/14 [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Time series and index numbers",
        commandWord: "Calculate",
        tables: [
          {
            caption: "Price of a school lunch",
            columns: ["Year", "2022", "2023", "2024"],
            rows: [
              ["Price", "£2.50", "£2.80", "£3.00"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Time series and index numbers",
            commandWord: "Calculate",
            marks: 2,
            answerLines: 3,
            text: "Calculate the index number for 2024, using 2022 as the base year."
          },
          {
            label: "(b)",
            topic: "Time series and index numbers",
            commandWord: "Interpret",
            marks: 2,
            answerLines: 3,
            text: "Interpret your answer to part (a)."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["3.00 ÷ 2.50 × 100 [1]", "120 [1]"]
          },
          {
            label: "(b)",
            marks: 2,
            guidance: ["The price rose by 20% [1]", "between 2022 and 2024 [1]"]
          }
        ]
      },
      {
        number: 5,
        topic: "Scatter diagrams and correlation",
        commandWord: "Describe",
        parts: [
          {
            label: "(a)",
            topic: "Scatter diagrams and correlation",
            commandWord: "Describe",
            marks: 1,
            answerLines: 1,
            text: "Describe the correlation you would expect between the age of a car and its value."
          },
          {
            label: "(b)",
            topic: "Scatter diagrams and correlation",
            commandWord: "Explain",
            marks: 2,
            answerLines: 3,
            text: "Ice cream sales and sunburn cases are positively correlated. Explain why this does not show that one causes the other."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["Negative [1]"]
          },
          {
            label: "(b)",
            marks: 2,
            guidance: ["Both may be affected by something else [1]", "such as sunny weather [1]"]
          }
        ]
      }
    ]
  }
};
