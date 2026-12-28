import { subject, unit } from "../define";

const LANGUAGE_TASKS = "Comprehension passages, target-language questions and writing tasks are in the target language. Translation gives an English or target-language passage of the stated length. Grammar tasks give a clear prompt in brackets and one correct form, with alternatives. State the language of the answer. Use standard spelling, all accents and natural idiom. Mark schemes give model answers with English meaning.";

function language(id: string, name: string, texts: string, grammar: string) {
  return subject({
    id,
    name,
    qualification: `CCEA GCE ${name}`,
    style: "language",
    objectives: [
      "AO1: understand and respond to spoken language",
      "AO2: understand and respond to written language from a variety of sources",
      "AO3: manipulate the language accurately and appropriately, using a range of lexis and structure",
      "AO4: show knowledge and understanding of the culture and society of countries where it is spoken",
    ],
    commands: "Read, Answer, Translate, Summarise, Complete, Write, Explain, Discuss, Analyse, Give, Describe, Examine, Evaluate, Choose, How, What, Why, Who, When, Where, According",
    bands: "2/4/6/8/10 3/6/9/12/15 4/8/12/16/20 5/10/15/20/25 6/12/18/24/30 7/14/21/28/35 15/30/45/60/75",
    rules: ["Write original passages. Do not present invented figures or quotations about real countries or people as fact.", "Do not quote set works at length. Listening and speaking need audio or an examiner, so set reading, translation, grammar and writing only."],
    units: [
      unit("AS 2 Reading and Use of Language", "Reading and Use of Language", "AS", [80, 75], "2,2,2,2,2,2,2,2,2,2|20|1,1,1,1,1|1,1,1,1,1|1,1,1,1,1|1,1,1,1,1|3,3,3,3,3", {
        "Family relationships": "Family structures; roles; challenges; generations; influences on young people.",
        "Health and well-being": "Diet, exercise, risk-taking and dealing with stress.",
        "Culture and leisure": "Hobbies, arts, film, fashion, holidays and festivals.",
        "Social media and technology": "Benefits, risks and effects on relationships.",
        "Grammar and use of language": grammar,
      }, { sources: [1, 2, `passages of 200 to 300 words in ${name}`], format: "One reading comprehension answered in the target language, one translation into English, four short grammar exercises and five sentences to translate into the target language.", tasks: LANGUAGE_TASKS }),
      unit("AS 3", "Extended Writing", "AS", [60, 75], "75", { "Set film": "Themes, characters, setting, techniques and the director's message in the class's chosen film.", "Set literary text": `Themes, characters, style and context in the class's chosen text. ${texts}`, "Essay planning and language": "Planning, linking, justifying views and accurate, varied language." }, { format: "One essay in the target language on a film or literary text.", tasks: "Print the essay title in the target language, naming no work so it suits the class's chosen film or text. Mark out of 75 across the answer, knowledge and language." }),
      unit("A2 2 Reading", "Reading", "A2", [120, 75], "1,1,1,1,1,1,1,1,1,1|3,3,3,3,3|15|35", {
        "Young people, work and democracy": "Part-time jobs, education, careers, citizenship and attitudes.",
        "Equality and poverty": "Discrimination, inequality, causes and responses.",
        "Migration and cultural identity": "Causes, benefits, challenges and multicultural society.",
        "Conflict and its resolution": "Causes, effects and ways to resolve it.",
        "Sustainable living and environment": "Environmental issues and action.",
        "Grammar and translation": grammar,
      }, { sources: [2, 3, `passages in ${name} of 180 to 350 words, with one English passage of about 130 words for translation`], format: "A gap-fill, target-language comprehension, a summary in English and a translation into the target language.", tasks: LANGUAGE_TASKS }),
      unit("A2 3", "Extended Writing", "A2", [60, 75], "75", { "Set literary text": "Theme, character, technique and context in the class's chosen work.", "Critical argument": "Analysing, comparing, evaluating and justifying a view.", "Essay language": "Critical vocabulary, complex structures and accuracy." }, { format: "One essay in the target language on a literary text.", tasks: "Print the title in the target language, naming no work so it suits the class's chosen text." }),
    ],
  });
}

export const FRENCH = language("ccea-french", "French", "Schools choose from the specification's list.", "Tenses including imperfect, conditional, pluperfect and subjunctive; agreement; pronouns; relative clauses; negatives; prepositions.");
export const GERMAN = language("ccea-german", "German", "Schools choose from the specification's list.", "Cases; adjective endings; word order; tenses, passive and subjunctive; modal and separable verbs; relative pronouns; prepositions.");
export const SPANISH = language("ccea-spanish", "Spanish", "Schools choose from the specification's list.", "Preterite and imperfect; perfect, future and conditional; subjunctive; ser and estar; pronouns; por and para; agreement.");
export const IRISH = language("ccea-irish", "Irish", "Schools choose from the specification's list.", "Aimsirí na mbriathra, including irregular verbs, conditional and autonomous forms; genitive case; initial mutation; prepositional pronouns; indirect speech; copula and substantive verb.");

