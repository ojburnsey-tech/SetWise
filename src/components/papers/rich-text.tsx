"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { placeSelection, readWords, selectedRange, toHtml } from "@/lib/papers/rich-dom";
import { plainWords, roomWithStyle } from "@/lib/papers/wording";

const RAISED: Record<string, string> = Object.fromEntries([..."0123456789+-n"].map((c, i) => [c, [..."⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ"][i]]));
const LOWERED: Record<string, string> = Object.fromEntries([..."0123456789+-"].map((c, i) => [c, [..."₀₁₂₃₄₅₆₇₈₉₊₋"][i]]));
const SYMBOLS = [
  { name: "Powers and small numbers", signs: [..."²³⁻¹ⁿ₁₂₃₄"] },
  { name: "Maths and science", signs: [..."×÷±√π°≤≥≠≈½¼¾→Ωµθλ∆"] },
  { name: "Letters with accents", signs: [..."áàâäçéèêëíîïñóôöúùûüßœ¿¡"] },
  { name: "Money and marks", signs: [..."£€–•…"] },
];

const command = (name: string, value?: string) => document.execCommand(name, false, value);
const key = "sw-press flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-[15px] text-text hover:bg-ink-soft aria-pressed:bg-ink aria-pressed:text-white";

function Tool({ title, onClick, pressed, children }: { title: string; onClick: () => void; pressed?: boolean; children: ReactNode }) {
  return <button type="button" title={title} aria-label={title} aria-pressed={pressed} onClick={onClick} className={key}>{children}</button>;
}

