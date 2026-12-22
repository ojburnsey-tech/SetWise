import { subject, unit, type Topics } from "../define";

const MATHS_OBJECTIVES = ["AO1: use and apply standard techniques", "AO2: reason, interpret and communicate mathematically", "AO3: solve problems within mathematics and in other contexts"];
const MATHS_COMMANDS = "Find, Work, Calculate, Write, Solve, Simplify, Expand, Factorise, Show, Prove, Complete, Explain, Estimate, Express, Draw, Describe, Convert, Round, List, State, Give, Which, What, How, Is, Use, Make, Construct, Hence, Evaluate, Compare, Rearrange, Increase, Decrease, Share, Name, Plot, Sketch, Order, Put, Tick, Interpret, Differentiate, Integrate, Comment, Identify, Suggest, Does, Do, By, Match, Test, Why";
const CALCULATOR = "Calculator allowed.";
const NONCALC = "No calculator. Choose numbers that work out by hand and never need a calculator.";
const core = (minutes: number): [number, number] => [minutes, 100];

const F_NUMBER: Topics = {
  "Whole numbers and decimals": "Four operations, place value, order of operations, rounding, estimation and money.",
  "Fractions, decimals and percentages": "Equivalence, ordering, fraction and percentage of an amount; simple change.",
  "Factors, multiples and powers": "Primes, squares, cubes, roots, common factors and multiples.",
  "Ratio and proportion": "Simplifying, sharing, recipes and best buys.",
};
const F_ALGEBRA: Topics = {
  "Expressions and equations": "Collecting terms, substitution, simple linear equations and formulae.",
  "Sequences and graphs": "Term-to-term rules, coordinates, straight line tables of values and real-life graph data.",
};
const F_SHAPE: Topics = {
  "Angles and shapes": "Angles at a point, on a line, in triangles, quadrilaterals and parallel lines; symmetry and shape properties.",
  "Measures, perimeter, area and volume": "Units, time, scale, maps; rectangles, triangles, circles and cuboids.",
};
const F_DATA: Topics = {
  "Collecting and displaying data": "Questionnaires, two-way tables, charts and scatter data.",
  "Averages and spread": "Mean, median, mode and range; comparing sets.",
  Probability: "Scale, equally likely outcomes, listing and relative frequency.",
};
const C_EXTRA: Topics = {
  "Percentages and finance": "Percentage change, repeated change, interest, tax and bills.",
  "Index form and accuracy": "Index notation, prime factor form, significant figures and simple bounds.",
  "Linear algebra": "Brackets, common factors, equations with unknowns on both sides, inequalities and rearranging.",
  "Graphs and sequences": "Straight lines, gradient, quadratic tables and nth term.",
  "Pythagoras and polygons": "Pythagoras in 2D, interior and exterior angles and bearings.",
  "Compound measures and solids": "Speed, density, prisms, cylinders and composite areas.",
  "Statistics from grouped data": "Estimated mean, modal class, frequency polygons and line of best fit.",
  "Venn diagrams and probability": "Three-set problems given in words, probabilities adding to one and expected frequency.",
};
const H_THREE: Topics = {
  "Percentages, bounds and factors": "Reverse percentage, prime factors, HCF and LCM, upper and lower bounds with addition and multiplication.",
  "Quadratic expressions and equations": "Expanding, factorising x² + bx + c and difference of two squares; solving by factorising.",
  "Algebraic fractions and equations": "Simplifying, adding with numerical denominators and forming equations.",
  "Straight line graphs": "y = mx + c, equation from points, parallel lines.",
  "Circle geometry and mensuration": "Arc, sector, cones, spheres and compound measures.",
  Trigonometry: "Right-angled triangles, elevation, depression and bearings.",
  "Quartiles, cumulative frequency and box plots": "From tables, with comparisons.",
  Sampling: "Inferring from samples and limits.",
};
const H_FOUR: Topics = {
  "Bounds and harder quadratics": "Bounds with subtraction and division; ax² + bx + c; quadratic formula.",
  "Algebraic fractions": "Algebraic denominators and resulting equations.",
  "Perpendicular lines": "Gradients of perpendicular lines and finding their equations.",
  "Circle theorems": "Finding angles with reasons, with the figure described fully in words.",
  "Complex solids": "Frustums and combined solids.",
  "Histograms and stratified sampling": "Unequal class widths, frequency density and sample sizes.",
  "Percentages, trigonometry and data": "Drawing on earlier higher tier content in longer problems.",
};

