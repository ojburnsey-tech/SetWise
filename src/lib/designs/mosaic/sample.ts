import type { DesignSample } from "../types";

export const mosaicSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Religious Studies",
  request: {
    subject: "ccea-gcse-religious-studies",
    level: "GCSE",
    unit: "Unit 1",
    kind: "class-test"
  },
  content: {
    title: "Worship, festivals and the church today",
    unitLabel: "Unit 1: The Christian Church",
    minutes: 40,
    totalMarks: 30,
    instructions: ["Answer all four questions.", "Refer to Christian teaching where you can."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Church architecture and festivals",
        commandWord: "Which",
        parts: [
          {
            label: "(a)",
            topic: "Church architecture and festivals",
            commandWord: "Which",
            marks: 1,
            answerLines: 0,
            text: "Which part of a church is used for baptism?\nA Altar\nB Font\nC Pulpit\nD Lectern"
          },
          {
            label: "(b)",
            topic: "Church architecture and festivals",
            commandWord: "Describe",
            marks: 3,
            answerLines: 5,
            text: "Describe what Christians celebrate at Easter."
          },
          {
            label: "(c)",
            topic: "Church architecture and festivals",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain two ways Christians might prepare for Christmas during Advent."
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
            marks: 3,
            guidance: ["Jesus rose from the dead [1]", "on the third day after his crucifixion [1]", "which gives Christians hope of eternal life [1]"]
          },
          {
            label: "(c)",
            marks: 4,
            guidance: ["One mark for each way, such as lighting an Advent wreath, prayer, Bible reading or giving to charity [2]", "One mark for explaining the meaning of each way [2]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Worship and prayer",
        commandWord: "Identify",
        parts: [
          {
            label: "(a)",
            topic: "Worship and prayer",
            commandWord: "Identify",
            marks: 2,
            answerLines: 2,
            text: "Identify two types of prayer."
          },
          {
            label: "(b)",
            topic: "Worship and prayer",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain why some Christians prefer worship that follows a set order, while others prefer worship that is spontaneous."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Any two, such as thanksgiving, confession, intercession, petition or adoration [2]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Set order: familiar words help people to take part together [1]", "and link them to the tradition of the church [1]", "Spontaneous: people can respond freely [1]", "as they feel guided by the Holy Spirit [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Role of the church today",
        commandWord: "Suggest",
        stem: "A church in the invented town of Ballyfern opens its hall as a food bank every Thursday. Last month 24 volunteers helped 130 families.",
        parts: [
          {
            label: "(a)",
            topic: "Role of the church today",
            commandWord: "Suggest",
            marks: 2,
            answerLines: 3,
            text: "Suggest two other ways a church could help people in its area."
          },
          {
            label: "(b)",
            topic: "Role of the church today",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain how running a food bank puts Christian teaching into practice."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Any two, such as a youth club, visiting people who are ill, a parent and toddler group or debt advice [2]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Refers to a relevant teaching, such as “love your neighbour as yourself” or the parable of the sheep and the goats [1]", "Explains what the teaching asks of Christians [1]", "Links the teaching to feeding people in need [1]", "Develops the link, such as serving God by serving others [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Church architecture and festivals",
        commandWord: "Discuss",
        parts: [
          {
            label: "(a)",
            topic: "Church architecture and festivals",
            commandWord: "Discuss",
            marks: 10,
            answerLines: 18,
            text: "“Christians do not need a church building to worship God.” Discuss this statement."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 10,
            guidance: ["Possible content: private prayer, house groups, online services, the early church meeting in homes, sacraments and ordinances, fellowship, a sacred space, a centre for the community.", "Do not credit personal opinion with no reason."],
            levels: [
              {
                level: "Level 3",
                marks: "8-10",
                descriptor: "Discusses more than one view with accurate reference to Christian belief and reaches a supported conclusion."
              },
              {
                level: "Level 2",
                marks: "4-7",
                descriptor: "Explains one view well, or more than one view briefly, with some reference to belief."
              },
              {
                level: "Level 1",
                marks: "1-3",
                descriptor: "Makes simple statements about churches or worship."
              }
            ]
          }
        ]
      }
    ]
  }
};