export function RichText({ value, onChange, label, max, name, disabled, placeholder, className = "", look = "", still }: {
  value: string;
  onChange: (text: string) => void;
  label: string;
  max: number;
  name?: string;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  look?: string;
  still?: boolean;
}) {
  const field = useRef<HTMLSpanElement>(null);
  const written = useRef<string | null>(null);
  const caret = useRef<Range | null>(null);
  const [active, setActive] = useState(false);
  const [on, setOn] = useState({ bold: false, underline: false });
  const [signs, setSigns] = useState(false);

  useLayoutEffect(() => {
    if (written.current === value || !field.current) return;
    written.current = value;
    field.current.innerHTML = toHtml(value);
  }, [value]);

  useEffect(() => {
    if (!active) return;
    const look = () => {
      if (!field.current || document.activeElement !== field.current) return;
      const selection = window.getSelection();
      if (selection?.rangeCount) caret.current = selection.getRangeAt(0).cloneRange();
      setOn({ bold: document.queryCommandState("bold"), underline: document.queryCommandState("underline") });
    };
    document.addEventListener("selectionchange", look);
    return () => document.removeEventListener("selectionchange", look);
  }, [active]);

  function tell() {
    const text = readWords(field.current!);
    written.current = text;
    onChange(text);
  }

  function rewrite(text: string, from: number, to: number) {
    written.current = text;
    field.current!.innerHTML = toHtml(text);
    placeSelection(field.current!, from, to);
    onChange(text);
  }

  const room = () => max - plainWords(readWords(field.current!)).length;

  function style(which: "bold" | "underline") {
    if (!on[which] && readWords(field.current!).length + 8 > roomWithStyle(max)) return;
    command("styleWithCSS", "false");
    command(which);
    tell();
  }

  function put(text: string) {
    if (room() >= text.length) command("insertText", text);
  }

  function shift(table: Record<string, string>) {
    const picked = window.getSelection()?.toString() ?? "";
    if (picked) put([...picked].map((c) => table[c] ?? c).join(""));
  }

  function list() {
    const root = field.current!;
    const range = selectedRange(root);
    if (!range) return;
    const lines = readWords(root).split("\n");
    let at = 0;
    const picked = lines.map((line) => {
      const start = at;
      at += plainWords(line).length + 1;
      return range[1] >= start && range[0] < at;
    });
    const off = lines.every((line, i) => !picked[i] || plainWords(line).startsWith("• "));
    const next = lines.map((line, i) => (!picked[i] ? line : off ? line.replace("• ", "") : plainWords(line).startsWith("• ") ? line : `• ${line}`)).join("\n");
    if (plainWords(next).length > max) return;
    const moved = (off ? -2 : 2) * picked.filter(Boolean).length;
    rewrite(next, Math.max(0, range[1] + moved), Math.max(0, range[1] + moved));
  }

  function paste(event: React.ClipboardEvent) {
    event.preventDefault();
    const lines = event.clipboardData.getData("text/plain").replace(/\r/g, "").slice(0, Math.max(0, room() + (window.getSelection()?.toString().length ?? 0))).split("\n");
    lines.forEach((line, i) => {
      if (i) command("insertLineBreak");
      if (line) command("insertText", line);
    });
  }

  function use(act: () => void) {
    const root = field.current!;
    if (document.activeElement !== root) {
      const range = caret.current;
      root.focus({ preventScroll: true });
      if (range && root.contains(range.startContainer)) {
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
      }
    }
    act();
  }

  const palette = signs ? (
            <span onPointerDown={(event) => event.preventDefault()} onMouseDown={(event) => event.preventDefault()} className={`sw-pop z-20 grid gap-2 rounded-2xl bg-white p-3 font-sans font-normal shadow-[0_0_0_0.5px_rgb(21_23_28/0.14),0_16px_40px_rgb(20_30_60/0.22)] ${still ? "mt-1.5" : "absolute top-[calc(100%+8px)] left-0 w-[440px] max-w-[84vw]"}`} style={{ ["--sw-origin" as string]: "top left" }}>
              {SYMBOLS.map((group) => (
                <span key={group.name} className="block">
                  <span className="mb-1 block text-[12px] font-semibold text-text-2">{group.name}</span>
                  <span className="flex flex-wrap">
                    {group.signs.map((sign) => <button key={sign} type="button" aria-label={`Put in ${sign}`} onClick={() => use(() => put(sign))} className={key}>{sign}</button>)}
                  </span>
                </span>
              ))}
            </span>
          ) : null;

  return (
    <span className={`relative block ${className}`} onFocus={() => setActive(true)} onBlur={(event) => {
      if (event.currentTarget.contains(event.relatedTarget)) return;
      setActive(false);
      setSigns(false);
    }}>
      <span
        ref={field}
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        aria-disabled={disabled || undefined}
        data-part={name}
        data-placeholder={placeholder}
        contentEditable={!disabled}
        suppressContentEditableWarning
        spellCheck
        tabIndex={0}
        onInput={tell}
        onPaste={paste}
        onDrop={(event) => event.preventDefault()}
        onBeforeInput={(event) => {
          const typed = (event.nativeEvent as InputEvent).data ?? "";
          if (typed && room() + (window.getSelection()?.toString().length ?? 0) < typed.length) event.preventDefault();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && signs) {
            event.stopPropagation();
            setSigns(false);
          }
          if (event.key === "Enter") {
            event.preventDefault();
            if (room() > 0) command("insertLineBreak");
          }
          if ((event.ctrlKey || event.metaKey) && !event.altKey && ["b", "u", "i"].includes(event.key.toLowerCase())) {
            event.preventDefault();
            if (event.key.toLowerCase() !== "i") style(event.key.toLowerCase() === "b" ? "bold" : "underline");
          }
        }}
        className={`rich-text ${look}`}
      />
      {active && !disabled ? (
        <span
          role="toolbar"
          aria-label="Style the words"
          onPointerDown={(event) => event.preventDefault()}
          onMouseDown={(event) => event.preventDefault()}
          className={`sw-pop z-20 flex w-max gap-0.5 rounded-xl bg-white p-1 font-sans text-[15px] leading-none font-normal shadow-[0_0_0_0.5px_rgb(21_23_28/0.14),0_8px_24px_rgb(20_30_60/0.2)] ${still ? "relative mt-1.5 max-w-full flex-wrap" : "absolute bottom-[calc(100%+10px)] left-0"}`}
          style={{ ["--sw-origin" as string]: still ? "top left" : "bottom left" }}
        >
          <Tool title="Bold" onClick={() => use(() => style("bold"))} pressed={on.bold}><b>B</b></Tool>
          <Tool title="Underline" onClick={() => use(() => style("underline"))} pressed={on.underline}><u>U</u></Tool>
          <Tool title="List" onClick={() => use(list)}>• List</Tool>
          <Tool title="Raise the selected numbers" onClick={() => use(() => shift(RAISED))}>x²</Tool>
          <Tool title="Lower the selected numbers" onClick={() => use(() => shift(LOWERED))}>x₂</Tool>
          <button type="button" aria-expanded={signs} onClick={() => setSigns(!signs)} className={key}>Symbols</button>
        </span>
      ) : null}
      {active && !disabled ? palette : null}
    </span>
  );
}
