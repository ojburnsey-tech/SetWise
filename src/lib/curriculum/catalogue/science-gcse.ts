import { subject, tiers, unit } from "../define";

const OBJECTIVES = [
  "AO1: knowledge and understanding of scientific ideas, techniques and procedures",
  "AO2: application of that knowledge, and of enquiry skills, to familiar and new situations",
  "AO3: analysis of information and evidence to interpret, judge, conclude and improve procedures",
];
const COMMANDS = "Name, State, Give, Identify, Complete, Define, Describe, Explain, Suggest, Compare, Calculate, Predict, Evaluate, Choose, Write, Plan, Outline, What, Which, How, Why";
const LONG = "The one [6] part in most papers asks pupils to describe or explain a process or practical method in continuous prose, and is marked in three levels for science and written communication.";
const PRACTICAL = {
  tasks: "Set every question around a described investigation. Give the method, apparatus and results in words and tables. Ask for variables, controls, risk, tables, calculations from results, anomalies, conclusions and improvements. " + LONG,
};
const TEXT = { tasks: LONG };

const planning = "Independent, dependent and controlled variables; hypotheses with reasons; fair and valid methods; choice of apparatus; hazards, risks and precautions; repeat readings.";
const analysing = "Results tables with headings and units; means and percentages; describing how to plot a graph and choose scales; line of best fit; gradients and proportional relationships; anomalous results.";
const concluding = "Conclusions drawn from evidence; accuracy, precision and reliability; sources of error; improvements and further work; judging a hypothesis against data.";

const BIOLOGY_1 = {
  Cells: "Light microscopy, slide preparation and magnification; animal, plant and bacterial cells; stem cells, their uses and risks; specialised cells, tissues and organs; diffusion and surface area. || resolution of electron microscopes; exchange surfaces and surface area to volume ratio.",
  "Photosynthesis and plants": "Word equation; starch test and experiments on light, carbon dioxide and chlorophyll; limiting factors; hydrogencarbonate indicator; leaf structure. || balanced symbol equation; compensation point; interpreting limiting factor data in detail.",
  "Nutrition and food tests": "Benedict's, iodine, biuret and ethanol tests; structure and roles of carbohydrates, proteins and fats; energy content of food by burning.",
  "Enzymes and digestion": "Enzymes as biological catalysts; lock and key; effects of temperature, pH and concentration; amylase, protease and lipase; digestive system and villus adaptations. || inhibitors and denaturation explained through the active site.",
  "Respiratory system and respiration": "Structure of the breathing system; breathing in and out; effect of exercise; adaptations of respiratory surfaces; aerobic and anaerobic respiration in muscle and yeast. || balanced symbol equation and comparison of energy yield.",
  "Nervous system and hormones": "Receptors, neurones, synapses and the reflex arc; structure of the eye and focusing; insulin, glucagon and types of diabetes; kidney and water balance; plant hormones and phototropism. || ADH and negative feedback; auxin distribution and cell elongation.",
  "Ecological relationships and energy flow": "Sampling with quadrats; biotic and abiotic factors; competition; food chains and webs; pyramids; decomposition; carbon and nitrogen cycles; eutrophication; global warming; human effects on biodiversity. || energy transfer efficiency; active uptake of minerals.",
};
const BIOLOGY_2 = {
  "Osmosis and plant transport": "Osmosis and water movement; turgor and plasmolysis; measuring change in length or mass of plant tissue; transpiration, factors affecting it and the potometer; uses of water in plants.",
  "Circulatory system": "Blood components and functions; arteries, veins and capillaries; heart structure and double circulation; named vessels; effects of exercise on pulse rate and recovery.",
  "Reproduction, fertility and contraception": "Male and female systems; fertilisation, implantation and the placenta; sex hormones and the menstrual cycle; causes and treatment of infertility; mechanical, chemical and surgical contraception. || roles of FSH, LH, oestrogen and progesterone.",
  "Genome, DNA and genetics": "Chromosomes, genes, alleles and DNA; base pairing; mitosis and meiosis; monohybrid crosses and pedigree diagrams; sex determination; inherited conditions; genetic screening; genetic engineering of insulin. || base triplets coding for amino acids; test crosses; sex linkage; plasmids and restriction enzymes.",
  "Variation and natural selection": "Genetic and environmental variation; continuous and discontinuous variation; natural selection, evolution and extinction; selective breeding.",
  "Health, disease and defence": "Communicable diseases and their spread; aseptic technique; skin, clotting, antibodies and phagocytes; active and passive immunity; vaccination; antibiotics and resistant bacteria; developing medicines; plant defences; lifestyle, heart disease, strokes and cancer. || memory lymphocytes and antibody level data; preclinical and clinical trials.",
};
const PRACTICALS = { "Planning investigations": planning, "Results and calculations": analysing, "Conclusions and evaluation": concluding };

