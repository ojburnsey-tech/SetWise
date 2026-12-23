import type { DesignSample } from "../types";

export const datumSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Physics",
  request: { subject: "ccea-gcse-physics", level: "GCSE", unit: "Unit 2 Higher", kind: "class-test" },
  content: {
    title: "Electricity class test",
    unitLabel: "Unit 2 Higher: Waves, Light, Electricity, Magnetism, Electromagnetism and Space Physics",
    minutes: 35,
    totalMarks: 30,
    instructions: ["Answer all questions in the spaces provided.", "Show your working and give a unit with every calculated answer.", "You may use a calculator."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Electricity",
        commandWord: "Plot",
        stem: "Niamh measures the current in different lengths of the same nichrome wire. She keeps the voltage low and switches off between readings.",
        tables: [
          {
            caption: "Results for one thickness of wire",
            columns: ["Length / cm", "Voltage / V", "Current / A", "Resistance / Ω"],
            rows: [
              ["20", "0.30", "0.25", "1.2"],
              ["40", "0.60", "0.25", ""],
              ["60", "0.90", "0.25", "3.6"],
              ["80", "1.20", "0.25", "4.8"],
              ["100", "1.50", "0.25", "6.0"],
            ],
          },
        ],
        parts: [
          { label: "(a)", topic: "Electricity", commandWord: "Calculate", marks: 2, answerLines: 4, text: "Calculate the resistance of the 40 cm length of wire." },
          { label: "(b)", topic: "Electricity", commandWord: "Plot", marks: 4, answerLines: 20, text: "Plot a graph of resistance against length. Label the axes, plot all five points and draw a line of best fit." },
          { label: "(c)", topic: "Electricity", commandWord: "Describe", marks: 2, answerLines: 4, text: "Describe fully the relationship between resistance and length shown by the results." },
          { label: "(d)", topic: "Electricity", commandWord: "Explain", marks: 2, answerLines: 4, text: "Explain why Niamh switches off the circuit between readings." },
        ],
        markScheme: [
          { label: "(a)", marks: 2, guidance: ["R = V ÷ I = 0.60 ÷ 0.25 [1]", "2.4 Ω, with the unit [1]"] },
          { label: "(b)", marks: 4, guidance: ["Both axes labelled with quantity and unit [1]", "Sensible linear scales that use at least half of the grid [1]", "All five points plotted to within half a square, using the answer to (a) [1]", "One straight ruled line of best fit [1]", "Do not credit points joined dot to dot, or a scale that changes along the axis."] },
          { label: "(c)", marks: 2, guidance: ["Resistance is directly proportional to length [1]", "Supported by evidence, such as resistance doubling when length doubles, or a straight line through the origin [1]", "Do not credit \"as length increases, resistance increases\" for both marks. It earns no more than 1."] },
          { label: "(d)", marks: 2, guidance: ["The current heats the wire [1]", "A hotter wire has a higher resistance, so the comparison would not be fair [1]", "Do not credit \"to save the battery\" on its own."] },
        ],
        modelAnswer: "(a) R = V ÷ I = 0.60 ÷ 0.25 = 2.4 Ω\n(b) Axes labelled length / cm and resistance / Ω. Points at (20, 1.2), (40, 2.4), (60, 3.6), (80, 4.8) and (100, 6.0), with one ruled line through them.\n(c) Resistance is directly proportional to length. When the length doubles from 20 cm to 40 cm the resistance doubles from 1.2 Ω to 2.4 Ω.\n(d) The current heats the wire, and hot wire has a higher resistance. Switching off lets it cool, so length is the only thing that changes.",
      },
      {
        number: 2,
        topic: "Electricity",
        commandWord: "Explain",
        stem: "A 4 Ω resistor and an 8 Ω resistor are connected in series with a 12 V battery.",
        parts: [
          { label: "(a)", topic: "Electricity", commandWord: "State", marks: 1, answerLines: 1, text: "State the total resistance of the circuit." },
          { label: "(b)", topic: "Electricity", commandWord: "Calculate", marks: 2, answerLines: 4, text: "Calculate the current in the circuit." },
          { label: "(c)", topic: "Electricity", commandWord: "Calculate", marks: 3, answerLines: 5, text: "Calculate the power transferred by the 8 Ω resistor." },
          { label: "(d)", topic: "Electricity", commandWord: "Explain", marks: 3, answerLines: 5, text: "The 8 Ω resistor is replaced with a 2 Ω resistor. Explain what happens to the voltage across the 4 Ω resistor." },
        ],
        markScheme: [
          { label: "(a)", marks: 1, guidance: ["12 Ω [1]"] },
          { label: "(b)", marks: 2, guidance: ["I = V ÷ R = 12 ÷ 12 [1]", "1 A [1]", "Allow the answer to (a) to be carried forward."] },
          { label: "(c)", marks: 3, guidance: ["P = I²R [1]", "1² × 8 [1]", "8 W [1]", "Accept V = 8 V followed by P = IV.", "Do not credit 12 W, which is the power of the whole circuit."] },
          { label: "(d)", marks: 3, guidance: ["The total resistance falls to 6 Ω [1]", "The current rises to 2 A [1]", "The voltage across the 4 Ω resistor rises from 4 V to 8 V [1]", "Do not credit \"the voltage stays the same because the battery is the same\"."] },
        ],
        modelAnswer: "(a) 12 Ω\n(b) I = V ÷ R = 12 ÷ 12 = 1 A\n(c) P = I²R = 1² × 8 = 8 W\n(d) The total resistance falls from 12 Ω to 6 Ω, so the current rises from 1 A to 2 A. The voltage across the 4 Ω resistor is then 2 × 4 = 8 V, up from 4 V.",
      },
      {
        number: 3,
        topic: "Electricity",
        commandWord: "Calculate",
        stem: "A 2.4 kW kettle has a metal case. It is connected to the 230 V mains supply through a three-pin plug.",
        parts: [
          { label: "(a)", topic: "Electricity", commandWord: "Identify", marks: 1, answerLines: 1, text: "Identify the wire that must contain the fuse.\nA Earth wire\nB Live wire\nC Neutral wire\nD Any of the three wires" },
          { label: "(b)", topic: "Electricity", commandWord: "Calculate", marks: 3, answerLines: 5, text: "Fuses are available rated at 3 A, 5 A and 13 A. Use a calculation to choose the correct fuse for the kettle." },
          { label: "(c)", topic: "Electricity", commandWord: "Calculate", marks: 4, answerLines: 7, text: "The kettle is used for 3 minutes, four times a day. One unit of electricity costs 28p. Calculate the cost of using the kettle for 30 days." },
          { label: "(d)", topic: "Electricity", commandWord: "Explain", marks: 3, answerLines: 6, text: "The live wire works loose and touches the metal case. Explain how the earth wire and the fuse protect the user." },
        ],
        markScheme: [
          { label: "(a)", marks: 1, guidance: ["B, the live wire [1]"] },
          { label: "(b)", marks: 3, guidance: ["I = P ÷ V = 2400 ÷ 230 [1]", "10.4 A [1]", "13 A fuse, because it is the lowest rating above 10.4 A [1]", "Do not credit 13 A without a calculation or a reason."] },
          { label: "(c)", marks: 4, guidance: ["Time used each day is 12 minutes, or 0.2 h [1]", "Energy each day is 2.4 × 0.2 = 0.48 kWh [1]", "Energy in 30 days is 14.4 kWh [1]", "Cost is 14.4 × 28 = 403p, or £4.03 [1]", "Do not credit a time left in minutes. The method marks after it can still be earned."] },
          { label: "(d)", marks: 3, guidance: ["The earth wire gives the current a low resistance path from the case to the ground [1]", "A large current flows [1]", "The fuse melts and disconnects the live wire, so the case is no longer live [1]", "Do not credit \"the earth wire absorbs the electricity\"."] },
        ],
        modelAnswer: "(a) B\n(b) I = P ÷ V = 2400 ÷ 230 = 10.4 A. The 13 A fuse is correct, because the 3 A and 5 A fuses would melt in normal use.\n(c) 3 minutes × 4 = 12 minutes = 0.2 h each day. 2.4 × 0.2 = 0.48 kWh each day. 0.48 × 30 = 14.4 kWh. 14.4 × 28 = 403p, so £4.03.\n(d) The earth wire gives a low resistance path from the case to the ground, so a large current flows through the live wire. This melts the fuse, which cuts off the supply. The case is no longer live when someone touches it.",
      },
    ],
  },
};
