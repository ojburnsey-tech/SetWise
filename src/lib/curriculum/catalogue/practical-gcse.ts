import { subject, unit } from "../define";

const OBJECTIVES = [
  "AO1: recall, select and communicate knowledge and understanding",
  "AO2: apply knowledge, understanding and skills in a range of contexts",
  "AO3: analyse and evaluate information and evidence, making reasoned judgements",
];
const COMMANDS = "Name, State, Give, Identify, Complete, Define, Describe, Explain, Suggest, Compare, Analyse, Evaluate, Discuss, Assess, Outline, Calculate, Write, List, Match, Draw, Justify, Recommend, Plan, Which, What, Why, How, Using, Is, Tick";
const CARE = "Use invented people and services. Treat illness, abuse and loss with care, and point to support where it matters.";

export const GCSE_HEALTH_SOCIAL_CARE = subject({
  id: "ccea-gcse-health-and-social-care",
  name: "Health and Social Care",
  qualification: "CCEA GCSE Health and Social Care",
  style: "applied",
  objectives: OBJECTIVES,
  commands: COMMANDS,
  bands: "3/6/9 4/8/12",
  rules: [CARE],
  units: [
    unit("Unit 1", "Personal Development, Health and Well-Being", "GCSE", [90, 100], "1,2,1,1,1,3,3,3,3,3,2,2|3,2,3,3,3,3,12|2,2,9,3,3,2,2,2,12,4,5", {
      "Human development": "Six life stages; expected physical, intellectual, emotional and social development.",
      "Factors affecting health": "Definition of health; lifestyle, environment, illness, inherited conditions, income, work and housing.",
      Relationships: "Family, friendships, intimate and working; positive and negative effects, including abuse and bullying.",
      "Self-concept": "Self-image and self-esteem; influences and effects.",
      "Major life changes": "Expected and unexpected changes; positive and negative effects.",
      "Sources of support": "Statutory, private, voluntary, informal and self-help; types of support.",
    }, { sources: [1, 3, "short original case profiles of 40 to 90 words"], format: "Three compulsory structured questions." }),
  ],
});

export const GCSE_CHILD_DEVELOPMENT = subject({
  id: "ccea-gcse-child-development",
  name: "Home Economics: Child Development",
  qualification: "CCEA GCSE Home Economics: Child Development",
  style: "applied",
  objectives: OBJECTIVES,
  commands: COMMANDS,
  bands: "2/4 2/4/6 3/6/9",
  rules: [CARE, "Health facts must match general NHS guidance. Avoid exact doses."],
  units: [
    unit("Unit 1", "Parenthood, Pregnancy and the Newborn Baby", "GCSE", [75, 75], "3,1,1,1,1|2,3,2,2,4|2,2,2,2,4|2,2,2,2|3,2,2,2,2|6|9|9", {
      "The family and parental responsibilities": "Roles, deciding to have a child, effects on the family and children's rights.",
      Reproduction: "Reproductive systems, menstrual cycle, conception, hormones, family planning and infertility.",
      Pregnancy: "Signs, minor problems, embryo and fetus, placenta, antenatal tests, professionals and partner.",
      "Diet and lifestyle in pregnancy": "Foods to choose and avoid; alcohol, drugs, smoking and infections.",
      Birth: "Stages, options, pain relief, delivery types and birthing partner.",
      "The newborn baby": "Appearance, reflexes, needs, postnatal checks, safe sleep and choosing equipment and clothes.",
      "Feeding the newborn": "Breast and formula feeding, sterilising and evaluation.",
    }, { sources: [0, 1, "a short original family profile"] }),
    unit("Unit 2", "The Development of the Child (0 to 5 years)", "GCSE", [75, 75], "2,2,2,2,3|1,1,1,1,1,1,3|2,2,4,4|3,2,2|5,2|6|9|14", {
      "Dietary needs": "Nutrients, guidelines, weaning, problems, meal planning and labels.",
      "Child health and safety": "Preventing accidents, infections, immunisation and caring for a sick child.",
      "Childcare and support": "Childcare options, pre-school groups, agencies and professionals.",
      "Influences on development": "Environment, role models, areas of development and additional needs.",
      "Social development": "Skills, stages of play and managing behaviour.",
      "Physical development": "Motor skills, teeth, toilet training and footwear.",
      "Intellectual development": "Types of play, toys, books, technology and number.",
      "Communication and emotional development": "Stages of speech, barriers, bonding and life events.",
    }, { sources: [0, 1, "a short original family profile"] }),
  ],
});

