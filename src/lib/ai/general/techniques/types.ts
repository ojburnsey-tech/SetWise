export type Tip = {
  note: string;
  units?: string;
  marks?: string;
  commands?: string;
  about?: RegExp;
  scheme?: "points" | "levels";
};

export type Technique = {
  balance?: Record<string, string>;
  marking?: string[];
  tips: Tip[];
};
