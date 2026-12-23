import type { DesignSample } from "../types";

export const labelSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Food and Nutrition",
  request: {
    subject: "ccea-gcse-food-and-nutrition",
    level: "GCSE",
    unit: "Component 1",
    kind: "class-test"
  },
  content: {
    title: "Nutrients, labels and safe food",
    unitLabel: "Component 1: Food and Nutrition",
    minutes: 35,
    totalMarks: 30,
    instructions: ["Answer all questions.", "Use figures from the table where you are asked to."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Energy and macronutrients",
        commandWord: "Give",
        parts: [
          {
            label: "(a)",
            topic: "Energy and macronutrients",
            commandWord: "Give",
            marks: 2,
            answerLines: 2,
            text: "Give two functions of protein in the body."
          },
          {
            label: "(b)",
            topic: "Energy and macronutrients",
            commandWord: "Which",
            marks: 1,
            answerLines: 1,
            text: "Which nutrient gives the most energy per gram?\nA Carbohydrate\nB Fat\nC Protein\nD Water"
          },
          {
            label: "(c)",
            topic: "Micronutrients, fibre and water",
            commandWord: "Explain",
            marks: 3,
            answerLines: 6,
            text: "Explain why a meal of lentils is often served with a food rich in vitamin C."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Any two from: growth, repair, a secondary source of energy [2]"]
          },
          {
            label: "(b)",
            marks: 1,
            guidance: ["B, fat [1]"]
          },
          {
            label: "(c)",
            marks: 3,
            guidance: ["Lentils contain iron from a plant source [1]", "which the body absorbs less easily [1]", "Vitamin C helps the body to absorb it [1]", "Do not credit \"vitamin C is healthy\"."]
          }
        ]
      },
      {
        number: 2,
        topic: "Being an effective consumer",
        commandWord: "Identify",
        stem: "The table shows three invented breakfast cereals.",
        tables: [
          {
            caption: "Nutrition per 100 g",
            columns: ["Cereal", "Energy (kJ)", "Sugar (g)", "Fibre (g)", "Salt (g)"],
            rows: [
              ["Bran Shreds", "1420", "16", "21", "0.9"],
              ["Honey Hoops", "1610", "35", "3", "0.8"],
              ["Oat Crunch", "1580", "12", "9", "0.1"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Being an effective consumer",
            commandWord: "Identify",
            marks: 1,
            answerLines: 1,
            text: "Identify the cereal with the most fibre per 100 g."
          },
          {
            label: "(b)",
            topic: "Being an effective consumer",
            commandWord: "Calculate",
            marks: 2,
            answerLines: 4,
            text: "Calculate the sugar in a 40 g serving of Honey Hoops."
          },
          {
            label: "(c)",
            topic: "Priority health issues",
            commandWord: "Compare",
            marks: 4,
            answerLines: 8,
            text: "Compare Honey Hoops and Oat Crunch as a breakfast for a teenager with a family history of type 2 diabetes."
          },
          {
            label: "(d)",
            topic: "Being an effective consumer",
            commandWord: "Explain",
            marks: 3,
            answerLines: 6,
            text: "Explain how front-of-pack colours help a shopper who is in a hurry."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["Bran Shreds [1]"]
          },
          {
            label: "(b)",
            marks: 2,
            guidance: ["35 ÷ 100 × 40 [1]", "14 g [1]"]
          },
          {
            label: "(c)",
            marks: 4,
            guidance: ["Honey Hoops has 35 g of sugar and Oat Crunch has 12 g [1]", "A high sugar intake can lead to weight gain, which raises the risk [1]", "Oat Crunch has 9 g of fibre and Honey Hoops has 3 g [1]", "Fibre slows the release of sugar into the blood [1]", "Do not credit figures with no comment on health."]
          },
          {
            label: "(d)",
            marks: 3,
            guidance: ["Red, amber and green show high, medium and low [1]", "so products can be compared at a glance [1]", "without reading figures or working out portions [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Food safety",
        commandWord: "State",
        parts: [
          {
            label: "(a)",
            topic: "Food safety",
            commandWord: "State",
            marks: 1,
            answerLines: 1,
            text: "State the highest temperature at which a fridge should be kept."
          },
          {
            label: "(b)",
            topic: "Food safety",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain two steps that prevent cross-contamination when raw chicken and salad are prepared in the same kitchen."
          },
          {
            label: "(c)",
            topic: "Priority health issues",
            commandWord: "Discuss",
            marks: 9,
            answerLines: 18,
            text: "Discuss how a family could cut the salt in its meals while keeping food enjoyable and affordable."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["5 °C [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Use separate boards and knives [1]", "so bacteria do not pass from the chicken to the salad [1]", "Wash hands with soap after touching raw chicken [1]", "because salad is not cooked, so bacteria would survive [1]"]
          },
          {
            label: "(c)",
            marks: 9,
            guidance: ["Possible content: herbs, spices and lemon; cooking from basic ingredients; comparing labels; cutting down slowly so tastes adjust; cost of fresh food; less processed meat.", "Do not credit a list of salty foods above Level 1."],
            levels: [
              {
                level: "Level 3",
                marks: "7-9",
                descriptor: "Discusses several workable changes. Taste and cost are both weighed."
              },
              {
                level: "Level 2",
                marks: "4-6",
                descriptor: "Explains some changes. Taste or cost may be brief."
              },
              {
                level: "Level 1",
                marks: "1-3",
                descriptor: "Lists simple changes."
              }
            ]
          }
        ]
      }
    ]
  }
};
