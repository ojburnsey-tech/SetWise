import { Fragment } from "react";
import { typeset } from "@/lib/figures/typeset";
import { isStyled, styledLines } from "@/lib/papers/wording";

export function Wording({ text }: { text: string }) {
  const set = typeset(text);
  if (!isStyled(set)) return set;
  return styledLines(set).map((line, i) => (
    <Fragment key={i}>
      {i ? "\n" : null}
      {line.map(({ text, bold, underline }, k) => {
        const inner = underline ? <u>{text}</u> : text;
        return bold ? <strong key={k}>{inner}</strong> : <Fragment key={k}>{inner}</Fragment>;
      })}
    </Fragment>
  ));
}
