import type { DesignSample } from "../types";

export const columnSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Business Studies",
  request: {
    subject: "ccea-gcse-business-studies",
    level: "GCSE",
    unit: "Unit 2",
    kind: "class-test"
  },
  content: {
    title: "Finding and keeping good staff",
    unitLabel: "Unit 2: Developing a Business",
    minutes: 35,
    totalMarks: 25,
    instructions: ["Answer all four questions.", "Write your answers in the column on the right."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Recruitment",
        commandWord: "What",
        stem: "Orla owns Lantern Lane, an invented café in Enniskillen. She needs a new assistant manager.",
        parts: [
          {
            label: "(a)",
            topic: "Recruitment",
            commandWord: "What",
            marks: 1,
            answerLines: 1,
            text: "What is a person specification?"
          },
          {
            label: "(b)",
            topic: "Recruitment",
            commandWord: "Explain",
            marks: 4,
            answerLines: 7,
            text: "Explain one benefit and one drawback to Orla of recruiting from inside the café."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["A list of the skills, qualifications and qualities the business wants in the person [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Benefit, such as already knowing how the person works [1]", "Explanation of the benefit [1]", "Drawback, such as leaving another job to fill [1]", "Explanation of the drawback [1]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Selection",
        commandWord: "Identify",
        parts: [
          {
            label: "(a)",
            topic: "Selection",
            commandWord: "Identify",
            marks: 2,
            answerLines: 2,
            text: "Identify two methods Orla could use to choose between applicants."
          },
          {
            label: "(b)",
            topic: "Selection",
            commandWord: "Explain",
            marks: 3,
            answerLines: 5,
            text: "Explain why the interview should be the same for every applicant."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Any two from interview, testing, presentation, CV or application form [2]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["It treats applicants fairly [1]", "so answers can be compared [1]", "and the business keeps to equality law [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Training",
        commandWord: "Calculate",
        stem: "Orla compares two ways to train her new assistant manager.",
        tables: [
          {
            caption: "Training options",
            columns: ["Method", "Cost", "Days"],
            rows: [
              ["On the job", "£120", "5"],
              ["College course", "£450", "3"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Training",
            commandWord: "Calculate",
            marks: 2,
            answerLines: 3,
            text: "Calculate the cost of each day of the college course."
          },
          {
            label: "(b)",
            topic: "Training",
            commandWord: "Recommend",
            marks: 5,
            answerLines: 9,
            text: "Recommend which method Orla should choose. Give reasons for your answer."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["450 ÷ 3 [1]", "£150 [1]"]
          },
          {
            label: "(b)",
            marks: 5,
            guidance: ["Makes a clear choice [1]", "Up to two marks for reasons that use the figures [2]", "Up to two marks for comparing it with the other method [2]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Motivation",
        commandWord: "Evaluate",
        parts: [
          {
            label: "(a)",
            topic: "Motivation",
            commandWord: "Evaluate",
            marks: 8,
            answerLines: 14,
            text: "Evaluate the use of a bonus to motivate the staff at Lantern Lane."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 8,
            guidance: ["Possible content: rewards extra effort, easy to understand, cost to the business, arguments over who earned it, other methods such as flexible working."],
            levels: [
              {
                level: "Level 3",
                marks: "7-8",
                descriptor: "Weighs up a bonus for this café and reaches a supported judgement."
              },
              {
                level: "Level 2",
                marks: "4-6",
                descriptor: "Explains some benefits and drawbacks with some use of the café."
              },
              {
                level: "Level 1",
                marks: "1-3",
                descriptor: "Makes simple statements about bonuses."
              }
            ]
          }
        ]
      }
    ]
  }
};
