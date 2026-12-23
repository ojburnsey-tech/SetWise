import type { DesignSample } from "../types";

export const fanfoldSample: DesignSample = {
  levelLabel: "AS",
  subjectLabel: "Software Systems Development",
  request: {
    subject: "ccea-software-systems-development",
    level: "AS",
    unit: "AS 1",
    kind: "class-test"
  },
  content: {
    title: "Classes, loops and exceptions",
    unitLabel: "Assessment Unit AS 1: Introduction to Object Oriented Development",
    minutes: 40,
    totalMarks: 32,
    instructions: ["Answer every question. Write code in C# or Java.", "Line numbers in your answers can help you refer back to your code."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Encapsulation and visibility",
        commandWord: "State",
        stem: "The class Tank models a water tank on a farm.",
        listings: [
          {
            title: "Tank",
            language: "C#",
            code: "public class Tank\n{\n    private double litres;\n    private double capacity;\n\n    public Tank(double capacity)\n    {\n        this.capacity = capacity;\n        litres = 0;\n    }\n\n    public void Fill(double amount)\n    {\n        if (amount > 0 && litres + amount <= capacity)\n        {\n            litres = litres + amount;\n        }\n    }\n}"
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Encapsulation and visibility",
            commandWord: "State",
            marks: 1,
            answerLines: 1,
            text: "State the access level of the attribute litres."
          },
          {
            label: "(b)",
            topic: "Encapsulation and visibility",
            commandWord: "Explain",
            marks: 3,
            answerLines: 6,
            text: "Explain why Fill checks amount before it changes litres."
          },
          {
            label: "(c)",
            topic: "Classes and objects",
            commandWord: "Write",
            marks: 3,
            answerLines: 6,
            text: "Write code that creates a Tank with a capacity of 500 and adds 120 litres to it."
          },
          {
            label: "(d)",
            topic: "Program control structures",
            commandWord: "Write",
            marks: 5,
            answerLines: 10,
            text: "Write a method for Tank named Drain. It takes an amount, removes it from litres and returns true. If the tank holds too little, it changes nothing and returns false."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["private [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["An invalid amount could be negative or too large [1]", "so litres could pass the capacity or fall below zero [1]", "The check keeps the object in a valid state [1]", "Do not credit \"to avoid errors\" on its own."]
          },
          {
            label: "(c)",
            marks: 3,
            guidance: ["Declares a variable of type Tank [1]", "Calls the constructor with new and 500 [1]", "Calls Fill with 120 on that object [1]"],
            listings: [
              {
                title: "Sample answer",
                language: "C#",
                code: "Tank t = new Tank(500);\nt.Fill(120);"
              }
            ]
          },
          {
            label: "(d)",
            marks: 5,
            guidance: ["Public method with return type bool or boolean [1]", "One numeric parameter [1]", "Compares the amount with litres [1]", "Subtracts the amount only when there is enough [1]", "Returns true and false on the correct paths [1]", "Accept an extra check for a negative amount."],
            listings: [
              {
                title: "Sample answer",
                language: "C#",
                code: "public bool Drain(double amount)\n{\n    if (amount > litres)\n    {\n        return false;\n    }\n    litres = litres - amount;\n    return true;\n}"
              }
            ]
          }
        ]
      },
      {
        number: 2,
        topic: "Inheritance and polymorphism",
        commandWord: "Identify",
        parts: [
          {
            label: "(a)",
            topic: "Inheritance and polymorphism",
            commandWord: "Identify",
            marks: 1,
            answerLines: 1,
            text: "Identify the keyword or symbol that shows inheritance in your language."
          },
          {
            label: "(b)",
            topic: "Inheritance and polymorphism",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "HeatedTank inherits from Tank and has its own version of Fill. Explain how polymorphism decides which version runs."
          },
          {
            label: "(c)",
            topic: "Inheritance and polymorphism",
            commandWord: "Describe",
            marks: 2,
            answerLines: 4,
            text: "Describe one benefit of inheriting from Tank instead of copying its code."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["colon in C#, or extends in Java [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Fill is overridden in HeatedTank [1]", "A variable of type Tank can refer to a HeatedTank object [1]", "The type of the object, not of the variable, is used [1]", "The choice is made when the program runs [1]", "Do not credit a description of overloading."]
          },
          {
            label: "(c)",
            marks: 2,
            guidance: ["Shared code is written once in Tank [1]", "so a correction there reaches every subclass [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Program control structures",
        commandWord: "State",
        listings: [
          {
            title: "Low levels",
            language: "C#",
            code: "int[] levels = { 40, 12, 33, 9 };\nint total = 0;\n\nfor (int i = 0; i < levels.Length; i++)\n{\n    total = total + levels[i];\n    if (levels[i] < 20)\n    {\n        Console.WriteLine(levels[i]);\n    }\n}\nint average = total / levels.Length;"
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Program control structures",
            commandWord: "State",
            marks: 2,
            answerLines: 3,
            text: "State the two values that this loop prints."
          },
          {
            label: "(b)",
            topic: "Exception handling",
            commandWord: "Explain",
            marks: 3,
            answerLines: 6,
            text: "The array is changed to hold no values. Explain what happens when the loop runs and when the average is then calculated."
          },
          {
            label: "(c)",
            topic: "Exception handling",
            commandWord: "Discuss",
            marks: 8,
            answerLines: 16,
            text: "Discuss the use of exception handling in a program that reads tank levels from a file."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["12 [1]", "9 [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["The loop body never runs [1]", "total stays at 0 [1]", "Dividing by a length of 0 causes a divide by zero exception with integers [1]"]
          },
          {
            label: "(c)",
            marks: 8,
            guidance: ["Possible content: missing file, text where a number is expected, closing the file in a finally block, clear messages, cost of catching every exception, checks that avoid the need for one.", "Do not credit a general definition of an exception above Level 1."],
            levels: [
              {
                level: "Level 3",
                marks: "6-8",
                descriptor: "Explains several uses linked to reading a file, with at least one limitation. Terms are accurate."
              },
              {
                level: "Level 2",
                marks: "3-5",
                descriptor: "Explains one or two uses. Links to the file may be general."
              },
              {
                level: "Level 1",
                marks: "1-2",
                descriptor: "Makes simple points about errors."
              }
            ]
          }
        ]
      }
    ]
  }
};
