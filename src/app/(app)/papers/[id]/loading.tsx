import { Suspense } from "react";
import { SheetLoading } from "@/components/papers/sheet-loading";

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading the paper">
      <div className="sw-navigation h-16" />
      <div className="px-3 pt-6 sm:px-6">
        <Suspense fallback={null}>
          <SheetLoading />
        </Suspense>
      </div>
    </div>
  );
}
