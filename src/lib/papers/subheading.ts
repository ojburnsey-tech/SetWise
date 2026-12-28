const NUMBERED = /^(?:Extract|Resource|Document) (?:\d{1,2}|[A-Z]): \S.{0,140}$/;
const PLAIN = /^\p{Lu}[^\n:;.!?]{2,59}$/u;

export const isSubheading = (text: string) => (NUMBERED.test(text) && !/[.!?]["”]?$/.test(text)) || (PLAIN.test(text) && !/[,–-]$/.test(text) && text.split(" ").length <= 8);
