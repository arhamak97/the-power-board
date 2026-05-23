function BhaiLogoMark({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="11" y="4" width="6" height="20" rx="1.5" fill="#0d9488" />
      <rect x="4" y="11" width="20" height="6" rx="1.5" fill="#0d9488" />
    </svg>
  )
}

export function IntroSection() {
  return (
    <section className="bg-blue-900">
      <div className="mx-auto flex max-w-[1400px] items-center gap-12 px-6 py-20 lg:py-28">
        <div className="flex-1 text-white">
          <h2 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight lg:text-4xl xl:text-5xl">
            Introducing Hami – the world&apos;s first end-to-end clinical intelligence
            companion.
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-blue-100/80">
            Hami augments a clinician&apos;s expert judgement, prioritizing clinical reasoning
            over decisive outputs.
          </p>
        </div>

        <div className="hidden flex-1 justify-center lg:flex">
          <div className="relative w-full max-w-md rounded-[2rem] border border-white/10 bg-slate-100 p-6 shadow-sm">
            <div className="aspect-[4/3] rounded-lg bg-gradient-to-br from-white to-slate-200 p-8">
              <div className="flex h-full flex-col items-center justify-center gap-4">
                <BhaiLogoMark size={56} />
                <span className="text-sm font-semibold tracking-wide text-slate-700">
                  BostonHealthAI
                </span>
                <div className="mt-2 w-full space-y-2">
                  <div className="h-2 w-full rounded bg-slate-300/60" />
                  <div className="h-2 w-4/5 rounded bg-slate-300/40" />
                  <div className="h-2 w-3/5 rounded bg-slate-300/30" />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-3 left-1/2 h-1 w-16 -translate-x-1/2 rounded-full bg-slate-400/40" />
          </div>
        </div>
      </div>
    </section>
  )
}
