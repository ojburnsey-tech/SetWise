export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading your classes" className="home-stage relative">
      <div className="absolute inset-x-0 -top-16 bottom-0 overflow-hidden bg-[#3b4660] pt-32">
        <div className="mx-(--edge) h-11 w-72 max-w-[60%] rounded-xl bg-white/14" />
        <div className="mx-(--edge) mt-16 flex gap-[30px]">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-[1/1.414] w-(--page) shrink-0 bg-white/14" />
          ))}
        </div>
      </div>
    </div>
  );
}
