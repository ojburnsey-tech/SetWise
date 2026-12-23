import type { DesignSample } from "../types";

export const tallySample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Chemistry",
  request: {
    subject: "ccea-gcse-chemistry",
    level: "GCSE",
    unit: "Unit 2 Higher",
    kind: "class-test"
  },
  content: {
    title: "Reactions and rates",
    unitLabel: "Unit 2 Higher: Further Chemical Reactions, Rates and Equilibrium",
    minutes: 30,
    totalMarks: 25,
    instructions: ["Answer all four questions.", "Each circle is one mark, so make one point for each circle."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Metals and the reactivity series",
        commandWord: "Which",
        parts: [
          {
            label: "(a)",
            topic: "Metals and the reactivity series",
            commandWord: "Which",
            marks: 1,
            answerLines: 0,
            text: "Which of these metals is the least reactive?\nA Magnesium\nB Zinc\nC Copper\nD Iron"
          },
          {
            label: "(b)",
            topic: "Metals and the reactivity series",
            commandWord: "Describe",
            marks: 3,
            answerLines: 5,
            text: "Magnesium ribbon is added to blue copper(II) sulfate solution. Describe what you would see."
          },
          {
            label: "(c)",
            topic: "Metals and the reactivity series",
            commandWord: "Explain",
            marks: 2,
            answerLines: 3,
            text: "Explain why nothing happens when copper is added to magnesium sulfate solution."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["C [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["The blue colour of the solution fades [1]", "A red-brown solid forms [1]", "The magnesium gets smaller or breaks up [1]"]
          },
          {
            label: "(c)",
            marks: 2,
            guidance: ["Copper is less reactive than magnesium [1]", "so it cannot displace magnesium from the solution [1]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Rates of reaction",
        commandWord: "Calculate",
        stem: "Calcium carbonate reacted with excess hydrochloric acid. The gas made was collected in a gas syringe.",
        tables: [
          {
            caption: "Volume of gas collected",
            columns: ["Time (s)", "0", "30", "60", "90", "120", "150"],
            rows: [
              ["Volume (cm³)", "0", "28", "44", "52", "56", "56"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Rates of reaction",
            commandWord: "Calculate",
            marks: 3,
            answerLines: 4,
            text: "Calculate the mean rate of reaction over the first 60 seconds. Give your answer to 2 decimal places and state the unit."
          },
          {
            label: "(b)",
            topic: "Rates of reaction",
            commandWord: "Explain",
            marks: 3,
            answerLines: 5,
            text: "Explain, in terms of particles, why the reaction slows down after 60 seconds."
          },
          {
            label: "(c)",
            topic: "Rates of reaction",
            commandWord: "Why",
            marks: 1,
            answerLines: 2,
            text: "Why does the volume stay the same after 120 seconds?"
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["44 ÷ 60 [1]", "0.73 [1]", "cm³/s [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["The acid becomes less concentrated and there is less solid left [1]", "so there are fewer particles that can react [1]", "so there are fewer successful collisions each second [1]"]
          },
          {
            label: "(c)",
            marks: 1,
            guidance: ["All the calcium carbonate has been used up [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Organic chemistry",
        commandWord: "Write",
        parts: [
          {
            label: "(a)",
            topic: "Organic chemistry",
            commandWord: "Write",
            marks: 1,
            answerLines: 1,
            text: "Write the molecular formula of ethane."
          },
          {
            label: "(b)",
            topic: "Organic chemistry",
            commandWord: "Describe",
            marks: 3,
            answerLines: 4,
            text: "Describe a test to show that ethene is unsaturated. Give the result."
          },
          {
            label: "(c)",
            topic: "Organic chemistry",
            commandWord: "Explain",
            marks: 3,
            answerLines: 4,
            text: "Explain why burning methane in a limited supply of oxygen is dangerous."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["C₂H₆ [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["Add or shake with bromine water [1]", "which starts orange or yellow-orange [1]", "and turns colourless [1]"]
          },
          {
            label: "(c)",
            marks: 3,
            guidance: ["Incomplete combustion makes carbon monoxide [1]", "which is toxic [1]", "because it reduces the amount of oxygen that the blood can carry [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Energy changes",
        commandWord: "Define",
        parts: [
          {
            label: "(a)",
            topic: "Energy changes",
            commandWord: "Define",
            marks: 1,
            answerLines: 2,
            text: "Define the term exothermic reaction."
          },
          {
            label: "(b)",
            topic: "Energy changes",
            commandWord: "Explain",
            marks: 4,
            answerLines: 6,
            text: "Explain, in terms of bonds, why the combustion of methane is exothermic."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["A reaction that gives out heat to the surroundings [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Bonds in methane and oxygen are broken [1]", "which takes in energy [1]", "Bonds in carbon dioxide and water are made, which gives out energy [1]", "More energy is given out than is taken in [1]"]
          }
        ]
      }
    ]
  }
};
