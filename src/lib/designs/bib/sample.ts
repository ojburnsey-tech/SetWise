import type { DesignSample } from "../types";

export const bibSample: DesignSample = {
  levelLabel: "A2",
  subjectLabel: "Sports Science",
  request: {
    subject: "ccea-sports-science",
    level: "A2",
    unit: "A2 2",
    kind: "class-test"
  },
  content: {
    title: "Built for endurance",
    unitLabel: "A2 2: The Application of Science to Sports Performance",
    minutes: 45,
    totalMarks: 35,
    instructions: ["Answer all four questions.", "Show your working in calculations.", "You may use a calculator."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Cardiovascular system",
        commandWord: "Calculate",
        stem: "A runner completed a treadmill test. The speed rose every three minutes.",
        tables: [
          {
            caption: "Results from the treadmill test",
            columns: ["Speed (km/h)", "Heart rate (bpm)", "Stroke volume (ml)"],
            rows: [
              ["0", "60", "75"],
              ["8", "120", "110"],
              ["12", "150", "120"],
              ["16", "180", "120"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Cardiovascular system",
            commandWord: "Calculate",
            marks: 3,
            answerLines: 5,
            text: "Calculate the runner’s cardiac output at 16 km/h. Give your answer in litres per minute."
          },
          {
            label: "(b)",
            topic: "Cardiovascular system",
            commandWord: "Describe",
            marks: 2,
            answerLines: 4,
            text: "Describe how stroke volume changed as speed increased."
          },
          {
            label: "(c)",
            topic: "Cardiovascular system",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain why heart rate begins to rise just before exercise starts."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["Cardiac output = heart rate × stroke volume [1]", "180 × 120 = 21 600 ml/min [1]", "21.6 litres per minute [1]"]
          },
          {
            label: "(b)",
            marks: 2,
            guidance: ["It rose from 75 ml at rest to 120 ml at 12 km/h [1]", "then stayed level up to 16 km/h [1]"]
          },
          {
            label: "(c)",
            marks: 4,
            guidance: ["Anticipatory rise [1]", "caused by the release of adrenaline [1]", "Sympathetic nerves stimulate the sinoatrial node [1]", "so oxygen delivery increases before demand does [1]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Respiratory system",
        commandWord: "Define",
        parts: [
          {
            label: "(a)",
            topic: "Respiratory system",
            commandWord: "Define",
            marks: 1,
            answerLines: 2,
            text: "Define tidal volume."
          },
          {
            label: "(b)",
            topic: "Respiratory system",
            commandWord: "Calculate",
            marks: 2,
            answerLines: 4,
            text: "At rest, an athlete breathes 14 times a minute with a tidal volume of 0.5 litres. Calculate minute ventilation."
          },
          {
            label: "(c)",
            topic: "Respiratory system",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain how gas exchange at the alveoli is helped by the difference in partial pressure of oxygen."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["The volume of air breathed in or out in one normal breath [1]"]
          },
          {
            label: "(b)",
            marks: 2,
            guidance: ["14 × 0.5 [1]", "7 litres per minute [1]"]
          },
          {
            label: "(c)",
            marks: 4,
            guidance: ["Partial pressure of oxygen is higher in the alveoli than in the capillary blood [1]", "so oxygen diffuses into the blood down the gradient [1]", "Blood flow keeps the gradient steep [1]", "Exercise lowers venous oxygen, which steepens the gradient [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Energy systems",
        commandWord: "Which",
        parts: [
          {
            label: "(a)",
            topic: "Energy systems",
            commandWord: "Which",
            marks: 1,
            answerLines: 0,
            text: "Which energy system supplies most of the energy for a single maximal jump?\nA Aerobic system\nB ATP-PC system\nC Lactate system\nD Beta oxidation"
          },
          {
            label: "(b)",
            topic: "Energy systems",
            commandWord: "Explain",
            marks: 5,
            answerLines: 10,
            text: "Explain how the three energy systems contribute during an 800 m race."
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
            marks: 5,
            guidance: ["The ATP-PC system supplies energy at the start [1]", "but its stores last only about ten seconds [1]", "The lactate system supplies much of the energy as the pace stays high [1]", "The aerobic system contributes more as the race goes on [1]", "All three work together, with the balance changing through the race [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Performance enhancement",
        commandWord: "Evaluate",
        parts: [
          {
            label: "(a)",
            topic: "Performance enhancement",
            commandWord: "Evaluate",
            marks: 13,
            answerLines: 20,
            text: "A distance runner is choosing between living at altitude for four weeks and following a carbohydrate-loading plan before a marathon. Evaluate both choices and recommend one."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 13,
            guidance: ["Possible content: more red blood cells and haemoglobin, lower training intensity, cost, time away, benefit fades after return; larger glycogen stores, delayed fatigue, extra water mass, need to practise the plan, low cost.", "Do not credit benefits with no link to marathon performance."],
            levels: [
              {
                level: "Level 3",
                marks: "10-13",
                descriptor: "Weighs both choices using accurate physiology and gives a recommendation that fits the runner."
              },
              {
                level: "Level 2",
                marks: "5-9",
                descriptor: "Explains benefits and drawbacks of both, or one in depth. The recommendation may lack support."
              },
              {
                level: "Level 1",
                marks: "1-4",
                descriptor: "Makes simple statements about altitude or diet."
              }
            ]
          }
        ]
      }
    ]
  }
};
