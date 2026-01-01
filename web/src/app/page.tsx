import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-black dark:text-zinc-50">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <header className="flex items-center justify-between">
          <div className="text-sm font-semibold tracking-tight">
            Faceless Studio
          </div>
          <nav className="flex items-center gap-3 text-sm">
            <Link
              href="/studio"
              className="rounded-full border border-zinc-200 bg-white px-4 py-2 hover:bg-zinc-50 dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10"
            >
              Open Studio
            </Link>
          </nav>
        </header>

        <main className="py-16">
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Generate faceless promo scripts, images, and AI video jobs
          </h1>
          <p className="mt-5 max-w-2xl text-pretty text-lg text-zinc-700 dark:text-zinc-300">
            Build short-form promos for TikTok, Facebook Reels, and YouTube
            Shorts: hook → scenes → captions → CTAs. Then generate images and
            kick off a video render job (mock by default; ready to connect to a
            real provider).
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/studio"
              className="inline-flex items-center justify-center rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
            >
              Start generating
            </Link>
            <a
              href="https://nextjs.org/docs"
              className="inline-flex items-center justify-center rounded-full border border-zinc-200 bg-white px-6 py-3 text-sm font-semibold hover:bg-zinc-50 dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10"
              target="_blank"
              rel="noreferrer"
            >
              Tech docs (Next.js)
            </a>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-white/5">
              <div className="text-sm font-semibold">Faceless script pack</div>
              <div className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
                Hook, voiceover, scene list, on-screen text, captions, hashtags,
                and CTA.
              </div>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-white/5">
              <div className="text-sm font-semibold">Image generation</div>
              <div className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
                Generate product-style stills and backgrounds for b-roll.
              </div>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-white/5">
              <div className="text-sm font-semibold">Video jobs</div>
              <div className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
                Create/poll a render job (mock now; plug in Runway/Pika/Luma
                later).
              </div>
            </div>
          </div>
        </main>

        <footer className="border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400">
          Use responsibly: disclose affiliate links, follow platform ad rules,
          and avoid misleading claims.
        </footer>
      </div>
    </div>
  );
}
