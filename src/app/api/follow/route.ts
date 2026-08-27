import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Follow from "@/models/Follow";
import Worker from "@/models/Worker";
import { auth } from "@/lib/auth";

// GET /api/follow -> list of workers the current user follows
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const follows = await Follow.find({ user: session.user.id }).populate("worker").lean();
  return NextResponse.json(follows.map((f) => f.worker));
}

// POST /api/follow { workerId } -> toggles follow state, returns { following: boolean }
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { workerId } = await req.json();
  if (!workerId) return NextResponse.json({ error: "workerId is required" }, { status: 400 });

  await connectDB();

  const existing = await Follow.findOne({ user: session.user.id, worker: workerId });

  if (existing) {
    await existing.deleteOne();
    await Worker.findByIdAndUpdate(workerId, { $inc: { followerCount: -1 } });
    return NextResponse.json({ following: false });
  }

  await Follow.create({ user: session.user.id, worker: workerId });
  await Worker.findByIdAndUpdate(workerId, { $inc: { followerCount: 1 } });
  return NextResponse.json({ following: true });
}
