import { subject, unit, type Topics } from "../define";

const KNOWLEDGE = [
  "AO1: recall, select and communicate knowledge and understanding of concepts, issues and terminology",
  "AO2: apply knowledge, understanding and skills in a range of contexts",
  "AO3: analyse and evaluate information, sources, arguments and evidence, making reasoned judgements",
];
const COMMANDS = "Name, State, Give, Identify, Complete, Define, Describe, Explain, Suggest, Compare, Analyse, Evaluate, Discuss, Assess, Outline, Calculate, Write, Recommend, Justify, List, Match, Which, What, Why, How, Using, Do, Is, To";

export const GCSE_BUSINESS = subject({
  id: "ccea-gcse-business-studies",
  name: "Business Studies",
  qualification: "CCEA GCSE Business Studies",
  style: "applied",
  objectives: KNOWLEDGE,
  commands: COMMANDS,
  bands: "2/4/6 2/5/7 3/6/8",
  rules: [
    "Use invented small and medium businesses in Northern Ireland with believable prices and costs. Use current terms: income statement, statement of financial position, inventory, non-current assets.",
    "A [4] explain part usually asks for two points, each stated and developed for 2 marks. [6], [7] and [8] parts need reasoning about the business in the source, in three levels. Only Evaluate parts need a judgement.",
    "Show the working for every figure in the guidance and award marks for method. Supply formulae for ratios.",
  ],
  contexts: "bakery, bike repair shop, clothing brand, garden furniture maker, dog groomer, café, printing firm, farm shop, gym, toy maker, mobile app firm, furniture restorer",
  units: [
    unit("Unit 1", "Starting a Business", "GCSE", [90, 90], "2,4,1,4,3,2,3,4,7|2,1,1,4,2,6,6,8|2,2,2,2,1,1,1,1,3,5,1,1,8", {
      Entrepreneurs: "Meaning and characteristics of an entrepreneur; reasons government encourages enterprise; risks and rewards.",
      "Business resources": "Land, labour, capital and enterprise; how different businesses combine them.",
      "Business ownership": "Reasons for starting; sizes of business; sole trader, partnership, franchise, private and public limited company compared; liability, control, finance and profit sharing.",
      "Public sector and social enterprise": "Purpose of public sector organisations compared with private; economic, social and environmental aims of a social enterprise.",
      "Business location": "Raw materials, market, land, government influence, labour, communication, transport and parking.",
      "Aims and objectives": "Survival, profit, growth, image, environment and social responsibility; why aims change; ethical issues.",
      Stakeholders: "Owners, directors, managers, employees, consumers, lenders, pressure groups, unions and community; their aims and conflicts.",
      "Market research": "Purpose of marketing; primary and secondary methods; segmentation; reading survey results given in tables.",
      Price: "Skimming, penetration and competitor-based pricing; influences on price; simple demand information; choosing a policy.",
      Product: "Product life cycle and extension strategies; consumer rights law.",
      Promotion: "Advertising, sales promotion, sponsorship and public relations; social media; legal limits and regulators.",
      Place: "Traditional, modern and direct channels; choosing a channel.",
      "Competition and customer service": "Responses to rivals; effect of competition; ways to give good service and why it matters.",
      "International business": "Benefits and problems of trading abroad; adapting product, price, promotion and transport; global markets.",
      "E-business and m-business": "Meaning, uses, advantages and disadvantages for firms and customers.",
      "Types of production": "Primary, secondary and tertiary sectors and trends; job, batch, process and flow production; specialisation; choosing a method.",
      "Inventory control and technology": "Minimum level, batch control, first in first out and just in time; effect of technology.",
      "Quality assurance": "Meaning, common quality standards and reasons for seeking them.",
      "Health and safety": "Employer and employee rights and duties; role of the safety regulator.",
    }, { sources: [3, 3, "one short original business profile for each question, of 60 to 150 words, with a small table where the question uses data"], format: "Three compulsory questions of 30 marks, each on a different business.", tasks: "Each question starts with recall and short application and rises to one or two longer parts." }),
    unit("Unit 2", "Developing a Business", "GCSE", [90, 90], "2,2,2,2,2,2,4,4,1,4,5|1,1,1,1,2,1,1,4,6,4,8|4,1,4,2,1,1,2,3,3,2,3,4", {
      Recruitment: "Job description, person specification and contract; internal and external methods; social media; equality law and the Equality Commission for Northern Ireland.",
      Selection: "Application form, letter, CV, testing, interview and presentation evaluated; fairness, honesty and confidentiality.",
      Appraisal: "Reasons and benefits; observation, self-evaluation and interview.",
      Training: "Reasons; induction; on-the-job and off-the-job methods; benefits and costs.",
      Motivation: "Why it matters; pay-based methods such as bonus, commission, fringe benefits and profit sharing; job rotation, team working, quality circles and flexible working; job satisfaction.",
      "Business success and failure": "Signs of each, such as profit trends, cash flow, reviews, customer and employee turnover.",
      "Business growth": "Internal growth; takeovers, mergers and franchising; limits on growth; economies of scale; advantages, drawbacks and ethics; role of the competition regulator.",
      "Sources of finance": "Owner's investment, retained profit, sale of assets and debt collection; loan, overdraft, shares, leasing, hire purchase, mortgage, trade credit and grants; choosing a source.",
      "Cash flow forecasts": "Purpose and importance; completing missing figures; opening and closing balance; effects of poor forecasting and solutions.",
      "Financial statements": "Simple income statement with cost of sales, gross and net profit; statement of financial position with assets, liabilities and equity.",
      Ratios: "Gross and net profit percentage, inventory turnover, return on capital employed and working capital ratio, with formulae supplied; comparing years or firms.",
      "Break-even": "Fixed and variable costs; break-even by calculation and from figures; margin of safety; effect of changes; limits.",
    }, { sources: [3, 3, "one short original business profile for each question, with a cash flow, statement, break-even or staff table where needed"], format: "Three compulsory questions of 30 marks, each on a different business. One is largely finance.", tasks: "Set incomplete financial tables with lettered gaps. Break-even charts are given as tables of output, costs and revenue." }),
  ],
});

