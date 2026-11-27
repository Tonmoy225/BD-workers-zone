import { NextResponse } from "next/server";
import mongoose from "mongoose";
import type { Session } from "next-auth";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { isAdmin, sessionUserId } from "@/lib/session";
import User from "@/models/User";
import Worker from "@/models/Worker";
import Job, { JOB_STATUS, type JobStatus } from "@/models/Job";

function guard(session: Session | null) {
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin(session)) return NextResponse.json({ error: "Admin access only" }, { status: 403 });
  return null;
}

export async function GET() {
  const session = (await auth()) as Session | null;
  const denied = guard(session);
  if (denied) return denied;

  try {
    await connectDB();
    const [users, workers, jobs] = await Promise.all([
      User.find({}).sort({ createdAt: -1 }).limit(200).lean(),
      Worker.find({}).sort({ createdAt: -1 }).limit(200).lean(),
      Job.find({}).sort({ createdAt: -1 }).limit(200).lean(),
    ]);

    const stats = {
      users: users.length,
      workers: workers.length,
      verifiedWorkers: workers.filter((w) => w.verified).length,
      jobs: jobs.length,
      openJobs: jobs.filter((j) => j.status === "open").length,
      completedJobs: jobs.filter((j) => j.status === "completed").length,
      applications: jobs.reduce((sum, j) => sum + (j.applicants?.length ?? 0), 0),
      admins: users.filter((u) => u.role === "admin").length,
    };

    return NextResponse.json({
      stats,
      users: users.map((u) => ({
        _id: u._id.toString(),
        name: u.name,
        email: u.email,
        role: u.role ?? "user",
        active: u.active !== false,
        createdAt: u.createdAt,
      })),
      workers: workers.map((w) => ({
        _id: w._id.toString(),
        name: w.name,
        phone: w.phone,
        category: w.category,
        verified: !!w.verified,
        available: w.available !== false,
        completedJobs: w.completedJobs ?? 0,
        photoUrl: w.photoUrl ?? "",
        createdAt: w.createdAt,
      })),
      jobs: jobs.map((j) => ({
        _id: j._id.toString(),
        title: j.title,
        category: j.category,
        budget: j.budget,
        status: j.status,
        clientName: j.clientName,
        division: j.division,
        applicantCount: j.applicants?.length ?? 0,
        createdAt: j.createdAt,
      })),
    });
  } catch {
    return NextResponse.json({ error: "Could not load admin data" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = (await auth()) as Session | null;
  const denied = guard(session);
  if (denied) return denied;

  const body = await req.json().catch(() => ({}));
  const { entity, id } = body as { entity?: string; id?: string };
  if (!["worker", "job", "user"].includes(entity ?? "") || !id || !mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (entity === "user" && id === sessionUserId(session) && body.role && body.role !== "admin") {
    return NextResponse.json({ error: "You cannot remove your own admin access" }, { status: 400 });
  }

  try {
    await connectDB();
    let result;
    if (entity === "worker") {
      const patch: Record<string, unknown> = {};
      if (typeof body.verified === "boolean") patch.verified = body.verified;
      if (typeof body.available === "boolean") patch.available = body.available;
      result = await Worker.findByIdAndUpdate(id, { $set: patch }, { new: true });
    } else if (entity === "job") {
      if (!(JOB_STATUS as readonly string[]).includes(body.status)) {
        return NextResponse.json({ error: "Invalid status" }, { status: 400 });
      }
      result = await Job.findByIdAndUpdate(id, { $set: { status: body.status as JobStatus } }, { new: true });
    } else {
      const patch: Record<string, unknown> = {};
      if (body.role === "admin" || body.role === "user") patch.role = body.role;
      if (typeof body.active === "boolean") patch.active = body.active;
      if (entity === "user" && id === sessionUserId(session) && patch.active === false) {
        return NextResponse.json({ error: "You cannot deactivate yourself" }, { status: 400 });
      }
      result = await User.findByIdAndUpdate(id, { $set: patch }, { new: true });
    }
    if (!result) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not update record" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = (await auth()) as Session | null;
  const denied = guard(session);
  if (denied) return denied;

  const body = await req.json().catch(() => ({}));
  const { entity, id } = body as { entity?: string; id?: string };
  if (!["worker", "job", "user"].includes(entity ?? "") || !id || !mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (entity === "user" && id === sessionUserId(session)) {
    return NextResponse.json({ error: "You cannot delete your own account" }, { status: 400 });
  }

  try {
    await connectDB();
    const result =
      entity === "worker"
        ? await Worker.findByIdAndDelete(id)
        : entity === "job"
          ? await Job.findByIdAndDelete(id)
          : await User.findByIdAndDelete(id);
    if (!result) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not delete record" }, { status: 500 });
  }
}
