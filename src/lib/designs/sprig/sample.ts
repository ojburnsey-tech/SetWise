import type { DesignSample } from "../types";

export const sprigSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Agriculture and Land Use",
  request: {
    subject: "ccea-gcse-agriculture",
    level: "GCSE",
    unit: "Unit 1",
    kind: "booklet"
  },
  content: {
    title: "Soils, seeds and habitats",
    unitLabel: "Unit 1: Soils, Crops and Habitats",
    minutes: 35,
    totalMarks: 26,
    instructions: ["Answer all five questions.", "Use examples from farming where you can."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Composition of soils",
        commandWord: "Name",
        parts: [
          {
            label: "(a)",
            topic: "Composition of soils",
            commandWord: "Name",
            marks: 2,
            answerLines: 2,
            text: "Name two things found in soil as well as mineral particles."
          },
          {
            label: "(b)",
            topic: "Composition of soils",
            commandWord: "Explain",
            marks: 3,
            answerLines: 5,
            text: "Explain why a sandy soil needs watering more often than a clay soil."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Any two from water, air and organic matter [2]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["Sand has larger particles [1]", "with larger spaces between them [1]", "so water drains through more quickly [1]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Plant biology",
        commandWord: "Calculate",
        stem: "A pupil put 25 seeds in each of three trays and counted how many germinated.",
        tables: [
          {
            caption: "Seeds germinated out of 25",
            columns: ["Tray", "Conditions", "Germinated"],
            rows: [
              ["1", "Warm and moist", "23"],
              ["2", "Warm and dry", "0"],
              ["3", "Cold and moist", "6"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Plant biology",
            commandWord: "Calculate",
            marks: 2,
            answerLines: 3,
            text: "Calculate the percentage of seeds that germinated in tray 1."
          },
          {
            label: "(b)",
            topic: "Plant biology",
            commandWord: "What",
            marks: 2,
            answerLines: 3,
            text: "What do the results show about the conditions seeds need?"
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["23 ÷ 25 [1]", "92% [1]"]
          },
          {
            label: "(b)",
            marks: 2,
            guidance: ["Seeds need water, because none germinated when dry [1]", "Fewer germinate when it is cold [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Horticulture",
        commandWord: "Give",
        parts: [
          {
            label: "(a)",
            topic: "Horticulture",
            commandWord: "Give",
            marks: 2,
            answerLines: 3,
            text: "Give two benefits to a grower of using a polytunnel."
          },
          {
            label: "(b)",
            topic: "Horticulture",
            commandWord: "Explain",
            marks: 2,
            answerLines: 3,
            text: "Explain one environmental benefit of growing food locally."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Any two, such as a longer season, protection from weather, or fewer pests [2]"]
          },
          {
            label: "(b)",
            marks: 2,
            guidance: ["Food travels a shorter distance [1]", "so less fuel is burned [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Crop production",
        commandWord: "Describe",
        parts: [
          {
            label: "(a)",
            topic: "Crop production",
            commandWord: "Describe",
            marks: 4,
            answerLines: 7,
            text: "Describe how good quality grass silage is made."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: ["Grass is cut at the right stage and wilted [1]", "It is chopped and collected [1]", "It is packed down to remove air [1]", "It is sealed so that it ferments [1]"]
          }
        ]
      },
      {
        number: 5,
        topic: "Care of the countryside",
        commandWord: "Discuss",
        parts: [
          {
            label: "(a)",
            topic: "Care of the countryside",
            commandWord: "Discuss",
            marks: 9,
            answerLines: 15,
            text: "Discuss how a farmer could care for wildlife and still run a profitable farm."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 9,
            guidance: ["Possible content: hedgerows, field margins, later mowing, ponds, payments for environmental schemes, lost growing area, labour, cost of planting."],
            levels: [
              {
                level: "Level 3",
                marks: "7-9",
                descriptor: "Discusses several measures and their effect on both wildlife and profit."
              },
              {
                level: "Level 2",
                marks: "4-6",
                descriptor: "Explains some measures with some link to wildlife or profit."
              },
              {
                level: "Level 1",
                marks: "1-3",
                descriptor: "Makes simple points about wildlife on farms."
              }
            ]
          }
        ]
      }
    ]
  }
};
