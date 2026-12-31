import { z } from "zod";
import { getSessions } from "@/lib/database";

const SessionIds = z.object({
  sessionIds: z.array(z.string().uuid()).max(100),
});

export async function POST(req: Request) {
  const body = SessionIds.safeParse(await req.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: "Invalid saved brief list." }, { status: 400 });
  }

  const sessions = await getSessions([...new Set(body.data.sessionIds)]);
  if (!sessions) {
    return Response.json({ error: "Saved briefs are unavailable right now." }, { status: 503 });
  }

  return Response.json({
    sessions: sessions.map((session) => ({
      id: session._id,
      title: session.analysis?.title || "Untitled brief",
      updatedAt: session.updatedAt,
      sources: session.sources,
      analysis: session.analysis,
      feasibility: session.feasibility,
    })),
  });
}