export const GCSE_MATHEMATICS = subject({
  id: "ccea-gcse-mathematics",
  name: "Mathematics",
  qualification: "CCEA GCSE Mathematics",
  style: "maths",
  objectives: MATHS_OBJECTIVES,
  commands: MATHS_COMMANDS,
  rules: ["Describe every shape, graph or diagram fully in words or a table so it can be drawn. Prefer real contexts for number and data."],
  contexts: "shopping, travel times, cooking, sport, saving, building and decorating, school events",
  units: [
    unit("M1 Foundation", "Foundation Tier with calculator", "GCSE", core(105), "1,1,1|2,3|2,1,2|4,1,1|1,1,1,1|3,2,2|1,1,1,1|3,1,1,3|2,4,3|2,2,3|3,4,2|4,3,3|1,1,1,1|4,4|3,2,2,2,2", { ...F_NUMBER, ...F_ALGEBRA, ...F_SHAPE, ...F_DATA }, { format: CALCULATOR }),
    unit("M2 Foundation", "Foundation Tier with calculator", "GCSE", core(105), "2|1,1,1|1,1|2,3|1,1,1,1,1|1,2,2|2,2,3|3,5|2,1,3|2,2,2|3,2,4|3,3,2|2,2,1|6,3,6|2,3,3,1,1,4", { ...F_NUMBER, ...F_ALGEBRA, ...F_SHAPE, ...F_DATA, ...C_EXTRA }, { format: CALCULATOR }),
    unit("M3 Higher", "Higher Tier with calculator", "GCSE", core(120), "2|4|3|2,2|3,3,4|2,4|3,3|1,1,1,1|4,4,3|3,3,3|3,3,4|3,4,1|2,2|3,4,4|3,4,1", { ...C_EXTRA, ...H_THREE }, { format: CALCULATOR }),
    unit("M4 Higher", "Higher Tier with calculator", "GCSE", core(120), "6|2,3|3|3,3|3,3|1,1,4|3,2,1,3|1,3,2|3,4|4,3,3|4,2,3|1,1,4|4,5|4,4|4", { ...H_THREE, ...H_FOUR }, { format: CALCULATOR }),
    ...([
      ["M5", "Foundation", "Foundation Tier Completion", 60, { ...F_NUMBER, ...F_ALGEBRA, ...F_SHAPE, ...F_DATA }],
      ["M6", "Foundation", "Foundation Tier Completion", 60, { ...F_NUMBER, ...F_ALGEBRA, ...F_SHAPE, ...F_DATA, ...C_EXTRA }],
      ["M7", "Higher", "Higher Tier Completion", 75, { ...C_EXTRA, ...H_THREE, "Surds, indices and standard form": "Exact answers with π and surds; negative powers; standard form.", "Simultaneous equations and inequalities": "Two linear equations; regions defined by inequalities.", "Formulae, sequences and proportion": "Subject in a power or root; quadratic nth term; direct and inverse proportion.", "Graphs of functions": "Quadratic, cubic and reciprocal curves from tables; reading solutions.", "Counting outcomes": "Product rule for counting." }],
      ["M8", "Higher", "Higher Tier Completion", 75, { ...H_THREE, ...H_FOUR, "Rational numbers, surds and indices": "Recurring decimals, rationalising and fractional powers.", "Growth, decay and rates of change": "Compound interest, exponential graphs and gradient at a point.", "Non-linear simultaneous equations": "One linear and one quadratic; links to graphs.", "Circle equations": "x² + y² = r² and tangents.", "Sine and cosine rules": "Including area and 3D problems.", "Similar shapes": "Length, area and volume ratios; negative enlargement.", "Tree diagrams": "Successive events that are not independent." }],
    ] as [string, string, string, number, Topics][]).flatMap(([code, tier, name, minutes, topics]) => [
      unit(`${code} Paper 1 ${tier}`, `${name}, non-calculator`, "GCSE", [minutes, 50], tier === "Foundation" ? "1,1|1,1|3|2|1,1|4|2,1|3|1,1,1|2|3|2,1|3|2,2|4,1,1|2,2,1" : "4|2,1|3|1,1,1|2,3,2|1,3|2,2|4|1,1|2,2|1,1|2,3|5", topics, { format: NONCALC }),
      unit(`${code} Paper 2 ${tier}`, `${name}, with calculator`, "GCSE", [minutes, 50], tier === "Foundation" ? "2|2|2,1|1,1,1,1|2,2|2,1|2,1|1,1,1,1|3|2|3|3|2|2|4,2|2,2" : "2,2|2,1|2,1|1,1,1,1|3|2|3|3|2|2|4|4|2,1|2|3|2,3", topics, { format: CALCULATOR }),
    ]),
  ],
});

