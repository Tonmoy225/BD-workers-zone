import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Worker from "@/models/Worker";
import Job from "@/models/Job";
import User from "@/models/User";
import { WORKER_PHOTOS } from "@/lib/fakeImages";

const review = (behavior: string, workingSkill: string, comment: string) => ({
  author: "verified client",
  behavior,
  workingSkill,
  comment,
  createdAt: new Date(),
});

const DEMO_WORKERS = [
  { name: "MD. Aksed Ali", phone: "01838696467", category: "electrician", skills: ["electrician", "appliance-repair"], ratePerVisit: 350, division: "Dhaka", location: "Mirpur, Dhaka", completedJobs: 42, reviews: [review("Excellent", "Excellent", "Excellent worker, excellent behavior.")] },
  { name: "Somrat Ahmed", phone: "01595105040", category: "plumber", skills: ["plumber", "water-line"], ratePerVisit: 300, division: "Chattogram", location: "Anderkilla, Chattogram", completedJobs: 28, reviews: [review("Good", "Excellent", "Fixed the leaking pipe quickly.")] },
  { name: "Shibul Islam", phone: "01595105041", category: "gas-line", skills: ["gas-line", "emergency-need"], ratePerVisit: 400, division: "Dhaka", location: "Kamalapur, Dhaka", completedJobs: 35, reviews: [review("Excellent", "Good", "Gas leakage handled safely.")] },
  { name: "MD Rahed Ali", phone: "01365150756", category: "workshop", skills: ["workshop", "mason"], ratePerVisit: 500, division: "Rajshahi", location: "Boalia, Rajshahi", completedJobs: 17, reviews: [review("Excellent", "Excellent", "Excellent all round.")] },
  { name: "Karim Mia", phone: "01711223344", category: "labourer", skills: ["labourer", "mason"], ratePerVisit: 250, division: "Khulna", location: "Sonadanga, Khulna", completedJobs: 61, reviews: [] },
  { name: "Jashim Uddin", phone: "01899887766", category: "carpenter", skills: ["carpenter", "hardware"], ratePerVisit: 320, division: "Sylhet", location: "Zindabazar, Sylhet", completedJobs: 23, reviews: [review("Good", "Good", "Door frame fixed neatly.")] },
  { name: "Robiul Hassan", phone: "01755550011", category: "ac-repair", skills: ["ac-repair", "electrician"], ratePerVisit: 450, division: "Dhaka", location: "Banani, Dhaka", completedJobs: 51, reviews: [review("Excellent", "Excellent", "AC cooling restored same day.")] },
  { name: "Nazmul Huda", phone: "01622223344", category: "cleaner", skills: ["cleaner", "pest-control"], ratePerVisit: 200, division: "Dhaka", location: "Uttara, Dhaka", completedJobs: 88, reviews: [review("Excellent", "Good", "Flat was spotless.")] },
  { name: "Sultan Mia", phone: "01911112233", category: "painter", skills: ["painter"], ratePerVisit: 280, division: "Barishal", location: "Sadullapur, Barishal", completedJobs: 14, reviews: [] },
  { name: "Alamgir Kabir", phone: "01844445566", category: "appliance-repair", skills: ["appliance-repair", "electrician"], ratePerVisit: 300, division: "Mymensingh", location: "Kotwali, Mymensingh", completedJobs: 31, reviews: [review("Good", "Average", "Fridge repair done.")] },
];

// Visit /api/seed once in development to populate demo data.
// Disabled automatically in production for safety.
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Seeding is disabled in production" }, { status: 403 });
  }

  await connectDB();

  const hashed = await bcrypt.hash("12345678", 10);
  const client = await User.findOneAndUpdate(
    { email: "client@bdfixer.local" },
    {
      $set: { name: "Demo Client", password: hashed, provider: "credentials", address: "Dhaka", role: "user", active: true },
    },
    { upsert: true, new: true }
  );

  const adminUser = await User.findOneAndUpdate(
    { email: "admin@bdfixer.local" },
    { $set: { name: "BD Fixer Admin", password: hashed, provider: "credentials", role: "admin", active: true } },
    { upsert: true, new: true }
  );
  void adminUser;

  const workerUser = await User.findOneAndUpdate(
    { email: "worker@bdfixer.local" },
    { $set: { name: "Karim Mia", password: hashed, provider: "credentials", address: "Khulna", role: "user", active: true } },
    { upsert: true, new: true }
  );

  await Worker.deleteMany({});
  const created = await Worker.insertMany(
    DEMO_WORKERS.map((w, i) => ({
      ...w,
      verified: true,
      available: true,
      bio: "",
      photoUrl: WORKER_PHOTOS[i % WORKER_PHOTOS.length],
      followerCount: 0,
      ...(i === 4 ? { userId: workerUser._id } : {}),
    }))
  );

  await Job.deleteMany({});
  const now = new Date();
  const daysFromNow = (d: number) => new Date(now.getTime() + d * 86400000);
  await Job.insertMany([
    {
      title: "AC not cooling in 3-bed flat",
      description: "Split AC in the master bedroom stopped cooling. Need gas check and servicing this week.",
      category: "ac-repair",
      budget: 1200,
      division: "Dhaka",
      area: "Banani",
      address: "Road 11, Banani, Dhaka",
      phone: "01700000001",
      deadline: daysFromNow(3),
      clientId: client._id,
      clientName: "Demo Client",
      status: "open",
      applicants: [],
    },
    {
      title: "Kitchen sink pipe leaking",
      description: "Water leaking from the kitchen sink pipe and the floor is getting wet. Need a plumber urgently.",
      category: "plumber",
      budget: 800,
      division: "Chattogram",
      area: "Anderkilla",
      address: "Anderkilla, Chattogram",
      phone: "01700000002",
      deadline: daysFromNow(1),
      clientId: client._id,
      clientName: "Demo Client",
      status: "open",
      applicants: [],
    },
    {
      title: "Paint two rooms before Eid",
      description: "Need two bedrooms repainted, approximately 300 sqft. Paint included in budget preferred.",
      category: "painter",
      budget: 5500,
      division: "Barishal",
      area: "Sadullapur",
      address: "Sadullapur, Barishal",
      phone: "01700000003",
      deadline: daysFromNow(10),
      clientId: client._id,
      clientName: "Demo Client",
      status: "open",
      applicants: [],
    },
    {
      title: "Unload a truck of cement bags",
      description: "Need 4 labourers for unloading 200 cement bags at a construction site. Heavy lifting, one day work.",
      category: "labourer",
      budget: 4000,
      division: "Khulna",
      area: "Sonadanga",
      address: "Sonadanga, Khulna",
      phone: "01700000004",
      deadline: daysFromNow(2),
      clientId: new mongoose.Types.ObjectId(client._id),
      clientName: "Demo Client",
      status: "in-progress",
      applicants: [
        {
          userId: new mongoose.Types.ObjectId(workerUser._id),
          workerId: created[4]._id,
          name: "Karim Mia",
          message: "I can bring two helpers and finish in one day.",
          bid: 3800,
          status: "accepted",
          createdAt: now,
        },
      ],
      acceptedUserId: new mongoose.Types.ObjectId(workerUser._id),
    },
  ]);

  return NextResponse.json({
    workers: created.length,
    jobs: 4,
    accounts: [
      { email: "client@bdfixer.local", password: "12345678", role: "client" },
      { email: "worker@bdfixer.local", password: "12345678", role: "worker" },
      { email: "admin@bdfixer.local", password: "12345678", role: "admin" },
    ],
  });
}
