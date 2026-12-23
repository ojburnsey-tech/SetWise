import type { DesignSample } from "../types";

export const numeralSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Biology",
  request: {
    subject: "ccea-gcse-biology",
    level: "GCSE",
    unit: "Unit 2 Higher",
    kind: "class-test"
  },
  content: {
    title: "Transport, defence and selection",
    unitLabel: "Unit 2 Higher: Body Systems, Genetics, Microorganisms and Health",
    minutes: 40,
    totalMarks: 35,
    instructions: ["Answer all four questions.", "You may use a calculator."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Circulatory system",
        commandWord: "Name",
        parts: [
          {
            label: "(a)",
            topic: "Circulatory system",
            commandWord: "Name",
            marks: 1,
            answerLines: 1,
            text: "Name the blood vessel that carries blood from the heart to the lungs."
          },
          {
            label: "(b)",
            topic: "Circulatory system",
            commandWord: "Explain",
            marks: 3,
            answerLines: 6,
            text: "Explain why the wall of the left ventricle is thicker than the wall of the right ventricle."
          },
          {
            label: "(c)",
            topic: "Circulatory system",
            commandWord: "Describe",
            marks: 3,
            answerLines: 6,
            text: "Describe how one feature of a red blood cell helps it to carry oxygen."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["Pulmonary artery [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["The left ventricle pumps blood around the whole body [1]", "The right ventricle pumps blood only to the lungs [1]", "so the left needs more muscle to give a higher pressure [1]"]
          },
          {
            label: "(c)",
            marks: 3,
            guidance: ["Biconcave shape, no nucleus or haemoglobin named [1]", "Linked effect, such as a larger surface area or more room for haemoglobin [1]", "so more oxygen is absorbed or carried [1]", "Do not credit \"it is small\" on its own."]
          }
        ]
      },
      {
        number: 2,
        topic: "Osmosis and plant transport",
        commandWord: "Calculate",
        stem: "A pupil placed potato cylinders in sucrose solutions for one hour.",
        tables: [
          {
            caption: "Mass of potato cylinders",
            columns: ["Sucrose (mol/dm³)", "Start mass (g)", "End mass (g)"],
            rows: [
              ["0.0", "5.0", "5.5"],
              ["0.2", "5.0", "5.1"],
              ["0.4", "5.0", "4.8"],
              ["0.8", "5.0", "4.3"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Osmosis and plant transport",
            commandWord: "Calculate",
            marks: 2,
            answerLines: 4,
            text: "Calculate the percentage change in mass of the cylinder in the 0.0 mol/dm³ solution."
          },
          {
            label: "(b)",
            topic: "Osmosis and plant transport",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain the change in mass of the cylinder in the 0.8 mol/dm³ solution."
          },
          {
            label: "(c)",
            topic: "Osmosis and plant transport",
            commandWord: "Suggest",
            marks: 2,
            answerLines: 4,
            text: "Suggest why each cylinder was dried with a paper towel before it was weighed."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["(5.5 − 5.0) ÷ 5.0 × 100 [1]", "10% increase [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["The solution outside has a lower water concentration than the cells [1]", "Water moves out of the cells [1]", "by osmosis through a selectively permeable membrane [1]", "so the mass falls [1]", "Do not credit movement of sucrose."]
          },
          {
            label: "(c)",
            marks: 2,
            guidance: ["To remove surface water [1]", "which would add to the mass and make the comparison unfair [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Health, disease and defence",
        commandWord: "Describe",
        parts: [
          {
            label: "(a)",
            topic: "Health, disease and defence",
            commandWord: "Describe",
            marks: 4,
            answerLines: 8,
            text: "Describe how lymphocytes and memory cells protect a person who meets the same pathogen twice."
          },
          {
            label: "(b)",
            topic: "Health, disease and defence",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain why finishing a course of antibiotics matters to other people as well as to the patient."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: ["Lymphocytes make antibodies that fit the antigens on the pathogen [1]", "Pathogens clump together and are destroyed [1]", "Memory cells stay in the blood [1]", "so antibodies are made faster and in larger numbers the second time [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Stopping early can leave the more resistant bacteria alive [1]", "These multiply [1]", "and can spread to other people [1]", "so the antibiotic may stop working for everyone [1]", "Do not credit \"the person becomes resistant\"."]
          }
        ]
      },
      {
        number: 4,
        topic: "Variation and natural selection",
        commandWord: "Define",
        parts: [
          {
            label: "(a)",
            topic: "Variation and natural selection",
            commandWord: "Define",
            marks: 2,
            answerLines: 4,
            text: "Define the term natural selection."
          },
          {
            label: "(b)",
            topic: "Variation and natural selection",
            commandWord: "Discuss",
            marks: 10,
            answerLines: 20,
            text: "A population of snails lives on dark rocks. Pale snails are now rare there. Discuss how natural selection could explain this, and what could happen if pale sand covered the rocks."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Organisms with features better suited to the environment are more likely to survive [1]", "and pass on the alleles for those features [1]"]
          },
          {
            label: "(b)",
            marks: 10,
            guidance: ["Possible content: variation in shell colour, camouflage, predation, survival and reproduction, alleles passed on, change over many generations, reversal on pale sand, time needed, need for pale alleles to remain.", "Do not credit snails that choose to change colour."],
            levels: [
              {
                level: "Level 3",
                marks: "8-10",
                descriptor: "Gives the full sequence for both environments, using terms accurately and noting a condition or limit."
              },
              {
                level: "Level 2",
                marks: "4-7",
                descriptor: "Explains selection on the dark rocks. The change to sand may be brief."
              },
              {
                level: "Level 1",
                marks: "1-3",
                descriptor: "Makes simple statements about camouflage."
              }
            ]
          }
        ]
      }
    ]
  }
};
