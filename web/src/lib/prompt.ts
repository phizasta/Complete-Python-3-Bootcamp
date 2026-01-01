import type { GenerateCopyInput } from "@/lib/schemas";

export function buildFacelessPromoPrompt(input: GenerateCopyInput) {
  const website = input.websiteUrl?.trim();
  const productUrl = input.productUrl?.trim();
  const niche = input.niche?.trim();

  return `You are a performance creative strategist for short-form ads.

Create a *faceless* promo pack for: ${input.productName}
${productUrl ? `Product URL: ${productUrl}` : ""}
${niche ? `Niche: ${niche}` : ""}

Platform: ${input.targetPlatform}
Language: ${input.language}
Tone: ${input.tone}
Length: ${input.videoLengthSec}s
Objective: ${input.objective}
${website ? `Website URL (CTA destination): ${website}` : "Website URL: (not provided)"}

Constraints:
- No human face on screen; suggest b-roll, hands-only, POV shots, stock-style visuals, product close-ups, simple motion graphics.
- Avoid medical/financial guarantees. No misleading claims.
- Provide on-screen text that is readable in vertical video.
- Output must be STRICT JSON that matches this TypeScript shape:
{
  "hook": string,
  "script": string,
  "caption": string,
  "hashtags": string[],
  "cta": string,
  "complianceNotes": string[],
  "scenes": Array<{
    "scene": number,
    "durationSec": number,
    "visuals": string,
    "onScreenText": string,
    "voiceover": string
  }>
}

Make 6–10 scenes depending on length. Ensure scene durations sum to ~${input.videoLengthSec} seconds.`;
}

