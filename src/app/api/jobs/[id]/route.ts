import { NextResponse } from "next/server";
import mongoose from "mongoose";
import type { Session } from "next-auth";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Job, { type IApplicant } from "@/models/Job";
import Worker from "@/models/Worker";
import { sessionUserId } from "@/lib/session";

function uid(session: Session | null): string | null {
  return sessionUserId(session);
}

export async function GET(_req: Request, ctx: RouteContext<"/api/jobs/[id]">) {
  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid challenge id" }, { status: 400 });
  }
  const session = (await auth()) as Session | null;
  const me = uid(session);

  try {
    await connectDB();
    const job = await Job.findById(id).lean();
    if (!job) return NextResponse.json({ error: "Challenge not found" }, { status: 404 });

    const isOwner = !!me && job.clientId.toString() === me;
    const applicants = isOwner
      ? job.applicants
      : job.applicants.map((a: IApplicant) => ({
          ...a,
          message: undefined,
          userId: undefined,
          name: a.name,
        }));

    return NextResponse.json({
      ...job,
      applicants,
      applicantCount: job.applicants.length,
      isOwner,
      hasApplied: !!me && job.applicants.some((a: IApplicant) => a.userId.toString() === me),
      myApplication: me
        ? job.applicants.find((a: IApplicant) => a.userId.toString() === me) ?? null
        : null,
    });
  } catch {
    return NextResponse.json({ error: "Could not load this challenge" }, { status: 500 });
  }
}

export async function PATCH(req: Request, ctx: RouteContext<"/api/jobs/[id]">) {
  const { id } = await ctx.params;
  const session = (await auth()) as Session | null;
  const me = uid(session);
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid challenge id" }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const action = body.action as string;
  if (!["accept", "reject", "complete", "cancel"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  try {
    await connectDB();
    const job = await Job.findById(id);
    if (!job) return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
    if (job.clientId.toString() !== me) {
      return NextResponse.json({ error: "Only the client can do this" }, { status: 403 });
    }

    if (action === "cancel") {
      if (job.status !== "open") {
        return NextResponse.json({ error: "This challenge can no longer be cancelled" }, { status: 400 });
      }
      job.status = "cancelled";
    }

    if (action === "accept") {
      if (job.status !== "open") {
        return NextResponse.json({ error: "This challenge is no longer open" }, { status: 400 });
      }
      const applicantId = String(body.userId ?? "");
      const applicant = job.applicants.find((a: IApplicant) => a.userId.toString() === applicantId);
      if (!applicant) return NextResponse.json({ error: "Applicant not found" }, { status: 404 });

      job.applicants.forEach((a: IApplicant) => {
        a.status = a.userId.toString() === applicantId ? "accepted" : "rejected";
      });
      job.acceptedUserId = applicant.userId;
      job.status = "in-progress";
    }

    if (action === "reject") {
      const applicantId = String(body.userId ?? "");
      const applicant = job.applicants.find((a: IApplicant) => a.userId.toString() === applicantId);
      if (!applicant) return NextResponse.json({ error: "Applicant not found" }, { status: 404 });
      applicant.status = "rejected";
    }

    if (action === "complete") {
      if (job.status !== "in-progress") {
        return NextResponse.json({ error: "This challenge is not in progress" }, { status: 400 });
      }
      job.status = "completed";
      if (job.acceptedUserId) {
        await Worker.updateOne(
          { userId: job.acceptedUserId },
          { $inc: { completedJobs: 1 } }
        );
      }
    }

    await job.save();
    return NextResponse.json({ ok: true, status: job.status });
  } catch {
    return NextResponse.json({ error: "Could not update this challenge" }, { status: 500 });
  }
}
