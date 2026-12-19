export type UnitPage = {
  intro: string;
  example: { business: string; question: string; marks: number };
};

export const UNIT_PAGES: Record<string, UnitPage> = {
  "AS 1": {
    intro:
      "AS 1 covers how businesses start, what they exist to do and how they manage people, quality and productivity. It is the unit most classes meet first, so short, frequent tests on single topics work well here.",
    example: {
      business:
        "Mourne Cycle Hire is a sole trader in Newcastle, County Down. The owner employs six seasonal staff and has noticed that the same workers rarely return the following summer.",
      question: "Using Herzberg's two-factor theory, analyse why a pay rise alone may not keep staff at Mourne Cycle Hire.",
      marks: 6,
    },
  },
  "AS 2": {
    intro:
      "AS 2 moves from running a business to growing one: competition, market research, the marketing mix and the finance needed to expand. Calculation questions on break-even, elasticity and cash flow appear alongside written analysis.",
    example: {
      business:
        "Lough Erne Candles sells hand-poured candles for £14 each. Each candle costs £5 in wax, wicks and packaging, and the firm's fixed costs are £2,700 a month.",
      question: "Calculate the number of candles Lough Erne Candles must sell each month to break even. Show your working.",
      marks: 4,
    },
  },
  "A2 1": {
    intro:
      "A2 1 asks pupils to think like a board of directors: objectives, culture, strategy, company accounts and investment appraisal, all applied to one longer case study. Practice papers need a case rich enough to support five linked questions.",
    example: {
      business:
        "Causeway Kitchens Ltd is choosing between two new production lines. Line A costs £240,000 and pays back in 3 years 4 months. Line B costs £310,000 and has a higher net present value.",
      question: "Using the data, evaluate which production line Causeway Kitchens Ltd should choose.",
      marks: 12,
    },
  },
  "A2 2": {
    intro:
      "A2 2 looks outward at the economy, government policy, globalisation, ethics and change. Its data-response format means pupils must read tables and charts quickly, so practice papers should always include real-looking data.",
    example: {
      business:
        "Foyle Freight Ltd moves goods between Derry and ports in Great Britain. The Bank of England has raised interest rates twice in a year, and sterling has fallen against the euro.",
      question: "Evaluate the likely impact of these changes on Foyle Freight Ltd.",
      marks: 20,
    },
  },
};