export const GCSE_BCS = subject({
  id: "ccea-gcse-business-and-communication-systems",
  name: "Business and Communication Systems",
  qualification: "CCEA GCSE Business and Communication Systems",
  style: "applied",
  objectives: KNOWLEDGE,
  commands: COMMANDS,
  bands: "3/6/8",
  contexts: "travel agent, letting agent, sports club, craft shop, online retailer",
  units: [
    unit("Unit 1", "Software Applications for Business", "GCSE", [0, 0], "", {
      "File management and common tasks": "Naming and organising files; formatting; headers; spell check.",
      "Word processing": "Letters, reports, posters and forms; tables; mail merge steps.",
      Spreadsheets: "SUM, AVERAGE, MAX, MIN, IF and COUNT; relative and absolute references; validation, sorting, filtering and choosing a chart.",
      Databases: "Data types; primary and foreign keys; relationships; validation; query criteria; forms and reports.",
      "Presentation software": "Master slides, navigation, transitions, notes and handouts.",
      "Web authoring and browsing": "Layout, hyperlinks, multimedia, navigation and advanced searching.",
      Email: "Attachments, priority, cc, bcc and distribution lists.",
    }, { format: "The live exam is taken on a computer. These are written questions on the same skills.", tasks: "Give spreadsheet or database extracts as tables and ask pupils to write formulae, criteria or steps." }),
    unit("Unit 2", "The Business Environment", "GCSE", [60, 75], "1,1,2,4,4,2,2,6,4|6,3,1,4,3,8|1,4,3,8,8", {
      "Business ownership": "Sole trader, partnership, private and public limited company; benefits and drawbacks.",
      Stakeholders: "Groups, interests and conflict.",
      Communication: "Reports, letters, agendas and minutes; social media, websites, intranet, video calls and email evaluated.",
      "Digital trading": "Benefits and drawbacks for business and customers.",
      "Recruitment and selection": "Internal and external methods; application form, CV, testing, interview and presentation; preparing for interview.",
      Training: "Reasons, benefits and methods, with a recommendation.",
      "Implications of digital technology": "Retraining, job loss and creation, teleworking; radio tags, GPS and contactless payment; security, cost and law.",
      "Market research": "Primary and secondary methods; effect of technology.",
      "Marketing mix": "Product life cycle; pricing methods; promotion; channels of distribution.",
    }, { sources: [1, 3, "short original business profiles of 50 to 120 words"], format: "Three compulsory questions." }),
  ],
});

