import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { uploadImage } from "@/lib/cloudinary";

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { dataUri } = await req.json();
    if (!dataUri) return NextResponse.json({ error: "dataUri is required" }, { status: 400 });

    const url = await uploadImage(dataUri, "bd-fixer/profiles");
    return NextResponse.json({ url });
  } catch (err) {
    console.error("Cloudinary upload failed:", err);
    return NextResponse.json({ error: "Upload failed. Check your Cloudinary credentials." }, { status: 500 });
  }
}