export const GCSE_FOOD_NUTRITION = subject({
  id: "ccea-gcse-food-and-nutrition",
  name: "Home Economics: Food and Nutrition",
  qualification: "CCEA GCSE Home Economics: Food and Nutrition",
  style: "applied",
  objectives: OBJECTIVES,
  commands: COMMANDS,
  bands: "2/4/6 3/6/9 4/8/12",
  rules: ["Health facts must match general NHS guidance. Label invented nutrition data as illustrative."],
  units: [
    unit("Component 1", "Food and Nutrition", "GCSE", [120, 120], "3|1,1,1,1,1,1|6,2,2,1,1|1,2,2,2,2|3,6|4,6|3,4,3|1,1,1,2,2|3,3,3|6,1,3|3,2|9|9|12", {
      "Food provenance and processing": "Grown, reared and caught; wheat and milk processing; fortification, additives and supply chain.",
      "Energy and macronutrients": "Energy balance; protein, fat and carbohydrate.",
      "Micronutrients, fibre and water": "Functions, sources, deficiency and interactions.",
      "Nutritional and dietary needs": "Life stages, vegetarians, active and sedentary people, allergy and intolerance.",
      "Priority health issues": "Obesity, heart disease, type 2 diabetes, osteoporosis, dental caries and anaemia.",
      "Being an effective consumer": "Shopping options, barriers, consumer law and help.",
      "Factors affecting food choice": "Personal, cultural, ethical, marketing and labels.",
      "Food safety": "Bacterial growth, food poisoning, hygiene and law.",
      "Resource management": "Budgeting, waste and payment methods.",
      "Meal planning and cooking": "Adapting recipes, skills and presentation.",
    }, { sources: [0, 2, "short original profiles, labels or menus as text or tables"] }),
  ],
});

export const GCSE_HOSPITALITY = subject({
  id: "ccea-gcse-hospitality",
  name: "Hospitality",
  qualification: "CCEA GCSE Hospitality",
  style: "applied",
  objectives: OBJECTIVES,
  commands: COMMANDS,
  bands: "3/6/9",
  contexts: "hotel, café, school canteen, guest house, hospital kitchen, wedding venue",
  units: [
    unit("Unit 1", "The Hospitality Industry", "GCSE", [60, 65], "1,1,1,1,1,1|1,1,1,1,1,1|1,1,1,1,1,1|1,1,1,1,2,2|2,2,1,1,1,1,1,2,2|1,1,1,1,1,1,3|2,3,3|9", {
      "Exploring hospitality": "Commercial and catering services, outlets, role in other sectors and star ratings.",
      "Career opportunities": "Departments, roles, training and interpersonal skills.",
      "Diet and health": "Nutrients, healthy diets, special diets and allergies.",
      "Health and safety": "Duties, main laws, hazards and food hygiene ratings.",
      "First aid": "Requirements, box contents and basic treatment.",
    }),
    unit("Unit 2", "Hospitality and the Customer", "GCSE", [60, 65], "1,1,1,1,1|1,1,1,1,1,1,2,2,2|1,1,1,2,2,2,2|3,3,2|3,3,2|2,2,2,3,3|9", {
      Customers: "Types and needs, including age, culture, disability and business.",
      "Products and services": "Differences and examples across outlets.",
      "Customer care": "Expectations, positive image, complaints and monitoring standards.",
      Communication: "Methods and impact of good and poor communication.",
      "Marketing and promotions": "Role, media, promotional offers and selling opportunities.",
    }),
  ],
});

export const GCSE_LEISURE_TOURISM = subject({
  id: "ccea-gcse-leisure-travel-and-tourism",
  name: "Leisure, Travel and Tourism",
  qualification: "CCEA GCSE Leisure, Travel and Tourism",
  style: "applied",
  objectives: OBJECTIVES,
  commands: COMMANDS,
  bands: "2/4 2/4/6 3/6/8 3/6/9",
  units: [
    unit("Unit 1", "Understanding the Leisure, Travel and Tourism Industry", "GCSE", [90, 100], "2,8,4,3,6|3,6,3,3|1,2,1,6,3,3,6|4,6,6,9|9,6", {
      "Leisure, travel and tourism concepts": "Definitions, visitor and tourist, inbound, outbound and domestic.",
      "Reasons and choices": "Why people use facilities; influences and visit reasons.",
      "Components of leisure": "Sport, arts, countryside, home-based, play and catering.",
      "Components of travel and tourism": "Operators, agents, transport, accommodation, attractions and information.",
      "Organisations and change": "Public, private and voluntary; factors driving change.",
      "Types of holiday and customer": "Holiday types and customer expectations.",
      Destinations: "Types, appeal, access and suitability.",
      "Technology in the industry": "Online booking, digital tickets and effects.",
    }, { sources: [0, 3, "short original visitor or business profiles, or data tables"] }),
    unit("Unit 2", "Promoting and Sustaining the Leisure, Travel and Tourism Industry", "GCSE", [90, 100], "2,8,4,3,3,6|5,8,6,6|4,6,3,3,9|3,6,9,6", {
      "Marketing mix": "Product, price, place and promotion in the industry.",
      "Target marketing and segments": "Age, lifestyle and other groups.",
      "Internet, objectives and promotion": "E-marketing, SWOT and planning activity.",
      "Market research": "Methods, benefits and drawbacks.",
      "Effects of tourism development": "Social, economic and environmental; positive and negative.",
      "Sustainable tourism": "Principles, reducing harm and the responsible traveller.",
      "Safety and security": "Procedures, entry rules, health risks and emergencies.",
    }, { sources: [0, 3, "short original visitor or business profiles, or data tables"] }),
  ],
});

