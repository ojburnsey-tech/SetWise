export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading your papers" className="px-4 pt-7 sm:px-[clamp(28px,5.3vw,76px)]">
      <div className="h-11 w-56 rounded-xl bg-[rgb(21_23_28/0.07)]" />
      <div className="mt-20 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))] sm:gap-x-8">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="aspect-[1/1.414] bg-white/70" />
        ))}
      </div>
    </div>
  );
}
