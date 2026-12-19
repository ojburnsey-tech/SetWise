export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-4">
      <div className="h-10 w-72 animate-pulse rounded-xl bg-[rgb(21_23_28/0.06)]" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div data-glass className="h-44 rounded-[24px]" />
        <div data-glass className="h-44 rounded-[24px]" />
        <div data-glass className="h-44 rounded-[24px]" />
      </div>
    </div>
  );
}
