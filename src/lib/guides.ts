export type CommandWord = { word: string; marks: string; asks: string; good: string; trap: string };

export const COMMAND_WORDS: CommandWord[] = [
  {
    word: "State or identify",
    marks: "1 to 2 marks",
    asks: "Recall a fact, term or feature. No explanation is needed.",
    good: "State one non-financial objective a social enterprise might have. Answer: to create jobs for people in the local area.",
    trap: "Writing a paragraph. The marks are for the point, so move on quickly.",
  },
  {
    word: "Explain",
    marks: "2 to 6 marks",
    asks: "Show what something means or why it happens, then link it to the business in the case study.",
    good: "Explain one benefit of flow production for the business. A good answer defines flow production, gives a benefit such as lower unit costs, and shows why that matters for this business, for example because it sells high volumes to supermarkets.",
    trap: "Defining the term but never mentioning the business. Application to the case usually carries half the marks.",
  },
  {
    word: "Calculate",
    marks: "2 to 6 marks",
    asks: "Work out a figure from data in the case study. Method marks are available, so show working.",
    good: "Calculate the margin of safety. Answer: actual output 9,000 minus break-even output 6,500 equals 2,500 units, with the working shown.",
    trap: "Writing only the final figure. A slip with no working scores nothing, but a slip with correct working can still earn most of the marks.",
  },
  {
    word: "Analyse",
    marks: "8 to 10 marks",
    asks: "Break an issue into causes and effects and follow each chain of reasoning through to its impact on the business. The question usually says how many points are wanted.",
    good: "Analyse two effects of a rise in interest rates on the business. A good answer takes each effect, such as higher loan repayments, and builds a chain: repayments rise, so cash flow tightens, so planned investment in new machinery may be delayed.",
    trap: "Listing more points than asked for with no development, or adding a judgement. Analysis questions reward depth, not breadth.",
  },
  {
    word: "Evaluate",
    marks: "15 to 25 marks",
    asks: "Weigh up both sides using evidence from the case, then reach a supported judgement. These questions carry most of the evaluation marks and often assess quality of written communication.",
    good: "Evaluate whether the business should open a second site. A good answer analyses the case for and against using the figures given, then judges which is stronger and why, saying what the decision depends on.",
    trap: "Sitting on the fence or tacking a one-line conclusion onto a one-sided answer. The judgement must follow from the argument.",
  },
];

export type Level = { level: string; summary: string };

export const LEVELS: Level[] = [
  { level: "Level 1", summary: "Limited knowledge. Points are stated or listed with little or no link to the business in the case." },
  { level: "Level 2", summary: "Some knowledge, applied to the case. Some analysis, but chains of reasoning are short or one-sided." },
  { level: "Level 3", summary: "Good knowledge, well applied, with developed analysis. For evaluation questions, a judgement is reached but may be only partly supported." },
  { level: "Level 4", summary: "Used on the longest evaluation questions. Balanced analysis and a clear, justified judgement that follows from the argument." },
];

export const LEVEL_BANDS: { marks: number; bands: string }[] = [
  { marks: 8, bands: "Three levels: 1–3, 4–6, 7–8" },
  { marks: 10, bands: "Three levels: 1–3, 4–7, 8–10" },
  { marks: 15, bands: "Three levels: 1–5, 6–10, 11–15" },
  { marks: 18, bands: "Four levels: 1–5, 6–9, 10–13, 14–18" },
  { marks: 20, bands: "Four levels: 1–5, 6–10, 11–15, 16–20" },
  { marks: 25, bands: "Four levels: 1–7, 8–13, 14–19, 20–25" },
];

export type TopicGuide = {
  slug: string;
  topic: string;
  summary: string;
  terms: [string, string][];
  examiners: string[];
  mistakes: string[];
  practice: { q: string; marks: number }[];
};

