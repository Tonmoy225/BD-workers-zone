import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Worker from "@/models/Worker";

const DEMO_WORKERS = [
  { name: "MD. Aksed Ali", phone: "01838696467", category: "electrician", ratePerVisit: 150, reviews: [{ author: "seed", behavior: "Excellent", workingSkill: "Excellent", comment: "Excellent worker, excellent behavior.", createdAt: new Date() }] },
  { name: "Somrat", phone: "01595105040", category: "gas-line", ratePerVisit: 120, reviews: [{ author: "seed", behavior: "Good", workingSkill: "Average", comment: "Good worker, average working skill.", createdAt: new Date() }] },
  { name: "Shibul Islam", phone: "01595105040", category: "water-line", ratePerVisit: 100, reviews: [{ author: "seed", behavior: "Good", workingSkill: "Excellent", comment: "Good worker, excellent working skill.", createdAt: new Date() }] },
  { name: "MD Rahed Ali", phone: "01365150756", category: "workshop", ratePerVisit: 200, reviews: [{ author: "seed", behavior: "Excellent", workingSkill: "Excellent", comment: "Excellent all round.", createdAt: new Date() }] },
  { name: "Karim Mia", phone: "01711223344", category: "emergency-need", ratePerVisit: 300, reviews: [] },
  { name: "Jashim Uddin", phone: "01899887766", category: "hardware", ratePerVisit: 90, reviews: [] },
];

// Visit /api/seed once in development to populate demo workers.
// Disabled automatically once NODE_ENV is production for safety.
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Seeding is disabled in production" }, { status: 403 });
  }

  await connectDB();
  await Worker.deleteMany({});
  const created = await Worker.insertMany(DEMO_WORKERS);
  return NextResponse.json({ inserted: created.length });
}
