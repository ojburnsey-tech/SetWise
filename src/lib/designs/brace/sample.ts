import type { DesignSample } from "../types";

export const braceSample: DesignSample = {
  levelLabel: "AS",
  subjectLabel: "History",
  request: {
    subject: "ccea-history",
    level: "AS",
    unit: "AS 2 Option 5",
    kind: "class-test"
  },
  content: {
    title: "Revolution and dictatorship",
    unitLabel: "AS 2 Option 5: Russia 1914–41",
    minutes: 60,
    totalMarks: 40,
    instructions: ["Answer all four questions.", "Support each judgement with precise evidence."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Lenin’s Russia 1917–24",
        commandWord: "Describe",
        stem: "The table gives estimates of the Russian grain harvest. Civil war lasted from 1918 to 1921, and the New Economic Policy began in March 1921.",
        tables: [
          {
            caption: "Grain harvest, million tonnes",
            columns: ["Year", "1913", "1921", "1922", "1925"],
            rows: [
              ["Harvest", "80.1", "37.6", "50.3", "72.5"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Lenin’s Russia 1917–24",
            commandWord: "Describe",
            marks: 3,
            answerLines: 5,
            text: "Describe how the grain harvest changed between 1913 and 1925."
          },
          {
            label: "(b)",
            topic: "Lenin’s Russia 1917–24",
            commandWord: "Explain",
            marks: 6,
            answerLines: 10,
            text: "Explain two reasons why Lenin introduced the New Economic Policy."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["It fell by more than half between 1913 and 1921 [1]", "It rose in 1922 and again by 1925 [1]", "By 1925 it was still below the 1913 level [1]"]
          },
          {
            label: "(b)",
            marks: 6,
            guidance: ["One mark for each reason, such as the failure of grain requisitioning, famine, or the Kronstadt rising [2]", "Up to two marks for each explanation of why that reason led to a change of policy [4]", "Do not credit a description of the policy with no reason for it."]
          }
        ]
      },
      {
        number: 2,
        topic: "Revolutions of 1917",
        commandWord: "Explain",
        parts: [
          {
            label: "(a)",
            topic: "Revolutions of 1917",
            commandWord: "Explain",
            marks: 8,
            answerLines: 14,
            text: "Explain why support for the Provisional Government fell between February and October 1917."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 8,
            guidance: ["Possible content: the decision to continue the war, the June offensive, delay over land, food shortages, the power of the Petrograd Soviet, the Kornilov affair, Bolshevik promises."],
            levels: [
              {
                level: "Level 3",
                marks: "6-8",
                descriptor: "Explains several reasons with precise evidence and shows how they worked together."
              },
              {
                level: "Level 2",
                marks: "3-5",
                descriptor: "Explains at least one reason with some accurate evidence."
              },
              {
                level: "Level 1",
                marks: "1-2",
                descriptor: "Makes general statements about events in 1917."
              }
            ]
          }
        ]
      },
      {
        number: 3,
        topic: "Stalin’s rise and dictatorship",
        commandWord: "What",
        parts: [
          {
            label: "(a)",
            topic: "Stalin’s rise and dictatorship",
            commandWord: "What",
            marks: 1,
            answerLines: 1,
            text: "What post in the Communist Party was Stalin given in April 1922?"
          },
          {
            label: "(b)",
            topic: "Stalin’s rise and dictatorship",
            commandWord: "Explain",
            marks: 6,
            answerLines: 10,
            text: "Explain two ways in which this post helped Stalin to defeat his rivals."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["General Secretary [1]"]
          },
          {
            label: "(b)",
            marks: 6,
            guidance: ["One mark for each way, such as control of appointments, control of agendas, or access to information [2]", "Up to two marks for each explanation of how it weakened his rivals [4]"]
          }
        ]
      },
      {
        number: 4,
        topic: "The economy 1924–41",
        commandWord: "Assess",
        parts: [
          {
            label: "(a)",
            topic: "The economy 1924–41",
            commandWord: "Assess",
            marks: 16,
            answerLines: 24,
            text: "“The Five Year Plans achieved their aims by 1941.” Assess how far you agree with this statement."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 16,
            guidance: ["Possible content: growth in coal, steel and electricity, new industrial centres, defence production, poor quality, unreliable figures, shortages of consumer goods, the cost to workers, the link with collectivisation.", "Do not credit a narrative of the plans with no judgement about their aims."],
            levels: [
              {
                level: "Level 4",
                marks: "13-16",
                descriptor: "Weighs success and failure against stated aims, with precise evidence and a sustained judgement."
              },
              {
                level: "Level 3",
                marks: "9-12",
                descriptor: "Explains success and failure with relevant evidence and reaches a judgement."
              },
              {
                level: "Level 2",
                marks: "5-8",
                descriptor: "Explains one side, or both with limited evidence."
              },
              {
                level: "Level 1",
                marks: "1-4",
                descriptor: "Makes general statements about industry in the Soviet Union."
              }
            ]
          }
        ]
      }
    ]
  }
};
