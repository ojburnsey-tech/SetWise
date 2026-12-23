import type { DesignSample } from "../types";

export const formSample: DesignSample = {
  levelLabel: "AS",
  subjectLabel: "Health and Social Care",
  request: {
    subject: "ccea-health-and-social-care",
    level: "AS",
    unit: "AS 5",
    kind: "class-test"
  },
  content: {
    title: "Supporting adults who need care",
    unitLabel: "AS 5: Adult Service Users",
    minutes: 45,
    totalMarks: 27,
    instructions: ["Answer all four questions.", "Refer to the case study where a question asks you to."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Concepts for adult care",
        commandWord: "What",
        stem: "Rosaleen is 79 and lives alone in the invented village of Killybrack. She has arthritis and recently had a fall. She wants to stay in her own home and to make her own decisions about her care.",
        parts: [
          {
            label: "(a)",
            topic: "Concepts for adult care",
            commandWord: "What",
            marks: 1,
            answerLines: 1,
            text: "What is meant by the term autonomy?"
          },
          {
            label: "(b)",
            topic: "Concepts for adult care",
            commandWord: "Explain",
            marks: 4,
            answerLines: 7,
            text: "Explain two ways a home care worker could support Rosaleen’s independence."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["Being free to make your own choices and decisions [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["One mark for each way, such as encouraging her to dress herself or using aids like a perching stool [2]", "One mark for explaining how each way helps her to do things for herself [2]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Care planning",
        commandWord: "Write down",
        parts: [
          {
            label: "(a)",
            topic: "Care planning",
            commandWord: "Write down",
            marks: 3,
            answerLines: 3,
            text: "Write down three stages of the care planning process."
          },
          {
            label: "(b)",
            topic: "Care planning",
            commandWord: "Describe",
            marks: 4,
            answerLines: 7,
            text: "Describe how person-centred practice would affect a review of Rosaleen’s care plan."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["Any three from assessment, planning, implementation, monitoring and review [3]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Her own views and wishes are asked for [1]", "and recorded in the plan [1]", "Changes are based on her needs, not on what is easiest for the service [1]", "Family or an advocate can attend if she wishes [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Informal care",
        commandWord: "Calculate",
        stem: "The table shows the results of a small survey of 40 informal carers.",
        tables: [
          {
            caption: "Difficulties reported by carers",
            columns: ["Difficulty", "Number of carers"],
            rows: [
              ["Tiredness", "31"],
              ["Less time for friends", "26"],
              ["Money worries", "18"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Informal care",
            commandWord: "Calculate",
            marks: 2,
            answerLines: 3,
            text: "Calculate the percentage of carers who reported money worries."
          },
          {
            label: "(b)",
            topic: "Informal care",
            commandWord: "Explain",
            marks: 4,
            answerLines: 7,
            text: "Explain how respite care could help with one of these difficulties."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["18 ÷ 40 [1]", "45% [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Identifies what respite care is [1]", "Links it to one difficulty in the table [1]", "Up to two marks for explaining the effect on the carer [2]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Services and provision",
        commandWord: "Discuss",
        parts: [
          {
            label: "(a)",
            topic: "Services and provision",
            commandWord: "Discuss",
            marks: 9,
            answerLines: 16,
            text: "Discuss the strengths and weaknesses of voluntary services for older people."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 9,
            guidance: ["Possible content: trained volunteers, low cost, local knowledge, befriending, reliance on donations, limited hours, uneven coverage between areas."],
            levels: [
              {
                level: "Level 3",
                marks: "7-9",
                descriptor: "Discusses both strengths and weaknesses in depth, with relevant examples."
              },
              {
                level: "Level 2",
                marks: "4-6",
                descriptor: "Discusses strengths and weaknesses with some development."
              },
              {
                level: "Level 1",
                marks: "1-3",
                descriptor: "Makes basic points about voluntary services."
              }
            ]
          }
        ]
      }
    ]
  }
};
