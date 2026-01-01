import { nanoid } from "nanoid";
import type { VideoJob } from "@/lib/schemas";

type StoreShape = {
  jobs: Record<string, VideoJob>;
};

declare global {
  // eslint-disable-next-line no-var
  var __facelessStudioStore: StoreShape | undefined;
}

function getGlobalStore(): StoreShape {
  if (!globalThis.__facelessStudioStore) {
    globalThis.__facelessStudioStore = { jobs: {} };
  }
  return globalThis.__facelessStudioStore;
}

export function createMockVideoJob(input: {
  provider: string;
  title: string;
  prompt: string;
  aspectRatio: string;
  durationSec: number;
}): VideoJob {
  const id = nanoid(12);
  const now = new Date().toISOString();

  const job: VideoJob = {
    id,
    createdAt: now,
    provider: input.provider,
    title: input.title,
    prompt: input.prompt,
    aspectRatio: input.aspectRatio,
    durationSec: input.durationSec,
    status: "queued",
    result: { message: "Queued (mock mode). Poll this job to advance status." },
  };

  const store = getGlobalStore();
  store.jobs[id] = job;
  return job;
}

export function getVideoJob(id: string): VideoJob | null {
  const store = getGlobalStore();
  const job = store.jobs[id];
  return job ?? null;
}

export function tickMockJob(id: string): VideoJob | null {
  const store = getGlobalStore();
  const job = store.jobs[id];
  if (!job) return null;

  // Deterministic-ish state transitions for demo purposes.
  if (job.status === "queued") {
    job.status = "running";
    job.result = { message: "Rendering (mock mode)..." };
  } else if (job.status === "running") {
    job.status = "succeeded";
    job.result = {
      message:
        "Completed (mock mode). Connect a provider to get a real video URL.",
      videoUrl: undefined,
    };
  }

  store.jobs[id] = job;
  return job;
}