export const GCSE_FURTHER_MATHS = subject({
  id: "ccea-gcse-further-mathematics",
  name: "Further Mathematics",
  qualification: "CCEA GCSE Further Mathematics",
  style: "maths",
  objectives: MATHS_OBJECTIVES,
  commands: MATHS_COMMANDS,
  rules: ["Take g = 10 m s⁻² in mechanics. Supply normal distribution values when needed. Describe diagrams fully in words."],
  units: [
    unit("Unit 1", "Pure Mathematics", "GCSE", [120, 100], "2,2|1,2,3|2,2|5|2,4|4|7|1,2,3,5|6,4|2,2,1,3|1,2,4,1|2,8|2,5|7,3", {
      "Algebraic fractions and manipulation": "Four operations; expanding and factorising cubics; completing the square.",
      "Simultaneous equations and inequalities": "Three unknowns; quadratic inequalities.",
      Trigonometry: "Sine and cosine rules; simple equations and graphs.",
      Differentiation: "Integer powers; tangents, normals, turning points and optimisation.",
      Integration: "Integer powers; definite integrals and area under a curve.",
      Logarithms: "Laws, indicial equations and log graphs from data.",
      Matrices: "Products, 2 × 2 inverse, matrix and simultaneous equations.",
    }),
    unit("Unit 2", "Mechanics", "GCSE", [60, 50], "2|5,3,2|2,2,2,3|2,6,2,2|2,1,4|2,2,4,2", { Kinematics: "Graphs given as data and constant acceleration formulae.", Vectors: "Magnitude, direction, i and j form.", Forces: "Resolving, resultant and equilibrium.", "Newton's laws": "Horizontal, vertical and inclined motion; connected bodies; friction.", Moments: "Uniform and non-uniform rods in equilibrium." }),
    unit("Unit 3", "Statistics", "GCSE", [60, 50], "2,4,1|5|2,2,2,2|1,1,3,3|3,4|4,3|2,3,3", { "Central tendency and dispersion": "Mean and standard deviation; combined and changed data.", Probability: "Venn, tree and conditional probability.", "Binomial distribution": "Pascal's triangle and binomial probabilities.", "Normal distribution": "Standardising and single probabilities.", "Bivariate analysis": "Spearman's rank and line of best fit." }),
    unit("Unit 4", "Discrete and Decision Mathematics", "GCSE", [60, 50], "4,4,4|2,1,2,3,3|3,3,3|8,3|5,1,1", { Counting: "Arrangements and selections.", Logic: "Boolean variables and truth tables.", "Linear programming": "Constraints, feasible region and optimum.", "Time series": "Moving averages, trend and prediction.", "Critical path analysis": "Precedence tables, earliest and latest times, float and Gantt charts." }),
  ],
});

const STATISTICS_TOPICS: Topics = {
  "Planning and collecting data": "Hypotheses, population, sampling methods, controls, questionnaires and bias.",
  "Types of data and outliers": "Qualitative, discrete, continuous, ordinal and bivariate data; outliers.",
  "Tables, charts and diagrams": "Stem and leaf, pie, bar, histogram, frequency polygon and misleading graphs, described as data.",
  "Averages and spread": "Mean, weighted mean, median, quartiles, range, interquartile range and grouped estimates.",
  "Scatter diagrams and correlation": "Correlation, line of best fit, interpretation, interpolation and causation.",
  "Time series and index numbers": "Moving averages, trend, seasonal change; simple and chain base index.",
  "Cumulative frequency and box plots": "Median, quartiles, percentiles, skew and comparison.",
  Probability: "Relative frequency, expected frequency, risk, two-way tables, trees and Venn information.",
  "Drawing conclusions": "Interpreting, evaluating reliability and improving an enquiry.",
};
const STATISTICS_HIGHER: Topics = {
  ...STATISTICS_TOPICS,
  "Standard deviation and standardised scores": "Calculation with a given formula; z-scores for comparison.",
  "Correlation coefficients": "Spearman's rank and interpreting product moment values; regression line.",
  "Normal and binomial models": "Conditions; 68% and 95% rules; small binomial probabilities.",
  "Quality control and capture-recapture": "Control charts from data and the Petersen estimate.",
};