export const GCSE_PHYSICAL_EDUCATION = subject({
  id: "ccea-gcse-physical-education",
  name: "Physical Education",
  qualification: "CCEA GCSE Physical Education",
  style: "applied",
  objectives: OBJECTIVES,
  commands: COMMANDS,
  bands: "2/4/6 3/6/9 4/8/12",
  rules: ["Handle weight, body image and mental health with care."],
  units: [
    unit("Component 1", "Factors Underpinning Health and Performance", "GCSE", [75, 100], "1,1|1,1,1,2|4|4,2|1,2,1,2|2,2,2|6|2,2|1,1,1,1,1,1,1,1,2,2|9|1,1,1,1,1,1|9|1,1,6|1,1,1,1,1|12", {
      "Skeletal and muscular systems": "Functions, joints, movements, muscle action, fibres and training effects.",
      "Cardiovascular system": "Parts, vessels, cardiac output and training effects.",
      "Respiratory, digestive and nervous systems": "Functions, parts, volumes and effects of exercise.",
      "Mental and social health": "Benefits, neglect and coping.",
      "Exercise and fitness for health": "Components, principles, testing and risk.",
      "Nutrition and sleep": "Balanced diet, energy needs, labels and sleep.",
      "Tobacco, alcohol and drugs": "Effects on health and performance.",
      "Planning for health": "SMART targets, plans and influences on participation.",
      "Active leisure industry": "Sectors, factors, careers and organisations.",
      "Event management": "Planning, competition types and evaluation.",
    }),
    unit("Component 2", "Developing Performance", "GCSE", [75, 100], "1|1,1|2|1,1,1,1|2|1,1|4|1|6|2,4,6|1,4,1,4,1,4|9|4,4,4,2|1,1,1,2,1,3,1,3,1,3|1,6,1,1", {
      "Components of physical fitness": "Definitions and needs of different sports.",
      "Principles of training": "FITT, specificity, progression, overload, recovery, peaking and periodisation.",
      "Methods of training": "Continuous, fartlek, interval, circuit, weight and flexibility.",
      "Assessing fitness": "Reasons, validity, reliability and using results.",
      "Planning training": "Programmes, sessions, safety and review.",
      "Skilled performance": "Features, classification, types and factors.",
      "Learning skills": "Stages, guidance, practice, feedback and arousal.",
    }),
  ],
});

export const GCSE_DRAMA = subject({
  id: "ccea-gcse-drama",
  name: "Drama",
  qualification: "CCEA GCSE Drama",
  style: "creative",
  objectives: ["AO3: demonstrate knowledge and understanding of how drama is developed and performed", "AO4: analyse and evaluate own work and that of others"],
  commands: `${COMMANDS}, As, With, Briefly, Look, Refer`,
  bands: "2/4/6 3/6/9/12 3/5/7/10 3/7/11/14",
  rules: ["Name set plays only by title and writer. Never print or invent lines from a play. Direct pupils to an act and scene, or to an extract of their choice, in their own copy."],
  units: [
    unit("Component 3", "Knowledge and Understanding of Drama", "GCSE", [90, 80], "6,12|12,12|10,14,14", Object.fromEntries(
      [["A Midsummer Night's Dream", "comedy, magic, status and Elizabethan staging"], ["Juno and the Paycock", "tenement Dublin, civil war, tragicomedy and family"], ["The Crucible", "Salem, hysteria, authority and naturalism"], ["Philadelphia, Here I Come!", "emigration, Public and Private Gar, and family"], ["Tea in a China Cup", "Belfast Protestant family life, memory and women"], ["Blood Brothers", "class, fate, narrator and musical form"], ["Across the Barricades", "love and division in Troubles Belfast"], ["Sparkleshark", "bullying, storytelling and ensemble play"]].map(([play, focus]) => [play, `Context, conventions, form and style: ${focus}. Costume, multimedia, staging, rehearsal, voice and movement ideas.`]),
    ), { format: "Three questions on one set play: production research and design idea, costume design and its justification, then staging, directing and acting an extract.", tasks: "Each part lists two to four bullets the answer must cover." }),
  ],
});