export const GCSE_BIOLOGY = subject({
  id: "ccea-gcse-biology",
  name: "Biology",
  qualification: "CCEA GCSE Biology",
  style: "science",
  objectives: OBJECTIVES,
  commands: COMMANDS,
  bands: "2/4/6",
  units: [
    ...tiers("Unit 1", "Cells, Living Processes and Biodiversity", { exam: [75, 75], blueprint: "5,1|1,1|2,1,2,2|3,1,1,1|3,2,3,1|1,2,2,2|1,1,1,6|2,1,1,2,3,2|2,1,4|1,3,2,2,3" }, { exam: [75, 75], blueprint: "3,4|4,2|2,3|1,2,2,1|1,3,3,2|1,1,4,4|1,2,4,4|1,6,2|3,3,2,2,2" }, BIOLOGY_1, TEXT),
    ...tiers("Unit 2", "Body Systems, Genetics, Microorganisms and Health", { exam: [90, 90], blueprint: "3|2,1,4|2,1,1,2,4,2|6|2,1,1,4|2,3,1,2|2,3,3,2,2|2,1,2,2|2,3,1,1,1|1,2,1,1,1,3,2,1|1,1,1,1,1,2" }, { exam: [90, 90], blueprint: "3,3,1,2|1,1,4,2,1|1,1,2,1,1|1,1,4,2|2,2,2,1,2|1,1,3,1,2|3,3,1,1|2,3,6,2|1,2,1,2,2,3|1,3,3,2" }, BIOLOGY_2, TEXT),
    ...tiers("Unit 3 Booklet B", "Practical Skills Theory", { exam: [60, 70], blueprint: "3,2,1,2,1|1,3,3,2|2,1,1,1,4,2,3|1,1,2,1,4,1|2,1,2,1,2,2|2,1,2,2,3,2,6" }, { exam: [60, 70], blueprint: "4,2,1,1,2|2,1,1,1,1,2,2|6,2,2,2,2|1,1,1,2|4,4|1,2,2,1,2|1,1,3,3,2,2,3" }, { ...PRACTICALS, "Biology practical work": "Microscope slides; starch tests on leaves; energy in food; temperature and amylase; respiration of yeast; quadrat sampling; osmosis in potato; the potometer; antibiotics and bacterial growth." }, PRACTICAL),
  ],
});

const CHEMISTRY_1 = {
  "Atomic structure": "Changing models of the atom; protons, neutrons and electrons; atomic and mass number; ions; electronic configuration; isotopes; elements and compounds. || relative atomic mass from isotope abundances.",
  Bonding: "Ionic, covalent and metallic bonding; cations and anions; describing dot and cross diagrams in words; lone pairs and double bonds.",
  Structures: "Giant ionic, molecular covalent, giant covalent and metallic structures; linking melting point, conductivity and solubility to structure; diamond, graphite and graphene; alloys. || classifying unknown structures from data.",
  Nanoparticles: "Size and surface area to volume ratio; uses; benefits and risks in products such as sun creams.",
  "Symbols, formulae and equations": "Formulae of compounds; word equations; balanced symbol equations with state symbols; conservation of atoms. || ionic equations and half equations.",
  "The Periodic Table": "Mendeleev and the modern table; groups and periods; Group 1, Group 7 and Group 0 trends; displacement of halogens; test for chlorine; transition metals and coloured compounds. || explaining reactivity trends by electronic configuration.",
  "Quantitative chemistry": "Relative formula mass; moles from mass; reacting masses; percentage yield; percentage water of crystallisation. || limiting reactants, empirical formulae and water of crystallisation from data.",
  "Acids, bases and salts": "Indicators and the pH scale; strong and weak, dilute and concentrated; neutralisation; reactions of acids with metals, bases, carbonates and ammonia; gas tests; preparing soluble salts. || ionisation and hydrogen ion concentration.",
  "Chemical analysis": "Pure substances and mixtures; filtration, crystallisation, distillation and chromatography with Rf values; flame tests; tests for cations and anions; water test and potable water. || ionic equations for precipitation tests.",
  Solubility: "Saturated solutions; solubility in g per 100 g of water; using solubility data to find mass crystallised; gases and temperature.",
};
const CHEMISTRY_2 = {
  "Metals and the reactivity series": "Order of reactivity; reactions with air, water and steam; displacement; linking extraction method to reactivity; phytomining. || ionic equations for displacement.",
  "Redox, rusting and iron": "Oxidation and reduction as oxygen gain or loss; conditions for rusting and prevention; blast furnace reactions. || redox in terms of electrons and hydrogen; sacrificial protection explained.",
  "Rates of reaction": "Measuring rate by gas volume, mass loss or time; effects of temperature, concentration, particle size and catalysts; collision theory. || activation energy and alternative pathways.",
  Equilibrium: "Reversible reactions and dynamic equilibrium; Haber process. || Le Chatelier's principle applied to temperature, pressure and concentration, and compromise conditions.",
  "Organic chemistry": "Homologous series; alkanes, alkenes, alcohols and carboxylic acids; fractional distillation and cracking; combustion and pollution; bromine water test; addition polymers; fermentation. || structural equations, repeat units and oxidation of ethanol.",
  "Further quantitative chemistry": "Concentration in mol/dm3 and g/dm3; titration method and calculations; atom economy. || molar gas volume at 24 dm3 and Avogadro's Law.",
  Electrochemistry: "Electrolytes and electrodes; products from molten salts; extracting and recycling aluminium. || half equations at each electrode and products from dilute sulfuric acid.",
  "Energy changes": "Exothermic and endothermic reactions; reaction profiles described in words; bond breaking and making. || energy change from bond energies.",
  "Gas chemistry": "Composition of air; preparation, properties, tests and uses of hydrogen, oxygen, carbon dioxide and ammonia; reactions of carbon, sulfur, magnesium, iron and copper with oxygen.",
};

