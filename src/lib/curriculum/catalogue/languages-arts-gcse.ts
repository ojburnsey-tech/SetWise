import { subject, unit, type Topics } from "../define";

const WRITING_BANDS = "5/10/15/20/25/30";
const CONTEXTS: Topics = {
  "Identity, lifestyle and culture": "Family, friends, home, social media, free time, daily routine, customs and celebrations.",
  "Local, national and global areas": "Home area, community work, environment, social issues, travel and tourism.",
  "School life, studies and work": "Subjects, rules, extra activities, part-time jobs, money and future plans.",
};

function language(slug: string, name: string, grammar: string, code: string) {
  const topics = { ...CONTEXTS, "Grammar and translation": grammar };
  const reading = { sources: [3, 6, `original ${name} texts of 40 to 160 words, such as messages, adverts, notices and short articles`] as [number, number, string], format: "Reading comprehension with a translation into English.", tasks: `Mix multiple choice, matching, gap-fill, short answers in English and short answers in ${name}. Include one set of sentences to translate into English.` };
  const writing = { format: "Short tasks, sentence translation and one longer piece.", tasks: `Pupils write in ${name}. Instructions and sentences to translate are in English. The [30] task has five bullets covering past, present and future, and is marked for content, range and accuracy.` };
  return subject({
    id: `ccea-gcse-${slug}`,
    name,
    qualification: `CCEA GCSE ${name}`,
    style: "language",
    objectives: ["AO1: understand and respond to spoken language", "AO2: communicate and interact in speech", "AO3: understand and respond to written language", "AO4: communicate in writing"],
    commands: "Read, Answer, Translate, Complete, Write, Give, Choose, Match, Tick, Fill, List, Describe, What, Who, When, Where, Why, How, Which",
    bands: WRITING_BANDS,
    rules: [`Use correct, natural ${name} with every accent. ${code}`, "Listening and speaking need audio or an examiner, so set reading, translation and writing only."],
    units: [
      unit("Unit 3 Foundation", "Reading, Foundation Tier", "GCSE", [50, 60], "1,1|1,1|1,1,1,1,1,1|3,1,1,1,1|1,1,1,1|1,1,1,1,1,1|2,2,2,2|3,1,1,1,1,1,1|1,1,1,1|1,1,1,1,1,1|1,1,1,1,1,1", topics, reading),
      unit("Unit 3 Higher", "Reading, Higher Tier", "GCSE", [60, 60], "1,1,1,1|1,1,1,1,1,1|1,1,1,1|1,1,1,1,1,1|2,2,2,2|1,1|1,1,1,1,1|4|1,1,1,1|1,1,1,1|1,1,1|1,1,1,1,1,1,1,1,2", topics, reading),
      unit("Unit 4 Foundation", "Writing, Foundation Tier", "GCSE", [60, 60], "1,1,1,1,2,2,2|2,2,2,2,2|2,2,2,2,2|30", topics, writing),
      unit("Unit 4 Higher", "Writing, Higher Tier", "GCSE", [75, 60], "2,2,2,2,2|2,2,2,2,2|2,2,2,2,2|30", topics, writing),
    ],
  });
}

export const GCSE_FRENCH = language("french", "French", "Present, perfect, imperfect, future and conditional; agreement; pronouns; negatives; comparison; prepositions.", "Use standard modern French.");
export const GCSE_GERMAN = language("german", "German", "Cases; word order; present, perfect, imperfect and future; modal and separable verbs; adjective endings; prepositions.", "Use standard modern spelling with ß and umlauts.");
export const GCSE_SPANISH = language("spanish", "Spanish", "Present, preterite, imperfect, future and conditional; ser and estar; agreement; pronouns; gustar; prepositions.", "Use standard Castilian Spanish.");
export const GCSE_IRISH = language("irish", "Irish", "Present, past, future and conditional, including irregular verbs; initial mutation; prepositional pronouns; genitive; comparison.", "Use the official standard, and accept Ulster forms.");

