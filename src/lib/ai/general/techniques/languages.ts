import type { Technique, Tip } from "./types";

const TWO_DETAILS: Tip = { marks: "2-4", commands: "Answer, Read, Give, Explain, What, Why, How, List, Describe, Who, According, Where, When", note: "Each mark is one piece of information found in the text. Write the full answer on one line and the least that earns the mark. Do not credit a long copied sentence that hides the answer, or an answer in the wrong language." };

export const LANGUAGE: Technique = {
  balance: { "AS 2": "AO2 for reading and translation, AO3 for use of language", "A2 2": "AO2 for reading and the summary, AO3 for translation into the language" },
  marking: ["Penalise a repeated language slip once. In comprehension, accept errors that leave the meaning clear."],
  tips: [
    { units: "AS 2", marks: "20", commands: "Translate", note: "Split the passage into sections and give each its marks. Reward meaning, tense and natural English. A gap loses the marks for that section only. List acceptable alternatives." },
    { units: "AS 2", marks: "1", about: /grammar/i, note: "Each item tests one named point, with one correct form. Print any other correct form. Accents and agreement count here." },
    { units: "AS 2", marks: "3", commands: "Translate, Write, Give", note: "Give 3 for an accurate sentence with at most one small slip, 2 for minor errors and 1 for major ones. In the guidance split the sentence into three parts worth [1] each and name the structure each tests." },
    { units: "A2 2", marks: "35", commands: "Translate", note: "Split the passage into seven sections of [5]. In each, name the structures tested and an accepted version. A strong start does not make up for a missing end." },
    { units: "A2 2", marks: "15", scheme: "levels", note: "Ask for a summary in English of about 100 words. List the key points in the guidance, spread over every paragraph. The top band covers them within the limit in clear English. Print this limit: less than half of the points stays in the bottom two bands." },
    { units: "AS 3", marks: "75", scheme: "levels", note: "Give the essay three bullet points to cover. Mark 35 for answering the question, 20 for knowledge and insight, and 20 for language, and split each level the same way: 7, 4 and 4 marks a level. Retelling the plot or leaving out a bullet keeps the first two low." },
    { units: "A2 3", marks: "75", scheme: "levels", note: "Set a debatable title with no bullet points. Mark 35 for answering the question, 20 for knowledge and insight, and 20 for language, and split each level the same way: 7, 4 and 4 marks a level. The top level analyses how the writer works. Retelling the plot stays low." },
    TWO_DETAILS,
  ],
};

export const GCSE_LANGUAGE: Technique = {
  marking: ["If more boxes are ticked than asked for, each extra one loses a mark. An answer in the wrong language earns nothing. Accept misspelling that leaves the meaning clear."],
  tips: [
    { units: "Unit 4", marks: "12-30", scheme: "levels", note: "Give five bullet points for [30] and fewer for a shorter task, with one in the past and one in the future or a wish. Two thirds of the marks are for communication and one third for grammar, in every level. The top level covers every bullet with extra detail and justified opinions." },
    { units: "Unit 4", marks: "2", commands: "Write, Answer, Give, Complete, Describe", note: "Give 2 for a clear message with few errors and 1 for a partial message or a wrong tense." },
    { units: "Unit 4", marks: "2", commands: "Translate", note: "Give 2 for a sentence that carries the full meaning with at most a small slip, 1 for part of it. Accept a sensible paraphrase of one word." },
    { units: "Unit 3", marks: "2-4", commands: "Translate", note: "Split each sentence into parts. Small words such as often, never and our count, and so does the tense." },
    { ...TWO_DETAILS, units: "Unit 3", marks: "1-4" },
  ],
};

export const GAEILGE: Technique = {
  balance: { "Paper 1": "all AO2", "Paper 2": "all AO3" },
  tips: [
    { units: "Paper 1", marks: "15", scheme: "levels", note: "Ask how the writer uses language. Reward technique, a short quotation and its effect on the reader. Naming techniques with no effect stays in the middle band. Retelling stays in the bottom band." },
    { units: "Paper 1", marks: "2, 4", note: "Give the lower mark for evidence from the text and the higher for explaining what it shows. For [4], use two pieces of evidence. The same evidence earns nothing twice." },
    { units: "Paper 2", marks: "35", scheme: "levels", note: "Offer three tasks, such as a letter, a speech and a discussion. Mark 20 for communication, vocabulary and organisation, and 15 for sentences, punctuation and spelling. Split each level the same way: 4 and 3 marks a level." },
    { units: "Paper 2", marks: "2", note: "Give 1 for the vocabulary and 1 for the structure, so a missing word does not lose both." },
  ],
};

