"use client";

import { useMemo, useState } from "react";
import type {
  CreateVideoJobInput,
  GenerateCopyInput,
  GenerateCopyOutput,
  GenerateImageOutput,
  VideoJob,
} from "@/lib/schemas";

type ApiOk<T> = { ok: true; mode?: string; data: T; note?: string };
type ApiErr = { ok: false; error: string };

async function postJson<T>(url: string, body: unknown): Promise<ApiOk<T> | ApiErr> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return (await res.json()) as ApiOk<T> | ApiErr;
}

async function getJson<T>(url: string): Promise<ApiOk<T> | ApiErr> {
  const res = await fetch(url);
  return (await res.json()) as ApiOk<T> | ApiErr;
}

export default function StudioPage() {
  const [productName, setProductName] = useState("Magnetic Phone Mount");
  const [productUrl, setProductUrl] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [niche, setNiche] = useState("car accessories");
  const [targetPlatform, setTargetPlatform] =
    useState<GenerateCopyInput["targetPlatform"]>("tiktok");
  const [tone, setTone] = useState<GenerateCopyInput["tone"]>("direct");
  const [videoLengthSec, setVideoLengthSec] = useState<number>(25);
  const [objective, setObjective] =
    useState<GenerateCopyInput["objective"]>("drive_traffic");

  const [copyLoading, setCopyLoading] = useState(false);
  const [copy, setCopy] = useState<GenerateCopyOutput | null>(null);
  const [copyMeta, setCopyMeta] = useState<{ mode?: string; note?: string }>();

  const [imagePrompt, setImagePrompt] = useState(
    "Product hero shot on clean background, studio lighting, no people, high detail",
  );
  const [imageLoading, setImageLoading] = useState(false);
  const [images, setImages] = useState<GenerateImageOutput | null>(null);
  const [selectedImageDataUrl, setSelectedImageDataUrl] = useState<string>("");

  const [videoTitle, setVideoTitle] = useState("Vertical promo render");
  const [videoPrompt, setVideoPrompt] = useState(
    "Vertical 9:16 faceless product promo, fast pacing, text overlays, b-roll style, no faces",
  );
  const [job, setJob] = useState<VideoJob | null>(null);
  const [jobLoading, setJobLoading] = useState(false);

  const suggestedVideoPrompt = useMemo(() => {
    if (!copy) return "";
    const scenes = copy.scenes
      .map((s) => `Scene ${s.scene} (${s.durationSec}s): ${s.visuals} | Text: ${s.onScreenText}`)
      .join("\n");
    return `Faceless vertical short-form promo.\nHook: ${copy.hook}\n\nScenes:\n${scenes}\n\nVoiceover:\n${copy.script}\n\nCTA: ${copy.cta}`;
  }, [copy]);

  async function onGenerateCopy() {
    setCopyLoading(true);
    setCopy(null);
    setCopyMeta(undefined);
    setJob(null);
    try {
      const body: GenerateCopyInput = {
        productName,
        productUrl,
        niche,
        targetPlatform,
        language: "English",
        tone,
        videoLengthSec,
        objective,
        websiteUrl,
      };
      const res = await postJson<GenerateCopyOutput>("/api/generate/copy", body);
      if (!res.ok) throw new Error(res.error);
      setCopy(res.data);
      setCopyMeta({ mode: res.mode, note: res.note });

      // Handy defaults after generating copy
      if (res.data.scenes?.[0]?.visuals) {
        setImagePrompt(
          `${productName}. ${res.data.scenes[0].visuals}. No faces. High quality. Studio lighting.`,
        );
      }
      const scenes = res.data.scenes
        .map(
          (s) =>
            `Scene ${s.scene} (${s.durationSec}s): ${s.visuals} | Text: ${s.onScreenText}`,
        )
        .join("\n");
      setVideoPrompt(
        `Faceless vertical short-form promo.\nHook: ${res.data.hook}\n\nScenes:\n${scenes}\n\nVoiceover:\n${res.data.script}\n\nCTA: ${res.data.cta}`,
      );
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed");
    } finally {
      setCopyLoading(false);
    }
  }

  async function onGenerateImages() {
    setImageLoading(true);
    setImages(null);
    setSelectedImageDataUrl("");
    try {
      const res = await postJson<GenerateImageOutput>("/api/generate/image", {
        prompt: imagePrompt,
        size: "1024x1024",
        n: 2,
      });
      if (!res.ok) throw new Error(res.error);
      setImages(res.data);
      setSelectedImageDataUrl(res.data.images[0]?.dataUrl ?? "");
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed");
    } finally {
      setImageLoading(false);
    }
  }

  async function onCreateVideoJob() {
    setJobLoading(true);
    setJob(null);
    try {
      const payload: CreateVideoJobInput = {
        provider: "mock",
        title: videoTitle,
        prompt: videoPrompt,
        aspectRatio: "9:16",
        durationSec: Math.min(60, Math.max(4, Math.round(videoLengthSec / 2))),
        imageDataUrl: selectedImageDataUrl || undefined,
      };
      const res = await postJson<VideoJob>("/api/video-jobs", payload);
      if (!res.ok) throw new Error(res.error);
      setJob(res.data);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed");
    } finally {
      setJobLoading(false);
    }
  }

  async function onPollJob() {
    if (!job) return;
    const res = await getJson<VideoJob>(`/api/video-jobs/${job.id}`);
    if (!res.ok) {
      alert(res.error);
      return;
    }
    setJob(res.data);
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-black dark:text-zinc-50">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-sm font-semibold tracking-tight text-zinc-600 dark:text-zinc-300">
              Faceless Studio
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">
              Generate promo packs for faceless product videos
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-600 dark:text-zinc-300">
              This creates scripts/captions/scene lists and can generate stills.
              Video rendering is in mock mode until you connect a real provider.
            </p>
          </div>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-zinc-50 dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10"
          >
            ← Back home
          </a>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-white/5">
            <div className="text-sm font-semibold">1) Product setup</div>
            <div className="mt-4 grid gap-3">
              <label className="grid gap-1">
                <span className="text-xs text-zinc-600 dark:text-zinc-300">
                  Product name
                </span>
                <input
                  className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-300 dark:border-white/10 dark:bg-black/30 dark:focus:ring-white/20"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1">
                  <span className="text-xs text-zinc-600 dark:text-zinc-300">
                    Product URL (optional)
                  </span>
                  <input
                    className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-300 dark:border-white/10 dark:bg-black/30 dark:focus:ring-white/20"
                    value={productUrl}
                    onChange={(e) => setProductUrl(e.target.value)}
                    placeholder="https://…"
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-xs text-zinc-600 dark:text-zinc-300">
                    Website URL (CTA)
                  </span>
                  <input
                    className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-300 dark:border-white/10 dark:bg-black/30 dark:focus:ring-white/20"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://…"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1">
                  <span className="text-xs text-zinc-600 dark:text-zinc-300">
                    Niche (optional)
                  </span>
                  <input
                    className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-300 dark:border-white/10 dark:bg-black/30 dark:focus:ring-white/20"
                    value={niche}
                    onChange={(e) => setNiche(e.target.value)}
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-xs text-zinc-600 dark:text-zinc-300">
                    Platform
                  </span>
                  <select
                    className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-300 dark:border-white/10 dark:bg-black/30 dark:focus:ring-white/20"
                    value={targetPlatform}
                    onChange={(e) =>
                      setTargetPlatform(
                        e.target.value as GenerateCopyInput["targetPlatform"],
                      )
                    }
                  >
                    <option value="tiktok">TikTok</option>
                    <option value="facebook">Facebook Reels</option>
                    <option value="youtube_shorts">YouTube Shorts</option>
                  </select>
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="grid gap-1">
                  <span className="text-xs text-zinc-600 dark:text-zinc-300">
                    Tone
                  </span>
                  <select
                    className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-300 dark:border-white/10 dark:bg-black/30 dark:focus:ring-white/20"
                    value={tone}
                    onChange={(e) =>
                      setTone(e.target.value as GenerateCopyInput["tone"])
                    }
                  >
                    <option value="direct">Direct</option>
                    <option value="friendly">Friendly</option>
                    <option value="luxury">Luxury</option>
                    <option value="funny">Funny</option>
                    <option value="urgent">Urgent</option>
                    <option value="educational">Educational</option>
                  </select>
                </label>
                <label className="grid gap-1">
                  <span className="text-xs text-zinc-600 dark:text-zinc-300">
                    Length (sec)
                  </span>
                  <input
                    type="number"
                    min={10}
                    max={60}
                    className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-300 dark:border-white/10 dark:bg-black/30 dark:focus:ring-white/20"
                    value={videoLengthSec}
                    onChange={(e) => setVideoLengthSec(Number(e.target.value))}
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-xs text-zinc-600 dark:text-zinc-300">
                    Objective
                  </span>
                  <select
                    className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-300 dark:border-white/10 dark:bg-black/30 dark:focus:ring-white/20"
                    value={objective}
                    onChange={(e) =>
                      setObjective(
                        e.target.value as GenerateCopyInput["objective"],
                      )
                    }
                  >
                    <option value="drive_traffic">Drive traffic</option>
                    <option value="collect_email">Collect email</option>
                    <option value="sell_now">Sell now</option>
                  </select>
                </label>
              </div>

              <button
                onClick={onGenerateCopy}
                disabled={copyLoading}
                className="mt-2 inline-flex items-center justify-center rounded-xl bg-zinc-950 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
              >
                {copyLoading ? "Generating…" : "Generate script + captions"}
              </button>

              {copyMeta?.mode ? (
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  Mode: <span className="font-semibold">{copyMeta.mode}</span>
                  {copyMeta.note ? ` — ${copyMeta.note}` : null}
                </div>
              ) : null}
            </div>
          </section>

          <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-white/5">
            <div className="text-sm font-semibold">2) Output</div>
            {!copy ? (
              <div className="mt-4 text-sm text-zinc-600 dark:text-zinc-300">
                Generate a promo pack to see hook, scenes, captions, and CTA.
              </div>
            ) : (
              <div className="mt-4 grid gap-4">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm dark:border-white/10 dark:bg-black/30">
                  <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                    Hook
                  </div>
                  <div className="mt-1 font-semibold">{copy.hook}</div>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm dark:border-white/10 dark:bg-black/30">
                  <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                    Caption + hashtags
                  </div>
                  <div className="mt-1 whitespace-pre-wrap">{copy.caption}</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {copy.hashtags.map((h) => (
                      <span
                        key={h}
                        className="rounded-full border border-zinc-200 bg-white px-2 py-1 text-xs dark:border-white/10 dark:bg-white/5"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm dark:border-white/10 dark:bg-black/30">
                  <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                    Scenes (faceless)
                  </div>
                  <div className="mt-2 grid gap-2">
                    {copy.scenes.map((s) => (
                      <div
                        key={s.scene}
                        className="rounded-xl border border-zinc-200 bg-white p-3 dark:border-white/10 dark:bg-white/5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-semibold">
                            Scene {s.scene}
                          </div>
                          <div className="text-xs text-zinc-500 dark:text-zinc-400">
                            {s.durationSec}s
                          </div>
                        </div>
                        <div className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">
                          <span className="font-semibold">Visuals:</span>{" "}
                          {s.visuals}
                        </div>
                        <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
                          <span className="font-semibold">On-screen:</span>{" "}
                          {s.onScreenText}
                        </div>
                        <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
                          <span className="font-semibold">VO:</span>{" "}
                          {s.voiceover}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm dark:border-white/10 dark:bg-black/30">
                  <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                    Compliance notes
                  </div>
                  <ul className="mt-2 list-disc pl-5 text-xs text-zinc-600 dark:text-zinc-300">
                    {copy.complianceNotes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-white/5">
            <div className="text-sm font-semibold">3) Generate images</div>
            <div className="mt-4 grid gap-3">
              <label className="grid gap-1">
                <span className="text-xs text-zinc-600 dark:text-zinc-300">
                  Image prompt
                </span>
                <textarea
                  className="min-h-[110px] rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-300 dark:border-white/10 dark:bg-black/30 dark:focus:ring-white/20"
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                />
              </label>
              <button
                onClick={onGenerateImages}
                disabled={imageLoading}
                className="inline-flex items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-zinc-50 disabled:opacity-60 dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10"
              >
                {imageLoading ? "Generating…" : "Generate images"}
              </button>

              {!images ? null : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {images.images.map((img) => (
                    <button
                      key={img.dataUrl}
                      onClick={() => setSelectedImageDataUrl(img.dataUrl)}
                      className={`overflow-hidden rounded-xl border ${
                        selectedImageDataUrl === img.dataUrl
                          ? "border-zinc-950 dark:border-white"
                          : "border-zinc-200 dark:border-white/10"
                      }`}
                      title="Select image"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.dataUrl}
                        alt="Generated"
                        className="h-56 w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
              {selectedImageDataUrl ? (
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  Selected image will be attached to the video job (mock only).
                </div>
              ) : null}
            </div>
          </section>

          <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-white/5">
            <div className="text-sm font-semibold">4) Create a video job</div>
            <div className="mt-4 grid gap-3">
              <label className="grid gap-1">
                <span className="text-xs text-zinc-600 dark:text-zinc-300">
                  Job title
                </span>
                <input
                  className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-300 dark:border-white/10 dark:bg-black/30 dark:focus:ring-white/20"
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                />
              </label>
              <label className="grid gap-1">
                <span className="text-xs text-zinc-600 dark:text-zinc-300">
                  Video prompt (use scenes/VO)
                </span>
                <textarea
                  className="min-h-[140px] rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-300 dark:border-white/10 dark:bg-black/30 dark:focus:ring-white/20"
                  value={videoPrompt}
                  onChange={(e) => setVideoPrompt(e.target.value)}
                  placeholder={suggestedVideoPrompt || ""}
                />
              </label>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  onClick={onCreateVideoJob}
                  disabled={jobLoading}
                  className="inline-flex items-center justify-center rounded-xl bg-zinc-950 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
                >
                  {jobLoading ? "Creating…" : "Create job (mock)"}
                </button>
                <button
                  onClick={onPollJob}
                  disabled={!job}
                  className="inline-flex items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-zinc-50 disabled:opacity-60 dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10"
                >
                  Poll job status
                </button>
              </div>

              {!job ? null : (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm dark:border-white/10 dark:bg-black/30">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-semibold">Job</div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                      {job.id}
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">
                    Status:{" "}
                    <span className="font-semibold">{job.status}</span>
                  </div>
                  {job.result?.message ? (
                    <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
                      {job.result.message}
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

