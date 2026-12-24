"use client";

import { useParams } from "next/navigation";
import { ViewTransition } from "react";

export function SheetLoading() {
  const { id } = useParams<{ id: string }>();
  return (
    <ViewTransition name={`paper-${id}`} share="sheet" default="none">
      <div className="paper-sheet mx-auto h-[calc(100dvh-7rem)] max-w-[760px]" />
    </ViewTransition>
  );
}
