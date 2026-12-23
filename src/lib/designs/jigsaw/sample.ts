import type { DesignSample } from "../types";

export const jigsawSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Child Development",
  request: {
    subject: "ccea-gcse-child-development",
    level: "GCSE",
    unit: "Unit 2",
    kind: "booklet"
  },
  content: {
    title: "Playing, learning and growing",
    unitLabel: "Unit 2: The Development of the Child (0 to 5 years)",
    minutes: 35,
    totalMarks: 24,
    instructions: ["Answer all five questions.", "Use examples of children at different ages."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Social development",
        commandWord: "What",
        parts: [
          {
            label: "(a)",
            topic: "Social development",
            commandWord: "What",
            marks: 2,
            answerLines: 2,
            text: "What is meant by parallel play?"
          },
          {
            label: "(b)",
            topic: "Social development",
            commandWord: "Suggest",
            marks: 2,
            answerLines: 3,
            text: "Suggest two ways a parent could help a toddler learn to share."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Children play beside each other [1]", "but not with each other [1]"]
          },
          {
            label: "(b)",
            marks: 2,
            guidance: ["Any two, such as taking turns in a game, praising sharing, or showing how it is done [2]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Physical development",
        commandWord: "Which",
        parts: [
          {
            label: "(a)",
            topic: "Physical development",
            commandWord: "Which",
            marks: 1,
            answerLines: 0,
            text: "Which of these is a fine motor skill?\nA Hopping\nB Threading beads\nC Kicking a ball\nD Climbing stairs"
          },
          {
            label: "(b)",
            topic: "Physical development",
            commandWord: "Describe",
            marks: 3,
            answerLines: 5,
            text: "Describe how a child’s walking develops between about 9 and 18 months."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["B [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["Pulls up to stand and moves sideways holding furniture [1]", "Takes first steps alone or with a hand held [1]", "Walks steadily without help [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Dietary needs",
        commandWord: "Name",
        stem: "Finn is seven months old. His parents are starting to give him solid food.",
        parts: [
          {
            label: "(a)",
            topic: "Dietary needs",
            commandWord: "Name",
            marks: 2,
            answerLines: 2,
            text: "Name two foods that would be suitable for Finn to try first."
          },
          {
            label: "(b)",
            topic: "Dietary needs",
            commandWord: "Explain",
            marks: 4,
            answerLines: 7,
            text: "Explain two things Finn’s parents should do to keep him safe at mealtimes."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Any two, such as mashed vegetables, soft fruit or baby rice [2]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["One mark for each action, such as staying with him or cutting food up small [2]", "One mark for explaining how each keeps him safe [2]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Communication and emotional development",
        commandWord: "Explain",
        parts: [
          {
            label: "(a)",
            topic: "Communication and emotional development",
            commandWord: "Explain",
            marks: 4,
            answerLines: 7,
            text: "Explain two ways that reading aloud helps a young child to develop speech."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: ["One mark for each way, such as hearing new words or repeating sounds [2]", "One mark for explaining each way [2]"]
          }
        ]
      },
      {
        number: 5,
        topic: "Childcare and support",
        commandWord: "Compare",
        parts: [
          {
            label: "(a)",
            topic: "Childcare and support",
            commandWord: "Compare",
            marks: 6,
            answerLines: 10,
            text: "Compare a childminder with a day nursery as childcare for a two-year-old."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 6,
            guidance: ["Up to two marks for points about a childminder [2]", "Up to two marks for points about a day nursery [2]", "Up to two marks for direct comparison, such as group size, hours or cost [2]"]
          }
        ]
      }
    ]
  }
};
