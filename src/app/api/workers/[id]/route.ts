import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Worker from "@/models/Worker";
import Follow from "@/models/Follow";
import { auth } from "@/lib/auth";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectDB();

  const worker = await Worker.findById(id).lean();
  if (!worker) return NextResponse.json({ error: "Worker not found" }, { status: 404 });

  const session = await auth();
  let isFollowing = false;
  if (session?.user?.id) {
    const follow = await Follow.findOne({ user: session.user.id, worker: id });
    isFollowing = !!follow;
  }

  return NextResponse.json({ ...worker, isFollowing });
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  // Add a review to a worker
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  await connectDB();
  const worker = await Worker.findById(id);
  if (!worker) return NextResponse.json({ error: "Worker not found" }, { status: 404 });

  worker.reviews.push({
    author: session.user?.name || "Anonymous",
    behavior: body.behavior || "Good",
    workingSkill: body.workingSkill || "Good",
    comment: body.comment || "",
    createdAt: new Date(),
  });
  await worker.save();

  return NextResponse.json(worker, { status: 201 });
}