const LIT = { tasks: "Name set texts only by title and author. Never print a poem or extract still in copyright, and never invent lines. For a set poem or play, direct pupils to their own copy. For unseen poetry write a complete original poem of 14 to 28 lines, labelled as written for this paper. Put each stanza in its own body entry, with a line break after every line." };

export const ENGLISH_LITERATURE = subject({
  id: "ccea-english-literature",
  name: "English Literature",
  qualification: "CCEA GCE English Literature",
  style: "literature",
  objectives: ["AO1: articulate informed, relevant and well-structured responses using suitable terminology", "AO2: analyse how meanings are shaped in literary texts", "AO3: show the significance of contexts of writing and reception", "AO4: explore connections across texts", "AO5: explore texts informed by different interpretations"],
  commands: "Compare, Examine, Explore, Discuss, Analyse, With, By, Consider, How, To, Evaluate, Read",
  bands: "10/20/25/30/40/50",
  units: [
    unit("AS 1", "The Study of Poetry and Drama 1900–Present", "AS", [120, 100], "50|50", {
      "Frost and Heaney": "Comparison of themes, voice, form, imagery and context.", "Hughes and Plath": "Comparison of themes, voice, form, imagery and context.", "Jennings and Larkin": "Comparison of themes, voice, form, imagery and context.", "Boland and Bleakney": "Comparison of themes, voice, form, imagery and context.",
      "Translations by Brian Friel": "Language, identity, power, staging, context and interpretations.", "Waiting for Godot by Samuel Beckett": "Absurdity, time, structure, staging and interpretations.", "A Streetcar Named Desire by Tennessee Williams": "Desire, illusion, class, staging and context.", "The Crucible by Arthur Miller": "Authority, conscience, hysteria, staging and context.", "Men Should Weep by Ena Lamont Stewart": "Poverty, gender, family, staging and context.", "A Man for All Seasons by Robert Bolt": "Conscience, power, narrator, staging and context.",
    }, { ...LIT, format: "Section A compares two poets. Section B responds to a view of a play." }),
    unit("AS 2", "The Study of Prose Pre 1900", "AS", [60, 50], "50", { "The Scarlet Letter": "Sin, judgement, symbolism, narration and context.", Frankenstein: "Creation, responsibility, structure, Gothic and context.", "Silas Marner": "Community, redemption, narration and context.", "Wuthering Heights": "Passion, class, narrative frames and setting.", Emma: "Self-knowledge, marriage, irony and society.", Dracula: "Fear, modernity, gender, documents and Gothic." }, { ...LIT, format: "One essay on a novel in response to a view." }),
    unit("A2 1", "Shakespearean Genres", "A2", [90, 50], "50", { Othello: "Tragedy, jealousy, race and dramatic method.", "King Lear": "Tragedy, power, family and justice.", "The Taming of the Shrew": "Comedy, gender, disguise and performance.", "As You Like It": "Comedy, pastoral, love and disguise.", "Measure for Measure": "Problem play, justice, power and morality.", "The Winter's Tale": "Late play, jealousy, time and reconciliation." }, { ...LIT, format: "One essay on a play and its genre in response to a view." }),
    unit("A2 2", "The Study of Poetry Pre 1900 and Unseen Poetry", "A2", [120, 100], "50|50", { "Chaucer": "The Wife of Bath's Prologue and Tale: voice, marriage, authority and context.", "John Donne": "Argument, conceit, love, faith and context.", "William Blake": "Innocence, experience, protest and symbolism.", "John Keats": "Beauty, mortality, senses and form.", "Emily Dickinson": "Death, faith, nature, compression and form.", "Elizabeth Barrett Browning": "Love, society, voice and form.", "Unseen poetry": "Close reading of theme, voice, form, structure, language and tone." }, { ...LIT, sources: [0, 1, "an original poem written for this paper when unseen poetry is chosen"], format: "Section A is on a set poet. Section B analyses an unseen poem." }),
  ],
});

const MUSIC_TASKS = { format: "This is written practice. The live paper relies on recordings and printed scores, which SetWise does not supply.", tasks: "Ask about set works by bar-independent features, context, forces, structure and style. Do not refer to an extract, score or recording as if supplied. Include longer written answers on an area of study." };

