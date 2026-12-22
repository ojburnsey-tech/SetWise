import type { Technique } from "./types";

const CODE = "Write, Create, Complete, Rewrite, Transform, Declare";
const SQL = "Give each clause its own mark: the right columns, each table joined on the right keys, each condition, grouping and ordering.";

export const SOFTWARE_SYSTEMS: Technique = {
  balance: { "AS 1": "AO1 36%, AO2 36%, AO3 28%", "A2 1": "AO1 32%, AO2 36%, AO3 32%" },
  marking: [
    "Mark code by visible features, one mark each, in the order they appear. Name the feature and show the fragment that earns it. A slip in one line loses that mark only.",
    "Do not credit printing a value the method should return, parameters for data the class already holds, or base class fields declared again in a subclass.",
  ],
  tips: [
    { units: "AS 1", marks: "4-11", commands: CODE, scheme: "points", note: "Method marks come from the return type, the parameters, a starting value, the loop limit, each test, the calculation and the return or output. Use only the ones this task needs." },
    { units: "AS 1", marks: "3-11", commands: CODE, about: /constructor|class(es)? and object|instantiat/i, note: "In a constructor credit the header, each parameter needed, and each field assigned through its set method or property when that validates. Fields the class sets for itself are not parameters. A C# property has no brackets after its name." },
    { units: "AS 1", marks: "3-11", commands: CODE, about: /inherit|polymorph|subclass|derived|overrid/i, note: "For a subclass credit the header naming the base class, only the new fields, a constructor that takes the base values first, the call to the base constructor, and the new assignments. For an array of base type credit the declaration, the loop, the type test, and the cast with its call. C# needs virtual and override. Java needs instanceof and extends." },
    { units: "AS 1", marks: "3-11", commands: CODE, about: /array|search|maximum|highest|\btotal|\bcount/i, note: "In array work check for empty slots if the array may not be full. Start a highest or lowest from the first item. A search reports not found only after the loop ends, so an else inside the loop that returns false loses a mark." },
    { units: "AS 1", marks: "2-8", about: /sort|bubble/i, note: "For a sort credit the comparison, the swap with a temporary value, the inner limit, the repeated pass and the stopping rule. If a trace is asked for, give the whole list after each pass." },
    { units: "AS 1", marks: "2-11", commands: CODE, about: /exception|error trap|\btry\b|\bcatch/i, note: "Name real exception classes, which differ between C# and Java. In a throw credit the keyword, new, the class and the message separately. A specific catch comes before a general one." },
    { units: "AS 1, A2 1", marks: "2-10", commands: CODE, about: /encapsul|valid/i, note: "For validation credit each rule as a separate test, a length test before any character test, rejection of bad data, and one accepted result at the end." },
    { units: "AS 1, A2 1", marks: "2-10", about: /\btest(ing| plan| table| data)/i, note: "A test table earns marks for the data, the reason and the exact expected result. The reason names the rule being tested, not just valid or invalid. Cover normal, boundary, just outside and wrong type. Show the arithmetic behind any calculated result." },
    { units: "AS 1", marks: "1-6", commands: "Explain, Define, Describe, Compare, Contrast, What", scheme: "points", note: "Give one mark for each distinct technical point. A definition that only repeats the term earns nothing. A contrast needs both sides, such as overloading and overriding or private and protected." },
    { units: "A2 1", marks: "6, 8", commands: "Discuss, Evaluate, Compare, Explain", scheme: "levels", note: "The level depends on how many of the named things are covered fully and tied to the client. State in the guidance that leaving one of them out keeps an answer in Level 2 or below. A comparison needs both options throughout." },
    { units: "A2 1", marks: "2-10", about: /\bPERT\b|critical path|project management|float|gantt/i, note: "In a network, earliest times take the largest value forwards and latest times take the smallest value backwards. Give separate marks for the times, the float, the critical path, whether a delay matters, and by how much. Check every figure against the precedence table." },
    { units: "A2 1", marks: "2-10", about: /normalis|normal form/i, note: "Give marks for each correct table and for each correct key. Restate every table at each stage, including unchanged ones. Keep fields atomic, leave out totals that can be calculated, and show foreign keys. Do not credit invented tables." },
    { units: "A2 1", marks: "2-10", about: /\bSQL\b|structured query|create table|\bquer(y|ies)/i, note: `${SQL} Use SQL Server forms, such as GETDATE(), DATEDIFF and IDENTITY(1,1), and accept equivalents. Every selected column outside an aggregate goes in GROUP BY. Conditions on an aggregate go in HAVING. For records with no match use a LEFT JOIN and IS NULL. An INSERT leaves out automatic fields.` },
    { units: "A2 1", marks: "2-10", about: /UML|use case|class diagram|sequence diagram|entity relationship|relationship model/i, note: "Credit each correct element, each correct link, and its notation: multiplicity, visibility, include and extend, or the many end. Supply the parts as a list or table and state what a correct drawing shows." },
    { units: "A2 1", marks: "2-6", about: /user stor|fact-finding/i, note: "A user story needs the role, the want, and a benefit that adds something new. For fact-finding credit the technique, why it suits this client, and what it would find out." },
  ],
};

