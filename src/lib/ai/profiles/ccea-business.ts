import type { ExamProfile, Tariff } from "./types";

const AS_TARIFFS: Tariff[] = [
  { marks: 4, command: "Explain", pattern: "one term or idea, using an example from the case study", ao: { ao1: 2, ao2: 2, ao3: 0, ao4: 0 } },
  { marks: 8, command: "Analyse", pattern: "exactly two ways, reasons or factors", ao: { ao1: 2, ao2: 2, ao3: 4, ao4: 0 } },
  { marks: 10, command: "Analyse", pattern: "exactly three features, benefits or factors", ao: { ao1: 3, ao2: 3, ao3: 4, ao4: 0 } },
  { marks: 18, command: "Evaluate", pattern: "a decision, method or strategy the business has taken or is considering", ao: { ao1: 3, ao2: 3, ao3: 3, ao4: 9 } },
];

const A2_TARIFFS: Tariff[] = [
  { marks: 4, command: "Explain", pattern: "one term or effect, applied to the business", ao: { ao1: 2, ao2: 2, ao3: 0, ao4: 0 } },
  { marks: 6, command: "Explain", pattern: "two points, or the main issues, applied to the business", ao: { ao1: 3, ao2: 3, ao3: 0, ao4: 0 } },
  { marks: 9, command: "Analyse", pattern: "two or three outcomes, reasons or ways, with the number stated", ao: { ao1: 3, ao2: 3, ao3: 3, ao4: 0 } },
  { marks: 15, command: "Evaluate", pattern: "one decision, source of finance or policy, ending in a judgement", ao: { ao1: 3, ao2: 4, ao3: 4, ao4: 4 } },
  { marks: 20, command: "Evaluate", pattern: "a strategy, model or external influence, with a supported judgement", ao: { ao1: 3, ao2: 4, ao3: 5, ao4: 8 } },
  { marks: 25, command: "Evaluate", pattern: "performance or a major decision, using the data given", ao: { ao1: 4, ao2: 6, ao3: 6, ao4: 9 } },
];

