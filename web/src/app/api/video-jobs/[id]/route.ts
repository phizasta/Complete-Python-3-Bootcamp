import { NextResponse } from "next/server";
import { getVideoJob, tickMockJob } from "@/lib/store";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  ctx: { params: { id: string } },
) {
  const { id } = ctx.params;
  const job = getVideoJob(id);
  if (!job) {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }

  // Advance status on each poll in mock mode.
  const updated = tickMockJob(id) ?? job;
  return NextResponse.json({ ok: true, data: updated });
}

