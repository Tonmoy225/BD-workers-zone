import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Worker, { CATEGORIES } from "@/models/Worker";
import { DIVISIONS } from "@/lib/format";
import { sessionUserId } from "@/lib/session";
import type { Session } from "next-auth";

const meId = (session: Session | null) => sessionUserId(session);

const profileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  phone: z.string().max(30).optional(),
  category: z.enum(CATEGORIES).optional(),
  skills: z.array(z.enum(CATEGORIES)).max(CATEGORIES.length).optional(),
  bio: z.string().max(500).optional(),
  ratePerVisit: z.coerce.number().nonnegative().optional(),
  location: z.string().max(120).optional(),
  division: z.enum(DIVISIONS).optional(),
  available: z.boolean().optional(),
});

export async function GET() {
  const session = (await auth()) as Session | null;
  const me = meId(session);
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectDB();
    const worker = await Worker.findOne({ userId: new mongoose.Types.ObjectId(me) }).lean();
    return NextResponse.json(worker ?? null);
  } catch {
    return NextResponse.json({ error: "Could not load your worker profile" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = (await auth()) as Session | null;
  const me = meId(session);
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  try {
    await connectDB();
    const existing = await Worker.findOne({ userId: new mongoose.Types.ObjectId(me) });
    if (existing) return NextResponse.json(existing);

    const worker = await Worker.create({
      ...parsed.data,
      userId: new mongoose.Types.ObjectId(me),
      skills: parsed.data.skills ?? (parsed.data.category ? [parsed.data.category] : []),
      verified: false,
    });
    return NextResponse.json(worker, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create your worker profile" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = (await auth()) as Session | null;
  const me = meId(session);
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  try {
    await connectDB();
    const worker = await Worker.findOneAndUpdate(
      { userId: new mongoose.Types.ObjectId(me) },
      { $set: parsed.data },
      { new: true }
    );
    if (!worker) return NextResponse.json({ error: "Create your worker profile first" }, { status: 404 });
    return NextResponse.json(worker);
  } catch {
    return NextResponse.json({ error: "Could not update your worker profile" }, { status: 500 });
  }
}