export const GCSE_ECONOMICS = subject({
  id: "ccea-gcse-economics",
  name: "Economics",
  qualification: "CCEA GCSE Economics",
  style: "applied",
  objectives: KNOWLEDGE,
  commands: COMMANDS,
  bands: "2/4/6 2/5/8 3/6/9 3/6/10 5/10/15",
  rules: ["Label all invented economic data as illustrative. Describe demand, supply and possibility curves as data or ask pupils to draw them."],
  contexts: "food producer, bus company, housing market, coffee trade, local council, energy market",
  units: [
    unit("Paper 1", "Producing, Consuming and Managing the Economy", "GCSE", [105, 90], "2,2,2|2,2,2|4,4|4,4,4,8|4,3,3,3,3,4|6,9,15", {
      "Basic economic problem": "Scarcity, choice and opportunity cost; factors of production; possibility curves; economic systems; sectors.",
      Specialisation: "Division of labour, interdependence, costs and benefits; public and private sectors.",
      "Demand and supply": "Movements and shifts; equilibrium; price elasticity calculated and interpreted.",
      "Labour market": "Wages, minimum wage, trade unions and population change.",
      "Costs, revenue and profit": "Fixed, variable, total and average cost; break-even.",
      "Productivity and growth of firms": "Influences; integration; economies and diseconomies of scale.",
      Competition: "Price and non-price competition; monopoly; privatisation, regulation and the competition regulator.",
      "Market failure": "Externalities, merit, demerit and public goods; correction.",
      "Money and personal finance": "Functions of money; payments, borrowing, saving, insurance; interest; debt; financial services.",
      "Government objectives": "Growth, unemployment, inflation, exchange rate, current account and inequality; circular flow.",
      "Government policy": "Fiscal, monetary and supply-side policy; Bank of England; effectiveness.",
    }, { sources: [1, 2, "short original data or text extracts"], format: "Short questions, two data questions and one essay-style question chosen from three. Set one." }),
    unit("Paper 2", "The Global Economy and Data Response", "GCSE", [75, 60], "2,2,4,4,3,6,9|2,5,4,3,7,9", {
      "Balance of payments": "Contents, causes of deficit and policies.",
      Globalisation: "Causes, benefits and problems; moral and social issues.",
      Trade: "Benefits, changing patterns, protection methods and reasons; trade areas and the World Trade Organization.",
      "Exchange rates": "Determination, influences and effects; currency calculations.",
      Development: "Characteristics of developing countries; sustainability, aid, trade and international institutions.",
      "European Union": "Aims, single market, euro and effects on the UK economy, treated neutrally.",
      "Applying economic ideas": "Using ideas from the whole course on unfamiliar data and policy.",
    }, { sources: [2, 2, "one original extract of 150 to 300 words and data table for each question"], format: "Two compulsory data response questions." }),
  ],
});

