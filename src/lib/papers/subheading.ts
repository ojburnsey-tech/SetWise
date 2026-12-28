export const isSubheading = (text: string) => /^(?:Extract|Resource|Document) (?:\d{1,2}|[A-Z]): \S.{0,140}$/.test(text) && !/[.!?]["”]?$/.test(text);
