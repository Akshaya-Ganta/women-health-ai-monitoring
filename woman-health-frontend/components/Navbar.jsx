export default function Navbar() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-screen-2xl items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-medicalBlue text-sm font-bold text-white">
            WH
          </div>
          <h1 className="text-sm font-semibold text-slate-800 md:text-base">
            Women Health Monitoring Platform
          </h1>
        </div>
      </div>
    </header>
  );
}