export const GCSE_GEOGRAPHY = subject({
  id: "ccea-gcse-geography",
  name: "Geography",
  qualification: "CCEA GCSE Geography",
  style: "applied",
  objectives: KNOWLEDGE,
  commands: COMMANDS,
  bands: "1/3/4 2/4/5 2/4/6 2/5/7 2/5/8",
  rules: ["Give resources as tables or short text, never as an unseen map, photo or graph. Longer case study parts let pupils choose the place they studied: write 'With reference to a place you have studied'. Real place facts must be accurate."],
  units: [
    unit("Unit 1", "Understanding Our Natural World", "GCSE", [90, 100], "2,5,6,2,3,7|1,2,1,3,3,5,3,7|5,2,2,4,6,6|1,2,1,1,4,3,4,2,7", {
      "River environments": "Drainage basin stores and transfers; changes downstream; erosion, transport and deposition; waterfalls, meanders, floodplains and levees.",
      "River management": "Causes and effects of flooding; hard and soft engineering; a managed river case study.",
      "Coastal environments": "Constructive and destructive waves; processes; headlands, stacks, beaches and spits.",
      "Coastal management": "Reasons for defence; hard and soft methods; a case study.",
      "Measuring weather and climate": "Instruments and units; data sources; factors affecting climate.",
      "Weather systems": "Air masses, depressions and anticyclones; forecasts; impact of extreme weather with a case study.",
      "Plate tectonics and rocks": "Earth structure, convection currents, margins and landforms; igneous, sedimentary and metamorphic rock.",
      "Earthquakes and volcanoes": "Causes, consequences and response; volcano types; supervolcano effects.",
      "Map and data skills": "Grid references, scale, compass and describing patterns in supplied data.",
    }, { sources: [0, 4, "small data tables or short factual resources"], format: "Four compulsory questions of 25 marks, one on each theme." }),
    unit("Unit 2", "Living in Our World", "GCSE", [90, 100], "5,2,6,3,1,1,1,3,3|3,3,2,4,2,5,6|1,2,3,4,2,6,2,5|1,2,1,1,1,2,2,2,6,7", {
      "Population growth and structure": "Birth and death rates; demographic transition; aged and youth dependency.",
      Migration: "Push, pull and barriers; economic migrants and refugees; impacts and challenges.",
      "Changing urban areas": "Land use zones; inner city housing, traffic and cultural issues.",
      "Urbanisation and planning": "An urban planning scheme; growth and features of a shanty town.",
      "The development gap": "Social and economic indicators; factors hindering development.",
      "Tackling unequal development": "Appropriate technology, fair trade and globalisation.",
      "Human impact on the environment": "Greenhouse effect, carbon footprint and climate change impacts.",
      "Managing resources": "Waste hierarchy, renewable energy and international agreements.",
      "Sustainable tourism": "Responsible tourism and ecotourism, with a case study.",
    }, { sources: [0, 4, "small data tables or short factual resources"], format: "Four compulsory questions of 25 marks, one on each theme." }),
    unit("Unit 3", "Fieldwork", "GCSE", [60, 40], "2,4|2|6|1,3|8,3,6|5", {
      "Planning an enquiry": "Aim, hypotheses, risk assessment, primary and secondary sources.",
      "Fieldwork techniques": "Method, equipment, sampling and accurate recording.",
      "Processing and presenting data": "Tables, graph choice and construction from data.",
      "Analysing and concluding": "Patterns, links, anomalies and evidence for hypotheses.",
      "Evaluating fieldwork": "Limits, improvements and extending the study.",
    }, { format: "Questions are based on the pupil's own fieldwork, with a table and statement the pupil brings.", tasks: "Refer to 'your fieldwork'. The [8] part asks for a graph and the [6] part for analysis of the pupil's data. Do not invent their results." }),
  ],
});