export const DIGITAL_TECHNOLOGY: Technique = {
  balance: { AS: "AO1 45%, AO2 30%, AO3 25%", "A2 1": "AO1 40%, AO2 30%, AO3 30%" },
  marking: ["Vague gains such as faster, easier or cheaper earn nothing until the answer says how or for whom."],
  tips: [
    { marks: "6", commands: "Evaluate, Compare, Discuss", scheme: "levels", note: "Judge the answer on the aspect named in the question. State in the guidance that describing both options without weighing them stops at the top of Level 2." },
    { marks: "6", commands: "Describe, Explain, Outline", scheme: "levels", note: "Make the level depend on how fully each named aspect is covered. An answer on one aspect alone cannot reach Level 3." },
    { marks: "3-9", about: /normalis|relational|database/i, note: "Give marks for each correct table with all its attributes, and for primary and foreign keys. Restate every table at each stage." },
    { marks: "2-9", about: /\bSQL\b|\bquer(y|ies)/i, note: SQL },
    { marks: "3-9", about: /data flow|DFD|entity|modelling/i, note: "Credit each external entity, process, data store and labelled flow. A flow between two entities or two stores is wrong." },
    { marks: "2-6", about: /binary|hexadecimal|floating|check digit|representation|two's complement|file size/i, note: "Show each stage of the working with its own mark, then the answer. Allow follow-through from one slip." },
    { marks: "4", commands: "Describe, Explain", note: "Credit two points, each identified and then developed, unless the question names one feature. Then credit a chain of four linked points." },
    { marks: "2", commands: "Define, Explain, Describe, Distinguish", note: "One mark is for a partial meaning and two for a complete one. To distinguish, both terms must be covered." },
  ],
};

export const GCSE_DIGITAL_TECHNOLOGY: Technique = {
  balance: { "Unit 1": "AO1 33%, AO2 43%, AO3 23%", "Unit 2": "AO1 30%, AO2 47.5%, AO3 22.5%", "Unit 4": "AO1 30%, AO2 47.5%, AO3 22.5%" },
  marking: ["Vague gains such as faster, easier, better or cheaper earn nothing until the answer says how. Mark points on the user or organisation in the question."],
  tips: [
    { marks: "6, 10", commands: "Discuss, Evaluate, Describe, Explain, Compare, Analyse", scheme: "levels", note: "State in the guidance that both parts of the question must be covered to reach the top level, and that a list cannot reach it." },
    { units: "Unit 4", marks: "3-9", about: /algorithm|program|loop|validat|code|array/i, scheme: "points", note: "Give one mark for each correct line or feature: input, starting value, condition, action, repeat and output. A validation loop needs a condition controlled loop, a clear message and a fresh input inside it. A count controlled loop does not earn the loop mark." },
    { units: "Unit 4", marks: "2-7", about: /\btrace|\btest/i, note: "In a trace table give marks by row or by column, with follow-through. In a test plan credit the data, the type of test and the exact expected result." },
    { about: /spreadsheet|formula/i, marks: "1-4", note: "A formula must be exact: the equals sign, colon in a range, $ for a fixed cell, and quotation marks round text." },
    { units: "Unit 2", about: /\bHTML\b|\bweb|script/i, marks: "1-6", note: "Credit each correct tag or attribute. Closing tags and quotation marks matter where the question asks pupils to write code." },
    { marks: "2, 3", commands: "Explain, Describe", note: "Give one mark for the point and one for each step of development. Repeating the term from the question earns nothing." },
  ],
};