export const GCSE_GAEILGE = subject({
  id: "ccea-gcse-gaeilge",
  name: "Gaeilge",
  qualification: "CCEA GCSE Gaeilge",
  style: "language",
  objectives: ["AO1: listen, understand and respond", "AO2: speak and interact", "AO3: read, understand and respond", "AO4: write accurately and effectively"],
  commands: "Léigh, Freagair, Scríobh, Aistrigh, Cuir, Déan, Mínigh, Luaigh, Tabhair, Cad, Cén, Cé, Conas, Cad chuige, Roghnaigh, Líon, Pléigh, Ainmnigh, Déan cur síos",
  bands: "2/4/7/10 5/10/15 5/10/15/20 7/14/21/28/35",
  rules: ["This is for Irish-medium pupils. Write the whole paper, instructions and questions included, in Irish. Use the official standard with Ulster forms accepted."],
  units: [
    unit("Paper 1", "Léitheoireacht", "GCSE", [60, 50], "1,1,1,1,1,4,4|2,2,2,2,2,2,2|4,4,15", { "Mé féin": "School, Irish-medium education, family, social life and pastimes.", "Mé féin agus an saol mór": "Teenage issues, health, social media, technology and environment.", "Saol na hoibre": "Work, money, enterprise and education pathways.", "Pobal na Gaeilge": "Gaeltacht, language communities, culture and place names.", "Gramadach agus aistriúchán": "Grammar, vocabulary and translation in context." }, { sources: [2, 3, "original Irish texts of 200 to 400 words"], format: "Comprehension, language work and translation." }),
    unit("Paper 2", "Scríbhneoireacht", "GCSE", [90, 60], "35|2,2,2,2,2|15", { "Aiste nó litir": "Speech, letter, article or discussion of 300 to 500 words on a contextual theme.", "Abairtí le haistriú": "Sentences to put into Irish that test idiom and structure.", "Sliocht le haistriú": "A passage of about 150 words to translate into Irish.", "Téamaí comhaimseartha": "Travel, youth, technology, health, work and community." }, { format: "One composition, five sentences and one passage to translate into Irish." }),
  ],
});

const ORIGINAL = "Write every passage yourself and label it as written for this paper. Never reproduce or imitate a published text closely.";

export const GCSE_ENGLISH_LANGUAGE = subject({
  id: "ccea-gcse-english-language",
  name: "English Language",
  qualification: "CCEA GCSE English Language",
  style: "literature",
  objectives: ["AO1: communicate and interact in speech", "AO2: read and understand texts, select material, and explain how writers use language, grammar and structure", "AO3: write clearly, effectively and imaginatively, matching form to purpose and audience, with accurate sentences, spelling and punctuation"],
  commands: "Write, Read, Explain, Present, Compare, Analyse, Evaluate, Identify, In, How, What, Give",
  bands: "3/6/9/12/15 4/8/12/16/20 5/9/13/17/21 6/12/19/26/32 17/34/51/69/87 18/35/53/70/88",
  rules: [ORIGINAL, "Give the suggested time for each task. In guidance for the writing task, split the marks between content and form, and accuracy."],
  units: [
    unit("Unit 1", "Writing for Purpose and Audience and Reading Non-fiction and Media Texts", "GCSE", [105, 150], "87|21|4,2,4,2|20|1,4,1,4", {
      "Writing for purpose and audience": "Speech, article, letter or blog that persuades or informs; planning, tone and accuracy.",
      "Reading non-fiction": "How a writer engages the reader; finding reasons and evidence.",
      "Language in media texts": "How words create effects in adverts, covers and leaflets.",
      "Presentation in media texts": "How layout, colour and images work, from a written description.",
    }, { sources: [3, 3, "one original light article of 180 to 260 words, its continuation of 140 to 200 words, and one original promotional text of 100 to 160 words with its layout described"], format: "Section A is one writing task. Section B has four reading tasks." }),
    unit("Unit 4", "Personal or Creative Writing and Reading Literary and Non-fiction Texts", "GCSE", [105, 150], "88|32|15|15", {
      "Personal writing": "A personal essay on an experience, with reflection and detail.",
      "Creative writing": "A story for a young adult audience from a short written stimulus.",
      "Comparing literary texts": "How two writers create mood, place, character or tension.",
      "Analysing non-fiction": "How a writer gains and holds interest.",
    }, { sources: [4, 4, "two original literary extracts of 220 to 320 words on a linked idea, then two original article extracts of 150 to 220 words"], format: "Section A gives a choice of personal or creative writing. Section B has three reading tasks." }),
  ],
});