export const GCSE_CHEMISTRY = subject({
  id: "ccea-gcse-chemistry",
  name: "Chemistry",
  qualification: "CCEA GCSE Chemistry",
  style: "science",
  objectives: OBJECTIVES,
  commands: COMMANDS,
  bands: "2/4/6",
  rules: ["Balance every equation and include state symbols if asked. Supply relative atomic masses for calculations."],
  units: [
    ...tiers("Unit 1", "Structures, Trends, Chemical Reactions, Quantitative Chemistry and Analysis", { exam: [60, 60], blueprint: "1,3,1,4,3,1,1|1,6,1,1,1,1,1,1,2|1,5|1,1,1,1,1,1,2,1,1,3,1,1|1,1,1,3,2,2" }, { exam: [75, 80], blueprint: "1,2,1,3,1,1,2,1,6|3,3,1,1,3,1,1,2|3,1,2,1,3,1,1,2,3|1,1,1,1,1,4,3,2,1,2,1,1|1,1,3,1,5" }, CHEMISTRY_1, TEXT),
    ...tiers("Unit 2", "Further Chemical Reactions, Rates and Equilibrium, Calculations and Organic Chemistry", { exam: [75, 80], blueprint: "3,3,2,2,3,1,2,5|1,1,2,1,1,1|1,2,1,2,1,2,1,2,1,2|1,1,2,1,2,1,1,6|1,1,2,1,1,2,1,1,1,1|2,1,2,2,2,1" }, { exam: [90, 100], blueprint: "1,1,1,3,1,2,1,2,3,1|1,1,1,3,1,2,3|2,1,2,1,2,3,6,3|4,1,1,2,1,3,1,1,1|1,1,1,3,2,2,1,3,1,2,2|4,1,2,2,2,2,2,2,1" }, CHEMISTRY_2, TEXT),
    ...tiers("Unit 3 Booklet B", "Practical Skills Theory", { exam: [60, 70], blueprint: "1,1,1,1,3,1,1,2|6,1,1,2,2,2,2|1,3,1,1,1,3,1,1,1|1,1,2,1,1,1,2,2,3|1,1,2,2,2,3,1,1,1,2" }, { exam: [60, 70], blueprint: "1,1,1,1,3,1,2,2,1,3,1|6,1,3,1,1,2|1,3,1,1,1,1,1,2|1,1,2,2,1,1,1,1,3|1,1,2,2,3,1,1,4" }, { ...PRACTICALS, "Chemistry practical work": "Mass of water in hydrated crystals; reactions and temperature changes of acids; preparing soluble salts; identifying ions; reactivity of metals; rate of reaction; carboxylic acids; titration; preparing and testing gases." }, PRACTICAL),
  ],
});

