import { printedSpace, spaceArt, spaceHeight, spaceInWords } from "@/lib/papers/space";
import { splitOptions } from "@/lib/papers/wording";
import type { QuestionPart } from "@/lib/papers/types";

function AnswerLines({ count }: { count: number }) {
  return Array.from({ length: Math.min(count, 6) }, (_, i) => <div key={i} className="answer-line" />);
}

export function AnswerSpaceView({ part }: { part: QuestionPart }) {
  const space = printedSpace(part);
  if (splitOptions(part.text).options.length) return null;
  if (!space) return <AnswerLines count={part.answerLines} />;
  if (space.kind === "box") return <div role="img" aria-label={spaceInWords(space)} className="border border-[#111]" style={{ height: spaceHeight(space, part.answerLines) }} />;
  if (space.kind === "table") {
    return (
      <table aria-label={spaceInWords(space)} className="w-full table-fixed border-collapse text-[13px]">
        {space.columns.some((name) => name.trim()) ? (
          <thead><tr>{space.columns.map((name, i) => <th key={i} scope="col" className="h-8 border border-[#111] px-2 py-1 text-left">{name}</th>)}</tr></thead>
        ) : null}
        <tbody>
          {Array.from({ length: space.rows }, (_, r) => <tr key={r}>{space.columns.map((_, i) => <td key={i} className="h-8 border border-[#111]" />)}</tr>)}
        </tbody>
      </table>
    );
  }
  const art = spaceArt(space, part.answerLines);
  return (
    <svg viewBox={`0 0 ${art.width} ${art.height}`} role="img" aria-label={spaceInWords(space)} className="block h-auto w-full" style={{ maxWidth: art.width * 1.3 }}>
      {art.shapes.map((s, i) => <path key={i} d={s.d} fill={s.fill ?? "none"} stroke={s.stroke} strokeWidth={s.width} />)}
      {(art.letters ?? []).map((l, i) => <text key={i} x={l.x} y={l.y} textAnchor={l.anchor} fill={l.fill} fontSize={l.size} fontFamily="Verdana, 'DejaVu Sans', Geneva, sans-serif">{l.text}</text>)}
    </svg>
  );
}