export const GCSE_STATISTICS = subject({
  id: "ccea-gcse-statistics",
  name: "Statistics",
  qualification: "CCEA GCSE Statistics",
  style: "maths",
  objectives: ["AO1: know and understand statistical techniques and concepts", "AO2: interpret statistical information and results in context", "AO3: assess the strengths and weaknesses of enquiries and conclusions"],
  commands: MATHS_COMMANDS,
  contexts: "school travel, sports results, weather, shop sales, health survey, wildlife count",
  units: [1, 2].flatMap((n) => [
    unit(`Unit ${n} Foundation`, "Statistics Foundation Tier", "GCSE", [90, 80], "2,1,1,1|2,1,3|2,1,1,1,2|4,1|1,1,1,1,1,1,3,1|1,1,1,1,1,1|2,4,1,2|5,3,4|1,3,3,3|1,1,4,2,2", STATISTICS_TOPICS, { format: CALCULATOR }),
    unit(`Unit ${n} Higher`, "Statistics Higher Tier", "GCSE", [120, 100], "1,1,1,1,2,2|1,1,3,1,2|1,3,3,3|1,1,4,2,2|2,1,3,2,2|2,2,2,2,2|4,2,3|4,1,1,1,2|4,2|1,3,5|1,1,1,1,3,4", STATISTICS_HIGHER, { format: CALCULATOR }),
  ]),
});

const APPLIED_OBJECTIVES = [
  "AO1: recall, select and communicate knowledge and understanding",
  "AO2: apply knowledge, understanding and skills to problems and contexts",
  "AO3: analyse and evaluate information, evidence and solutions",
];
const COMMANDS = "Name, State, Give, Identify, Complete, Define, Describe, Explain, Suggest, Compare, Analyse, Evaluate, Discuss, Outline, Calculate, Convert, Write, List, Match, Draw, Sketch, Justify, Using, Which, What, Why, How, Tick, Is, Trace, Label";
const DESCRIBED = "Describe drawings, circuits and components in words, tables or standard symbols named in text. Pupils may be asked to sketch.";

