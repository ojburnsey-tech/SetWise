import type { DesignSample } from "../types";

export const airmailSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Leisure, Travel and Tourism",
  request: {
    subject: "ccea-gcse-leisure-travel-and-tourism",
    level: "GCSE",
    unit: "Unit 1",
    kind: "class-test"
  },
  content: {
    title: "Where people go and why",
    unitLabel: "Unit 1: Understanding the Leisure, Travel and Tourism Industry",
    minutes: 45,
    totalMarks: 28,
    instructions: ["Answer all four questions.", "Use the figures in the tables where you can."],
    caseStudies: [
      {
        title: "A weekend in Port Ardan",
        body: ["Port Ardan is an invented seaside town with a population of 9 000. It has a harbour, a small folk museum and a new cycle path along the coast. Most visitors come by car for the day between June and August.", "The council wants more people to stay overnight in spring and autumn. A local group has suggested a food weekend in October and a later closing time for the museum."],
        tables: [
          {
            caption: "Visitors to Port Ardan last year",
            columns: ["Season", "Day visitors", "Overnight visitors"],
            rows: [
              ["Spring", "12 000", "1 500"],
              ["Summer", "41 000", "6 200"],
              ["Autumn", "9 500", "1 100"],
              ["Winter", "4 500", "400"]
            ]
          }
        ]
      }
    ],
    questions: [
      {
        number: 1,
        topic: "Leisure, travel and tourism concepts",
        commandWord: "Define",
        caseStudyIndex: 0,
        parts: [
          {
            label: "(a)",
            topic: "Leisure, travel and tourism concepts",
            commandWord: "Define",
            marks: 2,
            answerLines: 3,
            text: "Define the term domestic tourism."
          },
          {
            label: "(b)",
            topic: "Leisure, travel and tourism concepts",
            commandWord: "Calculate",
            marks: 2,
            answerLines: 4,
            text: "Use the table to calculate the total number of overnight visitors to Port Ardan last year."
          },
          {
            label: "(c)",
            topic: "Leisure, travel and tourism concepts",
            commandWord: "Explain",
            marks: 3,
            answerLines: 6,
            text: "Explain why most of Port Ardan’s visitors are not counted as overnight tourists."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Travel within the person’s own country [1]", "staying away from home for at least one night [1]"]
          },
          {
            label: "(b)",
            marks: 2,
            guidance: ["1 500 + 6 200 + 1 100 + 400 [1]", "9 200 [1]"]
          },
          {
            label: "(c)",
            marks: 3,
            guidance: ["They come for the day [1]", "and return home without staying the night [1]", "Supported by a figure, such as 41 000 day visitors in summer [1]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Types of holiday and customer",
        commandWord: "Which",
        caseStudyIndex: 0,
        parts: [
          {
            label: "(a)",
            topic: "Types of holiday and customer",
            commandWord: "Which",
            marks: 1,
            answerLines: 0,
            text: "Which customer is most likely to choose Port Ardan for an active holiday?\nA A business traveller with one free evening\nB A group of friends who enjoy cycling\nC A couple looking for a large city\nD A family who want guaranteed sun"
          },
          {
            label: "(b)",
            topic: "Types of holiday and customer",
            commandWord: "Describe",
            marks: 4,
            answerLines: 8,
            text: "Describe how the needs of a family with young children may differ from the needs of an older couple."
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
            marks: 4,
            guidance: ["Need of the family, such as play areas or family rooms [1]", "Developed, for example to keep children occupied and safe [1]", "Need of the older couple, such as step-free access or quiet [1]", "Developed, for example to move around comfortably [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Destinations",
        commandWord: "Explain",
        caseStudyIndex: 0,
        parts: [
          {
            label: "(a)",
            topic: "Destinations",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain two ways the cycle path could attract new visitors to Port Ardan."
          },
          {
            label: "(b)",
            topic: "Destinations",
            commandWord: "Suggest",
            marks: 3,
            answerLines: 6,
            text: "Suggest how Port Ardan could make travel easier for visitors without a car."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: ["It adds a free or low-cost activity [1]", "which appeals to active visitors and families [1]", "It can be used outside summer [1]", "so visitors have a reason to come in quieter months [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["Suitable suggestion, such as a shuttle bus from the nearest station [1]", "How it would work, such as timed to meet trains [1]", "Benefit to visitors or to the town [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Reasons and choices",
        commandWord: "Evaluate",
        caseStudyIndex: 0,
        parts: [
          {
            label: "(a)",
            topic: "Reasons and choices",
            commandWord: "Evaluate",
            marks: 9,
            answerLines: 18,
            text: "Evaluate the plan to hold a food weekend in Port Ardan in October. Use the information about the town in your answer."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 9,
            guidance: ["Possible content: autumn has few overnight visitors, reason to stay two nights, trade for hotels and restaurants, weather, cost, enough rooms, traffic, volunteers, whether visitors return.", "Do not credit points that could apply to any town without a link to Port Ardan."],
            levels: [
              {
                level: "Level 3",
                marks: "7-9",
                descriptor: "Weighs benefits and drawbacks for Port Ardan, uses figures and reaches a supported conclusion."
              },
              {
                level: "Level 2",
                marks: "4-6",
                descriptor: "Explains benefits or drawbacks with some use of the information."
              },
              {
                level: "Level 1",
                marks: "1-3",
                descriptor: "Makes simple statements about events or food."
              }
            ]
          }
        ]
      }
    ]
  }
};