const GERMANY: Topics = {
  "Germany: Hitler takes political control 1933–34": "Reichstag fire, March 1933 election, Enabling Act, Gleichschaltung, the SA threat, Night of the Long Knives and becoming Führer.",
  "Germany: control and opposition": "Himmler, SS, Gestapo, courts and camps; Goebbels, propaganda and censorship; support and opposition from churches and youth.",
  "Germany: workers": "Public works, conscription, rearmament, autarky; Labour Front, Strength Through Joy; success by 1939.",
  "Germany: women, the family and youth": "Policies on marriage, work and appearance; education and youth movements; impact and success.",
  "Germany: Jewish community and minorities": "Racial ideas, treatment of minorities, boycott, Nuremberg Laws, Kristallnacht and impact.",
  "Germany: Germany at war 1939–45": "Rationing, bombing, total war, labour; ghettos, Einsatzgruppen and the Final Solution; resistance.",
};
const USA: Topics = {
  "USA: minority groups": "Black Americans, Jim Crow and the Ku Klux Klan; immigrants, Red Scare and quotas; Native Americans and allotment.",
  "USA: Prohibition": "Reasons, attitudes, organised crime and failure.",
  "USA: social change and entertainment": "Women and flappers; jazz, cinema and sport; differing attitudes.",
  "USA: the 1920s economy": "Causes and features of the boom; mass production, credit, Republican policy; unequal wealth, farming and older industries.",
  "USA: the Wall Street Crash": "Long-term and short-term causes and effects.",
  "USA: the Great Depression": "Industry, farming, Dust Bowl, Hoovervilles, Bonus Army; Hoover's response and the 1932 election.",
};
const NI_EARLY: Topics = {
  "Northern Ireland: partition and the 1920s": "Government of Ireland Act, reactions, Free State, Treaty and boundary.",
  "Northern Ireland: from Free State to Éire": "De Valera's constitutional changes, 1937 Constitution and the Economic War; 1938 agreements.",
  "Northern Ireland: World War II": "Preparation, conscription issue, neutrality, Belfast Blitz, and Northern Ireland's contribution.",
  "Northern Ireland: post-war years 1945–49": "Labour government, Welfare State, Éire leaving the Commonwealth and the Ireland Act.",
};
const NI_LATE: Topics = {
  "Northern Ireland: the O'Neill years": "Economic and community policies, meetings with Lemass, reactions and downfall.",
  "Northern Ireland: civil rights": "NICRA, marches, response, reforms, People's Democracy and Burntollet.",
  "Northern Ireland: 1969–72": "Violence of 1969, troops, IRA and UVF, internment, Bloody Sunday and fall of Stormont.",
  "Northern Ireland: the search for a solution 1973–85": "Sunningdale, strike, hunger strikes, Sinn Féin's strategy and the Anglo-Irish Agreement.",
  "Northern Ireland: towards peace 1985–98": "Reactions, Downing Street Declaration, ceasefires and the Good Friday Agreement.",
};
const HISTORY_ONE = {
  sources: [3, 3, "original source texts of 45 to 90 words for the Northern Ireland section, each with an invented unnamed author type, date and purpose, labelled as written for this paper"] as [number, number, string],
  format: "Section A has five questions on Germany or the USA, for 40 marks. Section B has six questions on Northern Ireland and its neighbours, for 40 marks, using three sources.",
  tasks: "In order: match terms; describe two reasons; explain one chosen area; a [8] how question; a [16] 'Do you agree?' judgement; then sources for one effect, two effects, usefulness [5] and reliability [6]; short recall; and two [9] explanations from a choice of three. Do not put words in the mouth of a named real person. One instruction must tell pupils to treat every source as genuine for its stated author and date.",
};
const pair = (code: string, name: string, a: Topics, b: Topics) => unit(code, name, "GCSE", [105, 80], "1,1,1,1|3,3|6|8|16|2|2,2|5|6|1,1,1,2|9,9", { ...a, ...b }, HISTORY_ONE);

export const GCSE_HISTORY = subject({
  id: "ccea-gcse-history",
  name: "History",
  qualification: "CCEA GCSE History",
  style: "essay",
  objectives: ["AO1: know and understand key features and characteristics of the periods studied", "AO2: explain and analyse historical events and periods using second-order concepts", "AO3: analyse, evaluate and use sources to make substantiated judgements", "AO4: analyse and evaluate interpretations of events in context"],
  commands: `${COMMANDS}, Study, Explain, Give, Describe, Did, In, With`,
  bands: "1/3/4 1/3/5 1/4/6 2/5/8 3/6/9 4/8/12/16 5/11/17/22",
  rules: ["Every date, person and event must be accurate. Treat Northern Ireland history neutrally and sensitively, with terms fair to all communities."],
  units: [
    pair("Unit 1 Germany and 1920–1949", "Life in Nazi Germany; Northern Ireland and its Neighbours 1920–1949", GERMANY, NI_EARLY),
    pair("Unit 1 Germany and 1965–1998", "Life in Nazi Germany; Northern Ireland and its Neighbours 1965–1998", GERMANY, NI_LATE),
    pair("Unit 1 USA and 1920–1949", "Life in the USA; Northern Ireland and its Neighbours 1920–1949", USA, NI_EARLY),
    pair("Unit 1 USA and 1965–1998", "Life in the USA; Northern Ireland and its Neighbours 1965–1998", USA, NI_LATE),
    unit("Unit 2", "International Relations 1945–2003", "GCSE", [75, 60], "4|2,2,2|8|16|2,2|22", {
      "Cold War begins": "Yalta, Potsdam, atomic bomb, ideology; Eastern Europe; Truman Doctrine, Marshall Plan and NATO.",
      "Flashpoints in Europe": "Berlin Blockade 1948–49; Hungary 1956; Berlin Wall 1961; Czechoslovakia 1968.",
      "Korea and Vietnam": "Reasons for US involvement, course and effects on relations.",
      "Cuban Missile Crisis": "Causes from 1959, events of 1962 and results.",
      "Soviet war in Afghanistan": "Reasons, American response and impact 1979–89.",
      "End of the Cold War": "Gorbachev, Reagan, Eastern Europe and Soviet collapse.",
      "New tensions 1991–2003": "Al-Qaeda, September 11, Afghanistan 2001 and Iraq 2003.",
    }, { sources: [4, 4, "original source texts or views of 50 to 100 words, attributed to an invented unnamed role and date, labelled as written for this paper"], format: "Section A has four questions on four sources. Section B has a short question and one extended answer with three guideline bullets.", tasks: "One instruction must tell pupils to treat every source as genuine for its stated author and date." }),
  ],
});