export const GCSE_DIGITAL_TECHNOLOGY = subject({
  id: "ccea-gcse-digital-technology",
  name: "Digital Technology",
  qualification: "CCEA GCSE Digital Technology",
  style: "applied",
  objectives: APPLIED_OBJECTIVES,
  commands: COMMANDS,
  bands: "2/4/6",
  rules: ["Put code, HTML and SQL in listings. For algorithms use clear structured English, or a C# listing with a Python version that does the same job."],
  contexts: "school club, vet, sports centre, music festival, shop",
  units: [
    unit("Unit 1", "Digital Technology", "GCSE", [60, 90], "1,1,1,1,1,1|1,1,2,3|1,1,1,3|1,1,1,2,2|1,1,1,1,1,2,3|1,1,1,1,1,1,1,2|3,3,2,1,1|6|3,2,3,10|4,2,1,1,1,1,1", {
      "Digital data": "Units, data types, bitmap and vector images, sound, buffering, portability and compression.",
      Software: "System software, processing modes, utilities and antivirus.",
      "Database applications": "Tables, keys, relationships, validation, queries and big data.",
      "Spreadsheet applications": "Formulae, references, functions, templates, charts, macros and modelling.",
      "Computer hardware": "Processor, fetch-execute cycle, performance, devices, storage and memory.",
      "Network technologies": "Types, topologies, resources and communication methods.",
      "Cyberspace and security": "Threats, malware, protection and protocols.",
      "Cloud technology": "Meaning, uses, advantages and risks.",
      "Ethical, legal and environmental impact": "Relevant law, privacy, employment, health and safety.",
      "Digital applications": "Gaming, simulation, mobile, online banking and training.",
    }),
    unit("Unit 2", "Digital Authoring Concepts", "GCSE", [90, 120], "2,2,1|2,1,1,1,1,1,1|2,1,2,1,2,6|2,2,3,2,1|1,1,1,1,1,1,1,1|1,1,1,1,1,1,1,2,2|1,1,1,1,1,2,1,3,3|1,1,1,1,1,1,1,1,2,2|2,1,1,2,2|2,2,2,2|1,1,1,2,3,3|1,2,1,2,1,4", {
      "Designing solutions": "User requirements, storyboards, navigation, data dictionaries and wireframes.",
      "Digital development considerations": "Interfaces, accessibility and cross-platform issues.",
      "Multimedia authoring": "Assets, HTML tags, scripts, optimisation and integration.",
      "Database development": "Relationships, queries, SELECT statements, reports, macros and mail merge.",
      Testing: "Test plans, approaches and test data.",
      Evaluation: "Judging against requirements, robustness and efficiency.",
    }),
    unit("Unit 4", "Digital Development Concepts", "GCSE", [90, 120], "1,1,1,1,1,1,1,1,1,1|2,1,3,1,1,1|1,1,7,4|1,2,2,4,9,4|1,1,1,1,4|2,3,3,3,2,3|6|1,1,1,8,4|2,2,2,2,2|2,2,1,2,4", {
      "Contemporary software development": "Procedural and object oriented; editors, translation and debugging features.",
      "Digital data": "Binary, denary and hexadecimal; addition; ASCII and Unicode; truth tables.",
      "Digital design principles": "Decomposition, pattern, abstraction; algorithms, flowcharts and dry runs.",
      "Programming constructs": "Variables, selection, loops, arrays, strings, functions and files.",
      "Sorting and searching": "Bubble and insertion sort; linear and binary search with traces.",
      "Error handling": "Validation, syntax, logic and run-time errors.",
      "Testing and evaluation": "White box, black box, valid, invalid and extreme data; evaluating solutions.",
    }, { tasks: "Include a trace table and a short algorithm for pupils to write." }),
  ],
});