export const MUSIC = subject({
  id: "ccea-music",
  name: "Music",
  qualification: "CCEA GCE Music",
  style: "creative",
  objectives: ["AO3: analyse, evaluate and reflect to reach critical judgements about music", "AO4: know and understand musical elements, contexts and language"],
  commands: "Identify, Name, Describe, Comment, Explain, Discuss, Compare, Outline, Define, State, Evaluate, Analyse, How, What, Which, Why",
  bands: "3/7/11/15 5/10/15/20",
  units: [
    unit("AS 3", "Responding to Music", "AS", [0, 0], "", { "Music for orchestra 1700–1900": "Concerto and symphony from Vivaldi to Brahms; sonata, ritornello and variation form; growth of the orchestra.", "Sacred vocal music: anthems": "Verse anthem and anthem from Gibbons to Rutter; word setting, voices and accompaniment.", "Secular vocal music: musicals": "Development from 1900; solo and ensemble numbers, characterisation and style.", "Musical elements and vocabulary": "Melody, harmony, rhythm, timbre, texture and form terms." }, MUSIC_TASKS),
    unit("A2 3", "Responding to Music", "A2", [0, 0], "", { "Music for orchestra in the twentieth century": "Impressionism, neoclassicism, nationalism and jazz influence; orchestration and rhythm.", "Sacred vocal music: Mass and Requiem": "Settings from Byrd to Chilcott; texture, word setting and forces.", "Secular vocal music: 1600 to the present": "Madrigal, recitative and aria, Lied and song; word painting and accompaniment.", "Musical elements and vocabulary": "Melody, harmony, rhythm, timbre, texture and form terms at A2." }, MUSIC_TASKS),
  ],
});

export const MOVING_IMAGE_ARTS = subject({
  id: "ccea-moving-image-arts",
  name: "Moving Image Arts",
  qualification: "CCEA GCE Moving Image Arts",
  style: "creative",
  objectives: ["AO1: demonstrate knowledge of film language, practices, techniques and contexts", "AO2: apply creative and technical knowledge to moving image production and planning", "AO3: analyse and evaluate moving image products"],
  commands: "Explain, Analyse, Describe, Discuss, Identify, Compare, Evaluate, Outline, Comment, How, What, Why",
  bands: "3/6/10 3/6/9/12/15 5/10/15/20 6/12/18/24/30",
  units: [
    unit("AS 2", "Critical Response", "AS", [0, 0], "", { "Classical Hollywood Style": "Continuity editing, narrative, framing and sound.", "Realism and formalism": "Contrasting aims, techniques and examples.", "Camera and editing": "Shot types, angle, movement, pace, montage and continuity.", "Sound, lighting and mise-en-scène": "Diegetic and non-diegetic sound; high and low key; setting, costume and performance.", "Narrative and genre": "Structure, enigma, convention and audience.", "Creative planning": "Turning a short scenario into shots, sound and editing choices." }, { format: "This is written practice. The live online exam uses film clips, which SetWise does not supply.", sources: [0, 1, "an original film scene described in 150 to 250 words"], tasks: "Use an original scene written in words for analysis. Never refer to a clip or still." }),
    unit("A2 2", "Advanced Critical Response", "A2", [0, 0], "", { "Realism in depth": "Narrative, documentary influence, location, performance and long take.", "Formalism in depth": "Expressionism, montage, stylisation and subjective devices.", "Early techniques of cinema": "Editing, movement and visual storytelling.", "Comparing directors' styles": "How style shapes meaning and response.", "Scenario planning": "Creative treatment, shot list and justification." }, { format: "This is written practice. The live online exam uses film clips, which SetWise does not supply.", sources: [0, 1, "an original film scene described in 200 to 300 words"], tasks: "Use an original scene written in words for analysis. Never refer to a clip or still." }),
  ],
});

export const ART_DESIGN = subject({
  id: "ccea-art-and-design",
  name: "Art and Design",
  qualification: "CCEA GCE Art and Design",
  style: "creative",
  objectives: ["AO1: develop ideas through sustained investigation informed by contextual sources", "AO2: explore and select resources, media, techniques and processes", "AO3: record ideas, observations and insights", "AO4: present a personal, meaningful response"],
  commands: "Explain, Describe, Analyse, Discuss, Compare, Evaluate, Identify, Outline, Justify, Plan, How, What, Why",
  bands: "5/10/15 5/10/15/20",
  units: [
    unit("AS", "Critical and Contextual Studies", "AS", [0, 0], "", { "Formal elements": "Line, tone, colour, form, texture, pattern, composition and scale.", "Fine art": "Drawing, painting, printmaking and sculpture processes and contexts.", "Photography and lens-based media": "Composition, light, viewpoint, editing and context.", "Textiles and three-dimensional design": "Materials, processes, function and design influences.", "Analysing artists and designers": "Purpose, content, technique, context and personal response.", "Developing and recording ideas": "Sources, experiments, annotation and refinement." }, { format: "Written practice only. Art and Design is assessed through practical portfolios and an externally set theme.", tasks: "Set written tasks on visual analysis, planning and reflection. Ask pupils to use works they have studied, since no image is supplied." }),
    unit("A2", "Personal Investigation and Thematic Outcome", "A2", [0, 0], "", { "Written investigation": "Focused question, research, argument, referencing and links to own practice.", "Critical analysis": "Comparing works, contexts and interpretations.", "Responding to a theme": "Interpreting a starting point, planning and justifying a route.", "Refining and evaluating outcomes": "Media choices, presentation, strengths and changes." }, { format: "Written practice only. Art and Design is assessed through practical portfolios and an externally set theme.", tasks: "Set written tasks on visual analysis, planning and reflection. Ask pupils to use works they have studied, since no image is supplied." }),
  ],
});
