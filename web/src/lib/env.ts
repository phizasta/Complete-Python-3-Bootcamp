import { z } from "zod";

const EnvSchema = z.object({
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL_TEXT: z.string().optional().default("gpt-4.1-mini"),
});

export type AppEnv = z.infer<typeof EnvSchema>;

export function getEnv(): AppEnv {
  const parsed = EnvSchema.safeParse({
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    OPENAI_MODEL_TEXT: process.env.OPENAI_MODEL_TEXT,
  });

  if (!parsed.success) {
    // Keep server alive even if env is misconfigured; API routes will fallback.
    return {
      OPENAI_API_KEY: undefined,
      OPENAI_MODEL_TEXT: "gpt-4.1-mini",
    };
  }
  return parsed.data;
}

