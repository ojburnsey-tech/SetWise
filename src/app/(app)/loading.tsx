export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="px-1">
      <div className="h-11 w-72 max-w-[70%] animate-pulse rounded-xl bg-[rgb(21_23_28/0.07)] motion-reduce:animate-none" />
      <div className="mt-8 flex flex-col gap-4">
        <div className="h-44 rounded-[24px] bg-white/70" />
        <div className="h-72 rounded-[24px] bg-white/70" />
      </div>
    </div>
  );
}
