import type { DesignSample } from "../types";

export const highlighterSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Learning for Life and Work",
  request: {
    subject: "ccea-gcse-learning-for-life-and-work",
    level: "GCSE",
    unit: "Unit 3",
    kind: "class-test"
  },
  content: {
    title: "Ready for the world of work",
    unitLabel: "Unit 3: Employability",
    minutes: 40,
    totalMarks: 30,
    instructions: ["Answer all four questions.", "The highlighted word tells you what kind of answer to write."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Preparing for employment",
        commandWord: "Name",
        parts: [
          {
            label: "(a)",
            topic: "Preparing for employment",
            commandWord: "Name",
            marks: 2,
            answerLines: 2,
            text: "Name two documents a person might send when they apply for a job."
          },
          {
            label: "(b)",
            topic: "Preparing for employment",
            commandWord: "Describe",
            marks: 3,
            answerLines: 6,
            text: "Describe how a person could prepare for a job interview."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Any two, such as a CV, an application form or a covering letter [2]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["One mark for each action, such as researching the employer, planning answers, choosing suitable clothes or checking the route [3]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Rights and responsibilities at work",
        commandWord: "Identify",
        stem: "Priya is 17. She has started a part-time job in a garden centre, where she lifts heavy bags and uses a ladder.",
        parts: [
          {
            label: "(a)",
            topic: "Rights and responsibilities at work",
            commandWord: "Identify",
            marks: 2,
            answerLines: 3,
            text: "Identify one right and one responsibility that Priya has at work."
          },
          {
            label: "(b)",
            topic: "Rights and responsibilities at work",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain two ways her employer could keep Priya safe at work."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["A right, such as a safe workplace, fair pay or rest breaks [1]", "A responsibility, such as arriving on time or following safety rules [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["One mark for each way, such as training in lifting, or checking the ladder [2]", "One mark for explaining how each way lowers the risk of injury [2]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Self-employment",
        commandWord: "Compare",
        stem: "Conor wants to work for himself at weekends. He has worked out figures for two ideas.",
        tables: [
          {
            caption: "Conor’s ideas, for one weekend",
            columns: ["Idea", "Money in", "Costs"],
            rows: [
              ["Dog walking", "£120", "£35"],
              ["Selling cakes", "£210", "£140"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Self-employment",
            commandWord: "Compare",
            marks: 3,
            answerLines: 6,
            text: "Compare the profit from the two ideas."
          },
          {
            label: "(b)",
            topic: "Self-employment",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain one advantage and one disadvantage of being self-employed."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["Dog walking makes £120 − £35 = £85 [1]", "Selling cakes makes £210 − £140 = £70 [1]", "Dog walking makes £15 more profit [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Advantage, such as choosing your own hours or keeping the profit [1]", "Explanation of the advantage [1]", "Disadvantage, such as an uncertain income or no paid holidays [1]", "Explanation of the disadvantage [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Globalisation and employment",
        commandWord: "Define",
        parts: [
          {
            label: "(a)",
            topic: "Globalisation and employment",
            commandWord: "Define",
            marks: 2,
            answerLines: 3,
            text: "Define the term globalisation."
          },
          {
            label: "(b)",
            topic: "Globalisation and employment",
            commandWord: "Evaluate",
            marks: 10,
            answerLines: 18,
            text: "Evaluate the impact of globalisation on people looking for work in Northern Ireland."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Countries becoming more connected [1]", "through trade, travel, technology or the movement of people [1]"]
          },
          {
            label: "(b)",
            marks: 10,
            guidance: ["Possible content: jobs from overseas companies, new markets, working abroad, demand for languages and digital skills, competition for jobs, work moving to countries with lower costs, insecure work.", "Do not credit points about globalisation that are not linked to work."],
            levels: [
              {
                level: "Level 3",
                marks: "8-10",
                descriptor: "Weighs benefits and drawbacks for people looking for work and reaches a supported judgement."
              },
              {
                level: "Level 2",
                marks: "4-7",
                descriptor: "Explains some benefits or drawbacks with some links to work in Northern Ireland."
              },
              {
                level: "Level 1",
                marks: "1-3",
                descriptor: "Makes simple statements about globalisation or jobs."
              }
            ]
          }
        ]
      }
    ]
  }
};