export const GCSE_POLITICS = subject({
  id: "ccea-gcse-government-and-politics",
  name: "Government and Politics",
  qualification: "CCEA GCSE Government and Politics",
  style: "essay",
  objectives: KNOWLEDGE,
  commands: COMMANDS,
  bands: "1/3/5 2/4/6 3/6/8 3/7/10 4/8/12/16",
  rules: ["Stay politically neutral. Avoid claims about current office holders or policies that may have changed. Let pupils supply recent examples."],
  units: [
    unit("Unit 1", "Democracy in Action", "GCSE", [90, 75], "1,1,1,1,1,1,1,1,1|2,2,2,4|5,5|6,6|8|10|16", {
      "Political ideas and concepts": "Why rules exist; features of democracy and dictatorship.",
      "Decision-making in a democracy": "Councils, Assembly and Parliament; representation, law-making and scrutiny.",
      "Elections and voting": "How MLAs and MPs are elected; referenda; turnout, youth vote and widening participation.",
      "Political parties": "Purpose; left and right; broad policy differences of UK and Northern Ireland parties.",
      "Political information": "Media types, rights and duties, ownership, influence and regulation.",
      "Taking action": "Forms of participation; pressure group types, tactics and effectiveness.",
    }, { sources: [1, 2, "short original sources of 60 to 150 words"] }),
    unit("Unit 2", "International Politics in Action", "GCSE", [90, 75], "1,1,1,1,1,1,1,1,1|2,2,2,2,2|5,5|6,6|8|10|16", {
      Interdependence: "Globalisation, technology, trade, conflict, terrorism and environment.",
      "The European Union": "Origins, aims, UK referendum and arguments for and against membership.",
      "Causes of conflict": "Cultural, religious, economic, security and independence factors.",
      "The United Nations Security Council": "Aims, veto, UK role, methods and effectiveness.",
      NATO: "Origins, aims, UK role, military and other actions and effectiveness.",
      "Conflict resolution in Northern Ireland": "Good Friday Agreement and later agreements; power sharing; continuing challenges.",
      Migration: "Causes; refugees, asylum seekers, displaced people and economic migrants; law, benefits and government responses.",
    }, { sources: [1, 2, "short original sources of 60 to 150 words"] }),
  ],
});

const CHURCH: Topics = {
  "Birth of the Christian Church": "Pentecost, Early Church, Paul on the church as a body, Apostles' Creed and Christianity in Ireland.",
  "Worship and prayer": "Order of service, styles, music, preaching, Bible, prayer types and purposes.",
  "Church architecture and festivals": "Main furnishings and their meaning; Advent to Pentecost and other festivals.",
  "Role of the church today": "Community, outreach, changing society and falling attendance.",
};
const paper = (code: string, name: string, topics: Topics) => unit(code, name, "GCSE", [90, 90], "1,1,1,1,1,5,5|5,5,5|5,5,10|5,5,10|5,5,10", topics, RS);
const RS = { format: "Two shorter questions then three structured questions, each ending in a [10] evaluation. The live paper gives a choice in the second part.", tasks: "[5] parts ask pupils to describe or explain. The [10] part gives a short statement and asks whether pupils agree, with reasons, evidence and more than one view, in five levels. The first question has five [1] recall parts." };

