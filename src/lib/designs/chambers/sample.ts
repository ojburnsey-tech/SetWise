import type { DesignSample } from "../types";

export const chambersSample: DesignSample = {
  levelLabel: "A2",
  subjectLabel: "Business Studies",
  request: { subject: "ccea-business", level: "A2", unit: "A2 1", kind: "class-test" },
  content: {
    title: "Investment appraisal and strategy",
    unitLabel: "Assessment Unit A2 1: Strategic Decision Making",
    minutes: 50,
    totalMarks: 40,
    instructions: [
      "Answer every part in the space provided.",
      "Show your working in part (a). Marks are given for method.",
      "Quality of written communication is assessed in part (d).",
    ],
    caseStudies: [
      {
        title: "Rathmoyle Boatworks Ltd",
        body: [
          "Rathmoyle Boatworks Ltd builds small fibreglass workboats for fish farms and harbour authorities. It employs 34 people in a rented yard on the Antrim coast and has a waiting list of eleven months.",
          "Managing director Orla Devenney has £240,000 to invest and two proposals on her desk. Project A is a laminating robot that would shorten the time taken to build each hull. Project B is a second workshop, where the firm would repair boats built by other yards.",
          "Production manager Tom Achesson supports the robot. He points out that three skilled laminators retire within two years and that the last two job adverts drew no suitable applicants. Staff representatives worry that the robot is the first step towards a smaller workforce.",
          "Finance manager Precious Moyo prefers the workshop because repair work continues when orders for new boats fall. She accepts that the forecasts for later years are less certain, since Rathmoyle has never sold repairs before. The bank has asked for any new borrowing to be repaid within three years.",
        ],
        tables: [
          {
            caption: "Forecast net cash flow for each project (£)",
            columns: ["Year", "Project A: robot", "Project B: workshop"],
            rows: [
              ["0", "(240,000)", "(240,000)"],
              ["1", "60,000", "40,000"],
              ["2", "80,000", "70,000"],
              ["3", "100,000", "110,000"],
              ["4", "90,000", "140,000"],
            ],
          },
        ],
      },
    ],
    questions: [
      {
        number: 1,
        topic: "Investment appraisal",
        commandWord: "Evaluate",
        caseStudyIndex: 0,
        parts: [
          { label: "(a)", topic: "Investment appraisal", commandWord: "Calculate", marks: 4, answerLines: 7, text: "Calculate the payback period of Project B for Rathmoyle Boatworks Ltd. Give your answer in years and months, to the nearest month." },
          { label: "(b)", topic: "Investment appraisal", commandWord: "Explain", marks: 6, answerLines: 11, text: "Explain two limitations of using the payback period to compare the projects at Rathmoyle Boatworks Ltd." },
          { label: "(c)", topic: "Stakeholder objectives", commandWord: "Analyse", marks: 10, answerLines: 18, text: "Analyse how the objectives of two stakeholder groups at Rathmoyle Boatworks Ltd could conflict if the robot is bought." },
          { label: "(d)", topic: "Business strategy and planning", commandWord: "Evaluate", marks: 20, answerLines: 36, text: "Evaluate which of the two projects Orla Devenney should choose for Rathmoyle Boatworks Ltd." },
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: [
              "Cumulative cash flow after year 2 is £110,000, and after year 3 is £220,000 [1]",
              "£20,000 is still to be recovered in year 4 [1]",
              "20,000 ÷ 140,000 × 12 = 1.7 months [1]",
              "Payback period is 3 years and 2 months [1]",
              "Do not credit 4 years, which ignores when in year 4 the cost is recovered.",
            ],
          },
          {
            label: "(b)",
            marks: 6,
            guidance: [
              "Up to 3 marks for each limitation: 1 for identifying it, 1 for explaining it and 1 for applying it to Rathmoyle.",
              "Ignores cash flow after payback: Project B earns most in year 4, and payback gives no credit for that.",
              "Ignores profitability: the projects return £90,000 and £120,000 over four years, which payback does not show.",
              "Ignores the changing value of money over time, although most of Project B's cash arrives late.",
              "Relies on forecasts: Rathmoyle has never sold repairs, so its timings may be wrong.",
              "Do not credit \"it is only an estimate\" without a link to the figures or the firm.",
            ],
          },
          {
            label: "(c)",
            marks: 10,
            guidance: [
              "Employees want secure, skilled work. Staff representatives fear the robot leads to a smaller workforce.",
              "Management wants to shorten build times and to cover three retirements it has been unable to fill.",
              "Customers want shorter waits than eleven months, which the robot supports.",
              "The bank wants borrowing repaid within three years. Project A pays back in exactly three years.",
              "The conflict must be explained: what helps one group must be shown to cost another.",
            ],
            levels: [
              { level: "Level 3", marks: "8–10", descriptor: "Two stakeholder groups with clear objectives, applied to the boatyard. The conflict between them is developed through linked consequences." },
              { level: "Level 2", marks: "4–7", descriptor: "Objectives are described with some use of the case. The conflict is stated more than it is explained, or one group is weaker." },
              { level: "Level 1", marks: "1–3", descriptor: "General statements about stakeholders with little use of the case and no real conflict." },
            ],
          },
          {
            label: "(d)",
            marks: 20,
            guidance: [
              "For Project A: pays back in three years, which meets the bank's condition; cuts the eleven-month wait; reduces reliance on laminators the firm cannot recruit.",
              "Against Project A: the lower total return, £90,000; deepens dependence on orders for new boats; may damage relations with staff.",
              "For Project B: the higher total return, £120,000; spreads risk, because repairs continue when new orders fall.",
              "Against Project B: misses the three-year condition by about two months; the largest inflow is the least certain; needs skilled staff at a time of retirements.",
              "Either choice can reach Level 4. The judgement must follow from the argument and say what it depends on.",
            ],
            levels: [
              { level: "Level 4", marks: "16–20", descriptor: "Both projects are weighed using figures and evidence from the case. The judgement is justified and says what it depends on. Written communication is excellent." },
              { level: "Level 3", marks: "11–15", descriptor: "Both projects are analysed with evidence from the case. A judgement is reached but only partly supported. Written communication is good." },
              { level: "Level 2", marks: "6–10", descriptor: "Some analysis, often of one project more than the other. Any judgement is asserted. Written communication is satisfactory." },
              { level: "Level 1", marks: "1–5", descriptor: "Points about either project with little use of the case and no real judgement. Written communication is basic." },
            ],
          },
        ],
        modelAnswer:
          "(a) After three years Project B has returned £40,000 + £70,000 + £110,000 = £220,000. £20,000 remains. 20,000 ÷ 140,000 × 12 = 1.7, so payback is 3 years and 2 months.\n(b) Payback ignores what happens after the cost is recovered. Project B's largest inflow, £140,000, comes in year 4, so judging it on speed alone hides the cash it earns. It also ignores profitability. Over four years Project B returns £120,000 more than it costs and Project A returns £90,000, but payback ranks Project A first and gives Orla no sign of the gap.",
      },
    ],
  },
};