export const GCSE_MUSIC = subject({
  id: "ccea-gcse-music",
  name: "Music",
  qualification: "CCEA GCSE Music",
  style: "creative",
  objectives: ["AO3: demonstrate and apply musical knowledge", "AO4: use appraising skills to make evaluative and critical judgements about music"],
  commands: COMMANDS,
  bands: "3/6/9/12",
  units: [
    unit("Component 3", "Listening and Appraising", "GCSE", [0, 0], "", {
      "Western classical music 1600–1910": "Baroque, Classical and Romantic style; Handel chorus, Mozart horn concerto rondo and Berlioz symphonic movement.",
      "Film music": "Purpose, leitmotif and orchestration; Coates, Williams and Horner set works.",
      "Musical traditions of Ireland": "Irish traditional and Ulster Scots dance forms, instruments and ornament; Beoga and Stonewall.",
      "Popular music 1980 to present": "Song structure, technology and vocal style; Eurythmics, Ash and Florence and the Machine.",
      "Musical elements": "Melody, harmony, tonality, form, timbre, texture, rhythm and dynamics.",
    }, { format: "This is written practice. The live exam uses recordings, which SetWise does not supply.", tasks: "Ask about features, style and context from memory of the set works. Never refer to an extract as if it is playing." }),
  ],
});

export const GCSE_MOVING_IMAGE = subject({
  id: "ccea-gcse-moving-image-arts",
  name: "Moving Image Arts",
  qualification: "CCEA GCSE Moving Image Arts",
  style: "creative",
  objectives: OBJECTIVES,
  commands: COMMANDS,
  bands: "3/6/10 5/10/15",
  units: [
    unit("Component 1", "Critical Understanding of Moving Image Production", "GCSE", [0, 0], "", {
      "Film genre": "Iconography, setting, narrative, character, style, theme and hybrids.",
      "Narrative and representation": "Structure, conflict, stereotypes and audience.",
      "Camera and editing": "Shots, angles, movement, continuity and montage.",
      "Lighting, sound and mise-en-scène": "High and low key; types of sound; costume, setting and colour.",
      Animation: "Types, techniques and principles.",
      "Storyboarding and production management": "Planning documents, roles and schedules.",
      "Industry practices": "Stages, technology, marketing and distribution.",
      "Comparative analysis": "Comparing how two scenes create meaning.",
    }, { sources: [0, 2, "original film scenes described in 100 to 200 words"], format: "This is written practice. The live online exam uses film clips, which SetWise does not supply.", tasks: "Analyse original scenes written in words. Never refer to a clip or still." }),
  ],
});

const PRACTICE = "Written practice only. The qualification is assessed through practical work.";

export const GCSE_ART = subject({
  id: "ccea-gcse-art-and-design",
  name: "Art and Design",
  qualification: "CCEA GCSE Art and Design",
  style: "creative",
  objectives: ["AO1: develop ideas through investigations", "AO2: refine work by exploring ideas, media and processes", "AO3: record ideas, observations and insights", "AO4: present a personal and meaningful response"],
  commands: COMMANDS,
  bands: "3/6/9 4/8/12",
  units: [
    unit("Components 1 and 2", "Critical and Contextual Understanding", "GCSE", [0, 0], "", {
      "Formal visual elements": "Colour, line, shape, form, texture, tone and pattern.",
      "Drawing and recording": "Purposes, media and sources.",
      "Materials, techniques and processes": "Painting, print, sculpture, textiles, ceramics, digital and photography.",
      "Artists, designers and craft makers": "Purpose, context, method and personal response.",
      "Annotation and evaluation": "Explaining choices, experiments and improvements.",
      "Responding to a theme or brief": "Research, development and planning an outcome.",
    }, { format: PRACTICE, tasks: "Set written tasks on analysis, planning and annotation, using works pupils have studied." }),
  ],
});

export const GCSE_CRAFTS = subject({
  id: "ccea-gcse-contemporary-crafts",
  name: "Contemporary Crafts",
  qualification: "CCEA GCSE Contemporary Crafts",
  style: "creative",
  objectives: OBJECTIVES,
  commands: COMMANDS,
  bands: "3/6/9 4/8/12",
  units: [
    unit("Components 1 and 2", "Making and Working to a Brief", "GCSE", [0, 0], "", {
      "Materials and processes": "Ceramics, wood, glass, metal, stone, textiles and jewellery.",
      "Traditional and contemporary craft": "Skills, makers and new interpretations.",
      "Health and safety": "Hazards, tools, materials and safe practice.",
      "Business and employability": "Selling, commissions, costs and careers.",
      "Sustainable practice": "Sourcing, waste and reuse of materials.",
      "Planning and evaluating": "Project plan, costing, amendments and evaluation.",
    }, { format: PRACTICE, sources: [0, 1, "an original craft brief of 60 to 120 words"], tasks: "Set planning, explanation and evaluation tasks based on a brief." }),
  ],
});