export const GCSE_RELIGIOUS_STUDIES = subject({
  id: "ccea-gcse-religious-studies",
  name: "Religious Studies",
  qualification: "CCEA GCSE Religious Studies",
  style: "essay",
  objectives: ["AO1: know and understand religion and belief, including sources, practices and influence", "AO2: analyse and evaluate aspects of religion and belief, their significance and impact"],
  commands: `${COMMANDS}, Do`,
  bands: "1/3/5 2/4/6/8/10",
  rules: ["Treat every tradition and non-religious view with respect and accuracy. Give Bible and Qur'an references accurately, and paraphrase briefly rather than quote at length. Handle sensitive ethical issues with balance."],
  units: [
    paper("Unit 1", "The Christian Church through a Study of the Catholic Church and One Protestant Tradition", { ...CHURCH, "Church government and leadership": "Catholic and one Protestant tradition: priest, bishop, minister or elder; ordination.", "Sacraments and ordinances": "Baptism, Eucharist or Lord's Supper and confirmation in both traditions; meaning and symbol.", "Emergence of Protestantism": "Reformation causes and Luther." }),
    paper("Unit 2a", "The Christian Church with a Focus on the Catholic Church", { ...CHURCH, "Catholic church government": "Pope, cardinals, bishops, priests, deacons, religious and laity; Holy Orders.", "Catholic private and public worship": "Rosary, icons, Mary and the saints; order and meaning of Mass.", "Catholic sacraments": "Baptism, Confirmation, Eucharist, Reconciliation, Anointing, Marriage and Holy Orders." }),
    paper("Unit 2b", "The Christian Church with a Focus on the Protestant Church", { ...CHURCH, "Protestant church government": "Organisation of one tradition; ordination; priesthood of all believers; Reformation.", "Protestant private and public worship": "Bible reading, fellowship, liturgical and non-liturgical services, speaking in tongues.", "Protestant ordinances": "Infant and believers' baptism, Lord's Supper, confirmation or membership." }),
    paper("Unit 3", "The Revelation of God and the Christian Church", { ...CHURCH, "Identity of Jesus": "Birth, baptism, temptations, Peter's declaration and transfiguration.", "Teaching of Jesus": "Discipleship, prayer, forgiveness, wealth and responses to teaching.", "Encounters with others": "Religious leaders, women, tax collectors and leprosy sufferers.", "Death and resurrection of Jesus": "Last Supper to ascension, and their meaning." }),
    paper("Unit 4", "Christianity through a Study of the Gospel of Matthew", { "Identity of Jesus in Matthew": "Titles; birth and visitors; John the Baptist; temptation; Peter; transfiguration; entry to Jerusalem.", "Jesus the miracle worker in Matthew": "Healings in chapters 8, 9 and 12; faith and significance.", "The Kingdom of God in Matthew": "Sower, Weeds, Lost Sheep, Workers in the Vineyard and Wedding Feast.", "Death and resurrection in Matthew": "Plot, betrayal, supper, Gethsemane, trials, crucifixion and resurrection.", "Christian discipleship in Matthew": "Calling, Sermon on the Mount, forgiveness, wealth, denial and Great Commission." }),
    paper("Unit 5", "Christianity through a Study of the Gospel of Mark", { "Identity of Jesus in Mark": "John the Baptist, calming the storm, feeding 5000, Peter, transfiguration, James and John, Bartimaeus and entry.", "Jesus the miracle worker in Mark": "Healings in chapters 1 to 9, faith and reaction.", "The teaching of Jesus in Mark": "Kingdom, Sabbath, Sower, Lamp, seeds, children, rich man and greatest commandment.", "Death and resurrection in Mark": "Temple, plot, supper, Gethsemane, trials, crucifixion, burial and resurrection.", "Christian discipleship in Mark": "Calling, the Twelve, mission, cost, temptation, taxes, widow and denial." }),
    paper("Unit 6", "An Introduction to Christian Ethics", { "Personal and family issues": "Sexual relationships, marriage, family, civil partnership and divorce.", "Matters of life and death": "Abortion, euthanasia, hospice care and capital punishment.", "Developments in bioethics": "IVF, embryo status and research, surrogacy and regulation.", "Contemporary issues in Christianity": "Prejudice, sectarianism, racism, poverty, one organisation's work and care for the environment.", "Modern warfare": "Causes, Just War, weapons, cost and pacifism." }),
    paper("Unit 7", "An Introduction to Philosophy of Religion", { "The existence of God": "Theism, atheism and agnosticism; first cause, design, experience and moral arguments; creation and science.", "The nature of God": "Immanence, transcendence, classic attributes, monotheism and polytheism.", "Evil and suffering": "Natural and moral evil; origins, purpose and responses.", "Experiencing God": "Texts, worship, revelation, prayer, miracles, visions and challenges.", "Life after death": "Beliefs of two religions, non-religious views, claimed proofs and effect on life." }),
    paper("Unit 8", "Islam", { "Formative history of Islam": "Life of Muhammad and the Rightly-Guided Caliphs.", "Sacred writings of Islam": "Origins and authority of the Qur'an; Sunnah, Hadith and Shari'a.", "Muslim beliefs": "Tawhid, prophets, judgement and afterlife; Sunni, Shi'a and Sufi.", "The Five Pillars and worship": "Meaning and practice; mosque and prayer.", "Festivals and rites of passage in Islam": "Ramadan, both Eids; birth, marriage and death.", "Contemporary issues in Islam": "Role of women, food, dress, money and life in a non-Muslim society." }),
    paper("Unit 9", "Judaism", { "Formative history of Judaism": "Abraham, Moses, covenant and Jerusalem.", "Sacred writings of Judaism": "Torah, Nevi'im, Ketuvim, Mishnah and Talmud.", "Jewish beliefs": "Nature of God, Messiah, mitzvot; Orthodox, Reform and Liberal.", "Worship and Shabbat": "Synagogue, Rabbi, Chazan, home and personal prayer.", "Festivals and rites of passage in Judaism": "Rosh Hashanah, Yom Kippur, Pesach, Sukkot; birth, Bar and Bat Mitzvah, marriage and death.", "Contemporary issues in Judaism": "Role of women, kosher, dress, prejudice, Holocaust and an influential figure." }),
  ],
});

