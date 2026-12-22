export type Tip = {
  note: string;
  /** Unit codes, or the start of them, such as "AS 1" or "Unit 2, Unit 4". */
  units?: string;
  /** Mark sizes, such as "4", "2, 3" or "6-10". */
  marks?: string;
  /** Command words, such as "Explain, Describe". */
  commands?: string;
  /** Tested against the topic name and the planned focus of the part. */
  about?: RegExp;
  /** Set when the advice only makes sense for one kind of mark scheme. */
  scheme?: "points" | "levels";
};

export type Technique = {
  /** Rough share of marks for each assessment objective, keyed by level or by the start of a unit code. */
  balance?: Record<string, string>;
  /** Marking conventions for every scheme in the subject. */
  marking?: string[];
  tips: Tip[];
};
