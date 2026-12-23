import type { DesignSample } from "../types";

export const copybookSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "English Language",
  request: { subject: "ccea-gcse-english-language", level: "GCSE", unit: "Unit 4", kind: "class-test" },
  content: {
    title: "Reading and writing about place",
    unitLabel: "Unit 4: Personal or Creative Writing and Reading Literary and Non-fiction Texts",
    minutes: 60,
    totalMarks: 45,
    instructions: ["Read the passage twice before you write.", "Use the line numbers to help you find evidence.", "Leave five minutes at the end to check your spelling and punctuation."],
    caseStudies: [
      {
        title: "The Last Ferry",
        body: [
          "The ferry was already pulling at its ropes when Cathal came down the slip, his bag knocking against his knee like a dog that wanted to be let go. Nobody waved him on. Nobody waved him back. The man at the ramp looked at the ticket, looked at the sky, and tore the ticket in half as if the two were connected.",
          "On deck the seats were wet, so he stood. The island did not shrink the way he had expected. It simply went quiet, one sound at a time: first the generator behind the shop, then Mrs Gillespie's terrier, then the bell on the harbour wall that had annoyed him every night of his life. He found himself leaning over the rail to hear it.",
          "\"First time off?\" said a woman beside him. She had a flask, and a coat that had given up on being waterproof.",
          "\"No,\" said Cathal, which was true. He had been off a hundred times. He had been off for teeth, and for shoes, and once for a football match that was cancelled. But he had always had the return half in his pocket, soft as cloth from being checked.",
          "The woman nodded as though he had said something longer. She poured tea into the lid of the flask and held it out, and because his hands were cold he took it. Behind them the island had become a shape, and then a colour. He tried to pick out his own house and chose, he thought afterwards, somebody else's.",
          "\"It'll be there,\" she said.",
          "The engine changed its note. Ahead, the mainland was switching on its lights, street after street, far more of them than anybody could need.",
        ],
      },
    ],
    questions: [
      {
        number: 1,
        topic: "Comparing literary texts",
        commandWord: "Explain",
        caseStudyIndex: 0,
        parts: [
          { label: "(a)", topic: "Comparing literary texts", commandWord: "Identify", marks: 2, answerLines: 3, text: "Identify two sounds that Cathal stops hearing as the ferry leaves the island." },
          { label: "(b)", topic: "Comparing literary texts", commandWord: "Explain", marks: 8, answerLines: 14, text: "Explain how the writer shows that this journey is different from the others Cathal has made. Refer to words and phrases in your answer." },
          { label: "(c)", topic: "Comparing literary texts", commandWord: "Analyse", marks: 10, answerLines: 18, text: "Analyse how the writer uses the ending, from \"The woman nodded\" to \"could need\", to show how Cathal feels." },
        ],
        markScheme: [
          { label: "(a)", marks: 2, guidance: ["Any two of: the generator behind the shop, Mrs Gillespie's terrier, the bell on the harbour wall [2]", "Do not credit the ferry engine, which he can still hear."] },
          {
            label: "(b)",
            marks: 8,
            guidance: ["The return ticket: he had always had the return half \"soft as cloth\", so the lack of one now matters.", "Listing: \"for teeth, and for shoes\" makes earlier trips sound ordinary and brief.", "The bell that \"annoyed him every night\" is now something he leans out to hear.", "Repetition: \"Nobody waved him on. Nobody waved him back.\" leaves the choice with him.", "Do not credit retelling of the journey without comment on how it is written."],
            levels: [
              { level: "Level 3", marks: "6–8", descriptor: "Explains clearly how this journey differs, with well-chosen evidence and comment on its effect." },
              { level: "Level 2", marks: "3–5", descriptor: "Explains some difference, with relevant evidence. Comment on language is general." },
              { level: "Level 1", marks: "1–2", descriptor: "Makes simple comments about leaving, with little evidence." },
            ],
          },
          {
            label: "(c)",
            marks: 10,
            guidance: ["\"a shape, and then a colour\": the island loses detail, as home does when you leave it.", "He chooses \"somebody else's\" house: he is already losing his hold on what he knows.", "\"It'll be there\": the short line offers comfort, but does not promise that he will return.", "Lights \"far more of them than anybody could need\": the mainland feels excessive and impersonal.", "Accept other valid readings that are supported from these lines.", "Do not credit evidence taken from outside the lines named in the question."],
            levels: [
              { level: "Level 4", marks: "9–10", descriptor: "Perceptive analysis of several details and their effects, linked to a clear reading of how Cathal feels." },
              { level: "Level 3", marks: "6–8", descriptor: "Clear analysis of language with apt evidence and a sound view of how Cathal feels." },
              { level: "Level 2", marks: "3–5", descriptor: "Some comment on language, though feelings may be stated and not explored." },
              { level: "Level 1", marks: "1–2", descriptor: "Simple statements about the ending." },
            ],
          },
        ],
        modelAnswer: "(a) The generator behind the shop and Mrs Gillespie's terrier.\n(b) The writer shows this journey is different through the ticket. Cathal has \"always had the return half in his pocket\", and it was \"soft as cloth from being checked\", which suggests he used to touch it for comfort. This time there is no return half, so he may not be coming back. His other trips are listed quickly, \"for teeth, and for shoes\", as if they were errands. The bell also shows the change: it \"had annoyed him every night of his life\", yet now he leans over the rail to hear it.",
      },
      {
        number: 2,
        topic: "Creative writing",
        commandWord: "Write",
        caseStudyIndex: -1,
        parts: [{ label: "(a)", topic: "Creative writing", commandWord: "Write", marks: 25, answerLines: 46, text: "Write about a time when somebody arrives in a place for the first time or leaves it for the last time. You may write from your own experience or from your imagination." }],
        markScheme: [
          {
            label: "(a)",
            marks: 25,
            guidance: ["Content may be real or imagined. Reward a clear sense of place and a moment of change.", "Look for a deliberate shape, such as a return to an opening image.", "Look for accurate spelling, and punctuation that controls pace.", "Do not credit length for its own sake. A short, controlled piece can reach Level 4."],
            levels: [
              { level: "Level 4", marks: "20–25", descriptor: "Assured and original. The structure is deliberate, vocabulary is precise and sentences are varied for effect. Spelling and punctuation are almost always accurate." },
              { level: "Level 3", marks: "13–19", descriptor: "Clear and engaging, with a planned structure and some well-chosen detail. Spelling and punctuation are mostly accurate." },
              { level: "Level 2", marks: "7–12", descriptor: "A straightforward account with some detail. Structure is simple and errors sometimes distract." },
              { level: "Level 1", marks: "1–6", descriptor: "Brief or loosely organised, with frequent errors that affect meaning." },
            ],
          },
        ],
      },
    ],
  },
};