const PHYSICS_1 = {
  Motion: "Speed, distance and time; average speed; distance and speed graphs described or tabulated; acceleration. || vectors and scalars; displacement, velocity and area under a velocity graph.",
  Force: "Balanced and unbalanced forces; Newton's first and second laws; mass and weight with g = 10 N/kg; free fall; Hooke's law; pressure; moments; centre of gravity and stability. || resultant force with friction; spring constant and limit of proportionality in unfamiliar cases.",
  "Density and kinetic theory": "Density from mass and volume, including irregular solids; particle arrangement in solids, liquids and gases.",
  Energy: "Forms and transfers; conservation; renewable and non-renewable resources; efficiency; work; power; kinetic and gravitational potential energy; conduction, convection and radiation. || combining energy equations and rearranging kinetic energy for speed.",
  "Atomic and nuclear physics": "Structure of the atom and isotopes; alpha, beta and gamma radiation; background activity; dangers and precautions; half-life; uses; fission and fusion. || balanced decay equations and Rutherford's evidence.",
};
const PHYSICS_2 = {
  Waves: "Transverse and longitudinal waves; frequency, wavelength, amplitude and wave speed; echoes, sonar and radar; ultrasound; electromagnetic spectrum, its uses and dangers.",
  Light: "Reflection; plane mirror images; refraction and speed; dispersion; converging and diverging lenses; short and long sight. || critical angle and total internal reflection; image properties by ray diagram reasoning.",
  Electricity: "Conductors and insulators; circuit symbols named in words; charge, current and voltage; Ohm's law; resistance in series and parallel; resistance of a wire; power and energy; kilowatt-hour cost; plugs, fuses, earthing and double insulation; two-way switches. || mixed resistor networks.",
  "Magnetism and electromagnetism": "Fields of a bar magnet and a coil; electromagnet strength; force on a conductor; a.c. and d.c.; electromagnetic induction; transformers and transmission. || turns ratio calculations and input and output power.",
  "Space physics": "Solar System; satellites; life cycle of stars; supernovae and black holes; Big Bang; red shift; cosmic background radiation; exoplanets and space travel. || nuclear fusion balance in stars and light-year calculations.",
};

export const GCSE_PHYSICS = subject({
  id: "ccea-gcse-physics",
  name: "Physics",
  qualification: "CCEA GCSE Physics",
  style: "science",
  objectives: OBJECTIVES,
  commands: COMMANDS,
  bands: "2/4/6",
  rules: ["Calculations normally ask pupils to show working and give a unit. Use g = 10 N/kg unless other data is supplied."],
  units: [
    ...tiers("Unit 1", "Motion, Force, Density and Kinetic Theory, Energy, and Atomic and Nuclear Physics", { exam: [75, 80], blueprint: "2,3,1,2,3,3,4,2|2,1,2,2,2,3,2|2,2,3,3|1,2,2,1,3,4,3,3|2,1,1,6,4,3" }, { exam: [90, 100], blueprint: "1,2,3,3,3,3,2,5,1,1,3|2,3,4,2,2,4,3|1,1,1,1,1,5,2,4|6,3,3,2,3,1,3,4|2,1,1,1,2,3,1,1" }, PHYSICS_1, TEXT),
    ...tiers("Unit 2", "Waves, Light, Electricity, Magnetism, Electromagnetism and Space Physics", { exam: [75, 80], blueprint: "2,2,3,1,3,4,6|1,1,1,1,1,1,4,1,1,3|2,2,1,3,2,2,3,5|2,2,2,1,2,1,3|1,1,1,2,6" }, { exam: [90, 100], blueprint: "2,3,3,4,4,1,6|1,1,3,2,2,2,4,3,3|1,5,1,1,1,3,1,3,3,2,3|2,2,4,1,2,3|1,1,1,4,1,2,4,2,2" }, PHYSICS_2, TEXT),
    ...tiers("Unit 3 Booklet B", "Practical Skills Theory", { exam: [60, 70], blueprint: "1,2,1,1,2,1,2|3,3,2,1,1,1,1|6,3,1|1,1,1,1,2,5,1,1,1,3,2|2,1,2,2,3,1,3,2,3" }, { exam: [75, 70], blueprint: "3,3,2,1,1,1,1,3,1|6,3,1|3,1,1,1,2,5,1,1,1,3,2|2,2,1,2,1,2,3,2,8" }, { ...PRACTICALS, "Physics practical work": "Trolleys and average speed; spring extension; principle of moments; mass and volume; personal power; refraction in glass; voltage and current for a metal wire; resistance and length; strength of an electromagnet." }, PRACTICAL),
  ],
});

