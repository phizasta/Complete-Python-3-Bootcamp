import { NextResponse } from "next/server";
import { CreateVideoJobInputSchema } from "@/lib/schemas";
import { createMockVideoJob } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const input = CreateVideoJobInputSchema.parse(body);

    if (input.provider !== "mock") {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Video providers are not wired yet. Use provider=mock for now.",
        },
        { status: 501 },
      );
    }

    const job = createMockVideoJob({
      provider: input.provider,
      title: input.title,
      prompt: input.prompt,
      aspectRatio: input.aspectRatio,
      durationSec: input.durationSec,
    });

    return NextResponse.json({ ok: true, data: job });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}

