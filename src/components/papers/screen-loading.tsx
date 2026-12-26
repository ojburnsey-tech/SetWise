export default function ScreenLoading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="sw-navigation h-16" />
      <div className="mx-auto max-w-[720px] px-4 pt-8 sm:px-7">
        <div className="h-11 w-64 max-w-[70%] animate-pulse rounded-xl bg-[rgb(21_23_28/0.07)] motion-reduce:animate-none" />
        <div className="mt-8 h-80 rounded-[24px] bg-white/70" />
      </div>
    </div>
  );
}
