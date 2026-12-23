import type { DesignSample } from "../types";

export const marbleSample: DesignSample = {
  levelLabel: "AS",
  subjectLabel: "Religious Studies",
  request: {
    subject: "ccea-religious-studies",
    level: "AS",
    unit: "AS 8",
    kind: "class-test"
  },
  content: {
    title: "Reasons to believe",
    unitLabel: "AS 8: An Introduction to Philosophy of Religion",
    minutes: 50,
    totalMarks: 38,
    instructions: ["Answer all four questions.", "Refer to the thinkers you have studied."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Cosmological argument",
        commandWord: "Outline",
        parts: [
          {
            label: "(a)",
            topic: "Cosmological argument",
            commandWord: "Outline",
            marks: 4,
            answerLines: 7,
            text: "Outline Aquinas’s argument from motion."
          },
          {
            label: "(b)",
            topic: "Cosmological argument",
            commandWord: "Explain",
            marks: 4,
            answerLines: 7,
            text: "Explain one criticism that Hume makes of cosmological arguments."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: ["Things in the world are changing or in motion [1]", "Whatever is moved is moved by something else [1]", "The chain cannot go back for ever [1]", "so there is a first mover, which he identifies with God [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Identifies a criticism, such as the move from parts to whole or the idea of a necessary being [1]", "Up to three marks for a clear and developed explanation [3]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Ontological argument",
        commandWord: "Explain",
        parts: [
          {
            label: "(a)",
            topic: "Ontological argument",
            commandWord: "Explain",
            marks: 6,
            answerLines: 10,
            text: "Explain how Anselm argues from the idea of God to the existence of God."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 6,
            guidance: ["States the definition of God as that than which nothing greater can be conceived [2]", "Explains the difference between existing in the mind and existing in reality [2]", "Explains why, for Anselm, God must exist in reality [2]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Miracles",
        commandWord: "Explain",
        parts: [
          {
            label: "(a)",
            topic: "Miracles",
            commandWord: "Explain",
            marks: 4,
            answerLines: 7,
            text: "Explain what Holland means by a contingency miracle."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: ["A remarkable coincidence [1]", "that breaks no law of nature [1]", "and is given religious meaning by a believer [1]", "A relevant example, such as his story of the child and the train [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Problem of evil",
        commandWord: "Assess",
        parts: [
          {
            label: "(a)",
            topic: "Problem of evil",
            commandWord: "Assess",
            marks: 20,
            answerLines: 28,
            text: "“Free will is the best answer to the problem of evil.” Assess this view."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 20,
            guidance: ["Possible content: moral and natural evil, the value of free choice, the amount of suffering, Augustinian and Irenaean responses, whether God could create free beings who always choose well."],
            levels: [
              {
                level: "Level 4",
                marks: "16-20",
                descriptor: "A sustained argument with accurate use of thinkers and a well supported judgement."
              },
              {
                level: "Level 3",
                marks: "11-15",
                descriptor: "A clear argument that considers more than one response."
              },
              {
                level: "Level 2",
                marks: "6-10",
                descriptor: "Some explanation of free will or another response."
              },
              {
                level: "Level 1",
                marks: "1-5",
                descriptor: "Simple statements about evil or suffering."
              }
            ]
          }
        ]
      }
    ]
  }
};