const NOVELS: [string, string][] = [["Lord of the Flies", "Golding: power, fear, civilisation and symbols"], ["About a Boy", "Hornby: identity, family, growing up and humour"], ["How Many Miles to Babylon?", "Johnston: class, friendship, war and loyalty"], ["To Kill a Mockingbird", "Lee: prejudice, justice, childhood and courage"], ["Of Mice and Men", "Steinbeck: dreams, loneliness, power and setting"], ["Paddy Clarke Ha Ha Ha", "Doyle: childhood, family breakdown and voice"], ["Animal Farm", "Orwell: power, propaganda, equality and allegory"]];
const PLAYS: [string, string][] = [["Juno and the Paycock", "O'Casey: poverty, family, illusion and conflict"], ["An Inspector Calls", "Priestley: responsibility, class, age and tension"], ["Philadelphia, Here I Come!", "Friel: emigration, communication and memory"], ["Blood Brothers", "Russell: class, fate and friendship"], ["Journey's End", "Sherriff: war, leadership and fear"], ["The Curious Incident of the Dog in the Night-Time", "Stephens: truth, difference and staging"], ["Our Town", "Wilder: community, time and staging"]];
const topicsOf = (texts: [string, string][], kind: string) => Object.fromEntries(texts.map(([title, focus]) => [title, `${focus}. Characters, themes, ${kind} and context.`]));

export const GCSE_ENGLISH_LITERATURE = subject({
  id: "ccea-gcse-english-literature",
  name: "English Literature",
  qualification: "CCEA GCSE English Literature",
  style: "literature",
  objectives: ["AO1: respond to texts critically and imaginatively, using evidence", "AO2: explain how language, structure and form present ideas, themes and settings", "AO3: make comparisons and explain links between texts", "AO4: relate texts to their social, cultural and historical contexts"],
  commands: "With, Look, Read, Show, Compare, Explain, Explore, How, Analyse, By, Discuss",
  bands: "5/9/13/17/20 10/18/26/34/40",
  rules: ["Name set texts only by title and author. Never print lines from a set text or poem still in copyright. Direct pupils to their own copy.", ORIGINAL],
  units: [
    unit("Unit 1", "The Study of Prose", "GCSE", [105, 60], "40|20", { ...topicsOf(NOVELS, "language, structure"), "Unseen prose": "How a writer presents a character, place or mood in an unfamiliar extract." }, { sources: [0, 1, "one original prose extract of 350 to 500 words"], format: "One essay on a novel and one response to unseen prose.", tasks: "The [40] essay names a character or theme, gives an opinion and asks how far pupils agree, with reference to the ways the writer presents it." }),
    unit("Unit 2", "The Study of Drama and Poetry", "GCSE", [120, 80], "40|40", { ...topicsOf(PLAYS, "dramatic techniques"), "Poetry anthology: Identity": "Comparing two studied poems on identity: ideas, language, form and context.", "Poetry anthology: Relationships": "Comparing two studied poems on relationships: ideas, language, form and context.", "Poetry anthology: Conflict": "Comparing two studied poems on conflict: ideas, language, form and context." }, { format: "One essay on a play and one comparing two poems from the anthology.", tasks: "The poetry task lets pupils choose a second poem from their anthology." }),
  ],
});