export const GCSE_TECHNOLOGY_DESIGN = subject({
  id: "ccea-gcse-technology-and-design",
  name: "Technology and Design",
  qualification: "CCEA GCSE Technology and Design",
  style: "applied",
  objectives: APPLIED_OBJECTIVES,
  commands: COMMANDS,
  bands: "2/4/6 2/4/6/8/10",
  pointMarked: [20],
  units: [
    unit("Unit 1", "Technology and Design Core Content", "GCSE", [90, 100], "8,1,1,1,1,1,2|1,1,1,1,4|3,2,2,2|5,2,2|3,1,1,3,1,1,1,1|11,1,1,1,1,1,1|1,2,2,4,2|2,1,1,2,3,10", {
      "Design and communication": "Process stages, sketches, models, CAD and ergonomics.",
      Materials: "Plastics, woods, metals and alloys; properties, uses and heat treatment.",
      "Tools and processes": "Marking out, cutting, drilling, shaping, forming, tolerances.",
      "Joining and finishing": "Adhesives, joints, fixings, soldering, welding and finishes.",
      "Production, CAD and CAM": "Moulds, jigs, templates, digital manufacture and safety.",
      "Smart materials": "Examples, behaviour and uses.",
      "Electronic control systems": "Components, Ohm's law, resistors, potential dividers, transistors, thyristors and switches.",
      "Mechanical control systems": "Motion, levers, gears, belts, cams and gear ratio.",
      "Pneumatic systems and control": "Cylinders, 3/2 valves, AND and OR circuits and flow control.",
      "Computer control systems": "Input, process, output and flowcharts.",
    }, { tasks: DESCRIBED }),
    unit("Unit 2 Option A", "Electronic and Microelectronic Control Systems", "GCSE", [90, 100], "2,2,2,2,2,4,1,2,3,3,4,5|2,2,2,2,1,1,1,3,10|2,1,1,2,1,8|3,5,10,5,6", {
      "Electronic concepts": "Ohm's law, capacitors, units, multimeters and circuit boards.",
      "Resistors and potential dividers": "Series, parallel, tolerance, preferred values and output voltage.",
      "Transistors, thyristors, diodes and relays": "Function, uses and circuit operation.",
      "Inputs and outputs": "Sensors, switches, analogue and digital, output devices.",
      "Timers and time constants": "555 astable and monostable; period and frequency.",
      "Digital signals and microcontrollers": "Binary, PICs, flowcharts and amplification.",
      Robotics: "Uses, reasons and control.",
    }, { tasks: DESCRIBED }),
    unit("Unit 2 Option B", "Mechanical and Pneumatic Control Systems", "GCSE", [90, 100], "10,1,2,3,2,1,1|3,3,2,1,3,2,3|1,2,2,3,3,4|1,1,1,2,3|1,1,3,4,5,6|9,3,8", {
      "Mechanical concepts": "Mechanical advantage, velocity ratio and efficiency.",
      "Gears and transmission": "Simple and compound trains, worm, bevel, rack; belts and chains.",
      "Conversion of motion": "Cams, crank and slider, ratchet and screw.",
      "Levers and linkages": "Moments of forces; lever classes; reverse-motion and other linkages.",
      "Pneumatic principles": "Force, pressure and area; double-acting cylinders.",
      "Pneumatic circuits": "Valves, actuators, flow control, delay and reciprocation.",
      Robotics: "Uses, reasons and control.",
    }, { tasks: DESCRIBED }),
    unit("Unit 2 Option C", "Product Design", "GCSE", [90, 100], "5,3,1,1,2|1,4,2,1,1,1|1,2,1,5,2|2,1,2,1,2|1,2,4,10|6,3|2,3,2,2,2,2|20", {
      "Design and innovation": "Process, roles, product analysis and idea generation.",
      "Ergonomics, form and function": "Anthropometrics, aesthetics and named designers.",
      "Scale and planning of production": "Jobbing, batch, mass and continuous; just in time; costing.",
      "Manufacturing processes": "Moulding, casting, computerised manufacture and robots.",
      "Materials and joining": "Selection, supply forms, joints and composites.",
      "Market influences": "Research, demand, life cycle and global production.",
      "Safety and sustainability": "Risk, standards, energy and recycling.",
    }, { tasks: DESCRIBED }),
  ],
});

export const GCSE_ENGINEERING = subject({
  id: "ccea-gcse-engineering-and-manufacturing",
  name: "Engineering and Manufacturing",
  qualification: "CCEA GCSE Engineering and Manufacturing",
  style: "applied",
  objectives: APPLIED_OBJECTIVES,
  commands: COMMANDS,
  bands: "3/5/8/10 3/6/9/12",
  units: [
    unit("Unit 3", "Materials, Processes and Systems", "GCSE", [120, 100], "1,1,4,1,1|1,1,1,1,1,1,1,1|2,4,4|4,4,4|10|4,1,1,1,1,2|2,3,1,1,1,1|2,1,1,2,2|4,1,1,1,1,1|1,1,2,2,2,1,1,1,1,1,3", {
      "Material properties": "Mechanical properties; stress, strain, Young's modulus and load-extension data.",
      "Types of materials": "Metals, polymers, woods, composites and smart materials.",
      "Changing and finishing materials": "Alloying, cold working and surface finishes.",
      "Choosing materials and waste": "Cost, form, density, availability, disposal and recycling.",
      "Production methods and costs": "Assembly line, batch, mass and just in time; direct and indirect cost.",
      "Technology and robotics": "CAD, CAM, CIM, CAE, CNC and robots.",
      "Electronic and mechanical systems": "Components, mechatronics, gears, levers and moments.",
      "Pneumatic systems": "Valves, cylinders, reservoirs and uses.",
      "New and emerging technologies": "Impact on workforce, efficiency, environment and safety.",
    }, { format: "The live paper uses pre-release material in Section A; this one prints a short original product profile.", sources: [1, 1, "an original profile of a manufactured product and factory, 150 to 250 words"], tasks: DESCRIBED }),
  ],
});

