import type { DesignSample } from "../types";

export const flapSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Business and Communication Systems",
  request: {
    subject: "ccea-gcse-business-and-communication-systems",
    level: "GCSE",
    unit: "Unit 2",
    kind: "class-test"
  },
  content: {
    title: "Trading in a digital world",
    unitLabel: "Unit 2: The Business Environment",
    minutes: 35,
    totalMarks: 27,
    instructions: ["Answer all five questions.", "Link your answers to the business in the question."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Business ownership",
        commandWord: "Give",
        parts: [
          {
            label: "(a)",
            topic: "Business ownership",
            commandWord: "Give",
            marks: 2,
            answerLines: 2,
            text: "Give two features of a private limited company."
          },
          {
            label: "(b)",
            topic: "Business ownership",
            commandWord: "Explain",
            marks: 2,
            answerLines: 3,
            text: "Explain one drawback of being a sole trader."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Any two, such as limited liability, owned by shareholders, or shares not sold to the public [2]"]
          },
          {
            label: "(b)",
            marks: 2,
            guidance: ["Identifies a drawback, such as unlimited liability [1]", "Explains its effect on the owner [1]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Digital trading",
        commandWord: "Explain",
        stem: "Threadway is an invented shop in Newry that sells outdoor clothing. It is about to start selling online.",
        parts: [
          {
            label: "(a)",
            topic: "Digital trading",
            commandWord: "Explain",
            marks: 4,
            answerLines: 7,
            text: "Explain two benefits to Threadway of selling online."
          },
          {
            label: "(b)",
            topic: "Digital trading",
            commandWord: "Explain",
            marks: 2,
            answerLines: 3,
            text: "Explain one drawback for a customer of buying boots online."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: ["One mark for each benefit, such as more customers or being open at all hours [2]", "One mark for explaining each benefit [2]"]
          },
          {
            label: "(b)",
            marks: 2,
            guidance: ["Identifies a drawback, such as not being able to try them on [1]", "Explains the result, such as having to post them back [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Market research",
        commandWord: "Calculate",
        tables: [
          {
            caption: "Threadway customer survey, 80 replies",
            columns: ["How they shop", "Replies"],
            rows: [
              ["In the shop only", "36"],
              ["Online only", "12"],
              ["Both", "32"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Market research",
            commandWord: "Calculate",
            marks: 2,
            answerLines: 3,
            text: "Calculate the percentage of customers who shop both ways."
          },
          {
            label: "(b)",
            topic: "Market research",
            commandWord: "Explain",
            marks: 3,
            answerLines: 5,
            text: "Explain one way Threadway could use these results."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["32 ÷ 80 [1]", "40% [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["Identifies a use, such as click and collect [1]", "Links it to a figure in the table [1]", "Explains the effect on the business [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Communication",
        commandWord: "Compare",
        parts: [
          {
            label: "(a)",
            topic: "Communication",
            commandWord: "Compare",
            marks: 4,
            answerLines: 7,
            text: "Compare email with a video call for telling staff about the online shop."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: ["Up to two marks for points about email [2]", "Up to two marks for points about a video call that compare the two [2]"]
          }
        ]
      },
      {
        number: 5,
        topic: "Implications of digital technology",
        commandWord: "Evaluate",
        parts: [
          {
            label: "(a)",
            topic: "Implications of digital technology",
            commandWord: "Evaluate",
            marks: 8,
            answerLines: 14,
            text: "Evaluate the effect on Threadway’s staff of moving more sales online."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 8,
            guidance: ["Possible content: retraining, new jobs such as packing and web support, fewer shop hours, teleworking, job security, motivation."],
            levels: [
              {
                level: "Level 3",
                marks: "6-8",
                descriptor: "Weighs up positive and negative effects and reaches a supported conclusion."
              },
              {
                level: "Level 2",
                marks: "3-5",
                descriptor: "Explains some effects on staff."
              },
              {
                level: "Level 1",
                marks: "1-2",
                descriptor: "Makes simple statements about technology."
              }
            ]
          }
        ]
      }
    ]
  }
};
