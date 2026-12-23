import type { DesignSample } from "../types";

export const constellationSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Science Single Award",
  request: {
    subject: "ccea-gcse-science-single-award",
    level: "GCSE",
    unit: "Unit 1 Higher",
    kind: "class-test"
  },
  content: {
    title: "Cells, genes and staying healthy",
    unitLabel: "Unit 1 Higher: Biology",
    minutes: 35,
    totalMarks: 25,
    instructions: ["Answer all five questions.", "Use scientific words where you can."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Cells",
        commandWord: "Which",
        parts: [
          {
            label: "(a)",
            topic: "Cells",
            commandWord: "Which",
            marks: 1,
            answerLines: 0,
            text: "Which part of a cell controls what enters and leaves it?\nA Nucleus\nB Cell membrane\nC Cytoplasm\nD Vacuole"
          },
          {
            label: "(b)",
            topic: "Cells",
            commandWord: "Give",
            marks: 2,
            answerLines: 2,
            text: "Give two structures found in a leaf cell but not in an animal cell."
          },
          {
            label: "(c)",
            topic: "Cells",
            commandWord: "Calculate",
            marks: 3,
            answerLines: 4,
            text: "A cell is 0.05 mm wide. In a photograph it is 40 mm wide. Calculate the magnification."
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
            marks: 2,
            guidance: ["Any two from cell wall, chloroplast and large permanent vacuole [2]"]
          },
          {
            label: "(c)",
            marks: 3,
            guidance: ["Magnification = image size ÷ actual size [1]", "40 ÷ 0.05 [1]", "800 [1]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Food, diet and health",
        commandWord: "What",
        tables: [
          {
            caption: "Food test results",
            columns: ["Food", "Iodine", "Biuret"],
            rows: [
              ["Sample 1", "Blue-black", "Blue"],
              ["Sample 2", "Yellow-brown", "Purple"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Food, diet and health",
            commandWord: "What",
            marks: 2,
            answerLines: 2,
            text: "What do the results show about each sample?"
          },
          {
            label: "(b)",
            topic: "Food, diet and health",
            commandWord: "Explain",
            marks: 3,
            answerLines: 5,
            text: "Explain how regular exercise can lower the risk of heart disease."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Sample 1 contains starch but no protein [1]", "Sample 2 contains protein but no starch [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["The heart becomes stronger [1]", "and pumps more blood with each beat [1]", "Exercise helps to keep body mass or blood pressure at a healthy level [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Chromosomes and genes",
        commandWord: "Work out",
        stem: "In pea plants the allele for tall (T) is dominant to the allele for short (t). Two plants, each with the genotype Tt, are crossed.",
        parts: [
          {
            label: "(a)",
            topic: "Chromosomes and genes",
            commandWord: "Work out",
            marks: 3,
            answerLines: 5,
            text: "Work out the ratio of tall plants to short plants expected in the offspring."
          },
          {
            label: "(b)",
            topic: "Chromosomes and genes",
            commandWord: "What",
            marks: 1,
            answerLines: 1,
            text: "What is meant by the term dominant?"
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["Gametes T and t from both parents [1]", "Offspring TT, Tt, Tt and tt [1]", "3 tall to 1 short [1]"]
          },
          {
            label: "(b)",
            marks: 1,
            guidance: ["The allele shows even when only one copy is present [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Co-ordination and control",
        commandWord: "Describe",
        parts: [
          {
            label: "(a)",
            topic: "Co-ordination and control",
            commandWord: "Describe",
            marks: 4,
            answerLines: 7,
            text: "Describe how insulin lowers the level of glucose in the blood after a meal."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: ["Glucose level rises [1]", "The pancreas releases insulin [1]", "Insulin acts on the liver [1]", "where glucose is changed into glycogen [1]"]
          }
        ]
      },
      {
        number: 5,
        topic: "Variation and adaptation",
        commandWord: "Explain",
        parts: [
          {
            label: "(a)",
            topic: "Variation and adaptation",
            commandWord: "Explain",
            marks: 6,
            answerLines: 10,
            text: "Explain how natural selection could lead to bacteria that an antibiotic no longer kills."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 6,
            guidance: ["Bacteria vary because of mutation [1]", "Some are resistant to the antibiotic [1]", "The antibiotic kills those that are not [1]", "Resistant bacteria survive [1]", "and reproduce [1]", "passing on the resistant allele, so it becomes more common [1]"]
          }
        ]
      }
    ]
  }
};
