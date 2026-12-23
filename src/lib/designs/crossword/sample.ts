import type { DesignSample } from "../types";

export const crosswordSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "History",
  request: {
    subject: "ccea-gcse-history",
    level: "GCSE",
    unit: "Unit 1 USA and 1920–1949",
    kind: "class-test"
  },
  content: {
    title: "Boom and crash",
    unitLabel: "Unit 1: Life in the USA",
    minutes: 40,
    totalMarks: 30,
    instructions: ["Answer all four questions.", "Use the marks to decide how much to write."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "USA: the 1920s economy",
        commandWord: "Write down",
        parts: [
          {
            label: "(a)",
            topic: "USA: the 1920s economy",
            commandWord: "Write down",
            marks: 2,
            answerLines: 2,
            text: "Write down two industries that grew quickly in the USA during the 1920s."
          },
          {
            label: "(b)",
            topic: "USA: the 1920s economy",
            commandWord: "Explain",
            marks: 4,
            answerLines: 7,
            text: "Explain how hire purchase helped to cause the boom."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Any two, such as cars, radios, household electrical goods or cinema [2]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["People could buy now and pay later in instalments [1]", "so more goods were sold [1]", "Factories made more to meet demand [1]", "and took on more workers, who could then spend [1]"]
          }
        ]
      },
      {
        number: 2,
        topic: "USA: Prohibition",
        commandWord: "Give",
        parts: [
          {
            label: "(a)",
            topic: "USA: Prohibition",
            commandWord: "Give",
            marks: 1,
            answerLines: 1,
            text: "In which year did national Prohibition begin?"
          },
          {
            label: "(b)",
            topic: "USA: Prohibition",
            commandWord: "Explain",
            marks: 6,
            answerLines: 10,
            text: "Explain two reasons why Prohibition failed."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["1920 [1]"]
          },
          {
            label: "(b)",
            marks: 6,
            guidance: ["One mark for each reason, such as organised crime, too few agents, corruption or public demand [2]", "Up to two marks for each explanation [4]"]
          }
        ]
      },
      {
        number: 3,
        topic: "USA: the Wall Street Crash",
        commandWord: "Describe",
        tables: [
          {
            caption: "An invented company’s share price in 1929",
            columns: ["Month", "August", "September", "October", "November"],
            rows: [
              ["Price", "$72", "$75", "$41", "$28"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "USA: the Wall Street Crash",
            commandWord: "Describe",
            marks: 3,
            answerLines: 4,
            text: "Describe what happened to the share price between August and November."
          },
          {
            label: "(b)",
            topic: "USA: the Wall Street Crash",
            commandWord: "Explain",
            marks: 4,
            answerLines: 7,
            text: "Explain why buying shares “on the margin” made the crash worse."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["It rose slightly to $75 in September [1]", "It fell sharply in October [1]", "It had fallen to $28 by November [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Investors had borrowed most of the money for their shares [1]", "When prices fell, lenders wanted repayment [1]", "so investors had to sell quickly [1]", "which pushed prices down further [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "USA: the Great Depression",
        commandWord: "How far",
        parts: [
          {
            label: "(a)",
            topic: "USA: the Great Depression",
            commandWord: "How far",
            marks: 10,
            answerLines: 18,
            text: "How far was President Hoover to blame for the effects of the Depression? Give reasons for your answer."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 10,
            guidance: ["Possible content: belief in self-reliance, slow or limited relief, the Bonus Army, his public works, world trade, bank failures, problems that began in the 1920s."],
            levels: [
              {
                level: "Level 3",
                marks: "8-10",
                descriptor: "Weighs up Hoover’s part against other factors and reaches a judgement."
              },
              {
                level: "Level 2",
                marks: "4-7",
                descriptor: "Explains Hoover’s part, or other factors, with some evidence."
              },
              {
                level: "Level 1",
                marks: "1-3",
                descriptor: "Makes general statements about the Depression."
              }
            ]
          }
        ]
      }
    ]
  }
};