const B1 = { Cells: BIOLOGY_1.Cells, "Photosynthesis and plants": BIOLOGY_1["Photosynthesis and plants"], "Nutrition and food tests": BIOLOGY_1["Nutrition and food tests"], "Enzymes and digestion": "Enzyme action, lock and key, temperature, pH and concentration; amylase investigation; commercial uses. || inhibitors and denaturation.", "Respiratory system and respiration": "Breathing and exercise; aerobic and anaerobic respiration in muscle and yeast; word equation. || balanced symbol equation.", "Nervous system and hormones": "Central nervous system; voluntary and reflex actions; reflex arc; insulin and diabetes; excretion and water balance; phototropism. || ADH and auxin mechanisms.", "Ecological relationships and energy flow": "Fieldwork and quadrats; competition; food chains and webs; decomposition; carbon and nitrogen cycles; minerals and eutrophication." };
const B2 = { ...BIOLOGY_2, "Health, disease and defence": "Communicable diseases; aseptic technique; antibodies, phagocytes and immunity; antibiotics and resistance; vaccinations; lifestyle factors; heart attacks, strokes and cancer. || booster vaccinations and memory lymphocytes." };
const C1 = { "Atomic structure": CHEMISTRY_1["Atomic structure"], Bonding: CHEMISTRY_1.Bonding, Structures: CHEMISTRY_1.Structures, Nanoparticles: CHEMISTRY_1.Nanoparticles, "Symbols, formulae and equations": CHEMISTRY_1["Symbols, formulae and equations"], "The Periodic Table": CHEMISTRY_1["The Periodic Table"], "Quantitative chemistry": "Relative formula mass; moles from mass; reacting masses; percentage yield. || limiting reactants.", "Acids, bases and salts": "Indicators and pH; strong and weak acids; neutralisation; reactions of acids; tests for hydrogen and carbon dioxide; safe practical work.", "Chemical analysis": "Pure substances and mixtures; separation methods; chromatography and Rf values; anhydrous copper(II) sulfate test for water; flame tests." };
const C2 = { "Metals and the reactivity series": CHEMISTRY_2["Metals and the reactivity series"].replace("; phytomining", ""), "Redox, rusting and iron": CHEMISTRY_2["Redox, rusting and iron"], "Rates of reaction": CHEMISTRY_2["Rates of reaction"], Equilibrium: CHEMISTRY_2.Equilibrium.replace("; Haber process", ""), "Organic chemistry": CHEMISTRY_2["Organic chemistry"], "Further quantitative chemistry": "Empirical formulae; concentration in mol/dm3; moles in solution; atom economy; water of crystallisation. || combining mole steps in unfamiliar problems.", Electrochemistry: "Electrolysis of molten salts; electrolytes, electrodes and products. || half equations.", "Energy changes": CHEMISTRY_2["Energy changes"], "Gas chemistry": CHEMISTRY_2["Gas chemistry"].replace(" and ammonia", "") };
const P1 = { ...PHYSICS_1 };
const P2 = { Waves: PHYSICS_2.Waves, Light: "Reflection; plane mirror images; refraction and speed; dispersion; converging and diverging lenses. || image properties for a converging lens.", Electricity: "Conductors; circuit symbols named in words; charge, current and voltage; Ohm's law; resistance in series and parallel; resistance of a wire; power and energy; plugs, fuses, earthing and double insulation. || mixed resistor networks.", "Magnetism and electromagnetism": "Magnetic fields of a bar magnet and a coil; factors affecting electromagnet strength.", "Space physics": PHYSICS_2["Space physics"] };

