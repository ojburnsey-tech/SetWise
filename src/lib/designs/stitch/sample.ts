import type { DesignSample } from "../types";

export const stitchSample: DesignSample = {
  levelLabel: "AS",
  subjectLabel: "Biology",
  request: {
    subject: "ccea-biology",
    level: "AS",
    unit: "AS 1",
    kind: "class-test"
  },
  content: {
    title: "Enzymes and membranes",
    unitLabel: "AS 1: Molecules and Cells",
    minutes: 40,
    totalMarks: 27,
    instructions: ["Answer all four questions.", "Give units with every calculated answer that needs them."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Biological molecules",
        commandWord: "Name",
        parts: [
          {
            label: "(a)",
            topic: "Biological molecules",
            commandWord: "Name",
            marks: 1,
            answerLines: 1,
            text: "Name the bond that joins two amino acids."
          },
          {
            label: "(b)",
            topic: "Biological molecules",
            commandWord: "Describe",
            marks: 3,
            answerLines: 5,
            text: "Describe how a triglyceride is formed."
          },
          {
            label: "(c)",
            topic: "Biological molecules",
            commandWord: "Explain",
            marks: 3,
            answerLines: 5,
            text: "Explain why phospholipids form a bilayer in water."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["Peptide bond [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["One glycerol molecule and three fatty acids [1]", "join by condensation [1]", "forming three ester bonds and releasing water [1]"]
          },
          {
            label: "(c)",
            marks: 3,
            guidance: ["Phosphate heads are hydrophilic [1]", "Fatty acid tails are hydrophobic [1]", "so tails face each other, away from the water [1]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Enzymes",
        commandWord: "Explain",
        stem: "A student measured the rate of an enzyme-controlled reaction at five temperatures.",
        tables: [
          {
            caption: "Rate of reaction",
            columns: ["Temperature (°C)", "20", "30", "40", "50", "60"],
            rows: [
              ["Rate (arbitrary units)", "12", "25", "38", "21", "0"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Enzymes",
            commandWord: "Explain",
            marks: 3,
            answerLines: 5,
            text: "Explain the increase in rate between 20 °C and 40 °C."
          },
          {
            label: "(b)",
            topic: "Enzymes",
            commandWord: "Explain",
            marks: 3,
            answerLines: 5,
            text: "Explain why the rate was zero at 60 °C."
          },
          {
            label: "(c)",
            topic: "Enzymes",
            commandWord: "Suggest",
            marks: 2,
            answerLines: 3,
            text: "Suggest two variables the student should have kept the same."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["Molecules have more kinetic energy [1]", "so there are more successful collisions [1]", "and more enzyme-substrate complexes form each second [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["Bonds holding the tertiary structure break [1]", "The active site changes shape [1]", "so the substrate no longer fits [1]"]
          },
          {
            label: "(c)",
            marks: 2,
            guidance: ["Any two, such as pH, enzyme concentration or substrate concentration [2]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Membrane structure and cell transport",
        commandWord: "Compare",
        parts: [
          {
            label: "(a)",
            topic: "Membrane structure and cell transport",
            commandWord: "Compare",
            marks: 4,
            answerLines: 7,
            text: "Compare facilitated diffusion with active transport."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: ["Both use proteins in the membrane [1]", "Facilitated diffusion moves substances down a concentration gradient [1]", "Active transport moves them against it [1]", "Only active transport needs energy from ATP [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Nucleic acids and DNA replication",
        commandWord: "Calculate",
        stem: "In one DNA molecule, 22% of the bases are adenine.",
        parts: [
          {
            label: "(a)",
            topic: "Nucleic acids and DNA replication",
            commandWord: "Calculate",
            marks: 3,
            answerLines: 4,
            text: "Calculate the percentage of the bases that are cytosine."
          },
          {
            label: "(b)",
            topic: "Nucleic acids and DNA replication",
            commandWord: "Describe",
            marks: 5,
            answerLines: 8,
            text: "Describe semi-conservative replication."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["Thymine is also 22% [1]", "100 − 44 = 56 [1]", "28% [1]"]
          },
          {
            label: "(b)",
            marks: 5,
            guidance: ["The strands separate as hydrogen bonds break [1]", "Each strand acts as a template [1]", "Free nucleotides pair with complementary bases [1]", "DNA polymerase joins them [1]", "Each new molecule has one original strand and one new strand [1]"]
          }
        ]
      }
    ]
  }
};
