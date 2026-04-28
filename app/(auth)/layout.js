import { Logo } from "@/components/layout/Logo";

export default function AuthLayout({ children }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_15%_-10%,rgba(41,134,255,0.10),transparent_60%),radial-gradient(900px_600px_at_110%_110%,rgba(16,185,129,0.10),transparent_55%)]"
      />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between">
          <Logo />
          <p className="text-xs text-ink-mute">Construction OS · Demo</p>
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          {children}
        </div>
      </div>
    </div>
  );
}
