import type { DesignSample } from "../types";

export const raffleSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Digital Technology",
  request: { subject: "ccea-gcse-digital-technology", level: "GCSE", unit: "Unit 4", kind: "quiz" },
  content: {
    title: "Code and data quick quiz",
    unitLabel: "Unit 4: Digital Development Concepts",
    minutes: 15,
    totalMarks: 15,
    instructions: ["Answer every ticket. Tick one box where there is a choice."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Digital data",
        commandWord: "Convert",
        parts: [
          { label: "(a)", topic: "Digital data", commandWord: "Convert", marks: 1, answerLines: 1, text: "Convert the binary number 0010 1101 to denary." },
          { label: "(b)", topic: "Digital data", commandWord: "Convert", marks: 1, answerLines: 1, text: "Convert the denary number 77 to 8-bit binary." },
          { label: "(c)", topic: "Digital data", commandWord: "Identify", marks: 1, answerLines: 1, text: "Identify the largest unit of storage.\nA Gigabyte\nB Kilobyte\nC Megabyte\nD Terabyte" },
          { label: "(d)", topic: "Digital data", commandWord: "State", marks: 1, answerLines: 1, text: "State the number of different values that can be stored in 4 bits." },
        ],
        markScheme: [
          { label: "(a)", marks: 1, guidance: ["45 [1]"] },
          { label: "(b)", marks: 1, guidance: ["0100 1101 [1]"] },
          { label: "(c)", marks: 1, guidance: ["D, terabyte [1]"] },
          { label: "(d)", marks: 1, guidance: ["16 [1]", "Do not credit 15, which is the largest value."] },
        ],
      },
      {
        number: 2,
        topic: "Programming constructs",
        commandWord: "State",
        stem: "This program is meant to count how many scores are 50 or more.",
        listings: [{ title: "Counting passes", language: "Python", code: "scores = [48, 50, 71, 39, 66]\npasses = 0\n\nfor score in scores:\n    if score > 50:\n        passes = passes + 1\n\nprint(passes)" }],
        parts: [
          { label: "(a)", topic: "Programming constructs", commandWord: "State", marks: 1, answerLines: 1, text: "State the number that the program prints." },
          { label: "(b)", topic: "Error handling", commandWord: "Correct", marks: 1, answerLines: 1, text: "Correct the line that contains the logic error." },
          { label: "(c)", topic: "Programming constructs", commandWord: "Identify", marks: 1, answerLines: 1, text: "Identify the data type of passes.\nA Boolean\nB Integer\nC Real\nD String" },
          { label: "(d)", topic: "Programming constructs", commandWord: "Explain", marks: 2, answerLines: 4, text: "Explain why passes is set to 0 before the loop and not inside it." },
        ],
        markScheme: [
          { label: "(a)", marks: 1, guidance: ["2 [1]"] },
          { label: "(b)", marks: 1, guidance: ["if score >= 50: [1]", "Accept if score > 49:"] },
          { label: "(c)", marks: 1, guidance: ["B, integer [1]"] },
          { label: "(d)", marks: 2, guidance: ["Inside the loop it would be reset for every score [1]", "so the final count could never be more than 1 [1]", "Do not credit \"it would not work\" on its own."] },
        ],
      },
      {
        number: 3,
        topic: "Sorting and searching",
        commandWord: "Show",
        parts: [
          { label: "(a)", topic: "Sorting and searching", commandWord: "Show", marks: 2, answerLines: 3, text: "Show the list 7, 3, 9, 2 after one full pass of a bubble sort into ascending order." },
          { label: "(b)", topic: "Sorting and searching", commandWord: "Explain", marks: 2, answerLines: 3, text: "Explain why a binary search does not work on an unsorted list." },
          { label: "(c)", topic: "Testing and evaluation", commandWord: "Suggest", marks: 2, answerLines: 3, text: "A program accepts ages from 11 to 18. Suggest one boundary value and one erroneous value to test it with." },
        ],
        markScheme: [
          { label: "(a)", marks: 2, guidance: ["3, 7, 2, 9 [2]", "Award 1 mark if only one swap is shown correctly."] },
          { label: "(b)", marks: 2, guidance: ["It compares with the middle item and throws away half of the list [1]", "In an unsorted list the item could be in the half thrown away [1]"] },
          { label: "(c)", marks: 2, guidance: ["Boundary value: 11 or 18 [1]", "Erroneous value: text such as \"twelve\" [1]", "Do not credit 14 as a boundary value."] },
        ],
      },
    ],
  },
};
