## Faceless Studio (AI promo generator)

This is a Next.js web app that helps you generate **faceless** product promo assets:

- Script packs (hook, scenes, voiceover, on-screen text, captions, hashtags, CTA)
- AI images for b-roll / product stills
- “Video jobs” (currently **mock mode**; ready to connect to Runway/Pika/Luma/Replicate)

## Getting Started

### 1) Install & run

From the repo root:

```bash
cd web
npm install
npm run dev
```

Open:

- Home: `http://localhost:3000`
- Studio: `http://localhost:3000/studio`

### 2) (Optional) Turn on real AI generation

By default the app runs without keys:
- **Copy**: mock JSON output
- **Images**: mock SVG images

To enable real generation:

1. Copy `.env.example` to `.env.local`
2. Set `OPENAI_API_KEY`

### API routes

- `POST /api/generate/copy` → faceless promo pack JSON
- `POST /api/generate/image` → image data URLs
- `POST /api/video-jobs` → create a job (**mock only**)
- `GET /api/video-jobs/:id` → poll job (mock transitions queued → running → succeeded)

### Notes / compliance

- Disclose affiliate links if applicable.
- Follow TikTok/Facebook/YouTube ad policies.
- Avoid misleading claims or guarantees in generated content.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
