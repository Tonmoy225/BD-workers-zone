import { NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { DIVISIONS } from "@/lib/format";
import Job, { JOB_STATUS } from "@/models/Job";
import { CATEGORIES } from "@/models/Worker";

const jobSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  category: z.enum(CATEGORIES),
  budget: z.coerce.number().positive("Budget must be greater than 0"),
  division: z.enum(DIVISIONS),
  area: z.string().max(120).default(""),
  address: z.string().max(300).default(""),
  phone: z.string().max(30).default(""),
  deadline: z.string().optional(),
});

export async function GET(req: Request) {
  const session = await auth();
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") ?? "open";
  const category = searchParams.get("category");
  const division = searchParams.get("division");
  const q = searchParams.get("q");
  const mine = searchParams.get("mine") === "1";
  const applied = searchParams.get("applied") === "1";
  const assigned = searchParams.get("assigned") === "1";

  const filter: Record<string, unknown> = {};
  // "all" is used by the worker dashboard to show every stage of a job.
  if (status !== "all" && (JOB_STATUS as readonly string[]).includes(status)) filter.status = status;
  if (category && (CATEGORIES as readonly string[]).includes(category)) filter.category = category;
  if (division && (DIVISIONS as readonly string[]).includes(division)) filter.division = division;
  if (q) filter.$text = { $search: q };
  if (mine || applied || assigned) {
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const me = new mongoose.Types.ObjectId((session.user as { id?: string }).id);
    if (mine) filter.clientId = me;
    if (applied) filter.applicants = { $elemMatch: { userId: me } };
    if (assigned) filter.acceptedUserId = me;
  }

  try {
    await connectDB();
    const jobs = await Job.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json(
      jobs.map((j) => ({ ...j, applicantCount: j.applicants?.length ?? 0, applicants: undefined }))
    );
  } catch {
    return NextResponse.json({ error: "Could not load challenges" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = jobSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { deadline, ...rest } = parsed.data;
  try {
    await connectDB();
    const job = await Job.create({
      ...rest,
      deadline: deadline ? new Date(deadline) : null,
      clientId: new mongoose.Types.ObjectId((session.user as { id?: string }).id),
      clientName: session.user.name || "Client",
    });
    return NextResponse.json({ ...job.toObject(), applicantCount: 0 }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not post this challenge" }, { status: 500 });
  }
}
