import { Logo } from "@/components/brand/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[1200px] flex-col px-4 sm:px-6">
      <header className="py-5">
        <Logo />
      </header>
      <div className="flex flex-1 items-start justify-center pt-6 pb-16 sm:pt-12">{children}</div>
    </div>
  );
}