export const CCEA_BUSINESS: ExamProfile = {
  qualification: "CCEA GCE Business Studies",
  commandWords: [
    { word: "State or Identify", use: "1 to 2 marks. Recall only. Use in quizzes, not in mock papers." },
    { word: "Explain", use: "2 to 6 marks. Show what something means or why it happens, then tie it to the business." },
    { word: "Calculate", use: "2 to 6 marks. Every figure needed is in the case study or its table. Ask for working and say how to round." },
    { word: "Analyse", use: "8 to 10 marks. Build chains of cause and effect. State how many points are wanted. Do not ask for a judgement." },
    { word: "Evaluate", use: "15 to 25 marks. Weigh both sides using the case, then reach a justified judgement." },
  ],
  objectives: [
    "AO1: knowledge of business terms, concepts, theories and models",
    "AO2: application of that knowledge to the business in the case study",
    "AO3: analysis of issues, showing causes, effects and influences",
    "AO4: evaluation of evidence to reach informed judgements and solutions",
  ],
  subjectRules: [
    "Set businesses in Northern Ireland most of the time, across varied industries, sizes and legal forms. Avoid defaulting to food producers, cafés and bakeries.",
    "Use sterling, UK law and UK institutions. Accounts use the terms income statement and statement of financial position.",
    "Name a theory or model only if it appears in the content listed for the chosen topics.",
  ],
  bands: {
    6: [2, 4, 6],
    8: [3, 6, 8],
    9: [3, 6, 9],
    10: [3, 7, 10],
    15: [5, 10, 15],
    18: [5, 9, 13, 18],
    20: [5, 10, 15, 20],
    25: [7, 13, 19, 25],
  },
  units: {
    "AS 1": {
      tariffs: AS_TARIFFS,
      blueprint: [
        { caseStudy: 0, parts: [4, 8, 10, 18] },
        { caseStudy: 1, parts: [4, 8, 10, 18] },
      ],
      caseStudies: "Two separate businesses, one for each question.",
      mockCaseWords: "250 to 350 words each",
      figures: "Figures are light: percentages, percentage changes, productivity per worker and simple pay calculations.",
      content: {
        "Enterprise and entrepreneurship": "Business enterprise; factors of production; motives for becoming an entrepreneur; traits of successful entrepreneurs, such as determination, innovation and calculated risk-taking.",
        "Central purpose of business activity": "Adding value and how it is achieved; cost advantage and differentiation advantage; ways to gain competitive advantage.",
        "Markets and market forces": "Consumer, capital goods and labour markets; mass and niche markets; market share and product differentiation; demand and supply, and simple demand and supply curves.",
        "Quality management": "Meaning of quality; total quality management, quality assurance, quality control and ISO 9000; the case for a quality policy; benefits and drawbacks of each approach.",
        "Productivity and investment": "Job, batch, flow, cell and lean production; productivity and what affects it; investment, innovation and research and development; centralised and decentralised, tall and flat structures; outsourcing.",
        "Investing in people": "Succession planning, skills audits and training needs; induction, on-the-job, off-the-job and continuing professional development; internal and external recruitment; selection, psychometric testing and appraisal; the effect of online technology.",
        Motivation: "Taylor, Maslow and Herzberg; monetary methods, such as time rate, piece rate, commission, profit sharing and performance-related pay; non-monetary methods, such as job enrichment, enlargement and rotation, empowerment, quality circles and teamwork.",
        "Principles of management and leadership": "Authoritarian, paternalistic, democratic and laissez-faire styles and their effect on staff motivation.",
      },
    },
    "AS 2": {
      tariffs: AS_TARIFFS,
      blueprint: [
        { caseStudy: 0, parts: [4, 8, 10, 18] },
        { caseStudy: 1, parts: [4, 8, 10, 18] },
      ],
      caseStudies: "Two separate businesses, one for each question.",
      mockCaseWords: "250 to 350 words each",
      figures: "Give the formula in the question when pupils must calculate a ratio. Break-even, contribution, margin of safety, elasticity, cash flow and budget figures suit this unit.",
      content: {
        "Spectrum of competition": "Market share, growth and size; market structures; factors that decide how competitive a market is; how competition affects a business.",
        "Market research": "Reasons for research; primary and secondary, qualitative and quantitative; questionnaires, interviews, observation, focus groups, consumer panels, test markets and loyalty cards; random, quota, stratified and cluster sampling.",
        "Marketing mix": "The seven Ps: product, price, promotion, place, people, processes and physical environment; skimming, penetration, value-based and cost-plus pricing; judging the mix against marketing objectives.",
        "Elasticity of demand": "Price and income elasticity of demand, their interpretation and their effect on revenue.",
        "Product life cycle": "Stages; extension strategies; a balanced product portfolio; effects on cash flow and revenue; how useful the model is.",
        "Market planning and strategy": "The marketing plan, including SWOT, objectives, positioning, strategies and budget; market segmentation; how useful a plan is.",
        "E-business and e-commerce": "Digital marketing, social media, mobile technology and mobile ticketing; benefits to businesses, such as global reach and lower transaction costs; benefits to consumers.",
        "Sources of finance": "Internal and external sources; debt and equity.",
        "Break-even analysis": "Break-even point, margin of safety, contribution and output for a target profit; break-even charts; effects of changes in price or costs; how useful the technique is.",
        "Cash flow": "Cash and profit; cash flow forecasts; controlling and improving cash flow, with short-term and long-term consequences.",
        Budgeting: "Fixed and flexible budgets; the role of budgets in decisions; difficulties in preparing budgets; benefits and drawbacks.",
      },
    },
    "A2 1": {
      tariffs: A2_TARIFFS,
      blueprint: [
        { caseStudy: 0, parts: [4, 6] },
        { caseStudy: 0, parts: [15] },
        { caseStudy: 0, parts: [20] },
        { caseStudy: 0, parts: [20] },
        { caseStudy: 0, parts: [25] },
      ],
      caseStudies: "One extended case study that every question draws on.",
      mockCaseWords: "750 to 950 words",
      figures: "Do not give formulae. Include comparative accounts, ratios or investment figures covering at least two years or two options when the chosen topics allow it.",
      content: {
        "Business objectives": "Mission statements, aims and objectives; survival, growth, profitability and non-financial objectives; internal and external influences; short-term and long-term objectives, and conflicts between them.",
        "Organisational culture": "Why culture matters; Handy's model; Hofstede's Multi-Focus Model; what influences culture and how it changes.",
        Communication: "Channels and how to choose them; barriers; the effect of technology on communication.",
        "Economies and diseconomies of scale": "Internal and external economies and diseconomies; what growth means for investment and productivity.",
        "Business strategy and planning": "Business plans; SWOT and PESTEL; Ansoff and Boston matrices; Porter's generic strategies; Bowman's Strategy Clock; Kaplan and Norton's Balanced Scorecard; Elkington's Triple Bottom Line; key performance indicators; decision trees; risk management and contingency planning.",
        "Company accounts": "Cash and profit; reading published accounts over time and against competitors; gross and net profit percentages, ROCE, current ratio, gearing, earnings per share and return on equity; limits of accounts and ratios.",
        "Investment appraisal": "Reasons for appraisal; payback and net present value; advantages and limits of each; qualitative factors. Supply discount factors for net present value.",
      },
    },
    "A2 2": {
      tariffs: A2_TARIFFS,
      blueprint: [
        { caseStudy: 0, parts: [6] },
        { caseStudy: 0, parts: [9] },
        { caseStudy: 0, parts: [15] },
        { caseStudy: 0, parts: [20] },
        { caseStudy: 0, parts: [20] },
        { caseStudy: 0, parts: [20] },
      ],
      caseStudies: "One case study with data that every question draws on.",
      mockCaseWords: "750 to 950 words",
      figures: "Do not give formulae. Include business or economic data that pupils must interpret, such as sales by market, costs, exchange rates or interest rates.",
      content: {
        "Macroeconomic framework": "Mixed economies, including social enterprise and the voluntary sector; business cycles; business confidence.",
        "Government policies": "Objectives: growth, sustainable development, inflation, employment and the balance of payments; instruments: direct and indirect taxes, government spending, interest rates and exchange rates; effects on business and responses to them.",
        Globalisation: "Reasons for trading globally; global strategies; foreign direct investment and the Bartlett and Ghoshal model; franchising, joint ventures, licensing and direct investment; global marketing, regulation and support for exporters; global business data.",
        "Business ethics and organisational culture": "Ethical responsibilities; ethical codes; the effect of ethics on culture; ethics as a source of competitive advantage.",
        "Organisational design": "Organisational structures; chain of command; span of control; de-layering; problems with each.",
        "Monopolies, mergers, takeovers and restrictive practices": "Monopolies; horizontal and vertical mergers; hostile and friendly takeovers; market regulation and the Competition and Markets Authority, Ofcom and Ofwat; effects on business and consumers.",
        Change: "Types and causes of change; managing information; Lewin's Force Field Analysis; resistance to change and Kotter and Schlesinger's strategies for overcoming it.",
      },
    },
  },
};