export const GCSE_DOUBLE_AWARD = subject({
  id: "ccea-gcse-science-double-award",
  name: "Science Double Award",
  qualification: "CCEA GCSE Double Award Science",
  style: "science",
  objectives: OBJECTIVES,
  commands: COMMANDS,
  bands: "2/4/6",
  rules: ["Balance every equation. Supply relative atomic masses. Use g = 10 N/kg."],
  units: [
    ...tiers("Unit B1", "Biology: Cells, Living Processes and Biodiversity", { exam: [60, 60], blueprint: "2|4|1,2,2,2,1|1,4,2|1,1,2,1,2|5,3,4|1,1,6|2,4,2,1,3" }, { exam: [60, 70], blueprint: "5,3,4|1,1,6|2,4,2,1,1|2,1,3|4,2|1,1,1,2,2|1,3,3|1,1,2|7,1,2" }, B1, TEXT),
    ...tiers("Unit C1", "Chemistry: Structures, Trends, Chemical Reactions, Quantitative Chemistry and Analysis", { exam: [60, 60], blueprint: "3,3,2,1,1,1|3,6|3,1,1|2,2,2,1,1|3,1,3|2,3,2|1,1,1,2|3,2,1,1,1" }, { exam: [60, 70], blueprint: "1,1,2,1|2,2,2,3|1,3,2,2,3,3|3,2,1|6,4,3,2,2|2,1,2,1,1,2,2|3,1,4" }, C1, TEXT),
    ...tiers("Unit P1", "Physics: Force and Motion, Energy, Moments and Radioactivity", { exam: [60, 60], blueprint: "3,3|1,5|4|3,3|2,3|2,4|6|3,4|6,2,3,3" }, { exam: [60, 70], blueprint: "2,4|6|3,4|6,2,2|1,1,7|1,4,1,2|4,4|1,5|4,6" }, P1, TEXT),
    ...tiers("Unit B2", "Biology: Body Systems, Genetics, Microorganisms and Health", { exam: [75, 70], blueprint: "3,1,1,1,1|2,5|1,4,1,3,2,1,2|2,4,1|2,1,2,2|1,1,1,1,1,1|1,3|6|1,2,1,1,3,4" }, { exam: [75, 80], blueprint: "1,3,4,1|1,1,2,1,2,1,1|1,2,1,1,6|6,1,5,3|1,3,2,2,1|1,1,1,2,4,1|2,4,3,1,2,1,2,2" }, B2, TEXT),
    ...tiers("Unit C2", "Chemistry: Further Chemical Reactions, Rates and Equilibrium, Calculations and Organic Chemistry", { exam: [75, 70], blueprint: "2,1,2,3|6,2|2,1,1,3,1,1|1,3,3,3,1,2,1|1,1,1,1,1,1,1,1,1|2,1,2,1,1,2,2|1,1,2,2,5" }, { exam: [75, 80], blueprint: "3,2,2,1|2,1,2,1,2,3,1|6,1,1|2,2,3,1,1,2,1|1,3,3,1|4,1,1,3,2|2,3,3,1,3|2,2,5" }, C2, TEXT),
    ...tiers("Unit P2", "Physics: Waves, Light, Electricity, Magnetism and Space Physics", { exam: [75, 70], blueprint: "3,2,1|4,3,3|3,4,1|1,3,4,3,3,5|4,3|6|4,2,3|5" }, { exam: [75, 80], blueprint: "5|6|2,5,3,2|3,3,4,4|3,3,1,4|5,1,1,2,2,2|2,2,5|5,3,2" }, P2, TEXT),
    ...tiers("Unit 7 Biology", "Practical Skills Theory, Booklet B", { exam: [30, 35], blueprint: "1,1,1,2,1|1,1,3,1,1,1,3|1,1,1,1,1,3,1,1|6,2" }, { exam: [30, 35], blueprint: "2,3,1,2,3|6|4,3,4|1,3,1,2" }, { ...PRACTICALS, "Biology practical work": "Leaf starch tests; energy in food; temperature and amylase; quadrat sampling; the potometer." }, PRACTICAL),
    ...tiers("Unit 7 Chemistry", "Practical Skills Theory, Booklet B", { exam: [30, 35], blueprint: "2,1,2,1,1,1|3,1,1,1,1,2,2,2|6|2,1,1,1,1,2" }, { exam: [30, 35], blueprint: "2,1,2,1,1,3|3,1,1,1,1,2,2,2|6|2,1,1,2" }, { ...PRACTICALS, "Chemistry practical work": "Reactions of acids; flame tests and ions; reactivity of metals; rates of reaction; mass of water in hydrated crystals; preparing and testing gases." }, PRACTICAL),
    ...tiers("Unit 7 Physics", "Practical Skills Theory, Booklet B", { exam: [30, 35], blueprint: "5,3,1|3,1,1|3,6|1,2,2,3,4" }, { exam: [30, 35], blueprint: "3,6,1|2,2,3,4|1,1,5,3,1,3" }, { ...PRACTICALS, "Physics practical work": "Trolleys and speed; spring extension; moments; mass and volume; personal power; refraction; voltage and current for a wire; resistance and length." }, PRACTICAL),
  ],
});

