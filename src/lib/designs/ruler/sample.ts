import type { DesignSample } from "../types";

export const rulerSample: DesignSample = {
  levelLabel: "AS",
  subjectLabel: "Mathematics",
  request: {
    subject: "ccea-mathematics",
    level: "AS",
    unit: "AS 1",
    kind: "class-test"
  },
  content: {
    title: "Algebra and calculus",
    unitLabel: "AS 1: Pure Mathematics",
    minutes: 40,
    totalMarks: 27,
    instructions: ["Answer all five questions.", "Show clearly the full development of your answers."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Algebra and functions",
        commandWord: "Express",
        parts: [
          {
            label: "(a)",
            topic: "Algebra and functions",
            commandWord: "Express",
            marks: 3,
            answerLines: 5,
            text: "Express x² − 6x + 11 in the form (x − a)² + b."
          },
          {
            label: "(b)",
            topic: "Algebra and functions",
            commandWord: "Hence",
            marks: 1,
            answerLines: 1,
            text: "Hence write down the least value of x² − 6x + 11."
          },
          {
            label: "(c)",
            topic: "Algebra and functions",
            commandWord: "Solve",
            marks: 4,
            answerLines: 7,
            text: "Solve these simultaneous equations.\ny = x + 1\nx² + y² = 13"
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["(x − 3)² [1]", "11 − 9 [1]", "(x − 3)² + 2 [1]"]
          },
          {
            label: "(b)",
            marks: 1,
            guidance: ["2 [1]"]
          },
          {
            label: "(c)",
            marks: 4,
            guidance: ["Substitutes to give x² + (x + 1)² = 13 [1]", "x² + x − 6 = 0 [1]", "x = 2 or x = −3 [1]", "y = 3 or y = −2 [1]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Coordinate geometry",
        commandWord: "Find",
        stem: "A is the point (1, 2) and B is the point (7, 10).",
        parts: [
          {
            label: "(a)",
            topic: "Coordinate geometry",
            commandWord: "Find",
            marks: 2,
            answerLines: 3,
            text: "Find the length of AB."
          },
          {
            label: "(b)",
            topic: "Coordinate geometry",
            commandWord: "Find",
            marks: 3,
            answerLines: 6,
            text: "Find the equation of the circle with diameter AB."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["√(6² + 8²) [1]", "10 [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["Centre (4, 6) [1]", "Radius 5 [1]", "(x − 4)² + (y − 6)² = 25 [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Differentiation",
        commandWord: "Find",
        stem: "A curve has equation y = x³ − 3x² + 4.",
        parts: [
          {
            label: "(a)",
            topic: "Differentiation",
            commandWord: "Find",
            marks: 2,
            answerLines: 3,
            text: "Find dy/dx."
          },
          {
            label: "(b)",
            topic: "Differentiation",
            commandWord: "Find",
            marks: 5,
            answerLines: 8,
            text: "Find the coordinates of both stationary points and decide what type each one is."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["3x² [1]", "− 6x [1]"]
          },
          {
            label: "(b)",
            marks: 5,
            guidance: ["Sets 3x² − 6x equal to 0 [1]", "x = 0 and x = 2 [1]", "(0, 4) and (2, 0) [1]", "Uses the second derivative 6x − 6, or another valid test [1]", "Maximum at (0, 4) and minimum at (2, 0) [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Integration",
        commandWord: "Evaluate",
        parts: [
          {
            label: "(a)",
            topic: "Integration",
            commandWord: "Evaluate",
            marks: 4,
            answerLines: 7,
            text: "Evaluate the integral of 6x² + 2x from x = 1 to x = 3."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: ["2x³ [1]", "+ x² [1]", "63 − 3 [1]", "60 [1]"]
          }
        ]
      },
      {
        number: 5,
        topic: "Exponentials and logarithms",
        commandWord: "Solve",
        parts: [
          {
            label: "(a)",
            topic: "Exponentials and logarithms",
            commandWord: "Solve",
            marks: 3,
            answerLines: 5,
            text: "Solve 5ˣ = 40. Give your answer to 3 significant figures."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["x log 5 = log 40 [1]", "x = log 40 ÷ log 5 [1]", "2.29 [1]"]
          }
        ]
      }
    ]
  }
};