export const AS1_GUIDES: TopicGuide[] = [
  {
    slug: "enterprise-and-entrepreneurship",
    topic: "Enterprise and entrepreneurship",
    summary:
      "Why people start businesses, the qualities that help them succeed and the resources every business needs. Questions often ask about a named founder in the case study.",
    terms: [
      ["Enterprise", "Taking the initiative to start or develop a business, accepting the risk involved."],
      ["Entrepreneur", "A person who organises the factors of production and takes the risk of starting a business."],
      ["Factors of production", "Land, labour, capital and enterprise: the resources needed to produce goods and services."],
      ["Risk", "The chance that the business will fail and the entrepreneur will lose the money and time invested."],
      ["Opportunity cost", "The next best alternative given up, such as a salary from a secure job."],
    ],
    examiners: [
      "Motives and traits linked to evidence about the founder in the case, not a generic list.",
      "A clear distinction between financial motives, such as profit, and non-financial ones, such as independence.",
      "For longer answers, a judgement on which trait or motive matters most for this business and why.",
    ],
    mistakes: [
      "Listing traits such as 'hard-working' without showing how that trait helps this business.",
      "Confusing the entrepreneur, who takes the risk, with a manager, who may not.",
      "Forgetting that enterprise is itself a factor of production.",
    ],
    practice: [
      { q: "Explain one motive Ciarán may have had for starting his own joinery business.", marks: 4 },
      { q: "Analyse two traits that may help an entrepreneur succeed in a competitive market.", marks: 8 },
      { q: "Evaluate whether risk-taking is the most important quality for an entrepreneur.", marks: 18 },
    ],
  },
  {
    slug: "central-purpose-of-business-activity",
    topic: "Central purpose of business activity",
    summary:
      "Businesses exist to add value: to turn inputs into outputs that customers will pay more for. This topic covers how value is added and how businesses gain an advantage over rivals.",
    terms: [
      ["Adding value", "The difference between the price a customer pays and the cost of the bought-in materials used."],
      ["Competitive advantage", "Something that lets a business outperform its rivals, such as lower costs or a better product."],
      ["Cost advantage", "Producing at lower cost than competitors, allowing lower prices or higher margins."],
      ["Differentiation advantage", "Offering something customers see as different or better, so they will pay more."],
    ],
    examiners: [
      "Specific ways this business adds value, such as branding, convenience, design or quality.",
      "Recognising that cost and differentiation advantages usually suit different kinds of business.",
      "Analysis of whether an advantage can last once competitors copy it.",
    ],
    mistakes: [
      "Treating added value as the same as profit. Added value is before other costs such as wages and rent.",
      "Claiming a business can easily have both the lowest costs and the most premium product.",
      "Giving examples that don't fit the business in the case.",
    ],
    practice: [
      { q: "Explain one way a farm shop could add value to the vegetables it grows.", marks: 4 },
      { q: "Analyse three ways a small hotel could gain a competitive advantage.", marks: 10 },
      { q: "Evaluate whether a cost advantage or a differentiation advantage would suit a new clothing brand better.", marks: 18 },
    ],
  },
  {
    slug: "markets-and-market-forces",
    topic: "Markets and market forces",
    summary:
      "How markets work, from mass and niche markets to the demand and supply forces that set prices. Questions often give a change in conditions and ask for its effect.",
    terms: [
      ["Mass market", "A large market where products appeal to most customers."],
      ["Niche market", "A small, specialised part of a larger market."],
      ["Market share", "One business's sales as a percentage of total sales in the market."],
      ["Demand", "The quantity customers are willing and able to buy at each price."],
      ["Supply", "The quantity producers are willing and able to sell at each price."],
      ["Equilibrium price", "The price at which demand equals supply."],
    ],
    examiners: [
      "Correct direction of shifts in demand or supply and their effect on price and quantity.",
      "Accurate market share calculations with working shown.",
      "Clear links between the type of market and the business's strategy.",
    ],
    mistakes: [
      "Confusing a movement along a demand curve, caused by price, with a shift of the curve, caused by other factors.",
      "Assuming a niche market is always more profitable.",
      "Calculating market share using the wrong total.",
    ],
    practice: [
      { q: "A business sold £1.2 million of a product in a market worth £8 million. Calculate its market share.", marks: 2 },
      { q: "Analyse two effects on a local coffee roaster of a rise in the world price of coffee beans.", marks: 8 },
      { q: "Evaluate whether a craft brewery should move from a niche market into the mass market.", marks: 18 },
    ],
  },
  {
    slug: "quality-management",
    topic: "Quality management",
    summary:
      "What quality means and the different ways businesses try to achieve it, from inspecting finished goods to building quality into every stage.",
    terms: [
      ["Quality control", "Checking products, often at the end of production, to find and remove faults."],
      ["Quality assurance", "Setting standards at every stage of production so that faults are prevented."],
      ["Total quality management (TQM)", "A culture in which every employee is responsible for quality."],
      ["ISO 9000", "An international standard showing a business has an effective quality management system."],
    ],
    examiners: [
      "A clear difference between detecting faults (control) and preventing them (assurance and TQM).",
      "Costs as well as benefits, such as training time and staff resistance to TQM.",
      "Judgements linked to the type of product and the size of the business.",
    ],
    mistakes: [
      "Using quality control and quality assurance as if they mean the same thing.",
      "Saying ISO 9000 guarantees a quality product. It certifies the system, not the product.",
      "Ignoring how long TQM takes to introduce.",
    ],
    practice: [
      { q: "Explain one benefit to a business of gaining ISO 9000.", marks: 4 },
      { q: "Analyse two drawbacks of relying on quality control at the end of production.", marks: 8 },
      { q: "Evaluate whether an engineering firm should introduce total quality management.", marks: 18 },
    ],
  },
  {
    slug: "productivity-and-investment",
    topic: "Productivity and investment",
    summary:
      "Methods of production, what affects how much each worker produces, and why businesses invest in machinery, innovation and research.",
    terms: [
      ["Productivity", "Output per worker, or per unit of input, over a period of time."],
      ["Job, batch and flow production", "One-off items, groups of identical items, and continuous production of identical items."],
      ["Lean production", "Methods that reduce waste of time, materials and space, such as just-in-time."],
      ["Investment", "Spending on capital goods, such as machinery, to increase future output."],
      ["Research and development", "Work to create new products or improve processes."],
    ],
    examiners: [
      "Correct productivity calculations and an explanation of what the change means.",
      "Production methods matched to the product and the size of the market.",
      "Balanced analysis of investment, including cost, risk and the effect on staff.",
    ],
    mistakes: [
      "Confusing productivity with total output. More output from more workers is not higher productivity.",
      "Assuming new machinery always raises productivity straight away.",
      "Ignoring the effect of automation on staff motivation.",
    ],
    practice: [
      { q: "A factory's output rose from 12,000 to 13,200 units while staff numbers stayed at 40. Calculate the percentage change in productivity.", marks: 4 },
      { q: "Analyse two benefits of batch production for a bakery supplying local shops.", marks: 8 },
      { q: "Evaluate whether a furniture maker should invest in automated cutting machines.", marks: 18 },
    ],
  },
  {
    slug: "investing-in-people",
    topic: "Investing in people",
    summary:
      "How businesses recruit, select, train and plan for the staff they will need, and why investing in people can pay off.",
    terms: [
      ["Internal recruitment", "Filling a vacancy with someone who already works for the business."],
      ["External recruitment", "Filling a vacancy with someone from outside the business."],
      ["Induction", "Training that introduces new staff to the business, its people and its rules."],
      ["On-the-job training", "Training while doing the job, often by watching and working with experienced staff."],
      ["Off-the-job training", "Training away from the workplace, such as a college course."],
      ["Succession planning", "Preparing staff to fill key roles when current post-holders leave."],
    ],
    examiners: [
      "Methods matched to the job in the case, such as a senior role or a seasonal one.",
      "Costs and benefits of each method, not just benefits.",
      "Links from training to productivity, quality and staff retention.",
    ],
    mistakes: [
      "Describing every recruitment and selection method instead of those that suit the case.",
      "Forgetting that internal recruitment leaves another vacancy to fill.",
      "Treating training only as a cost rather than an investment.",
    ],
    practice: [
      { q: "Explain one benefit of induction training for a new care assistant.", marks: 4 },
      { q: "Analyse two drawbacks of recruiting a new manager from outside the business.", marks: 8 },
      { q: "Evaluate whether a growing software firm should spend more on off-the-job training.", marks: 18 },
    ],
  },
  {
    slug: "motivation",
    topic: "Motivation",
    summary:
      "Why people work harder or less hard, the theories that explain it, and the financial and non-financial methods businesses use.",
    terms: [
      ["Motivation", "The reasons that make a person want to work hard and well."],
      ["Taylor", "Workers are motivated mainly by money, so pay should be linked to output, such as piece rate."],
      ["Maslow", "Needs form a hierarchy from physical needs up to self-actualisation; once a need is met, the next motivates."],
      ["Herzberg", "Hygiene factors, such as pay, prevent dissatisfaction; motivators, such as recognition and responsibility, motivate."],
      ["Job enrichment", "Giving workers more responsibility and more challenging tasks."],
    ],
    examiners: [
      "The right theory used accurately and applied to the staff in the case.",
      "Methods judged against the evidence, such as what exit interviews or staff surveys say.",
      "Recognition that different staff may be motivated by different things.",
    ],
    mistakes: [
      "Saying Herzberg thought pay doesn't matter. Pay is a hygiene factor: poor pay causes dissatisfaction.",
      "Describing a theory in full without applying it to the business.",
      "Assuming a bonus will work when the case shows money isn't the problem.",
    ],
    practice: [
      { q: "Explain one non-financial method a hotel could use to motivate reception staff.", marks: 4 },
      { q: "Using Maslow's hierarchy of needs, analyse three ways a call centre could improve staff motivation.", marks: 10 },
      { q: "Evaluate whether profit sharing would improve motivation at a manufacturing business.", marks: 18 },
    ],
  },
  {
    slug: "principles-of-management-and-leadership",
    topic: "Principles of management and leadership",
    summary:
      "The main leadership styles, when each works best, and their effect on staff motivation and performance.",
    terms: [
      ["Authoritarian (autocratic)", "The leader makes decisions alone and closely controls staff."],
      ["Paternalistic", "The leader decides, but in what they believe are the staff's best interests, and may consult."],
      ["Democratic", "The leader involves staff in decisions."],
      ["Laissez-faire", "The leader sets broad goals and leaves staff to make most decisions."],
    ],
    examiners: [
      "Evidence from the case used to identify the style, such as how decisions are made.",
      "Effects of the style on motivation, staff turnover and decision speed.",
      "Judgements that recognise the best style depends on the staff, the task and the situation.",
    ],
    mistakes: [
      "Treating democratic leadership as always best. In a crisis, quick decisions may matter more.",
      "Confusing laissez-faire with having no leader at all.",
      "Naming the style without explaining how it affects staff.",
    ],
    practice: [
      { q: "Explain one feature of a paternalistic leadership style.", marks: 4 },
      { q: "Analyse two effects of a laissez-faire leadership style on a team of designers.", marks: 8 },
      { q: "Evaluate whether a new manager of a struggling restaurant should adopt a democratic leadership style.", marks: 18 },
    ],
  },
];

export function guideBySlug(slug: string) {
  return AS1_GUIDES.find((g) => g.slug === slug);
}

export function guideForTopic(topic: string) {
  return AS1_GUIDES.find((g) => g.topic === topic);
}