const LLW = { format: "Three short structured questions, then longer questions rising to [10]. All are compulsory.", tasks: "Use short scenarios about invented young people. [6] and [10] parts are marked in three levels.", sources: [0, 2, "short factual sources or scenarios of 40 to 90 words"] as [number, number, string] };
const LLW_LAYOUT = "1,1,2,2,4|1,1,2,2,4|1,1,2,2,4|4,4|6,6|10";

export const GCSE_LLW = subject({
  id: "ccea-gcse-learning-for-life-and-work",
  name: "Learning for Life and Work",
  qualification: "CCEA GCSE Learning for Life and Work",
  style: "applied",
  objectives: KNOWLEDGE,
  commands: COMMANDS,
  bands: "2/4/6 4/7/10",
  rules: ["Treat identity, health, abuse, sexuality and self-harm with care: no graphic detail or methods, and point answers to sources of support."],
  units: [
    unit("Unit 1", "Local and Global Citizenship", "GCSE", [60, 60], LLW_LAYOUT, {
      "Diversity and inclusion": "Cultural identity, prejudice, sectarianism, racism, immigration and resolving conflict.",
      "Rights and responsibilities": "Human rights conventions; abuses; balancing rights.",
      "Social equality and justice": "Causes and effects of inequality; government, Section 75, Equality and Human Rights Commissions.",
      "Democratic institutions": "Good Friday Agreement principles; Assembly, Executive, MLAs and Police Ombudsman.",
      "Democracy and active participation": "Ways to take part and benefits for young people.",
      "Role of NGOs": "Issues they address, methods and limits.",
    }, LLW),
    unit("Unit 2", "Personal Development", "GCSE", [60, 60], LLW_LAYOUT, {
      "Personal health and well-being": "Diet, exercise, alcohol, smoking, drugs, stress and support.",
      "Emotions and change": "Managing feelings and life changes positively.",
      "Relationships and sexuality": "Healthy and unhealthy relationships, orientation, breakdown and support.",
      "Personal safety": "Risk, social media, abuse types and support.",
      "Responsible parenting": "Roles, impact, challenges and child's development.",
      "Financial decisions": "Budgeting, products, debt, fraud and consumer protection.",
    }, LLW),
    unit("Unit 3", "Employability", "GCSE", [60, 60], LLW_LAYOUT, {
      "Globalisation and employment": "Changing patterns, migration, technology and skills.",
      "Preparing for employment": "Lifelong learning, application, interview and evaluation.",
      "Rights and responsibilities at work": "Employer and employee duties, stress and unions.",
      "Social responsibility of businesses": "Community and environment work and its benefits.",
      "Self-employment": "Starting, advantages, drawbacks and support.",
      "Personal career management": "Planning, targets, decisions and influences.",
    }, LLW),
  ],
});
