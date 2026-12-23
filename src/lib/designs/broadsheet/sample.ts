import type { DesignSample } from "../types";

export const broadsheetSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Economics",
  request: {
    subject: "ccea-gcse-economics",
    level: "GCSE",
    unit: "Paper 1",
    kind: "class-test"
  },
  content: {
    title: "Markets in the news",
    unitLabel: "Paper 1: Producing, Consuming and Managing the Economy",
    minutes: 45,
    totalMarks: 36,
    instructions: ["Read the report before you begin.", "Use evidence from the report and the table in your answers."],
    caseStudies: [
      {
        title: "Harbour town counts the cost of its own success",
        body: ["Rents in the invented harbour town of Carrickvane have risen faster than wages for three years in a row, and the people who keep its cafes open say they can no longer afford to live there.", "The change began with a television drama filmed on the pier. Visitors followed. Owners who once let their houses to local families found that a week in July could earn more than a month of ordinary rent, and one by one the long lets disappeared.", "\"I have had the same job for six years and four addresses,\" said Dervla Quinn, who manages a bakery on Shore Street. Two of her staff now travel an hour each way. A third has left to work in the city.", "Business owners are divided. Hotelier Marcus Adeyemi says visitors have doubled his bookings and paid for eleven new jobs. He warns that any new rule would push tourists down the coast. Quinn argues that a town without workers will soon have nothing to offer them.", "The council is considering two plans. The first would charge owners a yearly tax on every house let to visitors. The second would pay a subsidy to builders who keep new homes for long lets. Councillors expect the homes to take two years to finish, while the tax could start in spring.", "Residents at Tuesday's meeting asked who would check the lets, what the tax would raise and whether it would simply be added to the price of a holiday. The council will vote next month."],
        tables: [
          {
            caption: "Carrickvane housing, by year",
            columns: ["Year", "Homes on long let", "Average monthly rent (£)", "Homes let to visitors"],
            rows: [
              ["1", "620", "540", "90"],
              ["2", "560", "610", "165"],
              ["3", "470", "720", "270"]
            ]
          }
        ]
      }
    ],
    questions: [
      {
        number: 1,
        topic: "Demand and supply",
        commandWord: "Define",
        caseStudyIndex: 0,
        parts: [
          {
            label: "(a)",
            topic: "Demand and supply",
            commandWord: "Define",
            marks: 2,
            answerLines: 3,
            text: "Define the term supply."
          },
          {
            label: "(b)",
            topic: "Demand and supply",
            commandWord: "Calculate",
            marks: 3,
            answerLines: 5,
            text: "Calculate the percentage change in the average monthly rent from Year 1 to Year 3. Give your answer to one decimal place."
          },
          {
            label: "(c)",
            topic: "Demand and supply",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain, using the table, why rents in Carrickvane have risen."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["The quantity that producers are willing and able to sell [1]", "at a given price, over a period of time [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["720 − 540 = 180 [1]", "180 ÷ 540 × 100 [1]", "33.3% [1]", "Award 3 marks for the correct answer without working."]
          },
          {
            label: "(c)",
            marks: 4,
            guidance: ["Homes on long let fell from 620 to 470 [1]", "so the supply of homes to rent fell [1]", "while homes let to visitors rose from 90 to 270 [1]", "With less supply and steady demand, the price rises [1]", "Do not credit \"prices went up because of tourists\" without a link to supply."]
          }
        ]
      },
      {
        number: 2,
        topic: "Labour market",
        commandWord: "Explain",
        caseStudyIndex: 0,
        modelAnswer: "(a) Workers who cannot afford the rent move away or travel further. Fewer people are then willing to work in the town, so firms must offer higher wages or close earlier.\n(b) The owner and the visitor both gain from a holiday let. The cost falls on bakery staff who lose a home and on firms that lose staff. Because neither pays that cost, too few long lets are offered.\n(c) The tax could start in spring, so it would help sooner. It makes a holiday let less profitable, and some owners would return to long lets. However, owners may add it to the price. The subsidy creates homes that must stay as long lets, but nobody can live in them for two years. The subsidy would do more over time, provided the council checks that the homes are kept for workers.\n(d) Tourism has doubled bookings at one hotel and paid for eleven jobs. Yet long lets have fallen by 150 homes, and workers are leaving. Jobs that cannot be filled help nobody, so the harm is now greater than the good.",
        parts: [
          {
            label: "(a)",
            topic: "Labour market",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain how high rents could affect the supply of labour to businesses in the town."
          },
          {
            label: "(b)",
            topic: "Market failure",
            commandWord: "Explain",
            marks: 5,
            answerLines: 10,
            text: "Explain why the loss of long lets could be seen as a market failure."
          },
          {
            label: "(c)",
            topic: "Government policy",
            commandWord: "Evaluate",
            marks: 10,
            answerLines: 20,
            text: "Evaluate which of the two council plans would do more to help workers find a home in Carrickvane."
          },
          {
            label: "(d)",
            topic: "Government policy",
            commandWord: "Evaluate",
            marks: 8,
            answerLines: 16,
            text: "\"Tourism has done the town more good than harm.\" Evaluate this view."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: ["Workers cannot afford to live nearby [1]", "so fewer are willing to take jobs there [1]", "Firms may have to raise wages to attract staff [1]", "or cut opening hours [1]", "Do not credit points about demand for labour."]
          },
          {
            label: "(b)",
            marks: 5,
            guidance: ["Owners gain more from letting to visitors [1]", "but the cost falls on workers and firms outside the deal [1]", "This is an external cost [1]", "so the market gives too few long lets [1]", "compared with what is best for the town [1]"]
          },
          {
            label: "(c)",
            marks: 10,
            guidance: ["Tax: quick to start and makes visitor lets less profitable, but may be passed on in prices and is hard to check.", "Subsidy: adds homes for long let, but takes two years and costs the council money.", "Do not credit a choice with no reason above Level 1."],
            levels: [
              {
                level: "Level 3",
                marks: "8-10",
                descriptor: "Weighs both plans with evidence and reaches a judgement that says what it depends on."
              },
              {
                level: "Level 2",
                marks: "4-7",
                descriptor: "Explains benefits or costs of both plans. The judgement has limited support."
              },
              {
                level: "Level 1",
                marks: "1-3",
                descriptor: "Makes simple points about one plan."
              }
            ]
          },
          {
            label: "(d)",
            marks: 8,
            guidance: ["For: doubled bookings, eleven new jobs, spending in local firms.", "Against: higher rents, workers leaving, fewer long lets."],
            levels: [
              {
                level: "Level 3",
                marks: "6-8",
                descriptor: "Balanced argument with evidence from both sides and a clear judgement."
              },
              {
                level: "Level 2",
                marks: "3-5",
                descriptor: "Explains at least one side using the report."
              },
              {
                level: "Level 1",
                marks: "1-2",
                descriptor: "Simple statements."
              }
            ]
          }
        ]
      }
    ]
  }
};
