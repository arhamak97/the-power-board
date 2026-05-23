export function HeroSection() {
  return (
    <section className="min-h-[60vh] bg-gradient-to-br from-teal-600 to-blue-800">
      <div className="mx-auto flex min-h-[60vh] max-w-[1400px] items-center gap-12 px-6 py-16 lg:py-20">
        <div className="flex-1 text-white">
          <h1 className="max-w-2xl font-serif text-4xl leading-tight font-normal italic tracking-tight lg:text-5xl xl:text-6xl">
            Launching a New Era of Clinical Intelligence
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-teal-50/90 lg:text-xl">
            Boston Health AI partners with health systems worldwide to deploy Hami — the
            world&apos;s first end-to-end clinical intelligence companion.
          </p>
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="mt-8 inline-block text-sm font-semibold text-white underline decoration-white/50 underline-offset-4 transition-colors hover:decoration-white"
          >
            Read Article
          </a>
        </div>

        <div className="hidden flex-1 lg:block">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-slate-900/40 shadow-sm">
            <div className="absolute inset-0 bg-gradient-to-br from-teal-400/20 via-transparent to-blue-500/30" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-32 w-32 rounded-full bg-teal-400/20 blur-3xl" />
              <div className="absolute h-24 w-24 rounded-full bg-blue-300/20 blur-2xl" />
            </div>
            <div className="absolute inset-0 bg-slate-950/30" />
            <div className="absolute bottom-6 left-6 right-6 rounded-lg border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <div className="mb-2 h-2 w-24 rounded bg-teal-400/60" />
              <div className="space-y-2">
                <div className="h-2 w-full rounded bg-white/20" />
                <div className="h-2 w-4/5 rounded bg-white/15" />
                <div className="h-2 w-3/5 rounded bg-white/10" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