export const GCSE_SINGLE_AWARD = subject({
  id: "ccea-gcse-science-single-award",
  name: "Science Single Award",
  qualification: "CCEA GCSE Single Award Science",
  style: "science",
  objectives: OBJECTIVES,
  commands: COMMANDS,
  bands: "2/4/6",
  rules: ["Prefer everyday contexts and short, direct parts. Supply any equation pupils are not asked to recall."],
  units: [
    ...tiers("Unit 1", "Biology", { exam: [60, 60], blueprint: "1,2,1,1|2,2,2,2|2,2,1,2|2,1,1,1|2,2,1|1,1,2,2|1,2,1|1,1,2,1,2,1,2|6,2,2" }, { exam: [60, 60], blueprint: "1,2,1,1|3,2,2|2,6|1,3,2|3,1,2|1,3,2,1,2,2|2,1,1,1,1,1|1,2,1,1,1,2,1,1" }, {
      Cells: "Microscopy; animal and plant cells; stem cells; specialised cells, tissues and organs.",
      "Food, diet and health": "Biological molecules, vitamins, minerals, water and fibre; food tests; energy in food; diet-related illness and its costs; exercise; respiration.",
      "Chromosomes and genes": "Genome, chromosomes, genes and DNA; monohybrid crosses; mutations and cancer; genetic conditions and screening; genetic engineering. || percentage and ratio predictions from crosses.",
      "Co-ordination and control": "Nervous system; reflex arc; phototropism; hormones; insulin and diabetes.",
      "Reproductive system": "Male and female systems; menstrual cycle; pregnancy and the placenta; contraception.",
      "Variation and adaptation": "Types and causes of variation; natural selection, evolution and extinction.",
      "Disease and body defences": "Types of microorganism; body defences and immunity; antibiotics and resistance; developing medicines; alcohol and tobacco.",
      "Ecological relationships": "Photosynthesis and its investigation; food chains and webs; environmental change; competition; human activity and global warming.",
    }, TEXT),
    ...tiers("Unit 2", "Chemistry", { exam: [60, 60], blueprint: "2,1,1|2,1|2,1|2,1,1|1,1,1|2,1,1,1,1,3|1,2,2,1,2|2,1,1|2,1,2|1,3,1,1,2,2|6,1" }, { exam: [60, 60], blueprint: "3,1,1,1,1,1,1|1,1,1,2,1|6|1,1,1|1,2,2,1,1|1,2,3,2,3|2,2,3,1,1|1,1,1,1,1,2,2" }, {
      "Acids, bases and salts": "Hazard symbols; indicators and pH; strong and weak acids; neutralisation in everyday life; reactions of acids.",
      "Elements, compounds and mixtures": "States of matter; definitions; solubility; filtration, evaporation, distillation and chromatography. || Rf values.",
      "Atomic structure and the Periodic Table": "Subatomic particles; atomic and mass number; electronic configuration; Mendeleev; metals and non-metals; Groups 1, 7 and 0.",
      Bonding: "Ions and ionic bonding; covalent molecules; describing dot and cross diagrams in words.",
      "Materials and forensic science": "Properties of materials; natural and synthetic; smart materials; nanomaterials and graphene; evidence, fingerprints and genetic fingerprints.",
      "Symbols, formulae and equations": "Common names and symbols; formulae; word equations; balanced symbol equations. || balancing less familiar equations.",
      "Qualitative analysis": "Tests for hydrogen, carbon dioxide and oxygen; flame tests and colours.",
      "Metals, energetics and extraction": "Reactivity series; displacement; exothermic and endothermic reactions; electrolysis of alumina; recycling aluminium.",
      "Rates of reaction": "Measuring rate; temperature, concentration, particle size and catalysts; interpreting results.",
      "Organic chemistry": "Hydrocarbons; crude oil and fractional distillation; combustion and pollution; alkenes; addition polymers and disposal.",
    }, TEXT),
    ...tiers("Unit 3", "Physics", { exam: [60, 60], blueprint: "1,1,1,2|2,2,1|1,1,2,1,1,1,2|2,1,2,1|1,1,1,1,2,1|1,1,1,1,1,2,1|2,2,1,1|2,2,2|1,6,1" }, { exam: [60, 60], blueprint: "1,1,1,2|2,2,1,1,1,1|6,1,1|2,2,2|1,1,3,1,2,2|1,1,3,2|3,2,2,1|1,1,1|3,1,1" }, {
      "Electrical circuits": "Conductors and insulators; circuit symbols named in words; series and parallel; Ohm's law; factors affecting resistance.",
      "Household electricity": "Power, fuses and plugs; kilowatt-hour and cost; earthing and double insulation.",
      Energy: "Forms, conservation and transfers; kinetic and potential energy; renewable and non-renewable sources; efficiency.",
      "Electricity generation": "Generators and power stations; transformers and the grid; environmental effects.",
      "Heat transfer": "Conduction, convection and radiation; insulation in homes; everyday applications.",
      Waves: "Wave types; frequency, wavelength and speed; echoes, sonar and ultrasound; electromagnetic spectrum; microwaves and mobile phones.",
      "Road transport and safety": "Thinking, braking and stopping distances; friction; safety features; speed calculations and motion data; balanced and resultant forces. || F = ma.",
      Radioactivity: "Alpha, beta and gamma radiation; background activity; half-life; ionisation, dangers and uses.",
      "Earth in space": "Solar System; gravity and satellites; asteroid strikes; stars and galaxies; expanding Universe and red shift.",
    }, TEXT),
    ...tiers("Unit 4 Booklet B", "Practical Skills Theory", { exam: [60, 70], blueprint: "1,1,1,1,1,1,1,2|1,3,1,2,1|1,1,2,1,1|1,2,1,1,2,1,1,1,2|1,1,1,2,1|6|1,1,2,1,1,2|1,1,1,1,1|2,1,1,1,1,1,1,2" }, { exam: [75, 70], blueprint: "1,1,1,1,1,1|1,3,2|1,1,1,1,2|2,2,1|1,2,1,1,2,1,1,1,1|1,2,1,2|6|1,1,3,1,1,1|1,3,1,1,2,1|2,1,1,2,1" }, { ...PRACTICALS, "Science practical work": "Slides, food tests and energy in food; leaf starch tests; neutralisation; reactivity of metals; temperature change; rate of reaction; Ohm's law; heat conductivity; reaction times." }, PRACTICAL),
  ],
});