export const ENGLISH_LANGUAGE: Technique = {
  balance: { "Unit 1": "AO3 reading 63 marks, AO4 writing 87 marks", "Unit 4": "AO3 reading 62 marks, AO4 writing 88 marks" },
  marking: ["Do not mark spelling or grammar in the reading tasks."],
  tips: [
    { units: "Unit 1", marks: "87", scheme: "levels", note: "Mark up to 57 for content, structure and audience, and up to 30 for sentences, punctuation, spelling and grammar. Show both in each level. A list of opinions stays in the middle levels." },
    { units: "Unit 4", marks: "88", scheme: "levels", note: "Offer a personal and a creative choice. Mark up to 58 for content and structure, and up to 30 for accuracy and sentence variety. Show both in each level." },
    { units: "Unit 1", marks: "20, 21", scheme: "levels", note: "Reward evidence, what the writer wants, and how the craft affects this reader. The top level weighs these up across the whole text. Makes you want to read on earns nothing by itself." },
    { units: "Unit 4", marks: "15", scheme: "levels", note: "Reward evidence, what the writer wants, and how the craft affects the reader. Naming techniques with no effect stays in the lower levels." },
    { units: "Unit 4", marks: "32", scheme: "levels", note: "Compare throughout. Print this limit in the guidance: an answer on one text only cannot reach the middle level. The top level links methods in both texts to their effects." },
    { units: "Unit 1", marks: "4", commands: "Explain, How, What, Give", note: "For a reason in own words, reward a clear, exact idea that covers the paragraph. Copying earns no more than 2. For a presentational feature, reward a developed effect on this audience." },
    { units: "Unit 1", marks: "1, 2", note: "Evidence must prove the reason given. A detail that is only an example does not. A presentational feature must be specific, so colour alone earns nothing." },
  ],
};

export const ENGLISH_LITERATURE: Technique = {
  marking: ["Quotation earns marks only when it is discussed. Biography that explains nothing in the text earns nothing."],
  tips: [
    { units: "AS 1", marks: "50", about: /^\w+ and \w+ /, scheme: "levels", note: "Print these limits in the guidance: no comparison, 30 at most; limited comparison, 40 at most; no relevant outside context about the poets, 40 at most; narration only, Band 2 at most. Equal weight for each poem." },
    { units: "AS 1", marks: "50", about: / by /, scheme: "levels", note: "Give a strong claim to argue with. Print these limits in the guidance: no comment on dramatic methods, 30 at most; limited comment, 40 at most; no context, 40 at most; narration only, Band 2 at most." },
    { units: "AS 2", marks: "50", scheme: "levels", note: "Give a strong claim to argue with. Print these limits in the guidance: no comment on narrative methods, 30 at most; limited comment, 40 at most; no context, 40 at most; narration only, Band 2 at most." },
    { units: "A2 1", marks: "50", scheme: "levels", note: "The extract and the rest of the play share the marks equally. Print these limits in the guidance: no methods or no outside context, 30 at most; limited treatment of either, 40 at most; narration only, Band 2 at most." },
    { units: "A2 2", marks: "50", about: /^Unseen/, note: "Context earns nothing here. Reward a reading of the whole poem, methods tied to feeling, where the poem turns, and more than one possible meaning." },
    { units: "A2 2", marks: "50", about: /^(?!Unseen)/, scheme: "levels", note: "Print these limits in the guidance: no poetic methods or no outside context, 30 at most; limited treatment of either, 40 at most; narration only, Band 2 at most." },
  ],
};

export const GCSE_ENGLISH_LITERATURE: Technique = {
  balance: { GCSE: "AO1 40%, AO2 45%, AO3 7%, AO4 8%" },
  marking: ["Retelling the story stays in the second band. Naming a technique with no effect earns little."],
  tips: [
    { units: "Unit 1", marks: "40", note: "Mark AO1 and AO2 only, so background history earns nothing. The answer must argue how far, using the whole novel. Close reference counts as well as quotation." },
    { units: "Unit 1", marks: "20", note: "Mark AO1 and AO2 only. Reward feelings, language, structure and form across the whole extract, including how it opens, turns and ends." },
    { units: "Unit 2", marks: "40", about: /^Poetry/, scheme: "levels", note: "All four objectives count. Reward comparison all through, methods with effects, and context that explains a detail. One poem after the other with a late link stays in the middle bands." },
    { units: "Unit 2", marks: "40", about: /^(?!Poetry)/, note: "Mark AO1 and AO2 only. If an extract is set, the extract and the rest of the play both count. Reward stagecraft and its effect on an audience." },
  ],
};
