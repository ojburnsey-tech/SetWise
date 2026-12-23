import type { DesignSample } from "../types";

export const dialSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Mathematics",
  request: {
    subject: "ccea-gcse-mathematics",
    level: "GCSE",
    unit: "M3 Higher",
    kind: "class-test"
  },
  content: {
    title: "Mixed skills check",
    unitLabel: "M3: Higher Tier with calculator",
    minutes: 40,
    totalMarks: 30,
    instructions: ["Answer all five questions.", "Show your working. You may use a calculator."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Percentages and finance",
        commandWord: "Work",
        parts: [
          {
            label: "(a)",
            topic: "Percentages and finance",
            commandWord: "Work",
            marks: 3,
            answerLines: 4,
            text: "A coat costs £84 in a sale after a 20% reduction. Work out its price before the sale."
          },
          {
            label: "(b)",
            topic: "Percentages and finance",
            commandWord: "Calculate",
            marks: 3,
            answerLines: 4,
            text: "£2 400 is invested for 2 years at 3% compound interest each year. Calculate its value at the end of the 2 years."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["£84 is 80% of the original price [1]", "84 ÷ 0.8 [1]", "£105 [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["Multiplier of 1.03 [1]", "2 400 × 1.03² [1]", "£2 546.16 [1]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Linear algebra",
        commandWord: "Solve",
        parts: [
          {
            label: "(a)",
            topic: "Linear algebra",
            commandWord: "Solve",
            marks: 3,
            answerLines: 4,
            text: "Solve 5x − 3 = 2x + 12"
          },
          {
            label: "(b)",
            topic: "Linear algebra",
            commandWord: "Solve",
            marks: 4,
            answerLines: 6,
            text: "Solve these simultaneous equations.\n3x + 2y = 16\nx − 2y = 0"
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["5x − 2x = 12 + 3 [1]", "3x = 15 [1]", "x = 5 [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Adds the equations or substitutes x = 2y [1]", "4x = 16 or 8y = 16 [1]", "x = 4 [1]", "y = 2 [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Pythagoras and polygons",
        commandWord: "Calculate",
        parts: [
          {
            label: "(a)",
            topic: "Pythagoras and polygons",
            commandWord: "Calculate",
            marks: 3,
            answerLines: 5,
            text: "A ladder 6.5 m long leans against a vertical wall. Its foot is 2.5 m from the wall on level ground. Calculate how far up the wall the ladder reaches."
          },
          {
            label: "(b)",
            topic: "Pythagoras and polygons",
            commandWord: "Work",
            marks: 3,
            answerLines: 4,
            text: "Work out the size of each interior angle of a regular polygon with 10 sides."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["6.5² − 2.5² [1]", "√36 [1]", "6 m [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["360 ÷ 10 = 36 [1]", "180 − 36 [1]", "144° [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Statistics from grouped data",
        commandWord: "Write",
        stem: "The table shows how long 20 pupils took to travel to school.",
        tables: [
          {
            caption: "Journey times",
            columns: ["Time, t (minutes)", "Number of pupils"],
            rows: [
              ["0 < t ≤ 10", "4"],
              ["10 < t ≤ 20", "9"],
              ["20 < t ≤ 30", "5"],
              ["30 < t ≤ 40", "2"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Statistics from grouped data",
            commandWord: "Write",
            marks: 1,
            answerLines: 1,
            text: "Write down the modal class."
          },
          {
            label: "(b)",
            topic: "Statistics from grouped data",
            commandWord: "Calculate",
            marks: 4,
            answerLines: 6,
            text: "Calculate an estimate of the mean journey time."
          },
          {
            label: "(c)",
            topic: "Statistics from grouped data",
            commandWord: "Explain",
            marks: 1,
            answerLines: 2,
            text: "Explain why your answer to part (b) is only an estimate."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["10 < t ≤ 20 [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Midpoints 5, 15, 25 and 35 [1]", "20 + 135 + 125 + 70 [1]", "350 ÷ 20 [1]", "17.5 minutes [1]"]
          },
          {
            label: "(c)",
            marks: 1,
            guidance: ["The exact times are not known, so midpoints are used [1]"]
          }
        ]
      },
      {
        number: 5,
        topic: "Venn diagrams and probability",
        commandWord: "Work",
        stem: "In a class of 30 pupils, 18 study Art, 15 study Music and 6 study neither.",
        parts: [
          {
            label: "(a)",
            topic: "Venn diagrams and probability",
            commandWord: "Work",
            marks: 3,
            answerLines: 5,
            text: "Work out how many pupils study both Art and Music."
          },
          {
            label: "(b)",
            topic: "Venn diagrams and probability",
            commandWord: "Find",
            marks: 2,
            answerLines: 3,
            text: "A pupil is chosen at random. Find the probability that the pupil studies Art but not Music."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["30 − 6 = 24 study at least one [1]", "18 + 15 − 24 [1]", "9 [1]"]
          },
          {
            label: "(b)",
            marks: 2,
            guidance: ["18 − 9 = 9 [1]", "9/30 or 3/10 or 0.3 [1]"]
          }
        ]
      }
    ]
  }
};
