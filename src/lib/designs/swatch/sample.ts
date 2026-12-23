import type { DesignSample } from "../types";

export const swatchSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Art and Design",
  request: {
    subject: "ccea-gcse-art-and-design",
    level: "GCSE",
    unit: "Components 1 and 2",
    kind: "class-test"
  },
  content: {
    title: "Colour, material and meaning",
    unitLabel: "Components 1 and 2: Critical and Contextual Understanding",
    minutes: 40,
    totalMarks: 30,
    instructions: ["Answer all four questions.", "You may use coloured pencils in question 2."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Formal visual elements",
        commandWord: "Name",
        parts: [
          {
            label: "(a)",
            topic: "Formal visual elements",
            commandWord: "Name",
            marks: 1,
            answerLines: 1,
            text: "Name the secondary colour made by mixing blue and yellow."
          },
          {
            label: "(b)",
            topic: "Formal visual elements",
            commandWord: "Which",
            marks: 1,
            answerLines: 0,
            text: "Which pair of colours sit opposite each other on a traditional colour wheel?\nA Red and orange\nB Blue and orange\nC Yellow and green\nD Blue and violet"
          },
          {
            label: "(c)",
            topic: "Formal visual elements",
            commandWord: "Explain",
            marks: 3,
            answerLines: 6,
            text: "Explain the difference between a tint, a shade and a tone."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["Green [1]"]
          },
          {
            label: "(b)",
            marks: 1,
            guidance: ["B [1]"]
          },
          {
            label: "(c)",
            marks: 3,
            guidance: ["A tint is a colour with white added [1]", "A shade is a colour with black added [1]", "A tone is a colour with grey added, or its lightness and darkness [1]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Drawing and recording",
        commandWord: "Suggest",
        stem: "A pupil is recording a cracked teapot from observation before designing a ceramic form.",
        parts: [
          {
            label: "(a)",
            topic: "Drawing and recording",
            commandWord: "Suggest",
            marks: 4,
            answerLines: 8,
            text: "Suggest two drawing materials the pupil could use. Give a reason for each."
          },
          {
            label: "(b)",
            topic: "Drawing and recording",
            commandWord: "Draw",
            marks: 4,
            answerLines: 8,
            text: "Draw a small tonal study of a cylinder lit from the left. Use at least four clear tones."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: ["First suitable material [1]", "Reason linked to the subject, such as charcoal for strong contrast in the cracks [1]", "Second suitable material [1]", "Reason linked to the subject, such as fine liner for a precise outline [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Cylinder drawn with believable ellipses [1]", "Light and dark sides match the light source [1]", "At least four separate tones [1]", "Tones blend or step smoothly around the form [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Materials, techniques and processes",
        commandWord: "Identify",
        stem: "The table shows notes from a technician about three printing processes.",
        tables: [
          {
            caption: "Printing processes",
            columns: ["Process", "Surface used", "Prints from one surface"],
            rows: [
              ["Lino print", "Carved lino block", "Many"],
              ["Monoprint", "Inked plate", "One or two"],
              ["Screen print", "Mesh with a stencil", "Many"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Materials, techniques and processes",
            commandWord: "Identify",
            marks: 1,
            answerLines: 1,
            text: "Identify the process least suited to making a set of 50 matching posters."
          },
          {
            label: "(b)",
            topic: "Materials, techniques and processes",
            commandWord: "Describe",
            marks: 4,
            answerLines: 8,
            text: "Describe the main stages in making a one-colour lino print."
          },
          {
            label: "(c)",
            topic: "Materials, techniques and processes",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain why a designer might choose screen printing for a run of T-shirts."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["Monoprint [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Transfer the design in reverse [1]", "Cut away the areas that should stay the colour of the paper [1]", "Roll ink evenly over the raised surface [1]", "Press the paper onto the block and peel it away [1]"]
          },
          {
            label: "(c)",
            marks: 4,
            guidance: ["The stencil can be used again [1]", "so each shirt matches and the cost of each falls [1]", "It prints flat, solid areas of colour [1]", "which suits bold designs on fabric [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Artists, designers and craft makers",
        commandWord: "Compare",
        parts: [
          {
            label: "(a)",
            topic: "Artists, designers and craft makers",
            commandWord: "Compare",
            marks: 8,
            answerLines: 18,
            text: "Compare how two artists, designers or craft makers you have studied use colour to communicate a mood or an idea."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 8,
            guidance: ["Possible content: choice of palette, contrast and harmony, scale, material, context, effect on the viewer. Accept any two suitable makers.", "Do not credit biography with no link to the work."],
            levels: [
              {
                level: "Level 3",
                marks: "6-8",
                descriptor: "Compares both makers throughout, with specific works and well-chosen visual vocabulary."
              },
              {
                level: "Level 2",
                marks: "3-5",
                descriptor: "Describes both makers with some comparison and some visual vocabulary."
              },
              {
                level: "Level 1",
                marks: "1-2",
                descriptor: "Makes simple comments about one or both makers."
              }
            ]
          }
        ]
      }
    ]
  }
};