export const GCSE_CONSTRUCTION = subject({
  id: "ccea-gcse-construction",
  name: "Construction and the Built Environment",
  qualification: "CCEA GCSE Construction and the Built Environment",
  style: "applied",
  objectives: APPLIED_OBJECTIVES,
  commands: COMMANDS,
  bands: "4/7/10",
  pointMarked: [12],
  units: [
    unit("Unit 1", "Introduction to the Built Environment", "GCSE", [60, 80], "3,3,3|1,2,1,2,1,2,1,2|4,1,1,1,1,1,1,1,1,1,1|8|1,1,3,3,3,3|1,2,1,2,1,2,2|2,10", {
      "Stages of a building project": "From strategic definition to use.", "Types of buildings": "Low-rise types and domestic dwellings.", "Materials and finishes": "Main materials, properties, functions and advantages.", "Structural forms": "Cellular, rectangular, portal and timber frame; stability.", "Employment in construction": "Technical, professional and craft roles.", "Resource considerations": "Supply, cost, planning, labour and environment.", "Health and safety": "Duties, risk, signs, protective equipment and law.",
    }, { tasks: DESCRIBED }),
    unit("Unit 2", "Sustainable Construction", "GCSE", [90, 120], "1,1,1,7,2|2,2,4,3,1,1|4,3,1,1,1,1,1,1,12|2,2,2,2|8,4,10|2,2,6|10|2,2,2,4|10", {
      "Technical skills and drawings": "Cutting lists, costs, dimensions and scale from supplied data.", "Sustainable construction": "Impacts, planning permission and environmental protection.", "Renewable energy": "Heat pumps, wind, solar and biomass evaluated.", "Reducing environmental impact": "Quarrying, recycling and waste.", "Foundations and walls": "Strip and pile foundations, cavity walls, damp proofing and insulation.", "Floors, roofs, doors, windows and stairs": "Types, parts and selection.", Retrofit: "Improving existing buildings.",
    }, { sources: [0, 1, "an original description of a simple house with a table of dimensions and materials"], tasks: DESCRIBED }),
  ],
});

export const GCSE_MOTOR_VEHICLE = subject({
  id: "ccea-gcse-motor-vehicle",
  name: "Motor Vehicle and Road User Studies",
  qualification: "CCEA GCSE Motor Vehicle and Road User Studies",
  style: "applied",
  objectives: ["AO1: recall, select and communicate knowledge and understanding", "AO2: analyse and evaluate information and draw conclusions"],
  commands: COMMANDS,
  bands: "3/7/10",
  rules: ["Use Northern Ireland road law and the Highway Code. Avoid limits, fees or penalties that may have changed unless certain."],
  units: [
    unit("Unit 1", "Motor Vehicle and Road User Theory", "GCSE", [105, 160], "1,1,1,1,1,1,1,1,1,1|1,1,1,1,1,1,1,1,1,1|1,1,1,1,1,1,1,1,1,1|1,1,1,1,1,1,1,1,1,1|1,1,1,1,1,1,1,1,1,1|1,1,1,1,1,1,1,1,1,1|1,1,1,1,1,1,1,1,1,1|2,2,2,2,2|3,1,3,3|4,3,3|2,2,2,2,2|2,2,2,2,2|2,2,2,2,2|3,3,4|10|10", {
      "Vehicle control and road user behaviour": "Highway Code, signs, signals, weather, night driving and fitness to drive.", "Causes and prevention of collisions": "Causes, enforcement, engineering and safety features.", "Motor insurance": "Cover types, influences, terms and claims.", "Documents and vehicle law": "Licence, test, registration, tax, tyres, seat belts and helmets.", "Road transport and society": "Road development, vehicles and landmark motoring laws.", "Pollution and the environment": "Exhaust gases, noise and efforts to reduce them.", "Motoring mathematics": "Buying, standing and running costs, fuel use, speed and stopping distance.", "Collision procedures": "Safety kit, protecting the scene and first aid priorities.", "Engine and fuel systems": "Four-stroke and two-stroke cycles, lubrication, fuel and exhaust.", "Electrical, cooling and transmission": "Components, purposes, clutch, gearbox and gear ratio.", "Brakes, steering, suspension and tyres": "Components, ABS, checks and wear.",
    }, { tasks: "Group the [1] recall items into sets on one theme, with about half as multiple choice." }),
  ],
});
