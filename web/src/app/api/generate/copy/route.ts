import { NextResponse } from "next/server";
import { GenerateCopyInputSchema, GenerateCopyOutputSchema } from "@/lib/schemas";
import { buildFacelessPromoPrompt } from "@/lib/prompt";
import { getEnv } from "@/lib/env";
import { getOpenAIClient } from "@/lib/openai";

export const runtime = "nodejs";

function mockCopy(input: unknown) {
  const parsed = GenerateCopyInputSchema.parse(input);
  const scenes = [
    {
      scene: 1,
      durationSec: 3,
      visuals: "Fast montage: product close-ups, hands-only unboxing, bold text.",
      onScreenText: `Stop scrolling → ${parsed.productName}`,
      voiceover: `If you've been looking for a simple way to upgrade your routine, this is it.`,
    },
    {
      scene: 2,
      durationSec: 4,
      visuals:
        "POV: hands using the product; clean background; quick jump cuts.",
      onScreenText: "Why people love it",
      voiceover:
        "It’s designed to be easy, fast, and satisfying—no complicated setup.",
    },
    {
      scene: 3,
      durationSec: Math.max(3, Math.floor(parsed.videoLengthSec / 3)),
      visuals:
        "3 quick benefit callouts with icons; product on table; b-roll overlays.",
      onScreenText: "3 quick wins",
      voiceover:
        "Here are three reasons it’s trending right now: it saves time, feels premium, and fits into daily life.",
    },
    {
      scene: 4,
      durationSec: Math.max(3, parsed.videoLengthSec - 10),
      visuals:
        "Before/after style WITHOUT guarantees: show organization/comfort/clarity style visuals; simple motion graphics.",
      onScreenText: "See what it does",
      voiceover:
        "You’ll notice the difference in how smooth and effortless it feels to use.",
    },
    {
      scene: 5,
      durationSec: 3,
      visuals: "CTA screen: website URL + arrow; product hero shot; disclaimer.",
      onScreenText: "Tap to learn more",
      voiceover:
        "Tap the link to see today’s price and details—availability changes fast.",
    },
  ];

  // Normalize durations to approximate target length.
  const total = scenes.reduce((acc, s) => acc + s.durationSec, 0);
  if (total !== parsed.videoLengthSec && total > 0) {
    const scale = parsed.videoLengthSec / total;
    for (const s of scenes) s.durationSec = Math.max(1, Math.round(s.durationSec * scale));
  }

  return {
    hook: `This is why ${parsed.productName} is blowing up right now`,
    script: scenes.map((s) => `Scene ${s.scene}: ${s.voiceover}`).join("\n"),
    caption: `Quick demo of ${parsed.productName}. ${
      parsed.websiteUrl?.trim()
        ? `Details: ${parsed.websiteUrl.trim()}`
        : "Tap to learn more."
    }`,
    hashtags: [
      "#tiktokmademebuyit",
      "#amazonfinds",
      "#giftideas",
      "#trending",
      "#productreview",
    ],
    cta: parsed.websiteUrl?.trim()
      ? `Visit ${parsed.websiteUrl.trim()}`
      : "Tap the link to learn more",
    complianceNotes: [
      "Avoid absolute claims/guarantees; use “may help” / “designed to”.",
      "Disclose affiliate relationship if applicable (e.g., “may earn a commission”).",
      "Follow platform ad policies for pricing/health claims.",
    ],
    scenes,
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const input = GenerateCopyInputSchema.parse(body);

    const client = getOpenAIClient();
    if (!client) {
      const out = GenerateCopyOutputSchema.parse(mockCopy(input));
      return NextResponse.json({ ok: true, mode: "mock", data: out });
    }

    const env = getEnv();
    const prompt = buildFacelessPromoPrompt(input);

    const completion = await client.chat.completions.create({
      model: env.OPENAI_MODEL_TEXT ?? "gpt-4.1-mini",
      temperature: 0.7,
      messages: [
        { role: "system", content: "You output STRICT JSON only." },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content ?? "";
    let json: unknown;
    try {
      json = JSON.parse(content);
    } catch {
      // Fall back to mock if parsing fails.
      const out = GenerateCopyOutputSchema.parse(mockCopy(input));
      return NextResponse.json({
        ok: true,
        mode: "mock",
        data: out,
        note: "Model output was not valid JSON; returned mock output instead.",
      });
    }

    const out = GenerateCopyOutputSchema.parse(json);
    return NextResponse.json({ ok: true, mode: "openai", data: out });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}