export const GCSE_AGRICULTURE = subject({
  id: "ccea-gcse-agriculture",
  name: "Agriculture and Land Use",
  qualification: "CCEA GCSE Agriculture and Land Use",
  style: "applied",
  objectives: [
    "AO1: recall and communicate knowledge and understanding of agriculture and land use",
    "AO2: apply skills, knowledge and understanding in land-based contexts",
    "AO3: analyse and evaluate evidence, make reasoned judgements and present conclusions",
  ],
  commands: "Name, State, Give, Identify, Define, Describe, Explain, Suggest, Complete, Calculate, Discuss, Evaluate, Compare, What, Which, How, Why",
  bands: "3/6/9",
  rules: ["Set farms and habitats in Northern Ireland. Do not state current grant rates or legal limits unless the paper supplies them."],
  contexts: "dairy farm, beef farm, sheep farm, poultry farm, arable farm, horticulture, wetland, bog, woodland",
  units: [
    unit("Unit 1", "Soils, Crops and Habitats", "GCSE", [75, 75], "2|1,5|1,1,1,1,2|1,4,2,4|1,3,2|9|1,4,2,3,2,1|2,1,2,2,2,4|9", {
      "Composition of soils": "Mineral particles, water, air and organic matter; clay, sand, peat and loam; pH, liming and fertiliser content; nitrogen cycle; testing drainage, water and organic matter.",
      Horticulture: "Protected cultivation in glasshouses and polytunnels; growing food locally; economic and environmental benefits.",
      "Plant biology": "Germination; roots, stems and leaves; photosynthesis; plant life cycles; flower structure; wind and insect pollination; role of bees.",
      "Crop production": "Common grasses, weeds and crops; silage making and quality; yield; genetically modified crops; crop management from seed to sale; costs, machinery and organic methods.",
      "Care of the countryside": "Habitats and biodiversity; measuring abiotic factors; hedges and soil protection; invasive and priority species; conservation and protected areas.",
      "Renewable energy and climate change": "Biomass; cutting farm emissions; effects of climate change on crops, pests and flooding.",
      "Careers in land-based industries": "Importance of agri-food; job roles, skills and qualifications; continuing training.",
    }, { tasks: "[9] parts ask pupils to discuss or evaluate an issue in continuous prose, marked in three levels." }),
    unit("Unit 2", "Animals on the Land", "GCSE", [75, 75], "4,2|1,1,1,2,2|3,2,3|3,2,3,5|3,2|1,2,2,2,2|9|2,3,4|9", {
      "Livestock farming": "Five freedoms; signs of health in farm animals; good stockmanship.",
      "Breeding and reproduction": "Reproductive systems; oestrus and gestation; natural service, artificial insemination and embryo transfer; colostrum and lactation; incubation and eggs; selective and rare breeds.",
      "Health and welfare": "Causes, signs, prevention and treatment of common diseases; tuberculosis and brucellosis; biosecurity.",
      Nutrition: "Nutrients and their functions; dry matter intake; forage, concentrates and minerals; maintenance and production rations.",
      "Food production and processing": "Consumer demand; intensive and extensive systems; processing of milk, meat and eggs; preservation.",
      "Farm economics": "Income, costs, profit and margins; government support; diversification.",
      "Farm health and safety": "Handling animals; machinery, slurry and chemicals; risk assessment.",
      "Pollution and farm waste": "Silage effluent, slurry and fertiliser run-off; eutrophication; indicator species; reed beds; technology; energy from waste.",
    }, { tasks: "[9] parts ask pupils to discuss or evaluate an issue in continuous prose, marked in three levels." }),
  ],
});
