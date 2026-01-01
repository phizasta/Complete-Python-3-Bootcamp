import { NextResponse } from "next/server";
import { getOpenAIClient } from "@/lib/openai";
import { GenerateImageInputSchema, GenerateImageOutputSchema } from "@/lib/schemas";

export const runtime = "nodejs";

function svgDataUrl(label: string) {
  const safe = label.replace(/[<>&"]/g, "");
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">
  <defs>
    <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#0a0a0a"/>
      <stop offset="1" stop-color="#3f3f46"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <text x="50%" y="50%" font-family="Arial, Helvetica, sans-serif" font-size="44" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">
    ${safe}
  </text>
  <text x="50%" y="58%" font-family="Arial, Helvetica, sans-serif" font-size="22" fill="#d4d4d8" text-anchor="middle" dominant-baseline="middle">
    mock image (set OPENAI_API_KEY for real generation)
  </text>
</svg>`;
  const b64 = Buffer.from(svg, "utf8").toString("base64");
  return `data:image/svg+xml;base64,${b64}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const input = GenerateImageInputSchema.parse(body);

    const client = getOpenAIClient();
    if (!client) {
      const out = GenerateImageOutputSchema.parse({
        images: Array.from({ length: input.n }).map((_, i) => ({
          dataUrl: svgDataUrl(`Image ${i + 1}`),
          revisedPrompt: input.prompt,
        })),
      });
      return NextResponse.json({ ok: true, mode: "mock", data: out });
    }

    const res = await client.images.generate({
      model: "gpt-image-1",
      prompt: input.prompt,
      size: input.size,
      n: input.n,
    });

    const images = (res.data ?? []).map((img) => {
      const b64 = img.b64_json ?? "";
      const dataUrl = b64 ? `data:image/png;base64,${b64}` : svgDataUrl("No image");
      return {
        dataUrl,
        revisedPrompt: img.revised_prompt,
      };
    });

    const out = GenerateImageOutputSchema.parse({ images });
    return NextResponse.json({ ok: true, mode: "openai", data: out });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}

