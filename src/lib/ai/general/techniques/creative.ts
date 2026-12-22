import type { Technique } from "./types";

const NO_BIOGRAPHY = "Dates and life story earn nothing unless they explain the work.";

export const ART: Technique = {
  marking: [NO_BIOGRAPHY, "A sentence that could be about any artwork stays in the lowest level."],
  tips: [
    { marks: "15, 20", scheme: "levels", note: "The top level analyses form, material, scale and context in named works, weighs differing views, and links them to the pupil's own practice. Description stays in Level 2." },
    { about: /evaluat|outcome|reflect|refin/i, scheme: "levels", note: "Reward what was intended, what happened and why, and a specific change. Describing the steps taken stays in Level 1." },
    { about: /artist|context|analys|critical|investigat/i, note: "Reward what is seen, how it was made, why it was made, and what the pupil takes from it." },
  ],
};

export const GCSE_ART: Technique = {
  marking: [NO_BIOGRAPHY],
  tips: [
    { marks: "9, 12", scheme: "levels", note: "The top level explains how line, tone, colour, texture or form creates an effect and what the pupil would use from it. Naming features stays in Level 1." },
    { about: /annotat|record|refin|experiment|develop|media/i, note: "Reward what was tried, what worked or did not, and the next step with a reason." },
  ],
};

export const CRAFTS: Technique = {
  marking: [NO_BIOGRAPHY, "I like it earns nothing. Notes must be about materials, process or the brief."],
  tips: [
    { marks: "9, 12", scheme: "levels", note: "The top level judges how well the piece or plan meets each requirement of the brief, with reasons and changes. Describing what was made stays in Level 1." },
    { about: /plan|brief/i, note: "Credit materials and tools, processes, dates, costs and what could go wrong, tied to the brief." },
    { about: /material|technique|process|safe/i, note: "Reward why a material or process suits the job, not only its name." },
  ],
};

export const MOVING_IMAGE: Technique = {
  marking: ["Be exact about technique: shot size, angle, movement and position. Retelling the scene stays in the lower levels."],
  tips: [
    { units: "AS 2", marks: "30", scheme: "levels", note: "Name a mood and three areas of film language. The top level keeps them in balance and explains exactly how each creates the mood, with a personal response. Print this limit in the guidance: narration or description alone cannot pass Level 3." },
    { units: "AS 2", marks: "10", scheme: "levels", note: "Ask for three techniques or conventions. The top level explains all three with their purpose and a named film moment." },
    { units: "A2 2", marks: "30", scheme: "levels", note: "Ask for a comparison of two scenes. The top level balances both, covers at least three areas in each, and contrasts their styles. Print that one scene covered well and one thinly stops at Level 3." },
    { units: "A2 2", marks: "20", scheme: "levels", note: "Ask how the pupil would direct a scripted scene. Reward each element of film language with its exact moment, effect and reason. A technique with no reason stays in Level 1." },
    { units: "A2 2", marks: "15", scheme: "levels", note: "Reward realist or poetic techniques tied to the feeling named and a judgement on their effect. Description alone stays in Level 1." },
  ],
};

export const GCSE_MOVING_IMAGE: Technique = {
  marking: ["A technique with no effect on the audience earns the first mark only."],
  tips: [
    { marks: "10", scheme: "levels", note: "For analysis, name a feeling and two areas of film language. The top level covers both with evidence and effect. For a shot list, reward size, angle, movement and choices that suit the genre across the whole script." },
    { marks: "15", scheme: "levels", note: "Reward comparison throughout, using both scenes in each point. Two separate reviews stay in Level 1." },
  ],
};

export const MUSIC: Technique = {
  marking: ["Mood words earn nothing where a musical term is wanted. Life history earns nothing.", "If more answers are given than asked for, a wrong one cancels a right one."],
  tips: [
    { marks: "15", scheme: "levels", note: "Name the features or the section to be covered. Only points on them earn marks. The top level gives many exact facts tied to the words or theme, with a brief comment on each." },
    { marks: "20", scheme: "levels", note: "Name the features to be covered. The top level is detailed, accurate and well organised, with correct terms." },
    { about: /harmon|chord|tonal|cadence|key/i, scheme: "points", note: "A chord earns one mark for its name and one for its position. A key needs its letter and major or minor. A change of key needs where it goes." },
  ],
};

export const GCSE_MUSIC: Technique = {
  balance: { GCSE: "AO3 57%, AO4 43%" },
  marking: ["Give one mark for each correct musical point. Mood words earn nothing where a term is wanted. A point under the wrong element earns nothing."],
  tips: [
    { marks: "12", scheme: "levels", note: "Name a set work and three elements, and look for four points on each. The top level gives exact features and says where they happen. It changes key is weak, and naming the new key is strong." },
  ],
};

export const DRAMA: Technique = {
  marking: ["Precision and reasons lift an answer: an exact choice, then what it tells the audience."],
  tips: [
    { marks: "6", note: "Name two areas, such as context and form, with three points on each. Each point is a fact linked to the play." },
    { marks: "12", about: /costume|sketch|make-up/i, commands: "Draw, Complete, With, As, Using, Refer, Plan", note: "Mark the labels, not the drawing. Look for colour, shape, material and condition, hair and make-up, and accessories, each described exactly for the scene named." },
    { marks: "12", about: /costume|design|lighting|sound|multimedia|justif/i, scheme: "levels", note: "Reward each choice tied to the period, status, a quotation or a moment in the text. Repeating labels or describing another production stays in the lower levels." },
    { marks: "10", scheme: "points", note: "For a stage plan look for the type of stage, audience, every exit and entrance, set and furniture, every character on stage with the way they face, clear sightlines and a key." },
    { marks: "14", about: /direct|rehears/i, scheme: "levels", note: "Reward the mood and aims of the scene, one rehearsal method explained so it could be used, and how it changes the way lines are played. Naming a method and then giving general advice stays in the lower levels." },
    { marks: "14", about: /\bact(or|ing)\b|perform|voice|vocal|movement|facial/i, scheme: "levels", note: "Name one skill: voice, movement or facial expression. Only that skill earns marks. The top level takes several short moments in order and says what, how and why, with a change across the extract." },
  ],
};
