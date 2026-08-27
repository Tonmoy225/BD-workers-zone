import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Worker, { CATEGORIES } from "@/models/Worker";
import { auth } from "@/lib/auth";

export async function GET(req: Request) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q");

  const filter: Record<string, unknown> = {};
  if (category && (CATEGORIES as readonly string[]).includes(category)) {
    filter.category = category;
  }
  if (q) {
    filter.name = { $regex: q, $options: "i" };
  }

  const workers = await Worker.find(filter).sort({ createdAt: -1 }).lean();
  return NextResponse.json(workers);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const body = await req.json();

  const worker = await Worker.create(body);
  return NextResponse.json(worker, { status: 201 });
}
