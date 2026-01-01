import { z } from "zod";

export const PlatformSchema = z.enum(["tiktok", "facebook", "youtube_shorts"]);
export type Platform = z.infer<typeof PlatformSchema>;

export const GenerateCopyInputSchema = z.object({
  productName: z.string().min(1).max(140),
  productUrl: z.string().url().optional().or(z.literal("")),
  niche: z.string().max(140).optional().or(z.literal("")),
  targetPlatform: PlatformSchema,
  language: z.string().min(2).max(30).default("English"),
  tone: z
    .enum(["direct", "friendly", "luxury", "funny", "urgent", "educational"])
    .default("direct"),
  videoLengthSec: z.number().int().min(10).max(60).default(25),
  objective: z
    .enum(["drive_traffic", "collect_email", "sell_now"])
    .default("drive_traffic"),
  websiteUrl: z.string().url().optional().or(z.literal("")),
});
export type GenerateCopyInput = z.infer<typeof GenerateCopyInputSchema>;

export const GenerateCopyOutputSchema = z.object({
  hook: z.string(),
  script: z.string(),
  caption: z.string(),
  hashtags: z.array(z.string()),
  cta: z.string(),
  complianceNotes: z.array(z.string()),
  scenes: z.array(
    z.object({
      scene: z.number().int().min(1),
      durationSec: z.number().int().min(1),
      visuals: z.string(),
      onScreenText: z.string(),
      voiceover: z.string(),
    }),
  ),
});
export type GenerateCopyOutput = z.infer<typeof GenerateCopyOutputSchema>;

export const GenerateImageInputSchema = z.object({
  prompt: z.string().min(1).max(2000),
  size: z.enum(["1024x1024", "1024x1536", "1536x1024"]).default("1024x1024"),
  n: z.number().int().min(1).max(4).default(1),
});
export type GenerateImageInput = z.infer<typeof GenerateImageInputSchema>;

export const GenerateImageOutputSchema = z.object({
  images: z.array(
    z.object({
      dataUrl: z.string(),
      revisedPrompt: z.string().optional(),
    }),
  ),
});
export type GenerateImageOutput = z.infer<typeof GenerateImageOutputSchema>;

export const CreateVideoJobInputSchema = z.object({
  provider: z
    .enum(["mock", "runway", "pika", "luma", "replicate"])
    .default("mock"),
  title: z.string().min(1).max(120),
  prompt: z.string().min(1).max(4000),
  aspectRatio: z.enum(["9:16", "1:1", "16:9"]).default("9:16"),
  durationSec: z.number().int().min(4).max(60).default(10),
  imageDataUrl: z.string().optional(),
});
export type CreateVideoJobInput = z.infer<typeof CreateVideoJobInputSchema>;

export const VideoJobSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  provider: z.string(),
  title: z.string(),
  prompt: z.string(),
  aspectRatio: z.string(),
  durationSec: z.number(),
  status: z.enum(["queued", "running", "succeeded", "failed"]),
  result: z
    .object({
      videoUrl: z.string().optional(),
      message: z.string().optional(),
    })
    .optional(),
});
export type VideoJob = z.infer<typeof VideoJobSchema>;

