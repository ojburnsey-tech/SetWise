"use client";

import { ActionForm, useSafeAction } from "@/components/ui/action-form";
import { useState } from "react";
import { saveTemplate } from "@/app/actions/templates";
import { Button } from "@/components/ui/button";
import { Field, Input, Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { Popup } from "@/components/ui/popup";
import { Segmented } from "@/components/ui/segmented";
import { ACCENTS, FONTS, type FontName } from "@/lib/templates";
import { Preview } from "../gallery";

export function TemplateBuilder() {
  const [state, action, pending] = useSafeAction(saveTemplate, undefined);
  const [name, setName] = useState("My template");
  const [headingFont, setHeadingFont] = useState<FontName>("Helvetica");
  const [bodyFont, setBodyFont] = useState<FontName>("Helvetica");
  const [weight, setWeight] = useState<"bold" | "normal">("bold");
  const [accent, setAccent] = useState(ACCENTS[1]);
  const fontOptions = FONTS.map((f) => ({ value: f.id, label: f.label, hint: f.note }));
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_420px]">
      <Panel as={ActionForm} failed={Boolean(state?.error)} action={action} className="flex flex-col gap-5">
        {state?.error ? <Notice tone="danger">{state.error}</Notice> : null}
        <Field label="Name" htmlFor="name">
          <Input id="name" name="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
        </Field>
        <Popup label="Heading font" name="headingFont" value={headingFont} onChange={(v) => setHeadingFont(v as FontName)} options={fontOptions} />
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Heading weight</span>
          <Segmented
            label="Heading weight"
            name="headingWeight"
            value={weight}
            onChange={(v) => setWeight(v as "bold" | "normal")}
            options={[
              { value: "bold", label: "Bold" },
              { value: "normal", label: "Regular" },
            ]}
          />
        </div>
        <Popup label="Text font" name="bodyFont" value={bodyFont} onChange={(v) => setBodyFont(v as FontName)} options={fontOptions} />
        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-2 text-sm font-semibold">Accent colour</legend>
          <input type="hidden" name="accent" value={accent} />
          <div className="flex flex-wrap gap-2">
            {ACCENTS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Colour ${c}`}
                aria-pressed={accent === c}
                onClick={() => setAccent(c)}
                className={`size-10 rounded-full ${accent === c ? "shadow-[0_0_0_2px_#fff,0_0_0_4px_#23439A]" : ""}`}
                style={{ background: c }}
              />
            ))}
          </div>
        </fieldset>
        <div>
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "Saving…" : "Save template"}
          </Button>
        </div>
      </Panel>
      <div className="sticky top-24">
        <Preview t={{ id: "draft", name, headingFont, bodyFont, headingWeight: weight, accent, builtIn: false, available: true }} />
      </div>
    </div>
  );
}
