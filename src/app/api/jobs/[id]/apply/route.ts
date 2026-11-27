import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Job, { type IApplicant } from "@/models/Job";
import Worker from "@/models/Worker";

const applySchema = z.object({
  message: z.string().max(600).default(""),
  bid: z.coerce.number().nonnegative().default(0),
});

export async function POST(req: Request, ctx: RouteContext<"/api/jobs/[id]/apply">) {
  const { id } = await ctx.params;
  const session = await auth();
  const me = (session?.user as { id?: string } | undefined)?.id;
  if (!me) return NextResponse.json({ error: "Please log in to apply" }, { status: 401 });
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid challenge id" }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = applySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  try {
    await connectDB();
    const [job, worker] = await Promise.all([
      Job.findById(id),
      Worker.findOne({ userId: new mongoose.Types.ObjectId(me) }).select("_id").lean(),
    ]);
    if (!job) return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
    if (job.status !== "open") {
      return NextResponse.json({ error: "This challenge is no longer open" }, { status: 400 });
    }
    if (job.clientId.toString() === me) {
      return NextResponse.json({ error: "You cannot apply to your own challenge" }, { status: 400 });
    }
    if (job.applicants.some((a: IApplicant) => a.userId.toString() === me)) {
      return NextResponse.json({ error: "You have already applied" }, { status: 409 });
    }

    job.applicants.push({
      userId: new mongoose.Types.ObjectId(me),
      workerId: worker?._id ?? null,
      name: session?.user?.name || "Worker",
      message: parsed.data.message,
      bid: parsed.data.bid,
      status: "pending",
    });
    await job.save();
    return NextResponse.json({ ok: true, applicantCount: job.applicants.length }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not submit your application" }, { status: 500 });
  }
}
